import { applyOverlay } from '@/lib/i18n-overlay'
import { pageOverlay } from '@/lib/page-overlay'
import type { KmerLocale } from '@/lib/locales'

// kmerhosting.com/security, /careers, /compare and the product updates on /changelog.
// English and French are written; other locales use English, like the Partners page.
// Only facts that the docs (platform/security.mdx), the dashboard and the catalog back up.

export type SecurityCopy = {
  metaTitle: string
  metaDescription: string
  title: string
  intro: string
  report: string
  status: string
  controlsTitle: string
  controls: Array<[string, string]>
  sharedTitle: string
  sharedIntro: string
  shared: Array<[string, string]>
  reportTitle: string
  reportIntro: string
  reportRows: Array<[string, string]>
}

const securityEn: SecurityCopy = {
  metaTitle: 'Security',
  metaDescription: 'How KmerHosting protects accounts and services, what stays your responsibility, and how to report a security issue.',
  title: 'Security.',
  intro: 'How we protect your account and services, what stays with you, and how to reach us about a security issue.',
  report: 'Report an issue',
  status: 'System status',
  controlsTitle: 'What we operate',
  controls: [
    ['Sign-in protection', 'Two-factor authentication with an authenticator app (TOTP). New passwords are checked against known breaches without sending the password itself.'],
    ['API keys and OAuth', 'API keys carry only the scopes you give them and can be limited to trusted IP addresses. Hosted MCP connections use OAuth.'],
    ['Hosting protection', 'Free SSL certificates, Imunify360 on shared and reseller hosting, and JetBackup backups (weekly or daily depending on the plan). The dates of the available backup copies are listed in JetBackup.'],
    ['Email protection', 'DKIM signing, TLS encryption, and spam and malware filtering on Email Hosting.'],
    ['Temporary access links', 'Control-panel, File Manager, webmail and terminal links are temporary. Let an exposed link expire and create a new one.'],
    ['Developer interfaces', 'Public interfaces expose only documented customer operations. They give no infrastructure credentials or administrator access.'],
  ],
  sharedTitle: 'Shared responsibility',
  sharedIntro: 'KmerHosting protects the platform. You protect your credentials, applications and data.',
  shared: [
    ['Credentials', 'Use a unique KmerHosting password, protect the account email and rotate exposed mailbox, panel, server and database credentials.'],
    ['Applications', 'Keep applications, dependencies and operating systems updated on servers where you have administrative access.'],
    ['Backups', 'Keep independent backups and test restoring them.'],
    ['Notifications', 'Review important account and service notifications.'],
  ],
  reportTitle: 'Reporting a security issue',
  reportIntro: 'We read every report.',
  reportRows: [
    ['Vulnerability or compromise', 'Write to hello@kmerhosting.com with the subject "Security report". Describe what you found and how to reproduce it. Please do not access data that is not yours.'],
    ['Suspected account compromise', 'Open a request on the Support page, and check the status page for platform-wide incidents.'],
    ['Machine-readable contact', 'See /.well-known/security.txt.'],
  ],
}

const securityFr: SecurityCopy = {
  metaTitle: 'Sécurité',
  metaDescription: 'Comment KmerHosting protège les comptes et les services, ce qui reste à votre charge et comment signaler un problème de sécurité.',
  title: 'Sécurité.',
  intro: 'Comment nous protégeons votre compte et vos services, ce qui reste à votre charge et comment nous joindre pour un problème de sécurité.',
  report: 'Signaler un problème',
  status: 'État du système',
  controlsTitle: 'Ce que nous opérons',
  controls: [
    ['Protection de la connexion', 'Authentification à deux facteurs avec une application d’authentification (TOTP). Les nouveaux mots de passe sont comparés aux fuites connues sans envoyer le mot de passe lui-même.'],
    ['Clés API et OAuth', 'Les clés API n’ont que les droits que vous leur donnez et peuvent être limitées à des adresses IP de confiance. Les connexions MCP hébergées utilisent OAuth.'],
    ['Protection de l’hébergement', 'Certificats SSL gratuits, Imunify360 sur l’hébergement mutualisé et revendeur, et sauvegardes JetBackup (hebdomadaires ou quotidiennes selon l’offre). Les dates des sauvegardes disponibles sont indiquées dans JetBackup.'],
    ['Protection e-mail', 'Signature DKIM, chiffrement TLS et filtrage anti-spam et antimalware sur l’hébergement e-mail.'],
    ['Liens d’accès temporaires', 'Les liens du panneau de contrôle, du gestionnaire de fichiers, du webmail et du terminal sont temporaires. Laissez un lien exposé expirer et créez-en un nouveau.'],
    ['Interfaces développeur', 'Les interfaces publiques n’exposent que des opérations client documentées. Elles ne donnent ni identifiants d’infrastructure ni accès administrateur.'],
  ],
  sharedTitle: 'Responsabilité partagée',
  sharedIntro: 'KmerHosting protège la plateforme. Vous protégez vos identifiants, vos applications et vos données.',
  shared: [
    ['Identifiants', 'Utilisez un mot de passe KmerHosting unique, protégez l’e-mail du compte et changez les identifiants de boîte mail, de panneau, de serveur et de base de données exposés.'],
    ['Applications', 'Gardez applications, dépendances et systèmes à jour sur les serveurs où vous avez un accès administrateur.'],
    ['Sauvegardes', 'Conservez des sauvegardes indépendantes et testez leur restauration.'],
    ['Notifications', 'Consultez les notifications importantes du compte et des services.'],
  ],
  reportTitle: 'Signaler un problème de sécurité',
  reportIntro: 'Nous lisons chaque signalement.',
  reportRows: [
    ['Vulnérabilité ou compromission', 'Écrivez à hello@kmerhosting.com avec l’objet « Security report ». Décrivez ce que vous avez trouvé et comment le reproduire. N’accédez pas à des données qui ne sont pas les vôtres.'],
    ['Compromission présumée d’un compte', 'Ouvrez une demande sur la page Support et consultez la page d’état pour les incidents touchant la plateforme.'],
    ['Contact lisible par machine', 'Voir /.well-known/security.txt.'],
  ],
}

export function securityCopy(locale: KmerLocale | string): SecurityCopy {
  return locale === 'fr' ? securityFr : applyOverlay(securityEn, pageOverlay('security', locale))
}

export type CareersCopy = {
  metaTitle: string
  metaDescription: string
  title: string
  intro: string
  cta: string
  rolesTitle: string
  rolesIntro: string
  roles: Array<[string, string]>
  applyTitle: string
  applyIntro: string
  apply: Array<[string, string]>
}

const careersEn: CareersCopy = {
  metaTitle: 'Careers',
  metaDescription: 'KmerHosting has no open roles right now. Send an open application and we will keep it on file.',
  title: 'Careers.',
  intro: 'We are a small team building hosting, domains, email and VPS in one account.',
  cta: 'Send an open application',
  rolesTitle: 'Open roles',
  rolesIntro: 'There are no open roles right now.',
  roles: [['No open roles', 'When we hire, the role will be listed on this page.']],
  applyTitle: 'Open applications',
  applyIntro: 'If you think you could help, write to us anyway.',
  apply: [
    ['What to send', 'A short note on what you do best, links to your work (code, writing or projects) and the country and time zone you work from.'],
    ['Where to send it', 'hello@kmerhosting.com with the subject "Careers".'],
    ['What happens next', 'We read every message. We reply when we have a role that fits.'],
  ],
}

const careersFr: CareersCopy = {
  metaTitle: 'Carrières',
  metaDescription: 'KmerHosting n’a aucun poste ouvert pour le moment. Envoyez une candidature spontanée, nous la gardons.',
  title: 'Carrières.',
  intro: 'Nous sommes une petite équipe qui réunit hébergement, domaines, e-mail et VPS dans un seul compte.',
  cta: 'Envoyer une candidature spontanée',
  rolesTitle: 'Postes ouverts',
  rolesIntro: 'Aucun poste n’est ouvert pour le moment.',
  roles: [['Aucun poste ouvert', 'Quand nous recrutons, le poste est publié sur cette page.']],
  applyTitle: 'Candidatures spontanées',
  applyIntro: 'Si vous pensez pouvoir nous aider, écrivez-nous quand même.',
  apply: [
    ['Que nous envoyer', 'Un court mot sur ce que vous faites de mieux, des liens vers votre travail (code, textes ou projets) ainsi que votre pays et votre fuseau horaire.'],
    ['Où l’envoyer', 'hello@kmerhosting.com avec l’objet « Careers ».'],
    ['Et ensuite', 'Nous lisons chaque message. Nous répondons quand un poste correspond.'],
  ],
}

export function careersCopy(locale: KmerLocale | string): CareersCopy {
  return locale === 'fr' ? careersFr : applyOverlay(careersEn, pageOverlay('careers', locale))
}

export type CompareCopy = {
  metaTitle: string
  metaDescription: string
  title: string
  intro: string
  from: string
  perMonth: string
  unavailable: string
  vpsTitle: string
  vpsIntro: string
  vpsFeatures: string[]
  vpsLxc: string[]
  vpsKvm: string[]
  panelTitle: string
  panelIntro: string
  panelFeatures: string[]
  panelDirectAdmin: string[]
  panelCpanel: string[]
  rowLabels: { price: string; status: string }
  statusAvailable: string
  statusOutOfStock: string
  noteTitle: string
  note: string
  see: string
  pricing: string
}

const compareEn: CompareCopy = {
  metaTitle: 'Compare hosting options',
  metaDescription: 'Shared hosting, VPS Hosting (LXC) and VPS Hosting (KVM) VPS, and cPanel against DirectAdmin: what each includes, side by side.',
  title: 'Compare hosting options.',
  intro: 'Pick between shared hosting and a VPS, then between the two control panels. Every value below comes from the live catalog.',
  from: 'From',
  perMonth: '/month',
  unavailable: 'Not available to order',
  vpsTitle: 'Shared hosting, VPS Hosting (LXC) and VPS Hosting (KVM) VPS',
  vpsIntro: 'Shared hosting is managed for you. A VPS gives you root access and more control.',
  vpsFeatures: ['Best for', 'Access', 'Isolation', 'Storage'],
  vpsLxc: ['Developers who want control beyond shared hosting', 'Full root and SSH access, snapshots, reinstall, rescue mode, paid backups', 'Lightweight Linux container (LXC)', 'NVMe-backed SSD'],
  vpsKvm: ['Workloads that need full virtual machine isolation', 'Root access', 'Isolated virtual machine with dedicated resources', 'SSD and NVMe options'],
  panelTitle: 'cPanel and DirectAdmin',
  panelIntro: 'Both shared hosting products include the same platform features. The difference is the control panel.',
  panelFeatures: ['Control panel', 'Web server', 'Security', 'Backups', 'Runtimes'],
  panelDirectAdmin: ['DirectAdmin', 'LiteSpeed Enterprise', 'Free SSL and Imunify360', 'Weekly or daily JetBackup, depending on plan', 'Multiple PHP versions, Node.js and Python'],
  panelCpanel: ['cPanel', 'LiteSpeed Enterprise', 'Free SSL and Imunify360', 'Weekly or daily JetBackup, depending on plan', 'Multiple PHP versions, Node.js and Python'],
  rowLabels: { price: 'Starting price', status: 'Availability' },
  statusAvailable: 'Available',
  statusOutOfStock: 'Out of stock',
  noteTitle: 'Support scope',
  note: 'VPS support covers the server services included in your plan. See the Support page for the full scope.',
  see: 'See plans',
  pricing: 'Full pricing',
}

const compareFr: CompareCopy = {
  metaTitle: 'Comparer les offres d’hébergement',
  metaDescription: 'Hébergement mutualisé, VPS Hosting (LXC) et VPS Hosting (KVM), puis cPanel et DirectAdmin : ce que chacun inclut, côte à côte.',
  title: 'Comparer les offres d’hébergement.',
  intro: 'Choisissez entre hébergement mutualisé et VPS, puis entre les deux panneaux de contrôle. Chaque valeur ci-dessous vient du catalogue en direct.',
  from: 'À partir de',
  perMonth: '/mois',
  unavailable: 'Non disponible à la commande',
  vpsTitle: 'Mutualisé, VPS Hosting (LXC) et VPS Hosting (KVM)',
  vpsIntro: 'L’hébergement mutualisé est géré pour vous. Un VPS vous donne l’accès root et plus de contrôle.',
  vpsFeatures: ['Idéal pour', 'Accès', 'Isolation', 'Stockage'],
  vpsLxc: ['Développeurs qui veulent plus de contrôle que le mutualisé', 'Accès root et SSH complet, snapshots, réinstallation, mode de secours, sauvegardes payantes', 'Conteneur Linux léger (LXC)', 'SSD sur NVMe'],
  vpsKvm: ['Charges qui exigent une isolation complète de machine virtuelle', 'Accès root', 'Machine virtuelle isolée avec ressources dédiées', 'Options SSD et NVMe'],
  panelTitle: 'cPanel et DirectAdmin',
  panelIntro: 'Les deux offres mutualisées incluent les mêmes fonctions de plateforme. La différence est le panneau de contrôle.',
  panelFeatures: ['Panneau de contrôle', 'Serveur web', 'Sécurité', 'Sauvegardes', 'Environnements'],
  panelDirectAdmin: ['DirectAdmin', 'LiteSpeed Enterprise', 'SSL gratuit et Imunify360', 'JetBackup hebdomadaire ou quotidien selon l’offre', 'Plusieurs versions de PHP, Node.js et Python'],
  panelCpanel: ['cPanel', 'LiteSpeed Enterprise', 'SSL gratuit et Imunify360', 'JetBackup hebdomadaire ou quotidien selon l’offre', 'Plusieurs versions de PHP, Node.js et Python'],
  rowLabels: { price: 'Prix de départ', status: 'Disponibilité' },
  statusAvailable: 'Disponible',
  statusOutOfStock: 'En rupture de stock',
  noteTitle: 'Périmètre du support',
  note: 'Le support VPS couvre les services serveur inclus dans votre offre. Voir la page Support pour le périmètre complet.',
  see: 'Voir les offres',
  pricing: 'Tous les tarifs',
}

export function compareCopy(locale: KmerLocale | string): CompareCopy {
  return locale === 'fr' ? compareFr : applyOverlay(compareEn, pageOverlay('compare', locale))
}

export type ProductUpdate = { date: string; title: { en: string; fr: string }; text: { en: string; fr: string } }

// Customer-facing product updates. Newest first. Only list what shipped and can be checked.
export const PRODUCT_UPDATES: ProductUpdate[] = [
  {
    date: '2026-11-27',
    title: { en: 'Referral, Affiliate and Partners programs', fr: 'Programmes de parrainage, d’affiliation et partenaires' },
    text: {
      en: 'Three separate programs: Referral for customers, Affiliate for promoters (20% for 12 months) and Partners for resellers and agencies.',
      fr: 'Trois programmes distincts : parrainage pour les clients, affiliation pour les promoteurs (20 % pendant 12 mois) et partenaires pour les revendeurs et agences.',
    },
  },
  {
    date: '2026-11-27',
    title: { en: 'Live prices and 20 languages', fr: 'Prix en direct et 20 langues' },
    text: {
      en: 'Plan prices and Free Hosting availability now read the live catalog. The interface is available in 20 languages, with French fully translated.',
      fr: 'Les prix des offres et la disponibilité de l’hébergement gratuit lisent désormais le catalogue en direct. L’interface existe en 20 langues, le français étant entièrement traduit.',
    },
  },
  {
    date: '2026-11-26',
    title: { en: 'Partner Program', fr: 'Programme partenaires' },
    text: {
      en: 'Resellers, agencies and technology partners can apply online and sign their agreement electronically.',
      fr: 'Revendeurs, agences et partenaires technologiques peuvent candidater en ligne et signer leur accord par voie électronique.',
    },
  },
  {
    date: '2026-11-23',
    title: { en: 'Promo codes and free service offers', fr: 'Codes promo et offres de services gratuits' },
    text: {
      en: 'Promo codes now apply to new orders of Shared and Reseller Hosting, VPS Hosting (LXC), domains and email (renewals stay at the normal price), and campaigns can offer free services to selected accounts.',
      fr: 'Les codes promo s’appliquent désormais aux nouvelles commandes d’hébergement mutualisé et revendeur, de VPS LXC, de domaines et d’e-mail (les renouvellements restent au prix normal), et les campagnes peuvent offrir des services gratuits à des comptes choisis.',
    },
  },
]
