import { normalizeLocale, type KmerLocale } from '@/lib/locales'

// Texts of the help center, one entry per language: [question, intro, topics, resources]
const copy: Record<KmerLocale, [string, string, string, string]> = {
  en: ['What do you need to do?', 'Choose a task to open the relevant guide. Prices and availability come from the live catalog; account actions stay in the Customer Dashboard or service portal.', 'Help topics', 'Resources'],
  fr: ['Que voulez-vous faire ?', 'Choisissez une tâche pour ouvrir le guide correspondant. Les prix et la disponibilité viennent du catalogue en direct ; les actions de compte restent dans le Dashboard ou le portail du service.', 'Sujets d’aide', 'Ressources'],
  es: ['¿Qué necesitas hacer?', 'Elige una tarea para abrir la guía correspondiente. Los precios y la disponibilidad proceden del catálogo activo; las acciones de cuenta están en el Dashboard o portal del servicio.', 'Temas de ayuda', 'Recursos'],
  pt: ['O que precisa de fazer?', 'Escolha uma tarefa para abrir o guia. Os preços e a disponibilidade vêm do catálogo em tempo real; as ações da conta ficam no Dashboard ou portal do serviço.', 'Tópicos de ajuda', 'Recursos'],
  de: ['Was möchten Sie tun?', 'Wählen Sie eine Aufgabe für die passende Anleitung. Preise und Verfügbarkeit stammen aus dem Live-Katalog; Kontovorgänge bleiben im Dashboard oder Serviceportal.', 'Hilfethemen', 'Ressourcen'],
  'zh-Hans': ['您需要做什么？', '选择任务打开相应指南。价格和可用性来自实时目录；账户操作保留在客户控制面板或服务门户。', '帮助主题', '资源'],
  ar: ['ماذا تريد أن تفعل؟', 'اختر مهمة لفتح الدليل المناسب. الأسعار والتوافر من الكتالوج المباشر، أما إجراءات الحساب فتبقى في لوحة العميل أو بوابة الخدمة.', 'مواضيع المساعدة', 'الموارد'],
  hi: ['आपको क्या करना है?', 'संबंधित गाइड खोलने के लिए कार्य चुनें। कीमत और उपलब्धता लाइव कैटलॉग से आती है; अकाउंट कार्य डैशबोर्ड या सेवा पोर्टल में रहते हैं।', 'सहायता विषय', 'संसाधन'],
  bn: ['আপনি কী করতে চান?', 'প্রাসঙ্গিক গাইড খুলতে একটি কাজ বেছে নিন। মূল্য ও প্রাপ্যতা লাইভ ক্যাটালগ থেকে আসে; অ্যাকাউন্ট কাজ ড্যাশবোর্ড বা পরিষেবা পোর্টালে থাকে।', 'সহায়তা বিষয়', 'রিসোর্স'],
  id: ['Apa yang ingin Anda lakukan?', 'Pilih tugas untuk membuka panduan. Harga dan ketersediaan berasal dari katalog langsung; tindakan akun tetap di Dasbor atau portal layanan.', 'Topik bantuan', 'Sumber daya'],
  ja: ['何をしますか？', 'タスクを選ぶと対応するガイドが開きます。価格と空き状況はライブカタログ、アカウント操作はDashboardまたはサービスポータルで行います。', 'ヘルプトピック', 'リソース'],
  ru: ['Что вы хотите сделать?', 'Выберите задачу, чтобы открыть руководство. Цены и доступность — из каталога; операции аккаунта — в панели или портале сервиса.', 'Темы помощи', 'Ресурсы'],
  it: ['Cosa vuoi fare?', 'Scegli un’attività per aprire la guida. Prezzi e disponibilità provengono dal catalogo live; le azioni dell’account restano nel Dashboard o nel portale.', 'Argomenti di aiuto', 'Risorse'],
  ko: ['무엇을 하시겠어요?', '작업을 선택해 관련 가이드를 엽니다. 가격과 가용성은 실시간 카탈로그에서, 계정 작업은 대시보드나 서비스 포털에서 확인합니다.', '도움말 주제', '리소스'],
  tr: ['Ne yapmak istiyorsunuz?', 'İlgili kılavuzu açmak için bir görev seçin. Fiyat ve kullanılabilirlik canlı katalogdan gelir; hesap işlemleri panelde veya servis portalındadır.', 'Yardım konuları', 'Kaynaklar'],
  vi: ['Bạn cần làm gì?', 'Chọn tác vụ để mở hướng dẫn. Giá và khả dụng lấy từ danh mục trực tiếp; thao tác tài khoản ở Dashboard hoặc cổng dịch vụ.', 'Chủ đề trợ giúp', 'Tài nguyên'],
  ur: ['آپ کیا کرنا چاہتے ہیں؟', 'متعلقہ گائیڈ کھولنے کے لیے کام منتخب کریں۔ قیمت اور دستیابی لائیو کیٹلاگ سے؛ اکاؤنٹ کے کام ڈیش بورڈ یا سروس پورٹل میں رہتے ہیں۔', 'مدد کے موضوعات', 'وسائل'],
  nl: ['Wat wilt u doen?', 'Kies een taak voor de juiste handleiding. Prijzen en beschikbaarheid komen uit de live catalogus; accountacties blijven in het dashboard of serviceportaal.', 'Helponderwerpen', 'Bronnen'],
  pl: ['Co chcesz zrobić?', 'Wybierz zadanie, aby otworzyć przewodnik. Ceny i dostępność pochodzą z katalogu; działania konta są w panelu lub portalu usługi.', 'Tematy pomocy', 'Zasoby'],
  fa: ['چه کاری می‌خواهید انجام دهید؟', 'برای باز کردن راهنمای مربوط، کاری را انتخاب کنید. قیمت و دسترسی از کاتالوگ زنده می‌آید؛ کارهای حساب در داشبورد یا پورتال سرویس انجام می‌شود.', 'موضوعات راهنما', 'منابع'],
  'zh-Hant': ['您需要做什麼？', '選擇任務以開啟對應的指南。價格與供應情況來自即時目錄；帳戶操作請在客戶控制面板或服務入口進行。', '說明主題', '資源'],
  ta: ['நீங்கள் என்ன செய்ய வேண்டும்?', 'தொடர்புடைய வழிகாட்டியைத் திறக்க ஒரு பணியைத் தேர்ந்தெடுக்கவும். விலைகளும் கிடைக்கும் நிலையும் நேரடி பட்டியலிலிருந்து வருகின்றன; கணக்குச் செயல்கள் வாடிக்கையாளர் டாஷ்போர்டு அல்லது சேவை போர்ட்டலில் இருக்கும்.', 'உதவித் தலைப்புகள்', 'வளங்கள்'],
  te: ['మీరు ఏమి చేయాలనుకుంటున్నారు?', 'సంబంధిత గైడ్‌ను తెరవడానికి ఒక పనిని ఎంచుకోండి. ధరలు, లభ్యత లైవ్ కేటలాగ్ నుండి వస్తాయి; ఖాతా చర్యలు కస్టమర్ డాష్‌బోర్డ్ లేదా సర్వీస్ పోర్టల్‌లో ఉంటాయి.', 'సహాయ అంశాలు', 'వనరులు'],
  mr: ['तुम्हाला काय करायचे आहे?', 'संबंधित मार्गदर्शक उघडण्यासाठी कार्य निवडा. किमती आणि उपलब्धता लाइव्ह कॅटलॉगमधून येतात; खात्याच्या क्रिया ग्राहक डॅशबोर्ड किंवा सेवा पोर्टलमध्ये राहतात.', 'मदत विषय', 'संसाधने'],
  gu: ['તમારે શું કરવું છે?', 'સંબંધિત માર્ગદર્શિકા ખોલવા માટે કાર્ય પસંદ કરો. કિંમતો અને ઉપલબ્ધતા લાઇવ કેટલોગમાંથી આવે છે; એકાઉન્ટની ક્રિયાઓ ગ્રાહક ડેશબોર્ડ અથવા સેવા પોર્ટલમાં રહે છે.', 'મદદના વિષયો', 'સંસાધનો'],
  pa: ['ਤੁਸੀਂ ਕੀ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?', 'ਸੰਬੰਧਿਤ ਗਾਈਡ ਖੋਲ੍ਹਣ ਲਈ ਕੰਮ ਚੁਣੋ। ਕੀਮਤਾਂ ਅਤੇ ਉਪਲਬਧਤਾ ਲਾਈਵ ਕੈਟਾਲਾਗ ਤੋਂ ਆਉਂਦੀਆਂ ਹਨ; ਖਾਤੇ ਦੀਆਂ ਕਾਰਵਾਈਆਂ ਗਾਹਕ ਡੈਸ਼ਬੋਰਡ ਜਾਂ ਸੇਵਾ ਪੋਰਟਲ ਵਿੱਚ ਰਹਿੰਦੀਆਂ ਹਨ।', 'ਮਦਦ ਦੇ ਵਿਸ਼ੇ', 'ਸਰੋਤ'],
}

export function helpCopy(locale: string) {
  const [question, intro, topics, resources] = copy[normalizeLocale(locale) || 'en']
  return { question, intro, topics, resources }
}
