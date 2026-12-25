import type { KmerLocale } from '@/lib/locales'

export type HomeExtraCopy = {
  needHelp: string
  commonQuestions: string
  faqIntro: string
  faq: Array<{ question: string; answer: string }>
  readyTitle: string
  readyText: string
  chooseService: string
  register: string
}

const copies: Record<KmerLocale, HomeExtraCopy> = {
  en: {
    needHelp: 'Need help?', commonQuestions: 'Common questions.', faqIntro: 'Need help choosing a service? We can help with selection, migration and setup.',
    faq: [
      { question: 'What can I do with KmerHosting?', answer: 'Host websites and applications on Shared Hosting (DirectAdmin or cPanel), run your own Linux server on an LXC VPS, register domains, create professional email addresses and start a hosting business with Reseller Hosting. Everything is ordered and managed from one KmerHosting account.' },
      { question: 'Which service should I choose?', answer: 'Shared Hosting suits most websites: pick WordPress, PHP, Node.js, Python or Laravel hosting to match your stack. Choose an LXC VPS when you need root access and full control, Email Hosting for mailboxes on your own domain, and Reseller Hosting to host your own clients.' },
      { question: 'How do I pay for my services?', answer: 'Prices are in USD and plans start at $1/month. You pay from your account credit, added by card (Visa, Mastercard), PayPal or Mobile Money. Orders and renewals are paid from that credit, and every payment comes with an invoice and a receipt in your dashboard.' },
      { question: 'Do I get a free domain or a discount for longer billing?', answer: 'Yearly paid Shared Hosting plans include one free first-year domain, which you can claim when you order or later from the dashboard. There is no discount for longer billing on Shared Hosting: the monthly price is the same for 1, 3, 6 or 12 months. Reseller Hosting offers 5% (3 months), 10% (6 months) and 15% (12 months) off.' },
      { question: 'Can I get a refund?', answer: 'New Shared Hosting subscriptions come with a 30-day money-back guarantee, under the conditions of the Refund Policy. The first paid VPS Hosting (LXC) of an account can also be refunded, as account credit, if you ask within 72 hours of the payment. If a service payment fails, the amount goes straight back to your account credit.' },
      { question: 'Where do I manage my services and renewals?', answer: 'In the KmerHosting Dashboard: orders, account credit, invoices, renewals, automatic renewal and API keys are all in one place. From there you open cPanel or DirectAdmin, your LXC VPS, your mailboxes and your domain settings.' },
    ],
    readyTitle: 'Ready to get started?', readyText: 'Choose a service, or create your account now and order whenever you are ready.', chooseService: 'Choose a service', register: 'Register',
  },
  fr: {
    needHelp: 'Besoin d’aide ?', commonQuestions: 'Questions fréquentes.', faqIntro: 'Besoin d’aide pour choisir un service ? Nous pouvons vous accompagner dans le choix, la migration et la configuration.',
    faq: [
      { question: 'Que puis-je faire avec KmerHosting ?', answer: 'Héberger des sites et des applications sur l’hébergement mutualisé (DirectAdmin ou cPanel), disposer de votre propre serveur Linux avec un VPS LXC, enregistrer des domaines, créer des adresses e-mail professionnelles et lancer votre activité d’hébergeur avec l’hébergement revendeur. Tout se commande et se gère depuis un seul compte KmerHosting.' },
      { question: 'Quel service dois-je choisir ?', answer: 'L’hébergement mutualisé convient à la plupart des sites : choisissez l’offre WordPress, PHP, Node.js, Python ou Laravel selon votre technologie. Prenez un VPS LXC si vous avez besoin d’un accès root et d’un contrôle total, l’hébergement e-mail pour des boîtes mail sur votre domaine, et l’hébergement revendeur pour héberger vos propres clients.' },
      { question: 'Comment payer mes services ?', answer: 'Les prix sont en USD et les offres commencent à 1 $/mois. Vous payez avec le crédit de votre compte, ajouté par carte (Visa, Mastercard), PayPal ou Mobile Money. Les commandes et renouvellements sont réglés avec ce crédit, et chaque paiement a sa facture et son reçu dans votre tableau de bord.' },
      { question: 'Y a-t-il un domaine offert ou une remise pour une période plus longue ?', answer: 'Les offres annuelles payantes d’hébergement mutualisé incluent un domaine offert la première année, à réclamer à la commande ou plus tard depuis le tableau de bord. Il n’y a pas de réduction pour une période plus longue sur l’hébergement mutualisé : le prix mensuel est le même pour 1, 3, 6 ou 12 mois. L’hébergement revendeur propose 5 % (3 mois), 10 % (6 mois) et 15 % (12 mois) de réduction.' },
      { question: 'Puis-je être remboursé ?', answer: 'Les nouveaux abonnements d’hébergement mutualisé bénéficient d’une garantie satisfait ou remboursé de 30 jours, selon les conditions de la politique de remboursement. Le premier VPS Hosting (LXC) payant d’un compte peut aussi être remboursé, en crédit sur le compte, si vous le demandez dans les 72 heures après le paiement. Si le paiement d’un service échoue, le montant revient directement sur votre crédit.' },
      { question: 'Où gérer mes services et mes renouvellements ?', answer: 'Dans le tableau de bord KmerHosting : commandes, crédit, factures, renouvellements, renouvellement automatique et clés API sont réunis au même endroit. De là, vous ouvrez cPanel ou DirectAdmin, votre VPS LXC, vos boîtes mail et les réglages de vos domaines.' },
    ],
    readyTitle: 'Prêt à commencer ?', readyText: 'Choisissez un service, ou créez votre compte dès maintenant et commandez quand vous êtes prêt.', chooseService: 'Choisir un service', register: 'Créer un compte',
  },
  es: {
    needHelp: '¿Necesitas ayuda?', commonQuestions: 'Preguntas frecuentes.', faqIntro: '¿Necesitas ayuda para elegir un servicio? Podemos ayudarte con la selección, migración y configuración.',
    faq: [
      { question: '¿Qué puedo hacer con KmerHosting?', answer: 'Alojar sitios web y aplicaciones en Hosting compartido (DirectAdmin o cPanel), tener tu propio servidor Linux con un VPS LXC, registrar dominios, crear correos profesionales e iniciar un negocio de hosting con Hosting de revendedor. Todo se contrata y se gestiona desde una sola cuenta de KmerHosting.' },
      { question: '¿Qué servicio debo elegir?', answer: 'El Hosting compartido sirve para la mayoría de los sitios: elige el plan WordPress, PHP, Node.js, Python o Laravel según tu tecnología. Elige un VPS LXC si necesitas acceso root y control total, Email Hosting para buzones con tu propio dominio y Hosting de revendedor para alojar a tus clientes.' },
      { question: '¿Cómo pago mis servicios?', answer: 'Los precios están en USD y los planes empiezan en 1 $/mes. Pagas con el crédito de tu cuenta, añadido con tarjeta (Visa, Mastercard), PayPal o Mobile Money. Los pedidos y las renovaciones se pagan con ese crédito, y cada pago tiene su factura y su recibo en tu panel.' },
      { question: '¿Hay un dominio gratis o descuento por pagar más tiempo?', answer: 'Los planes anuales de pago de Hosting compartido incluyen un dominio gratis el primer año, que puedes reclamar al contratar o más tarde desde el panel. No hay descuento por pagar más tiempo en Hosting compartido: el precio mensual es el mismo para 1, 3, 6 o 12 meses. El Hosting para revendedores ofrece un 5 % (3 meses), un 10 % (6 meses) y un 15 % (12 meses) de descuento.' },
      { question: '¿Puedo obtener un reembolso?', answer: 'Las nuevas suscripciones de Hosting compartido tienen una garantía de devolución de 30 días, según las condiciones de la Política de reembolso. El primer VPS Hosting (LXC) de pago de una cuenta también se puede reembolsar, como crédito en la cuenta, si lo pides en las 72 horas siguientes al pago. Si falla el pago de un servicio, el importe vuelve directamente a tu crédito.' },
      { question: '¿Dónde gestiono mis servicios y renovaciones?', answer: 'En el panel de KmerHosting: pedidos, crédito, facturas, renovaciones, renovación automática y claves API están en un solo lugar. Desde ahí abres cPanel o DirectAdmin, tu VPS LXC, tus buzones y la configuración de tus dominios.' },
    ],
    readyTitle: '¿Listo para empezar?', readyText: 'Elige un servicio o crea tu cuenta ahora y haz tu pedido cuando quieras.', chooseService: 'Elegir un servicio', register: 'Registrarse',
  },
  pt: {
    needHelp: 'Precisa de ajuda?', commonQuestions: 'Perguntas frequentes.', faqIntro: 'Precisa de ajuda para escolher um serviço? Podemos ajudar na seleção, migração e configuração.',
    faq: [
      { question: 'O que posso fazer com a KmerHosting?', answer: 'Alojar sites e aplicações em Alojamento partilhado (DirectAdmin ou cPanel), ter o seu próprio servidor Linux com uma VPS LXC, registar domínios, criar e-mails profissionais e iniciar um negócio de alojamento com Alojamento de revenda. Tudo é encomendado e gerido a partir de uma única conta KmerHosting.' },
      { question: 'Que serviço devo escolher?', answer: 'O Alojamento partilhado serve a maioria dos sites: escolha o plano WordPress, PHP, Node.js, Python ou Laravel conforme a sua tecnologia. Escolha uma VPS LXC se precisar de acesso root e controlo total, Email Hosting para caixas de correio no seu domínio e Alojamento de revenda para alojar os seus clientes.' },
      { question: 'Como pago os meus serviços?', answer: 'Os preços são em USD e os planos começam em 1 $/mês. Paga com o crédito da sua conta, adicionado por cartão (Visa, Mastercard), PayPal ou Mobile Money. As encomendas e renovações são pagas com esse crédito, e cada pagamento tem fatura e recibo no seu painel.' },
      { question: 'Há domínio grátis ou desconto para períodos mais longos?', answer: 'Os planos anuais pagos de Alojamento partilhado incluem um domínio grátis no primeiro ano, que pode pedir na encomenda ou mais tarde no painel. No Alojamento partilhado não há desconto por períodos mais longos: o preço mensal é o mesmo para 1, 3, 6 ou 12 meses. O Alojamento para revendedores oferece 5 % (3 meses), 10 % (6 meses) e 15 % (12 meses) de desconto.' },
      { question: 'Posso pedir reembolso?', answer: 'As novas subscrições de Alojamento partilhado têm garantia de reembolso de 30 dias, nas condições da Política de reembolso. O primeiro VPS Hosting (LXC) pago de uma conta também pode ser reembolsado, em crédito na conta, se o pedir nas 72 horas após o pagamento. Se o pagamento de um serviço falhar, o valor volta diretamente ao seu crédito.' },
      { question: 'Onde giro os meus serviços e renovações?', answer: 'No painel KmerHosting: encomendas, crédito, faturas, renovações, renovação automática e chaves API estão num só lugar. A partir daí abre o cPanel ou DirectAdmin, a sua VPS LXC, as suas caixas de correio e as definições dos domínios.' },
    ],
    readyTitle: 'Pronto para começar?', readyText: 'Escolha um serviço ou crie já a sua conta e encomende quando estiver pronto.', chooseService: 'Escolher um serviço', register: 'Criar conta',
  },
  de: {
    needHelp: 'Brauchen Sie Hilfe?', commonQuestions: 'Häufige Fragen.', faqIntro: 'Brauchen Sie Hilfe bei der Auswahl? Wir unterstützen bei Auswahl, Migration und Einrichtung.',
    faq: [
      { question: 'Was kann ich mit KmerHosting machen?', answer: 'Websites und Anwendungen auf Shared Hosting (DirectAdmin oder cPanel) betreiben, mit einem LXC VPS einen eigenen Linux-Server nutzen, Domains registrieren, professionelle E-Mail-Adressen anlegen und mit Reseller Hosting ein eigenes Hosting-Geschäft starten. Alles wird über ein einziges KmerHosting-Konto bestellt und verwaltet.' },
      { question: 'Welchen Dienst soll ich wählen?', answer: 'Shared Hosting passt für die meisten Websites: Wählen Sie WordPress-, PHP-, Node.js-, Python- oder Laravel-Hosting passend zu Ihrer Technik. Nehmen Sie einen LXC VPS für Root-Zugriff und volle Kontrolle, Email Hosting für Postfächer auf Ihrer Domain und Reseller Hosting, um eigene Kunden zu hosten.' },
      { question: 'Wie bezahle ich meine Dienste?', answer: 'Die Preise sind in USD und Tarife beginnen bei 1 $/Monat. Sie zahlen mit Ihrem Kontoguthaben, das Sie per Karte (Visa, Mastercard), PayPal oder Mobile Money aufladen. Bestellungen und Verlängerungen werden aus diesem Guthaben bezahlt, und jede Zahlung hat eine Rechnung und einen Beleg im Dashboard.' },
      { question: 'Gibt es eine kostenlose Domain oder Rabatt für längere Laufzeiten?', answer: 'Bezahlte Jahrestarife bei Shared Hosting enthalten eine kostenlose Domain für das erste Jahr, die Sie bei der Bestellung oder später im Dashboard einlösen. Auf Shared Hosting gibt es keinen Rabatt für längere Laufzeiten: Der Monatspreis ist bei 1, 3, 6 oder 12 Monaten gleich. Reseller Hosting bietet 5 % (3 Monate), 10 % (6 Monate) und 15 % (12 Monate) Rabatt.' },
      { question: 'Kann ich eine Rückerstattung erhalten?', answer: 'Neue Shared-Hosting-Abonnements haben eine 30-Tage-Geld-zurück-Garantie zu den Bedingungen der Rückerstattungsrichtlinie. Der erste kostenpflichtige VPS Hosting (LXC) eines Kontos kann ebenfalls als Kontoguthaben erstattet werden, wenn Sie dies innerhalb von 72 Stunden nach der Zahlung anfordern. Schlägt eine Dienstzahlung fehl, geht der Betrag direkt auf Ihr Guthaben zurück.' },
      { question: 'Wo verwalte ich meine Dienste und Verlängerungen?', answer: 'Im KmerHosting-Dashboard: Bestellungen, Guthaben, Rechnungen, Verlängerungen, automatische Verlängerung und API-Schlüssel an einem Ort. Von dort öffnen Sie cPanel oder DirectAdmin, Ihren LXC VPS, Ihre Postfächer und Ihre Domain-Einstellungen.' },
    ],
    readyTitle: 'Bereit loszulegen?', readyText: 'Wählen Sie einen Dienst oder erstellen Sie jetzt Ihr Konto und bestellen Sie, wenn Sie bereit sind.', chooseService: 'Dienst auswählen', register: 'Registrieren',
  },
  'zh-Hans': {
    needHelp: '需要帮助？', commonQuestions: '常见问题。', faqIntro: '不知道该选哪项服务？我们可以协助选择、迁移和配置。',
    faq: [
      { question: '我可以用 KmerHosting 做什么？', answer: '在共享主机（DirectAdmin 或 cPanel）上托管网站和应用，用 LXC VPS 运行自己的 Linux 服务器，注册域名，创建专业邮箱，并通过分销主机开展自己的主机业务。所有服务都在一个 KmerHosting 账户中订购和管理。' },
      { question: '我应该选择哪种服务？', answer: '大多数网站适合共享主机：根据技术栈选择 WordPress、PHP、Node.js、Python 或 Laravel 主机。需要 root 权限和完全控制时选择 LXC VPS，需要自有域名邮箱时选择邮件托管，想为自己的客户提供主机时选择分销主机。' },
      { question: '如何支付服务费用？', answer: '价格以美元计，套餐每月 $1 起。您使用账户余额付款，可通过银行卡（Visa、Mastercard）、PayPal 或 Mobile Money 充值。订单和续费从余额中支付，每笔付款都会在控制面板中生成发票和收据。' },
      { question: '是否有免费域名或长期付费折扣？', answer: '共享主机的付费年付方案包含一个首年免费域名，可在下单时或之后在控制面板中领取。共享主机没有长期付费折扣：按 1、3、6 或 12 个月付款，每月价格都相同。分销主机则提供折扣：3 个月 5%，6 个月 10%，12 个月 15%。' },
      { question: '可以退款吗？', answer: '新的共享主机订阅享有 30 天退款保证，具体条件见退款政策。账户的首个付费 VPS Hosting (LXC) 也可以退款：在付款后 72 小时内提出申请，款项退回账户余额。如果某项服务付款失败，金额会直接退回您的账户余额。' },
      { question: '在哪里管理我的服务和续费？', answer: '在 KmerHosting 控制面板中：订单、账户余额、发票、续费、自动续费和 API 密钥都集中在一处。您可以从这里打开 cPanel 或 DirectAdmin、VPS Hosting (LXC)、邮箱以及域名设置。' },
    ],
    readyTitle: '准备开始了吗？', readyText: '选择一项服务，或立即创建账户，准备好后随时下单。', chooseService: '选择服务', register: '注册',
  }, 'zh-Hant': {
    needHelp: '需要幫助？', commonQuestions: '常見問題。', faqIntro: '不知道該選哪項服務？我們可以協助選擇、遷移和設定。',
    faq: [
      { question: '我可以用 KmerHosting 做什麼？', answer: '在共享主機（DirectAdmin 或 cPanel）上託管網站和應用程式，用 LXC VPS 執行自己的 Linux 伺服器，註冊網域，建立專業電子信箱，並透過經銷主機開展自己的主機業務。所有服務都在一個 KmerHosting 帳戶中訂購和管理。' },
      { question: '我應該選擇哪種服務？', answer: '大多數網站適合共享主機：根據技術架構選擇 WordPress、PHP、Node.js、Python 或 Laravel 主機。需要 root 權限和完全控制時選擇 LXC VPS，需要自有網域電子信箱時選擇郵件託管，想為自己的客戶提供主機時選擇經銷主機。' },
      { question: '如何支付服務費用？', answer: '價格以美元計，方案每月 $1 起。您使用帳戶餘額付款，可透過信用卡或簽帳卡（Visa、Mastercard）、PayPal 或 Mobile Money 儲值。訂單和續費從餘額中支付，每筆付款都會在控制面板中生成發票和收據。' },
      { question: '是否有免費網域或長期付費折扣？', answer: '共享主機的付費年付方案包含一個首年免費網域，可在下單時或之後在控制面板中領取。共享主機沒有長期付費折扣：按 1、3、6 或 12 個月付款，每月價格都相同。經銷主機則提供折扣：3 個月 5%，6 個月 10%，12 個月 15%。' },
      { question: '可以退款嗎？', answer: '新的共享主機訂閱享有 30 天退款保證，具體條件見退款政策。帳戶的首個付費 VPS Hosting (LXC) 也可以退款：在付款後 72 小時內提出申請，款項退回帳戶餘額。如果某項服務付款失敗，金額會直接退回您的帳戶餘額。' },
      { question: '在哪裡管理我的服務和續費？', answer: '在 KmerHosting 控制面板中：訂單、帳戶餘額、發票、續費、自動續費和 API 金鑰都集中在一處。您可以從這裡開啟 cPanel 或 DirectAdmin、VPS Hosting (LXC)、電子信箱以及網域設定。' },
    ],
    readyTitle: '準備開始了嗎？', readyText: '選擇一項服務，或立即建立帳戶，準備好後隨時下單。', chooseService: '選擇服務', register: '註冊',
  },
  ar: {
    needHelp: 'هل تحتاج إلى مساعدة؟', commonQuestions: 'أسئلة شائعة.', faqIntro: 'هل تحتاج إلى مساعدة في اختيار خدمة؟ يمكننا مساعدتك في الاختيار والترحيل والإعداد.',
    faq: [
      { question: 'ماذا يمكنني أن أفعل مع KmerHosting؟', answer: 'استضافة المواقع والتطبيقات على الاستضافة المشتركة (DirectAdmin أو cPanel)، وتشغيل خادم Linux خاص بك عبر LXC VPS، وتسجيل النطاقات، وإنشاء بريد إلكتروني احترافي، وبدء نشاط استضافة خاص بك عبر استضافة الموزعين. يتم طلب كل شيء وإدارته من حساب KmerHosting واحد.' },
      { question: 'أي خدمة يجب أن أختار؟', answer: 'تناسب الاستضافة المشتركة معظم المواقع: اختر استضافة WordPress أو PHP أو Node.js أو Python أو Laravel حسب تقنيتك. اختر LXC VPS عندما تحتاج إلى صلاحيات root وتحكم كامل، واستضافة البريد لصناديق بريد على نطاقك، واستضافة الموزعين لاستضافة عملائك.' },
      { question: 'كيف أدفع مقابل خدماتي؟', answer: 'الأسعار بالدولار الأمريكي وتبدأ الباقات من 1$ شهريًا. تدفع من رصيد حسابك الذي تضيفه بالبطاقة (Visa أو Mastercard) أو PayPal أو Mobile Money. تُدفع الطلبات والتجديدات من هذا الرصيد، ولكل دفعة فاتورة وإيصال في لوحة التحكم.' },
      { question: 'هل يوجد نطاق مجاني أو خصم على الفترات الأطول؟', answer: 'تتضمن الخطط السنوية المدفوعة للاستضافة المشتركة نطاقًا مجانيًا للسنة الأولى يمكنك طلبه عند الشراء أو لاحقًا من لوحة التحكم. لا يوجد خصم على الفترات الأطول في الاستضافة المشتركة: السعر الشهري نفسه لمدة 1 أو 3 أو 6 أو 12 شهرًا. أما استضافة الموزّعين فتقدّم خصم 5% (3 أشهر) و10% (6 أشهر) و15% (12 شهرًا).' },
      { question: 'هل يمكنني استرداد أموالي؟', answer: 'تتمتع الاشتراكات الجديدة في الاستضافة المشتركة بضمان استرداد الأموال لمدة 30 يومًا وفق شروط سياسة الاسترداد. ويمكن أيضًا استرداد مبلغ أول VPS Hosting (LXC) مدفوع في الحساب، كرصيد في الحساب، إذا طلبت ذلك خلال 72 ساعة من الدفع. إذا فشل دفع خدمة ما، يعود المبلغ مباشرة إلى رصيد حسابك.' },
      { question: 'أين أدير خدماتي وتجديداتها؟', answer: 'في لوحة تحكم KmerHosting: الطلبات والرصيد والفواتير والتجديدات والتجديد التلقائي ومفاتيح API في مكان واحد. ومن هناك تفتح cPanel أو DirectAdmin وخادم LXC VPS وصناديق البريد وإعدادات النطاقات.' },
    ],
    readyTitle: 'هل أنت مستعد للبدء؟', readyText: 'اختر خدمة، أو أنشئ حسابك الآن واطلب متى كنت مستعدًا.', chooseService: 'اختر خدمة', register: 'إنشاء حساب',
  },
  hi: {
    needHelp: 'मदद चाहिए?', commonQuestions: 'सामान्य प्रश्न।', faqIntro: 'सेवा चुनने में मदद चाहिए? हम चयन, माइग्रेशन और सेटअप में सहायता कर सकते हैं।',
    faq: [
      { question: 'मैं KmerHosting के साथ क्या कर सकता हूँ?', answer: 'शेयर्ड होस्टिंग (DirectAdmin या cPanel) पर वेबसाइट और ऐप्लिकेशन होस्ट करें, VPS Hosting (LXC) पर अपना Linux सर्वर चलाएँ, डोमेन रजिस्टर करें, प्रोफ़ेशनल ईमेल बनाएँ और रीसेलर होस्टिंग से अपना होस्टिंग व्यवसाय शुरू करें। सब कुछ एक ही KmerHosting खाते से ऑर्डर और मैनेज होता है।' },
      { question: 'मुझे कौन-सी सेवा चुननी चाहिए?', answer: 'ज़्यादातर वेबसाइटों के लिए शेयर्ड होस्टिंग सही है: अपनी तकनीक के अनुसार WordPress, PHP, Node.js, Python या Laravel होस्टिंग चुनें। root एक्सेस और पूरा नियंत्रण चाहिए तो LXC VPS, अपने डोमेन पर मेलबॉक्स के लिए ईमेल होस्टिंग, और अपने ग्राहकों को होस्ट करने के लिए रीसेलर होस्टिंग चुनें।' },
      { question: 'मैं अपनी सेवाओं का भुगतान कैसे करूँ?', answer: 'कीमतें USD में हैं और प्लान $1/माह से शुरू होते हैं। आप अपने खाता क्रेडिट से भुगतान करते हैं, जिसे कार्ड (Visa, Mastercard), PayPal या Mobile Money से जोड़ा जाता है। ऑर्डर और नवीनीकरण इसी क्रेडिट से चुकाए जाते हैं, और हर भुगतान का इनवॉइस और रसीद डैशबोर्ड में मिलती है।' },
      { question: 'क्या मुफ़्त डोमेन या लंबी अवधि पर छूट मिलती है?', answer: 'शेयर्ड होस्टिंग के सालाना सशुल्क प्लान में पहले साल के लिए एक मुफ़्त डोमेन शामिल है, जिसे ऑर्डर करते समय या बाद में डैशबोर्ड से लिया जा सकता है। शेयर्ड होस्टिंग में लंबी अवधि पर कोई छूट नहीं है: 1, 3, 6 या 12 महीने के लिए मासिक कीमत वही रहती है। रीसेलर होस्टिंग पर 5% (3 महीने), 10% (6 महीने) और 15% (12 महीने) की छूट मिलती है।' },
      { question: 'क्या मुझे रिफ़ंड मिल सकता है?', answer: 'नई शेयर्ड होस्टिंग सदस्यताओं पर रिफ़ंड नीति की शर्तों के अनुसार 30 दिन की मनी-बैक गारंटी है। किसी अकाउंट के पहले सशुल्क VPS Hosting (LXC) का रिफ़ंड भी अकाउंट क्रेडिट के रूप में मिल सकता है, अगर आप भुगतान के 72 घंटों के भीतर अनुरोध करें। अगर किसी सेवा का भुगतान विफल होता है, तो राशि सीधे आपके खाते के क्रेडिट में लौट आती है।' },
      { question: 'मैं अपनी सेवाएँ और नवीनीकरण कहाँ मैनेज करूँ?', answer: 'KmerHosting डैशबोर्ड में: ऑर्डर, क्रेडिट, इनवॉइस, नवीनीकरण, ऑटो-रिन्यू और API कुंजियाँ एक ही जगह हैं। वहीं से आप cPanel या DirectAdmin, अपना LXC VPS, मेलबॉक्स और डोमेन सेटिंग्स खोलते हैं।' },
    ],
    readyTitle: 'शुरू करने के लिए तैयार हैं?', readyText: 'एक सेवा चुनें, या अभी अपना खाता बनाएँ और तैयार होने पर ऑर्डर करें।', chooseService: 'सेवा चुनें', register: 'खाता बनाएँ',
  }, pa: {
    needHelp: 'ਮਦਦ ਚਾਹੀਦੀ ਹੈ?', commonQuestions: 'ਆਮ ਸਵਾਲ.', faqIntro: 'ਸੇਵਾ ਚੁਣਨ ਵਿੱਚ ਮਦਦ ਚਾਹੀਦੀ ਹੈ? ਅਸੀਂ ਚੋਣ, ਮਾਈਗ੍ਰੇਸ਼ਨ ਅਤੇ ਸੈੱਟਅੱਪ ਵਿੱਚ ਸਹਾਇਤਾ ਕਰ ਸਕਦੇ ਹਾਂ.',
    faq: [
      { question: 'ਮੈਂ KmerHosting ਨਾਲ ਕੀ ਕਰ ਸਕਦਾ ਹਾਂ?', answer: 'ਸ਼ੇਅਰਡ ਹੋਸਟਿੰਗ (DirectAdmin ਜਾਂ cPanel) ਉੱਤੇ ਵੈੱਬਸਾਈਟਾਂ ਅਤੇ ਐਪਲੀਕੇਸ਼ਨਾਂ ਹੋਸਟ ਕਰੋ, VPS Hosting (LXC) ਉੱਤੇ ਆਪਣਾ Linux ਸਰਵਰ ਚਲਾਓ, ਡੋਮੇਨ ਰਜਿਸਟਰ ਕਰੋ, ਪ੍ਰੋਫੈਸ਼ਨਲ ਈਮੇਲ ਬਣਾਓ ਅਤੇ ਰੀਸੇਲਰ ਹੋਸਟਿੰਗ ਨਾਲ ਆਪਣਾ ਹੋਸਟਿੰਗ ਕਾਰੋਬਾਰ ਸ਼ੁਰੂ ਕਰੋ. ਸਭ ਕੁਝ ਇੱਕੋ KmerHosting ਖਾਤੇ ਤੋਂ ਆਰਡਰ ਅਤੇ ਪ੍ਰਬੰਧਿਤ ਹੁੰਦਾ ਹੈ.' },
      { question: 'ਮੈਨੂੰ ਕਿਹੜੀ ਸੇਵਾ ਚੁਣਨੀ ਚਾਹੀਦੀ ਹੈ?', answer: 'ਜ਼ਿਆਦਾਤਰ ਵੈੱਬਸਾਈਟਾਂ ਲਈ ਸ਼ੇਅਰਡ ਹੋਸਟਿੰਗ ਸਹੀ ਹੈ: ਆਪਣੀ ਤਕਨੀਕ ਅਨੁਸਾਰ WordPress, PHP, Node.js, Python ਜਾਂ Laravel ਹੋਸਟਿੰਗ ਚੁਣੋ. ਜੇ root ਐਕਸੈਸ ਅਤੇ ਪੂਰਾ ਕੰਟਰੋਲ ਚਾਹੀਦਾ ਹੈ ਤਾਂ LXC VPS, ਆਪਣੇ ਡੋਮੇਨ ਉੱਤੇ ਮੇਲਬਾਕਸਾਂ ਲਈ ਈਮੇਲ ਹੋਸਟਿੰਗ, ਅਤੇ ਆਪਣੇ ਗਾਹਕਾਂ ਨੂੰ ਹੋਸਟ ਕਰਨ ਲਈ ਰੀਸੇਲਰ ਹੋਸਟਿੰਗ ਚੁਣੋ.' },
      { question: 'ਮੈਂ ਆਪਣੀਆਂ ਸੇਵਾਵਾਂ ਦਾ ਭੁਗਤਾਨ ਕਿਵੇਂ ਕਰਾਂ?', answer: 'कीमतें USD में हैं और प्लान $1/माह से शुरू होते हैं। आप अपने खाता क्रेडिट से भुगतान करते हैं, जिसे कार्ड (Visa, Mastercard), PayPal या Mobile Money से जोड़ा जाता है। ਆਰਡਰ ਅਤੇ ਨਵੀਨੀਕਰਨ ਇਸੇ ਕ੍ਰੈਡਿਟ ਨਾਲ ਚੁਕਾਏ ਜਾਂਦੇ ਹਨ, ਅਤੇ ਹਰ ਭੁਗਤਾਨ ਦਾ ਇਨਵੌਇਸ ਅਤੇ ਰਸੀਦ ਡੈਸ਼ਬੋਰਡ ਵਿੱਚ ਮਿਲਦੀ ਹੈ.' },
      { question: 'ਕੀ ਮੁਫ਼ਤ ਡੋਮੇਨ ਜਾਂ ਲੰਬੀ ਮਿਆਦ ਉੱਤੇ ਛੋਟ ਮਿਲਦੀ ਹੈ?', answer: 'ਸ਼ੇਅਰਡ ਹੋਸਟਿੰਗ ਦੇ ਸਾਲਾਨਾ ਭੁਗਤਾਨ ਵਾਲੇ ਪਲਾਨਾਂ ਵਿੱਚ ਪਹਿਲੇ ਸਾਲ ਲਈ ਇੱਕ ਮੁਫ਼ਤ ਡੋਮੇਨ ਸ਼ਾਮਲ ਹੈ, ਜੋ ਆਰਡਰ ਕਰਦੇ ਸਮੇਂ ਜਾਂ ਬਾਅਦ ਵਿੱਚ ਡੈਸ਼ਬੋਰਡ ਤੋਂ ਲਿਆ ਜਾ ਸਕਦਾ ਹੈ. ਸ਼ੇਅਰਡ ਹੋਸਟਿੰਗ ਵਿੱਚ ਲੰਬੀ ਮਿਆਦ ਉੱਤੇ ਕੋਈ ਛੋਟ ਨਹੀਂ ਹੈ: 1, 3, 6 ਜਾਂ 12 ਮਹੀਨਿਆਂ ਲਈ ਮਹੀਨਾਵਾਰ ਕੀਮਤ ਉਹੀ ਰਹਿੰਦੀ ਹੈ. ਰੀਸੇਲਰ ਹੋਸਟਿੰਗ ਉੱਤੇ 5% (3 ਮਹੀਨੇ), 10% (6 ਮਹੀਨੇ) ਅਤੇ 15% (12 ਮਹੀਨੇ) ਦੀ ਛੋਟ ਮਿਲਦੀ ਹੈ.' },
      { question: 'ਕੀ ਮੈਨੂੰ ਰਿਫ਼ੰਡ ਮਿਲ ਸਕਦਾ ਹੈ?', answer: 'ਨਵੀਂ ਸ਼ੇਅਰਡ ਹੋਸਟਿੰਗ ਸਦੱਸਤਾਵਾਂ ਉੱਤੇ ਰਿਫ਼ੰਡ ਨੀਤੀ ਦੀਆਂ ਸ਼ਰਤਾਂ ਅਨੁਸਾਰ 30 ਦਿਨ ਦੀ ਮਨੀ-ਬੈਕ ਗਰੰਟੀ ਹੈ. ਕਿਸੇ ਅਕਾਊਂਟ ਦੇ ਪਹਿਲੇ ਭੁਗਤਾਨ ਵਾਲੇ VPS Hosting (LXC) ਦਾ ਰਿਫ਼ੰਡ ਵੀ ਅਕਾਊਂਟ ਕ੍ਰੈਡਿਟ ਵਜੋਂ ਮਿਲ ਸਕਦਾ ਹੈ, ਜੇ ਤੁਸੀਂ ਭੁਗਤਾਨ ਦੇ 72 ਘੰਟਿਆਂ ਦੇ ਅੰਦਰ ਬੇਨਤੀ ਕਰੋ. ਜੇ ਕਿਸੇ ਸੇਵਾ ਦਾ ਭੁਗਤਾਨ ਅਸਫਲ ਹੁੰਦਾ ਹੈ, ਤਾਂ ਰਕਮ ਸਿੱਧੀ ਤੁਹਾਡੇ ਖਾਤੇ ਦੇ ਕ੍ਰੈਡਿਟ ਵਿੱਚ ਵਾਪਸ ਆ ਜਾਂਦੀ ਹੈ.' },
      { question: 'ਮੈਂ ਆਪਣੀਆਂ ਸੇਵਾਵਾਂ ਅਤੇ ਨਵੀਨੀਕਰਨ ਕਿੱਥੇ ਪ੍ਰਬੰਧਿਤ ਕਰਾਂ?', answer: 'KmerHosting ਡੈਸ਼ਬੋਰਡ ਵਿੱਚ: ਆਰਡਰ, ਕ੍ਰੈਡਿਟ, ਇਨਵੌਇਸ, ਨਵੀਨੀਕਰਨ, ਆਟੋ-ਰਿਨਿਊ ਅਤੇ API ਕੁੰਜੀਆਂ ਇੱਕੋ ਥਾਂ ਹਨ. ਉੱਥੋਂ ਹੀ ਤੁਸੀਂ cPanel ਜਾਂ DirectAdmin, ਆਪਣਾ LXC VPS, ਮੇਲਬਾਕਸ ਅਤੇ ਡੋਮੇਨ ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹਦੇ ਹੋ.' },
    ],
    readyTitle: 'ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਤਿਆਰ ਹੋ?', readyText: 'ਇੱਕ ਸੇਵਾ ਚੁਣੋ, ਜਾਂ ਹੁਣੇ ਆਪਣਾ ਖਾਤਾ ਬਣਾਓ ਅਤੇ ਤਿਆਰ ਹੋਣ ਉੱਤੇ ਆਰਡਰ ਕਰੋ.', chooseService: 'ਸੇਵਾ ਚੁਣੋ', register: 'ਖਾਤਾ ਬਣਾਓ',
  }, gu: {
    needHelp: 'મદદ જોઈએ છે?', commonQuestions: 'સામાન્ય પ્રશ્નો.', faqIntro: 'સેવા પસંદ કરવામાં મદદ જોઈએ છે? અમે પસંદગી, માઇગ્રેશન અને સેટઅપમાં સહાય કરી શકીએ છીએ.',
    faq: [
      { question: 'હું KmerHosting સાથે શું કરી શકું?', answer: 'શેર્ડ હોસ્ટિંગ (DirectAdmin અથવા cPanel) પર વેબસાઇટ અને એપ્લિકેશન હોસ્ટ કરો, VPS Hosting (LXC) પર તમારું પોતાનું Linux સર્વર ચલાવો, ડોમેન રજિસ્ટર કરો, પ્રોફેશનલ ઇમેઇલ બનાવો અને રીસેલર હોસ્ટિંગથી તમારો હોસ્ટિંગ વ્યવસાય શરૂ કરો. બધું એક જ KmerHosting ખાતાથી ઓર્ડર અને મેનેજ થાય છે.' },
      { question: 'મારે કઈ સેવા પસંદ કરવી જોઈએ?', answer: 'મોટાભાગની વેબસાઇટ માટે શેર્ડ હોસ્ટિંગ યોગ્ય છે: તમારી ટેક્નોલોજી પ્રમાણે WordPress, PHP, Node.js, Python અથવા Laravel હોસ્ટિંગ પસંદ કરો. root એક્સેસ અને સંપૂર્ણ નિયંત્રણ જોઈતું હોય તો LXC VPS, તમારા ડોમેન પર મેઇલબોક્સ માટે ઇમેઇલ હોસ્ટિંગ, અને તમારા ગ્રાહકોને હોસ્ટ કરવા માટે રીસેલર હોસ્ટિંગ પસંદ કરો.' },
      { question: 'હું મારી સેવાઓની ચુકવણી કેવી રીતે કરું?', answer: 'कीमतें USD में हैं और प्लान $1/माह से शुरू होते हैं। आप अपने खाता क्रेडिट से भुगतान करते हैं, जिसे कार्ड (Visa, Mastercard), PayPal या Mobile Money से जोड़ा जाता है। ઓર્ડર અને નવીકરણ આ જ ક્રેડિટથી ચૂકવાય છે, અને દરેક ચુકવણીનું ઇન્વૉઇસ અને રસીદ ડેશબોર્ડમાં મળે છે.' },
      { question: 'શું મફત ડોમેન અથવા લાંબી અવધિ પર છૂટ મળે છે?', answer: 'શેર્ડ હોસ્ટિંગના વાર્ષિક પેઇડ પ્લાનમાં પહેલા વર્ષ માટે એક મફત ડોમેન શામેલ છે, જે ઓર્ડર કરતી વખતે અથવા પછીથી ડેશબોર્ડમાંથી લઈ શકાય છે. શેર્ડ હોસ્ટિંગમાં લાંબી અવધિ પર કોઈ છૂટ નથી: 1, 3, 6 અથવા 12 મહિના માટે માસિક કિંમત એ જ રહે છે. રીસેલર હોસ્ટિંગ પર 5% (3 મહિના), 10% (6 મહિના) અને 15% (12 મહિના) ની છૂટ મળે છે.' },
      { question: 'શું મને રિફંડ મળી શકે?', answer: 'નવા શેર્ડ હોસ્ટિંગ સબ્સ્ક્રિપ્શન પર રિફંડ નીતિની શરતો મુજબ 30 દિવસની મની-બેક ગેરંટી છે. ખાતાના પ્રથમ પેઇડ VPS Hosting (LXC) નું રિફંડ પણ ખાતાના ક્રેડિટ તરીકે મળી શકે છે, જો તમે ચુકવણીના 72 કલાકની અંદર વિનંતી કરો. જો કોઈ સેવાની ચુકવણી નિષ્ફળ જાય, તો રકમ સીધી તમારા ખાતાના ક્રેડિટમાં પાછી આવે છે.' },
      { question: 'હું મારી સેવાઓ અને નવીકરણ ક્યાં મેનેજ કરું?', answer: 'KmerHosting ડેશબોર્ડમાં: ઓર્ડર, ક્રેડિટ, ઇન્વૉઇસ, નવીકરણ, ઓટો-રિન્યૂ અને API કીઓ એક જ જગ્યાએ છે. ત્યાંથી જ તમે cPanel અથવા DirectAdmin, તમારું LXC VPS, મેઇલબોક્સ અને ડોમેન સેટિંગ્સ ખોલો છો.' },
    ],
    readyTitle: 'શરૂ કરવા માટે તૈયાર છો?', readyText: 'એક સેવા પસંદ કરો, અથવા હમણાં જ તમારું ખાતું બનાવો અને તૈયાર થાઓ ત્યારે ઓર્ડર કરો.', chooseService: 'સેવા પસંદ કરો', register: 'ખાતું બનાવો',
  }, mr: {
    needHelp: 'मदत हवी आहे?', commonQuestions: 'नेहमीचे प्रश्न.', faqIntro: 'सेवा निवडण्यासाठी मदत हवी आहे का? आम्ही निवड, माइग्रेशन आणि सेटअपमध्ये मदत करू शकतो.',
    faq: [
      { question: 'मी KmerHosting सोबत काय करू शकतो?', answer: 'शेअर्ड होस्टिंग (DirectAdmin किंवा cPanel) वर वेबसाइट आणि अॅप्लिकेशन होस्ट करा, VPS Hosting (LXC) वर स्वतःचा Linux सर्व्हर चालवा, डोमेन नोंदवा, व्यावसायिक ईमेल तयार करा आणि रीसेलर होस्टिंगमधून स्वतःचा होस्टिंग व्यवसाय सुरू करा. सर्व काही एकाच KmerHosting खात्यातून ऑर्डर आणि व्यवस्थापित होते.' },
      { question: 'मी कोणती सेवा निवडावी?', answer: 'बहुतेक वेबसाइटसाठी शेअर्ड होस्टिंग योग्य आहे: तुमच्या तंत्रज्ञानानुसार WordPress, PHP, Node.js, Python किंवा Laravel होस्टिंग निवडा. root अॅक्सेस आणि पूर्ण नियंत्रण हवे असल्यास LXC VPS, स्वतःच्या डोमेनवर मेलबॉक्ससाठी ईमेल होस्टिंग आणि तुमच्या ग्राहकांना होस्ट करण्यासाठी रीसेलर होस्टिंग निवडा.' },
      { question: 'मी माझ्या सेवांचे पैसे कसे भरू?', answer: 'कीमतें USD में हैं और प्लान $1/माह से शुरू होते हैं। आप अपने खाता क्रेडिट से भुगतान करते हैं, जिसे कार्ड (Visa, Mastercard), PayPal या Mobile Money से जोड़ा जाता है। ऑर्डर आणि नूतनीकरणाचे पैसे याच क्रेडिटमधून भरले जातात आणि प्रत्येक पेमेंटचे इनव्हॉइस व पावती डॅशबोर्डमध्ये मिळते.' },
      { question: 'मोफत डोमेन किंवा जास्त कालावधीवर सवलत मिळते का?', answer: 'शेअर्ड होस्टिंगच्या वार्षिक सशुल्क प्लॅनमध्ये पहिल्या वर्षासाठी एक मोफत डोमेन समाविष्ट आहे, जे ऑर्डर करताना किंवा नंतर डॅशबोर्डमधून घेता येते. शेअर्ड होस्टिंगमध्ये जास्त कालावधीवर सवलत नाही: 1, 3, 6 किंवा 12 महिन्यांसाठी मासिक किंमत तीच राहते. रीसेलर होस्टिंगवर 5% (3 महिने), 10% (6 महिने) आणि 15% (12 महिने) सवलत मिळते.' },
      { question: 'मला रिफंड मिळू शकतो का?', answer: 'नवीन शेअर्ड होस्टिंग सदस्यत्वांवर रिफंड धोरणातील अटींनुसार 30 दिवसांची मनी-बॅक हमी आहे. खात्यातील पहिल्या सशुल्क VPS Hosting (LXC) चा रिफंडही खात्यातील क्रेडिट म्हणून मिळू शकतो, जर तुम्ही पेमेंटनंतर 72 तासांच्या आत विनंती केली. एखाद्या सेवेचे पेमेंट अयशस्वी झाल्यास, रक्कम थेट तुमच्या खात्यातील क्रेडिटमध्ये परत जमा होते.' },
      { question: 'मी माझ्या सेवा आणि नूतनीकरणे कुठे व्यवस्थापित करू?', answer: 'KmerHosting डॅशबोर्डमध्ये: ऑर्डर, क्रेडिट, इनव्हॉइस, नूतनीकरण, ऑटो-रिन्यू आणि API की एकाच ठिकाणी आहेत. तिथूनच तुम्ही cPanel किंवा DirectAdmin, तुमचा LXC VPS, मेलबॉक्स आणि डोमेन सेटिंग्ज उघडता.' },
    ],
    readyTitle: 'सुरू करण्यासाठी तयार आहात का?', readyText: 'एक सेवा निवडा, किंवा आत्ताच तुमचे खाते तयार करा आणि तयार झाल्यावर ऑर्डर करा.', chooseService: 'सेवा निवडा', register: 'खाते तयार करा',
  }, te: {
    needHelp: 'సహాయం కావాలా?', commonQuestions: 'తరచుగా అడిగే ప్రశ్నలు.', faqIntro: 'సేవను ఎంచుకోవడంలో సహాయం కావాలా? ఎంపిక, మైగ్రేషన్, సెటప్‌లో మేము సహాయం చేయగలం.',
    faq: [
      { question: 'KmerHostingతో నేను ఏమి చేయగలను?', answer: 'షేర్డ్ హోస్టింగ్ (DirectAdmin లేదా cPanel)లో వెబ్‌సైట్‌లు, అప్లికేషన్‌లను హోస్ట్ చేయండి, VPS Hosting (LXC)లో మీ సొంత Linux సర్వర్ నడపండి, డొమైన్‌లను నమోదు చేయండి, ప్రొఫెషనల్ ఈమెయిల్ తయారు చేయండి, రీసెల్లర్ హోస్టింగ్‌తో మీ సొంత హోస్టింగ్ వ్యాపారం ప్రారంభించండి. అన్నీ ఒకే KmerHosting ఖాతా నుంచి ఆర్డర్ చేసి నిర్వహించవచ్చు.' },
      { question: 'నేను ఏ సేవను ఎంచుకోవాలి?', answer: 'చాలా వెబ్‌సైట్‌లకు షేర్డ్ హోస్టింగ్ సరిపోతుంది: మీ టెక్నాలజీని బట్టి WordPress, PHP, Node.js, Python లేదా Laravel హోస్టింగ్ ఎంచుకోండి. root యాక్సెస్, పూర్తి నియంత్రణ కావాలంటే LXC VPS, మీ డొమైన్‌పై మెయిల్‌బాక్స్‌ల కోసం ఈమెయిల్ హోస్టింగ్, మీ కస్టమర్‌లను హోస్ట్ చేయడానికి రీసెల్లర్ హోస్టింగ్ ఎంచుకోండి.' },
      { question: 'నా సేవలకు నేను ఎలా చెల్లించాలి?', answer: 'कीमतें USD में हैं और प्लान $1/माह से शुरू होते हैं। आप अपने खाता क्रेडिट से भुगतान करते हैं, जिसे कार्ड (Visa, Mastercard), PayPal या Mobile Money से जोड़ा जाता है। ఆర్డర్‌లు, రెన్యువల్‌లు ఈ క్రెడిట్‌తోనే చెల్లించబడతాయి, ప్రతి చెల్లింపుకు ఇన్వాయిస్, రసీదు డ్యాష్‌బోర్డ్‌లో లభిస్తాయి.' },
      { question: 'ఉచిత డొమైన్ లేదా ఎక్కువ కాలానికి తగ్గింపు లభిస్తుందా?', answer: 'షేర్డ్ హోస్టింగ్ వార్షిక చెల్లింపు ప్లాన్‌లలో మొదటి సంవత్సరానికి ఒక ఉచిత డొమైన్ ఉంటుంది; దీన్ని ఆర్డర్ చేసేటప్పుడు లేదా తర్వాత డ్యాష్‌బోర్డ్ నుంచి తీసుకోవచ్చు. షేర్డ్ హోస్టింగ్‌లో ఎక్కువ కాలానికి తగ్గింపు లేదు: 1, 3, 6 లేదా 12 నెలలకు నెలవారీ ధర అదే ఉంటుంది. రీసెల్లర్ హోస్టింగ్‌పై 5% (3 నెలలు), 10% (6 నెలలు), 15% (12 నెలలు) తగ్గింపు లభిస్తుంది.' },
      { question: 'నాకు రిఫండ్ లభిస్తుందా?', answer: 'కొత్త షేర్డ్ హోస్టింగ్ సబ్‌స్క్రిప్షన్‌లకు రిఫండ్ విధానం షరతుల ప్రకారం 30 రోజుల మనీ-బ్యాక్ హామీ ఉంది. ఒక ఖాతాలోని మొదటి చెల్లింపు VPS Hosting (LXC)కు కూడా, చెల్లించిన 72 గంటల్లోపు అడిగితే, ఖాతా క్రెడిట్‌గా రిఫండ్ లభిస్తుంది. ఏదైనా సేవకు చెల్లింపు విఫలమైతే, మొత్తం నేరుగా మీ ఖాతా క్రెడిట్‌కు తిరిగి వస్తుంది.' },
      { question: 'నా సేవలను, రెన్యువల్‌లను ఎక్కడ నిర్వహించాలి?', answer: 'KmerHosting డ్యాష్‌బోర్డ్‌లో: ఆర్డర్‌లు, క్రెడిట్, ఇన్వాయిస్‌లు, రెన్యువల్‌లు, ఆటో-రెన్యువల్, API కీలు ఒకే చోట ఉంటాయి. అక్కడి నుంచే మీరు cPanel లేదా DirectAdmin, మీ LXC VPS, మెయిల్‌బాక్స్‌లు, డొమైన్ సెట్టింగ్‌లు తెరుస్తారు.' },
    ],
    readyTitle: 'ప్రారంభించడానికి సిద్ధంగా ఉన్నారా?', readyText: 'ఒక సేవను ఎంచుకోండి, లేదా ఇప్పుడే మీ ఖాతా తయారు చేసి, సిద్ధమైనప్పుడు ఆర్డర్ చేయండి.', chooseService: 'సేవను ఎంచుకోండి', register: 'ఖాతా తయారు చేయండి',
  }, ta: {
    needHelp: 'உதவி தேவையா?', commonQuestions: 'பொதுவான கேள்விகள்.', faqIntro: 'சேவையைத் தேர்ந்தெடுக்க உதவி தேவையா? தேர்வு, இடமாற்றம் மற்றும் அமைப்பில் நாங்கள் உதவ முடியும்.',
    faq: [
      { question: 'KmerHosting மூலம் நான் என்ன செய்யலாம்?', answer: 'பகிரப்பட்ட ஹோஸ்டிங்கில் (DirectAdmin அல்லது cPanel) வலைத்தளங்களையும் பயன்பாடுகளையும் ஹோஸ்ட் செய்யலாம், VPS Hosting (LXC) மூலம் உங்கள் சொந்த Linux சேவையகத்தை இயக்கலாம், டொமைன்களைப் பதிவு செய்யலாம், தொழில்முறை மின்னஞ்சல் அமைக்கலாம், ரீசெல்லர் ஹோஸ்டிங் மூலம் உங்கள் சொந்த ஹோஸ்டிங் தொழிலைத் தொடங்கலாம். அனைத்தும் ஒரே KmerHosting கணக்கிலிருந்து ஆர்டர் செய்து நிர்வகிக்கப்படுகின்றன.' },
      { question: 'நான் எந்தச் சேவையைத் தேர்ந்தெடுக்க வேண்டும்?', answer: 'பெரும்பாலான வலைத்தளங்களுக்குப் பகிரப்பட்ட ஹோஸ்டிங் பொருத்தமானது: உங்கள் தொழில்நுட்பத்துக்கு ஏற்ப WordPress, PHP, Node.js, Python அல்லது Laravel ஹோஸ்டிங்கைத் தேர்ந்தெடுக்கவும். root அணுகலும் முழுக் கட்டுப்பாடும் தேவைப்பட்டால் LXC VPS, உங்கள் டொமைனில் அஞ்சல்பெட்டிகளுக்கு மின்னஞ்சல் ஹோஸ்டிங், உங்கள் வாடிக்கையாளர்களை ஹோஸ்ட் செய்ய ரீசெல்லர் ஹோஸ்டிங் ஆகியவற்றைத் தேர்ந்தெடுக்கவும்.' },
      { question: 'என் சேவைகளுக்கு நான் எப்படிப் பணம் செலுத்துவது?', answer: 'कीमतें USD में हैं और प्लान $1/माह से शुरू होते हैं। आप अपने खाता क्रेडिट से भुगतान करते हैं, जिसे कार्ड (Visa, Mastercard), PayPal या Mobile Money से जोड़ा जाता है। ஆர்டர்களும் புதுப்பித்தல்களும் இந்தக் கிரெடிட்டிலிருந்து செலுத்தப்படுகின்றன, ஒவ்வொரு கட்டணத்துக்கான விலைப்பட்டியலும் ரசீதும் டாஷ்போர்டில் கிடைக்கும்.' },
      { question: 'இலவச டொமைன் அல்லது நீண்ட காலத்துக்குத் தள்ளுபடி உண்டா?', answer: 'பகிரப்பட்ட ஹோஸ்டிங்கின் ஆண்டுக் கட்டணத் திட்டங்களில் முதல் ஆண்டுக்கு ஒரு இலவச டொமைன் அடங்கும்; ஆர்டர் செய்யும்போது அல்லது பின்னர் டாஷ்போர்டிலிருந்து அதைப் பெறலாம். பகிரப்பட்ட ஹோஸ்டிங்கில் நீண்ட காலத்துக்குத் தள்ளுபடி இல்லை: 1, 3, 6 அல்லது 12 மாதங்களுக்கு மாதாந்திர விலை ஒன்றே. ரீசெல்லர் ஹோஸ்டிங்கில் 5% (3 மாதங்கள்), 10% (6 மாதங்கள்) மற்றும் 15% (12 மாதங்கள்) தள்ளுபடி கிடைக்கும்.' },
      { question: 'எனக்குத் தொகை திரும்பக் கிடைக்குமா?', answer: 'புதிய பகிரப்பட்ட ஹோஸ்டிங் சந்தாக்களுக்குத் தொகை திரும்பப் பெறும் கொள்கையின் நிபந்தனைகளின்படி 30 நாள் பணம் திரும்பப் பெறும் உத்தரவாதம் உண்டு. ஒரு கணக்கின் முதல் கட்டண VPS Hosting (LXC)-க்கும், பணம் செலுத்திய 72 மணிநேரத்துக்குள் கேட்டால், தொகை கணக்கு கிரெடிட்டாகத் திரும்பக் கிடைக்கும். ஒரு சேவைக்கான கட்டணம் தோல்வியடைந்தால், தொகை நேரடியாக உங்கள் கணக்கின் கிரெடிட்டுக்கே திரும்பும்.' },
      { question: 'என் சேவைகளையும் புதுப்பித்தல்களையும் எங்கே நிர்வகிப்பது?', answer: 'KmerHosting டாஷ்போர்டில்: ஆர்டர்கள், கிரெடிட், விலைப்பட்டியல்கள், புதுப்பித்தல்கள், தானியங்கிப் புதுப்பித்தல் மற்றும் API விசைகள் ஒரே இடத்தில் உள்ளன. அங்கிருந்தே cPanel அல்லது DirectAdmin, உங்கள் LXC VPS, அஞ்சல்பெட்டிகள் மற்றும் டொமைன் அமைப்புகளைத் திறக்கலாம்.' },
    ],
    readyTitle: 'தொடங்கத் தயாரா?', readyText: 'ஒரு சேவையைத் தேர்ந்தெடுங்கள், அல்லது இப்போதே உங்கள் கணக்கை உருவாக்கி, தயாரானதும் ஆர்டர் செய்யுங்கள்.', chooseService: 'சேவையைத் தேர்ந்தெடுக்கவும்', register: 'கணக்கை உருவாக்கவும்',
  },
  bn: {
    needHelp: 'সহায়তা দরকার?', commonQuestions: 'সাধারণ প্রশ্ন।', faqIntro: 'সেবা বেছে নিতে সাহায্য দরকার? নির্বাচন, মাইগ্রেশন ও সেটআপে আমরা সাহায্য করতে পারি।',
    faq: [
      { question: 'KmerHosting দিয়ে আমি কী করতে পারি?', answer: 'শেয়ার্ড হোস্টিংয়ে (DirectAdmin বা cPanel) ওয়েবসাইট ও অ্যাপ হোস্ট করুন, LXC VPS-এ নিজের Linux সার্ভার চালান, ডোমেইন রেজিস্টার করুন, পেশাদার ইমেইল তৈরি করুন এবং রিসেলার হোস্টিং দিয়ে নিজের হোস্টিং ব্যবসা শুরু করুন। সবকিছু একটি KmerHosting অ্যাকাউন্ট থেকে অর্ডার ও পরিচালনা করা হয়।' },
      { question: 'কোন সেবা বেছে নেব?', answer: 'বেশিরভাগ ওয়েবসাইটের জন্য শেয়ার্ড হোস্টিং উপযুক্ত: আপনার প্রযুক্তি অনুযায়ী WordPress, PHP, Node.js, Python বা Laravel হোস্টিং বেছে নিন। root অ্যাক্সেস ও পূর্ণ নিয়ন্ত্রণ দরকার হলে LXC VPS, নিজের ডোমেইনে মেইলবক্সের জন্য ইমেইল হোস্টিং এবং নিজের গ্রাহকদের হোস্ট করতে রিসেলার হোস্টিং নিন।' },
      { question: 'সেবার মূল্য কীভাবে পরিশোধ করব?', answer: 'মূল্য USD-এ এবং প্ল্যান শুরু প্রতি মাসে $1 থেকে। আপনি অ্যাকাউন্ট ক্রেডিট থেকে পরিশোধ করেন, যা কার্ড (Visa, Mastercard), PayPal বা Mobile Money দিয়ে যোগ করা হয়। অর্ডার ও নবায়ন এই ক্রেডিট থেকে পরিশোধ হয়, এবং প্রতিটি পেমেন্টের ইনভয়েস ও রসিদ ড্যাশবোর্ডে থাকে।' },
      { question: 'ফ্রি ডোমেইন বা দীর্ঘ মেয়াদে ছাড় আছে কি?', answer: 'শেয়ার্ড হোস্টিংয়ের বার্ষিক পেইড প্ল্যানে প্রথম বছরের জন্য একটি ফ্রি ডোমেইন আছে, যা অর্ডারের সময় বা পরে ড্যাশবোর্ড থেকে নিতে পারবেন। শেয়ার্ড হোস্টিংয়ে দীর্ঘ মেয়াদে কোনো ছাড় নেই: 1, 3, 6 বা 12 মাসে মাসিক মূল্য একই থাকে। রিসেলার হোস্টিংয়ে 5% (3 মাস), 10% (6 মাস) ও 15% (12 মাস) ছাড় আছে।' },
      { question: 'আমি কি রিফান্ড পেতে পারি?', answer: 'নতুন শেয়ার্ড হোস্টিং সাবস্ক্রিপশনে রিফান্ড নীতির শর্ত অনুযায়ী ৩০ দিনের মানি-ব্যাক গ্যারান্টি আছে। কোনো অ্যাকাউন্টের প্রথম পেইড VPS Hosting (LXC)-ও অ্যাকাউন্ট ক্রেডিট হিসেবে ফেরতযোগ্য, যদি পেমেন্টের 72 ঘণ্টার মধ্যে অনুরোধ করেন। কোনো সেবার পেমেন্ট ব্যর্থ হলে টাকা সরাসরি আপনার অ্যাকাউন্ট ক্রেডিটে ফিরে আসে।' },
      { question: 'আমার সেবা ও নবায়ন কোথায় পরিচালনা করব?', answer: 'KmerHosting ড্যাশবোর্ডে: অর্ডার, ক্রেডিট, ইনভয়েস, নবায়ন, স্বয়ংক্রিয় নবায়ন এবং API কী এক জায়গায়। সেখান থেকে cPanel বা DirectAdmin, আপনার LXC VPS, মেইলবক্স ও ডোমেইন সেটিংস খুলুন।' },
    ],
    readyTitle: 'শুরু করতে প্রস্তুত?', readyText: 'একটি সেবা বেছে নিন, অথবা এখনই আপনার অ্যাকাউন্ট তৈরি করুন এবং প্রস্তুত হলে অর্ডার করুন।', chooseService: 'সেবা বেছে নিন', register: 'নিবন্ধন করুন',
  },
  id: {
    needHelp: 'Butuh bantuan?', commonQuestions: 'Pertanyaan umum.', faqIntro: 'Butuh bantuan memilih layanan? Kami dapat membantu pemilihan, migrasi, dan penyiapan.',
    faq: [
      { question: 'Apa yang bisa saya lakukan dengan KmerHosting?', answer: 'Meng-hosting situs dan aplikasi di Shared Hosting (DirectAdmin atau cPanel), menjalankan server Linux sendiri dengan LXC VPS, mendaftarkan domain, membuat email profesional, dan memulai bisnis hosting dengan Reseller Hosting. Semuanya dipesan dan dikelola dari satu akun KmerHosting.' },
      { question: 'Layanan mana yang sebaiknya saya pilih?', answer: 'Shared Hosting cocok untuk sebagian besar situs: pilih hosting WordPress, PHP, Node.js, Python, atau Laravel sesuai teknologi Anda. Pilih LXC VPS jika butuh akses root dan kendali penuh, Email Hosting untuk kotak surat di domain sendiri, dan Reseller Hosting untuk meng-hosting klien Anda.' },
      { question: 'Bagaimana cara membayar layanan saya?', answer: 'Harga dalam USD dan paket mulai dari $1/bulan. Anda membayar dengan kredit akun, yang ditambahkan melalui kartu (Visa, Mastercard), PayPal, atau Mobile Money. Pesanan dan perpanjangan dibayar dari kredit itu, dan setiap pembayaran memiliki faktur dan tanda terima di dasbor.' },
      { question: 'Apakah ada domain gratis atau diskon untuk periode lebih panjang?', answer: 'Paket tahunan berbayar Shared Hosting mendapat satu domain gratis untuk tahun pertama yang bisa diklaim saat memesan atau nanti dari dasbor. Shared Hosting tidak memberi diskon untuk periode lebih panjang: harga bulanannya sama untuk 1, 3, 6, atau 12 bulan. Reseller Hosting menawarkan diskon 5% (3 bulan), 10% (6 bulan), dan 15% (12 bulan).' },
      { question: 'Bisakah saya mendapat pengembalian dana?', answer: 'Langganan Shared Hosting baru mendapat jaminan uang kembali 30 hari, sesuai ketentuan Kebijakan Pengembalian Dana. VPS Hosting (LXC) berbayar pertama pada sebuah akun juga dapat dikembalikan dananya, sebagai kredit akun, jika Anda memintanya dalam 72 jam setelah pembayaran. Jika pembayaran layanan gagal, jumlahnya langsung kembali ke kredit akun Anda.' },
      { question: 'Di mana saya mengelola layanan dan perpanjangan?', answer: 'Di Dasbor KmerHosting: pesanan, kredit, faktur, perpanjangan, perpanjangan otomatis, dan kunci API ada di satu tempat. Dari sana Anda membuka cPanel atau DirectAdmin, VPS Hosting (LXC), kotak surat, dan pengaturan domain.' },
    ],
    readyTitle: 'Siap memulai?', readyText: 'Pilih layanan, atau buat akun Anda sekarang dan pesan kapan pun Anda siap.', chooseService: 'Pilih layanan', register: 'Daftar',
  },
  ja: {
    needHelp: 'お困りですか？', commonQuestions: 'よくある質問。', faqIntro: 'サービス選びでお困りですか？選定、移行、セットアップをお手伝いします。',
    faq: [
      { question: 'KmerHosting で何ができますか？', answer: '共有ホスティング（DirectAdmin または cPanel）でサイトやアプリを公開し、VPS Hosting (LXC) で自分の Linux サーバーを運用し、ドメインを登録し、独自ドメインのメールを作成し、リセラーホスティングでホスティング事業を始められます。すべて 1 つの KmerHosting アカウントで注文・管理できます。' },
      { question: 'どのサービスを選べばよいですか？', answer: 'ほとんどのサイトには共有ホスティングが適しています。技術に合わせて WordPress、PHP、Node.js、Python、Laravel のプランを選んでください。root 権限と完全な制御が必要なら LXC VPS、独自ドメインのメールボックスにはメールホスティング、自分の顧客をホストするならリセラーホスティングを。' },
      { question: 'サービスの支払い方法は？', answer: '料金は USD 表示で、プランは月額 $1 からです。カード（Visa、Mastercard）、PayPal、Mobile Money でチャージしたアカウントクレジットから支払います。注文と更新はこのクレジットから支払われ、すべての支払いの請求書と領収書がダッシュボードにあります。' },
      { question: '無料ドメインや長期割引はありますか？', answer: '共有ホスティングの年払い有料プランには初年度無料のドメインが 1 つ付き、注文時またはあとでダッシュボードから取得できます。共有ホスティングに長期払いの割引はなく、1・3・6・12 か月のどれでも月額料金は同じです。リセラーホスティングは 5%（3 か月）、10%（6 か月）、15%（12 か月）割引です。' },
      { question: '返金は受けられますか？', answer: '新規の共有ホスティング契約には、返金ポリシーの条件に基づく 30 日間の返金保証があります。アカウントで最初の有料 VPS Hosting (LXC) も、お支払いから 72 時間以内にご請求いただければ、アカウントのクレジットとして返金できます。サービスの支払いが失敗した場合、金額はそのままアカウントのクレジットに戻ります。' },
      { question: 'サービスや更新はどこで管理しますか？', answer: 'KmerHosting ダッシュボードで、注文、クレジット、請求書、更新、自動更新、API キーをまとめて管理できます。そこから cPanel や DirectAdmin、VPS Hosting (LXC)、メールボックス、ドメイン設定を開けます。' },
    ],
    readyTitle: '始める準備はできましたか？', readyText: 'サービスを選ぶか、今すぐアカウントを作成して、準備ができたらご注文ください。', chooseService: 'サービスを選ぶ', register: '登録する',
  },
  ru: {
    needHelp: 'Нужна помощь?', commonQuestions: 'Частые вопросы.', faqIntro: 'Нужна помощь с выбором услуги? Поможем с выбором, миграцией и настройкой.',
    faq: [
      { question: 'Что можно делать с KmerHosting?', answer: 'Размещать сайты и приложения на виртуальном хостинге (DirectAdmin или cPanel), запускать собственный Linux-сервер на LXC VPS, регистрировать домены, создавать корпоративную почту и открыть свой хостинг-бизнес с реселлерским хостингом. Всё заказывается и управляется из одного аккаунта KmerHosting.' },
      { question: 'Какую услугу выбрать?', answer: 'Виртуальный хостинг подходит большинству сайтов: выберите тариф WordPress, PHP, Node.js, Python или Laravel под вашу технологию. LXC VPS — если нужен root-доступ и полный контроль, Email Hosting — для почтовых ящиков на своём домене, реселлерский хостинг — чтобы размещать своих клиентов.' },
      { question: 'Как оплачивать услуги?', answer: 'Цены указаны в USD, тарифы начинаются от 1 $/мес. Вы платите средствами на счёте, которые пополняются картой (Visa, Mastercard), через PayPal или Mobile Money. Заказы и продления оплачиваются с баланса, а для каждого платежа в панели есть счёт и квитанция.' },
      { question: 'Есть ли бесплатный домен или скидка за долгий срок?', answer: 'Годовые платные тарифы виртуального хостинга включают бесплатный домен на первый год, который можно получить при заказе или позже в панели. Скидок за более длительный срок на виртуальном хостинге нет: цена в месяц одинакова при оплате за 1, 3, 6 или 12 месяцев. Реселлерский хостинг даёт скидку 5% (3 месяца), 10% (6 месяцев) и 15% (12 месяцев).' },
      { question: 'Можно ли вернуть деньги?', answer: 'Для новых подписок на виртуальный хостинг действует 30-дневная гарантия возврата средств на условиях Политики возврата. За первый платный VPS Hosting (LXC) в аккаунте тоже можно вернуть средства на баланс аккаунта, если запросить возврат в течение 72 часов после оплаты. Если оплата услуги не прошла, сумма сразу возвращается на баланс аккаунта.' },
      { question: 'Где управлять услугами и продлениями?', answer: 'В панели KmerHosting: заказы, баланс, счета, продления, автопродление и API-ключи в одном месте. Оттуда вы открываете cPanel или DirectAdmin, свой LXC VPS, почтовые ящики и настройки доменов.' },
    ],
    readyTitle: 'Готовы начать?', readyText: 'Выберите услугу или создайте аккаунт сейчас и оформите заказ, когда будете готовы.', chooseService: 'Выбрать услугу', register: 'Зарегистрироваться',
  },
  it: {
    needHelp: 'Serve aiuto?', commonQuestions: 'Domande frequenti.', faqIntro: 'Serve aiuto per scegliere un servizio? Possiamo aiutarti con scelta, migrazione e configurazione.',
    faq: [
      { question: 'Cosa posso fare con KmerHosting?', answer: 'Ospitare siti e applicazioni su Hosting condiviso (DirectAdmin o cPanel), avere un server Linux tutto tuo con una VPS LXC, registrare domini, creare indirizzi email professionali e avviare un\'attività di hosting con l\'Hosting reseller. Tutto si ordina e si gestisce da un solo account KmerHosting.' },
      { question: 'Quale servizio devo scegliere?', answer: 'L\'Hosting condiviso va bene per la maggior parte dei siti: scegli il piano WordPress, PHP, Node.js, Python o Laravel in base alla tua tecnologia. Scegli una VPS LXC se ti servono accesso root e pieno controllo, l\'Email Hosting per caselle sul tuo dominio e l\'Hosting reseller per ospitare i tuoi clienti.' },
      { question: 'Come pago i miei servizi?', answer: 'I prezzi sono in USD e i piani partono da 1 $/mese. Paghi con il credito del tuo account, aggiunto con carta (Visa, Mastercard), PayPal o Mobile Money. Ordini e rinnovi vengono pagati con quel credito e ogni pagamento ha fattura e ricevuta nella dashboard.' },
      { question: 'C\'è un dominio gratuito o uno sconto per periodi più lunghi?', answer: 'I piani annuali a pagamento dell’Hosting condiviso includono un dominio gratuito per il primo anno, da richiedere all’ordine o più tardi dalla dashboard. Sull’Hosting condiviso non ci sono sconti per periodi più lunghi: il prezzo mensile è lo stesso per 1, 3, 6 o 12 mesi. Il Reseller Hosting offre il 5% (3 mesi), il 10% (6 mesi) e il 15% (12 mesi) di sconto.' },
      { question: 'Posso ottenere un rimborso?', answer: 'I nuovi abbonamenti di Hosting condiviso hanno una garanzia soddisfatti o rimborsati di 30 giorni, alle condizioni della Politica di rimborso. Anche il primo VPS Hosting (LXC) a pagamento di un account può essere rimborsato, come credito sull’account, se lo chiedi entro 72 ore dal pagamento. Se il pagamento di un servizio non va a buon fine, l\'importo torna subito sul tuo credito.' },
      { question: 'Dove gestisco servizi e rinnovi?', answer: 'Nella dashboard KmerHosting: ordini, credito, fatture, rinnovi, rinnovo automatico e chiavi API sono in un unico posto. Da lì apri cPanel o DirectAdmin, la tua VPS LXC, le caselle email e le impostazioni dei domini.' },
    ],
    readyTitle: 'Pronto per iniziare?', readyText: 'Scegli un servizio oppure crea subito il tuo account e ordina quando sei pronto.', chooseService: 'Scegli un servizio', register: 'Registrati',
  },
  ko: {
    needHelp: '도움이 필요하신가요?', commonQuestions: '자주 묻는 질문.', faqIntro: '서비스 선택이 어렵다면 선택, 이전 및 설정을 도와드립니다.',
    faq: [
      { question: 'KmerHosting로 무엇을 할 수 있나요?', answer: '공유 호스팅(DirectAdmin 또는 cPanel)에서 웹사이트와 애플리케이션을 호스팅하고, LXC VPS로 나만의 Linux 서버를 운영하고, 도메인을 등록하고, 전문 이메일 주소를 만들고, 리셀러 호스팅으로 호스팅 사업을 시작할 수 있습니다. 모든 서비스는 하나의 KmerHosting 계정에서 주문하고 관리합니다.' },
      { question: '어떤 서비스를 선택해야 하나요?', answer: '대부분의 웹사이트에는 공유 호스팅이 적합합니다. 사용하는 기술에 맞춰 WordPress, PHP, Node.js, Python 또는 Laravel 호스팅을 선택하세요. root 권한과 완전한 제어가 필요하면 LXC VPS, 내 도메인의 메일함이 필요하면 이메일 호스팅, 내 고객을 호스팅하려면 리셀러 호스팅을 선택하세요.' },
      { question: '서비스 요금은 어떻게 결제하나요?', answer: '가격은 USD 기준이며 요금제는 월 $1부터 시작합니다. 카드(Visa, Mastercard), PayPal 또는 Mobile Money로 충전한 계정 크레딧으로 결제합니다. 주문과 갱신은 이 크레딧으로 결제되며, 모든 결제의 청구서와 영수증은 대시보드에서 확인할 수 있습니다.' },
      { question: '무료 도메인이나 장기 결제 할인이 있나요?', answer: '공유 호스팅의 연간 유료 요금제에는 첫해 무료 도메인 1개가 포함되며, 주문 시 또는 나중에 대시보드에서 신청할 수 있습니다. 공유 호스팅에는 장기 결제 할인이 없어, 1개월·3개월·6개월·12개월 모두 월 요금이 같습니다. 리셀러 호스팅은 3개월 5%, 6개월 10%, 12개월 15% 할인됩니다.' },
      { question: '환불받을 수 있나요?', answer: '신규 공유 호스팅 구독에는 환불 정책 조건에 따른 30일 환불 보장이 적용됩니다. 계정의 첫 유료 VPS Hosting (LXC)도 결제 후 72시간 이내에 요청하면 계정 크레딧으로 환불받을 수 있습니다. 서비스 결제가 실패하면 금액은 바로 계정 크레딧으로 돌아갑니다.' },
      { question: '서비스와 갱신은 어디에서 관리하나요?', answer: 'KmerHosting 대시보드에서 주문, 크레딧, 청구서, 갱신, 자동 갱신, API 키를 한곳에서 관리합니다. 그곳에서 cPanel 또는 DirectAdmin, VPS Hosting (LXC), 메일함, 도메인 설정을 열 수 있습니다.' },
    ],
    readyTitle: '시작할 준비가 되셨나요?', readyText: '서비스를 선택하거나 지금 계정을 만들고 준비되면 주문하세요.', chooseService: '서비스 선택', register: '회원가입',
  },
  tr: {
    needHelp: 'Yardıma mı ihtiyacınız var?', commonQuestions: 'Sık sorulan sorular.', faqIntro: 'Hizmet seçerken yardıma mı ihtiyacınız var? Seçim, taşıma ve kurulumda yardımcı olabiliriz.',
    faq: [
      { question: 'KmerHosting ile neler yapabilirim?', answer: 'Paylaşımlı Hosting\'de (DirectAdmin veya cPanel) web siteleri ve uygulamalar barındırabilir, VPS Hosting (LXC) ile kendi Linux sunucunuzu çalıştırabilir, alan adı kaydedebilir, profesyonel e-posta adresleri oluşturabilir ve Bayi Hosting ile kendi hosting işinizi başlatabilirsiniz. Her şey tek bir KmerHosting hesabından sipariş edilir ve yönetilir.' },
      { question: 'Hangi hizmeti seçmeliyim?', answer: 'Çoğu web sitesi için Paylaşımlı Hosting uygundur: teknolojinize göre WordPress, PHP, Node.js, Python veya Laravel hosting seçin. Root erişimi ve tam kontrol gerekiyorsa LXC VPS, kendi alan adınızda posta kutuları için Email Hosting, kendi müşterilerinizi barındırmak için Bayi Hosting seçin.' },
      { question: 'Hizmetlerimi nasıl öderim?', answer: 'Fiyatlar USD cinsindendir ve planlar aylık 1 $’dan başlar. Kart (Visa, Mastercard), PayPal veya Mobile Money ile eklediğiniz hesap bakiyenizle ödersiniz. Siparişler ve yenilemeler bu bakiyeden ödenir; her ödemenin faturası ve makbuzu panelinizde bulunur.' },
      { question: 'Ücretsiz alan adı veya uzun dönem indirimi var mı?', answer: 'Paylaşımlı Hosting’in ücretli yıllık planlarında ilk yıl için sipariş sırasında veya daha sonra panelden alabileceğiniz bir ücretsiz alan adı bulunur. Paylaşımlı Hosting’de daha uzun dönem için indirim yoktur: aylık fiyat 1, 3, 6 veya 12 ay için aynıdır. Bayi Hosting ise 3 ayda %5, 6 ayda %10 ve 12 ayda %15 indirim sunar.' },
      { question: 'Para iadesi alabilir miyim?', answer: 'Yeni Paylaşımlı Hosting abonelikleri, İade Politikası koşullarına göre 30 günlük para iade garantisine sahiptir. Bir hesabın ilk ücretli VPS Hosting (LXC) hizmeti de, ödemeden sonraki 72 saat içinde isterseniz hesap kredisi olarak iade edilebilir. Bir hizmet ödemesi başarısız olursa tutar doğrudan hesap bakiyenize geri döner.' },
      { question: 'Hizmetlerimi ve yenilemelerimi nerede yönetirim?', answer: 'KmerHosting Panelinde: siparişler, bakiye, faturalar, yenilemeler, otomatik yenileme ve API anahtarları tek bir yerdedir. Oradan cPanel veya DirectAdmin\'i, VPS Hosting (LXC)\'inizi, posta kutularınızı ve alan adı ayarlarınızı açarsınız.' },
    ],
    readyTitle: 'Başlamaya hazır mısınız?', readyText: 'Bir hizmet seçin veya hesabınızı şimdi oluşturup hazır olduğunuzda sipariş verin.', chooseService: 'Hizmet seç', register: 'Kayıt ol',
  },
  vi: {
    needHelp: 'Cần trợ giúp?', commonQuestions: 'Câu hỏi thường gặp.', faqIntro: 'Cần trợ giúp chọn dịch vụ? Chúng tôi có thể hỗ trợ lựa chọn, di chuyển và thiết lập.',
    faq: [
      { question: 'Tôi có thể làm gì với KmerHosting?', answer: 'Lưu trữ website và ứng dụng trên Shared Hosting (DirectAdmin hoặc cPanel), chạy máy chủ Linux riêng với LXC VPS, đăng ký tên miền, tạo email chuyên nghiệp và bắt đầu kinh doanh hosting với Reseller Hosting. Mọi thứ được đặt mua và quản lý từ một tài khoản KmerHosting.' },
      { question: 'Tôi nên chọn dịch vụ nào?', answer: 'Shared Hosting phù hợp với hầu hết website: chọn gói WordPress, PHP, Node.js, Python hoặc Laravel theo công nghệ của bạn. Chọn LXC VPS khi cần quyền root và toàn quyền kiểm soát, Email Hosting cho hộp thư trên tên miền riêng, và Reseller Hosting để lưu trữ cho khách hàng của bạn.' },
      { question: 'Tôi thanh toán dịch vụ như thế nào?', answer: 'Giá tính bằng USD và các gói bắt đầu từ $1/tháng. Bạn thanh toán bằng số dư tài khoản, nạp qua thẻ (Visa, Mastercard), PayPal hoặc Mobile Money. Đơn hàng và gia hạn được trả từ tín dụng đó, và mỗi khoản thanh toán đều có hóa đơn và biên lai trong bảng điều khiển.' },
      { question: 'Có tên miền miễn phí hoặc giảm giá khi trả dài hạn không?', answer: 'Gói năm trả phí của Shared Hosting kèm một tên miền miễn phí cho năm đầu tiên, có thể nhận khi đặt mua hoặc sau đó trong bảng điều khiển. Shared Hosting không giảm giá khi trả dài hạn: giá hằng tháng như nhau cho 1, 3, 6 hay 12 tháng. Reseller Hosting giảm 5% (3 tháng), 10% (6 tháng) và 15% (12 tháng).' },
      { question: 'Tôi có được hoàn tiền không?', answer: 'Các gói Shared Hosting mới có bảo đảm hoàn tiền trong 30 ngày theo điều kiện của Chính sách hoàn tiền. VPS Hosting (LXC) trả phí đầu tiên của một tài khoản cũng có thể được hoàn tiền dưới dạng tín dụng tài khoản nếu bạn yêu cầu trong vòng 72 giờ sau khi thanh toán. Nếu thanh toán một dịch vụ thất bại, số tiền được trả ngay về tín dụng tài khoản của bạn.' },
      { question: 'Tôi quản lý dịch vụ và gia hạn ở đâu?', answer: 'Trong bảng điều khiển KmerHosting: đơn hàng, tín dụng, hóa đơn, gia hạn, tự động gia hạn và khóa API nằm ở một nơi. Từ đó bạn mở cPanel hoặc DirectAdmin, VPS Hosting (LXC), hộp thư và cài đặt tên miền.' },
    ],
    readyTitle: 'Sẵn sàng bắt đầu?', readyText: 'Chọn một dịch vụ, hoặc tạo tài khoản ngay và đặt hàng khi bạn sẵn sàng.', chooseService: 'Chọn dịch vụ', register: 'Đăng ký',
  },
  ur: {
    needHelp: 'مدد چاہیے؟', commonQuestions: 'عام سوالات۔', faqIntro: 'سروس منتخب کرنے میں مدد چاہیے؟ ہم انتخاب، مائیگریشن اور سیٹ اپ میں مدد کر سکتے ہیں۔',
    faq: [
      { question: 'میں KmerHosting کے ساتھ کیا کر سکتا ہوں؟', answer: 'شیئرڈ ہوسٹنگ (DirectAdmin یا cPanel) پر ویب سائٹس اور ایپلیکیشنز ہوسٹ کریں، VPS Hosting (LXC) پر اپنا Linux سرور چلائیں، ڈومین رجسٹر کریں، پیشہ ورانہ ای میل بنائیں اور ری سیلر ہوسٹنگ کے ساتھ اپنا ہوسٹنگ کاروبار شروع کریں۔ سب کچھ ایک ہی KmerHosting اکاؤنٹ سے آرڈر اور منظم ہوتا ہے۔' },
      { question: 'مجھے کون سی سروس منتخب کرنی چاہیے؟', answer: 'زیادہ تر ویب سائٹس کے لیے شیئرڈ ہوسٹنگ موزوں ہے: اپنی ٹیکنالوجی کے مطابق WordPress، PHP، Node.js، Python یا Laravel ہوسٹنگ منتخب کریں۔ root رسائی اور مکمل کنٹرول کے لیے LXC VPS، اپنے ڈومین پر میل باکس کے لیے ای میل ہوسٹنگ، اور اپنے کلائنٹس کو ہوسٹ کرنے کے لیے ری سیلر ہوسٹنگ منتخب کریں۔' },
      { question: 'میں اپنی سروسز کی ادائیگی کیسے کروں؟', answer: 'قیمتیں USD میں ہیں اور پلان $1 ماہانہ سے شروع ہوتے ہیں۔ آپ اپنے اکاؤنٹ کریڈٹ سے ادائیگی کرتے ہیں، جو کارڈ (Visa، Mastercard)، PayPal یا Mobile Money سے شامل کیا جاتا ہے۔ آرڈرز اور تجدید اسی کریڈٹ سے ادا ہوتی ہیں، اور ہر ادائیگی کی انوائس اور رسید ڈیش بورڈ میں موجود ہوتی ہے۔' },
      { question: 'کیا مفت ڈومین یا طویل مدت پر رعایت ملتی ہے؟', answer: 'شیئرڈ ہوسٹنگ کے سالانہ ادا شدہ پلانز میں پہلے سال کے لیے ایک مفت ڈومین شامل ہے جو آرڈر کے وقت یا بعد میں ڈیش بورڈ سے حاصل کیا جا سکتا ہے۔ شیئرڈ ہوسٹنگ پر طویل مدت کی کوئی رعایت نہیں ہے: 1، 3، 6 یا 12 ماہ کے لیے ماہانہ قیمت یکساں رہتی ہے۔ ریسیلر ہوسٹنگ پر 5% (3 ماہ)، 10% (6 ماہ) اور 15% (12 ماہ) رعایت ملتی ہے۔' },
      { question: 'کیا مجھے رقم واپس مل سکتی ہے؟', answer: 'نئی شیئرڈ ہوسٹنگ سبسکرپشنز پر ریفنڈ پالیسی کی شرائط کے مطابق 30 دن کی منی بیک گارنٹی ہے۔ کسی اکاؤنٹ کے پہلے بامعاوضہ VPS Hosting (LXC) کی رقم بھی اکاؤنٹ کریڈٹ کے طور پر واپس مل سکتی ہے، اگر آپ ادائیگی کے 72 گھنٹوں کے اندر درخواست کریں۔ اگر کسی سروس کی ادائیگی ناکام ہو جائے تو رقم براہ راست آپ کے اکاؤنٹ کریڈٹ میں واپس آ جاتی ہے۔' },
      { question: 'میں اپنی سروسز اور تجدید کہاں منظم کروں؟', answer: 'KmerHosting ڈیش بورڈ میں: آرڈرز، کریڈٹ، انوائسز، تجدید، خودکار تجدید اور API کیز ایک ہی جگہ ہیں۔ وہیں سے آپ cPanel یا DirectAdmin، اپنا LXC VPS، میل باکسز اور ڈومین سیٹنگز کھولتے ہیں۔' },
    ],
    readyTitle: 'شروع کرنے کے لیے تیار ہیں؟', readyText: 'ایک سروس منتخب کریں، یا ابھی اپنا اکاؤنٹ بنائیں اور تیار ہونے پر آرڈر کریں۔', chooseService: 'سروس منتخب کریں', register: 'رجسٹر کریں',
  },
  nl: {
    needHelp: 'Hulp nodig?', commonQuestions: 'Veelgestelde vragen.', faqIntro: 'Hulp nodig bij het kiezen van een dienst? We kunnen helpen met selectie, migratie en configuratie.',
    faq: [
      { question: 'Wat kan ik doen met KmerHosting?', answer: 'Websites en applicaties hosten op Shared Hosting (DirectAdmin of cPanel), een eigen Linux-server draaien op een LXC VPS, domeinen registreren, professionele e-mailadressen aanmaken en een eigen hostingbedrijf starten met Reseller Hosting. Alles bestel en beheer je vanuit één KmerHosting-account.' },
      { question: 'Welke dienst moet ik kiezen?', answer: 'Shared Hosting past bij de meeste websites: kies WordPress-, PHP-, Node.js-, Python- of Laravel-hosting afhankelijk van je techniek. Kies een LXC VPS als je root-toegang en volledige controle nodig hebt, Email Hosting voor mailboxen op je eigen domein en Reseller Hosting om je eigen klanten te hosten.' },
      { question: 'Hoe betaal ik mijn diensten?', answer: 'De prijzen zijn in USD en pakketten beginnen bij $1/maand. U betaalt met uw accounttegoed, dat u toevoegt met een kaart (Visa, Mastercard), PayPal of Mobile Money. Bestellingen en verlengingen worden met dat tegoed betaald, en bij elke betaling staan een factuur en een bon in je dashboard.' },
      { question: 'Krijg ik een gratis domein of korting bij langere looptijd?', answer: 'Betaalde jaarpakketten van Shared Hosting bevatten één gratis domein voor het eerste jaar, dat je bij de bestelling of later in het dashboard claimt. Op Shared Hosting is er geen korting voor langere looptijden: de maandprijs is gelijk voor 1, 3, 6 of 12 maanden. Reseller Hosting biedt 5% (3 maanden), 10% (6 maanden) en 15% (12 maanden) korting.' },
      { question: 'Kan ik mijn geld terugkrijgen?', answer: 'Nieuwe Shared Hosting-abonnementen hebben een geld-terug-garantie van 30 dagen, volgens de voorwaarden van het terugbetalingsbeleid. De eerste betaalde VPS Hosting (LXC) van een account kan ook worden terugbetaald als accounttegoed, als u dit binnen 72 uur na de betaling aanvraagt. Mislukt de betaling van een dienst, dan gaat het bedrag direct terug naar je tegoed.' },
      { question: 'Waar beheer ik mijn diensten en verlengingen?', answer: 'In het KmerHosting-dashboard: bestellingen, tegoed, facturen, verlengingen, automatische verlenging en API-sleutels op één plek. Van daaruit open je cPanel of DirectAdmin, je LXC VPS, je mailboxen en je domeininstellingen.' },
    ],
    readyTitle: 'Klaar om te beginnen?', readyText: 'Kies een dienst, of maak nu je account aan en bestel wanneer je er klaar voor bent.', chooseService: 'Kies een dienst', register: 'Registreren',
  },
  pl: {
    needHelp: 'Potrzebujesz pomocy?', commonQuestions: 'Częste pytania.', faqIntro: 'Potrzebujesz pomocy w wyborze usługi? Pomożemy w wyborze, migracji i konfiguracji.',
    faq: [
      { question: 'Co mogę robić z KmerHosting?', answer: 'Hostować strony i aplikacje na Hostingu współdzielonym (DirectAdmin lub cPanel), uruchomić własny serwer Linux na LXC VPS, rejestrować domeny, tworzyć profesjonalne adresy e-mail i założyć własny biznes hostingowy z Hostingiem resellerskim. Wszystko zamawiasz i zarządzasz z jednego konta KmerHosting.' },
      { question: 'Którą usługę wybrać?', answer: 'Hosting współdzielony wystarczy większości stron: wybierz hosting WordPress, PHP, Node.js, Python lub Laravel zgodnie ze swoją technologią. Wybierz LXC VPS, jeśli potrzebujesz dostępu root i pełnej kontroli, Email Hosting dla skrzynek we własnej domenie, a Hosting resellerski, aby hostować własnych klientów.' },
      { question: 'Jak płacić za usługi?', answer: 'Ceny podano w USD, a plany zaczynają się od 1 $/miesiąc. Płacisz środkami z konta, dodanymi kartą (Visa, Mastercard), przez PayPal lub Mobile Money. Zamówienia i odnowienia są opłacane z tych środków, a każda płatność ma fakturę i potwierdzenie w panelu.' },
      { question: 'Czy jest darmowa domena lub rabat za dłuższy okres?', answer: 'Płatne plany roczne hostingu współdzielonego obejmują jedną darmową domenę na pierwszy rok, którą odbierzesz przy zamówieniu lub później w panelu. Hosting współdzielony nie ma rabatu za dłuższy okres: cena miesięczna jest taka sama za 1, 3, 6 lub 12 miesięcy. Hosting dla resellerów daje rabat 5% (3 miesiące), 10% (6 miesięcy) i 15% (12 miesięcy).' },
      { question: 'Czy mogę otrzymać zwrot pieniędzy?', answer: 'Nowe subskrypcje Hostingu współdzielonego mają 30-dniową gwarancję zwrotu pieniędzy na warunkach Polityki zwrotów. Za pierwszy płatny VPS Hosting (LXC) na koncie także można otrzymać zwrot w postaci środków na koncie, jeśli poprosisz o niego w ciągu 72 godzin od płatności. Jeśli płatność za usługę się nie powiedzie, kwota od razu wraca na saldo konta.' },
      { question: 'Gdzie zarządzam usługami i odnowieniami?', answer: 'W panelu KmerHosting: zamówienia, saldo, faktury, odnowienia, automatyczne odnawianie i klucze API są w jednym miejscu. Stamtąd otwierasz cPanel lub DirectAdmin, swój LXC VPS, skrzynki pocztowe i ustawienia domen.' },
    ],
    readyTitle: 'Gotowy, aby zacząć?', readyText: 'Wybierz usługę lub załóż konto już teraz i zamów, gdy będziesz gotowy.', chooseService: 'Wybierz usługę', register: 'Zarejestruj się',
  },
  fa: {
    needHelp: 'کمک می‌خواهید؟', commonQuestions: 'پرسش‌های رایج.', faqIntro: 'برای انتخاب سرویس کمک می‌خواهید؟ در انتخاب، مهاجرت و راه‌اندازی همراه شما هستیم.',
    faq: [
      { question: 'با KmerHosting چه کارهایی می‌توانم انجام دهم؟', answer: 'میزبانی وب‌سایت‌ها و برنامه‌ها روی هاست اشتراکی (DirectAdmin یا cPanel)، اجرای سرور Linux شخصی با LXC VPS، ثبت دامنه، ساخت ایمیل حرفه‌ای و راه‌اندازی کسب‌وکار میزبانی با هاست نمایندگی. همه‌چیز از یک حساب KmerHosting سفارش داده و مدیریت می‌شود.' },
      { question: 'کدام سرویس را انتخاب کنم؟', answer: 'هاست اشتراکی برای بیشتر وب‌سایت‌ها مناسب است: بسته به فناوری خود هاست WordPress، PHP، Node.js، Python یا Laravel را انتخاب کنید. اگر به دسترسی root و کنترل کامل نیاز دارید LXC VPS، برای صندوق‌های پست روی دامنه خودتان میزبانی ایمیل، و برای میزبانی مشتریان خود هاست نمایندگی را انتخاب کنید.' },
      { question: 'هزینه سرویس‌ها را چگونه پرداخت کنم؟', answer: 'قیمت‌ها به دلار آمریکا هستند و پلن‌ها از ماهی ۱ دلار شروع می‌شوند. از اعتبار حساب خود پرداخت می‌کنید که با کارت (Visa یا Mastercard)، PayPal یا Mobile Money اضافه می‌شود. سفارش‌ها و تمدیدها از همین اعتبار پرداخت می‌شوند و هر پرداخت در داشبورد فاکتور و رسید دارد.' },
      { question: 'آیا دامنه رایگان یا تخفیف برای دوره‌های طولانی‌تر وجود دارد؟', answer: 'طرح‌های سالانهٔ پولی هاست اشتراکی یک دامنهٔ رایگان برای سال اول دارند که هنگام سفارش یا بعداً از داشبورد قابل دریافت است. هاست اشتراکی برای دوره‌های طولانی‌تر تخفیف ندارد: قیمت ماهانه برای 1، 3، 6 یا 12 ماه یکسان است. هاست نمایندگی (Reseller) ۵٪ (3 ماه)، ۱۰٪ (6 ماه) و ۱۵٪ (12 ماه) تخفیف دارد.' },
      { question: 'آیا می‌توانم بازپرداخت دریافت کنم؟', answer: 'اشتراک‌های جدید هاست اشتراکی طبق شرایط سیاست بازپرداخت، ضمانت بازگشت وجه ۳۰ روزه دارند. هزینه نخستین VPS Hosting (LXC) پولی هر حساب نیز، اگر ظرف ۷۲ ساعت پس از پرداخت درخواست دهید، به‌صورت اعتبار حساب بازگردانده می‌شود. اگر پرداخت یک سرویس ناموفق باشد، مبلغ مستقیماً به اعتبار حساب شما بازمی‌گردد.' },
      { question: 'سرویس‌ها و تمدیدها را کجا مدیریت کنم؟', answer: 'در داشبورد KmerHosting: سفارش‌ها، اعتبار، فاکتورها، تمدیدها، تمدید خودکار و کلیدهای API در یک جا هستند. از همان‌جا cPanel یا DirectAdmin، VPS Hosting (LXC)، صندوق‌های پست و تنظیمات دامنه را باز می‌کنید.' },
    ],
    readyTitle: 'آماده شروع هستید؟', readyText: 'یک سرویس انتخاب کنید یا همین حالا حساب خود را بسازید و هر وقت آماده بودید سفارش دهید.', chooseService: 'انتخاب سرویس', register: 'ثبت‌نام',
  },
}

export function homeExtraCopy(locale: KmerLocale): HomeExtraCopy {
  return copies[locale] ?? copies.en
}
