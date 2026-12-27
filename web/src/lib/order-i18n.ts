import { panelDemoText } from './legal-index-i18n'
import { normalizeLocale, type KmerLocale } from '@/lib/locales'
import { applyOverlay, type Overlay } from './i18n-overlay'
import orderTranslations from './i18n/order.json'

export type OrderCopy = { order: string; demo: string; openDemo: string; credentials: string; password: string; sendingOff: string }

const en: OrderCopy = { order: 'Order', demo: 'Demo', openDemo: 'Open the demo', credentials: 'Demo credentials', password: 'Password', sendingOff: 'This demo mailbox cannot send email.' }

const copies: Partial<Record<KmerLocale, Partial<OrderCopy>>> = {
  fr: { order: 'Commander', demo: 'Démo', openDemo: 'Ouvrir la démo', credentials: 'Identifiants de démo', sendingOff: 'Cette boîte de démo ne peut pas envoyer d’e-mails.' },
  es: { order: 'Pedir', demo: 'Demo', openDemo: 'Abrir la demo', credentials: 'Credenciales de demo' },
  pt: { order: 'Encomendar', demo: 'Demo', openDemo: 'Abrir a demo', credentials: 'Credenciais de demo' },
  de: { order: 'Bestellen', demo: 'Demo', openDemo: 'Demo öffnen', credentials: 'Demo-Zugangsdaten' },
  'zh-Hans': { order: '订购', demo: '演示', openDemo: '打开演示', credentials: '演示账号' }, 'zh-Hant': { order: '訂購', demo: '示範', openDemo: '開啟示範', credentials: '示範帳號' },
  ar: { order: 'اطلب', demo: 'عرض تجريبي', openDemo: 'افتح العرض التجريبي', credentials: 'بيانات الدخول التجريبية' },
  hi: { order: 'ऑर्डर करें', demo: 'डेमो', openDemo: 'डेमो खोलें', credentials: 'डेमो क्रेडेंशियल' }, pa: { order: 'ਆਰਡਰ ਕਰੋ', demo: 'ਡੈਮੋ', openDemo: 'ਡੈਮੋ ਖੋਲ੍ਹੋ', credentials: 'ਡੈਮੋ ਕ੍ਰੈਡੈਂਸ਼ਲ' }, gu: { order: 'ઓર્ડર કરો', demo: 'ડેમો', openDemo: 'ડેમો ખોલો', credentials: 'ડેમો ક્રેડેન્શિયલ' }, mr: { order: 'ऑर्डर करा', demo: 'डेमो', openDemo: 'डेमो उघडा', credentials: 'डेमो क्रेडेन्शियल' }, te: { order: 'ఆర్డర్ చేయండి', demo: 'డెమో', openDemo: 'డెమో తెరవండి', credentials: 'డెమో క్రెడెన్షియల్‌లు' }, ta: { order: 'ஆர்டர் செய்யுங்கள்', demo: 'டெமோ', openDemo: 'டெமோவைத் திற', credentials: 'டெமோ சான்றுகள்' },
  bn: { order: 'অর্ডার করুন', demo: 'ডেমো', openDemo: 'ডেমো খুলুন', credentials: 'ডেমো ক্রেডেনশিয়াল' },
  id: { order: 'Pesan', demo: 'Demo', openDemo: 'Buka demo', credentials: 'Kredensial demo' },
  ja: { order: '注文する', demo: 'デモ', openDemo: 'デモを開く', credentials: 'デモ用ログイン情報' },
  ru: { order: 'Заказать', demo: 'Демо', openDemo: 'Открыть демо', credentials: 'Данные для демо' },
  it: { order: 'Ordina', demo: 'Demo', openDemo: 'Apri la demo', credentials: 'Credenziali demo' },
  ko: { order: '주문하기', demo: '데모', openDemo: '데모 열기', credentials: '데모 계정 정보' },
  tr: { order: 'Sipariş ver', demo: 'Demo', openDemo: 'Demoyu aç', credentials: 'Demo bilgileri' },
  vi: { order: 'Đặt mua', demo: 'Demo', openDemo: 'Mở bản demo', credentials: 'Thông tin đăng nhập demo' },
  ur: { order: 'آرڈر کریں', demo: 'ڈیمو', openDemo: 'ڈیمو کھولیں', credentials: 'ڈیمو کی اسناد' },
  nl: { order: 'Bestellen', demo: 'Demo', openDemo: 'Demo openen', credentials: 'Demogegevens' },
  pl: { order: 'Zamów', demo: 'Demo', openDemo: 'Otwórz demo', credentials: 'Dane demo' },
  fa: { order: 'سفارش', demo: 'دمو', openDemo: 'باز کردن دمو', credentials: 'اطلاعات ورود دمو' },
}

export function orderCopy(locale: unknown): OrderCopy {
  const code = normalizeLocale(locale) as KmerLocale
  return applyOverlay({ ...en, ...(copies[code] ?? {}), password: panelDemoText(code, 4, 'Password') }, (orderTranslations as Record<string, Overlay>)[code])
}
