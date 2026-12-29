// Real screens of the KmerHosting products, taken with example data. Files live in public/screens:
// one per theme, and the browser only loads the one it shows. `light`: the product has no dark theme.
import { For } from 'solid-js'

const screens = {
  vps: { width: 1600, height: 1052 },
  freevps: { width: 1464, height: 1016 },
  term: { width: 1482, height: 1268 },
  termfull: { width: 1600, height: 782 },
  db: { width: 1424, height: 976 },
  reseller: { width: 1424, height: 864 },
  email: { width: 1512, height: 1154 },
  dns: { width: 1424, height: 860 },
  domains: { width: 1334, height: 972 },
  ssl: { width: 1456, height: 1060 },
  panel: { width: 1070, height: 579 },
  panelhome: { width: 1070, height: 419 },
  cptools: { width: 1082, height: 614, light: true },
  freesvc: { width: 1424, height: 805 },
  wp: { width: 874, height: 400, light: true },
  php: { width: 1052, height: 433, light: true },
  nodejs: { width: 1600, height: 1102 },
  python: { width: 1600, height: 1144 },
  laravel: { width: 1600, height: 1227 },
  engines: { width: 1472, height: 1036 },
  ai: { width: 848, height: 724 },
} satisfies Record<string, { width: number; height: number; light?: boolean }>

export type ScreenName = keyof typeof screens

export function ScreenShot(props: { name: ScreenName; alt: string; first?: boolean }) {
  const size = (): { width: number; height: number; light?: boolean } => screens[props.name]
  const themes = () => (size().light ? ['light'] : ['light', 'dark'])
  return (
    <For each={themes()}>{(theme) => (
      <img
        class={`screen-shot${size().light ? '' : ` screen-shot--${theme}`}`}
        src={`/screens/${props.name}-${theme}.webp`}
        width={size().width}
        height={size().height}
        alt={props.alt}
        loading="lazy"
        fetchpriority={props.first ? 'high' : undefined}
        decoding="async"
      />
    )}</For>
  )
}
