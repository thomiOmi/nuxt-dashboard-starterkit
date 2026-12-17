// @ts-check
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import createDebug from 'debug'
import { loadNuxtConfig } from 'nuxt/kit'
import withNuxt from './.nuxt/eslint.config.mjs'

const CORE_LAYER = 'core'
const debug = createDebug('eslint:layers')
const layersRoot = fileURLToPath(new URL('./layers', import.meta.url))

/** @type {{ dir: string, name: string }[]} */
const layers = readdirSync(layersRoot, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => ({ dir: entry.name, name: entry.name.replace(/^\d+\./, '') }))
const layerNames = layers.map(layer => layer.name)

debug('layers found: %O', layers)

// Validate $meta.name by reading the file directly
for (const { dir, name } of layers) {
  const source = readFileSync(`${layersRoot}/${dir}/nuxt.config.ts`, 'utf8')
  const metaName = source.match(/\$meta:\s*\{\s*name:\s*['"]([^'"]+)['"]/)?.[1]
  debug(`${dir} $meta.name: %s`, metaName)
  if (metaName !== name) {
    throw new Error(`layers/${dir}: $meta.name must be "${name}"`)
  }
}

// Derive dependencies from each layer's extends
/** @type {Record<string, string[]>} */
const dependencies = {}
for (const { dir, name } of layers) {
  const config = /** @type {any} */ (await loadNuxtConfig({ cwd: `${layersRoot}/${dir}` }))
  debug(`${dir} config keys: %O`, Object.keys(config))

  /** @type {any[]} */
  const extendsList = config.extends ?? []
  dependencies[name] = extendsList
    .map(entry => (Array.isArray(entry) ? entry[0] : entry).split('/').pop())
    .flatMap((ref) => {
      const found = layers.find(layer => layer.dir === ref || layer.name === ref)
      return found && found.name !== CORE_LAYER ? [found.name] : []
    })
  debug(`${name} depends on: %O`, dependencies[name])
}

if (dependencies[CORE_LAYER]?.length) {
  throw new Error(`layers/${CORE_LAYER} must not extend other layers`)
}

// Build one rule set per layer: forbid every layer not allowed for it
/** @type {any[]} */
const layerRules = layers.map(({ dir, name }) => {
  const allowed = new Set([name, CORE_LAYER, ...(dependencies[name] ?? [])])
  const forbidden = layerNames.filter(other => !allowed.has(other))
  const forbiddenList = forbidden.join('|')
  debug(`${name} forbidden: %O`, forbidden)

  return {
    name: `layers/${name}-boundaries`,
    files: [`layers/${dir}/**/*.{ts,js,vue}`],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: forbidden.map(other => ({
          group: [`#layers/${other}`, `#layers/${other}/*`, `~~/layers/${other}`, `~~/layers/${other}/*`],
          message: `Layer "${name}" must not import from layer "${other}".`
        }))
      }],
      'no-restricted-syntax': ['error', ...(forbiddenList
        ? [{
            selector: `ImportExpression > Literal[value=/^(#layers|~~\\/layers)\\/(${forbiddenList})(\\/|$)/]`,
            message: 'Dynamic import across layers is not allowed.'
          }]
        : [])]
    }
  }
})

export default withNuxt(
  ...layerRules,
  {
    name: 'project/tests-cross-layer-imports',
    files: ['tests/**/*.{ts,js}', 'layers/*/tests/**/*.{ts,js}'],
    rules: {
      'no-restricted-imports': 'off',
      'no-restricted-syntax': 'off'
    }
  },
  {
    name: 'project/vue-rules',
    rules: {
      'vue/no-multiple-template-root': 'off',
      'vue/max-attributes-per-line': ['error', { singleline: 3 }]
    }
  }
)
