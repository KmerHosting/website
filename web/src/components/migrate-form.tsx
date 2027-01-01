// The form of kmerhosting.com/migrate (island), then the progress of the request in its place.
// The link to follow a request holds its number and key after "#": a browser never sends that part,
// and nothing is kept in the browser.
import { createSignal, onMount, Show } from 'solid-js'
import { Button, Checkbox, CopyButton, Form, InlineNotification, Select, TextArea, TextInput } from '@/carbon'
import { CheckmarkFilled } from '@/carbon/icons'
import { migrationProgress, sendMigrationRequest } from '@/api'
import { emailPattern } from '@/components/application-form-shared'
import type { AbuseCopy } from '@/lib/abuse-i18n'
import type { MigrateCopy } from '@/lib/migrate-i18n'
import { track } from '@/lib/usage-events'

const EMPTY = { panel: '', siteType: '', siteCount: '', size: '', hasDatabases: false, hasMailboxes: false, name: '', email: '', message: '', website: '' }
type Values = typeof EMPTY
type Field = 'panel' | 'siteType' | 'siteCount' | 'size' | 'email' | 'message'
/** In the order of the page: the first one with an error gets the focus. */
const FIELDS: Field[] = ['panel', 'siteType', 'siteCount', 'size', 'message', 'email']
const CHOICES: Field[] = ['panel', 'siteType', 'siteCount', 'size']
const STATES = ['received', 'to_qualify', 'eligible', 'needs_info', 'scheduled', 'in_progress', 'verified', 'done', 'not_eligible'] as const
/** Sizes as the usage events name them. */
const BUCKETS: Record<string, string> = { lt1: 'lt1', '1-5': '1to5', '5-20': '5to20', gt20: 'gt20', unknown: 'unknown' }
const FOLLOW = /^#(MIG-[A-Z0-9]{6})\.([0-9a-f-]{36})$/

type Words = Pick<AbuseCopy, 'whoTitle' | 'email' | 'name' | 'optional' | 'sending' | 'reference' | 'copyReference' | 'copied' | 'errorEmail' | 'limited'>

export function MigrateForm(props: { locale: string; copy: MigrateCopy; words: Words; check: string; privacy: string; privacyHref: string; supportEmail: string }) {
  const copy = () => props.copy
  const words = () => props.words
  const [values, setValues] = createSignal<Values>(EMPTY)
  const [errors, setErrors] = createSignal<Partial<Record<Field, string>>>({})
  const [sending, setSending] = createSignal(false)
  const [failure, setFailure] = createSignal('')
  const [reference, setReference] = createSignal('')
  const [state, setState] = createSignal<(typeof STATES)[number] | ''>('')
  const [updated, setUpdated] = createSignal('')
  const [copied, setCopied] = createSignal(false)
  const [fresh, setFresh] = createSignal(false)
  // The same key for every try of this form: a request sent twice is saved once.
  let key = ''
  let started = false
  let form: HTMLFormElement | undefined
  let done: HTMLHeadingElement | undefined

  const followLink = () => `${location.origin}${location.pathname}#${reference()}.${key}`

  const progress = async () => {
    setFailure('')
    const answer = await migrationProgress(reference(), key)
    const found = STATES.find((name) => name === answer.state)
    if (!found) return void setFailure(copy().followFailed)
    setState(found)
    const date = new Date(answer.updated ?? '')
    setUpdated(Number.isNaN(date.getTime()) ? '' : `${new Intl.DateTimeFormat(props.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(date)} UTC`)
  }

  onMount(() => {
    const follow = FOLLOW.exec(location.hash)
    if (!follow) return
    key = follow[2]
    setReference(follow[1])
    void progress()
  })

  const set = <K extends keyof Values>(name: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    if (!started && values().panel) {
      started = true
      track('migration_start', { code: values().panel })
    }
  }

  const show = (next: Partial<Record<Field, string>>) => {
    setErrors(next)
    const first = FIELDS.find((field) => next[field])
    if (first) form?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
    return Boolean(first)
  }

  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    if (sending()) return
    setFailure('')
    const current = values()
    const missing: Partial<Record<Field, string>> = {}
    for (const field of CHOICES) if (!current[field]) missing[field] = copy().errorChoice
    if (!emailPattern.test(current.email.trim())) missing.email = words().errorEmail
    if (show(missing)) return
    setSending(true)
    key ||= crypto.randomUUID()
    const answer = await sendMigrationRequest({
      idempotencyKey: key,
      ...current,
      name: current.name.trim(),
      email: current.email.trim(),
      message: current.message.trim(),
      locale: props.locale,
    })
    setSending(false)
    track('migration_submit', { outcome: answer.reference ? 'ok' : 'error', code: current.panel, bucket: BUCKETS[current.size] })
    if (answer.reference) {
      setReference(answer.reference)
      setState('received')
      setFresh(true)
      done?.focus()
      return
    }
    const field = FIELDS.find((name) => name === answer.field)
    if (answer.code === 'secret_suspected') return void show({ [field ?? 'message']: copy().errorSecret })
    if (field) return void show({ [field]: field === 'email' ? words().errorEmail : copy().errorChoice })
    setFailure(answer.status === 429 ? words().limited : copy().failed)
  }

  const optional = (label: string) => `${label} (${words().optional})`
  const choose = (...options: [string, string][]) => [{ value: '', text: '—', disabled: true }, ...options.map(([value, text]) => ({ value, text }))]
  const failed = () => {
    const parts = failure().split('{email}')
    return <InlineNotification kind="error" lowContrast hideCloseButton role="alert" subtitle={<>{parts[0]}<a href={`mailto:${props.supportEmail}`}>{props.supportEmail}</a>{parts[1]}</>} />
  }

  return (
    <Show
      when={!reference()}
      fallback={
        <div class="abuse-done" role="status">
          <Show when={fresh()}><CheckmarkFilled size={32} class="abuse-done__icon" aria-hidden="true" /></Show>
          <h2 ref={done} tabIndex={-1} id="migrate-form-title">{fresh() ? copy().doneTitle : copy().title}</h2>
          <div class="abuse-done__reference">
            <span>{words().reference}</span>
            <strong><bdi>{reference()}</bdi></strong>
            <CopyButton text={reference()} label={words().copyReference} feedback={words().copied} />
          </div>
          <Show when={state() || undefined}>{(name) => <p class="migrate-page__state"><strong>{copy()[name() as (typeof STATES)[number]]}</strong><Show when={updated()}> <bdi>{updated()}</bdi></Show></p>}</Show>
          <Show when={failure()}>{failed()}</Show>
          <Show when={fresh()}><p>{copy().doneNext}</p></Show>
          <div class="migrate-page__actions">
            <Button kind="tertiary" data-kh-track="migrate.copy_link" onClick={() => void navigator.clipboard?.writeText(followLink()).then(() => setCopied(true), () => undefined)}>{copied() ? words().copied : copy().copyLink}</Button>
            <Button kind="ghost" data-kh-track="migrate.refresh" onClick={() => void progress()}>{copy().refresh}</Button>
          </div>
        </div>
      }
    >
      <Form ref={form} class="abuse-form" onSubmit={submit} noValidate aria-labelledby="migrate-form-title">
        {/* Hidden from people; the server ignores requests of robots that fill it. */}
        <div class="abuse-form__trap" aria-hidden="true">
          <TextInput id="migrate-website" name="website" labelText="Website" tabIndex={-1} autoComplete="off" value={values().website} onInput={(value) => set('website', value)} />
        </div>
        <fieldset class="abuse-form__step">
          <legend><h2 id="migrate-form-title">{props.check}</h2></legend>
          <div class="abuse-form__pair">
            <Select id="migrate-panel" name="panel" required labelText={copy().panel} value={values().panel} onChange={(value) => set('panel', value)} invalid={Boolean(errors().panel)} invalidText={errors().panel}
              options={choose(['cpanel', 'cPanel'], ['directadmin', 'DirectAdmin'], ['plesk', 'Plesk'], ['other', copy().panelOther], ['unknown', copy().unknown])} />
            <Select id="migrate-type" name="siteType" required labelText={copy().siteType} value={values().siteType} onChange={(value) => set('siteType', value)} invalid={Boolean(errors().siteType)} invalidText={errors().siteType}
              options={choose(['wordpress', 'WordPress'], ['php', 'PHP'], ['static', copy().typeStatic], ['other', copy().typeOther])} />
            <Select id="migrate-count" name="siteCount" required labelText={copy().siteCount} value={values().siteCount} onChange={(value) => set('siteCount', value)} invalid={Boolean(errors().siteCount)} invalidText={errors().siteCount}
              options={choose(['1', '1'], ['2-5', '2–5'], ['6-20', '6–20'], ['21+', '21+'])} />
            <Select id="migrate-size" name="size" required labelText={copy().size} value={values().size} onChange={(value) => set('size', value)} invalid={Boolean(errors().size)} invalidText={errors().size}
              options={choose(['lt1', copy().sizeLess], ['1-5', '1–5 GB'], ['5-20', '5–20 GB'], ['gt20', copy().sizeMore], ['unknown', copy().unknown])} />
          </div>
          <Checkbox id="migrate-databases" name="hasDatabases" labelText={copy().hasDatabases} checked={values().hasDatabases} onChange={(checked) => set('hasDatabases', checked)} />
          <Checkbox id="migrate-mailboxes" name="hasMailboxes" labelText={copy().hasMailboxes} checked={values().hasMailboxes} onChange={(checked) => set('hasMailboxes', checked)} />
          <TextArea id="migrate-message" name="message" labelText={optional(copy().message)} helperText={copy().messageHelp} rows={4} maxLength={2000} value={values().message} onInput={(value) => set('message', value)} invalid={Boolean(errors().message)} invalidText={errors().message} />
        </fieldset>
        <fieldset class="abuse-form__step">
          <legend><h2>{words().whoTitle}</h2></legend>
          <div class="abuse-form__pair">
            <TextInput id="migrate-email" class="abuse-form__ltr" name="email" type="email" labelText={words().email} autoComplete="email" maxLength={254} required value={values().email} onInput={(value) => set('email', value)} invalid={Boolean(errors().email)} invalidText={errors().email} />
            <TextInput id="migrate-name" name="name" labelText={optional(words().name)} autoComplete="name" maxLength={120} value={values().name} onInput={(value) => set('name', value)} />
          </div>
        </fieldset>
        <div class="abuse-form__send">
          <Show when={failure()}>{failed()}</Show>
          <Button type="submit" size="lg" data-kh-track="migrate.submit">{sending() ? words().sending : copy().submit}</Button>
          <a class="cds--link" href={props.privacyHref}>{props.privacy}</a>
        </div>
      </Form>
    </Show>
  )
}
