import { applyOverlay } from '@/lib/i18n-overlay'
import { pageOverlay } from '@/lib/page-overlay'
import type { KmerLocale } from '@/lib/locales'

// kmerhosting.com/affiliates and /affiliates/apply: the Affiliate program for promoters
// (bloggers, YouTubers, communities, comparison sites). Customer referrals live in
// referral-i18n.ts and businesses in partners-i18n.ts. Keep the numbers in sync with the dash
// repo (affiliate-program function: 20% for 12 months, 30 days validation).
// English and French are written; other locales use English, like the Partners page.

export const AFFILIATE_RATE = '20%'
export const AFFILIATE_MONTHS = 12

export type Choice = { value: string; label: string }

export type AffiliatesCopy = {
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
  compareTitle: string
  compareIntro: string
  compare: Array<{ name: string; who: string; reward: string; how: string; cta: string; href: string }>
  faqTitle: string
  faq: Array<{ question: string; answer: string }>
  finalTitle: string
  finalText: string
  apply: {
    metaTitle: string
    metaDescription: string
    title: string
    intro: string
    aside: Array<{ title: string; text: string }>
    sections: { you: string; channel: string }
    fields: Record<'name' | 'email' | 'emailHelp' | 'website' | 'channel' | 'audience' | 'country' | 'language' | 'plan' | 'planHelp' | 'select' | 'optional', string>
    channels: Choice[]
    audiences: Choice[]
    required: string
    invalidEmail: string
    invalidUrl: string
    captcha: string
    failed: string
    submit: string
    sending: string
    consent: () => [string, string]
    privacy: string
    successTitle: string
    successText: (reference: string) => string
    successNext: string
    back: string
  }
}

const en: AffiliatesCopy = {
  metaTitle: 'Affiliate program',
  metaDescription: 'Promote KmerHosting and earn 20% of every purchase and renewal your customers pay during the 12 months after they sign up, whatever the plan length. Built for bloggers, creators, communities and comparison sites.',
  eyebrow: 'KmerHosting Affiliate program',
  title: 'Turn your audience into recurring income',
  intro: 'Review, recommend and compare KmerHosting on your blog, channel, newsletter or community. For 12 months after a customer signs up with your link, you earn 20% of everything they pay: new services and renewals, whether they choose 1 month, 1 year or more.',
  cta: 'Apply to the Affiliate program',
  ctaHint: 'Free to join. We review applications within five business days.',
  numbers: [
    { value: '20%', label: 'commission on every paid purchase and renewal' },
    { value: '12 months', label: 'of commission from each customer’s sign-up, on every payment' },
    { value: '30 days', label: 'validation, then approved and payable' },
  ],
  stepsTitle: 'How it works',
  steps: [
    { title: 'Apply', text: 'Tell us where you publish and who follows you. It takes about two minutes.' },
    { title: 'Get approved', text: 'Once approved, you receive your affiliate code and tracking link in your Dashboard, under Affiliate program.' },
    { title: 'Promote', text: 'Share your link in articles, videos, newsletters, communities or comparison tables.' },
    { title: 'Earn', text: 'For 12 months from their sign-up, you earn 20% of each purchase and renewal your customers pay, and follow every customer in your Dashboard.' },
  ],
  rulesTitle: 'Good to know',
  rules: [
    'Commissions are validated for 30 days, then approved. Refunded or reversed payments do not count.',
    'Credit top-ups and free services do not earn commission.',
    'A customer is attributed to the first program they signed up through: an affiliate link or a customer referral link, never both.',
    'Self-referral, coupon-site hijacking, trademark bidding and misleading claims are not allowed and can end your participation.',
    'No unsolicited messages: no spam by email, SMS, WhatsApp, Telegram or other messaging apps. In community groups, share your link only where the group’s rules allow it.',
    'Commission is paid on paid purchases and renewals only. Sign-ups, registrations or activations alone are not paid.',
    'You can create one link per community, page or country from your Dashboard (same code, a different link name) and see the results of each link.',
    'Payouts are made on request once you have at least $50 approved, by Mobile Money or Stripe.',
    'The tracking cookie lasts 60 days: a visitor who signs up within 60 days of clicking your link is attributed to you.',
  ],
  compareTitle: 'Which program is right for you?',
  compareIntro: 'KmerHosting has three programs. They do not overlap: pick the one that matches how you work with us.',
  compare: [
    { name: 'Referral program', who: 'Any KmerHosting customer who recommends us to friends and colleagues.', reward: '$15 credit for the friend, 10% for you on their first 5 purchases.', how: 'Instant: your link is in your Dashboard, nothing to sign.', cta: 'See the Referral program', href: '/referral' },
    { name: 'Affiliate program', who: 'Bloggers, creators, communities and comparison sites with an audience.', reward: '20% of every purchase and renewal paid in the 12 months after the customer signs up.', how: 'Application reviewed by our team, then a tracking link and code.', cta: 'Apply as an affiliate', href: '/affiliates/apply' },
    { name: 'Partner Program', who: 'Agencies, resellers and IT companies that resell or manage hosting for clients.', reward: '15% to 30% discount on Reseller DirectAdmin and Reseller VPS.', how: 'Signed agreement, $50 available balance and activation in your Dashboard.', cta: 'Discover the Partner Program', href: '/partners' },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { question: 'Who can become an affiliate?', answer: 'Anyone with a public audience: a blog, a YouTube or social channel, a newsletter, a community or a comparison site. You need a KmerHosting account to see your stats; you can create it after you are approved.' },
    { question: 'How long does a customer count for me?', answer: 'For 12 months from the day they sign up with your link. Every purchase and renewal they pay during that time earns you 20%, whatever the plan length: a 1-month plan renewed every month counts each month, a 1-year plan bought in month 3 counts in full. Payments after the 12 months do not earn commission.' },
    { question: 'How is this different from the Referral program?', answer: 'The Referral program is for customers who want to recommend KmerHosting to people they know: it gives the friend a $15 credit and pays 10% on their first 5 purchases, with no application. The Affiliate program is for people who promote KmerHosting to an audience: it needs an approval and pays more, for longer.' },
    { question: 'How is this different from the Partner Program?', answer: 'Partners are resellers: they buy Reseller Hosting DirectAdmin and Reseller VPS Server at a 15% to 30% discount and sell to their own customers. Affiliates earn a commission for sending new customers and do not resell anything.' },
    { question: 'When am I paid?', answer: 'Each commission is pending for 30 days, then approved. You can ask for a payout once you have at least $50 approved.' },
  ],
  finalTitle: 'Ready to start earning?',
  finalText: 'Apply in two minutes. We answer within five business days.',
  apply: {
    metaTitle: 'Apply to the Affiliate program',
    metaDescription: 'Apply to promote KmerHosting and earn 20% of what your customers pay in the 12 months after they sign up. We answer within five business days.',
    title: 'Apply to the Affiliate program',
    intro: 'Tell us about your audience and how you plan to promote KmerHosting. We review every application within five business days.',
    aside: [
      { title: 'What you earn', text: '20% of every purchase and renewal a customer pays during the 12 months after signing up with your link.' },
      { title: 'What happens next', text: 'We email you the decision. Once approved, your code and link appear in your Dashboard.' },
      { title: 'Customer or business?', text: 'Just want to share KmerHosting with friends? Use the Referral program. Reselling for clients? See the Partner Program.' },
    ],
    sections: { you: 'About you', channel: 'Your channel' },
    fields: {
      name: 'Full name', email: 'Email', emailHelp: 'Use the email of your KmerHosting account if you already have one.', website: 'Website or channel URL', channel: 'Main channel', audience: 'Audience size',
      country: 'Country', language: 'Main language of your audience', plan: 'How will you promote KmerHosting?', planHelp: 'Content ideas, pages or videos where the link will appear.', select: 'Select', optional: 'optional',
    },
    channels: [
      { value: 'blog', label: 'Blog or website' }, { value: 'youtube', label: 'YouTube or video' }, { value: 'tiktok', label: 'TikTok' }, { value: 'instagram', label: 'Instagram' },
      { value: 'facebook', label: 'Facebook page or group' }, { value: 'x', label: 'X (Twitter)' }, { value: 'linkedin', label: 'LinkedIn' }, { value: 'whatsapp', label: 'WhatsApp channel or community' },
      { value: 'telegram', label: 'Telegram channel or group' }, { value: 'discord', label: 'Discord server' }, { value: 'social', label: 'Other social media' }, { value: 'newsletter', label: 'Newsletter' },
      { value: 'podcast', label: 'Podcast' }, { value: 'community', label: 'Community or forum' }, { value: 'directory', label: 'Directory or listing site' }, { value: 'review', label: 'Review or comparison site' },
      { value: 'education', label: 'Courses, school or training' }, { value: 'events', label: 'Events or meetups' }, { value: 'agency', label: 'Agency, freelancer or consultant' }, { value: 'other', label: 'Other' },
    ],
    audiences: [
      { value: 'lt1k', label: 'Under 1,000' }, { value: '1k-10k', label: '1,000 to 10,000' }, { value: '10k-100k', label: '10,000 to 100,000' }, { value: 'gt100k', label: 'More than 100,000' },
    ],
    required: 'This field is required.',
    invalidEmail: 'Enter a valid email address.',
    invalidUrl: 'Enter a valid address starting with https://',
    captcha: 'Please complete the security check.',
    failed: 'We could not send your application. Please try again.',
    submit: 'Send my application',
    sending: 'Sending',
    consent: () => ['By sending this form you agree that KmerHosting processes your data to review your application, as described in our ', '.'],
    privacy: 'Privacy Policy',
    successTitle: 'Application received',
    successText: (reference) => `Your reference is ${reference}. We sent a confirmation to your email.`,
    successNext: 'We will email you our decision within five business days.',
    back: 'Back to the Affiliate program',
  },
}

const fr: AffiliatesCopy = {
  metaTitle: 'Programme d’affiliation',
  metaDescription: 'Faites la promotion de KmerHosting et gagnez 20 % de chaque achat et renouvellement que vos clients paient pendant les 12 mois qui suivent leur inscription, quelle que soit la durée de l’offre. Pour blogueurs, créateurs, communautés et comparateurs.',
  eyebrow: 'Programme d’affiliation KmerHosting',
  title: 'Transformez votre audience en revenu récurrent',
  intro: 'Testez, recommandez et comparez KmerHosting sur votre blog, votre chaîne, votre newsletter ou votre communauté. Pendant 12 mois à partir de l’inscription d’un client avec votre lien, vous touchez 20 % de tout ce qu’il paie : nouveaux services et renouvellements, qu’il choisisse 1 mois, 1 an ou plus.',
  cta: 'Candidater au programme d’affiliation',
  ctaHint: 'Gratuit. Nous étudions les candidatures sous cinq jours ouvrés.',
  numbers: [
    { value: '20 %', label: 'de commission sur chaque achat et renouvellement' },
    { value: '12 mois', label: 'de commission à partir de l’inscription de chaque client, sur chaque paiement' },
    { value: '30 jours', label: 'de validation, puis approuvée et payable' },
  ],
  stepsTitle: 'Comment ça marche',
  steps: [
    { title: 'Candidatez', text: 'Dites-nous où vous publiez et qui vous suit. Cela prend environ deux minutes.' },
    { title: 'Soyez approuvé', text: 'Une fois approuvé, vous recevez votre code et votre lien de suivi dans votre tableau de bord, sous Affiliation.' },
    { title: 'Promouvez', text: 'Partagez votre lien dans vos articles, vidéos, newsletters, communautés ou tableaux comparatifs.' },
    { title: 'Gagnez', text: 'Pendant 12 mois à partir de leur inscription, vous touchez 20 % de chaque achat et renouvellement payé par vos clients, et suivez chacun d’eux dans votre tableau de bord.' },
  ],
  rulesTitle: 'Bon à savoir',
  rules: [
    'Les commissions sont validées 30 jours, puis approuvées. Les paiements remboursés ou annulés ne comptent pas.',
    'Les recharges de crédit et les services gratuits ne donnent pas de commission.',
    'Un client est attribué au premier programme par lequel il s’est inscrit : un lien d’affiliation ou un lien de parrainage, jamais les deux.',
    'L’auto-parrainage, le détournement sur les sites de coupons, les enchères sur la marque et les promesses trompeuses sont interdits et peuvent mettre fin à votre participation.',
    'Aucun message non sollicité : pas de spam par email, SMS, WhatsApp, Telegram ou autre messagerie. Dans les groupes, ne partagez votre lien que si les règles du groupe le permettent.',
    'Seuls les achats et renouvellements payés donnent une commission. Une inscription ou une activation seule n’est pas rémunérée.',
    'Vous pouvez créer un lien par communauté, page ou pays depuis votre tableau de bord (même code, nom de lien différent) et voir les résultats de chaque lien.',
    'Les versements se font sur demande dès 50 $ approuvés, par Mobile Money ou Stripe.',
    'Le cookie de suivi dure 60 jours : un visiteur qui s’inscrit dans les 60 jours suivant le clic sur votre lien vous est attribué.',
  ],
  compareTitle: 'Quel programme vous correspond ?',
  compareIntro: 'KmerHosting propose trois programmes. Ils ne se recoupent pas : choisissez celui qui correspond à votre façon de travailler avec nous.',
  compare: [
    { name: 'Programme de parrainage', who: 'Tout client KmerHosting qui nous recommande à ses amis et collègues.', reward: '15 $ de crédit pour l’ami, 10 % pour vous sur ses 5 premiers achats.', how: 'Immédiat : votre lien est dans votre tableau de bord, rien à signer.', cta: 'Voir le programme de parrainage', href: '/referral' },
    { name: 'Programme d’affiliation', who: 'Blogueurs, créateurs, communautés et comparateurs qui ont une audience.', reward: '20 % de chaque achat et renouvellement payé dans les 12 mois qui suivent l’inscription du client.', how: 'Candidature étudiée par notre équipe, puis lien de suivi et code.', cta: 'Candidater comme affilié', href: '/affiliates/apply' },
    { name: 'Programme partenaires', who: 'Agences, revendeurs et entreprises IT qui revendent ou gèrent de l’hébergement pour leurs clients.', reward: '15 % à 30 % de remise sur Reseller DirectAdmin et Reseller VPS.', how: 'Contrat signé, 50 $ de solde disponible et activation dans votre tableau de bord.', cta: 'Découvrir le programme partenaires', href: '/partners' },
  ],
  faqTitle: 'Questions fréquentes',
  faq: [
    { question: 'Qui peut devenir affilié ?', answer: 'Toute personne qui a une audience publique : un blog, une chaîne YouTube ou de réseaux sociaux, une newsletter, une communauté ou un comparateur. Il faut un compte KmerHosting pour voir vos statistiques ; vous pouvez le créer après votre approbation.' },
    { question: 'Combien de temps un client compte-t-il pour moi ?', answer: 'Pendant 12 mois à partir du jour où il s’inscrit avec votre lien. Chaque achat et renouvellement qu’il paie pendant cette période vous rapporte 20 %, quelle que soit la durée de l’offre : une offre mensuelle renouvelée chaque mois compte chaque mois, une offre d’un an achetée au 3e mois compte en entier. Les paiements après ces 12 mois ne donnent pas de commission.' },
    { question: 'Quelle différence avec le programme de parrainage ?', answer: 'Le parrainage s’adresse aux clients qui veulent recommander KmerHosting à leurs proches : l’ami reçoit 15 $ de crédit et vous touchez 10 % sur ses 5 premiers achats, sans candidature. L’affiliation s’adresse à ceux qui promeuvent KmerHosting auprès d’une audience : elle demande une approbation et rémunère davantage, plus longtemps.' },
    { question: 'Quelle différence avec le programme partenaires ?', answer: 'Les partenaires sont des revendeurs : ils achètent Reseller Hosting DirectAdmin et Reseller VPS Server avec 15 % à 30 % de remise et vendent à leurs propres clients. Les affiliés touchent une commission pour avoir apporté de nouveaux clients et ne revendent rien.' },
    { question: 'Quand suis-je payé ?', answer: 'Chaque commission reste en attente 30 jours, puis elle est approuvée. Vous pouvez demander un versement dès 50 $ approuvés.' },
  ],
  finalTitle: 'Prêt à gagner ?',
  finalText: 'Candidatez en deux minutes. Réponse sous cinq jours ouvrés.',
  apply: {
    metaTitle: 'Candidater au programme d’affiliation',
    metaDescription: 'Candidatez pour promouvoir KmerHosting et gagner 20 % de ce que vos clients paient dans les 12 mois qui suivent leur inscription. Réponse sous cinq jours ouvrés.',
    title: 'Candidater au programme d’affiliation',
    intro: 'Parlez-nous de votre audience et de la façon dont vous comptez promouvoir KmerHosting. Nous étudions chaque candidature sous cinq jours ouvrés.',
    aside: [
      { title: 'Ce que vous gagnez', text: '20 % de chaque achat et renouvellement payé par un client pendant les 12 mois qui suivent son inscription avec votre lien.' },
      { title: 'Et ensuite', text: 'Nous vous envoyons la décision par e-mail. Une fois approuvé, votre code et votre lien apparaissent dans votre tableau de bord.' },
      { title: 'Client ou entreprise ?', text: 'Vous voulez juste partager KmerHosting avec vos amis ? Utilisez le parrainage. Vous revendez pour des clients ? Voyez le programme partenaires.' },
    ],
    sections: { you: 'Vous', channel: 'Votre canal' },
    fields: {
      name: 'Nom complet', email: 'E-mail', emailHelp: 'Utilisez l’e-mail de votre compte KmerHosting si vous en avez déjà un.', website: 'Site ou URL de la chaîne', channel: 'Canal principal', audience: 'Taille de l’audience',
      country: 'Pays', language: 'Langue principale de votre audience', plan: 'Comment promouvrez-vous KmerHosting ?', planHelp: 'Idées de contenu, pages ou vidéos où le lien apparaîtra.', select: 'Choisir', optional: 'facultatif',
    },
    channels: [
      { value: 'blog', label: 'Blog ou site web' }, { value: 'youtube', label: 'YouTube ou vidéo' }, { value: 'tiktok', label: 'TikTok' }, { value: 'instagram', label: 'Instagram' },
      { value: 'facebook', label: 'Page ou groupe Facebook' }, { value: 'x', label: 'X (Twitter)' }, { value: 'linkedin', label: 'LinkedIn' }, { value: 'whatsapp', label: 'Chaîne ou communauté WhatsApp' },
      { value: 'telegram', label: 'Chaîne ou groupe Telegram' }, { value: 'discord', label: 'Serveur Discord' }, { value: 'social', label: 'Autres réseaux sociaux' }, { value: 'newsletter', label: 'Newsletter' },
      { value: 'podcast', label: 'Podcast' }, { value: 'community', label: 'Communauté ou forum' }, { value: 'directory', label: 'Annuaire ou site de listes' }, { value: 'review', label: 'Comparateur ou site d’avis' },
      { value: 'education', label: 'Cours, école ou formation' }, { value: 'events', label: 'Événements ou meetups' }, { value: 'agency', label: 'Agence, freelance ou consultant' }, { value: 'other', label: 'Autre' },
    ],
    audiences: [
      { value: 'lt1k', label: 'Moins de 1 000' }, { value: '1k-10k', label: '1 000 à 10 000' }, { value: '10k-100k', label: '10 000 à 100 000' }, { value: 'gt100k', label: 'Plus de 100 000' },
    ],
    required: 'Ce champ est obligatoire.',
    invalidEmail: 'Saisissez une adresse e-mail valide.',
    invalidUrl: 'Saisissez une adresse valide commençant par https://',
    captcha: 'Veuillez terminer la vérification de sécurité.',
    failed: 'Nous n’avons pas pu envoyer votre candidature. Veuillez réessayer.',
    submit: 'Envoyer ma candidature',
    sending: 'Envoi en cours',
    consent: () => ['En envoyant ce formulaire, vous acceptez que KmerHosting traite vos données pour étudier votre candidature, comme décrit dans notre ', '.'],
    privacy: 'politique de confidentialité',
    successTitle: 'Candidature reçue',
    successText: (reference) => `Votre référence est ${reference}. Nous avons envoyé une confirmation à votre adresse e-mail.`,
    successNext: 'Nous vous enverrons notre décision par e-mail sous cinq jours ouvrés.',
    back: 'Retour au programme d’affiliation',
  },
}

// Function texts are stored as plain strings: "apply.consent0", "apply.consent1" and "apply.successText" ({reference}).
export function affiliatesCopy(locale: KmerLocale): AffiliatesCopy {
  if (locale === 'fr') return fr
  const overlay = pageOverlay('affiliates', locale)
  const base = applyOverlay(en, overlay)
  if (!overlay) return base
  const consent: [string, string] | null = overlay['apply.consent0'] ? [overlay['apply.consent0'], overlay['apply.consent1'] ?? '.'] : null
  const success = overlay['apply.successText']
  return {
    ...base,
    apply: {
      ...base.apply,
      ...(consent ? { consent: () => consent } : {}),
      ...(success ? { successText: (reference: string) => success.replace('{reference}', reference) } : {}),
    },
  }
}
