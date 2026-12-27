import { normalizeLocale, type KmerLocale } from '@/lib/locales'

// Short texts of the support page. The topics, the Managed VPS scope and the request checklist
// are in lib/public-pages-i18n.ts.
export type SupportPageCopy = {
  chatDays: string
  helpLine: string
  topicsTitle: string
  beforeTitle: string
  copyEmail: string
  copied: string
}

const copy: Record<KmerLocale, SupportPageCopy> = {
  en: { chatDays: 'Monday to Saturday', helpLine: 'Guides and answers', topicsTitle: 'What we help with', beforeTitle: 'Before you write', copyEmail: 'Copy email address', copied: 'Copied' },
  fr: { chatDays: 'Du lundi au samedi', helpLine: 'Guides et réponses', topicsTitle: 'Ce que nous prenons en charge', beforeTitle: 'Avant de nous écrire', copyEmail: 'Copier l’adresse e-mail', copied: 'Copié' },
  es: { chatDays: 'De lunes a sábado', helpLine: 'Guías y respuestas', topicsTitle: 'En qué te ayudamos', beforeTitle: 'Antes de escribirnos', copyEmail: 'Copiar la dirección de correo', copied: 'Copiado' },
  pt: { chatDays: 'De segunda a sábado', helpLine: 'Guias e respostas', topicsTitle: 'Em que podemos ajudar', beforeTitle: 'Antes de nos escrever', copyEmail: 'Copiar o endereço de e-mail', copied: 'Copiado' },
  de: { chatDays: 'Montag bis Samstag', helpLine: 'Anleitungen und Antworten', topicsTitle: 'Wobei wir helfen', beforeTitle: 'Bevor Sie schreiben', copyEmail: 'E-Mail-Adresse kopieren', copied: 'Kopiert' },
  'zh-Hans': { chatDays: '周一至周六', helpLine: '指南与解答', topicsTitle: '我们可以协助的事项', beforeTitle: '联系我们之前', copyEmail: '复制邮箱地址', copied: '已复制' },
  'zh-Hant': { chatDays: '週一至週六', helpLine: '指南與解答', topicsTitle: '我們可以協助的事項', beforeTitle: '聯絡我們之前', copyEmail: '複製電子郵件地址', copied: '已複製' },
  ar: { chatDays: 'من الاثنين إلى السبت', helpLine: 'أدلة وإجابات', topicsTitle: 'ما الذي نساعدك فيه', beforeTitle: 'قبل أن تراسلنا', copyEmail: 'نسخ عنوان البريد الإلكتروني', copied: 'تم النسخ' },
  hi: { chatDays: 'सोमवार से शनिवार', helpLine: 'गाइड और उत्तर', topicsTitle: 'हम किसमें मदद करते हैं', beforeTitle: 'हमें लिखने से पहले', copyEmail: 'ईमेल पता कॉपी करें', copied: 'कॉपी हो गया' },
  bn: { chatDays: 'সোমবার থেকে শনিবার', helpLine: 'গাইড ও উত্তর', topicsTitle: 'আমরা যেসব বিষয়ে সাহায্য করি', beforeTitle: 'আমাদের লেখার আগে', copyEmail: 'ইমেইল ঠিকানা কপি করুন', copied: 'কপি হয়েছে' },
  id: { chatDays: 'Senin sampai Sabtu', helpLine: 'Panduan dan jawaban', topicsTitle: 'Yang dapat kami bantu', beforeTitle: 'Sebelum Anda menghubungi kami', copyEmail: 'Salin alamat email', copied: 'Disalin' },
  ja: { chatDays: '月曜日から土曜日', helpLine: 'ガイドと回答', topicsTitle: 'サポートできる内容', beforeTitle: 'お問い合わせの前に', copyEmail: 'メールアドレスをコピー', copied: 'コピーしました' },
  ru: { chatDays: 'С понедельника по субботу', helpLine: 'Руководства и ответы', topicsTitle: 'С чем мы помогаем', beforeTitle: 'Прежде чем написать нам', copyEmail: 'Скопировать адрес почты', copied: 'Скопировано' },
  it: { chatDays: 'Dal lunedì al sabato', helpLine: 'Guide e risposte', topicsTitle: 'In cosa possiamo aiutarti', beforeTitle: 'Prima di scriverci', copyEmail: 'Copia l’indirizzo e-mail', copied: 'Copiato' },
  ko: { chatDays: '월요일부터 토요일까지', helpLine: '가이드와 답변', topicsTitle: '지원하는 내용', beforeTitle: '문의하기 전에', copyEmail: '이메일 주소 복사', copied: '복사됨' },
  tr: { chatDays: 'Pazartesiden cumartesiye', helpLine: 'Kılavuzlar ve yanıtlar', topicsTitle: 'Yardımcı olduğumuz konular', beforeTitle: 'Bize yazmadan önce', copyEmail: 'E-posta adresini kopyala', copied: 'Kopyalandı' },
  vi: { chatDays: 'Thứ Hai đến thứ Bảy', helpLine: 'Hướng dẫn và giải đáp', topicsTitle: 'Chúng tôi hỗ trợ những gì', beforeTitle: 'Trước khi liên hệ', copyEmail: 'Sao chép địa chỉ email', copied: 'Đã sao chép' },
  ur: { chatDays: 'پیر سے ہفتہ', helpLine: 'گائیڈز اور جوابات', topicsTitle: 'ہم کن معاملات میں مدد کرتے ہیں', beforeTitle: 'ہمیں لکھنے سے پہلے', copyEmail: 'ای میل پتہ کاپی کریں', copied: 'کاپی ہو گیا' },
  nl: { chatDays: 'Maandag tot en met zaterdag', helpLine: 'Handleidingen en antwoorden', topicsTitle: 'Waar we bij helpen', beforeTitle: 'Voordat u schrijft', copyEmail: 'E-mailadres kopiëren', copied: 'Gekopieerd' },
  pl: { chatDays: 'Od poniedziałku do soboty', helpLine: 'Poradniki i odpowiedzi', topicsTitle: 'W czym pomagamy', beforeTitle: 'Zanim napiszesz', copyEmail: 'Skopiuj adres e-mail', copied: 'Skopiowano' },
  fa: { chatDays: 'دوشنبه تا شنبه', helpLine: 'راهنماها و پاسخ‌ها', topicsTitle: 'در چه مواردی کمک می‌کنیم', beforeTitle: 'پیش از نوشتن به ما', copyEmail: 'کپی نشانی ایمیل', copied: 'کپی شد' },
  ta: { chatDays: 'திங்கள் முதல் சனி வரை', helpLine: 'வழிகாட்டிகளும் பதில்களும்', topicsTitle: 'நாங்கள் உதவும் விஷயங்கள்', beforeTitle: 'எங்களுக்கு எழுதும் முன்', copyEmail: 'மின்னஞ்சல் முகவரியை நகலெடு', copied: 'நகலெடுக்கப்பட்டது' },
  te: { chatDays: 'సోమవారం నుండి శనివారం వరకు', helpLine: 'గైడ్‌లు మరియు సమాధానాలు', topicsTitle: 'మేము సహాయం చేసే విషయాలు', beforeTitle: 'మాకు రాసే ముందు', copyEmail: 'ఈమెయిల్ చిరునామాను కాపీ చేయండి', copied: 'కాపీ అయింది' },
  mr: { chatDays: 'सोमवार ते शनिवार', helpLine: 'मार्गदर्शक आणि उत्तरे', topicsTitle: 'आम्ही कशात मदत करतो', beforeTitle: 'आम्हाला लिहिण्यापूर्वी', copyEmail: 'ईमेल पत्ता कॉपी करा', copied: 'कॉपी झाले' },
  gu: { chatDays: 'સોમવારથી શનિવાર', helpLine: 'માર્ગદર્શિકાઓ અને જવાબો', topicsTitle: 'અમે શેમાં મદદ કરીએ છીએ', beforeTitle: 'અમને લખતા પહેલાં', copyEmail: 'ઈમેલ સરનામું કૉપિ કરો', copied: 'કૉપિ થયું' },
  pa: { chatDays: 'ਸੋਮਵਾਰ ਤੋਂ ਸ਼ਨੀਵਾਰ', helpLine: 'ਗਾਈਡਾਂ ਅਤੇ ਜਵਾਬ', topicsTitle: 'ਅਸੀਂ ਕਿਸ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਾਂ', beforeTitle: 'ਸਾਨੂੰ ਲਿਖਣ ਤੋਂ ਪਹਿਲਾਂ', copyEmail: 'ਈਮੇਲ ਪਤਾ ਕਾਪੀ ਕਰੋ', copied: 'ਕਾਪੀ ਹੋ ਗਿਆ' },
}

export function supportPageCopy(locale: string): SupportPageCopy {
  return copy[(normalizeLocale(locale) || 'en') as KmerLocale] ?? copy.en
}
