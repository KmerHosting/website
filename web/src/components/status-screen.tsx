// One layout for every platform status screen (components/status-screen.tsx of the Next.js site).
import { Button } from '@/carbon'
import { Time } from '@/carbon/icons'
import type { IconComponent } from '@/carbon/icon'
import { For, Show, type JSX } from 'solid-js'

export type StatusAction = {
  label: string
  href?: string
  /** Static pages have no event handlers: a data-kh-action attribute names a behaviour instead. */
  action?: 'reload'
  kind?: 'primary' | 'tertiary' | 'ghost'
  icon?: IconComponent
}

type StatusScreenProps = {
  code?: string
  title: string
  text: JSX.Element
  meta?: JSX.Element
  actions?: StatusAction[]
  fullPage?: boolean
  logo?: JSX.Element
  /** Shows a moving bar instead of the title, which stays for screen readers (503). */
  loading?: boolean
  /** Buttons in the top corner (503). */
  tools?: JSX.Element
  /** Link to status.kmerhosting.com in the opposite corner (503). */
  statusLink?: JSX.Element
  /** Last button of the row: opens the support pop-up. */
  support?: JSX.Element
  children?: JSX.Element
}

export function StatusScreen(props: StatusScreenProps) {
  return (
    <section data-kh-zone="kh-status" class={`kh-status${props.fullPage ? ' kh-status--page' : ''}`} aria-labelledby="kh-status-title">
      <div class="kh-status__glow" aria-hidden="true" />
      <Show when={props.code}><p class="kh-status__code" aria-hidden="true">{props.code}</p></Show>
      <Show when={props.tools}><div class="kh-status__tools">{props.tools}</div></Show>
      {props.statusLink}
      <div class="kh-status__body">
        <Show when={props.logo}><div class="kh-status__logo">{props.logo}</div></Show>
        <h1 id="kh-status-title" class={props.loading ? 'cds--visually-hidden' : 'kh-status__title'}>{props.title}</h1>
        <Show when={props.loading}><div class="kh-status__bar" aria-hidden="true" /></Show>
        <p class="kh-status__text">{props.text}</p>
        <Show when={props.meta}>{props.meta}</Show>
        {props.children}
        <Show when={props.actions?.length}>
          <div class="kh-status__actions">
            <For each={props.actions}>
              {(action) => (
                <Button kind={action.kind ?? 'primary'} href={action.href} renderIcon={action.icon} data-kh-action={action.action}>
                  {action.label}
                </Button>
              )}
            </For>
            {props.support}
          </div>
        </Show>
      </div>
    </section>
  )
}

export function StatusMeta(props: { children: JSX.Element; expectedEndTemplate?: string }) {
  return (
    <p class="kh-status__meta" data-kh-back-template={props.expectedEndTemplate}>
      <Time size={16} aria-hidden="true" />
      {props.children}
    </p>
  )
}
