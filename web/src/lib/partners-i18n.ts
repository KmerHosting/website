import type { KmerLocale } from '@kmerhosting/i18n'
import { applyOverlay, type Overlay } from './i18n-overlay'
import partnersTranslations from './i18n/partners.json'
import partnersFunctionTexts from './i18n/partners-functions.json'

// Copy of kmerhosting.com/partners and /partners/apply. English and French are written; other
// locales use the translation tables in lib/i18n/partners.json. One partner model: the reseller,
// for Reseller Hosting DirectAdmin and Reseller VPS Server. The numbers below mirror the dash repo
// (table partner_discount_tiers, reseller_vps_plans); keep them in sync with CONTRACT there.

export const RESELLER_TIERS = [
  { key: 'bronze', percent: 15, mrrUsd: 0 },
  { key: 'silver', percent: 20, mrrUsd: 250 },
  { key: 'gold', percent: 25, mrrUsd: 1000 },
  { key: 'platinum', percent: 30, mrrUsd: 2000 },
] as const

export const RESELLER_VPS_PLANS = [
  { code: 'rv-start', name: 'Reseller VPS 8', vcpu: 4, ramGb: 8, diskGb: 160, maxVps: 8, trafficTb: 4, monthlyUsd: 9.99 },
  { code: 'rv-grow', name: 'Reseller VPS 20', vcpu: 8, ramGb: 16, diskGb: 320, maxVps: 20, trafficTb: 8, monthlyUsd: 19.99 },
  { code: 'rv-pro', name: 'Reseller VPS 40', vcpu: 16, ramGb: 32, diskGb: 640, maxVps: 40, trafficTb: 16, monthlyUsd: 39.99 },
  { code: 'rv-max', name: 'Reseller VPS 80', vcpu: 32, ramGb: 64, diskGb: 1200, maxVps: 80, trafficTb: 32, monthlyUsd: 74.99 },
] as const

type Option = { value: string; label: string }

export type PartnersCopy = {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  title: string
  intro: string
  apply: string
  seeTiers: string
  productsTitle: string
  productsIntro: string
  products: Array<{ key: 'da' | 'vps'; title: string; text: string; href: string }>
  tiersTitle: string
  tiersIntro: string
  tierNames: Record<string, string>
  tierBenefit: string
  tierFromActivation: string
  tierFromMrr: string
  tiersNote: string
  vpsTitle: string
  vpsIntro: string
  vpsSpecs: { vcpu: string; ram: string; disk: string; maxVps: string; traffic: string }
  vpsPerMonth: string
  vpsFeaturesTitle: string
  vpsFeatures: string[]
  vpsNote: string
  termsTitle: string
  terms: string[]
  stepsTitle: string
  steps: Array<{ title: string; text: string }>
  faqTitle: string
  faq: Array<{ question: string; answer: string }>
  ctaTitle: string
  ctaText: string
  // Application page
  applyMetaTitle: string
  applyTitle: string
  applyIntro: string
  applyAside: Array<{ title: string; text: string }>
  sections: { you: string; company: string; business: string; more: string }
  fields: {
    firstName: string; lastName: string; jobTitle: string; email: string; emailHelp: string; phone: string; phoneHelp: string
    company: string; website: string; websiteHelp: string; country: string; coreBusiness: string; products: string; revenue: string
    employees: string; services: string; servicesOther: string; expected: string; message: string; messageHelp: string
    select: string; optional: string
  }
  options: {
    coreBusiness: Option[]; products: Option[]; revenue: Option[]; employees: Option[]; services: Option[]; expected: Option[]
  }
  consent: (privacyLabel: string) => [string, string]
  privacy: string
  submit: string
  sending: string
  required: string
  invalidEmail: string
  invalidPhone: string
  chooseService: string
  chooseProduct: string
  captcha: string
  failed: string
  successTitle: string
  successText: (reference: string) => string
  successNext: string
  backToPartners: string
}

// Product names are not translated.
const PRODUCT_OPTIONS: Option[] = [
  { value: 'da', label: 'Reseller Hosting DirectAdmin' },
  { value: 'vps', label: 'Reseller VPS Server' },
]

const en: PartnersCopy = {
  metaTitle: 'Partner Program',
  metaDescription: 'Resell Reseller Hosting DirectAdmin and Reseller VPS Server under your brand. A 15% to 30% discount on every order and renewal, set by your monthly recurring revenue.',
  eyebrow: 'KmerHosting Partner Program',
  title: 'Resell KmerHosting under your brand',
  intro: 'One partner model for resellers. Buy Reseller Hosting DirectAdmin and Reseller VPS Server at a 15% to 30% discount and sell them to your own customers.',
  apply: 'Become a partner',
  seeTiers: 'See the discount tiers',
  productsTitle: 'Two products to resell',
  productsIntro: 'The partner discount applies to these two products.',
  products: [
    { key: 'da', title: 'Reseller Hosting DirectAdmin', text: 'White-label DirectAdmin accounts for your customers. Plans from $4.99 a month, with 15, 30, 80, 100 or unlimited accounts.', href: '/reseller-hosting' },
    { key: 'vps', title: 'Reseller VPS Server', text: 'A pool of vCPU, RAM, NVMe storage and traffic that you split into VPS for your customers. Pools from $9.99 a month.', href: '#reseller-vps' },
  ],
  tiersTitle: 'Discount tiers',
  tiersIntro: 'Your account starts at Bronze when you activate it. Your tier then follows your monthly recurring revenue (MRR).',
  tierNames: { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum' },
  tierBenefit: 'discount at purchase',
  tierFromActivation: 'From activation',
  tierFromMrr: 'From {mrr} MRR',
  tiersNote: 'MRR is the monthly value of your active Reseller Hosting and Reseller VPS services, based on the net price you paid: 12 months at $120 count as $10 a month. Your tier is measured at month close and kept for the whole next month. Exact terms are in your partner agreement.',
  vpsTitle: 'Reseller VPS Server',
  vpsIntro: 'Available to reseller partners. Each plan is a resource pool that you split into VPS for your customers.',
  vpsSpecs: { vcpu: '{n} vCPU', ram: '{n} GB RAM', disk: '{n} GB NVMe storage', maxVps: 'Up to {n} VPS', traffic: '{n} TB traffic' },
  vpsPerMonth: '/month',
  vpsFeaturesTitle: 'Included with every VPS in your pool',
  vpsFeatures: ['Size of your choice, 512 MB of RAM minimum', 'Choice of Linux distribution', 'Root password', 'Web terminal', 'Snapshots', 'A KmerHosting subdomain'],
  vpsNote: 'Billing every 1, 3, 6 or 12 months. Terms of 3, 6 and 12 months save 5%, 10% and 15% before your partner discount.',
  termsTitle: 'Good to know',
  terms: [
    'The partner discount is applied at purchase, on the net price, for new orders and renewals of Reseller Hosting DirectAdmin and Reseller VPS Server.',
    'Domains are not included. Every service comes with a KmerHosting subdomain, and your customers buy their domains separately.',
    'When no capacity is available, an order stays pending and its net amount is reserved on your balance. It is debited when the service is activated, and released if you cancel.',
  ],
  stepsTitle: 'How it works',
  steps: [
    { title: 'Apply', text: 'Fill in the application form with your company details and the products you want to resell.' },
    { title: 'Review and agreement', text: 'We review your application. If it is approved, you sign the partner agreement online.' },
    { title: 'Keep $50 available', text: 'Keep at least $50 of available balance in your account. It stays your credit and is not a fee.' },
    { title: 'Activate in the dashboard', text: 'Open the Reseller menu in your dashboard and activate your partner account. You start at Bronze.' },
  ],
  faqTitle: 'Questions',
  faq: [
    { question: 'Does it cost anything to become a partner?', answer: 'No. There is no fee to join and no minimum order. To activate your account you need at least $50 of available balance, which stays your credit.' },
    { question: 'How is this different from the Referral and Affiliate programs?', answer: 'The Referral program is open to every customer: share your link and earn a commission on the first 5 purchases of each person you refer. The Affiliate program is for people who promote KmerHosting to an audience and earn 20% for 12 months. The Partner Program is for resellers: you buy Reseller Hosting DirectAdmin and Reseller VPS Server at a 15% to 30% discount and sell to your own customers.' },
    { question: 'How is the partner discount applied?', answer: 'At purchase. You pay the net price directly, for new orders and renewals of Reseller Hosting DirectAdmin and Reseller VPS Server. Nothing is credited back afterwards.' },
    { question: 'When does my tier change?', answer: 'Your tier is calculated at month close from your MRR and applies for the whole next month. A new partner is at Bronze, 15%, from activation.' },
    { question: 'Who signs the agreement?', answer: 'A person allowed to commit your company. You sign online from the link we email you, and KmerHosting countersigns. Both of you receive the final PDF.' },
  ],
  ctaTitle: 'Ready to grow with KmerHosting?',
  ctaText: 'Apply in five minutes. We answer within five business days.',
  applyMetaTitle: 'Apply to the Partner Program',
  applyTitle: 'Become a KmerHosting partner',
  applyIntro: 'Tell us about your company and how you want to work with us. It takes about five minutes.',
  applyAside: [
    { title: 'Answer within 5 business days', text: 'A person from our partners team reviews every application.' },
    { title: 'Sign online', text: 'If approved, you receive your agreement by email and sign it in two minutes.' },
    { title: 'Free to join', text: 'No fee and no minimum order. You keep $50 of available balance to activate your account.' },
  ],
  sections: { you: 'About you', company: 'Your company', business: 'Your business', more: 'Anything else' },
  fields: {
    firstName: 'First name', lastName: 'Last name', jobTitle: 'Title', email: 'Business email address', emailHelp: 'We send your application updates and the agreement here.',
    phone: 'Business phone number', phoneHelp: 'With the country code, for example +1 202 555 0100.', company: 'Company name', website: 'Company website',
    websiteHelp: 'Optional.', country: 'Headquarters location (country)', coreBusiness: 'What is your core business?', products: 'Which products are you interested in?',
    revenue: 'Annual revenue (USD)', employees: 'How many employees do you have?', services: 'What technical services do you currently provide to your customers?',
    servicesOther: 'Other services', expected: 'How many clients do you expect to bring in the first year?', message: 'Anything else we should know?',
    messageHelp: 'Optional. Your clients, your projects, what you need from us.', select: 'Select an option', optional: 'optional',
  },
  options: {
    coreBusiness: [
      { value: 'agency', label: 'Web agency or design studio' }, { value: 'software', label: 'Software or SaaS company' },
      { value: 'it_services', label: 'IT services or managed services (MSP)' }, { value: 'reseller', label: 'Hosting or domain reseller' },
      { value: 'telecom', label: 'Telecom or internet provider' }, { value: 'freelancer', label: 'Freelancer or consultant' },
      { value: 'education', label: 'Training or education' }, { value: 'other', label: 'Other' },
    ],
    products: PRODUCT_OPTIONS,
    revenue: [
      { value: 'under_10k', label: 'Under $10,000' }, { value: '10k_50k', label: '$10,000 to $50,000' }, { value: '50k_250k', label: '$50,000 to $250,000' },
      { value: '250k_1m', label: '$250,000 to $1 million' }, { value: 'over_1m', label: 'Over $1 million' }, { value: 'undisclosed', label: 'Prefer not to say' },
    ],
    employees: [
      { value: '1', label: 'Just me' }, { value: '2_10', label: '2 to 10' }, { value: '11_50', label: '11 to 50' }, { value: '51_200', label: '51 to 200' }, { value: '200_plus', label: 'More than 200' },
    ],
    services: [
      { value: 'websites', label: 'Websites' }, { value: 'hosting', label: 'Hosting' }, { value: 'domains', label: 'Domains' }, { value: 'email', label: 'Email' },
      { value: 'cloud', label: 'Cloud or VPS' }, { value: 'software', label: 'Software development' }, { value: 'it_support', label: 'IT support' },
      { value: 'marketing', label: 'Digital marketing' }, { value: 'other', label: 'Other' },
    ],
    expected: [
      { value: '1_5', label: '1 to 5' }, { value: '6_20', label: '6 to 20' }, { value: '21_50', label: '21 to 50' }, { value: '50_plus', label: 'More than 50' }, { value: 'unknown', label: 'Not sure yet' },
    ],
  },
  consent: () => [
    'By submitting this form, you agree that KmerHosting may contact you by email, phone or WhatsApp about partnership opportunities with KmerHosting. To learn how KmerHosting processes and protects your personal information, see our ',
    '.',
  ],
  privacy: 'Privacy Policy',
  submit: 'Submit application',
  sending: 'Sending…',
  required: 'This field is required.',
  invalidEmail: 'Enter a valid email address.',
  invalidPhone: 'Enter a phone number with its country code.',
  chooseService: 'Choose at least one service.',
  chooseProduct: 'Choose at least one product.',
  captcha: 'Complete the security check.',
  failed: 'Your application could not be sent. Please try again.',
  successTitle: 'Application received',
  successText: (reference) => `Thank you. Your reference is ${reference}. A confirmation is on its way to your inbox.`,
  successNext: 'Our partners team answers within five business days. If your application is approved, you will receive the partner agreement to sign online.',
  backToPartners: 'Back to the Partner Program',
}

const fr: PartnersCopy = {
  ...en,
  metaTitle: 'Programme partenaires',
  metaDescription: 'Revendez Reseller Hosting DirectAdmin et Reseller VPS Server sous votre marque. De 15 % à 30 % de remise sur chaque commande et renouvellement, selon votre revenu mensuel récurrent.',
  eyebrow: 'Programme partenaires KmerHosting',
  title: 'Revendez KmerHosting sous votre marque',
  intro: 'Un seul modèle de partenariat, pour les revendeurs. Achetez Reseller Hosting DirectAdmin et Reseller VPS Server avec 15 % à 30 % de remise et vendez-les à vos propres clients.',
  apply: 'Devenir partenaire',
  seeTiers: 'Voir les niveaux de remise',
  productsTitle: 'Deux produits à revendre',
  productsIntro: 'La remise partenaire s’applique à ces deux produits.',
  products: [
    { key: 'da', title: 'Reseller Hosting DirectAdmin', text: 'Des comptes DirectAdmin en marque blanche pour vos clients. Offres dès 4,99 $ par mois, avec 15, 30, 80, 100 comptes ou un nombre illimité.', href: '/reseller-hosting' },
    { key: 'vps', title: 'Reseller VPS Server', text: 'Un pool de vCPU, de RAM, de stockage NVMe et de trafic que vous découpez en VPS pour vos clients. Pools dès 9,99 $ par mois.', href: '#reseller-vps' },
  ],
  tiersTitle: 'Niveaux de remise',
  tiersIntro: 'Votre compte démarre au niveau Bronze dès son activation. Votre niveau suit ensuite votre revenu mensuel récurrent (MRR).',
  tierBenefit: 'de remise à l’achat',
  tierFromActivation: 'Dès l’activation',
  tierFromMrr: 'Dès {mrr} de MRR',
  tiersNote: 'Le MRR est la valeur mensuelle de vos services Reseller Hosting et Reseller VPS actifs, calculée sur le prix net payé : 12 mois à 120 $ comptent pour 10 $ par mois. Votre niveau est mesuré à la clôture du mois et conservé tout le mois suivant. Les conditions exactes figurent dans votre contrat de partenariat.',
  vpsTitle: 'Reseller VPS Server',
  vpsIntro: 'Réservé aux partenaires revendeurs. Chaque offre est un pool de ressources que vous découpez en VPS pour vos clients.',
  vpsSpecs: { vcpu: '{n} vCPU', ram: '{n} Go de RAM', disk: '{n} Go de stockage NVMe', maxVps: 'Jusqu’à {n} VPS', traffic: '{n} To de trafic' },
  vpsPerMonth: '/mois',
  vpsFeaturesTitle: 'Inclus avec chaque VPS de votre pool',
  vpsFeatures: ['Taille libre, 512 Mo de RAM minimum', 'Choix de la distribution Linux', 'Mot de passe root', 'Terminal web', 'Snapshots', 'Un sous-domaine KmerHosting'],
  vpsNote: 'Facturation tous les 1, 3, 6 ou 12 mois. Les durées de 3, 6 et 12 mois font économiser 5 %, 10 % et 15 % avant votre remise partenaire.',
  termsTitle: 'Bon à savoir',
  terms: [
    'La remise partenaire est appliquée à l’achat, sur le prix net, pour les nouvelles commandes et les renouvellements de Reseller Hosting DirectAdmin et de Reseller VPS Server.',
    'Les domaines ne sont pas inclus. Chaque service est fourni avec un sous-domaine KmerHosting, et vos clients achètent leurs domaines séparément.',
    'Quand aucune capacité n’est disponible, la commande reste en attente et son montant net est réservé sur votre solde. Il est débité à la mise en service, et libéré si vous annulez.',
  ],
  stepsTitle: 'Comment ça marche',
  steps: [
    { title: 'Candidature', text: 'Remplissez le formulaire avec les informations de votre entreprise et les produits que vous voulez revendre.' },
    { title: 'Étude et contrat', text: 'Nous étudions votre candidature. Si elle est acceptée, vous signez le contrat de partenariat en ligne.' },
    { title: 'Gardez 50 $ disponibles', text: 'Gardez au moins 50 $ de solde disponible sur votre compte. Cette somme reste votre crédit et n’est pas un frais.' },
    { title: 'Activation dans le tableau de bord', text: 'Ouvrez le menu Revente de votre tableau de bord et activez votre compte partenaire. Vous démarrez au niveau Bronze.' },
  ],
  faqTitle: 'Questions',
  faq: [
    { question: 'Devenir partenaire est-il payant ?', answer: 'Non. Aucun frais d’adhésion et aucune commande minimum. Pour activer votre compte, il faut au moins 50 $ de solde disponible, qui reste votre crédit.' },
    { question: 'Quelle différence avec les programmes de parrainage et d’affiliation ?', answer: 'Le parrainage est ouvert à tous les clients : partagez votre lien et touchez une commission sur les 5 premiers achats de chaque filleul. L’affiliation s’adresse à ceux qui promeuvent KmerHosting auprès d’une audience et touchent 20 % pendant 12 mois. Le programme partenaires s’adresse aux revendeurs : vous achetez Reseller Hosting DirectAdmin et Reseller VPS Server avec 15 % à 30 % de remise et vous vendez à vos propres clients.' },
    { question: 'Comment la remise partenaire est-elle appliquée ?', answer: 'À l’achat. Vous payez directement le prix net, pour les nouvelles commandes et les renouvellements de Reseller Hosting DirectAdmin et de Reseller VPS Server. Rien n’est recrédité ensuite.' },
    { question: 'Quand mon niveau change-t-il ?', answer: 'Votre niveau est calculé à la clôture du mois à partir de votre MRR et s’applique tout le mois suivant. Un nouveau partenaire est au niveau Bronze, 15 %, dès l’activation.' },
    { question: 'Qui signe le contrat ?', answer: 'Une personne habilitée à engager votre entreprise. Vous signez en ligne depuis le lien envoyé par e-mail, puis KmerHosting contresigne. Vous recevez tous les deux le PDF final.' },
  ],
  ctaTitle: 'Prêt à grandir avec KmerHosting ?',
  ctaText: 'Postulez en cinq minutes. Réponse sous cinq jours ouvrés.',
  applyMetaTitle: 'Devenir partenaire',
  applyTitle: 'Devenez partenaire KmerHosting',
  applyIntro: 'Présentez votre entreprise et la façon dont vous souhaitez travailler avec nous. Cela prend environ cinq minutes.',
  applyAside: [
    { title: 'Réponse sous 5 jours ouvrés', text: 'Une personne de notre équipe partenaires étudie chaque candidature.' },
    { title: 'Signature en ligne', text: 'Si votre candidature est acceptée, vous recevez votre contrat par e-mail et le signez en deux minutes.' },
    { title: 'Adhésion gratuite', text: 'Aucun frais et aucune commande minimum. Vous gardez 50 $ de solde disponible pour activer votre compte.' },
  ],
  sections: { you: 'Vous', company: 'Votre entreprise', business: 'Votre activité', more: 'Autre chose' },
  fields: {
    firstName: 'Prénom', lastName: 'Nom', jobTitle: 'Fonction', email: 'Adresse e-mail professionnelle', emailHelp: 'Nous y envoyons le suivi de votre candidature et le contrat.',
    phone: 'Téléphone professionnel', phoneHelp: 'Avec l’indicatif du pays, par exemple +1 202 555 0100.', company: 'Nom de l’entreprise', website: 'Site web de l’entreprise',
    websiteHelp: 'Facultatif.', country: 'Siège (pays)', coreBusiness: 'Quelle est votre activité principale ?', products: 'Quels produits vous intéressent ?',
    revenue: 'Chiffre d’affaires annuel (USD)', employees: 'Combien d’employés avez-vous ?', services: 'Quels services techniques proposez-vous aujourd’hui à vos clients ?',
    servicesOther: 'Autres services', expected: 'Combien de clients pensez-vous apporter la première année ?', message: 'Autre chose à nous dire ?',
    messageHelp: 'Facultatif. Vos clients, vos projets, ce dont vous avez besoin.', select: 'Choisissez une option', optional: 'facultatif',
  },
  options: {
    coreBusiness: [
      { value: 'agency', label: 'Agence web ou studio de design' }, { value: 'software', label: 'Éditeur de logiciels ou de SaaS' },
      { value: 'it_services', label: 'Services IT ou infogérance' }, { value: 'reseller', label: 'Revendeur d’hébergement ou de domaines' },
      { value: 'telecom', label: 'Opérateur télécom ou fournisseur d’accès' }, { value: 'freelancer', label: 'Indépendant ou consultant' },
      { value: 'education', label: 'Formation ou enseignement' }, { value: 'other', label: 'Autre' },
    ],
    products: PRODUCT_OPTIONS,
    revenue: [
      { value: 'under_10k', label: 'Moins de 10 000 $' }, { value: '10k_50k', label: '10 000 $ à 50 000 $' }, { value: '50k_250k', label: '50 000 $ à 250 000 $' },
      { value: '250k_1m', label: '250 000 $ à 1 million $' }, { value: 'over_1m', label: 'Plus de 1 million $' }, { value: 'undisclosed', label: 'Je préfère ne pas le dire' },
    ],
    employees: [
      { value: '1', label: 'Moi seul' }, { value: '2_10', label: '2 à 10' }, { value: '11_50', label: '11 à 50' }, { value: '51_200', label: '51 à 200' }, { value: '200_plus', label: 'Plus de 200' },
    ],
    services: [
      { value: 'websites', label: 'Sites web' }, { value: 'hosting', label: 'Hébergement' }, { value: 'domains', label: 'Noms de domaine' }, { value: 'email', label: 'E-mail' },
      { value: 'cloud', label: 'Cloud ou VPS' }, { value: 'software', label: 'Développement logiciel' }, { value: 'it_support', label: 'Support informatique' },
      { value: 'marketing', label: 'Marketing digital' }, { value: 'other', label: 'Autre' },
    ],
    expected: [
      { value: '1_5', label: '1 à 5' }, { value: '6_20', label: '6 à 20' }, { value: '21_50', label: '21 à 50' }, { value: '50_plus', label: 'Plus de 50' }, { value: 'unknown', label: 'Je ne sais pas encore' },
    ],
  },
  consent: () => [
    'En envoyant ce formulaire, vous acceptez que KmerHosting vous contacte par e-mail, téléphone ou WhatsApp au sujet d’opportunités de partenariat avec KmerHosting. Pour savoir comment KmerHosting traite et protège vos données personnelles, consultez notre ',
    '.',
  ],
  privacy: 'Politique de confidentialité',
  submit: 'Envoyer ma candidature',
  sending: 'Envoi…',
  required: 'Ce champ est obligatoire.',
  invalidEmail: 'Saisissez une adresse e-mail valide.',
  invalidPhone: 'Saisissez un numéro avec l’indicatif du pays.',
  chooseService: 'Choisissez au moins un service.',
  chooseProduct: 'Choisissez au moins un produit.',
  captcha: 'Effectuez la vérification de sécurité.',
  failed: 'Votre candidature n’a pas pu être envoyée. Réessayez.',
  successTitle: 'Candidature reçue',
  successText: (reference) => `Merci. Votre référence est ${reference}. Une confirmation arrive dans votre boîte mail.`,
  successNext: 'Notre équipe partenaires répond sous cinq jours ouvrés. Si votre candidature est acceptée, vous recevrez le contrat de partenariat à signer en ligne.',
  backToPartners: 'Retour au programme partenaires',
}

type PartnersFunctionTexts = { consent: [string, string]; success: string }

export function partnersCopy(locale: KmerLocale): PartnersCopy {
  if (locale === 'fr') return fr
  const base = applyOverlay(en, (partnersTranslations as Record<string, Overlay>)[locale])
  const texts = (partnersFunctionTexts as unknown as Record<string, PartnersFunctionTexts>)[locale]
  if (!texts) return base
  return {
    ...base,
    consent: () => [texts.consent[0], texts.consent[1]],
    successText: (reference) => texts.success.replace('{reference}', reference),
  }
}

/** USD amount in the reader's language, without decimals when the amount is whole. */
export function formatUsd(locale: string, amount: number): string {
  const whole = Number.isInteger(amount)
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(amount)
  } catch {
    return `$${whole ? amount.toLocaleString('en-US') : amount.toFixed(2)}`
  }
}

export function formatNumber(locale: string, amount: number): string {
  try { return new Intl.NumberFormat(locale).format(amount) } catch { return amount.toLocaleString('en-US') }
}
