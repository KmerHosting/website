import { normalizeLocale, type KmerLocale } from '@/lib/locales'
import { applyOverlay, type Overlay } from './i18n-overlay'
import publicPagesTranslations from './i18n/public-pages.json'
import supportRowsTranslations from './i18n/support-rows.json'

type SupportRow = readonly [string, string]

const base = {
  supportTag: 'Support',
  supportTitle: 'Support and availability.',
  supportIntro: 'Contact us by email or live chat. This page shows when each support channel is available and defines the scope of Managed VPS support.',
  emailSupport: 'Email support',
  responseExpectations: 'Support availability',
  noHiddenPromise: 'How to reach us.',
  responseBody: 'Our team is available by live chat and email Monday through Saturday. On Sundays, support is available by email only.',
  supportChannels: 'Support channels',
  email: 'Email',
  emailBody: 'Email support@kmerhosting.com any day of the week for account-specific requests.',
  liveChat: 'Live chat',
  liveChatBody: 'Live chat is available Monday through Saturday. On Sundays, please contact us by email.',
  incidents: 'Platform incidents',
  incidentsBody: 'Current platform-wide incident and maintenance information is published at status.kmerhosting.com. Account-specific investigation still belongs in support.',
  scope: 'Scope',
  routeRequest: 'Route the request to the right place.',
  supportScope: 'KmerHosting support scope',
  managedVpsScope: 'Managed VPS support',
  managedVpsSupportTitle: 'Managed infrastructure, not an on-demand remote operator.',
  managedVpsSupportIntro: 'Managed VPS support covers KmerHosting-supported server administration. It does not require KmerHosting staff to execute arbitrary customer-provided commands, scripts, binaries, containers or third-party software on the customer’s behalf.',
  managedVpsIncluded: 'Included',
  managedVpsIncludedBody: 'Supported operating-system maintenance, security updates, standard firewall and network configuration, supported system services, server-level troubleshooting, and other tasks expressly included in the applicable plan.',
  managedVpsBestEffort: 'Best effort',
  managedVpsBestEffortBody: 'Common third-party software may be assisted with on a best-effort basis when the request is reasonably supportable and low risk. Assistance is not guaranteed.',
  managedVpsExcluded: 'Outside scope',
  managedVpsExcludedBody: 'Custom application deployment, custom development, unsupported software, arbitrary scripts or binaries, operating the VPS as the customer’s remote workstation, and repeated hands-on tasks that amount to operating the customer workload.',
  managedVpsRefusal: 'Security and abuse',
  managedVpsRefusalBody: 'KmerHosting may refuse to execute, install or troubleshoot software or commands whose purpose cannot reasonably be verified or that present security, abuse, legal, licensing or operational risk.',
  managedVpsTermsLink: 'Review Terms of Service',
  fasterDiagnosis: 'Faster diagnosis',
  usefulContext: 'Send useful context, not credentials.',
  checklist: 'Information to include in a support request',
  faqTag: 'FAQ',
  faqTitle: 'Frequently asked questions',
  faqSubtitle: 'Answers about KmerHosting services, hosting plans, billing, renewals, support and provider scope.',
  supportPolicy: 'Support policy',
  slaAvailability: 'SLA & availability',
  infrastructure: 'Infrastructure & providers',
  serviceLevels: 'Service levels',
  slaTitle: 'SLA and availability, without implied guarantees.',
  slaIntro: 'This page defines KmerHosting’s default service-level position. It prevents a catalog claim, status badge or provider certification from being mistaken for a contractual uptime promise.',
  systemStatus: 'System status',
  defaultPolicy: 'Default policy',
  writtenCommitment: 'The written service commitment is the commitment that counts.',
  operationalInfo: 'Operational information',
  statusPageTitle: 'Use the status page for current platform state.',
  openStatus: 'Open status.kmerhosting.com',
  infrastructureCertification: 'A provider certification or accreditation is shown only for the provider scope it actually covers. KmerHosting does not present third-party credentials as its own.',
  slaMarketingClarification: 'Public marketing describes service capabilities and current availability. It does not silently add an uptime percentage, recovery objective or compensation promise that is absent from the applicable order or agreement.',
  slaRulesAria: 'KmerHosting default service-level rules',
  slaStatusClarification: 'The public status page is the reference for current platform incidents and maintenance. It is separate from account-specific support and from any contractual service-level term.',
} as const

const extra = {
  infrastructureTag: 'Infrastructure', infrastructureTitle: 'Know which claims belong to KmerHosting and which belong to a provider.', infrastructureIntro: 'KmerHosting combines its own customer-facing systems with third-party infrastructure, registrars, control panels and platforms. This page makes that boundary explicit.', slaLink: 'SLA & availability', systemStatus: 'System status', responsibilityBoundary: 'Responsibility boundary', responsibilityTitle: 'One customer relationship, several technical scopes.', byService: 'By service', providerScopeTitle: 'Provider scope changes with the service.', infrastructureResponsibilities: 'KmerHosting and provider responsibilities', providerScope: 'Provider scope by KmerHosting service',
  changelogTag: 'Changelog', changelogTitle: 'What changed.', changelogIntro: 'Product-facing website releases, fixes and performance improvements. This page is generated from our release changelog.', releaseHistory: 'Release history', latestUpdates: 'Latest website updates.',
  legalTag: 'Legal', legalTitle: 'KmerHosting legal policies.', legalIntro: 'Read the policies and notices that govern privacy, service use, refunds, service levels, cookies, live chat, AI-assisted operations, KmerHosting brand use and third-party intellectual property.', effectiveDate: 'Effective date', policiesNotices: 'Policies and notices', policiesIntro: 'Read these pages together with the relevant order, invoice, service-specific terms, consent choices and any data-processing agreement that applies to your use of KmerHosting.',
  newsletter: 'Newsletter', newsletterIntro: 'Stay updated with our latest news.', emailAddress: 'Email address', subscribe: 'Subscribe', invalidEmail: 'Enter a valid email address.', panelDemo: 'Control panel demo', tryPanel: 'Try {{panel}} before you choose a plan.', openPanelDemo: 'Open the demo environment and explore the control panel before choosing a hosting plan.', demo: 'Demo', demoCredentials: 'Demo login credentials', demoPasswordNote: 'The password demo works for both demo accounts.',
} as const

const supportScope: SupportRow[] = [
  ['Service unavailable or security concern', 'Use support for account-specific investigation. For platform-wide incidents and maintenance, use the public status page first.'],
  ['Account and billing', 'Questions about account access, invoices, credit, renewals, refunds and service ownership.'],
  ['Hosting and migration', 'Configuration questions, eligible migrations, control-panel access and service-specific troubleshooting.'],
  ['Sales and service selection', 'Questions about plan suitability, current availability and which portal is authoritative for ordering.'],
]

const requestChecklist: SupportRow[] = [
  ['Identify the service', 'Include the domain, hostname or service name and the account email when appropriate.'],
  ['Give a timestamp', 'For an error or outage, include the approximate time and timezone so logs can be correlated.'],
  ['Describe what changed', 'Include the action you attempted, the expected result and the actual result.'],
  ['Do not send secrets', 'Never send passwords, private keys, card details, CVVs, one-time codes or API secrets by email or live chat.'],
]

const frenchSupportScope: SupportRow[] = [
  ['Service indisponible ou problème de sécurité', 'Utilisez le support pour toute enquête liée à votre compte. Pour les incidents et maintenances de toute la plateforme, consultez d’abord la page d’état publique.'],
  ['Compte et facturation', 'Questions sur l’accès au compte, les factures, le crédit, les renouvellements, les remboursements et la propriété du service.'],
  ['Hébergement et migration', 'Questions de configuration, migrations éligibles, accès au panneau de contrôle et résolution de problèmes propres au service.'],
  ['Ventes et choix du service', 'Questions sur l’adéquation d’une offre, la disponibilité actuelle et le portail qui fait autorité pour commander.'],
]

const frenchRequestChecklist: SupportRow[] = [
  ['Identifiez le service', 'Indiquez le domaine, le nom d’hôte ou le nom du service ainsi que l’e-mail du compte lorsque cela est approprié.'],
  ['Indiquez un horodatage', 'Pour une erreur ou une interruption, indiquez l’heure approximative et le fuseau horaire afin de pouvoir corréler les journaux.'],
  ['Décrivez ce qui a changé', 'Indiquez l’action tentée, le résultat attendu et le résultat obtenu.'],
  ['N’envoyez pas de secrets', 'N’envoyez jamais de mots de passe, clés privées, données de carte, CVV, codes à usage unique ou secrets d’API par e-mail ou chat en direct.'],
]

type PublicPagesOverride = Partial<Record<keyof typeof base, string>>
const overrides: Partial<Record<KmerLocale, PublicPagesOverride>> = {
  fr: { supportTag: 'Assistance', supportTitle: 'Assistance et disponibilité.', supportIntro: 'Contactez-nous par e-mail ou chat en direct. Cette page indique les jours de disponibilité de chaque canal et définit le périmètre du support VPS managé.', emailSupport: 'Contacter le support par e-mail', responseExpectations: 'Disponibilité du support', noHiddenPromise: 'Quand contacter notre équipe.', responseBody: 'Notre équipe est disponible par chat en direct et par e-mail du lundi au samedi. Le dimanche, le support est disponible uniquement par e-mail.', supportChannels: 'Canaux de support', email: 'E-mail', emailBody: 'Pour une demande liée à votre compte, écrivez à support@kmerhosting.com. Notre équipe est disponible par e-mail tous les jours.', liveChat: 'Chat en direct', liveChatBody: 'Le chat en direct est disponible du lundi au samedi. Le dimanche, veuillez nous contacter par e-mail.', incidents: 'Incidents de plateforme', incidentsBody: 'Les informations sur les incidents et maintenances affectant toute la plateforme sont publiées sur status.kmerhosting.com. Les enquêtes liées à un compte restent du ressort du support.', scope: 'Périmètre', routeRequest: 'Adressez votre demande au bon endroit.', supportScope: 'Périmètre du support KmerHosting', managedVpsScope: 'Support VPS managé', managedVpsSupportTitle: 'Infrastructure managée, pas un opérateur distant à la demande.', managedVpsSupportIntro: 'Le support VPS managé couvre l’administration serveur prise en charge par KmerHosting. Il n’oblige pas l’équipe KmerHosting à exécuter pour le client des commandes, scripts, binaires, conteneurs ou logiciels tiers arbitraires.', managedVpsIncluded: 'Inclus', managedVpsIncludedBody: 'Maintenance du système d’exploitation pris en charge, mises à jour de sécurité, configuration standard du pare-feu et du réseau, services système pris en charge, diagnostic au niveau du serveur et autres tâches expressément incluses dans l’offre applicable.', managedVpsBestEffort: 'Meilleur effort', managedVpsBestEffortBody: 'Une assistance sur des logiciels tiers courants peut être fournie au meilleur effort lorsque la demande est raisonnablement supportable et présente un faible risque. Cette assistance n’est pas garantie.', managedVpsExcluded: 'Hors périmètre', managedVpsExcludedBody: 'Déploiement d’applications personnalisées, développement sur mesure, logiciels non pris en charge, scripts ou binaires arbitraires, utilisation de l’équipe comme poste de travail distant du client et tâches répétées revenant à exploiter la charge de travail du client.', managedVpsRefusal: 'Sécurité et abus', managedVpsRefusalBody: 'KmerHosting peut refuser d’exécuter, d’installer ou de dépanner un logiciel ou une commande dont l’objectif ne peut pas être raisonnablement vérifié ou qui présente un risque de sécurité, d’abus, juridique, de licence ou d’exploitation.', managedVpsTermsLink: 'Consulter les Conditions d’utilisation', fasterDiagnosis: 'Diagnostic plus rapide', usefulContext: 'Envoyez le contexte utile, jamais vos identifiants.', checklist: 'Informations à inclure dans une demande de support', faqTag: 'FAQ', faqTitle: 'Questions fréquentes', faqSubtitle: 'Réponses sur les services KmerHosting, les offres, la facturation, les renouvellements, le support et les fournisseurs.', supportPolicy: 'Politique de support', slaAvailability: 'SLA et disponibilité', infrastructure: 'Infrastructure et fournisseurs', serviceLevels: 'Niveaux de service', slaTitle: 'SLA et disponibilité, sans garanties implicites.', slaIntro: 'Cette page présente la position par défaut de KmerHosting sur le niveau de service. Elle évite qu’une affirmation du catalogue, un badge d’état ou une certification fournisseur soit pris pour une promesse contractuelle de disponibilité.', systemStatus: 'État du système', defaultPolicy: 'Politique par défaut', writtenCommitment: 'L’engagement écrit est celui qui compte.', operationalInfo: 'Informations opérationnelles', statusPageTitle: 'Consultez la page d’état pour connaître l’état actuel de la plateforme.', openStatus: 'Ouvrir status.kmerhosting.com', infrastructureCertification: 'Une certification ou une accréditation de fournisseur est présentée uniquement dans le périmètre qu’elle couvre réellement. KmerHosting ne présente pas les titres de tiers comme les siens.', slaMarketingClarification: 'La communication publique décrit les capacités du service et sa disponibilité actuelle. Elle n’ajoute pas implicitement un pourcentage de disponibilité, un objectif de reprise ou une promesse d’indemnisation absent de la commande ou de l’accord applicable.', slaRulesAria: 'Règles de niveau de service par défaut de KmerHosting', slaStatusClarification: 'La page d’état publique est la référence pour les incidents et maintenances actuels de la plateforme. Elle est distincte du support propre au compte et de toute clause contractuelle de niveau de service.' },
  es: { supportTag: 'Soporte', supportTitle: 'Alcance del soporte y expectativas de respuesta.', supportIntro: 'Contáctanos por correo o chat en directo. Esta página indica cuándo está disponible cada canal de soporte.', emailSupport: 'Contactar por correo', responseExpectations: 'Disponibilidad del soporte', noHiddenPromise: 'Cómo contactarnos.', scope: 'Alcance', routeRequest: 'Dirige la solicitud al lugar correcto.', fasterDiagnosis: 'Diagnóstico más rápido', usefulContext: 'Envía contexto útil, no credenciales.', faqTag: 'Preguntas frecuentes', faqTitle: 'Preguntas frecuentes', faqSubtitle: 'Respuestas sobre servicios, planes, facturación, renovaciones, soporte y proveedores de KmerHosting.', supportPolicy: 'Política de soporte', infrastructure: 'Infraestructura y proveedores' },
  de: { supportTag: 'Support', supportTitle: 'Supportumfang und Antworterwartungen.', supportIntro: 'Kontaktieren Sie uns per E-Mail oder Live-Chat. Diese Seite zeigt, wann die einzelnen Supportkanäle verfügbar sind.', emailSupport: 'Support per E-Mail', responseExpectations: 'Supportverfügbarkeit', noHiddenPromise: 'So erreichen Sie uns.', scope: 'Umfang', routeRequest: 'Leiten Sie die Anfrage an die richtige Stelle.', fasterDiagnosis: 'Schnellere Diagnose', usefulContext: 'Nützlichen Kontext senden, keine Zugangsdaten.', faqTag: 'FAQ', faqTitle: 'Häufig gestellte Fragen', faqSubtitle: 'Antworten zu KmerHosting-Diensten, Tarifen, Abrechnung, Verlängerungen, Support und Anbietern.', supportPolicy: 'Support-Richtlinie', infrastructure: 'Infrastruktur und Anbieter' },
  'zh-Hans': { supportTag: '支持', supportTitle: '支持范围和响应预期。', supportIntro: '您可以通过电子邮件或在线聊天联系我们。本页说明各支持渠道的开放时间。', emailSupport: '邮件支持', responseExpectations: '支持服务安排', noHiddenPromise: '联系我们的方式。', scope: '范围', routeRequest: '将请求发送到正确的渠道。', fasterDiagnosis: '更快诊断', usefulContext: '提供有用背景，不要发送凭据。', faqTag: '常见问题', faqTitle: '常见问题', faqSubtitle: '关于 KmerHosting 服务、主机方案、账单、续费、支持和供应商范围的答案。', supportPolicy: '支持政策', infrastructure: '基础设施与供应商' }, 'zh-Hant': { supportTag: '支援', supportTitle: '支援範圍和回應預期。', supportIntro: '您可以透過電子郵件或線上聊天聯絡我們。本頁說明各支援管道的開放時間。', emailSupport: '郵件支援', responseExpectations: '支援服務安排', noHiddenPromise: '聯絡我們的方式。', scope: '範圍', routeRequest: '將請求傳送到正確的管道。', fasterDiagnosis: '更快診斷', usefulContext: '提供有用背景，不要傳送憑證。', faqTag: '常見問題', faqTitle: '常見問題', faqSubtitle: '關於 KmerHosting 服務、主機方案、帳單、續費、支援和供應商範圍的答案。', supportPolicy: '支援政策', infrastructure: '基礎設施與供應商' },
  ar: { supportTag: 'الدعم', supportTitle: 'نطاق الدعم وتوقعات الاستجابة.', supportIntro: 'يمكنك التواصل معنا عبر البريد الإلكتروني أو الدردشة المباشرة. توضح هذه الصفحة أيام توفر كل قناة دعم.', emailSupport: 'الدعم عبر البريد الإلكتروني', responseExpectations: 'توفر الدعم', noHiddenPromise: 'طرق التواصل معنا.', scope: 'النطاق', routeRequest: 'وجّه طلبك إلى المكان الصحيح.', fasterDiagnosis: 'تشخيص أسرع', usefulContext: 'أرسل السياق المفيد دون بيانات الاعتماد.', faqTag: 'الأسئلة الشائعة', faqTitle: 'الأسئلة الشائعة', faqSubtitle: 'إجابات حول خدمات KmerHosting والباقات والفوترة والتجديد والدعم ونطاق الموردين.', supportPolicy: 'سياسة الدعم', infrastructure: 'البنية التحتية والموردون' },
}

type PublicPagesExtraOverride = Partial<Record<keyof typeof extra, string>>
const extraOverrides: Partial<Record<KmerLocale, PublicPagesExtraOverride>> = {
  fr: { infrastructureTag: 'Infrastructure', infrastructureTitle: 'Distinguez les engagements de KmerHosting de ceux des fournisseurs.', infrastructureIntro: 'KmerHosting associe ses systèmes clients à des infrastructures, registres, panneaux et plateformes tiers. Cette page explicite cette frontière.', responsibilityBoundary: 'Répartition des responsabilités', responsibilityTitle: 'Une relation client, plusieurs périmètres techniques.', byService: 'Par service', providerScopeTitle: 'Le périmètre fournisseur varie selon le service.', changelogTag: 'Journal des changements', changelogTitle: 'Les nouveautés.', releaseHistory: 'Historique des versions', latestUpdates: 'Dernières mises à jour du site.', legalTag: 'Juridique', legalTitle: 'Politiques juridiques KmerHosting.', policiesNotices: 'Politiques et avis', newsletter: 'Newsletter', newsletterIntro: 'Recevez nos dernières actualités.', emailAddress: 'Adresse e-mail', subscribe: "S'abonner", invalidEmail: 'Saisissez une adresse e-mail valide.', panelDemo: 'Démo du panneau', demo: 'Démo', demoCredentials: 'Identifiants de démonstration' },
  es: { infrastructureTag: 'Infraestructura', infrastructureTitle: 'Distingue los compromisos de KmerHosting de los del proveedor.', responsibilityBoundary: 'Límite de responsabilidades', byService: 'Por servicio', changelogTag: 'Cambios', changelogTitle: 'Qué cambió.', releaseHistory: 'Historial de versiones', latestUpdates: 'Últimas actualizaciones del sitio.', legalTag: 'Legal', legalTitle: 'Políticas legales de KmerHosting.', policiesNotices: 'Políticas y avisos', newsletter: 'Boletín', newsletterIntro: 'Recibe nuestras últimas novedades.', emailAddress: 'Dirección de correo', subscribe: 'Suscribirse', invalidEmail: 'Introduce una dirección válida.', panelDemo: 'Demostración del panel', demo: 'Demo', demoCredentials: 'Credenciales de demo' },
  de: { infrastructureTag: 'Infrastruktur', infrastructureTitle: 'Erkennen Sie, welche Zusagen von KmerHosting und welche vom Anbieter gelten.', responsibilityBoundary: 'Verantwortungsgrenze', byService: 'Nach Dienst', changelogTag: 'Änderungsprotokoll', changelogTitle: 'Was sich geändert hat.', releaseHistory: 'Versionsverlauf', latestUpdates: 'Neueste Website-Updates.', legalTag: 'Rechtliches', legalTitle: 'Rechtliche Richtlinien von KmerHosting.', policiesNotices: 'Richtlinien und Hinweise', newsletter: 'Newsletter', newsletterIntro: 'Bleiben Sie über Neuigkeiten informiert.', emailAddress: 'E-Mail-Adresse', subscribe: 'Abonnieren', invalidEmail: 'Geben Sie eine gültige E-Mail-Adresse ein.', panelDemo: 'Panel-Demo', demo: 'Demo', demoCredentials: 'Demo-Anmeldedaten' },
  'zh-Hans': { infrastructureTag: '基础设施', infrastructureTitle: '了解哪些承诺属于 KmerHosting，哪些属于供应商。', responsibilityBoundary: '责任边界', byService: '按服务', changelogTag: '更新日志', changelogTitle: '变更内容。', releaseHistory: '发布历史', latestUpdates: '网站最新更新。', legalTag: '法律', legalTitle: 'KmerHosting 法律政策。', policiesNotices: '政策与通知', newsletter: '新闻通讯', newsletterIntro: '及时了解最新消息。', emailAddress: '邮箱地址', subscribe: '订阅', invalidEmail: '请输入有效的邮箱地址。', panelDemo: '控制面板演示', demo: '演示', demoCredentials: '演示登录凭据' }, 'zh-Hant': { infrastructureTag: '基礎設施', infrastructureTitle: '瞭解哪些承諾屬於 KmerHosting，哪些屬於供應商。', responsibilityBoundary: '責任邊界', byService: '按服務', changelogTag: '更新日誌', changelogTitle: '變更內容。', releaseHistory: '發布歷史', latestUpdates: '網站最新更新。', legalTag: '法律', legalTitle: 'KmerHosting 法律政策。', policiesNotices: '政策與通知', newsletter: '電子報', newsletterIntro: '及時瞭解最新訊息。', emailAddress: '電子郵件地址', subscribe: '訂閱', invalidEmail: '請輸入有效的電子郵件地址。', panelDemo: '控制面板示範', demo: '示範', demoCredentials: '示範登入憑證' },
  ar: { infrastructureTag: 'البنية التحتية', infrastructureTitle: 'اعرف أي الالتزامات تخص KmerHosting وأيها تخص المزوّد.', responsibilityBoundary: 'حدود المسؤولية', byService: 'حسب الخدمة', changelogTag: 'سجل التغييرات', changelogTitle: 'ما الذي تغيّر؟', releaseHistory: 'سجل الإصدارات', latestUpdates: 'أحدث تحديثات الموقع.', legalTag: 'قانوني', legalTitle: 'السياسات القانونية لـ KmerHosting.', policiesNotices: 'السياسات والإشعارات', newsletter: 'النشرة البريدية', newsletterIntro: 'تابع آخر أخبارنا.', emailAddress: 'عنوان البريد الإلكتروني', subscribe: 'اشتراك', invalidEmail: 'أدخل عنوان بريد إلكتروني صالحاً.', panelDemo: 'عرض تجريبي للوحة التحكم', demo: 'عرض تجريبي', demoCredentials: 'بيانات دخول العرض التجريبي' },
}

export type PublicPagesCopy = typeof base & typeof extra
// Translations added later live in lib/i18n/public-pages.json (only texts the overrides above lack).
export function publicPagesCopy(locale: string): PublicPagesCopy { const code = normalizeLocale(locale) as KmerLocale; return applyOverlay({ ...base, ...extra, ...(overrides[code] || {}), ...(extraOverrides[code] || {}) } as PublicPagesCopy, (publicPagesTranslations as Record<string, Overlay>)[code]) }
export function supportRows(locale: string): { supportScope: SupportRow[]; requestChecklist: SupportRow[] } {
  const code = normalizeLocale(locale) as KmerLocale
  return code === 'fr'
    ? { supportScope: frenchSupportScope, requestChecklist: frenchRequestChecklist }
    : applyOverlay({ supportScope, requestChecklist }, (supportRowsTranslations as Record<string, Overlay>)[code])
}

const roadmapAriaLabels: Record<KmerLocale, { services: string }> = {
  en: { services: 'Planned KmerHosting services' },
  fr: { services: 'Services KmerHosting planifiés' },
  es: { services: 'Servicios KmerHosting planificados' },
  pt: { services: 'Serviços KmerHosting planeados' },
  de: { services: 'Geplante KmerHosting-Dienste' },
  'zh-Hans': { services: '计划推出的 KmerHosting 服务' }, 'zh-Hant': { services: '計畫推出的 KmerHosting 服務' },
  ar: { services: 'خدمات KmerHosting المخطط لها' },
  hi: { services: 'नियोजित KmerHosting सेवाएँ' }, pa: { services: 'ਯੋਜਨਾਬੱਧ KmerHosting ਸੇਵਾਵਾਂ' }, gu: { services: 'આયોજિત KmerHosting સેવાઓ' }, mr: { services: 'नियोजित KmerHosting सेवा' }, te: { services: 'ప్రణాళికలో ఉన్న KmerHosting సేవలు' }, ta: { services: 'திட்டமிடப்பட்ட KmerHosting சேவைகள்' },
  bn: { services: 'পরিকল্পিত KmerHosting পরিষেবা' },
  id: { services: 'Layanan KmerHosting yang direncanakan' },
  ja: { services: '提供予定の KmerHosting サービス' },
  ru: { services: 'Запланированные сервисы KmerHosting' },
  it: { services: 'Servizi KmerHosting pianificati' },
  ko: { services: '예정된 KmerHosting 서비스' },
  tr: { services: 'Planlanan KmerHosting hizmetleri' },
  vi: { services: 'Dịch vụ KmerHosting dự kiến' },
  ur: { services: 'منصوبہ بند KmerHosting سروسز' },
  nl: { services: 'Geplande KmerHosting-diensten' },
  pl: { services: 'Planowane usługi KmerHosting' },
  fa: { services: 'سرویس‌های برنامه‌ریزی‌شده KmerHosting' },
}

export function roadmapAriaCopy(locale: string) {
  return roadmapAriaLabels[(normalizeLocale(locale) || 'en') as KmerLocale]
}

// Legal pages keep their substantive policy text in the source language unless a
// legally reviewed translation exists. These surrounding labels are translated
// independently so navigation and accessibility chrome never fall back to English.
const legalUi = {
  en: { legal: 'Legal', allPolicies: 'All legal policies', sections: 'Policy sections', effective: 'Effective date', contact: 'Questions about this policy? Contact' },
  fr: { legal: 'Mentions légales', allPolicies: 'Toutes les politiques légales', sections: 'Sections de la politique', effective: 'Date d’entrée en vigueur', contact: 'Questions sur cette politique ? Contactez' },
  es: { legal: 'Legal', allPolicies: 'Todas las políticas legales', sections: 'Secciones de la política', effective: 'Fecha de entrada en vigor', contact: '¿Preguntas sobre esta política? Contacta con' },
  pt: { legal: 'Legal', allPolicies: 'Todas as políticas legais', sections: 'Secções da política', effective: 'Data de entrada em vigor', contact: 'Questões sobre esta política? Contacte' },
  de: { legal: 'Rechtliches', allPolicies: 'Alle rechtlichen Richtlinien', sections: 'Richtlinienabschnitte', effective: 'Gültig ab', contact: 'Fragen zu dieser Richtlinie? Kontakt:' },
  'zh-Hans': { legal: '法律', allPolicies: '所有法律政策', sections: '政策章节', effective: '生效日期', contact: '对本政策有疑问？请联系' }, 'zh-Hant': { legal: '法律', allPolicies: '所有法律政策', sections: '政策章節', effective: '生效日期', contact: '對本政策有疑問？請聯絡' },
  ar: { legal: 'قانوني', allPolicies: 'جميع السياسات القانونية', sections: 'أقسام السياسة', effective: 'تاريخ السريان', contact: 'هل لديك أسئلة حول هذه السياسة؟ تواصل مع' },
  hi: { legal: 'कानूनी', allPolicies: 'सभी कानूनी नीतियाँ', sections: 'नीति अनुभाग', effective: 'प्रभावी तिथि', contact: 'इस नीति के बारे में प्रश्न? संपर्क करें' }, pa: { legal: 'ਕਾਨੂੰਨੀ', allPolicies: 'ਸਾਰੀਆਂ ਕਾਨੂੰਨੀ ਨੀਤੀਆਂ', sections: 'ਨੀਤੀ ਭਾਗ', effective: 'ਲਾਗੂ ਹੋਣ ਦੀ ਤਾਰੀਖ਼', contact: 'ਇਸ ਨੀਤੀ ਬਾਰੇ ਸਵਾਲ? ਸੰਪਰਕ ਕਰੋ' }, gu: { legal: 'કાનૂની', allPolicies: 'બધી કાનૂની નીતિઓ', sections: 'નીતિ વિભાગ', effective: 'અસરકારક તારીખ', contact: 'આ નીતિ વિશે પ્રશ્નો? સંપર્ક કરો' }, mr: { legal: 'कायदेशीर', allPolicies: 'सर्व कायदेशीर धोरणे', sections: 'धोरण विभाग', effective: 'प्रभावी तारीख', contact: 'या धोरणाबद्दल प्रश्न? संपर्क साधा' }, te: { legal: 'చట్టపరమైన', allPolicies: 'అన్ని చట్టపరమైన విధానాలు', sections: 'విధాన విభాగాలు', effective: 'అమల్లోకి వచ్చే తేదీ', contact: 'ఈ విధానం గురించి ప్రశ్న ఉందా? సంప్రదించండి' }, ta: { legal: 'சட்டம்', allPolicies: 'அனைத்துச் சட்டக் கொள்கைகளும்', sections: 'கொள்கைப் பிரிவுகள்', effective: 'நடைமுறைக்கு வரும் தேதி', contact: 'இந்தக் கொள்கை பற்றி கேள்வியா? தொடர்பு கொள்ளுங்கள்' },
  bn: { legal: 'আইনি', allPolicies: 'সব আইনি নীতি', sections: 'নীতির বিভাগ', effective: 'কার্যকর তারিখ', contact: 'এই নীতি সম্পর্কে প্রশ্ন? যোগাযোগ করুন' },
  id: { legal: 'Legal', allPolicies: 'Semua kebijakan hukum', sections: 'Bagian kebijakan', effective: 'Tanggal berlaku', contact: 'Ada pertanyaan tentang kebijakan ini? Hubungi' },
  ja: { legal: '法務', allPolicies: 'すべての法的ポリシー', sections: 'ポリシーのセクション', effective: '発効日', contact: 'このポリシーについての質問は？お問い合わせ：' },
  ru: { legal: 'Правовая информация', allPolicies: 'Все юридические политики', sections: 'Разделы политики', effective: 'Дата вступления в силу', contact: 'Вопросы по политике? Свяжитесь с' },
  it: { legal: 'Note legali', allPolicies: 'Tutte le policy legali', sections: 'Sezioni della policy', effective: 'Data di entrata in vigore', contact: 'Domande su questa policy? Contatta' },
  ko: { legal: '법률', allPolicies: '모든 법률 정책', sections: '정책 섹션', effective: '시행일', contact: '정책에 대한 질문이 있나요? 문의:' },
  tr: { legal: 'Yasal', allPolicies: 'Tüm yasal politikalar', sections: 'Politika bölümleri', effective: 'Yürürlük tarihi', contact: 'Bu politikayla ilgili sorularınız mı var? İletişim:' },
  vi: { legal: 'Pháp lý', allPolicies: 'Tất cả chính sách pháp lý', sections: 'Các mục chính sách', effective: 'Ngày có hiệu lực', contact: 'Có câu hỏi về chính sách này? Liên hệ' },
  ur: { legal: 'قانونی', allPolicies: 'تمام قانونی پالیسیاں', sections: 'پالیسی کے حصے', effective: 'مؤثر تاریخ', contact: 'اس پالیسی کے بارے میں سوال؟ رابطہ کریں' },
  nl: { legal: 'Juridisch', allPolicies: 'Alle juridische beleidsregels', sections: 'Beleidssecties', effective: 'Ingangsdatum', contact: 'Vragen over dit beleid? Neem contact op met' },
  pl: { legal: 'Informacje prawne', allPolicies: 'Wszystkie zasady prawne', sections: 'Sekcje zasad', effective: 'Data wejścia w życie', contact: 'Pytania dotyczące tej polityki? Skontaktuj się z' },
  fa: { legal: 'حقوقی', allPolicies: 'همه سیاست‌های حقوقی', sections: 'بخش‌های سیاست', effective: 'تاریخ اجرا', contact: 'درباره این سیاست پرسشی دارید؟ تماس بگیرید' },
} as const

export type LegalUiCopy = (typeof legalUi)[keyof typeof legalUi]
export function legalUiCopy(locale: string): LegalUiCopy {
  const code = normalizeLocale(locale) as KmerLocale
  return legalUi[code] || legalUi.en
}
