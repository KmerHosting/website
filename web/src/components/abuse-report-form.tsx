// The form of kmerhosting.com/abuse (island): what, where, who, then the reference number in place.
import { createSignal, For, Show } from 'solid-js'
import { Button, Checkbox, CopyButton, Form, InlineNotification, RadioTile, TextArea, TextInput } from '@/carbon'
import { Certificate, CheckmarkFilled, Debug, Email, Help, Identification, Money, PedestrianChild, Terminal } from '@/carbon/icons'
import { sendAbuseReport } from '@/api'
import { emailPattern } from '@/components/application-form-shared'
import type { AbuseCopy } from '@/lib/abuse-i18n'
import { isTarget, MAX_TARGETS, parseTargets } from '@/lib/abuse-targets'

const categories = [
  { value: 'phishing', icon: Identification },
  { value: 'malware', icon: Debug },
  { value: 'spam', icon: Email },
  { value: 'fraud', icon: Money },
  { value: 'child_safety', icon: PedestrianChild },
  { value: 'copyright', icon: Certificate },
  { value: 'attack', icon: Terminal },
  { value: 'other', icon: Help },
] as const

type Category = (typeof categories)[number]['value']

const EMPTY = { category: '' as Category | '', targets: '', description: '', reporterName: '', reporterEmail: '', accurate: false, website: '' }
type Values = typeof EMPTY
type Field = 'category' | 'targets' | 'description' | 'reporterEmail' | 'accurate'
/** In the order of the page: the first one with an error gets the focus. */
const FIELDS: Field[] = ['category', 'targets', 'description', 'reporterEmail', 'accurate']

export function AbuseReportForm(props: { locale: string; copy: AbuseCopy; privacy: string; privacyHref: string; supportEmail: string }) {
  const copy = () => props.copy
  const [values, setValues] = createSignal<Values>(EMPTY)
  const [errors, setErrors] = createSignal<Partial<Record<Field, string>>>({})
  const [sending, setSending] = createSignal(false)
  const [failure, setFailure] = createSignal('')
  const [reference, setReference] = createSignal('')
  let form: HTMLFormElement | undefined
  let done: HTMLHeadingElement | undefined

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    // Another category can make the description optional again.
    setErrors((current) => ({ ...current, [key]: undefined, ...(key === 'category' ? { description: undefined } : {}) }))
  }

  const needsDescription = () => values().category === 'other' || values().category === 'copyright'

  const fieldErrors = (): Record<Field, string> => ({
    category: copy().errorCategory,
    targets: copy().errorTargets,
    description: copy().errorDescription,
    reporterEmail: copy().errorEmail,
    accurate: copy().errorAccurate,
  })

  const checkAddress = (address: string) =>
    copy().errorTarget.replace('{address}', () => (address.length > 60 ? `${address.slice(0, 60)}…` : address))

  const check = (targets: string[]) => {
    const current = values()
    const text = fieldErrors()
    const next: Partial<Record<Field, string>> = {}
    const wrong = targets.find((target) => !isTarget(target))
    if (!current.category) next.category = text.category
    if (!targets.length) next.targets = text.targets
    else if (wrong) next.targets = checkAddress(wrong)
    else if (targets.length > MAX_TARGETS) next.targets = copy().errorTooMany
    if (needsDescription() && !current.description.trim()) next.description = text.description
    if (!emailPattern.test(current.reporterEmail.trim())) next.reporterEmail = text.reporterEmail
    if (!current.accurate) next.accurate = text.accurate
    return next
  }

  /** Shows the errors and moves to the first one. False when there is none. */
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
    const targets = parseTargets(current.targets)
    if (show(check(targets))) return
    setSending(true)
    const answer = await sendAbuseReport({
      category: current.category,
      targets,
      description: current.description.trim(),
      reporterName: current.reporterName.trim(),
      reporterEmail: current.reporterEmail.trim(),
      accurate: true,
      locale: props.locale,
      website: current.website,
    })
    setSending(false)
    if (answer.reference) {
      setReference(answer.reference)
      done?.focus()
      return
    }
    const field = FIELDS.find((name) => name === answer.field)
    if (field) {
      show({ [field]: field === 'targets' ? checkAddress(targets.join(', ')) : fieldErrors()[field] })
      return
    }
    setFailure(answer.status === 429 ? copy().limited : copy().failed)
  }

  const another = () => {
    setValues((current) => ({ ...EMPTY, reporterName: current.reporterName, reporterEmail: current.reporterEmail }))
    setReference('')
    form?.querySelector<HTMLElement>('[name="category"]')?.focus()
  }

  const optional = (label: string) => `${label} (${copy().optional})`
  const failureParts = () => failure().split('{email}')

  return (
    <Show
      when={!reference()}
      fallback={
        <div class="abuse-done">
          <CheckmarkFilled size={32} class="abuse-done__icon" aria-hidden="true" />
          <h2 ref={done} tabIndex={-1}>{copy().doneTitle}</h2>
          <div class="abuse-done__reference">
            <span>{copy().reference}</span>
            <strong><bdi>{reference()}</bdi></strong>
            <CopyButton text={reference()} label={copy().copyReference} feedback={copy().copied} />
          </div>
          <p>{copy().doneNext}</p>
          <Button kind="tertiary" data-kh-track="abuse.another" onClick={another}>{copy().another}</Button>
        </div>
      }
    >
      <Form ref={form} class="abuse-form" onSubmit={submit} noValidate aria-labelledby="abuse-title">
        {/* Hidden from people; the server ignores reports of robots that fill it. */}
        <div class="abuse-form__trap" aria-hidden="true">
          <TextInput id="abuse-website" name="website" labelText="Website" tabIndex={-1} autoComplete="off" value={values().website} onInput={(value) => set('website', value)} />
        </div>

        <fieldset class="abuse-form__step" role="radiogroup" aria-required="true" aria-describedby={errors().category ? 'abuse-category-error' : undefined}>
          <legend><h2>{copy().whatTitle}</h2></legend>
          <div class="abuse-form__tiles">
            <For each={categories}>{(item) => (
              <RadioTile id={`abuse-${item.value}`} name="category" value={item.value} checked={values().category === item.value} onSelect={() => set('category', item.value)}>
                <item.icon size={20} class="abuse-form__icon" aria-hidden="true" />
                <span>{copy()[item.value]}</span>
              </RadioTile>
            )}</For>
          </div>
          <Show when={errors().category}><p class="abuse-form__error" id="abuse-category-error">{errors().category}</p></Show>
          <div role="status">
            <Show when={values().category === 'child_safety'}><p class="abuse-form__note">{copy().childNote}</p></Show>
          </div>
        </fieldset>

        <fieldset class="abuse-form__step">
          <legend><h2>{copy().whereTitle}</h2></legend>
          <TextArea id="abuse-targets" class="abuse-form__ltr" name="targets" labelText={copy().targets} helperText={copy().targetsHelp} rows={3} spellcheck={false} autoCapitalize="none" required value={values().targets} onInput={(value) => set('targets', value)} invalid={Boolean(errors().targets)} invalidText={errors().targets} />
          <TextArea id="abuse-description" name="description" labelText={needsDescription() ? copy().description : optional(copy().description)} helperText={values().category === 'copyright' ? copy().copyrightHelp : copy().descriptionHelp} rows={4} maxLength={4000} required={needsDescription()} value={values().description} onInput={(value) => set('description', value)} invalid={Boolean(errors().description)} invalidText={errors().description} />
        </fieldset>

        <fieldset class="abuse-form__step">
          <legend><h2>{copy().whoTitle}</h2></legend>
          <div class="abuse-form__pair">
            <TextInput id="abuse-email" class="abuse-form__ltr" name="reporterEmail" type="email" labelText={copy().email} autoComplete="email" maxLength={254} required value={values().reporterEmail} onInput={(value) => set('reporterEmail', value)} invalid={Boolean(errors().reporterEmail)} invalidText={errors().reporterEmail} />
            <TextInput id="abuse-name" name="reporterName" labelText={optional(copy().name)} autoComplete="name" maxLength={120} value={values().reporterName} onInput={(value) => set('reporterName', value)} />
          </div>
          <Checkbox id="abuse-accurate" name="accurate" labelText={copy().accurate} required checked={values().accurate} onChange={(checked) => set('accurate', checked)} invalid={Boolean(errors().accurate)} invalidText={errors().accurate} />
        </fieldset>

        <div class="abuse-form__send">
          <Show when={failure()}>
            <InlineNotification kind="error" lowContrast hideCloseButton role="alert" subtitle={<>{failureParts()[0]}<a href={`mailto:${props.supportEmail}`}>{props.supportEmail}</a>{failureParts()[1]}</>} />
          </Show>
          {/* Not disabled while sending: that would lose the keyboard focus. submit() ignores a second press. */}
          <Button type="submit" size="lg" data-kh-track="abuse.submit">{sending() ? copy().sending : copy().submit}</Button>
          <a class="cds--link" href={props.privacyHref}>{props.privacy}</a>
        </div>
      </Form>
    </Show>
  )
}
