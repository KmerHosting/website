// Root layout of every page (app/layout.tsx of the Next.js site): <html>, the head built from
// the page metadata merged over the root metadata, JSON-LD, analytics, the header, the footer and
// the site-wide scripts.
import { isRtl, type KmerLocale } from '@/lib/locales'
import type { JSX } from 'solid-js'
import { defaultOgImage, languageAlternates, localizedUrl, ogLocale, organizationId, siteName, siteUrl } from '@/lib/seo-metadata'
import { siteShellCopy } from '@/lib/site-i18n'
import { statusCopy } from '@/lib/status-copy'
import type { Metadata } from '@/seo/metadata'
import { SiteFooter } from '@/components/site-footer'
import { fixedLabels } from '@/lib/fixed-labels'
import { SiteHeader } from '@/components/site-header'
import { PromoBanner } from '@/components/promo-banner'
import { island } from '@/island'

const SiteHeaderIsland = island('SiteHeader', SiteHeader)
const PromoBannerIsland = island('PromoBanner', PromoBanner)

const homepageTitle = 'Cloud Computing & Web Hosting | VPS, Reseller, Shared (cPanel, DirectAdmin) and More'
const homepageDescription = 'We provide cPanel and DirectAdmin web hosting, reseller hosting, VPS Hosting (LXC) and VPS Hosting (KVM), domain registration, and professional email for websites, apps, and businesses.'
const homepageSeo: Record<string, { title: string; description: string }> = {
  en: { title: homepageTitle, description: homepageDescription },
  fr: { title: 'Cloud computing et hébergement web | VPS, revendeur, mutualisé (cPanel, DirectAdmin) et plus', description: 'KmerHosting fournit l’hébergement web cPanel et DirectAdmin, l’hébergement revendeur, VPS Hosting (LXC) et VPS Hosting (KVM), l’enregistrement de domaines et des e-mails professionnels.' },
  es: { title: 'Cloud computing y hosting web | VPS, revendedores, compartido (cPanel, DirectAdmin) y más', description: 'KmerHosting ofrece hosting web con cPanel y DirectAdmin, hosting para revendedores, VPS Hosting (LXC) y VPS Hosting (KVM), registro de dominios y correo profesional.' },
  pt: { title: 'Cloud computing e alojamento web | VPS, revendedores, partilhado (cPanel, DirectAdmin) e mais', description: 'A KmerHosting oferece alojamento web com cPanel e DirectAdmin, alojamento para revendedores, VPS Hosting (LXC) e VPS Hosting (KVM), registo de domínios e e-mail profissional.' },
  de: { title: 'Cloud Computing & Webhosting | VPS, Reseller, Shared (cPanel, DirectAdmin) und mehr', description: 'KmerHosting bietet Webhosting mit cPanel und DirectAdmin, Reseller-Hosting, VPS Hosting (LXC) und VPS Hosting (KVM), Domainregistrierung und professionelle E-Mail.' },
  'zh-Hans': { title: '云计算与网站托管 | VPS、分销主机、共享主机（cPanel、DirectAdmin）等', description: 'KmerHosting 提供 cPanel 和 DirectAdmin 网站托管、分销主机、VPS Hosting (LXC) 和 VPS Hosting (KVM)、域名注册及专业邮箱服务。' }, 'zh-Hant': { title: '雲端運算與網站託管 | VPS、經銷主機、共享主機（cPanel、DirectAdmin）等', description: 'KmerHosting 提供 cPanel 和 DirectAdmin 網站託管、經銷主機、VPS Hosting (LXC) 和 VPS Hosting (KVM)、網域註冊及專業電子郵件服務。' },
  ar: { title: 'الحوسبة السحابية واستضافة الويب | VPS والموزعين والمشتركة (cPanel وDirectAdmin) والمزيد', description: 'توفر KmerHosting استضافة ويب باستخدام cPanel وDirectAdmin، واستضافة للموزعين، وVPS Hosting (LXC) وVPS Hosting (KVM)، وتسجيل النطاقات والبريد الاحترافي.' },
  hi: { title: 'क्लाउड कंप्यूटिंग और वेब होस्टिंग | VPS, रीसेलर, शेयर्ड (cPanel, DirectAdmin) और बहुत कुछ', description: 'KmerHosting cPanel और DirectAdmin वेब होस्टिंग, रीसेलर होस्टिंग, VPS Hosting (LXC) और VPS Hosting (KVM), डोमेन पंजीकरण और पेशेवर ईमेल प्रदान करता है।' }, pa: { title: 'ਕਲਾਊਡ ਕੰਪਿਊਟਿੰਗ ਅਤੇ ਵੈੱਬ ਹੋਸਟਿੰਗ | VPS, ਰੀਸੇਲਰ, ਸ਼ੇਅਰਡ (cPanel, DirectAdmin) ਅਤੇ ਬਹੁਤ ਕੁਝ', description: 'KmerHosting cPanel ਅਤੇ DirectAdmin ਵੈੱਬ ਹੋਸਟਿੰਗ, ਰੀਸੇਲਰ ਹੋਸਟਿੰਗ, VPS Hosting (LXC) ਅਤੇ VPS Hosting (KVM), ਡੋਮੇਨ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਅਤੇ ਪੇਸ਼ੇਵਰ ਈਮੇਲ ਪ੍ਰਦਾਨ ਕਰਦਾ ਹੈ.' }, gu: { title: 'ક્લાઉડ કમ્પ્યુટિંગ અને વેબ હોસ્ટિંગ | VPS, રીસેલર, શેર્ડ (cPanel, DirectAdmin) અને ઘણું બધું', description: 'KmerHosting cPanel અને DirectAdmin વેબ હોસ્ટિંગ, રીસેલર હોસ્ટિંગ, VPS Hosting (LXC) અને VPS Hosting (KVM), ડોમેન રજિસ્ટ્રેશન અને પ્રોફેશનલ ઇમેઇલ પ્રદાન કરે છે.' }, mr: { title: 'क्लाउड कंप्युटिंग आणि वेब होस्टिंग | VPS, रीसेलर, शेअर्ड (cPanel, DirectAdmin) आणि बरेच काही', description: 'KmerHosting cPanel आणि DirectAdmin वेब होस्टिंग, रीसेलर होस्टिंग, VPS Hosting (LXC) आणि VPS Hosting (KVM), डोमेन नोंदणी आणि व्यावसायिक ईमेल पुरवते.' }, te: { title: 'క్లౌడ్ కంప్యూటింగ్, వెబ్ హోస్టింగ్ | VPS, రీసెల్లర్, షేర్డ్ (cPanel, DirectAdmin), ఇంకా మరెన్నో', description: 'KmerHosting cPanel, DirectAdmin వెబ్ హోస్టింగ్, రీసెల్లర్ హోస్టింగ్, VPS Hosting (LXC), VPS Hosting (KVM), డొమైన్ నమోదు, ప్రొఫెషనల్ ఈమెయిల్ అందిస్తుంది.' }, ta: { title: 'கிளவுட் கணினி மற்றும் வலை ஹோஸ்டிங் | VPS, ரீசெல்லர், பகிரப்பட்ட (cPanel, DirectAdmin) மற்றும் பல', description: 'KmerHosting cPanel மற்றும் DirectAdmin வலை ஹோஸ்டிங், ரீசெல்லர் ஹோஸ்டிங், VPS Hosting (LXC) மற்றும் VPS Hosting (KVM), டொமைன் பதிவு மற்றும் தொழில்முறை மின்னஞ்சலை வழங்குகிறது.' },
  bn: { title: 'ক্লাউড কম্পিউটিং ও ওয়েব হোস্টিং | VPS, রিসেলার, শেয়ার্ড (cPanel, DirectAdmin) এবং আরও', description: 'KmerHosting cPanel ও DirectAdmin ওয়েব হোস্টিং, রিসেলার হোস্টিং, VPS Hosting (LXC) ও VPS Hosting (KVM), ডোমেইন নিবন্ধন এবং পেশাদার ইমেইল দেয়।' },
  id: { title: 'Cloud Computing & Hosting Web | VPS, Reseller, Shared (cPanel, DirectAdmin) dan Lainnya', description: 'KmerHosting menyediakan hosting web cPanel dan DirectAdmin, hosting reseller, VPS Hosting (LXC) dan VPS Hosting (KVM), pendaftaran domain, serta email profesional.' },
  ja: { title: 'クラウドコンピューティングとWebホスティング | VPS、リセラー、共有（cPanel、DirectAdmin）ほか', description: 'KmerHostingはcPanelとDirectAdminのWebホスティング、リセラーホスティング、VPS Hosting (LXC)およびVPS Hosting (KVM)、ドメイン登録、プロフェッショナルメールを提供します。' },
  ru: { title: 'Облачные вычисления и веб-хостинг | VPS, реселлерский, виртуальный (cPanel, DirectAdmin) и другое', description: 'KmerHosting предоставляет веб-хостинг cPanel и DirectAdmin, реселлерский хостинг, VPS Hosting (LXC) и VPS Hosting (KVM), регистрацию доменов и профессиональную почту.' },
  it: { title: 'Cloud computing e hosting web | VPS, rivenditori, condiviso (cPanel, DirectAdmin) e altro', description: 'KmerHosting offre hosting web con cPanel e DirectAdmin, hosting per rivenditori, VPS Hosting (LXC) e VPS Hosting (KVM), registrazione di domini ed e-mail professionale.' },
  ko: { title: '클라우드 컴퓨팅 및 웹 호스팅 | VPS, 리셀러, 공유 (cPanel, DirectAdmin) 등', description: 'KmerHosting은 cPanel 및 DirectAdmin 웹 호스팅, 리셀러 호스팅, VPS Hosting (LXC) 및 VPS Hosting (KVM), 도메인 등록과 비즈니스 이메일을 제공합니다.' },
  tr: { title: 'Bulut Bilişim ve Web Hosting | VPS, Bayi, Paylaşımlı (cPanel, DirectAdmin) ve Daha Fazlası', description: 'KmerHosting cPanel ve DirectAdmin web hosting, bayi hostingi, VPS Hosting (LXC) ve VPS Hosting (KVM), alan adı kaydı ve profesyonel e-posta sunar.' },
  vi: { title: 'Điện toán đám mây & Web Hosting | VPS, đại lý, chia sẻ (cPanel, DirectAdmin) và hơn thế', description: 'KmerHosting cung cấp web hosting cPanel và DirectAdmin, hosting dành cho đại lý, VPS Hosting (LXC) và VPS Hosting (KVM), đăng ký tên miền và email chuyên nghiệp.' },
  ur: { title: 'کلاؤڈ کمپیوٹنگ اور ویب ہوسٹنگ | VPS، ری سیلر، شیئرڈ (cPanel, DirectAdmin) اور مزید', description: 'KmerHosting cPanel اور DirectAdmin ویب ہوسٹنگ، ری سیلر ہوسٹنگ، VPS Hosting (LXC) اور VPS Hosting (KVM)، ڈومین رجسٹریشن اور پیشہ ورانہ ای میل فراہم کرتا ہے۔' },
  nl: { title: 'Cloud computing & webhosting | VPS, reseller, gedeeld (cPanel, DirectAdmin) en meer', description: 'KmerHosting biedt webhosting met cPanel en DirectAdmin, resellerhosting, VPS Hosting (LXC) en VPS Hosting (KVM), domeinregistratie en professionele e-mail.' },
  pl: { title: 'Cloud computing i hosting WWW | VPS, reseller, współdzielony (cPanel, DirectAdmin) i więcej', description: 'KmerHosting oferuje hosting WWW z cPanel i DirectAdmin, hosting reseller, VPS Hosting (LXC) i VPS Hosting (KVM), rejestrację domen oraz profesjonalny e-mail.' },
  fa: { title: 'رایانش ابری و میزبانی وب | VPS، نمایندگی فروش، اشتراکی (cPanel، DirectAdmin) و بیشتر', description: 'KmerHosting میزبانی وب با cPanel و DirectAdmin، میزبانی نمایندگی فروش، VPS Hosting (LXC) و VPS Hosting (KVM)، ثبت دامنه و ایمیل حرفه‌ای ارائه می‌کند.' },
}


export function rootMetadata(locale: KmerLocale, pathname: string): Metadata {
  const seo = homepageSeo[locale] || homepageSeo.en
  const canonical = localizedUrl(locale, pathname)
  return {
    // Pages set a short title ("Pricing"); the template adds the brand.
    title: { default: seo.title, template: `%s | ${siteName}` },
    description: seo.description,
    applicationName: siteName,
    alternates: { canonical, languages: languageAlternates(pathname) },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
    openGraph: {
      type: 'website',
      locale: ogLocale(locale),
      url: canonical,
      siteName,
      title: seo.title,
      description: seo.description,
      images: [defaultOgImage],
    },
    twitter: { card: 'summary_large_image', title: seo.title, description: seo.description, images: [defaultOgImage.url] },
  }
}

function structuredData(locale: string) {
  const seo = homepageSeo[locale] || homepageSeo.en
  const shell = siteShellCopy(locale)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: siteName,
        url: `${siteUrl}/`,
        logo: { '@type': 'ImageObject', url: `${siteUrl}/brand/logo-blue-transparent.png` },
        image: `${siteUrl}${defaultOgImage.url}`,
        email: 'support@kmerhosting.com',
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: 'support@kmerhosting.com',
          url: localizedUrl(locale, '/support'),
        },
        sameAs: [
          'https://github.com/KmerHosting',
          'https://www.youtube.com/@kmerhosting',
          'https://www.linkedin.com/company/kmerhosting',
          'https://x.com/kmerhosting',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: localizedUrl(locale, '/'),
        name: 'KmerHosting',
        description: seo.description,
        publisher: { '@id': organizationId },
        inLanguage: locale,
      },
      {
        '@type': 'ItemList',
        '@id': `${siteUrl}/#main-navigation`,
        name: 'KmerHosting main navigation',
        itemListElement: [
          [shell.vpsHostingLink, '/vps-hosting'],
          [shell.resellerHostingLink, '/reseller-hosting'],
          [shell.domainRegistrationLink, '/domain-registration'],
          [shell.pricing, '/pricing'],
          [shell.integrations, '/integrations'],
          [shell.help, '/help'],
        ].map(([name, path], index) => ({
          '@type': 'SiteNavigationElement',
          position: index + 1,
          name,
          url: localizedUrl(locale, path),
        })),
      },
    ],
  }
}


/** Marker the Rust server replaces with the language suggestion card (it needs the visitor's country). */
export const LANGUAGE_SUGGESTION_SLOT = '<kh-slot data-slot="language-suggestion"></kh-slot>'

const analytics = `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-P61HTEJ8EB', { anonymize_ip: true });
              `

/** Body of the page: everything inside <body>. */
export function Body(props: { locale: KmerLocale; pathname: string; children: JSX.Element }) {
  // The verification URL carries a document id: keep it out of analytics and the chat widget.
  const thirdParty = props.pathname.replace(/\/$/, '') !== '/verify-invoice'
  const shell = siteShellCopy(props.locale)
  return (
    <>
      <script type="application/ld+json" innerHTML={JSON.stringify(structuredData(props.locale))} />
      <PromoBannerIsland locale={props.locale} surface="website" />
      {thirdParty ? <kh-slot data-slot="language-suggestion" /> : null}
      <SiteHeaderIsland locale={props.locale} copy={{ ...shell, skip: fixedLabels(props.locale).skip }} pathname={props.pathname} />
      <div class="kh-scroll-progress" aria-hidden="true" />
      <div class="carbon-motion-page">{props.children}</div>
      <SiteFooter />
      {thirdParty ? (
        <>
          <script async src="https://www.googletagmanager.com/gtag/js?id=G-P61HTEJ8EB" />
          <script id="google-analytics" innerHTML={analytics} />
        </>
      ) : null}
    </>
  )
}

export function htmlAttributes(locale: KmerLocale) {
  return `lang="${locale}" dir="${isRtl(locale) ? 'rtl' : 'ltr'}" data-carbon-theme="g100" data-density="compact"`
}

export function bodyAttributes(locale: KmerLocale, pathname: string) {
  const thirdParty = pathname.replace(/\/$/, '') !== '/verify-invoice'
  const status = statusCopy(locale)
  const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  return `${thirdParty ? 'data-kh-brevo="" ' : ''}data-kh-offline="${esc(status.offlineTitle)}" data-kh-online="${esc(status.backOnline)}" data-kh-bot-check="${esc(fixedLabels(locale).botCheck)}"`
}
