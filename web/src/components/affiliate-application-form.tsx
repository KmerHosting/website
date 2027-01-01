import { createSignal, For, onMount, Show } from 'solid-js'
import { Button, Column, Form, Grid, InlineNotification, Select, TextArea, TextInput, Tile } from '@/carbon'
import { CheckmarkFilled, ChevronRight } from '@/carbon/icons'
import type { AffiliatesCopy } from '@/lib/affiliates-i18n'
import type { PlainCopy } from '@/lib/plain-copy'
import { applyAffiliate } from '@/api'
import { Turnstile } from '@/components/turnstile'
import { countryOptions, emailPattern, REFERENCE_MARKER } from '@/components/application-form-shared'

/** Copy of the form: the text fields of affiliatesCopy().apply, with its two sentences resolved on the server. */
export type AffiliateFormCopy = PlainCopy<AffiliatesCopy['apply']> & { consentParts: [string, string]; successSentence: string }

type Values = { name: string; email: string; website: string; channel: string; audience: string; country: string; language: string; plan: string; fax: string }
const EMPTY: Values = { name: '', email: '', website: '', channel: '', audience: '', country: '', language: '', plan: '', fax: '' }
const REQUIRED: Array<keyof Values> = ['name', 'email', 'website', 'channel', 'audience', 'country', 'language', 'plan']

export function AffiliateApplicationForm(props: { locale: string; privacyHref: string; backHref: string; copy: AffiliateFormCopy }) {
  const copy = () => props.copy
  const [values, setValues] = createSignal<Values>(EMPTY)
  const [errors, setErrors] = createSignal<Partial<Record<keyof Values, string>>>({})
  const [token, setToken] = createSignal<string | null>(null)
  const [resetKey, setResetKey] = createSignal(0)
  const [sending, setSending] = createSignal(false)
  const [failure, setFailure] = createSignal('')
  const [reference, setReference] = createSignal('')
  // Country names come from the browser's Intl data: the list is only built in the browser.
  const [countries, setCountries] = createSignal<Array<{ code: string; name: string }>>([])
  let startedAt = 0
  let form: HTMLFormElement | undefined

  onMount(() => setCountries(countryOptions(props.locale)))

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    if (!startedAt) startedAt = Date.now()
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current))
  }

  const validate = () => {
    const current = values()
    const next: Partial<Record<keyof Values, string>> = {}
    for (const key of REQUIRED) if (!String(current[key]).trim()) next[key] = copy().required
    if (current.email && !emailPattern.test(current.email.trim())) next.email = copy().invalidEmail
    if (current.website && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(current.website.trim())) next.website = copy().invalidUrl
    setErrors(next)
    return next
  }

  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    setFailure('')
    const first = Object.keys(validate())[0]
    if (first) {
      form?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    if (!token()) {
      setFailure(copy().captcha)
      return
    }
    setSending(true)
    try {
      const payload = await applyAffiliate(
        { action: 'apply', ...values(), locale: props.locale, turnstileToken: token(), elapsedMs: startedAt ? Date.now() - startedAt : 0 },
        copy().failed,
      )
      setReference(String(payload.reference || ''))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setFailure(error instanceof Error ? error.message : copy().failed)
      setResetKey((key) => key + 1)
    } finally {
      setSending(false)
    }
  }

  const invalid = (key: keyof Values) => Boolean(errors()[key])
  const options = (items: Array<{ value: string; label: string }>) => [{ value: '', text: copy().fields.select }, ...items.map((item) => ({ value: item.value, text: item.label }))]

  return (
    <Show
      when={!reference()}
      fallback={
        <Grid>
          <Column sm={4} md={8} lg={{ span: 10, offset: 0 }}>
            <Tile class="partners-apply__done" role="status">
              <CheckmarkFilled size={32} class="partners-apply__done-icon" aria-hidden="true" />
              <h2>{copy().successTitle}</h2>
              <p>{copy().successSentence.replace(REFERENCE_MARKER, reference())}</p>
              <p>{copy().successNext}</p>
              <Button kind="tertiary" href={props.backHref}>{copy().back}</Button>
            </Tile>
          </Column>
        </Grid>
      }
    >
      <Grid>
        <Column sm={4} md={8} lg={11}>
          <Form ref={form} class="partners-apply__form" onSubmit={submit} noValidate aria-label={copy().title}>
            {/* Hidden from people; bots that fill every field are ignored by the server. */}
            <div class="partners-apply__trap" aria-hidden="true">
              <TextInput id="affiliate-fax" name="fax" labelText="Fax" tabIndex={-1} autoComplete="off" value={values().fax} onInput={(value) => set('fax', value)} />
            </div>

            <fieldset class="partners-apply__group">
              <legend>{copy().sections.you}</legend>
              <div class="partners-apply__grid">
                <TextInput id="affiliate-name" name="name" labelText={`${copy().fields.name} *`} autoComplete="name" maxLength={160} value={values().name} onInput={(value) => set('name', value)} invalid={invalid('name')} invalidText={errors().name} />
                <TextInput id="affiliate-email" name="email" type="email" labelText={`${copy().fields.email} *`} helperText={errors().email ? undefined : copy().fields.emailHelp} autoComplete="email" maxLength={254} value={values().email} onInput={(value) => set('email', value)} invalid={invalid('email')} invalidText={errors().email} />
                <Select id="affiliate-country" name="country" labelText={`${copy().fields.country} *`} value={values().country} onChange={(value) => set('country', value)} invalid={invalid('country')} invalidText={errors().country} options={[{ value: '', text: copy().fields.select }, ...countries().map((country) => ({ value: country.code, text: country.name }))]} />
                <TextInput id="affiliate-language" name="language" labelText={`${copy().fields.language} *`} maxLength={80} value={values().language} onInput={(value) => set('language', value)} invalid={invalid('language')} invalidText={errors().language} />
              </div>
            </fieldset>

            <fieldset class="partners-apply__group">
              <legend>{copy().sections.channel}</legend>
              <div class="partners-apply__grid">
                <TextInput id="affiliate-website" name="website" type="url" labelText={`${copy().fields.website} *`} placeholder="https://" autoComplete="url" maxLength={255} value={values().website} onInput={(value) => set('website', value)} invalid={invalid('website')} invalidText={errors().website} />
                <Select id="affiliate-channel" name="channel" labelText={`${copy().fields.channel} *`} value={values().channel} onChange={(value) => set('channel', value)} invalid={invalid('channel')} invalidText={errors().channel} options={options(copy().channels)} />
                <Select id="affiliate-audience" name="audience" labelText={`${copy().fields.audience} *`} value={values().audience} onChange={(value) => set('audience', value)} invalid={invalid('audience')} invalidText={errors().audience} options={options(copy().audiences)} />
              </div>
              <TextArea id="affiliate-plan" name="plan" labelText={`${copy().fields.plan} *`} helperText={errors().plan ? undefined : copy().fields.planHelp} rows={5} maxLength={2000} value={values().plan} onInput={(value) => set('plan', value)} invalid={invalid('plan')} invalidText={errors().plan} />
            </fieldset>

            <div class="partners-apply__submit">
              <Turnstile onToken={setToken} resetKey={resetKey()} />
              <Show when={failure()}>
                <InlineNotification kind="error" lowContrast hideCloseButton title={failure()} role="alert" />
              </Show>
              <Button type="submit" size="lg" data-kh-track="affiliates.submit" renderIcon={ChevronRight} disabled={sending()}>{sending() ? copy().sending : copy().submit}</Button>
              <p class="partners-apply__consent">
                {copy().consentParts[0]}<a href={props.privacyHref}>{copy().privacy}</a>{copy().consentParts[1]}
              </p>
            </div>
          </Form>
        </Column>
        <Column sm={4} md={8} lg={{ span: 4, offset: 12 }}>
          <aside class="partners-apply__aside" aria-label={copy().title}>
            <For each={copy().aside}>
              {(item) => (
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
              )}
            </For>
          </aside>
        </Column>
      </Grid>
    </Show>
  )
}
