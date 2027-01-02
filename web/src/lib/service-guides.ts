// The guides shown on a service page, with their title and address in the language of the page.
// service-guides.json is written by scripts/gen-service-guides.ts from the editorial folder.
import data from '@/lib/service-guides.json'
import type { KmerLocale } from '@/lib/locales'
import { guidePages } from '@/lib/service-guides-pages'

const guides = data as unknown as Record<string, Record<KmerLocale, [title: string, slug: string]>>

const headings: Record<KmerLocale, string> = {
  en: 'Guides',
  fr: 'Guides',
  es: 'Guías',
  pt: 'Guias',
  de: 'Anleitungen',
  "zh-Hans": '指南',
  "zh-Hant": '指南',
  ar: 'أدلة إرشادية',
  hi: 'गाइड',
  bn: 'গাইড',
  id: 'Panduan',
  ja: 'ガイド',
  ru: 'Руководства',
  it: 'Guide',
  ko: '가이드',
  tr: 'Rehberler',
  vi: 'Hướng dẫn',
  ur: 'رہنما مضامین',
  nl: 'Handleidingen',
  pl: 'Poradniki',
  fa: 'راهنماها',
  ta: 'வழிகாட்டிகள்',
  te: 'గైడ్‌లు',
  mr: 'मार्गदर्शक',
  gu: 'માર્ગદર્શિકાઓ',
  pa: 'ਗਾਈਡਾਂ',
}

export function guidesHeading(locale: KmerLocale) {
  return headings[locale]
}

export function serviceGuides(page: string, locale: KmerLocale) {
  const prefix = locale === 'en' ? '' : `/${locale}`
  return (guidePages[page] ?? []).map((id) => {
    const [title, slug] = guides[id][locale]
    return { title, href: `${prefix}/blog/articles/${slug}` }
  })
}

/** A short list for llms.txt: cost, choices, deployment, domain and migration. */
export function startingGuides() {
  return ['da-a01', 'da-a04', 'da-a03', 'da-b01', 'da-b07', 'da-a06'].map((id) => {
    const [title, slug] = guides[id].en
    return { title, href: `/blog/articles/${slug}` }
  })
}
