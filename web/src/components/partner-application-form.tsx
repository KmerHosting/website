import { createSignal, For, onMount, Show } from 'solid-js'
import { Button, Checkbox, Column, Form, Grid, InlineNotification, Select, TextArea, TextInput, Tile } from '@/carbon'
import { CheckmarkFilled, ChevronRight } from '@/carbon/icons'
import type { PartnersCopy } from '@/lib/partners-i18n'
import { applyPartner } from '@/api'
import { Turnstile } from '@/components/turnstile'
import { countryOptions, emailPattern, REFERENCE_MARKER } from '@/components/application-form-shared'

type FormKeys =
  | 'applyAside' | 'applyTitle' | 'backToPartners' | 'captcha' | 'chooseProduct' | 'chooseService' | 'eyebrow' | 'failed' | 'fields'
  | 'invalidEmail' | 'invalidPhone' | 'options' | 'privacy' | 'required' | 'sections' | 'sending' | 'submit' | 'successNext' | 'successTitle'

/** Copy of the form: the part of partnersCopy() it uses, with its two sentences resolved on the server. */
export type PartnerFormCopy = Pick<PartnersCopy, FormKeys> & { consentParts: [string, string]; successSentence: string }

type Values = {
  firstName: string; lastName: string; jobTitle: string; email: string; phone: string; companyName: string; companyWebsite: string
  country: string; coreBusiness: string; products: string[]; annualRevenue: string; employees: string; services: string[]
  servicesOther: string; expectedClients: string; message: string; fax: string
}

const EMPTY: Values = {
  firstName: '', lastName: '', jobTitle: '', email: '', phone: '', companyName: '', companyWebsite: '', country: '', coreBusiness: '',
  products: [], annualRevenue: '', employees: '', services: [], servicesOther: '', expectedClients: '', message: '', fax: '',
}

const REQUIRED: Array<keyof Values> = ['firstName', 'lastName', 'jobTitle', 'email', 'phone', 'companyName', 'country', 'coreBusiness', 'employees']

type TextKey = Exclude<keyof Values, 'products' | 'services'>

export function PartnerApplicationForm(props: { locale: string; privacyHref: string; partnersHref: string; copy: PartnerFormCopy }) {
  const copy = () => props.copy
  const [values, setValues] = createSignal<Values>(EMPTY)
  const [errors, setErrors] = createSignal<Partial<Record<keyof Values, string>>>({})
  const [token, setToken] = createSignal<string | null>(null)
  const [resetKey, setResetKey] = createSignal(0)
  const [sending, setSending] = createSignal(false)
  const [failure, setFailure] = createSignal('')
  const [reference, setReference] = createSignal('')
  // Country names come from the browser's Intl data, which differs from the server's: the list
  // is only built in the browser (the server renders the empty choice alone).
  const [countries, setCountries] = createSignal<Array<{ code: string; name: string }>>([])
  let startedAt = 0
  let form: HTMLFormElement | undefined

  onMount(() => setCountries(countryOptions(props.locale)))

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    if (!startedAt) startedAt = Date.now()
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current))
  }

  const toggle = (key: 'products' | 'services', value: string, checked: boolean) => {
    const current = values()[key]
    set(key, checked ? [...current, value] : current.filter((item) => item !== value))
  }

  const validate = () => {
    const current = values()
    const next: Partial<Record<keyof Values, string>> = {}
    for (const key of REQUIRED) if (!String(current[key]).trim()) next[key] = copy().required
    if (current.email && !emailPattern.test(current.email.trim())) next.email = copy().invalidEmail
    if (current.phone && !/^\+?[0-9 ().-]{6,32}$/.test(current.phone.trim())) next.phone = copy().invalidPhone
    if (!current.products.length) next.products = copy().chooseProduct
    if (!current.services.length) next.services = copy().chooseService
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
      const payload = await applyPartner(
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
  const selectOptions = (options: Array<{ value: string; label: string }>) => [{ value: '', text: copy().fields.select }, ...options.map((option) => ({ value: option.value, text: option.label }))]
  const text = (key: TextKey) => ({ value: values()[key], onInput: (value: string) => set(key, value) })

  const checks = (key: 'products' | 'services', idPrefix: string, options: Array<{ value: string; label: string }>, legend: string) => (
    <fieldset class={`partners-apply__services${errors()[key] ? ' partners-apply__services--invalid' : ''}`} aria-describedby={errors()[key] ? `partner-${key}-error` : undefined}>
      <legend class="cds--label" id={`partner-${key}-legend`}>{legend} *</legend>
      <div class="partners-apply__checks">
        <For each={options}>
          {(option) => (
            <Checkbox
              id={`${idPrefix}-${option.value}`}
              name={option.value === options[0].value ? key : undefined}
              labelText={option.label}
              checked={values()[key].includes(option.value)}
              onChange={(checked) => toggle(key, option.value, checked)}
            />
          )}
        </For>
      </div>
      <Show when={errors()[key]}>
        <p class="partners-apply__error" id={`partner-${key}-error`}>{errors()[key]}</p>
      </Show>
    </fieldset>
  )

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
              <Button kind="tertiary" href={props.partnersHref}>{copy().backToPartners}</Button>
            </Tile>
          </Column>
        </Grid>
      }
    >
      <Grid>
        <Column sm={4} md={8} lg={11}>
          <Form ref={form} class="partners-apply__form" onSubmit={submit} noValidate aria-label={copy().applyTitle}>
            {/* Hidden from people; bots that fill every field are ignored by the server. */}
            <div class="partners-apply__trap" aria-hidden="true">
              <TextInput id="partner-fax" name="fax" labelText="Fax" tabIndex={-1} autoComplete="off" {...text('fax')} />
            </div>

            <fieldset class="partners-apply__group">
              <legend>{copy().sections.you}</legend>
              <div class="partners-apply__grid">
                <TextInput id="partner-first-name" name="firstName" labelText={`${copy().fields.firstName} *`} autoComplete="given-name" maxLength={80} {...text('firstName')} invalid={invalid('firstName')} invalidText={errors().firstName} />
                <TextInput id="partner-last-name" name="lastName" labelText={`${copy().fields.lastName} *`} autoComplete="family-name" maxLength={80} {...text('lastName')} invalid={invalid('lastName')} invalidText={errors().lastName} />
                <TextInput id="partner-job-title" name="jobTitle" labelText={`${copy().fields.jobTitle} *`} autoComplete="organization-title" maxLength={120} {...text('jobTitle')} invalid={invalid('jobTitle')} invalidText={errors().jobTitle} />
                <TextInput id="partner-email" name="email" type="email" labelText={`${copy().fields.email} *`} helperText={errors().email ? undefined : copy().fields.emailHelp} autoComplete="email" maxLength={254} {...text('email')} invalid={invalid('email')} invalidText={errors().email} />
                <TextInput id="partner-phone" name="phone" type="tel" labelText={`${copy().fields.phone} *`} helperText={errors().phone ? undefined : copy().fields.phoneHelp} autoComplete="tel" maxLength={32} {...text('phone')} invalid={invalid('phone')} invalidText={errors().phone} />
              </div>
            </fieldset>

            <fieldset class="partners-apply__group">
              <legend>{copy().sections.company}</legend>
              <div class="partners-apply__grid">
                <TextInput id="partner-company" name="companyName" labelText={`${copy().fields.company} *`} autoComplete="organization" maxLength={160} {...text('companyName')} invalid={invalid('companyName')} invalidText={errors().companyName} />
                <TextInput id="partner-website" name="companyWebsite" type="url" labelText={`${copy().fields.website} (${copy().fields.optional})`} placeholder="https://" autoComplete="url" maxLength={255} {...text('companyWebsite')} />
                <Select id="partner-country" name="country" labelText={`${copy().fields.country} *`} value={values().country} onChange={(value) => set('country', value)} invalid={invalid('country')} invalidText={errors().country} options={[{ value: '', text: copy().fields.select }, ...countries().map((country) => ({ value: country.code, text: country.name }))]} />
                <Select id="partner-employees" name="employees" labelText={`${copy().fields.employees} *`} value={values().employees} onChange={(value) => set('employees', value)} invalid={invalid('employees')} invalidText={errors().employees} options={selectOptions(copy().options.employees)} />
                <Select id="partner-revenue" name="annualRevenue" labelText={`${copy().fields.revenue} (${copy().fields.optional})`} value={values().annualRevenue} onChange={(value) => set('annualRevenue', value)} options={selectOptions(copy().options.revenue)} />
              </div>
            </fieldset>

            <fieldset class="partners-apply__group">
              <legend>{copy().sections.business}</legend>
              <div class="partners-apply__grid">
                <Select id="partner-core" name="coreBusiness" labelText={`${copy().fields.coreBusiness} *`} value={values().coreBusiness} onChange={(value) => set('coreBusiness', value)} invalid={invalid('coreBusiness')} invalidText={errors().coreBusiness} options={selectOptions(copy().options.coreBusiness)} />
                <Select id="partner-expected" name="expectedClients" labelText={`${copy().fields.expected} (${copy().fields.optional})`} value={values().expectedClients} onChange={(value) => set('expectedClients', value)} options={selectOptions(copy().options.expected)} />
              </div>
              {checks('products', 'partner-product', copy().options.products, copy().fields.products)}
              {checks('services', 'partner-service', copy().options.services, copy().fields.services)}
              <Show when={values().services.includes('other')}>
                <TextInput id="partner-services-other" name="servicesOther" labelText={copy().fields.servicesOther} maxLength={200} {...text('servicesOther')} />
              </Show>
            </fieldset>

            <fieldset class="partners-apply__group">
              <legend>{copy().sections.more}</legend>
              <TextArea id="partner-message" name="message" labelText={copy().fields.message} helperText={copy().fields.messageHelp} rows={4} maxLength={2000} {...text('message')} />
            </fieldset>

            <div class="partners-apply__submit">
              <Turnstile onToken={setToken} resetKey={resetKey()} />
              <Show when={failure()}>
                <InlineNotification kind="error" lowContrast hideCloseButton title={failure()} role="alert" />
              </Show>
              <Button type="submit" size="lg" data-kh-track="partners.submit" renderIcon={ChevronRight} disabled={sending()}>{sending() ? copy().sending : copy().submit}</Button>
              <p class="partners-apply__consent">
                {copy().consentParts[0]}<a href={props.privacyHref}>{copy().privacy}</a>{copy().consentParts[1]}
              </p>
            </div>
          </Form>
        </Column>
        <Column sm={4} md={8} lg={{ span: 4, offset: 12 }}>
          <aside class="partners-apply__aside" aria-label={copy().eyebrow}>
            <For each={copy().applyAside}>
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
