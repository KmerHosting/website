// Footer newsletter form (island), as components/newsletter-signup.tsx of the Next.js site.
import { Button, TextInput } from '@/carbon'
import { Email } from '@/carbon/icons'
import { createSignal } from 'solid-js'
import type { PublicPagesCopy } from '@/lib/public-pages-i18n'

/** Texts of the form, picked on the server so the browser does not load every language. */
export type NewsletterCopy = Pick<PublicPagesCopy, 'newsletter' | 'newsletterIntro' | 'emailAddress' | 'subscribe' | 'invalidEmail'>

export function newsletterCopy(copy: PublicPagesCopy): NewsletterCopy {
  return { newsletter: copy.newsletter, newsletterIntro: copy.newsletterIntro, emailAddress: copy.emailAddress, subscribe: copy.subscribe, invalidEmail: copy.invalidEmail }
}

const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254

export function NewsletterSignup(props: { copy: NewsletterCopy }) {
  const [invalid, setInvalid] = createSignal(false)
  const [message, setMessage] = createSignal('')
  const copy = () => props.copy

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    const value = String(data.get('email') || '').trim().toLowerCase()
    if (!validEmail(value)) {
      setInvalid(true)
      setMessage(copy().invalidEmail)
      return
    }
    setInvalid(false)
    setMessage('')
    window.open(`https://dash.kmerhosting.com/newsletter/#email=${encodeURIComponent(value)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div class="site-footer__newsletter">
      <p class="site-footer__newsletter-title">{copy().newsletter}</p>
      <p class="site-footer__newsletter-copy">{copy().newsletterIntro}</p>
      <form class="site-footer__newsletter-form" onSubmit={submit} noValidate>
        <TextInput
          id="footer-newsletter-email"
          name="email"
          labelText={copy().emailAddress}
          type="email"
          autoComplete="email"
          invalid={invalid()}
          invalidText={message()}
          size="sm"
          required
        />
        <Button type="submit" size="sm" data-kh-track="newsletter.submit" renderIcon={Email}>{copy().subscribe}</Button>
      </form>
    </div>
  )
}
