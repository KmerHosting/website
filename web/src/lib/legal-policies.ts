import type { PolicySection } from '@/components/legal-policy-page'

export const legalEffectiveDate = 'December 24, 2026'
export const privacyEffectiveDate = 'December 29, 2026'
export const termsEffectiveDate = 'December 26, 2026'
export const refundEffectiveDate = 'December 26, 2026'

export const privacySections: PolicySection[] = [
  {
    id: 'controller',
    title: '1. Who this policy applies to',
    paragraphs: [
      `This Privacy Policy explains how KmerHosting handles personal information when you visit our websites, contact us, create or use an account, request support, register a domain, purchase hosting, use a product, or otherwise use a KmerHosting service.`,
      `KmerHosting operates from Yaoundé, Cameroon, and is the service provider responsible for the website and service processing described here. The legal entity responsible for a particular order is identified on the relevant order, invoice, service page, or agreement. If those documents contain service-specific privacy terms, they supplement this policy.`,
    ],
  },
  {
    id: 'information',
    title: '2. Information we collect',
    paragraphs: [`The information we collect depends on how you interact with KmerHosting. We aim to collect information that is relevant and reasonably necessary for the stated purpose.`],
    bullets: [
      'Identity and contact information, such as your name, company, email address, phone number, and support contact details.',
      'Account and authentication information, such as account identifiers, login metadata, recovery information, API identifiers, and security records. We do not ask you to send passwords or private keys by email or chat.',
      'Service and configuration information, such as domains, hosting plans, server settings, technical preferences, usage limits, support diagnostics, and provisioning details.',
      'Billing and transaction information, such as invoices, payment status, currency, tax information, refunds, and payment-provider references. Payment card details should be handled by the payment provider and are not requested in support messages.',
      'Support and communications information, including messages, attachments, tickets, chat transcripts, and information you choose to provide when asking for help.',
      'Technical and usage information, including IP address, browser, device, operating system, pages visited, referrer, timestamps, security events, and service logs.',
      'We also record page views and link clicks on our website: the time, the page, the link, the site you came from, your IP address, country and device type. IP addresses are kept for 90 days; after that, only daily totals remain.',
      'Cookie and browser-storage information, including language preferences and technical identifiers used by website features and analytics.',
    ],
  },
  {
    id: 'sources',
    title: '3. How information is collected',
    paragraphs: [
      `We receive information directly from you when you submit a form, open a support conversation, place an order, configure a service, or contact us. We also receive information automatically from the browser and services you use, such as security logs, service telemetry, analytics events, and chat events.`,
      `We may receive limited information from service providers that support payment processing, domain registration, hosting, email delivery, security, customer support, analytics, or identity verification. We do not ask third parties to provide information that is unnecessary for the relevant service.`,
    ],
  },
  {
    id: 'purposes',
    title: '4. Why we use information',
    paragraphs: [`Depending on the service and the applicable law, we process personal information for the following purposes and lawful bases:`],
    bullets: [
      'To provide, activate, configure, maintain, and support the services you request, generally because processing is necessary for a contract or to take steps at your request before a contract.',
      'To process payments, invoices, renewals, refunds, domain registrations, and tax or accounting records, generally because of contractual and legal obligations.',
      'To secure the website and infrastructure, prevent abuse, investigate incidents, enforce service rules, and protect users and property, generally because of legitimate interests or legal obligations.',
      'To answer questions, manage support conversations, measure service quality, and communicate operational notices, generally because of the service relationship or legitimate interests.',
      'To send optional newsletters or promotional communications only where we have your permission or another applicable lawful basis. Newsletter preferences are separate from essential service, billing, security and account communications; you may unsubscribe from marketing at any time.',
      'To understand website usage and performance through analytics, and to operate the Brevo support widget as a customer-support channel as described separately below.',
      'To comply with law, lawful requests, dispute resolution, audits, and the establishment or defence of legal claims.',
    ],
  },
  {
    id: 'chat',
    title: '5. Live chat and Brevo Conversations',
    paragraphs: [
      `KmerHosting loads Brevo Conversations automatically as a support channel. Depending on Brevo's configuration and your browser, loading the widget may allow Brevo to process visitor context such as the page currently viewed, URL, country or approximate location, device, browser, referrer, time on page, and widget activity before you open or submit a chat.`,
      `If you provide your name, email address, phone number, or other details in the chat contact form, those details and the conversation may be associated with a Brevo contact so that we can reply and manage the request. Do not send passwords, private keys, payment card numbers, authentication tokens, or confidential third-party information through chat.`,
      `Brevo is a separate service provider. Its processing is also governed by its own terms and privacy documentation. We use the widget to provide support; opening the widget does not by itself identify you as a KmerHosting customer. If you submit a contact form or message, the information you provide may be used to reply to you and manage the request.`,
    ],
  },
  {
    id: 'sharing',
    title: '6. When we share information',
    paragraphs: [`We may share personal information with service providers that process it on our instructions or as needed to provide a requested service. These providers may include infrastructure and hosting providers, payment processors, domain registries, email providers, security and monitoring providers, customer-support platforms, and professional advisers.`, `We may also disclose information when required by law, to respond to a valid legal process, to protect the rights and safety of users or KmerHosting, or in connection with a merger, acquisition, financing, restructuring, or sale of relevant assets. We do not sell personal information for money.`],
  },
  {
    id: 'transfers',
    title: '7. International processing',
    paragraphs: [`KmerHosting and its providers may process information in countries different from the country where you live. Where applicable law requires safeguards for an international transfer, we will use an approved transfer mechanism or other lawful safeguard. The countries and providers involved can vary by service, so review the service-specific information and provider notices when relevant.`],
  },
  {
    id: 'retention',
    title: '8. Retention',
    paragraphs: [`We retain information only for as long as reasonably needed for the purposes described in this policy, including service delivery, security, support, accounting, legal compliance, dispute resolution, fraud prevention, and enforcement of agreements. Retention periods differ by category and service and may also be affected by applicable Cameroonian legal requirements. When information is no longer needed, we delete it, anonymize it, or securely restrict it where deletion is not immediately possible.`],
  },
  {
    id: 'security',
    title: '9. Security',
    paragraphs: [`We use reasonable administrative, technical, and organizational safeguards appropriate to the nature of the information and the risk. These may include access controls, authentication, encryption in transit where supported, logging, backups, monitoring, and incident-response procedures. No internet transmission or storage system is completely secure, so do not submit secrets through public forms, email, or chat.`],
  },
  {
    id: 'rights',
    title: '10. Your choices and rights',
    paragraphs: [`Depending on your location and the applicable law, you may have the right to request access to, correction of, deletion of, restriction of, or portability of your personal information. You may also object to certain processing, withdraw consent where processing relies on consent, opt out of non-essential marketing, and request information about the purposes, categories, recipients, and retention of your data.`, `Send requests to hello@kmerhosting.com. We may need to verify your identity, protect another person’s information, or retain limited information to comply with law or establish, exercise, or defend legal claims. We will respond within the period required by applicable law.`],
  },
  {
    id: 'children',
    title: '11. Children',
    paragraphs: [`KmerHosting services are intended for businesses, developers, organizations, and other users who can lawfully enter into the relevant service relationship. We do not knowingly collect personal information from children in violation of applicable law. If you believe a child has provided personal information, contact us so that we can review and take appropriate action.`],
  },
  {
    id: 'incidents',
    title: '12. Incidents and complaints',
    paragraphs: [`If you believe that your personal information has been misused or that a security incident may have occurred, contact hello@kmerhosting.com promptly with enough detail for us to investigate. KmerHosting operates from Yaoundé, Cameroon, and handles personal-data processing in accordance with applicable Cameroonian law, including Law No. 2024/017 of 23 December 2024 on the protection of personal data. You may also complain to a competent supervisory authority with jurisdiction over your situation. Where a Cameroonian data-protection authority is legally competent but not yet operational, the availability of that complaint route depends on its formal establishment and operating procedures.`],
  },
  {
    id: 'mobile',
    title: '13. Mobile application',
    paragraphs: [`The KmerHosting application for Android uses the same account data as the web dashboard, for the same purposes. It also sends its version, the Android version and the phone model, which appear in your list of connected devices.`],
    bullets: [
      'Technical reports: when the application stops unexpectedly, it sends its version, the Android version, the phone model and a technical trace of the error, without your name or email address. Reports are kept for 90 days.',
      'On your phone: your encrypted session, your language, theme and notification choices, and a copy of your account information that is erased when you sign out.',
      'Fingerprint unlock is done by Android: we never receive your fingerprint.',
      'The only permission requested is for notifications, and you can refuse it. Photos, files and the camera are used only when you add a picture or an attachment, and we receive only what you choose.',
      'The application has no advertising and no tracking, and we do not sell your data.',
    ],
    link: 'How to delete your account',
  },
  {
    id: 'changes',
    title: '14. Changes and contact',
    paragraphs: [`We may update this policy when our services, providers, legal obligations, or data practices change. The effective date at the top of this page identifies the current version. If a change is material, we will use reasonable means to bring it to your attention. Questions and privacy requests can be sent to hello@kmerhosting.com.`],
  },
]

export const accountDeletionSections: PolicySection[] = [
  {
    id: 'app',
    title: '1. In the app',
    bullets: [
      'Open Account, then Help and legal.',
      'Choose Delete my account, then Continue.',
      'Type DELETE and confirm.',
    ],
  },
  {
    id: 'web',
    title: '2. On the web',
    paragraphs: ['Open your account page, then the Account deletion tab. Choose Delete my account (or Request deletion before 60 days) and type the confirmation shown on the screen.'],
    link: 'Open my account page',
  },
  {
    id: 'services',
    title: '3. Before you delete',
    paragraphs: ['You can request the deletion at any time. An account is deleted 60 days after it was created at the earliest. Until then, your request waits and you can cancel it.', 'An account cannot be deleted while a hosting plan, a VPS, a domain name or an email service is still open, even if it is suspended. The app and the web show the services that remain.'],
  },
  {
    id: 'erased',
    title: '4. What is erased',
    paragraphs: ['Deletion cannot be undone.'],
    bullets: [
      'Your profile: name, company, email address, phone number, postal address and picture.',
      'Your sign-in details. All your devices are signed out and your API keys stop working.',
      'Your support requests and their attachments.',
      'Your remaining account credit, which is lost.',
    ],
  },
  {
    id: 'kept',
    title: '5. What is kept, and why',
    bullets: [
      'Billing records, for as long as the law requires, without your name or email address.',
      'Technical and security logs, no longer linked to your account.',
      'An encoded form of your email address, for 90 days. During this time, the address cannot be used for a new account.',
    ],
  },
  {
    id: 'no-access',
    title: '6. If you cannot access your account',
    paragraphs: ['Write to us from the email address of the account and ask for its deletion. We check that the account is yours before we delete it.'],
    link: 'support@kmerhosting.com',
  },
]

export const termsSections: PolicySection[] = [
  {
    id: 'agreement',
    title: '1. Agreement and document order',
    paragraphs: [`These Terms of Service govern your access to KmerHosting websites, accounts, products, and services. By using a service, creating an account, or accepting an order, you agree to these Terms. A service order, plan description, acceptable-use rule, data-processing addendum, or other service-specific term may add to or replace a provision of these Terms for that service. If documents conflict, the service-specific agreement or order controls for that service, followed by these Terms.`],
  },
  {
    id: 'eligibility',
    title: '2. Eligibility and authority',
    paragraphs: [`You must be legally able to enter into a binding agreement. If you use KmerHosting for a company or organization, you confirm that you have authority to bind it. You must provide accurate, current information and update it when it changes.`],
  },
  {
    id: 'accounts',
    title: '3. Accounts and security',
    paragraphs: [`You are responsible for your account, credentials, API keys, recovery methods, authorized users, and activity performed through your account. Use unique credentials, protect secrets, and notify us promptly at support@kmerhosting.com if you suspect unauthorized access. We may require identity or ownership verification before changing account access or service configuration.`,
      `Creating an account does not automatically enroll you in promotional emails. During registration, you may separately choose to receive KmerHosting newsletters and product announcements. This choice is optional, is not a condition of account creation or service purchase, and may be withdrawn at any time through the unsubscribe link in a newsletter or your account preferences. Declining or withdrawing newsletter consent does not stop essential messages about verification, security, invoices, service activation, expiry, renewals, suspensions, incidents, support requests or other service lifecycle events.`],
  },
  {
    id: 'orders',
    title: '4. Services, orders, and availability',
    paragraphs: [`Service descriptions, plans, limits, prices, billing cadence, availability, and activation requirements are shown on the relevant page or order. A catalog page is not a guarantee that every plan is available in every location or at every moment. We may refuse or delay activation where information is incomplete, payment is not confirmed, provisioning is unavailable, or the requested use presents a security, legal, or operational risk.`],
  },
  {
    id: 'acceptable-use',
    title: '5. Acceptable use',
    paragraphs: [`You must use KmerHosting services lawfully, responsibly, and in a way that does not harm the platform, other customers, or third parties. You must not:`],
    bullets: [
      'Use a service to commit, facilitate, or conceal fraud, abuse, harassment, impersonation, theft, or another unlawful act.',
      'Distribute malware, ransomware, spyware, phishing pages, credential-harvesting tools, unsolicited bulk messages, or content designed to evade security controls.',
      'Create, host, or hide a page that imitates a payment, sign-in, bank, company, or government page to collect identity, password, or card details.',
      'Pay with a stolen card or someone else’s payment method, use a false identity, or open another account to avoid a suspension.',
      'Attempt unauthorized access, scanning, exploitation, denial-of-service activity, traffic interception, or interference with another system, account, or network.',
      'Host content that infringes intellectual-property, privacy, publicity, confidentiality, or other third-party rights.',
      'Operate a service in a way that creates unreasonable resource consumption, security risk, reputational harm, or disruption for other customers or KmerHosting.',
      'Use a domain, email service, VPS, API, or AI feature to misrepresent KmerHosting, a government body, a bank, a customer, or another person or organization.',
    ],
  },
  {
    id: 'content',
    title: '6. Your content and intellectual property',
    paragraphs: [`You retain ownership of content, data, code, domains, and other materials that you submit or host, subject to the rights needed to operate the service. You grant KmerHosting the limited right to host, copy, transmit, process, and display that content only as needed to provide, secure, support, and improve the relevant service.`, `KmerHosting names, logos, software, documentation, designs, and service materials remain owned by KmerHosting or its licensors. You may not copy, reverse engineer, resell, or remove proprietary notices except where applicable law or an expressly granted license permits it.`],
  },
  {
    id: 'service-responsibilities-infrastructure',
    title: '7. Service responsibilities and infrastructure',
    paragraphs: [`Domain registration, renewal, transfer, suspension, and dispute procedures may be controlled by a registry or registrar and may be subject to additional rules. A domain order is not complete until registration or transfer is accepted by the relevant registry. You are responsible for accurate registrant information and for responding to verification, renewal, abuse, and dispute notices.`, `Email and hosting services require you to secure accounts, maintain lawful mailing practices, protect backups, and keep applications and credentials updated. Server access does not transfer responsibility for the data or software you install.`, `For VPS and other server services, you remain responsible for applications, scripts, containers, binaries, data, licenses, and workloads that you install or operate. Managed support, where included in the applicable plan or order, does not mean that KmerHosting acts as an on-demand remote operator or must execute arbitrary customer-provided commands, scripts, binaries, containers, or third-party software. KmerHosting may refuse installation, execution, configuration, or troubleshooting requests where the software or requested activity is unsupported, cannot reasonably be verified, or presents security, abuse, legal, licensing, or operational risk. Assistance with common third-party software may be provided on a best-effort basis unless the applicable plan or written agreement expressly includes it.`],
  },
  {
    id: 'payments',
    title: '8. Prices, payment, renewal, and taxes',
    paragraphs: [`You agree to pay the displayed or agreed charges, taxes, registration fees, renewal amounts, and other applicable costs. Prices may change for future orders or renewal periods; the price shown at the relevant renewal or order applies unless a written service agreement says otherwise. You authorize the selected payment method to be charged for approved purchases and renewals.`, `KmerHosting does not use a fixed commercial conversion rate. When a payment method charges in another currency, the amount is calculated using the live exchange rate available to the applicable KmerHosting payment or pricing flow at the time of calculation. The amount and currency confirmed on the applicable checkout, order, or invoice control, and a bank or payment provider may apply separate conversion rates or fees.`, `If payment is overdue, we may limit, suspend, or terminate the affected service after any notice required by law or the applicable order. Suspension does not automatically cancel amounts already due. You are responsible for keeping billing details current.`],
  },
  {
    id: 'suspension',
    title: '9. Suspension and termination',
    paragraphs: [`We may suspend or restrict a service to protect the platform, respond to abuse or security incidents, comply with law, address non-payment, or enforce these Terms. We will provide notice and an opportunity to resolve the issue where practical and legally permitted. We may terminate a service when the issue cannot reasonably be resolved, a provider or registry makes the service unavailable, or the service relationship ends.`, `You may stop using a service or request cancellation using the process shown for that service. Cancellation does not automatically erase data, end payment obligations already incurred, or reverse a domain or third-party transaction.`, `Phishing, fraud, malware, impersonation, theft of personal or payment data, stolen payment methods, and any other illegal content or activity are serious violations. When we find or reasonably suspect one:`],
    bullets: [
      'We may immediately, and without prior notice, take the content offline and suspend the service, the whole account, and any other account that we reasonably link to the same person.',
      'Payments are not refunded, and no money-back guarantee applies. The remaining account credit is frozen: it cannot be used or paid out, except where mandatory law requires it.',
      'To ask to use the account again, the account holder must send us an explanation, proof of identity, proof of ownership of the domain, and proof that the payment method is theirs. Sending proof does not guarantee reactivation, and we may close the account permanently.',
      'We may keep the related records and report the activity to domain registrars, payment providers, security organizations, the organization that was imitated, and the authorities, as permitted by law.',
      'If our review shows that there was no violation, we restore the account, its services, and its credit.',
    ],
  },
  {
    id: 'maintenance',
    title: '10. Maintenance, backups, and data responsibility',
    paragraphs: [`Services may be unavailable or degraded because of maintenance, upgrades, network events, provider failures, abuse, attacks, or circumstances outside reasonable control. We will use reasonable efforts to restore affected services, but a catalog page is not an uptime guarantee unless a separate service-level commitment applies. The availability target for paid services and the service credits are described on the SLA page (kmerhosting.com/sla).`, `You are responsible for maintaining independent, current backups of your content and configurations unless a written service plan expressly provides a backup obligation. A backup feature is not a promise that every file or restoration point will always be available.`],
  },
  {
    id: 'third-parties',
    title: '11. Third-party services',
    paragraphs: [`Some services depend on third parties, including domain registries, payment providers, email providers, infrastructure providers, Brevo, external portals, and linked websites. Their terms, availability, pricing, privacy practices, and technical requirements may apply. We are not responsible for a third-party service outside our reasonable control, but we will communicate material service information where practical.`],
  },
  {
    id: 'disclaimers',
    title: '12. Disclaimers',
    paragraphs: [`To the maximum extent permitted by law, services are provided subject to availability and without guarantees beyond the written commitments expressly made for the relevant service. We do not guarantee that a service will be uninterrupted, error-free, secure against every threat, compatible with every application, or suitable for a purpose that you have not confirmed with us. You remain responsible for evaluating whether a service is appropriate for your workload and risk profile.`],
  },
  {
    id: 'liability',
    title: '13. Liability limits',
    paragraphs: [`To the maximum extent permitted by applicable law, KmerHosting will not be liable for indirect, incidental, special, exemplary, punitive, or consequential loss, or for loss of profit, revenue, goodwill, opportunity, anticipated savings, or data arising from use of or inability to use a service. Nothing in these Terms excludes liability that cannot lawfully be excluded or limits your mandatory consumer rights. Any service-specific liability commitment controls where it expressly applies.`],
  },
  {
    id: 'changes',
    title: '14. Changes and contact',
    paragraphs: [`We may update these Terms when services, providers, or legal requirements change. We will update the effective date and use reasonable notice for material changes where required. Continued use after the effective date means that the revised Terms apply to future use, subject to mandatory rights and any service-specific agreement. Questions about these Terms can be sent to hello@kmerhosting.com.`],
  },
  {
    id: 'law',
    title: '15. Governing law and disputes',
    paragraphs: [`These Terms are governed by the laws of Cameroon. The parties should first try to resolve a dispute through support at support@kmerhosting.com. If an informal resolution is not possible, the competent courts of Cameroon will have jurisdiction, subject to any mandatory consumer-protection, privacy, or other rights that cannot lawfully be excluded or limited. A service-specific order or agreement may provide additional dispute procedures for that service.`],
  },
]

export const cookiesSections: PolicySection[] = [
  {
    id: 'what',
    title: '1. What cookies and similar technologies are',
    paragraphs: [`Cookies are small files stored by a website in your browser. Similar technologies include local storage, scripts, SDKs, and identifiers that remember settings or measure activity. This policy explains how KmerHosting uses them on its public websites and service pages.`],
  },
  {
    id: 'uses',
    title: '2. How KmerHosting uses them',
    paragraphs: [`KmerHosting uses cookies and similar browser technologies for website operation, language preferences, security, analytics, support features, and integrations with external services.`],
    bullets: [
      'Essential and preference technologies may keep the site working, remember a selected language, maintain security-related state, or support a service you explicitly request.',
      'Google Analytics is used to understand visits, usage, performance, and service quality.',
      'Brevo Conversations may use cookies or similar identifiers when the live-chat support widget is loaded.',
      'External portals, payment providers, domain registries, social networks, and other linked services may use their own technologies under their own policies.',
    ],
  },
  {
    id: 'browser-controls',
    title: '3. Browser controls',
    paragraphs: [`You can review, delete, or block cookies and site data through your browser settings. Blocking browser storage may prevent language preferences, authentication, security controls, analytics, chat, or requested services from working as expected.`],
  },
  {
    id: 'third-party',
    title: '4. Third-party services',
    paragraphs: [`Third-party services may set their own cookies or collect information under their own terms and privacy notices. KmerHosting does not control browser storage created directly by an external website or provider.`],
  },
  {
    id: 'changes',
    title: '5. Changes and contact',
    paragraphs: [`We may update this Cookie Policy when the website, services, or providers change. The effective date identifies the current version. Questions about cookies or browser storage can be sent to hello@kmerhosting.com.`],
  },
]

export const aiUsageSections: PolicySection[] = [
  {
    id: 'scope',
    title: '1. Scope',
    paragraphs: [`This AI Usage Policy applies to KmerHosting AI Agent and any KmerHosting feature that generates text, code, summaries, recommendations, classifications, commands, or automated workflow assistance. It supplements the Terms of Service, Privacy Policy, and the terms of the specific product that contains the AI feature.`],
  },
  {
    id: 'capabilities',
    title: '2. What AI features can do',
    paragraphs: [`AI features may help explain technical information, draft content, summarize logs or documents, suggest configurations, answer questions, generate code, or prepare an operational action. The exact capability depends on the product, account permissions, model, available context, and service status.`],
  },
  {
    id: 'limitations',
    title: '3. Accuracy and limitations',
    paragraphs: [`AI output may be incomplete, outdated, biased, insecure, or incorrect. It may omit important context, misunderstand a request, produce code with vulnerabilities, or recommend a change that is unsuitable for your environment. AI output is not professional legal, financial, medical, security, or operational advice and should not be treated as a final decision.`],
  },
  {
    id: 'human-review',
    title: '4. Human review and responsibility',
    paragraphs: [`You are responsible for reviewing generated content, commands, configuration changes, access scopes, and recommendations before relying on or applying them. Keep a human approval step for production, security-sensitive, irreversible, financial, legal, or customer-impacting actions. Verify sources, test changes in a safe environment, and maintain independent backups.`],
  },
  {
    id: 'inputs',
    title: '5. Information you must not submit',
    paragraphs: [`Only provide information that you are authorized to use and that is necessary for the requested task. Unless a specific KmerHosting feature expressly documents appropriate safeguards, do not submit:`],
    bullets: [
      'Passwords, private keys, recovery codes, API secrets, access tokens, payment card data, or authentication cookies.',
      'Confidential information belonging to another person, company, customer, employer, or provider without authorization.',
      'Sensitive personal information that is not necessary for the feature to work.',
      'Data subject to a legal, contractual, regulatory, export-control, or confidentiality restriction that the feature cannot support.',
    ],
  },
  {
    id: 'data',
    title: '6. AI inputs, outputs, and providers',
    paragraphs: [`AI requests and outputs may be processed by KmerHosting and, where a feature uses an external model or provider, by that provider. Retention, security, location, and use of AI data depend on the specific feature and provider configuration. Do not assume that an AI request is private, ephemeral, or excluded from provider retention unless the product documentation expressly says so.`],
  },
  {
    id: 'automation',
    title: '7. Automated and infrastructure actions',
    paragraphs: [`Where an AI feature can prepare or execute an operational action, use available permissions, confirmation, scope, and audit controls. Review the target, command, affected resources, estimated impact, and rollback plan before approval. You remain responsible for ensuring that an action is authorized and safe for your environment.`],
  },
  {
    id: 'prohibited',
    title: '8. Prohibited uses',
    paragraphs: [`You must not use KmerHosting AI features to generate malware, conduct unauthorized access, evade security controls, facilitate fraud, create phishing content, make high-impact decisions without appropriate human review, violate a person’s rights, or process information in violation of law or a third-party agreement.`],
  },
  {
    id: 'availability',
    title: '9. Availability and changes',
    paragraphs: [`AI features may be unavailable, rate limited, modified, or discontinued. KmerHosting may update models, prompts, safeguards, supported inputs, and workflows to improve reliability, security, or compliance. A previous output is not a promise that the same output will be produced later.`],
  },
  {
    id: 'contact',
    title: '10. Questions and reports',
    paragraphs: [`Report unsafe, inaccurate, abusive, or privacy-sensitive AI behavior to support@kmerhosting.com. Include the feature name, approximate time, and a description of the problem, but do not send secrets or unnecessary personal information.`],
  },
]
