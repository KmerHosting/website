import { normalizeLocale, type KmerLocale } from '@/lib/locales'
import { fixedLabels } from './fixed-labels'
import { applyOverlay, type Overlay } from './i18n-overlay'
import integrationsTranslations from './i18n/integrations.json'

export type IntegrationsCopy = {
  others: string
  title: string
  intro: string
  sectionTitle: string
  sectionIntro: string
  bestFor: string
  quickStart: string
  copyCode: string
  copied: string
  sourceCode: string
  documentation: string
  openService: string
  securityTitle: string
  securityBody: string
  mcpDescription: string
  mcpBestFor: string
  sdkDescription: string
  sdkBestFor: string
  apiDescription: string
  apiBestFor: string
  cliDescription: string
  cliBestFor: string
}

const en: IntegrationsCopy = { others: 'Others',
  title: 'Developer integrations',
  intro: 'Choose the KmerHosting interface that matches how you build: AI clients, application code, direct HTTP, or terminal automation.',
  sectionTitle: 'Four ways to integrate with KmerHosting',
  sectionIntro: 'All four interfaces use the same KmerHosting platform and documented permissions. Pick the one that best fits your workflow.',
  bestFor: 'Best for',
  quickStart: 'Quick start',
  copyCode: 'Copy',
  copied: 'Copied',
  sourceCode: 'GitHub',
  documentation: 'Documentation',
  openService: 'Open service',
  securityTitle: 'Keep credentials server-side',
  securityBody: 'API keys are secrets. Keep them in protected server or client environments, limit scopes, and never place them in browser code, public repositories, logs, or prompts.',
  mcpDescription: 'Connect compatible AI clients to KmerHosting through the Model Context Protocol.',
  mcpBestFor: 'Claude, ChatGPT, Gemini, Cursor and other compatible MCP clients.',
  sdkDescription: 'Use official client libraries in TypeScript, Python, PHP, Java and Rust.',
  sdkBestFor: 'Backend applications and services that want typed or native API access.',
  apiDescription: 'Call the KmerHosting REST API directly with scoped API keys and documented endpoints.',
  apiBestFor: 'Custom backends, integrations and systems that need direct HTTP control.',
  cliDescription: 'Operate supported KmerHosting resources from a terminal or CI pipeline.',
  cliBestFor: 'Administrators, scripts, deployment jobs and repeatable infrastructure tasks.',
}

const overrides: Partial<Record<KmerLocale, Partial<IntegrationsCopy>>> = {
  fr: { title:'Intégrations développeur', intro:'Choisissez l’interface KmerHosting adaptée à votre façon de travailler : clients IA, code applicatif, HTTP direct ou automatisation en terminal.', sectionTitle:'Quatre façons d’intégrer KmerHosting', sectionIntro:'Les quatre interfaces utilisent la même plateforme KmerHosting et les mêmes permissions documentées.', bestFor:'Idéal pour', quickStart:'Démarrage rapide', copyCode:'Copier', copied:'Copié', documentation:'Documentation', openService:'Ouvrir le service', securityTitle:'Gardez les identifiants côté serveur', securityBody:'Les clés API sont des secrets. Conservez-les dans des environnements protégés, limitez les scopes et ne les placez jamais dans du code navigateur, des dépôts publics, des logs ou des prompts.', mcpDescription:'Connectez des clients IA compatibles à KmerHosting via le Model Context Protocol.', mcpBestFor:'Claude, ChatGPT, Gemini, Cursor et les autres clients MCP compatibles.', sdkDescription:'Utilisez les bibliothèques officielles en TypeScript, Python, PHP, Java et Rust.', sdkBestFor:'Applications backend et services qui veulent un accès API natif ou typé.', apiDescription:'Appelez directement l’API REST KmerHosting avec des clés API à scopes et des endpoints documentés.', apiBestFor:'Backends personnalisés et intégrations qui ont besoin d’un contrôle HTTP direct.', cliDescription:'Pilotez les ressources KmerHosting prises en charge depuis un terminal ou une CI.', cliBestFor:'Administrateurs, scripts, jobs de déploiement et tâches d’infrastructure répétables.' },
  es: { title:'Integraciones para desarrolladores', intro:'Elige la interfaz KmerHosting que se adapte a tu flujo: clientes de IA, código de aplicación, HTTP directo o automatización por terminal.', sectionTitle:'Cuatro formas de integrar KmerHosting', bestFor:'Ideal para', quickStart:'Inicio rápido', copyCode:'Copiar', copied:'Copiado', documentation:'Documentación', openService:'Abrir servicio', securityTitle:'Mantén las credenciales en el servidor' },
  pt: { title:'Integrações para programadores', intro:'Escolha a interface KmerHosting adequada: clientes de IA, código de aplicação, HTTP direto ou automação no terminal.', sectionTitle:'Quatro formas de integrar a KmerHosting', bestFor:'Ideal para', quickStart:'Início rápido', copyCode:'Copiar', copied:'Copiado', documentation:'Documentação', openService:'Abrir serviço', securityTitle:'Mantenha as credenciais no servidor' },
  de: { title:'Entwicklerintegrationen', intro:'Wählen Sie die passende KmerHosting-Schnittstelle: KI-Clients, Anwendungscode, direktes HTTP oder Terminal-Automatisierung.', sectionTitle:'Vier Wege zur KmerHosting-Integration', bestFor:'Geeignet für', quickStart:'Schnellstart', copyCode:'Kopieren', copied:'Kopiert', documentation:'Dokumentation', openService:'Dienst öffnen', securityTitle:'Zugangsdaten serverseitig halten' },
  'zh-Hans': { title:'开发者集成', intro:'根据工作方式选择 KmerHosting 接口：AI 客户端、应用代码、直接 HTTP 或终端自动化。', sectionTitle:'四种集成 KmerHosting 的方式', bestFor:'适合', quickStart:'快速开始', copyCode:'复制', copied:'已复制', documentation:'文档', openService:'打开服务', securityTitle:'凭据应保留在服务器端' }, 'zh-Hant': { title:'開發者整合', intro:'根據工作方式選擇 KmerHosting 介面：AI 用戶端、應用程式碼、直接 HTTP 或終端機自動化。', sectionTitle:'四種整合 KmerHosting 的方式', bestFor:'適合', quickStart:'快速開始', copyCode:'複製', copied:'已複製', documentation:'文件', openService:'開啟服務', securityTitle:'憑證應保留在伺服器端' },
  ar: { title:'تكاملات المطورين', intro:'اختر واجهة KmerHosting المناسبة: عملاء الذكاء الاصطناعي أو كود التطبيقات أو HTTP المباشر أو أتمتة الطرفية.', sectionTitle:'أربع طرق للتكامل مع KmerHosting', bestFor:'مناسب لـ', quickStart:'بدء سريع', copyCode:'نسخ', copied:'تم النسخ', documentation:'الوثائق', openService:'فتح الخدمة', securityTitle:'احتفظ ببيانات الاعتماد على الخادم' },
  hi: { title:'डेवलपर इंटीग्रेशन', intro:'अपना KmerHosting इंटरफ़ेस चुनें: AI क्लाइंट, एप्लिकेशन कोड, डायरेक्ट HTTP या टर्मिनल ऑटोमेशन।', sectionTitle:'KmerHosting से जुड़ने के चार तरीके', bestFor:'इसके लिए', quickStart:'त्वरित शुरुआत', copyCode:'कॉपी करें', copied:'कॉपी किया गया', documentation:'दस्तावेज़', openService:'सेवा खोलें', securityTitle:'क्रेडेंशियल सर्वर पर रखें' }, pa: { title:'ਡਿਵੈਲਪਰ ਇੰਟੀਗ੍ਰੇਸ਼ਨ', intro:'ਆਪਣਾ KmerHosting ਇੰਟਰਫੇਸ ਚੁਣੋ: AI ਕਲਾਇੰਟ, ਐਪਲੀਕੇਸ਼ਨ ਕੋਡ, ਡਾਇਰੈਕਟ HTTP ਜਾਂ ਟਰਮੀਨਲ ਆਟੋਮੇਸ਼ਨ.', sectionTitle:'KmerHosting ਨਾਲ ਜੁੜਨ ਦੇ ਚਾਰ ਤਰੀਕੇ', bestFor:'ਇਸ ਲਈ', quickStart:'ਤੁਰੰਤ ਸ਼ੁਰੂਆਤ', copyCode:'ਕਾਪੀ ਕਰੋ', copied:'ਕਾਪੀ ਹੋ ਗਿਆ', documentation:'ਦਸਤਾਵੇਜ਼', openService:'ਸੇਵਾ ਖੋਲ੍ਹੋ', securityTitle:'ਕ੍ਰੈਡੈਂਸ਼ਲ ਸਰਵਰ ਉੱਤੇ ਰੱਖੋ' }, gu: { title:'ડેવલપર ઇન્ટિગ્રેશન', intro:'તમારું KmerHosting ઇન્ટરફેસ પસંદ કરો: AI ક્લાયન્ટ, એપ્લિકેશન કોડ, ડાયરેક્ટ HTTP અથવા ટર્મિનલ ઓટોમેશન.', sectionTitle:'KmerHosting સાથે જોડાવાની ચાર રીતો', bestFor:'આના માટે', quickStart:'ઝડપી શરૂઆત', copyCode:'કૉપિ કરો', copied:'કૉપિ થયું', documentation:'દસ્તાવેજીકરણ', openService:'સેવા ખોલો', securityTitle:'ક્રેડેન્શિયલ સર્વર પર રાખો' }, mr: { title:'डेव्हलपर इंटिग्रेशन', intro:'तुमचा KmerHosting इंटरफेस निवडा: AI क्लायंट, अॅप्लिकेशन कोड, डायरेक्ट HTTP किंवा टर्मिनल ऑटोमेशन.', sectionTitle:'KmerHosting शी जोडण्याचे चार मार्ग', bestFor:'यासाठी', quickStart:'झटपट सुरुवात', copyCode:'कॉपी करा', copied:'कॉपी केले', documentation:'दस्तऐवज', openService:'सेवा उघडा', securityTitle:'क्रेडेन्शियल सर्व्हरवर ठेवा' }, te: { title:'డెవలపర్ ఇంటిగ్రేషన్‌లు', intro:'మీ KmerHosting ఇంటర్‌ఫేస్‌ను ఎంచుకోండి: AI క్లయింట్, అప్లికేషన్ కోడ్, డైరెక్ట్ HTTP లేదా టెర్మినల్ ఆటోమేషన్.', sectionTitle:'KmerHostingతో కనెక్ట్ అవ్వడానికి నాలుగు మార్గాలు', bestFor:'దీని కోసం', quickStart:'త్వరిత ప్రారంభం', copyCode:'కాపీ చేయండి', copied:'కాపీ అయింది', documentation:'డాక్యుమెంటేషన్', openService:'సేవను తెరవండి', securityTitle:'క్రెడెన్షియల్‌లను సర్వర్‌లో ఉంచండి' }, ta: { title:'டெவலப்பர் ஒருங்கிணைப்புகள்', intro:'உங்கள் KmerHosting இடைமுகத்தைத் தேர்ந்தெடுங்கள்: AI கிளையன்ட், பயன்பாட்டுக் குறியீடு, நேரடி HTTP அல்லது டெர்மினல் தானியக்கம்.', sectionTitle:'KmerHosting-உடன் இணைவதற்கான நான்கு வழிகள்', bestFor:'இதற்காக', quickStart:'விரைவுத் தொடக்கம்', copyCode:'நகலெடு', copied:'நகலெடுக்கப்பட்டது', documentation:'ஆவணங்கள்', openService:'சேவையைத் திற', securityTitle:'சான்றுகளைச் சேவையகத்தில் வையுங்கள்' },
  bn: { title:'ডেভেলপার ইন্টিগ্রেশন', intro:'আপনার কাজ অনুযায়ী KmerHosting ইন্টারফেস বেছে নিন: AI ক্লায়েন্ট, অ্যাপ কোড, সরাসরি HTTP বা টার্মিনাল অটোমেশন।', sectionTitle:'KmerHosting ইন্টিগ্রেশনের চারটি উপায়', bestFor:'যার জন্য', quickStart:'দ্রুত শুরু', copyCode:'কপি করুন', copied:'কপি হয়েছে', documentation:'ডকুমেন্টেশন', openService:'সার্ভিস খুলুন', securityTitle:'ক্রেডেনশিয়াল সার্ভারেই রাখুন' },
  id: { title:'Integrasi developer', intro:'Pilih antarmuka KmerHosting yang sesuai: klien AI, kode aplikasi, HTTP langsung, atau otomatisasi terminal.', sectionTitle:'Empat cara mengintegrasikan KmerHosting', bestFor:'Cocok untuk', quickStart:'Mulai cepat', copyCode:'Salin', copied:'Tersalin', documentation:'Dokumentasi', openService:'Buka layanan', securityTitle:'Simpan kredensial di sisi server' },
  ja: { title:'開発者向け連携', intro:'AI クライアント、アプリコード、直接 HTTP、ターミナル自動化から適切な KmerHosting インターフェースを選択できます。', sectionTitle:'KmerHosting と連携する4つの方法', bestFor:'用途', quickStart:'クイックスタート', copyCode:'コピー', copied:'コピー済み', documentation:'ドキュメント', openService:'サービスを開く', securityTitle:'認証情報はサーバー側で管理' },
  ru: { title:'Интеграции для разработчиков', intro:'Выберите интерфейс KmerHosting: AI-клиенты, код приложения, прямой HTTP или автоматизация в терминале.', sectionTitle:'Четыре способа интеграции с KmerHosting', bestFor:'Подходит для', quickStart:'Быстрый старт', copyCode:'Копировать', copied:'Скопировано', documentation:'Документация', openService:'Открыть сервис', securityTitle:'Храните учетные данные на сервере' },
  it: { title:'Integrazioni per sviluppatori', intro:'Scegli l’interfaccia KmerHosting adatta: client AI, codice applicativo, HTTP diretto o automazione da terminale.', sectionTitle:'Quattro modi per integrare KmerHosting', bestFor:'Ideale per', quickStart:'Avvio rapido', copyCode:'Copia', copied:'Copiato', documentation:'Documentazione', openService:'Apri servizio', securityTitle:'Mantieni le credenziali lato server' },
  ko: { title:'개발자 통합', intro:'AI 클라이언트, 애플리케이션 코드, 직접 HTTP, 터미널 자동화 중 작업 방식에 맞는 KmerHosting 인터페이스를 선택하세요.', sectionTitle:'KmerHosting을 통합하는 네 가지 방법', bestFor:'적합한 용도', quickStart:'빠른 시작', copyCode:'복사', copied:'복사됨', documentation:'문서', openService:'서비스 열기', securityTitle:'자격 증명은 서버 측에 보관하세요' },
  tr: { title:'Geliştirici entegrasyonları', intro:'Çalışma şeklinize uygun KmerHosting arayüzünü seçin: AI istemcileri, uygulama kodu, doğrudan HTTP veya terminal otomasyonu.', sectionTitle:'KmerHosting ile entegre olmanın dört yolu', bestFor:'En uygun', quickStart:'Hızlı başlangıç', copyCode:'Kopyala', copied:'Kopyalandı', documentation:'Dokümantasyon', openService:'Hizmeti aç', securityTitle:'Kimlik bilgilerini sunucu tarafında tutun' },
  vi: { title:'Tích hợp cho nhà phát triển', intro:'Chọn giao diện KmerHosting phù hợp: ứng dụng AI, mã backend, HTTP trực tiếp hoặc tự động hóa terminal.', sectionTitle:'Bốn cách tích hợp KmerHosting', bestFor:'Phù hợp cho', quickStart:'Bắt đầu nhanh', copyCode:'Sao chép', copied:'Đã sao chép', documentation:'Tài liệu', openService:'Mở dịch vụ', securityTitle:'Giữ thông tin xác thực ở phía máy chủ' },
  ur: { title:'ڈیولپر انٹیگریشنز', intro:'اپنے کام کے مطابق KmerHosting انٹرفیس منتخب کریں: AI کلائنٹس، ایپ کوڈ، براہ راست HTTP یا ٹرمینل آٹومیشن۔', sectionTitle:'KmerHosting کے ساتھ انٹیگریٹ کرنے کے چار طریقے', bestFor:'بہترین استعمال', quickStart:'فوری آغاز', copyCode:'کاپی کریں', copied:'کاپی ہو گیا', documentation:'دستاویزات', openService:'سروس کھولیں', securityTitle:'اسناد کو سرور پر محفوظ رکھیں' },
  nl: { title:'Developerintegraties', intro:'Kies de KmerHosting-interface die bij je workflow past: AI-clients, applicatiecode, directe HTTP of terminalautomatisering.', sectionTitle:'Vier manieren om KmerHosting te integreren', bestFor:'Geschikt voor', quickStart:'Snel starten', copyCode:'Kopiëren', copied:'Gekopieerd', documentation:'Documentatie', openService:'Service openen', securityTitle:'Bewaar inloggegevens aan serverzijde' },
  pl: { title:'Integracje dla deweloperów', intro:'Wybierz interfejs KmerHosting odpowiedni do pracy: klienci AI, kod aplikacji, bezpośredni HTTP lub automatyzacja terminala.', sectionTitle:'Cztery sposoby integracji z KmerHosting', bestFor:'Najlepsze dla', quickStart:'Szybki start', copyCode:'Kopiuj', copied:'Skopiowano', documentation:'Dokumentacja', openService:'Otwórz usługę', securityTitle:'Przechowuj dane uwierzytelniające po stronie serwera' },
  fa: { title:'یکپارچه‌سازی توسعه‌دهندگان', intro:'رابط KmerHosting مناسب را انتخاب کنید: کلاینت‌های هوش مصنوعی، کد برنامه، HTTP مستقیم یا خودکارسازی ترمینال.', sectionTitle:'چهار روش برای یکپارچه‌سازی با KmerHosting', bestFor:'مناسب برای', quickStart:'شروع سریع', copyCode:'کپی', copied:'کپی شد', documentation:'مستندات', openService:'باز کردن سرویس', securityTitle:'اعتبارنامه‌ها را در سمت سرور نگه دارید' },
}

export function integrationsCopy(locale: unknown): IntegrationsCopy {
  const normalized = normalizeLocale(locale) || 'en'
  return applyOverlay({ ...en, ...(overrides[normalized] ?? {}), others: fixedLabels(normalized).others }, (integrationsTranslations as Record<string, Overlay>)[normalized])
}
