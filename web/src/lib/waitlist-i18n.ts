import { applyOverlay } from '@/lib/i18n-overlay'
import { pageOverlay } from '@/lib/page-overlay'
export type WaitlistCopy = {
  title: string
  intro: string
  email: string
  submit: string
  sending: string
  invalidEmail: string
  captcha: string
  failed: string
  doneTitle: string
  doneText: string
}

const en: WaitlistCopy = {
  title: 'Get notified',
  intro: 'Leave your email and we will write to you once when this becomes available. No launch date is promised.',
  email: 'Email address',
  submit: 'Notify me',
  sending: 'Sending',
  invalidEmail: 'Enter a valid email address.',
  captcha: 'Complete the security check and try again.',
  failed: 'Something went wrong. Please try again.',
  doneTitle: 'You are on the list',
  doneText: 'We will email you once when this becomes available.',
}

const fr: WaitlistCopy = {
  title: 'Soyez prévenu',
  intro: 'Laissez votre adresse e-mail et nous vous écrirons une seule fois lorsque ce service sera disponible. Aucune date de lancement n’est promise.',
  email: 'Adresse e-mail',
  submit: 'Me prévenir',
  sending: 'Envoi en cours',
  invalidEmail: 'Saisissez une adresse e-mail valide.',
  captcha: 'Terminez la vérification de sécurité et réessayez.',
  failed: 'Une erreur est survenue. Veuillez réessayer.',
  doneTitle: 'Vous êtes sur la liste',
  doneText: 'Nous vous écrirons une seule fois lorsque ce service sera disponible.',
}

export const WAITLIST_PRODUCTS = ['kvm-vps-hosting', 'bare-metal-server']

export function waitlistCopy(locale: string): WaitlistCopy {
  return locale === 'fr' ? fr : applyOverlay(en, pageOverlay('waitlist', locale))
}
