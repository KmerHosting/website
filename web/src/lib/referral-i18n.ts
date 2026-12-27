import type { KmerLocale } from '@/lib/locales'
import { applyOverlay, type Overlay } from './i18n-overlay'
import referralTranslations from './i18n/referral.json'

// kmerhosting.com/referral: explains the customer referral program before sending people to the
// Dashboard (dash.kmerhosting.com/?view=referral). Keep the numbers in sync with the dash repo
// (welcome credit and commission rules) and docs console/referral-program.mdx.
// English and French are written; other locales use English, like the About page.

export const REFERRAL_DASH_URL = 'https://dash.kmerhosting.com/?view=referral'

export type ReferralCopy = {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  title: string
  intro: string
  cta: string
  ctaHint: string
  numbers: Array<{ value: string; label: string }>
  stepsTitle: string
  steps: Array<{ title: string; text: string }>
  rulesTitle: string
  rules: string[]
  partnersTitle: string
  partnersText: string
  partnersCta: string
  faqTitle: string
  faq: Array<{ question: string; answer: string }>
  finalTitle: string
  finalText: string
}

const en: ReferralCopy = {
  metaTitle: 'Referral program',
  metaDescription: 'Share your KmerHosting referral link: the people you refer get $15 of credit after their first purchase, and you earn 10% on their first 5 purchases.',
  eyebrow: 'KmerHosting Referral program',
  title: 'Recommend KmerHosting, earn on every referral',
  intro: 'Every KmerHosting account has a personal referral link. Share it with friends, clients or your community: they get $15 of credit, and you earn a commission on their first purchases.',
  cta: 'Get my referral link',
  ctaHint: 'Free, open to every KmerHosting customer. You will find your link in your Dashboard.',
  numbers: [
    { value: '10%', label: 'commission on each eligible purchase' },
    { value: '5', label: 'first purchases of each referral count' },
    { value: '$15', label: 'welcome credit for the people you refer' },
  ],
  stepsTitle: 'How it works',
  steps: [
    { title: 'Get your link', text: 'Sign in to your Dashboard and open Referral program. Your personal link is ready to copy.' },
    { title: 'Share it', text: 'Send it to friends and clients, or post it on your site and social networks.' },
    { title: 'They sign up and buy', text: 'A new customer creates an account with your link and buys hosting, a domain, email or a VPS.' },
    { title: 'Everyone gains', text: 'They receive $15 of credit after their first paid purchase. You earn 10% on their first 5 eligible purchases.' },
  ],
  rulesTitle: 'Good to know',
  rules: [
    'Commissions are validated after 30 days, then shown as approved in your Dashboard.',
    'Credit top-ups, free services and refunded payments do not count.',
    'The referral must sign up with your link before their first purchase. Referring yourself is not allowed.',
    'Your Dashboard shows your referrals, pending, approved and paid commissions, and you receive a monthly summary by email.',
    'Payouts are made on request once you have at least $50 approved, by Mobile Money or Stripe.',
  ],
  partnersTitle: 'Running a business?',
  partnersText: 'Resellers can join the Partner Program: a signed agreement and a 15% to 30% discount on Reseller DirectAdmin and Reseller VPS.',
  partnersCta: 'Discover the Partner Program',
  faqTitle: 'Frequently asked questions',
  faq: [
    { question: 'Who can join?', answer: 'Every KmerHosting customer. There is nothing to sign and no fee: your referral link is in your Dashboard.' },
    { question: 'What does the person I refer get?', answer: '$15 of KmerHosting credit, added automatically after their first paid purchase. It is not a discount on that purchase: they pay the normal price, then the credit arrives.' },
    { question: 'Which purchases earn a commission?', answer: 'Paid services such as hosting, domains, email and VPS, on the first 5 eligible purchases of each customer you refer. Credit top-ups and refunded payments do not count.' },
    { question: 'When do I get my commission?', answer: 'Each commission is pending for 30 days, then approved. Once you have at least $50 approved, you can request a payout from your Dashboard, by Mobile Money or Stripe.' },
  ],
  finalTitle: 'Your link is waiting in your Dashboard',
  finalText: 'Sign in, copy it, share it.',
}

const fr: ReferralCopy = {
  metaTitle: 'Programme de parrainage',
  metaDescription: 'Partagez votre lien de parrainage KmerHosting : vos filleuls reçoivent 15 $ de crédit après leur premier achat et vous gagnez 10 % sur leurs 5 premiers achats.',
  eyebrow: 'Programme de parrainage KmerHosting',
  title: 'Recommandez KmerHosting, gagnez sur chaque filleul',
  intro: 'Chaque compte KmerHosting a un lien de parrainage personnel. Partagez-le avec vos amis, vos clients ou votre communauté : ils reçoivent 15 $ de crédit et vous touchez une commission sur leurs premiers achats.',
  cta: 'Obtenir mon lien de parrainage',
  ctaHint: 'Gratuit, ouvert à tous les clients KmerHosting. Votre lien se trouve dans votre tableau de bord.',
  numbers: [
    { value: '10 %', label: 'de commission sur chaque achat éligible' },
    { value: '5', label: 'premiers achats de chaque filleul comptent' },
    { value: '15 $', label: 'de crédit de bienvenue pour vos filleuls' },
  ],
  stepsTitle: 'Comment ça marche',
  steps: [
    { title: 'Obtenez votre lien', text: 'Connectez-vous à votre tableau de bord et ouvrez Parrainage. Votre lien personnel est prêt à copier.' },
    { title: 'Partagez-le', text: 'Envoyez-le à vos amis et clients, ou publiez-le sur votre site et vos réseaux sociaux.' },
    { title: 'Ils s’inscrivent et achètent', text: 'Un nouveau client crée un compte avec votre lien et achète un hébergement, un domaine, des e-mails ou un VPS.' },
    { title: 'Tout le monde y gagne', text: 'Il reçoit 15 $ de crédit après son premier achat payant. Vous gagnez 10 % sur ses 5 premiers achats éligibles.' },
  ],
  rulesTitle: 'Bon à savoir',
  rules: [
    'Les commissions sont validées après 30 jours, puis affichées comme approuvées dans votre tableau de bord.',
    'Les recharges de crédit, les services gratuits et les paiements remboursés ne comptent pas.',
    'Le filleul doit s’inscrire avec votre lien avant son premier achat. Se parrainer soi-même n’est pas autorisé.',
    'Votre tableau de bord affiche vos filleuls et vos commissions en attente, approuvées et payées, et vous recevez un récapitulatif mensuel par e-mail.',
    'Les versements se font sur demande dès 50 $ approuvés, par Mobile Money ou Stripe.',
  ],
  partnersTitle: 'Vous avez une entreprise ?',
  partnersText: 'Les revendeurs peuvent rejoindre le programme partenaires : un contrat signé et 15 % à 30 % de remise sur Reseller DirectAdmin et Reseller VPS.',
  partnersCta: 'Découvrir le programme partenaires',
  faqTitle: 'Questions fréquentes',
  faq: [
    { question: 'Qui peut participer ?', answer: 'Tous les clients KmerHosting. Rien à signer, aucun frais : votre lien de parrainage est dans votre tableau de bord.' },
    { question: 'Que reçoit la personne que je parraine ?', answer: '15 $ de crédit KmerHosting, ajoutés automatiquement après son premier achat payant. Ce n’est pas une réduction sur cet achat : elle paie le prix normal, puis le crédit arrive.' },
    { question: 'Quels achats rapportent une commission ?', answer: 'Les services payants comme l’hébergement, les domaines, les e-mails et les VPS, sur les 5 premiers achats éligibles de chaque client parrainé. Les recharges de crédit et les paiements remboursés ne comptent pas.' },
    { question: 'Quand suis-je payé ?', answer: 'Chaque commission reste en attente 30 jours, puis elle est approuvée. Dès 50 $ approuvés, vous pouvez demander un versement depuis votre tableau de bord, par Mobile Money ou Stripe.' },
  ],
  finalTitle: 'Votre lien vous attend dans votre tableau de bord',
  finalText: 'Connectez-vous, copiez-le, partagez-le.',
}

export function referralCopy(locale: KmerLocale): ReferralCopy {
  return locale === 'fr' ? fr : applyOverlay(en, (referralTranslations as Record<string, Overlay>)[locale])
}
