// English FAQ content, shared by the FAQ page (with its FAQPage structured data) and /llms-full.txt.
// Translations replace these strings by position through lib/i18n/faq.json.
export const faqGroups = [
  {
    title: 'Getting started',
    description: 'What KmerHosting offers and how to begin.',
    items: [
      ['What does KmerHosting offer?', 'Shared Hosting on DirectAdmin or cPanel (Standard, PHP, WordPress, Node.js, Python and Laravel plans), Free VPS and Free Hosting (when places are available), DirectAdmin Reseller Hosting, VPS Hosting (LXC), Database Hosting (PostgreSQL, MariaDB, MongoDB, Redis or SQLite), domain registration and transfers, and professional Email Hosting. VPS Hosting (KVM) is out of stock and not open to new orders at the moment; bare-metal servers are coming soon and cannot be ordered yet. Free SSL certificates are included with every hosting plan and VPS.'],
      ['Do I need a separate account for each service?', 'No. One KmerHosting account gives access to every service. You order, pay, renew and open each service from the KmerHosting Dashboard at dash.kmerhosting.com, and the same sign-in opens the LXC VPS portal.'],
      ['Which service should I choose?', 'Shared Hosting suits most websites: pick WordPress, PHP, Node.js, Python or Laravel hosting to match your stack. Choose LXC VPS when you need root access and full control of a Linux server, Email Hosting for mailboxes on your own domain, and Reseller Hosting to host your own clients under your brand.'],
      ['Is there a free plan?', 'Yes, when places are available. The Free VPS is a small Linux server (1 vCPU, 256 MB of RAM, 3 GB of disk), one per account, on request. Free indefinitely. After 7 days without use, your VPS is stopped. Its data is kept, and you can start it again at any time, free of charge. If it stays unused for 30 more days, it is deleted with its data. You can then request a new Free VPS. Free Hosting is a small DirectAdmin plan (1 GB, one website, two email accounts and one database), one per account. Free indefinitely. It becomes inactive after 30 days without use. You can reactivate it with one click. Paid Shared Hosting plans start at $2.49 a month.'],
      ['Can I try cPanel, DirectAdmin or webmail before ordering?', 'Yes. The cPanel and DirectAdmin service pages link to the vendors’ demo panels, with the DirectAdmin credentials shown next to the link, and the Email Hosting page links to a demo mailbox. You can also ask support for a guided demo.'],
      ['Can you move my existing website to KmerHosting?', 'Yes. Free assisted migration is available for eligible Shared Hosting accounts. Ask for it with the form at kmerhosting.com/migrate, so the team can check compatibility before moving your files, databases and email.'],
    ],
  },
  {
    title: 'Shared and Reseller Hosting',
    description: 'Plans, control panels, domains and resources.',
    items: [
      ['Should I choose DirectAdmin or cPanel?', 'Both run on CloudLinux with LiteSpeed Enterprise. DirectAdmin plans cost less and offer Standard, PHP and WordPress hosting. cPanel is the more widely known panel and is the only one with dedicated Node.js, Python and Laravel plans.'],
      ['Are WordPress and Laravel preinstalled?', 'Yes on their dedicated plans. WordPress plans include WordPress preinstallation on DirectAdmin and cPanel. Laravel Hosting is cPanel-only and includes Laravel preinstallation and Composer CLI access.'],
      ['Can I use a domain I already own?', 'Yes. Choose “Domain I own” when ordering. The dashboard shows the nameservers, or the A record and server IP, to set at your current registrar, and a Check DNS button confirms when the domain points to KmerHosting. DNS changes can take up to 24–48 hours to propagate.'],
      ['Is SSL included?', 'Yes. Shared Hosting includes free SSL certificates: AutoSSL on cPanel plans and SSL certificate management on DirectAdmin plans.'],
      ['What if I need more storage?', 'Paid Shared Hosting plans can add extra storage from the dashboard, 30 GB at a time for $1.00 a month, up to 300 GB. The first charge is prorated to your renewal date, and automatic renewal must be on.'],
      ['Can I change plan later?', 'Yes, you can upgrade within the same plan family from the dashboard. Moving between families (for example from WordPress to Node.js) or between DirectAdmin and cPanel requires a support review.'],
      ['What is Reseller Hosting?', 'DirectAdmin Reseller Hosting lets you create 15, 30, 80, 100 or unlimited DirectAdmin accounts, depending on the plan, for your own clients, fully white-labeled, with Imunify360 protection, free SSL, Softaculous and JetBackup backups. Plans start at $4.99 a month.'],
    ],
  },
  {
    title: 'VPS',
    description: 'Linux servers with root access.',
    items: [
      ['What is an LXC VPS?', 'A lightweight Linux server with full root and SSH access, AMD EPYC CPUs, NVMe-backed storage, snapshots and a browser terminal. Plans start at $1.00 a month and servers are hosted in France, Europe. You deploy and manage them from lxc.kmerhosting.com with your KmerHosting account.'],
      ['What is the difference between VPS Hosting (LXC) and VPS Hosting (KVM)?', 'LXC uses lightweight Linux containers that start fast and cost less, which suits most web apps, bots and APIs. KVM provides full virtual-machine isolation with your own kernel; it is currently out of stock and existing KVM services remain manageable from the dashboard.'],
      ['Does my VPS have its own IPv4 address?', 'VPS Hosting (LXC) uses a public IPv4 shared with other servers, with ports reserved for your VPS. Every VPS has one port for SSH, and paid plans add 5 to 30 extra ports. Your websites stay reachable on ports 80 and 443 through your domain. We do not sell dedicated IPv4 addresses at the moment.'],
      ['How much does it cost to upgrade my VPS plan?', 'You can upgrade directly from your dashboard, with no migration fee. Between paid plans, you pay only the price difference for the time left in your current period. For example, if you move from 4 GB to 8 GB of RAM halfway through the month, you pay half of the monthly price difference. Your renewal date stays the same, and the next renewal is at the price of the new plan.'],
      ['Can I have backups of my VPS?', 'Yes, as a paid option on paid VPS Hosting (LXC) plans. It costs 20% of the plan price, with a minimum of $1.00 a month. One automatic backup is made every day and kept for 7 days, and you can start one manual backup every 24 hours. A restore replaces the files of the server with those of the backup. Backups are encrypted and, for now, stored on the same host as the server, so keep your own copy of important data somewhere else.'],
      ['Can I add storage to my VPS?', 'Yes, on paid plans: 30 to 300 GB, at $1.00 a month for each 30 GB. Choose it when you order, or add it later from the server page. It renews with the server and cannot be removed later. Promo codes reduce the plan price only.'],
      ['What can I do if my VPS does not start?', 'On paid plans, start rescue mode in the Settings tab of the server, free of charge. The server stops, and a small temporary system opens its disk in the web terminal, without network access, so that you can repair your files. Rescue mode ends by itself after 4 hours and the server starts again.'],
    ],
  },
  {
    title: 'Domains and email',
    description: 'Names, DNS and professional mailboxes.',
    items: [
      ['Where do I register or transfer a domain?', 'In the KmerHosting Dashboard under Domains: search for a name, register or transfer it, then manage renewals, nameservers and DNS records in the same place. You can check availability for up to 20 domains at once.'],
      ['Is KmerHosting an ICANN-accredited registrar?', 'KmerHosting domain services use DomainNameAPI, which is owned by Atak Domain. Atak Domain is the ICANN-accredited registrar (IANA 1601); KmerHosting is not presented as the accredited registrar.'],
      ['How do I get email on my own domain?', 'Order Email Hosting from the dashboard. Plans start at $1.99 a month and include mailboxes on your domain with Roundcube webmail, IMAP and SMTP, plus aliases, forwarding and auto-replies on larger plans. Shared Hosting plans also include email accounts.'],
    ],
  },
  {
    title: 'Billing and payments',
    description: 'Prices, account credit, renewals and refunds.',
    items: [
      ['How do I pay for my services?', 'Prices are in USD and plans start at $1/month. You pay from your account credit, added by card (Visa, Mastercard), PayPal or Mobile Money (Orange Money, MTN MoMo). Orders and renewals are then paid from that credit, so one balance covers every service.'],
      ['Are there discounts for longer billing periods?', 'No. Shared Hosting costs the same per month whether you pay for 1, 3, 6 or 12 months; there is no discount for longer billing periods. Yearly paid plans include one free first-year domain, which you can claim when ordering or later from Dashboard > Domains; using a domain you already own does not remove this benefit. Reseller Hosting does offer 5% off for 3 months, 10% for 6 months and 15% for 12 months.'],
      ['Can I turn off automatic renewal?', 'Yes. The Renewals page of the dashboard shows every renewal date and lets you switch automatic renewal on or off per service. Without automatic renewal, the service is not charged for the next period and ends when the paid period expires unless you renew it.'],
      ['Do prices increase at renewal?', 'Current Shared Hosting plans renew at the same price; there is no introductory price that jumps at renewal. Any special or legacy price shown on an existing service stays governed by that service record.'],
      ['Where are my invoices and receipts?', 'In the dashboard under Invoices and receipts. Every top-up and service payment has a document you can download as a PDF.'],
      ['Can I get a refund?', 'New Shared Hosting subscriptions come with a 30-day money-back guarantee; normal setup and evaluation use do not cancel it. The first paid VPS Hosting (LXC) of an account can also be refunded, as account credit, if you ask within 72 hours of the payment. If a service payment fails, the amount goes straight back to your account credit. The Refund Policy lists the eligible services, the exclusions and how external refunds are paid.'],
    ],
  },
  {
    title: 'Developers',
    description: 'API, SDKs and AI assistants.',
    items: [
      ['Can I automate my account with an API?', 'Yes. The REST API at api.kmerhosting.com covers your account, services, domains and DNS, Email Hosting, Shared Hosting and LXC VPS. Create API keys with only the scopes you need in Dashboard > API keys, and keep them on your server. Official SDKs exist for TypeScript, Python, PHP, Java and Rust, plus a CLI.'],
      ['Can I manage KmerHosting from an AI assistant?', 'Yes. The official MCP server at mcp.kmerhosting.com lets assistants such as Claude, ChatGPT, Gemini or Cursor inspect and manage your services after you sign in with OAuth. Destructive, credential and billing actions can require explicit confirmation.'],
    ],
  },
  {
    title: 'Support and trust',
    description: 'Getting help, status and commitments.',
    items: [
      ['How can I get help?', 'Email support is available 24/7 (support@kmerhosting.com). Live chat is available Monday to Saturday, 8 AM to 9 PM (UTC). The Help Center and the documentation cover most tasks step by step. Never send passwords, card details or API keys in a message.'],
      ['Where can I check service status?', 'Use status.kmerhosting.com for current platform status and incident information.'],
      ['Are support response times guaranteed?', 'No, they are targets. We aim for a first reply within 4 hours when a paid service is down, 12 hours for technical and billing questions, and 24 hours for other requests and free offers. Time is counted Monday to Saturday, 8 AM to 9 PM (UTC).'],
      ['What SLA applies to my service?', 'We target 99.5% monthly availability for paid Shared Hosting, Reseller Hosting, VPS Hosting (LXC) and Email Hosting. If a paid service is below the target, you can ask for a credit of 10% to 50% of its monthly price within 30 days after the end of the month. Scheduled maintenance and issues outside our control are not counted. The SLA page has the details.'],
      ['Where is my data hosted?', 'Most KmerHosting services host customer data in Europe; LXC VPS servers are in France, Europe. Data location can still vary by product and provider, as described on the Infrastructure page.'],
      ['Is KmerHosting affiliated with KamerHosting?', 'No. KmerHosting is a cloud computing and web hosting company and its official website is kmerhosting.com. It is not affiliated with KamerHosting.'],
      ['Is KmerHosting SOC 2 Type II certified?', 'KmerHosting does not present itself as the holder of Supabase’s SOC 2 Type II certification. Selected KmerHosting backend services use Supabase infrastructure, and the certification statement shown on the site belongs to Supabase’s audited scope.'],
    ],
  },
]
