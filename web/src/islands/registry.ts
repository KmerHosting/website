// Interactive components the browser hydrates, by the name given to island() on the server.
// Each one is its own chunk, loaded only on pages that use it.
import type { Component } from 'solid-js'

type Loader = () => Promise<Component<any>>

export const islands: Record<string, Loader> = {
  SiteHeader: () => import('@/components/site-header').then((m) => m.SiteHeader),
  StatusSupport: () => import('@/components/status-support').then((m) => m.StatusSupport),
  StatusTools: () => import('@/components/status-tools').then((m) => m.StatusTools),
  PromoBanner: () => import('@/components/promo-banner').then((m) => m.PromoBanner),
  NewsletterSignup: () => import('@/components/newsletter-signup').then((m) => m.NewsletterSignup),
  DomainSearch: () => import('@/components/domain-search').then((m) => m.DomainSearch),
  PricingCatalog: () => import('@/components/pricing-catalog').then((m) => m.PricingCatalog),
  CatalogPricingSections: () => import('@/components/catalog-pricing-sections').then((m) => m.CatalogPricingSections),
  ProductWaitlistForm: () => import('@/components/product-waitlist-form').then((m) => m.ProductWaitlistForm),
  InvoiceVerification: () => import('@/components/invoice-verification').then((m) => m.InvoiceVerification),
  FaqExplorer: () => import('@/components/faq-explorer').then((m) => m.FaqExplorer),
  QuickStartCopy: () => import('@/components/quick-start-copy').then((m) => m.QuickStartCopy),
  ManualDownload: () => import('@/components/manual-download').then((m) => m.ManualDownload),
  AbuseReportForm: () => import('@/components/abuse-report-form').then((m) => m.AbuseReportForm),
  MigrateForm: () => import('@/components/migrate-form').then((m) => m.MigrateForm),
  AffiliateApplicationForm: () => import('@/components/affiliate-application-form').then((m) => m.AffiliateApplicationForm),
  PartnerApplicationForm: () => import('@/components/partner-application-form').then((m) => m.PartnerApplicationForm),
}
