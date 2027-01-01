// "Contact support" of the status screens (island): opens the same pop-up as the Dashboard sign-in
// page, with email, live chat and WhatsApp. The modal is Carbon's ComposedModal markup (size xs).
import { createSignal, createUniqueId, onCleanup, onMount, Show, type JSX } from 'solid-js'
import { isServer, Portal } from 'solid-js/web'
import { Button, IconButton } from '@/carbon'
import type { IconComponent } from '@/carbon/icon'
import { Chat, ChevronRight, Close, Email, Headset, Launch, Phone } from '@/carbon/icons'
import { STATUS_SUPPORT_EMAIL, STATUS_WHATSAPP_NUMBER, STATUS_WHATSAPP_URL, statusSupportCopy } from '@/lib/status-support'

export function StatusSupport(props: { label: string; locale: string }) {
  const copy = statusSupportCopy(props.locale)
  const [open, setOpen] = createSignal(false)
  const [mounted, setMounted] = createSignal(false)
  const titleId = createUniqueId()
  let trigger: HTMLElement | null = null
  let container: HTMLDivElement | undefined

  const close = () => {
    setOpen(false)
    document.body.classList.remove('cds--body--with-modal-open')
    trigger?.focus()
  }
  const show = () => {
    trigger = document.activeElement as HTMLElement | null
    setOpen(true)
    document.body.classList.add('cds--body--with-modal-open')
    requestAnimationFrame(() => container?.querySelector<HTMLElement>('.kh-support-row')?.focus())
  }

  onMount(() => {
    setMounted(true)
    const onKey = (event: KeyboardEvent) => {
      if (!open()) return
      if (event.key === 'Escape') close()
      if (event.key !== 'Tab' || !container) return
      // Keep the keyboard inside the pop-up.
      const items = Array.from(container.querySelectorAll<HTMLElement>('a[href], button'))
      const edge = event.shiftKey ? items[0] : items[items.length - 1]
      if (document.activeElement !== edge) return
      event.preventDefault()
      ;(event.shiftKey ? items[items.length - 1] : items[0]).focus()
    }
    document.addEventListener('keydown', onKey)
    onCleanup(() => document.removeEventListener('keydown', onKey))
  })

  const row = (Icon: IconComponent, title: string, detail: string | undefined, End: IconComponent): JSX.Element => (
    <>
      <Icon size={20} aria-hidden="true" class="kh-support-icon" />
      <span class="kh-support-names">
        <span class="kh-support-title">{title}</span>
        <Show when={detail}><span class="kh-support-detail" dir="ltr">{detail}</span></Show>
      </span>
      <End size={16} aria-hidden="true" class="kh-support-end" />
    </>
  )

  return (
    <>
      <Button kind="tertiary" renderIcon={Headset} aria-haspopup="dialog" data-kh-track="support.open" onClick={show}>{props.label}</Button>
      <Show when={!isServer && mounted()}>
        <Portal>
          <div
            role="presentation"
            aria-hidden={open() ? 'false' : 'true'}
            class={`cds--layer-one cds--modal${open() ? ' is-visible' : ''} kh-support-dialog`}
            onMouseDown={(event) => { if (container && !container.contains(event.target as Node)) close() }}
          >
            <div ref={container} class="cds--modal-container cds--modal-container--xs" role="dialog" aria-modal="true" aria-labelledby={titleId}>
              <div class="cds--modal-container-body">
                <div class="cds--modal-header">
                  <h2 id={titleId} class="cds--modal-header__heading cds--type-beta">{props.label}</h2>
                  <div class="cds--modal-close-button">
                    <IconButton data-kh-track="support.close" label={copy.close} aria-label={copy.close} align="left" buttonClass="cds--modal-close" kind="ghost" onClick={close}>
                      <Close size={20} aria-hidden="true" class="cds--modal-close__icon" />
                    </IconButton>
                  </div>
                </div>
                <div class="cds--modal-content">
                  <ul class="kh-support-list">
                    <li><a class="kh-support-row" href={`mailto:${STATUS_SUPPORT_EMAIL}`} onClick={close}>{row(Email, 'Email', STATUS_SUPPORT_EMAIL, Launch)}</a></li>
                    <li><a class="kh-support-row" href="/support" data-kh-livechat="" onClick={close}>{row(Chat, copy.liveChat, undefined, ChevronRight)}</a></li>
                    <li><a class="kh-support-row" href={STATUS_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" onClick={close}>{row(Phone, 'WhatsApp', STATUS_WHATSAPP_NUMBER, Launch)}</a></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      </Show>
    </>
  )
}
