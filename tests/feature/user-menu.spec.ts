import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import UserMenu from '#layers/core/app/components/UserMenu.vue'

describe('UserMenu', () => {
  it('renders the current user name', async () => {
    const wrapper = await mountSuspended(UserMenu)
    expect(wrapper.text()).toContain('Benjamin Canac')
  })
})
