// Browser entry: site-wide behaviours and the hydration of the islands printed by the server.
import './styles/index'
import { hydrate } from 'solid-js/web'
import { islands } from '@/islands/registry'
import { installTheme } from '@/behaviors/theme'
import { installCarbonBehaviors } from '@/behaviors/carbon'
import { installSwitcherThumbs } from '@/behaviors/switcher-thumbs'
import { installAgentTools } from '@/behaviors/agent-tools'
import { installRefLinks } from '@/behaviors/ref-links'
import { installClicks } from '@/behaviors/clicks'
import { installBrevo } from '@/behaviors/brevo'
import { installConnectionStatus } from '@/behaviors/connection-status'
import { installScrollEffects } from '@/behaviors/scroll-effects'
import { installLanguageSuggestion } from '@/behaviors/language-suggestion'
import { installStatusScreens } from '@/behaviors/status'
import { installDatacenterMap } from '@/behaviors/datacenter-map'
import { installLivePrices } from '@/behaviors/live-prices'
import { installStaleReload } from '@/lib/stale-reload'

installStaleReload()

async function hydrateIslands() {
  const elements = Array.from(document.querySelectorAll<HTMLElement>('kh-island'))
  await Promise.all(elements.map(async (element) => {
    const load = islands[element.dataset.name ?? '']
    if (!load) return
    try {
      const Comp = await load()
      const props = JSON.parse(element.dataset.props || '{}')
      hydrate(() => <Comp {...props} />, element, { renderId: element.dataset.id })
    } catch (error) {
      console.error(`Island ${element.dataset.name} failed to start`, error)
    }
  }))
}

installCarbonBehaviors()
installRefLinks()
installAgentTools()
installClicks()
installBrevo()
installLanguageSuggestion()
installStatusScreens()
installConnectionStatus()
installDatacenterMap()
installLivePrices()
void hydrateIslands().then(() => {
  // After hydration, so islands first render with the server's theme and then switch.
  installTheme()
  installSwitcherThumbs()
  installScrollEffects()
})
