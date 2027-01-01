// Waitlist form for a product that is out of stock or coming soon (island).
import { createSignal, Show } from 'solid-js'
import { Button, InlineNotification, TextInput } from '@/carbon'
import { Email } from '@/carbon/icons'
import { Turnstile } from '@/components/turnstile'
import type { WaitlistCopy } from '@/lib/waitlist-i18n'
import { joinWaitlist } from '@/api'

export function ProductWaitlistForm(props: { product: string; locale: string; copy: WaitlistCopy }) {
  const [email, setEmail] = createSignal('')
  const [invalid, setInvalid] = createSignal(false)
  const [token, setToken] = createSignal<string | null>(null)
  const [resetKey, setResetKey] = createSignal(0)
  const [sending, setSending] = createSignal(false)
  const [failure, setFailure] = createSignal('')
  const [done, setDone] = createSignal(false)
  let startedAt = 0

  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    setFailure('')
    const value = email().trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(value)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    if (!token()) {
      setFailure(props.copy.captcha)
      return
    }
    setSending(true)
    try {
      await joinWaitlist({
        email: value,
        product: props.product,
        locale: props.locale,
        turnstileToken: token(),
        elapsedMs: startedAt ? Date.now() - startedAt : 0,
      }, props.copy.failed)
      setDone(true)
    } catch (error) {
      setFailure(error instanceof Error ? error.message : props.copy.failed)
      setResetKey((key) => key + 1)
    } finally {
      setSending(false)
    }
  }

  return (
    <Show
      when={!done()}
      fallback={<InlineNotification class="product-waitlist__done" kind="success" lowContrast hideCloseButton role="status" title={props.copy.doneTitle} subtitle={props.copy.doneText} />}
    >
      <form class="product-waitlist" onSubmit={submit} noValidate aria-label={props.copy.title}>
        <h3 class="product-waitlist__title">{props.copy.title}</h3>
        <p class="product-waitlist__intro">{props.copy.intro}</p>
        <TextInput
          id={`waitlist-email-${props.product}`}
          name="email"
          type="email"
          autoComplete="email"
          labelText={props.copy.email}
          value={email()}
          invalid={invalid()}
          invalidText={props.copy.invalidEmail}
          onInput={(value) => {
            if (!startedAt) startedAt = Date.now()
            setEmail(value)
            setInvalid(false)
          }}
        />
        <Turnstile onToken={setToken} resetKey={resetKey()} />
        <Show when={failure()}>
          <InlineNotification kind="error" lowContrast hideCloseButton title={failure()} />
        </Show>
        <Button type="submit" data-kh-track="waitlist.submit" renderIcon={Email} disabled={sending()}>{sending() ? props.copy.sending : props.copy.submit}</Button>
      </form>
    </Show>
  )
}
