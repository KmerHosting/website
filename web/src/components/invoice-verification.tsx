// Invoice, receipt or credit note check (island). The page is prerendered once per language, so
// the document id (/verify-invoice?id=<uuid>, printed in QR codes) is read from the address in
// the browser; the prerendered HTML shows the loading card until then.
import { createSignal, For, Match, onCleanup, onMount, Show, Switch } from 'solid-js'
import { Button, SkeletonText, Tile } from '@/carbon'
import { CheckmarkFilled, Misuse, Renew, SearchLocate, WarningAltFilled } from '@/carbon/icons'
import type { VerifyInvoiceCopy } from '@/lib/verify-invoice-i18n'
import { verifyDocument } from '@/api'

type VerifiedDocument = {
  number: string
  kind: string
  status: string
  product?: string
  description?: string
  amount: number
  currency: string
  issuedAt: string
  billedTo?: string
}

type State = { name: 'loading' } | { name: 'found'; document: VerifiedDocument } | { name: 'not-found' } | { name: 'error' }

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isVerifiedDocument(value: unknown): value is VerifiedDocument {
  if (typeof value !== 'object' || value === null) return false
  const document = value as Record<string, unknown>
  return ['number', 'kind', 'status', 'currency', 'issuedAt'].every((field) => typeof document[field] === 'string') && typeof document.amount === 'number'
}

// Only an explicit {"valid": false} means "no such document". Anything unexpected is a temporary
// error, so a real document is never called fake because the request failed.
async function verify(documentId: string, signal: AbortSignal): Promise<State> {
  const response = await verifyDocument(documentId, signal)
  if (response.status === 404 && response.body?.valid === false) return { name: 'not-found' }
  if (response.ok && response.body?.valid === true && isVerifiedDocument(response.body.document)) return { name: 'found', document: response.body.document }
  return { name: 'error' }
}

function formatAmount(amount: number, currency: string, locale: string) {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount)
  } catch {
    return `${amount} ${currency}`
  }
}

function formatDate(value: string, locale: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(date)
}

export function InvoiceVerification(props: { locale: string; supportHref: string; copy: VerifyInvoiceCopy }) {
  const formatLocale = () => (props.locale === 'fr' ? 'fr' : 'en')
  const [state, setState] = createSignal<State>({ name: 'loading' })
  let controller: AbortController | undefined
  let documentId = ''

  const run = () => {
    controller?.abort()
    const current = new AbortController()
    controller = current
    verify(documentId, current.signal)
      .catch((): State => ({ name: 'error' }))
      .then((next) => {
        if (!current.signal.aborted) setState(next)
      })
  }

  onMount(() => {
    const id = new URLSearchParams(window.location.search).get('id')
    documentId = typeof id === 'string' ? id.trim() : ''
    if (!uuidPattern.test(documentId)) setState({ name: 'not-found' })
    else run()
  })
  onCleanup(() => controller?.abort())

  const retry = () => {
    setState({ name: 'loading' })
    run()
  }

  const found = () => {
    const current = state()
    return current.name === 'found' ? current.document : null
  }
  const tone = () => {
    const current = state()
    if (current.name === 'found') return current.document.status === 'void' ? 'cancelled' : 'valid'
    return current.name as 'not-found' | 'error'
  }
  const view = () => ({
    valid: { Icon: CheckmarkFilled, title: props.copy.validTitle, text: props.copy.validText },
    cancelled: { Icon: Misuse, title: props.copy.voidTitle, text: props.copy.voidText },
    'not-found': { Icon: SearchLocate, title: props.copy.notFoundTitle, text: props.copy.notFoundText },
    error: { Icon: WarningAltFilled, title: props.copy.errorTitle, text: props.copy.errorText },
  })[tone()]
  const fields = (): Array<[string, string | undefined]> => {
    const document = found()
    if (!document) return []
    return [
      [props.copy.number, document.number],
      [props.copy.type, props.copy.kinds[document.kind as keyof typeof props.copy.kinds] ?? document.kind],
      [props.copy.status, props.copy.statuses[document.status as keyof typeof props.copy.statuses] ?? document.status],
      [props.copy.product, document.product],
      [props.copy.description, document.description],
      [props.copy.amount, formatAmount(document.amount, document.currency, formatLocale())],
      [props.copy.issued, formatDate(document.issuedAt, formatLocale())],
      [props.copy.billedTo, document.billedTo],
    ]
  }

  return (
    <Switch>
      <Match when={state().name === 'loading'}>
        <Tile class="verify-invoice__card" role="status" aria-busy="true">
          <p>{props.copy.loading}</p>
          <SkeletonText heading width="45%" />
          <SkeletonText paragraph lineCount={4} width="90%" />
        </Tile>
      </Match>
      <Match when={state().name !== 'loading'}>
        <Tile class={`verify-invoice__card verify-invoice__card--${tone()}`} role={tone() === 'valid' || tone() === 'not-found' ? 'status' : 'alert'}>
          <div class="verify-invoice__head">
            {(() => {
              const Icon = view().Icon
              return <Icon size={32} class="verify-invoice__icon" aria-hidden="true" />
            })()}
            <div>
              <h2>{view().title}</h2>
              <p>{view().text}</p>
            </div>
          </div>
          <Show when={found()}>
            <dl class="verify-invoice__fields">
              <For each={fields().filter(([, value]) => value)}>
                {([label, value]) => (
                  <div>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                )}
              </For>
            </dl>
          </Show>
          <div class="verify-invoice__actions">
            <Show when={state().name === 'error'}>
              <Button size="md" data-kh-notrack="" renderIcon={Renew} onClick={retry}>{props.copy.retry}</Button>
            </Show>
            <Button size="md" kind="tertiary" href={props.supportHref}>{props.copy.support}</Button>
          </div>
        </Tile>
      </Match>
    </Switch>
  )
}
