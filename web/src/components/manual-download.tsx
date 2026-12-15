import { createSignal, createUniqueId, For, onCleanup, onMount, Show } from 'solid-js'
import { isServer, Portal } from 'solid-js/web'
import { Button, IconButton } from '@/carbon'
import { ArrowRight, Close, DocumentPdf, Download } from '@/carbon/icons'
import type { ManualKey, ManualsCopy } from '@/lib/manuals-i18n'

// One "Download (PDF)" button that always asks for the language first (English, then French).
// The PDFs live in public/downloads/<lang>/ under their original names. The modal is the markup
// of Carbon's ComposedModal (size xs), rendered in <body> only once it is opened.

type ManualFile = { lang: 'en' | 'fr'; language: string; href: string; pages: number; megabytes: number }

const MANUALS: Record<ManualKey, ManualFile[]> = {
  pricing: [
    { lang: 'en', language: 'English', href: '/downloads/en/KmerHosting-Pricing-2026.pdf', pages: 12, megabytes: 0.7 },
    { lang: 'fr', language: 'Français', href: '/downloads/fr/KmerHosting-Tarifs-2026.pdf', pages: 12, megabytes: 0.8 },
  ],
  partners: [
    { lang: 'en', language: 'English', href: '/downloads/en/KmerHosting-Partner-Program.pdf', pages: 13, megabytes: 1.5 },
    { lang: 'fr', language: 'Français', href: '/downloads/fr/KmerHosting-Programme-Partenaires.pdf', pages: 13, megabytes: 1.5 },
  ],
  guide: [
    { lang: 'en', language: 'English', href: '/downloads/en/KmerHosting-User-Guide.pdf', pages: 19, megabytes: 3.5 },
    { lang: 'fr', language: 'Français', href: '/downloads/fr/KmerHosting-Guide-Utilisateur.pdf', pages: 19, megabytes: 3.7 },
  ],
}

export function ManualDownload(props: {
  manual: ManualKey
  copy: ManualsCopy
  locale: string
  kind?: 'primary' | 'secondary' | 'tertiary' | 'ghost'
}) {
  const [open, setOpen] = createSignal(false)
  const [mounted, setMounted] = createSignal(false)
  const modalId = createUniqueId()
  const labelId = `cds--modal-header__label--${modalId}`
  const titleId = `cds--modal-header__heading--${modalId}`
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
    queueMicrotask(() => container?.querySelector<HTMLElement>('.cds--modal-close')?.focus())
  }

  onMount(() => {
    setMounted(true)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open()) close()
    }
    document.addEventListener('keydown', onKey)
    onCleanup(() => document.removeEventListener('keydown', onKey))
  })

  const size = () => new Intl.NumberFormat(props.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

  return (
    <>
      <Button kind={props.kind ?? 'tertiary'} renderIcon={Download} onClick={show}>
        {props.copy.button[props.manual]}
      </Button>
      <Show when={!isServer && mounted()}>
        <Portal>
          <div
            role="presentation"
            aria-hidden={open() ? 'false' : 'true'}
            class={`cds--layer-one cds--modal${open() ? ' is-visible' : ''} manual-download`}
            onMouseDown={(event) => {
              if (container && !container.contains(event.target as Node)) close()
            }}
          >
            <div ref={container} class="cds--modal-container cds--modal-container--xs" role="dialog" aria-modal="true" aria-label={props.copy.chooseLanguage}>
              <div class="cds--modal-container-body">
                <div class="cds--modal-header">
                  <h2 id={labelId} class="cds--modal-header__label cds--type-delta">{props.copy.name[props.manual]}</h2>
                  <h2 id={titleId} class="cds--modal-header__heading cds--type-beta">{props.copy.chooseLanguage}</h2>
                  <div class="cds--modal-close-button">
                    <IconButton label={props.copy.close} aria-label={props.copy.close} align="left" buttonClass="cds--modal-close" kind="ghost" onClick={close}>
                      <Close size={20} aria-hidden="true" class="cds--modal-close__icon" />
                    </IconButton>
                  </div>
                </div>
                <div class="cds--layer-two cds--modal-content manual-download__body">
                  <For each={MANUALS[props.manual]}>
                    {(file) => (
                      <a
                        class="cds--link cds--tile cds--tile--clickable manual-download__choice"
                        href={file.href}
                        download={file.href.split('/').pop()}
                        hreflang={file.lang}
                        onClick={close}
                      >
                        <DocumentPdf size={24} aria-hidden="true" class="manual-download__icon" />
                        <span class="manual-download__text">
                          <span class="manual-download__language" lang={file.lang}>{file.language}</span>
                          <span class="manual-download__meta">
                            {props.copy.pages.replace('{count}', String(file.pages))} · {props.copy.megabytes.replace('{size}', size().format(file.megabytes))}
                          </span>
                        </span>
                        <Download size={20} aria-hidden="true" class="manual-download__action" />
                        {/* ClickableTile's v12 default icon */}
                        <ArrowRight size={16} class="cds--tile--icon" aria-hidden="true" />
                      </a>
                    )}
                  </For>
                </div>
                <div class="cds--btn-set cds--modal-footer">
                  <Button kind="secondary" onClick={close}>{props.copy.cancel}</Button>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      </Show>
    </>
  )
}
