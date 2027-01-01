import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage } from '@/components/legal-policy-page'
import { accountDeletionSections, accountDeletionEffectiveDate } from '@/lib/legal-policies'
import { localizedMetadata } from '@/lib/seo-metadata'

const title = 'Account deletion'
const description = 'How to delete your KmerHosting account and its data, in the app or on the web.'
const baseMetadata: Metadata = { title, description, alternates: { canonical: 'https://kmerhosting.com/account-deletion' }, openGraph: { title, description, url: 'https://kmerhosting.com/account-deletion', type: 'website' } }

const links = { web: 'https://dash.kmerhosting.com/?view=account', 'no-access': 'mailto:support@kmerhosting.com' }

export default function AccountDeletionPage() { return <LegalPolicyPage policy="accountDeletion" eyebrow="ACCOUNT" title={title} description={description} effectiveDate={accountDeletionEffectiveDate} sections={accountDeletionSections} links={links} contact={false} /> }

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('accountDeletion'))
}
