import { normalizeLocale, type KmerLocale } from '@/lib/locales'

// Copy buttons of the demo logins on the service pages: [copy, copied]
const copy: Record<KmerLocale, [string, string]> = {
  en: ['Copy', 'Copied'],
  fr: ['Copier', 'Copié'],
  es: ['Copiar', 'Copiado'],
  pt: ['Copiar', 'Copiado'],
  de: ['Kopieren', 'Kopiert'],
  'zh-Hans': ['复制', '已复制'],
  'zh-Hant': ['複製', '已複製'],
  ar: ['نسخ', 'تم النسخ'],
  hi: ['कॉपी करें', 'कॉपी हो गया'],
  bn: ['কপি করুন', 'কপি হয়েছে'],
  id: ['Salin', 'Disalin'],
  ja: ['コピー', 'コピーしました'],
  ru: ['Копировать', 'Скопировано'],
  it: ['Copia', 'Copiato'],
  ko: ['복사', '복사됨'],
  tr: ['Kopyala', 'Kopyalandı'],
  vi: ['Sao chép', 'Đã sao chép'],
  ur: ['کاپی کریں', 'کاپی ہو گیا'],
  nl: ['Kopiëren', 'Gekopieerd'],
  pl: ['Kopiuj', 'Skopiowano'],
  fa: ['کپی', 'کپی شد'],
  ta: ['நகலெடு', 'நகலெடுக்கப்பட்டது'],
  te: ['కాపీ చేయండి', 'కాపీ అయింది'],
  mr: ['कॉपी करा', 'कॉपी झाले'],
  gu: ['કૉપિ કરો', 'કૉપિ થયું'],
  pa: ['ਕਾਪੀ ਕਰੋ', 'ਕਾਪੀ ਹੋ ਗਿਆ'],
}

export function planPageCopy(locale: string) {
  const [copyLabel, copied] = copy[normalizeLocale(locale) || 'en']
  return { copyLabel, copied }
}
