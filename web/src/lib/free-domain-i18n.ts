// The free .com domain of the first year, included with a paid 1-year Shared or Reseller Hosting
// plan. `plan` stands next to such a plan, `hosting` where no plan is named (home, domains).
import type { KmerLocale } from '@/lib/locales'

type FreeDomainCopy = { plan: string; hosting: string }

const copies: Record<KmerLocale, FreeDomainCopy> = {
  en: { plan: 'Free .com domain for the first year with a 1-year plan', hosting: 'Free .com domain for the first year with a paid 1-year web hosting plan' },
  fr: { plan: 'Domaine .com offert la première année avec un plan d’un an', hosting: 'Domaine .com offert la première année avec un plan d’hébergement web payant d’un an' },
  es: { plan: 'Dominio .com gratis el primer año con un plan de 1 año', hosting: 'Dominio .com gratis el primer año con un plan de hosting web de pago de 1 año' },
  pt: { plan: 'Domínio .com grátis no primeiro ano com um plano de 1 ano', hosting: 'Domínio .com grátis no primeiro ano com um plano pago de alojamento web de 1 ano' },
  de: { plan: 'Kostenlose .com-Domain im ersten Jahr mit einem 1-Jahres-Tarif', hosting: 'Kostenlose .com-Domain im ersten Jahr mit einem bezahlten 1-Jahres-Webhosting-Tarif' },
  it: { plan: 'Dominio .com gratuito il primo anno con un piano di 1 anno', hosting: 'Dominio .com gratuito il primo anno con un piano di hosting web a pagamento di 1 anno' },
  nl: { plan: 'Gratis .com-domein in het eerste jaar bij een pakket van 1 jaar', hosting: 'Gratis .com-domein in het eerste jaar bij een betaald webhostingpakket van 1 jaar' },
  pl: { plan: 'Darmowa domena .com na pierwszy rok w planie na 1 rok', hosting: 'Darmowa domena .com na pierwszy rok w płatnym planie hostingu WWW na 1 rok' },
  ru: { plan: 'Бесплатный домен .com на первый год с тарифом на 1 год', hosting: 'Бесплатный домен .com на первый год с платным тарифом веб-хостинга на 1 год' },
  tr: { plan: '1 yıllık planla ilk yıl ücretsiz .com alan adı', hosting: 'Ücretli 1 yıllık web hosting planıyla ilk yıl ücretsiz .com alan adı' },
  id: { plan: 'Domain .com gratis di tahun pertama dengan paket 1 tahun', hosting: 'Domain .com gratis di tahun pertama dengan paket web hosting berbayar 1 tahun' },
  vi: { plan: 'Miễn phí tên miền .com năm đầu tiên với gói 1 năm', hosting: 'Miễn phí tên miền .com năm đầu tiên với gói web hosting trả phí 1 năm' },
  'zh-Hans': { plan: '购买 1 年方案，首年免费赠送 .com 域名', hosting: '购买 1 年付费网站托管方案，首年免费赠送 .com 域名' },
  'zh-Hant': { plan: '購買 1 年方案，首年免費贈送 .com 網域', hosting: '購買 1 年付費網站代管方案，首年免費贈送 .com 網域' },
  ja: { plan: '1 年プランなら初年度の .com ドメインが無料', hosting: '有料の 1 年 Web ホスティングプランなら初年度の .com ドメインが無料' },
  ko: { plan: '1년 요금제 이용 시 첫해 .com 도메인 무료', hosting: '유료 1년 웹 호스팅 요금제 이용 시 첫해 .com 도메인 무료' },
  ar: { plan: 'نطاق ‎.com مجاني للسنة الأولى مع خطة لمدة سنة', hosting: 'نطاق ‎.com مجاني للسنة الأولى مع خطة استضافة مواقع مدفوعة لمدة سنة' },
  fa: { plan: 'دامنهٔ ‎.com رایگان در سال اول با طرح یک‌ساله', hosting: 'دامنهٔ ‎.com رایگان در سال اول با طرح پولی یک‌سالهٔ میزبانی وب' },
  ur: { plan: 'ایک سالہ پلان کے ساتھ پہلے سال ‎.com ڈومین مفت', hosting: 'ایک سالہ ادا شدہ ویب ہوسٹنگ پلان کے ساتھ پہلے سال ‎.com ڈومین مفت' },
  hi: { plan: '1 साल के प्लान के साथ पहले साल .com डोमेन मुफ़्त', hosting: '1 साल के सशुल्क वेब होस्टिंग प्लान के साथ पहले साल .com डोमेन मुफ़्त' },
  bn: { plan: '১ বছরের প্ল্যানে প্রথম বছর .com ডোমেইন ফ্রি', hosting: '১ বছরের পেইড ওয়েব হোস্টিং প্ল্যানে প্রথম বছর .com ডোমেইন ফ্রি' },
  ta: { plan: '1 ஆண்டு திட்டத்துடன் முதல் ஆண்டு .com டொமைன் இலவசம்', hosting: '1 ஆண்டு கட்டண வெப் ஹோஸ்டிங் திட்டத்துடன் முதல் ஆண்டு .com டொமைன் இலவசம்' },
  te: { plan: '1 సంవత్సరం ప్లాన్‌తో మొదటి సంవత్సరం .com డొమైన్ ఉచితం', hosting: '1 సంవత్సరం చెల్లింపు వెబ్ హోస్టింగ్ ప్లాన్‌తో మొదటి సంవత్సరం .com డొమైన్ ఉచితం' },
  mr: { plan: '1 वर्षाच्या प्लॅनसोबत पहिल्या वर्षी .com डोमेन मोफत', hosting: '1 वर्षाच्या सशुल्क वेब होस्टिंग प्लॅनसोबत पहिल्या वर्षी .com डोमेन मोफत' },
  gu: { plan: '1 વર્ષના પ્લાન સાથે પહેલા વર્ષે .com ડોમેન મફત', hosting: '1 વર્ષના પેઇડ વેબ હોસ્ટિંગ પ્લાન સાથે પહેલા વર્ષે .com ડોમેન મફત' },
  pa: { plan: '1 ਸਾਲ ਦੇ ਪਲਾਨ ਨਾਲ ਪਹਿਲੇ ਸਾਲ .com ਡੋਮੇਨ ਮੁਫ਼ਤ', hosting: '1 ਸਾਲ ਦੇ ਭੁਗਤਾਨ ਵਾਲੇ ਵੈੱਬ ਹੋਸਟਿੰਗ ਪਲਾਨ ਨਾਲ ਪਹਿਲੇ ਸਾਲ .com ਡੋਮੇਨ ਮੁਫ਼ਤ' },
}

const withFreeDomain = new Set([
  'shared-hosting-directadmin', 'shared-hosting-cpanel', 'php-hosting', 'wordpress-hosting', 'nodejs-hosting',
  'python-hosting', 'laravel-hosting', 'reseller-hosting-directadmin',
])

export function freeDomainCopy(locale: KmerLocale) {
  return copies[locale]
}

/** The offer of a service page: with its own plans, or with hosting on the domains page. */
export function freeDomainOffer(slug: string, locale: KmerLocale): string | null {
  if (withFreeDomain.has(slug)) return copies[locale].plan
  return slug === 'domain-registration' ? copies[locale].hosting : null
}
