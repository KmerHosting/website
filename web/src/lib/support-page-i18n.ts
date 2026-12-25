import { normalizeLocale, type KmerLocale } from '@/lib/locales'

// Short texts of the support page. The topics, the Managed VPS scope and the request checklist
// are in lib/public-pages-i18n.ts; the response targets in lib/commitments-i18n.ts.
export type SupportPageCopy = {
  lead: string
  chatDays: string
  helpLine: string
  topicsTitle: string
  beforeTitle: string
  copyEmail: string
  copied: string
}

const copy: Record<KmerLocale, SupportPageCopy> = {
  en: { lead: 'Contact us by email, live chat or WhatsApp. On Sundays, support is by email only.', chatDays: 'Monday to Saturday', helpLine: 'Guides and answers', topicsTitle: 'What we help with', beforeTitle: 'Before you write', copyEmail: 'Copy email address', copied: 'Copied' },
  fr: { lead: 'Contactez-nous par e-mail, chat en direct ou WhatsApp. Le dimanche, le support répond uniquement par e-mail.', chatDays: 'Du lundi au samedi', helpLine: 'Guides et réponses', topicsTitle: 'Ce que nous prenons en charge', beforeTitle: 'Avant de nous écrire', copyEmail: 'Copier l’adresse e-mail', copied: 'Copié' },
  es: { lead: 'Contáctanos por correo, chat en vivo o WhatsApp. Los domingos solo atendemos por correo.', chatDays: 'De lunes a sábado', helpLine: 'Guías y respuestas', topicsTitle: 'En qué te ayudamos', beforeTitle: 'Antes de escribirnos', copyEmail: 'Copiar la dirección de correo', copied: 'Copiado' },
  pt: { lead: 'Contacte-nos por e-mail, chat em direto ou WhatsApp. Aos domingos, o suporte responde apenas por e-mail.', chatDays: 'De segunda a sábado', helpLine: 'Guias e respostas', topicsTitle: 'Em que podemos ajudar', beforeTitle: 'Antes de nos escrever', copyEmail: 'Copiar o endereço de e-mail', copied: 'Copiado' },
  de: { lead: 'Kontaktieren Sie uns per E-Mail, Live-Chat oder WhatsApp. Sonntags antworten wir nur per E-Mail.', chatDays: 'Montag bis Samstag', helpLine: 'Anleitungen und Antworten', topicsTitle: 'Wobei wir helfen', beforeTitle: 'Bevor Sie schreiben', copyEmail: 'E-Mail-Adresse kopieren', copied: 'Kopiert' },
  'zh-Hans': { lead: '您可以通过电子邮件、在线聊天或 WhatsApp 联系我们。周日仅通过邮件提供支持。', chatDays: '周一至周六', helpLine: '指南与解答', topicsTitle: '我们可以协助的事项', beforeTitle: '联系我们之前', copyEmail: '复制邮箱地址', copied: '已复制' },
  'zh-Hant': { lead: '您可以透過電子郵件、線上聊天或 WhatsApp 聯絡我們。週日僅透過郵件提供支援。', chatDays: '週一至週六', helpLine: '指南與解答', topicsTitle: '我們可以協助的事項', beforeTitle: '聯絡我們之前', copyEmail: '複製電子郵件地址', copied: '已複製' },
  ar: { lead: 'تواصل معنا عبر البريد الإلكتروني أو الدردشة المباشرة أو WhatsApp. في أيام الأحد يكون الدعم عبر البريد الإلكتروني فقط.', chatDays: 'من الاثنين إلى السبت', helpLine: 'أدلة وإجابات', topicsTitle: 'ما الذي نساعدك فيه', beforeTitle: 'قبل أن تراسلنا', copyEmail: 'نسخ عنوان البريد الإلكتروني', copied: 'تم النسخ' },
  hi: { lead: 'ईमेल, लाइव चैट या WhatsApp से हमसे संपर्क करें। रविवार को सहायता केवल ईमेल से मिलती है।', chatDays: 'सोमवार से शनिवार', helpLine: 'गाइड और उत्तर', topicsTitle: 'हम किसमें मदद करते हैं', beforeTitle: 'हमें लिखने से पहले', copyEmail: 'ईमेल पता कॉपी करें', copied: 'कॉपी हो गया' },
  bn: { lead: 'ইমেইল, লাইভ চ্যাট বা WhatsApp-এ আমাদের সঙ্গে যোগাযোগ করুন। রবিবার শুধু ইমেইলে সহায়তা দেওয়া হয়।', chatDays: 'সোমবার থেকে শনিবার', helpLine: 'গাইড ও উত্তর', topicsTitle: 'আমরা যেসব বিষয়ে সাহায্য করি', beforeTitle: 'আমাদের লেখার আগে', copyEmail: 'ইমেইল ঠিকানা কপি করুন', copied: 'কপি হয়েছে' },
  id: { lead: 'Hubungi kami melalui email, chat langsung, atau WhatsApp. Pada hari Minggu, dukungan hanya melalui email.', chatDays: 'Senin sampai Sabtu', helpLine: 'Panduan dan jawaban', topicsTitle: 'Yang dapat kami bantu', beforeTitle: 'Sebelum Anda menghubungi kami', copyEmail: 'Salin alamat email', copied: 'Disalin' },
  ja: { lead: 'メール、ライブチャット、WhatsApp でお問い合わせいただけます。日曜日のサポートはメールのみです。', chatDays: '月曜日から土曜日', helpLine: 'ガイドと回答', topicsTitle: 'サポートできる内容', beforeTitle: 'お問い合わせの前に', copyEmail: 'メールアドレスをコピー', copied: 'コピーしました' },
  ru: { lead: 'Свяжитесь с нами по электронной почте, в онлайн-чате или в WhatsApp. По воскресеньям поддержка отвечает только по почте.', chatDays: 'С понедельника по субботу', helpLine: 'Руководства и ответы', topicsTitle: 'С чем мы помогаем', beforeTitle: 'Прежде чем написать нам', copyEmail: 'Скопировать адрес почты', copied: 'Скопировано' },
  it: { lead: 'Contattaci via e-mail, chat dal vivo o WhatsApp. La domenica il supporto risponde solo via e-mail.', chatDays: 'Dal lunedì al sabato', helpLine: 'Guide e risposte', topicsTitle: 'In cosa possiamo aiutarti', beforeTitle: 'Prima di scriverci', copyEmail: 'Copia l’indirizzo e-mail', copied: 'Copiato' },
  ko: { lead: '이메일, 실시간 채팅 또는 WhatsApp으로 문의해 주세요. 일요일에는 이메일로만 지원합니다.', chatDays: '월요일부터 토요일까지', helpLine: '가이드와 답변', topicsTitle: '지원하는 내용', beforeTitle: '문의하기 전에', copyEmail: '이메일 주소 복사', copied: '복사됨' },
  tr: { lead: 'Bize e-posta, canlı sohbet veya WhatsApp ile ulaşın. Pazar günleri yalnızca e-posta ile destek verilir.', chatDays: 'Pazartesiden cumartesiye', helpLine: 'Kılavuzlar ve yanıtlar', topicsTitle: 'Yardımcı olduğumuz konular', beforeTitle: 'Bize yazmadan önce', copyEmail: 'E-posta adresini kopyala', copied: 'Kopyalandı' },
  vi: { lead: 'Liên hệ với chúng tôi qua email, trò chuyện trực tiếp hoặc WhatsApp. Chủ nhật chỉ hỗ trợ qua email.', chatDays: 'Thứ Hai đến thứ Bảy', helpLine: 'Hướng dẫn và giải đáp', topicsTitle: 'Chúng tôi hỗ trợ những gì', beforeTitle: 'Trước khi liên hệ', copyEmail: 'Sao chép địa chỉ email', copied: 'Đã sao chép' },
  ur: { lead: 'ای میل، لائیو چیٹ یا WhatsApp کے ذریعے ہم سے رابطہ کریں۔ اتوار کو سپورٹ صرف ای میل پر ملتی ہے۔', chatDays: 'پیر سے ہفتہ', helpLine: 'گائیڈز اور جوابات', topicsTitle: 'ہم کن معاملات میں مدد کرتے ہیں', beforeTitle: 'ہمیں لکھنے سے پہلے', copyEmail: 'ای میل پتہ کاپی کریں', copied: 'کاپی ہو گیا' },
  nl: { lead: 'Neem contact op via e-mail, livechat of WhatsApp. Op zondag bieden we alleen ondersteuning per e-mail.', chatDays: 'Maandag tot en met zaterdag', helpLine: 'Handleidingen en antwoorden', topicsTitle: 'Waar we bij helpen', beforeTitle: 'Voordat u schrijft', copyEmail: 'E-mailadres kopiëren', copied: 'Gekopieerd' },
  pl: { lead: 'Skontaktuj się z nami przez e-mail, czat na żywo lub WhatsApp. W niedziele odpowiadamy tylko przez e-mail.', chatDays: 'Od poniedziałku do soboty', helpLine: 'Poradniki i odpowiedzi', topicsTitle: 'W czym pomagamy', beforeTitle: 'Zanim napiszesz', copyEmail: 'Skopiuj adres e-mail', copied: 'Skopiowano' },
  fa: { lead: 'از طریق ایمیل، گفتگوی زنده یا WhatsApp با ما تماس بگیرید. یکشنبه‌ها پشتیبانی فقط از طریق ایمیل است.', chatDays: 'دوشنبه تا شنبه', helpLine: 'راهنماها و پاسخ‌ها', topicsTitle: 'در چه مواردی کمک می‌کنیم', beforeTitle: 'پیش از نوشتن به ما', copyEmail: 'کپی نشانی ایمیل', copied: 'کپی شد' },
  ta: { lead: 'மின்னஞ்சல், நேரலை அரட்டை அல்லது WhatsApp மூலம் எங்களைத் தொடர்புகொள்ளுங்கள். ஞாயிற்றுக்கிழமைகளில் மின்னஞ்சல் மூலம் மட்டுமே ஆதரவு கிடைக்கும்.', chatDays: 'திங்கள் முதல் சனி வரை', helpLine: 'வழிகாட்டிகளும் பதில்களும்', topicsTitle: 'நாங்கள் உதவும் விஷயங்கள்', beforeTitle: 'எங்களுக்கு எழுதும் முன்', copyEmail: 'மின்னஞ்சல் முகவரியை நகலெடு', copied: 'நகலெடுக்கப்பட்டது' },
  te: { lead: 'ఈమెయిల్, లైవ్ చాట్ లేదా WhatsApp ద్వారా మమ్మల్ని సంప్రదించండి. ఆదివారాల్లో ఈమెయిల్ ద్వారా మాత్రమే సహాయం అందుతుంది.', chatDays: 'సోమవారం నుండి శనివారం వరకు', helpLine: 'గైడ్‌లు మరియు సమాధానాలు', topicsTitle: 'మేము సహాయం చేసే విషయాలు', beforeTitle: 'మాకు రాసే ముందు', copyEmail: 'ఈమెయిల్ చిరునామాను కాపీ చేయండి', copied: 'కాపీ అయింది' },
  mr: { lead: 'ईमेल, लाइव्ह चॅट किंवा WhatsApp वर आमच्याशी संपर्क साधा. रविवारी फक्त ईमेलद्वारे मदत मिळते.', chatDays: 'सोमवार ते शनिवार', helpLine: 'मार्गदर्शक आणि उत्तरे', topicsTitle: 'आम्ही कशात मदत करतो', beforeTitle: 'आम्हाला लिहिण्यापूर्वी', copyEmail: 'ईमेल पत्ता कॉपी करा', copied: 'कॉपी झाले' },
  gu: { lead: 'ઈમેલ, લાઇવ ચેટ અથવા WhatsApp દ્વારા અમારો સંપર્ક કરો. રવિવારે ફક્ત ઈમેલ દ્વારા સહાય મળે છે.', chatDays: 'સોમવારથી શનિવાર', helpLine: 'માર્ગદર્શિકાઓ અને જવાબો', topicsTitle: 'અમે શેમાં મદદ કરીએ છીએ', beforeTitle: 'અમને લખતા પહેલાં', copyEmail: 'ઈમેલ સરનામું કૉપિ કરો', copied: 'કૉપિ થયું' },
  pa: { lead: 'ਈਮੇਲ, ਲਾਈਵ ਚੈਟ ਜਾਂ WhatsApp ਰਾਹੀਂ ਸਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। ਐਤਵਾਰ ਨੂੰ ਸਹਾਇਤਾ ਸਿਰਫ਼ ਈਮੇਲ ਰਾਹੀਂ ਮਿਲਦੀ ਹੈ।', chatDays: 'ਸੋਮਵਾਰ ਤੋਂ ਸ਼ਨੀਵਾਰ', helpLine: 'ਗਾਈਡਾਂ ਅਤੇ ਜਵਾਬ', topicsTitle: 'ਅਸੀਂ ਕਿਸ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਾਂ', beforeTitle: 'ਸਾਨੂੰ ਲਿਖਣ ਤੋਂ ਪਹਿਲਾਂ', copyEmail: 'ਈਮੇਲ ਪਤਾ ਕਾਪੀ ਕਰੋ', copied: 'ਕਾਪੀ ਹੋ ਗਿਆ' },
}

export function supportPageCopy(locale: string): SupportPageCopy {
  return copy[(normalizeLocale(locale) || 'en') as KmerLocale] ?? copy.en
}
