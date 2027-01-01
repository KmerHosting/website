// Domain search (island): checks availability and prices with the public domain search API
// and links each available name to checkout. Same behaviour as components/domain-search.tsx.
import { createSignal, For, onCleanup, onMount, Show, Switch, Match } from 'solid-js'
import { Button, ButtonSkeleton, Search, SkeletonText, Tag, TextArea, uid } from '@/carbon'
import { ChevronRight, Launch, List, Search as SearchIcon } from '@/carbon/icons'
import type { DomainSearchCopy } from '@/lib/domain-search-i18n'
import { domainSearchFormat } from '@/lib/domain-search-format'
import type { PlainCopy } from '@/lib/plain-copy'
import { FloatingToast } from '@/components/floating-toast'
import { searchDomains } from '@/api'

const DEFAULT_TLDS = ['.com', '.net', '.org', '.io', '.co', '.dev']
export const DOMAIN_BULK_LIMIT = 20
const REGISTER_BASE = 'https://dash.kmerhosting.com/domains/'
const DOMAIN_PATTERN = /^[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)+$/u

type RegistrarStatus = 'available' | 'unavailable' | 'unknown' | 'unsupported'

type SearchResult = {
  domainName: string
  registrar: { status: RegistrarStatus; isAvailable: boolean; isPremium?: boolean; customerPriceUsd?: number | null }
  price: { registration_price_usd?: number | null; renewal_price_usd?: number | null } | null
}

type SearchResponse = { results: SearchResult[] }

type SearchState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; results: SearchResult[] }

function cleanEntry(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
    .replace(/^www\./, '')
    .split(/[/?#]/)[0]
    .replace(/\s+/g, '')
    .replace(/\.$/, '')
}

/** Extension as typed in an address or a field (".com", "com") to ".com"; null when it is not one. */
export function normalizeTld(value: string | null | undefined) {
  const tld = `.${String(value ?? '').trim().toLowerCase().replace(/^\.+/, '')}`
  return /^\.[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)*$/u.test(tld) ? tld : null
}

/** Turns what a visitor typed into a list of domains to check (exact match first, then default extensions). */
export function buildDomainQuery(input: string, preferredTld?: string | null): string[] | null {
  const cleaned = cleanEntry(input)
  if (!cleaned) return null
  const tlds = preferredTld ? [preferredTld, ...DEFAULT_TLDS.filter((tld) => tld !== preferredTld)] : DEFAULT_TLDS

  if (cleaned.includes('.')) {
    if (!DOMAIN_PATTERN.test(cleaned)) return null
    const label = cleaned.slice(0, cleaned.indexOf('.'))
    const alternatives = tlds.map((tld) => `${label}${tld}`)
    return [cleaned, ...alternatives.filter((domain) => domain !== cleaned)]
  }

  if (!/^[\p{L}\p{N}-]+$/u.test(cleaned)) return null
  return tlds.map((tld) => `${cleaned}${tld}`)
}

/** Bulk entry: one name per line, comma or space. A name without an extension gets the preferred one. */
export function buildBulkDomainQuery(input: string, preferredTld?: string | null): string[] {
  const tld = preferredTld ?? DEFAULT_TLDS[0]
  const domains = input
    .split(/[\s,;]+/)
    .map(cleanEntry)
    .filter(Boolean)
    .map((entry) => (entry.includes('.') ? entry : `${entry}${tld}`))
    .filter((entry) => DOMAIN_PATTERN.test(entry))
  return [...new Set(domains)].slice(0, DOMAIN_BULK_LIMIT)
}

/** Dashboard checkout for one domain: the search is run again there and the order form opens. */
export function domainRegisterHref(domainName: string) {
  return `${REGISTER_BASE}?domain=${encodeURIComponent(domainName)}&mode=registration`
}

function formatPrice(value: number | null | undefined) {
  return typeof value === 'number' ? `$${value.toFixed(2)}` : null
}

export type DomainSearchProps = {
  locale: string
  copy: PlainCopy<DomainSearchCopy>
  /** Hero presentation: one slim rounded bar, with the results in a panel under it. */
  hero?: boolean
}

export function DomainSearch(props: DomainSearchProps) {
  const copy = () => ({ ...props.copy, ...domainSearchFormat(props.copy) })
  const searchId = uid('search-input')
  const [value, setValue] = createSignal('')
  const [bulk, setBulk] = createSignal(false)
  const [bulkValue, setBulkValue] = createSignal('')
  const [preferredTld, setPreferredTld] = createSignal<string | null>(null)
  const [state, setState] = createSignal<SearchState>({ kind: 'idle' })
  let controller: AbortController | null = null
  let root: HTMLDivElement | undefined

  onCleanup(() => controller?.abort())

  // A link such as /services/domain-registration?tld=.com&q=mybrand arrives with the extension
  // chosen, the name filled in and the field ready to type in.
  onMount(() => {
    if (props.hero) return
    const params = new URLSearchParams(window.location.search)
    const tld = normalizeTld(params.get('tld'))
    const query = cleanEntry(params.get('q') ?? '')
    if (!tld && !query) return
    if (tld) setPreferredTld(tld)
    if (query) setValue(query)
    window.setTimeout(() => root?.querySelector<HTMLInputElement>('input')?.focus(), 300)
    if (query) void run(buildDomainQuery(query, tld))
  })

  const bulkDomains = () => (bulk() ? buildBulkDomainQuery(bulkValue(), preferredTld()) : [])

  async function run(domains: string[] | null) {
    if (!domains?.length) {
      setState({ kind: 'error', message: copy().invalidInput })
      return
    }
    controller?.abort()
    const current = new AbortController()
    controller = current
    setState({ kind: 'loading' })
    try {
      const response = await searchDomains(domains, current.signal)
      if (response.status === 429) {
        const retryAfter = Number(response.headers.get('Retry-After'))
        setState({ kind: 'error', message: copy().rateLimited(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60) })
        return
      }
      if (response.status === 400) {
        setState({ kind: 'error', message: copy().invalidInput })
        return
      }
      if (!response.ok) {
        setState({ kind: 'error', message: copy().serviceUnavailable })
        return
      }
      const data = (await response.json()) as SearchResponse
      setState({ kind: 'done', results: Array.isArray(data.results) ? data.results : [] })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setState({ kind: 'error', message: copy().networkError })
    }
  }

  const search = (event: SubmitEvent) => {
    event.preventDefault()
    void run(bulk() ? bulkDomains() : buildDomainQuery(value(), preferredTld()))
  }

  const statusTag = (result: SearchResult) => (
    <Switch fallback={<Tag class="kh-dot" type="outline" size="md">{copy().unknown}</Tag>}>
      <Match when={result.registrar.status === 'available'}><Tag class="kh-dot" type="green" size="md">{copy().available}</Tag></Match>
      <Match when={result.registrar.status === 'unavailable'}><Tag class="kh-dot" type="gray" size="md">{copy().taken}</Tag></Match>
      <Match when={result.registrar.status === 'unsupported'}><Tag class="kh-dot" type="outline" size="md">{copy().unsupported}</Tag></Match>
    </Switch>
  )

  const placeholder = () => (preferredTld() ? copy().placeholderFor(preferredTld()!) : copy().placeholder)
  const open = () => state().kind !== 'idle'
  const errorMessage = () => {
    const current = state()
    return current.kind === 'error' ? current.message : null
  }
  const results = () => {
    const current = state()
    return current.kind === 'done' ? current.results : null
  }

  return (
    <div ref={root} class={`domain-search${props.hero ? ' domain-search--hero' : ''}${bulk() ? ' domain-search--bulk' : ''}`}>
      <form class="domain-search__form" role="search" onSubmit={search} noValidate>
        <Show
          when={bulk()}
          fallback={
            <Search
              id={searchId}
              size="lg"
              labelText={copy().searchLabel}
              placeholder={placeholder()}
              closeButtonLabelText={copy().clear}
              value={value()}
              onInput={setValue}
              autoComplete="off"
              autoCapitalize="none"
              spellcheck={false}
            />
          }
        >
          <TextArea
            id={props.hero ? 'hero-domain-bulk' : 'domain-bulk'}
            labelText={copy().bulkLabel}
            hideLabel
            placeholder={copy().bulkPlaceholder}
            rows={props.hero ? 3 : 4}
            value={bulkValue()}
            onInput={setBulkValue}
            autoCapitalize="none"
            spellcheck={false}
          />
        </Show>
        <Button type="submit" size="lg" data-kh-track="domain.search" data-kh-placement="form" renderIcon={props.hero ? SearchIcon : undefined} disabled={state().kind === 'loading' || (bulk() && !bulkDomains().length)}>
          {bulk() && bulkDomains().length ? `${copy().searchButton} (${bulkDomains().length})` : copy().searchButton}
        </Button>
      </form>

      <Show when={!props.hero}>
        <div class="domain-search__options">
          <Button kind="ghost" size="sm" data-kh-track="domain.bulk" renderIcon={bulk() ? SearchIcon : List} onClick={() => { setBulk((current) => !current); setState({ kind: 'idle' }) }}>
            {bulk() ? copy().singleSearch : copy().bulkSearch}
          </Button>
          <Show when={bulk()}><span class="domain-search__count">{copy().bulkCount(bulkDomains().length, DOMAIN_BULK_LIMIT)}</span></Show>
        </div>
        <p class="domain-search__hint">{copy().searchHint}</p>
      </Show>

      <div class={`domain-search__results${open() ? ' domain-search__results--open' : ''}`} aria-live="polite" aria-label={copy().resultsLabel}>
        <Show when={state().kind === 'loading'}>
          <ul class="domain-search__list domain-search__list--loading" role="status" aria-busy="true" aria-label={copy().searching}>
            <For each={bulk() ? [0, 1, 2] : [0, 1]}>
              {() => (
                <li class="domain-search__row">
                  <SkeletonText width="70%" />
                  <SkeletonText width="60%" />
                  <SkeletonText width="80%" />
                  <ButtonSkeleton size="md" />
                </li>
              )}
            </For>
          </ul>
        </Show>
        <FloatingToast kind="error" title={errorMessage()} />
        <Show when={results()}>
          {(list) => (
            <ul class="domain-search__list">
              <For each={list()}>
                {(result) => {
                  const registration = formatPrice(result.registrar.customerPriceUsd ?? result.price?.registration_price_usd)
                  const renewal = formatPrice(result.price?.renewal_price_usd)
                  return (
                    <li class="domain-search__row">
                      <span class="domain-search__name">
                        {result.domainName}
                        <Show when={result.registrar.isPremium}><Tag type="purple" size="sm">{copy().premium}</Tag></Show>
                      </span>
                      {statusTag(result)}
                      <span class="domain-search__price">
                        <Show when={registration}><strong>{registration} <small>{copy().perYear}</small></strong></Show>
                        <Show when={registration && renewal}><small>{copy().renewal} {renewal}</small></Show>
                      </span>
                      <Show when={result.registrar.status === 'available'} fallback={<span aria-hidden="true" />}>
                        <Button data-kh-track="domain.register" data-kh-placement="list" href={domainRegisterHref(result.domainName)} target="_blank" rel="noreferrer" size="md" renderIcon={props.hero ? ChevronRight : Launch}>{copy().register}</Button>
                      </Show>
                    </li>
                  )
                }}
              </For>
            </ul>
          )}
        </Show>
      </div>
    </div>
  )
}
