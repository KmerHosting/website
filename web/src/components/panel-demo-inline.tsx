// Demo button for a pricing group. A demo without credentials opens directly; otherwise the
// button unfolds the credentials (each with a copy button) and the link to the demo.
import { For, Show } from 'solid-js'
import { Button, CodeSnippet } from '@/carbon'
import { Launch, Play } from '@/carbon/icons'
import type { PanelDemo } from '@/lib/panel-demos'
import type { OrderCopy } from '@/lib/order-i18n'

export function PanelDemoButton(props: { demo: PanelDemo; copy: OrderCopy; open: boolean; onToggle: () => void }) {
  const label = () => `${props.demo.name} ${props.copy.demo}`
  return (
    <Show
      when={props.demo.credentials}
      fallback={<Button data-kh-track="demo.open" class="panel-demo__button" href={props.demo.href} target="_blank" rel="noreferrer" kind="tertiary" size="sm" renderIcon={Play}>{label()}</Button>}
    >
      <Button data-kh-track="demo.toggle" class="panel-demo__button" kind="tertiary" size="sm" renderIcon={Play} aria-expanded={props.open} onClick={() => props.onToggle()}>{label()}</Button>
    </Show>
  )
}

export function PanelDemoDetails(props: { demo: PanelDemo; copy: OrderCopy }) {
  return (
    <Show when={props.demo.credentials}>
      {(credentials) => (
        <div class="panel-demo">
          <p class="panel-demo__title">{props.copy.credentials}</p>
          <dl class="panel-demo__list">
            <For each={credentials()}>
              {(credential) => (
                <div>
                  <dt>{credential.label === 'Password' ? props.copy.password : credential.label}</dt>
                  <dd><CodeSnippet type="inline" feedback="✓">{credential.value}</CodeSnippet></dd>
                </div>
              )}
            </For>
          </dl>
          <Show when={props.demo.key === 'email'}><p class="panel-demo__note">{props.copy.sendingOff}</p></Show>
          <Button data-kh-track="demo.open" href={props.demo.href} target="_blank" rel="noreferrer" size="sm" renderIcon={Launch}>{props.copy.openDemo}</Button>
        </div>
      )}
    </Show>
  )
}
