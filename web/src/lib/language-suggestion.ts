import { SUPPORTED_LOCALES, type KmerLocale } from '@/lib/locales'

// Languages to suggest from the visitor's country (Cloudflare CF-IPCountry). Only a suggestion:
// the page language still comes from the address, the kh_locale cookie or the browser.
export const byCountry: Record<string, readonly string[]> = {
  IN: ['hi', 'ta', 'te', 'bn', 'mr', 'gu', 'pa'],
  BD: ['bn'], PK: ['ur'], IR: ['fa'], AF: ['fa'],
  FR: ['fr'], BE: ['fr', 'nl'], CH: ['fr', 'de', 'it'], LU: ['fr', 'de'], MC: ['fr'], CA: ['fr'],
  CM: ['fr'], CI: ['fr'], SN: ['fr'], CD: ['fr'], CG: ['fr'], GA: ['fr'], BJ: ['fr'], TG: ['fr'], BF: ['fr'], ML: ['fr'], NE: ['fr'], GN: ['fr'], TD: ['fr'], CF: ['fr'], MG: ['fr'], HT: ['fr'],
  ES: ['es'], MX: ['es'], AR: ['es'], CO: ['es'], CL: ['es'], PE: ['es'], VE: ['es'], EC: ['es'], GT: ['es'], BO: ['es'], DO: ['es'], UY: ['es'], PY: ['es'], CR: ['es'], PA: ['es'], SV: ['es'], HN: ['es'], NI: ['es'], CU: ['es'], GQ: ['es'],
  PT: ['pt'], BR: ['pt'], AO: ['pt'], MZ: ['pt'], CV: ['pt'],
  DE: ['de'], AT: ['de'], LI: ['de'],
  CN: ['zh-Hans'], SG: ['zh-Hans'], TW: ['zh-Hant'], HK: ['zh-Hant'], MO: ['zh-Hant'],
  SA: ['ar'], AE: ['ar'], EG: ['ar'], MA: ['ar', 'fr'], DZ: ['ar', 'fr'], TN: ['ar', 'fr'], QA: ['ar'], KW: ['ar'], JO: ['ar'], LB: ['ar', 'fr'], IQ: ['ar'], OM: ['ar'], BH: ['ar'], LY: ['ar'], SD: ['ar'], YE: ['ar'], SY: ['ar'],
  ID: ['id'], JP: ['ja'], RU: ['ru'], BY: ['ru'], KZ: ['ru'], KG: ['ru'], IT: ['it'], SM: ['it'], KR: ['ko'], TR: ['tr'], VN: ['vi'], NL: ['nl'], SR: ['nl'], PL: ['pl'],
}

export const LANGUAGE_HINT_COOKIE = 'kh_lang_hint'

export function suggestedLocales(country: string | null | undefined, current: KmerLocale): KmerLocale[] {
  const supported = new Set<string>(SUPPORTED_LOCALES)
  const list = byCountry[(country || '').toUpperCase()] ?? []
  if (list.includes(current)) return []
  return list.filter((code) => supported.has(code) && code !== current) as KmerLocale[]
}

// "This site is also available in:" in the language of the page being read.
const intro: Record<string, string> & { en: string } = {
  en: 'This site is also available in:',
  fr: 'Ce site existe aussi en :',
  es: 'Este sitio también está disponible en:',
  pt: 'Este site também está disponível em:',
  de: 'Diese Website gibt es auch auf:',
  'zh-Hans': '本网站还提供以下语言版本：',
  'zh-Hant': '本網站還提供以下語言版本：',
  ar: 'هذا الموقع متاح أيضًا بهذه اللغات:',
  hi: 'यह साइट इन भाषाओं में भी उपलब्ध है:',
  bn: 'এই সাইটটি এই ভাষাগুলিতেও পাওয়া যায়:',
  id: 'Situs ini juga tersedia dalam:',
  ja: 'このサイトは次の言語でもご覧いただけます：',
  ru: 'Этот сайт доступен также на языках:',
  it: 'Questo sito è disponibile anche in:',
  ko: '이 사이트는 다음 언어로도 제공됩니다:',
  tr: 'Bu site şu dillerde de var:',
  vi: 'Trang web này cũng có bằng:',
  ur: 'یہ سائٹ ان زبانوں میں بھی دستیاب ہے:',
  nl: 'Deze site is ook beschikbaar in:',
  pl: 'Ta strona jest dostępna także w językach:',
  fa: 'این سایت به این زبان‌ها هم در دسترس است:',
  ta: 'இந்தத் தளம் இந்த மொழிகளிலும் உள்ளது:',
  te: 'ఈ సైట్ ఈ భాషల్లో కూడా అందుబాటులో ఉంది:',
  mr: 'ही साइट या भाषांमध्येही उपलब्ध आहे:',
  gu: 'આ સાઇટ આ ભાષાઓમાં પણ ઉપલબ્ધ છે:',
  pa: 'ਇਹ ਸਾਈਟ ਇਨ੍ਹਾਂ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ ਵੀ ਉਪਲਬਧ ਹੈ:',
}

export function languageSuggestionIntro(locale: KmerLocale) {
  return intro[locale] ?? intro.en
}
