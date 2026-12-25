import type { KmerLocale } from '@/lib/locales'

// The word after a domain price, as in "$15.59 registration".
const registration: Partial<Record<KmerLocale, string>> = {
  fr: 'enregistrement', es: 'registro', pt: 'registo', de: 'Registrierung', ar: 'تسجيل', hi: 'पंजीकरण', pa: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ', gu: 'રજિસ્ટ્રેશન', mr: 'नोंदणी', te: 'నమోదు', ta: 'பதிவு', bn: 'নিবন্ধন', id: 'pendaftaran', ja: '登録', ru: 'регистрация', it: 'registrazione', ko: '등록', tr: 'kayıt', vi: 'đăng ký', ur: 'رجسٹریشن', nl: 'registratie', pl: 'rejestracja', fa: 'ثبت', 'zh-Hans': '注册', 'zh-Hant': '註冊',
}

export function registrationLabel(cadence: string, locale: string) {
  return cadence === 'registration' ? registration[locale as KmerLocale] ?? cadence : cadence
}
