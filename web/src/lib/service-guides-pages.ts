// The guides of each service page, by catalog slug or page path. The Free VPS and Free Hosting
// pages have none on purpose.
const developer = ['da-a04', 'da-b03', 'da-b02']

export const guidePages: Record<string, readonly string[]> = {
  'php-hosting': ['da-b01', 'da-b06', 'da-b04', 'da-a02'],
  'shared-hosting-directadmin': ['da-a03', 'da-b05', 'da-a01'],
  'shared-hosting-cpanel': ['da-a03', 'da-a01'],
  'wordpress-hosting': ['da-c02', 'da-c03', 'da-c05'],
  '/shared-hosting': developer,
  '/vps-hosting': developer,
  'lxc-vps-hosting': developer,
  '/migrate': ['da-a06', 'da-b04', 'da-b07'],
}
