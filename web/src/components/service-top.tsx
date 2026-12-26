// Top of the service pages: the drawing beside the title and the icon row of "Why choose this
// service?". Styles in styles/service-top.scss. Neither adds text of its own.
import { For } from 'solid-js'
import { Application, Certificate, Checkmark, Code, DataBase, DataCenter, Email, List, Migrate, Partnership, Renew, Security, Terminal, Tools, VirtualMachine, Wikis } from '@/carbon/icons'
import type { IconComponent } from '@/carbon/icon'

// Pages that keep their earlier top: plain title block, and check list or icon columns.
const earlierTop = new Set(['domain-registration', 'shared-hosting-directadmin', 'shared-hosting-cpanel', 'reseller-hosting-directadmin', 'database-hosting'])

export const hasServiceTop = (slug: string) => !earlierTop.has(slug)

// `product` is drawn on the server, `benefits` follow the order of the points on the page.
const serviceIcons: Record<string, { product: IconComponent; benefits: IconComponent[] }> = {
  'email-hosting': { product: Email, benefits: [Email, DataBase, Security] },
  'lxc-vps-hosting': { product: Terminal, benefits: [DataCenter, Terminal, DataBase, Application] },
  'free-vps': { product: Terminal, benefits: [Terminal, VirtualMachine, Renew] },
  'kvm-vps-hosting': { product: VirtualMachine, benefits: [Security, VirtualMachine, Terminal] },
  'free-hosting': { product: Application, benefits: [Tools, DataBase, Renew] },
  'php-hosting': { product: Code, benefits: [Code, Tools, List] },
  'wordpress-hosting': { product: Wikis, benefits: [Wikis, Tools, Application] },
  'nodejs-hosting': { product: Code, benefits: [Code, Application, Terminal] },
  'python-hosting': { product: Code, benefits: [Code, Application, Terminal] },
  'laravel-hosting': { product: Code, benefits: [Code, Terminal, Renew] },
  'bare-metal-server': { product: DataCenter, benefits: [DataCenter, Security, Migrate] },
  'ssl-certificates': { product: Certificate, benefits: [Security, Partnership, Renew] },
}

// Isometric slab, 220 units wide with 22 unit corners. The outline is the top face, the same face
// moved down by the thickness, and the band between their outermost points.
const TOP = 'matrix(.866 .5 -.866 .5 0 0)'
const FRONT = 'matrix(.866 .5 0 1 -95.3 55)'
const THICKNESS = 32

function Slab(props: { y: number; accent?: boolean }) {
  return (
    <g class="service-art__slab" classList={{ 'service-art__slab--accent': props.accent }} transform={`translate(190 ${props.y})`}>
      <g class="service-art__side">
        <rect x="-110" y="-110" width="220" height="220" rx="22" transform={`translate(0 ${THICKNESS}) ${TOP}`} />
        <rect x="-179.3" y="0" width="358.6" height={THICKNESS} />
      </g>
      <rect class="service-art__face" x="-110" y="-110" width="220" height="220" rx="22" transform={TOP} />
      <g transform={FRONT}>
        <rect class="service-art__light" x="-62" y="12" width="8" height="8" rx="4" />
        <rect class="service-art__light" x="-46" y="12" width="8" height="8" rx="4" />
        <rect class="service-art__slot" x="0" y="13" width="76" height="6" rx="3" />
      </g>
    </g>
  )
}

/** Three stacked servers, the top one in the brand colour with the icon of the product. */
export function ServiceArt(props: { slug: string }) {
  const Product = serviceIcons[props.slug]?.product ?? DataCenter
  return (
    <svg class="service-art" viewBox="0 0 380 354" aria-hidden="true">
      <Slab y={218} />
      <Slab y={161} />
      <Slab y={104} accent />
      <g class="service-art__icon" transform={`translate(190 104) ${TOP} translate(-48 -48)`}><Product size={96} /></g>
    </svg>
  )
}

/** The benefits as columns with an icon above each one. */
export function ServiceBenefits(props: { slug: string; benefits: string[]; label: string }) {
  const icons = serviceIcons[props.slug]?.benefits ?? []
  return (
    <ul class="service-why__list" classList={{ 'service-why__list--four': props.benefits.length === 4 }} aria-label={props.label}>
      <For each={props.benefits}>{(benefit, index) => {
        const Icon = icons[index()] ?? Checkmark
        return <li class="service-why__item"><Icon size={24} aria-hidden="true" class="service-why__icon" /><span>{benefit}</span></li>
      }}</For>
    </ul>
  )
}
