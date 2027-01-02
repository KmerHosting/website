// What the shared hosting pages say about permanent programs and backups, next to the features.
import type { KmerLocale } from '@/lib/locales'

const programs: Record<KmerLocale, string> = {
  en: "Node.js and Python on DirectAdmin are suited to small web applications started from the control panel. A program that must run permanently (worker, queue, bot, real-time server) belongs on a VPS.",
  fr: "Node.js et Python sur DirectAdmin conviennent aux petites applications web démarrées depuis le panneau de contrôle. Un programme qui doit tourner en permanence (worker, file d’attente, bot, serveur temps réel) a sa place sur un VPS.",
  es: "Node.js y Python en DirectAdmin son adecuados para pequeñas aplicaciones web que se inician desde el panel de control. Un programa que deba ejecutarse de forma permanente (worker, cola, bot, servidor en tiempo real) corresponde a un VPS.",
  pt: "Node.js e Python no DirectAdmin são adequados para pequenas aplicações web iniciadas pelo painel de controle. Um programa que precise rodar permanentemente (worker, fila, bot, servidor em tempo real) deve ficar em um VPS.",
  de: "Node.js und Python unter DirectAdmin eignen sich für kleine Webanwendungen, die über das Control Panel gestartet werden. Ein Programm, das dauerhaft laufen muss (Worker, Warteschlange, Bot, Echtzeitserver), gehört auf einen VPS.",
  "zh-Hans": "DirectAdmin 上的 Node.js 和 Python 适合从控制面板启动的小型 Web 应用。需要常驻运行的程序（worker、队列、机器人、实时服务器）应放在 VPS 上。",
  "zh-Hant": "DirectAdmin 上的 Node.js 和 Python 適合從控制台啟動的小型 Web 應用程式。需要常駐執行的程式（worker、佇列、機器人、即時伺服器）應放在 VPS 上。",
  ar: "يناسب Node.js وPython على DirectAdmin تطبيقات الويب الصغيرة التي تُشغَّل من لوحة التحكم. أما البرنامج الذي يجب أن يعمل باستمرار (worker أو طابور أو بوت أو خادم آني) فمكانه VPS.",
  hi: "DirectAdmin पर Node.js और Python कंट्रोल पैनल से शुरू किए जाने वाले छोटे वेब एप्लिकेशन के लिए उपयुक्त हैं। जिस प्रोग्राम को लगातार चलना हो (worker, कतार, bot, रीयल-टाइम सर्वर), उसे VPS पर रखें।",
  bn: "DirectAdmin-এ Node.js ও Python কন্ট্রোল প্যানেল থেকে চালু করা ছোট ওয়েব অ্যাপ্লিকেশনের জন্য উপযোগী। যে প্রোগ্রামকে সব সময় চলতে হয় (worker, কিউ, bot, রিয়েল-টাইম সার্ভার), সেটি VPS-এ রাখা উচিত।",
  id: "Node.js dan Python di DirectAdmin cocok untuk aplikasi web kecil yang dijalankan dari panel kontrol. Program yang harus berjalan terus-menerus (worker, antrean, bot, server real-time) sebaiknya ditempatkan di VPS.",
  ja: "DirectAdmin の Node.js と Python は、コントロールパネルから起動する小規模な Web アプリケーションに向いています。常時実行が必要なプログラム（worker、キュー、ボット、リアルタイムサーバー）は VPS に置いてください。",
  ru: "Node.js и Python в DirectAdmin подходят для небольших веб-приложений, запускаемых из панели управления. Программе, которая должна работать постоянно (воркер, очередь, бот, сервер реального времени), нужен VPS.",
  it: "Node.js e Python su DirectAdmin sono adatti a piccole applicazioni web avviate dal pannello di controllo. Un programma che deve restare sempre in esecuzione (worker, coda, bot, server in tempo reale) va su un VPS.",
  ko: "DirectAdmin의 Node.js와 Python은 제어판에서 시작하는 소규모 웹 애플리케이션에 적합합니다. 계속 실행되어야 하는 프로그램(worker, 큐, 봇, 실시간 서버)은 VPS에 두어야 합니다.",
  tr: "DirectAdmin üzerindeki Node.js ve Python, kontrol panelinden başlatılan küçük web uygulamalarına uygundur. Sürekli çalışması gereken bir program (worker, kuyruk, bot, gerçek zamanlı sunucu) bir VPS’te çalıştırılmalıdır.",
  vi: "Node.js và Python trên DirectAdmin phù hợp với các ứng dụng web nhỏ được khởi chạy từ bảng điều khiển. Chương trình phải chạy liên tục (worker, hàng đợi, bot, máy chủ thời gian thực) nên đặt trên VPS.",
  ur: "DirectAdmin پر Node.js اور Python کنٹرول پینل سے چلائی جانے والی چھوٹی ویب ایپلیکیشنز کے لیے موزوں ہیں۔ جس پروگرام کو مسلسل چلنا ہو (worker، قطار، bot، ریئل ٹائم سرور) وہ VPS پر ہونا چاہیے۔",
  nl: "Node.js en Python op DirectAdmin zijn geschikt voor kleine webapplicaties die vanuit het controlepaneel worden gestart. Een programma dat permanent moet draaien (worker, wachtrij, bot, realtime server) hoort op een VPS.",
  pl: "Node.js i Python w DirectAdmin nadają się do małych aplikacji internetowych uruchamianych z panelu sterowania. Program, który musi działać stale (worker, kolejka, bot, serwer czasu rzeczywistego), powinien działać na VPS.",
  fa: "Node.js و Python در DirectAdmin برای برنامه‌های وب کوچکی مناسب‌اند که از کنترل پنل اجرا می‌شوند. برنامه‌ای که باید دائماً اجرا شود (worker، صف، ربات، سرور بی‌درنگ) جایش روی VPS است.",
  ta: "DirectAdmin இல் Node.js மற்றும் Python, கட்டுப்பாட்டுப் பலகத்திலிருந்து தொடங்கப்படும் சிறிய இணையப் பயன்பாடுகளுக்கு ஏற்றவை. தொடர்ந்து இயங்க வேண்டிய நிரல் (worker, வரிசை, bot, நிகழ்நேர சேவையகம்) VPS இல் இருக்க வேண்டும்.",
  te: "DirectAdminలో Node.js, Python కంట్రోల్ ప్యానెల్ నుంచి ప్రారంభించే చిన్న వెబ్ అప్లికేషన్‌లకు అనుకూలం. నిరంతరం నడవాల్సిన ప్రోగ్రామ్ (worker, క్యూ, bot, రియల్-టైమ్ సర్వర్) VPSలో ఉండాలి.",
  mr: "DirectAdmin वरील Node.js आणि Python कंट्रोल पॅनेलमधून सुरू केल्या जाणाऱ्या लहान वेब ॲप्लिकेशनसाठी योग्य आहेत. सतत चालू राहावा लागणारा प्रोग्राम (worker, रांग, bot, रिअल-टाइम सर्व्हर) VPS वर असावा.",
  gu: "DirectAdmin પર Node.js અને Python કંટ્રોલ પેનલમાંથી શરૂ થતી નાની વેબ એપ્લિકેશનો માટે યોગ્ય છે. સતત ચાલુ રહેવું પડે તેવો પ્રોગ્રામ (worker, કતાર, bot, રીઅલ-ટાઇમ સર્વર) VPS પર હોવો જોઈએ.",
  pa: "DirectAdmin ਉੱਤੇ Node.js ਅਤੇ Python ਕੰਟਰੋਲ ਪੈਨਲ ਤੋਂ ਚਲਾਈਆਂ ਜਾਣ ਵਾਲੀਆਂ ਛੋਟੀਆਂ ਵੈੱਬ ਐਪਲੀਕੇਸ਼ਨਾਂ ਲਈ ਢੁਕਵੇਂ ਹਨ। ਜਿਹੜਾ ਪ੍ਰੋਗਰਾਮ ਲਗਾਤਾਰ ਚੱਲਣਾ ਲਾਜ਼ਮੀ ਹੋਵੇ (worker, ਕਤਾਰ, bot, ਰੀਅਲ-ਟਾਈਮ ਸਰਵਰ), ਉਹ VPS ਉੱਤੇ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।",
}

const backups: Record<KmerLocale, string> = {
  en: "The dates of the available backup copies are listed in JetBackup.",
  fr: "Les dates des sauvegardes disponibles sont indiquées dans JetBackup.",
  es: "Las fechas de las copias de seguridad disponibles figuran en JetBackup.",
  pt: "As datas das cópias de backup disponíveis aparecem no JetBackup.",
  de: "Die Daten der verfügbaren Sicherungskopien sind in JetBackup aufgeführt.",
  "zh-Hans": "可用备份副本的日期列在 JetBackup 中。",
  "zh-Hant": "可用備份副本的日期列在 JetBackup 中。",
  ar: "تظهر تواريخ النسخ الاحتياطية المتاحة في JetBackup.",
  hi: "उपलब्ध बैकअप प्रतियों की तारीखें JetBackup में दिखाई देती हैं।",
  bn: "উপলভ্য ব্যাকআপ কপিগুলোর তারিখ JetBackup-এ দেখা যায়।",
  id: "Tanggal salinan cadangan yang tersedia tercantum di JetBackup.",
  ja: "利用できるバックアップの日付は JetBackup に表示されます。",
  ru: "Даты доступных резервных копий указаны в JetBackup.",
  it: "Le date delle copie di backup disponibili sono elencate in JetBackup.",
  ko: "사용 가능한 백업 사본의 날짜는 JetBackup에 표시됩니다.",
  tr: "Mevcut yedek kopyaların tarihleri JetBackup’ta listelenir.",
  vi: "Ngày của các bản sao lưu hiện có được liệt kê trong JetBackup.",
  ur: "دستیاب بیک اپ کاپیوں کی تاریخیں JetBackup میں درج ہوتی ہیں۔",
  nl: "De datums van de beschikbare back-ups staan in JetBackup.",
  pl: "Daty dostępnych kopii zapasowych są podane w JetBackup.",
  fa: "تاریخ نسخه‌های پشتیبان موجود در JetBackup نمایش داده می‌شود.",
  ta: "கிடைக்கும் காப்புப் பிரதிகளின் தேதிகள் JetBackup இல் பட்டியலிடப்பட்டுள்ளன.",
  te: "అందుబాటులో ఉన్న బ్యాకప్ కాపీల తేదీలు JetBackupలో కనిపిస్తాయి.",
  mr: "उपलब्ध बॅकअप प्रतींच्या तारखा JetBackup मध्ये दिसतात.",
  gu: "ઉપલબ્ધ બેકઅપ નકલોની તારીખો JetBackup માં દેખાય છે.",
  pa: "ਉਪਲਬਧ ਬੈਕਅੱਪ ਕਾਪੀਆਂ ਦੀਆਂ ਤਾਰੀਖਾਂ JetBackup ਵਿੱਚ ਦਿਖਾਈ ਦਿੰਦੀਆਂ ਹਨ।",
}

export function hostingNotes(locale: KmerLocale) {
  return { programs: programs[locale], backups: backups[locale] }
}
