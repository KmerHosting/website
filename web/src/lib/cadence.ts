import type { KmerLocale } from '@/lib/locales'

// The word after a domain price, as in "$15.59 registration".
const registration: Partial<Record<KmerLocale, string>> = {
  fr: 'enregistrement', es: 'registro', pt: 'registo', de: 'Registrierung', ar: 'تسجيل', hi: 'पंजीकरण', pa: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ', gu: 'રજિસ્ટ્રેશન', mr: 'नोंदणी', te: 'నమోదు', ta: 'பதிவு', bn: 'নিবন্ধন', id: 'pendaftaran', ja: '登録', ru: 'регистрация', it: 'registrazione', ko: '등록', tr: 'kayıt', vi: 'đăng ký', ur: 'رجسٹریشن', nl: 'registratie', pl: 'rejestracja', fa: 'ثبت', 'zh-Hans': '注册', 'zh-Hant': '註冊',
}

// "/month" after a price.
const monthly: Partial<Record<KmerLocale, string>> = {
  fr: '/mois', es: '/mes', pt: '/mês', de: '/Monat', 'zh-Hans': '/月', 'zh-Hant': '/月', ar: '/شهر', hi: '/माह', pa: '/ਮਹੀਨਾ', gu: '/મહિને', mr: '/महिना', te: '/నెల', ta: '/மாதம்', bn: '/মাস', id: '/bulan', ja: '/月', ru: '/мес.', it: '/mese', ko: '/월', tr: '/ay', vi: '/tháng', ur: '/ماہ', nl: '/maand', pl: '/mies.', fa: '/ماه',
}

export function registrationLabel(cadence: string, locale: string) {
  if (cadence === '/month') return monthly[locale as KmerLocale] ?? cadence
  return cadence === 'registration' ? registration[locale as KmerLocale] ?? cadence : cadence
}
