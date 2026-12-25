import type { KmerLocale } from '@/lib/locales'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import type { ServiceLanding } from '@/lib/service-landing'

// Family names shown as the title of the top-level service pages (/vps-hosting, /shared-hosting, ...).
const families: Partial<Record<KmerLocale, Record<string, string>>> = {
  fr: { 'vps-hosting': 'Hébergement VPS', 'shared-hosting': 'Hébergement mutualisé', 'reseller-hosting': 'Hébergement revendeur' },
  es: { 'vps-hosting': 'Hosting VPS', 'shared-hosting': 'Hosting compartido', 'reseller-hosting': 'Hosting para revendedores' },
  pt: { 'vps-hosting': 'Alojamento VPS', 'shared-hosting': 'Alojamento partilhado', 'reseller-hosting': 'Alojamento para revendedores' },
  de: { 'vps-hosting': 'VPS-Hosting', 'shared-hosting': 'Shared Hosting', 'reseller-hosting': 'Reseller-Hosting' },
  'zh-Hans': { 'vps-hosting': 'VPS 托管', 'shared-hosting': '共享主机', 'reseller-hosting': '分销主机' }, 'zh-Hant': { 'vps-hosting': 'VPS 託管', 'shared-hosting': '共享主機', 'reseller-hosting': '經銷主機' },
  ar: { 'vps-hosting': 'استضافة VPS', 'shared-hosting': 'الاستضافة المشتركة', 'reseller-hosting': 'استضافة الموزعين' },
  hi: { 'vps-hosting': 'VPS होस्टिंग', 'shared-hosting': 'शेयर्ड होस्टिंग', 'reseller-hosting': 'रीसेलर होस्टिंग' }, pa: { 'vps-hosting': 'VPS ਹੋਸਟਿੰਗ', 'shared-hosting': 'ਸ਼ੇਅਰਡ ਹੋਸਟਿੰਗ', 'reseller-hosting': 'ਰੀਸੇਲਰ ਹੋਸਟਿੰਗ' }, gu: { 'vps-hosting': 'VPS હોસ્ટિંગ', 'shared-hosting': 'શેર્ડ હોસ્ટિંગ', 'reseller-hosting': 'રીસેલર હોસ્ટિંગ' }, mr: { 'vps-hosting': 'VPS होस्टिंग', 'shared-hosting': 'शेअर्ड होस्टिंग', 'reseller-hosting': 'रीसेलर होस्टिंग' }, te: { 'vps-hosting': 'VPS హోస్టింగ్', 'shared-hosting': 'షేర్డ్ హోస్టింగ్', 'reseller-hosting': 'రీసెల్లర్ హోస్టింగ్' }, ta: { 'vps-hosting': 'VPS ஹோஸ்டிங்', 'shared-hosting': 'பகிரப்பட்ட ஹோஸ்டிங்', 'reseller-hosting': 'ரீசெல்லர் ஹோஸ்டிங்' },
  bn: { 'vps-hosting': 'VPS হোস্টিং', 'shared-hosting': 'শেয়ার্ড হোস্টিং', 'reseller-hosting': 'রিসেলার হোস্টিং' },
  id: { 'vps-hosting': 'Hosting VPS', 'shared-hosting': 'Shared Hosting', 'reseller-hosting': 'Hosting Reseller' },
  ja: { 'vps-hosting': 'VPSホスティング', 'shared-hosting': '共有ホスティング', 'reseller-hosting': 'リセラーホスティング' },
  ru: { 'vps-hosting': 'VPS-хостинг', 'shared-hosting': 'Виртуальный хостинг', 'reseller-hosting': 'Реселлерский хостинг' },
  it: { 'vps-hosting': 'Hosting VPS', 'shared-hosting': 'Hosting condiviso', 'reseller-hosting': 'Hosting per rivenditori' },
  ko: { 'vps-hosting': 'VPS 호스팅', 'shared-hosting': '공유 호스팅', 'reseller-hosting': '리셀러 호스팅' },
  tr: { 'vps-hosting': 'VPS hosting', 'shared-hosting': 'Paylaşımlı hosting', 'reseller-hosting': 'Bayi hosting' },
  vi: { 'vps-hosting': 'Lưu trữ VPS', 'shared-hosting': 'Lưu trữ chia sẻ', 'reseller-hosting': 'Lưu trữ đại lý' },
  ur: { 'vps-hosting': 'VPS ہوسٹنگ', 'shared-hosting': 'شیئرڈ ہوسٹنگ', 'reseller-hosting': 'ری سیلر ہوسٹنگ' },
  nl: { 'vps-hosting': 'VPS-hosting', 'shared-hosting': 'Gedeelde hosting', 'reseller-hosting': 'Resellerhosting' },
  pl: { 'vps-hosting': 'Hosting VPS', 'shared-hosting': 'Hosting współdzielony', 'reseller-hosting': 'Hosting resellerski' },
  fa: { 'vps-hosting': 'میزبانی VPS', 'shared-hosting': 'میزبانی اشتراکی', 'reseller-hosting': 'میزبانی نمایندگی' },
}

export function serviceLandingName(locale: KmerLocale, landing: ServiceLanding) {
  if (locale === 'en') return landing.name
  return families[locale]?.[landing.path] ?? homeCatalogName(locale, landing.path, landing.name)
}
