// Public demo environments a visitor can open before choosing a plan. cPanel and DirectAdmin
// are the vendors' own demos; the webmail demo is a KmerHosting mailbox that cannot send mail.

export type PanelDemo = {
  key: 'cpanel' | 'directadmin' | 'email'
  name: string
  href: string
  logo?: string
  credentials?: Array<{ label: string; value: string }>
}

const demos: Record<PanelDemo['key'], PanelDemo> = {
  cpanel: { key: 'cpanel', name: 'cPanel', href: 'https://trycpanel.net/', logo: '/platform-logos/cpanel.svg' },
  directadmin: {
    key: 'directadmin',
    name: 'DirectAdmin',
    href: 'https://demo.directadmin.com:2222/evo',
    logo: '/platform-logos/directadmin.svg',
    credentials: [
      { label: 'User account', value: 'demouser' },
      { label: 'Reseller account', value: 'demoreseller' },
      { label: 'Password', value: 'demo' },
    ],
  },
  email: {
    key: 'email',
    name: 'Webmail',
    href: 'https://mail.kmerhosting.com/webmail',
    credentials: [
      { label: 'Email', value: 'demo@kmerhosting.com' },
      { label: 'Password', value: 'KmerHostingDemo' },
    ],
  },
}

/** The demo that goes with a pricing group, matched on the group's title. */
export function panelDemoForGroup(groupTitle: string): PanelDemo | null {
  if (groupTitle === 'cPanel shared hosting plans') return demos.cpanel
  if (groupTitle === 'DirectAdmin shared hosting plans') return demos.directadmin
  if (groupTitle === 'Professional mailboxes') return demos.email
  return null
}
