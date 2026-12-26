// Copy of kmerhosting.com/abuse. English is written here, the other languages in i18n/abuse.json
// (same keys; scripts/test-abuse.ts checks that none is missing).
import { applyOverlay, type Overlay } from '@/lib/i18n-overlay'
import translations from '@/lib/i18n/abuse.json'

export const abuseEnglish = {
  title: 'Report abuse',
  lead: 'Tell us about phishing, malware, spam or other harmful content on a service we host. You do not need an account.',
  whatTitle: 'What is wrong?',
  phishing: 'Phishing or fake site',
  malware: 'Malware',
  spam: 'Spam',
  fraud: 'Fraud or scam',
  child_safety: 'Child safety',
  copyright: 'Copyright',
  attack: 'Attack or intrusion',
  other: 'Other',
  childNote: 'Do not send or attach any image. Give only the address.',
  whereTitle: 'Where is it?',
  targets: 'Addresses',
  targetsHelp: 'One web address, domain or IP address per line, up to 20. Forms such as hxxp://example[.]com are accepted.',
  description: 'What you saw',
  optional: 'optional',
  descriptionHelp: 'For example the date, what the page asks for, or the text of the message.',
  copyrightHelp: 'Describe the original work and say whether you own it or act for its owner.',
  whoTitle: 'How can we reach you?',
  email: 'Your email',
  name: 'Your name',
  accurate: 'To the best of my knowledge, this report is accurate.',
  submit: 'Send the report',
  sending: 'Sending',
  errorCategory: 'Choose what is wrong.',
  errorTargets: 'Enter at least one address.',
  errorTarget: 'Check this address: {address}',
  errorTooMany: 'Enter 20 addresses at most.',
  errorDescription: 'Describe what you saw.',
  errorEmail: 'Enter a valid email address.',
  errorAccurate: 'Confirm that the report is accurate.',
  failed: 'Your report was not sent. Your text is still here: try again, or write to {email}.',
  limited: 'Too many reports were sent from your connection. Try again later, or write to {email}.',
  doneTitle: 'Report received',
  reference: 'Reference number',
  copyReference: 'Copy the reference number',
  copied: 'Copied',
  doneNext: 'We review reports and may contact you by email if we need more information.',
  another: 'Send another report',
  helpTitle: 'Before you send',
  helpSecrets: 'Never send passwords, card numbers or identity documents.',
  helpChild: 'For child safety, do not send or attach images. Give only the address.',
  helpScope: 'We can only act on services we provide. We cannot remove content hosted elsewhere, even if its domain name is registered with us.',
}

export type AbuseCopy = typeof abuseEnglish

export function abuseCopy(locale: string): AbuseCopy {
  return applyOverlay(abuseEnglish, (translations as Record<string, Overlay>)[locale])
}
