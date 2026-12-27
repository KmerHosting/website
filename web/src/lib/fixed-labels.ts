import labels from './i18n/fixed-labels.json'

// Short labels shared by many pages: skip link, breadcrumb, map regions, stock state.
const en = {
  skip: 'Skip to main content', breadcrumb: 'Breadcrumb', botCheck: 'Bot verification', clearSearch: 'Clear search input', others: 'Others',
  'us-west': 'US West', 'us-central': 'US Central', 'us-east': 'US East', americas: 'Americas', europe: 'Europe', asiaPacific: 'Asia Pacific',
  outOfStock: 'Out of stock', comingSoon: 'Coming soon', features: 'Features', bugFixes: 'Bug Fixes',
}

export type FixedLabels = typeof en

export function fixedLabels(locale: string): FixedLabels {
  return { ...en, ...(labels as Record<string, Partial<FixedLabels>>)[locale] }
}
