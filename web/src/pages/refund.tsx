import type { Metadata } from '@/seo/metadata'
import type { PolicySection } from '@/components/legal-policy-page'
import { policySeo, LegalPolicyPage } from '@/components/legal-policy-page'
import { refundEffectiveDate } from '@/lib/legal-policies'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Refund Policy',
  description: 'How KmerHosting handles automatic account-credit refunds, eligible refund requests and external refund methods.',
  alternates: { canonical: 'https://kmerhosting.com/refund' },
  openGraph: {
    title: 'Refund Policy',
    description: 'How KmerHosting handles automatic account-credit refunds, eligible refund requests and external refund methods.',
    url: 'https://kmerhosting.com/refund',
    type: 'website',
  },
}

const refundSections: PolicySection[] = [
  {
    id: 'overview',
    title: '1. What this policy covers',
    paragraphs: [
      `This Refund Policy explains how KmerHosting handles failed service payments, account-credit restorations, refund requests, cancellations, and external payouts. It applies together with the relevant order, service description, registrar or provider rules, payment-provider requirements, and any mandatory consumer rights that apply in your location.`,
      `KmerHosting offers a 30-day money-back guarantee for eligible new Shared Hosting subscriptions, including DirectAdmin and cPanel standard or application-focused plans, subject to the requirements and exclusions below. Email Hosting, domains, reseller hosting, dedicated servers, licenses, add-ons and custom services are not covered unless the applicable order expressly states otherwise. The first paid VPS Hosting (LXC) of an account has its own 72-hour rule, described in section 3. Renewals and other VPS are not covered.`,
    ],
  },
  {
    id: 'automatic-credit',
    title: '2. Automatic refunds after a failed service payment',
    paragraphs: [
      `When a supported service payment is deducted from your KmerHosting account credit but the purchase, renewal, provisioning, or provider-side transaction fails, the amount charged for that failed service payment is automatically returned to your available KmerHosting account balance after the failure is recorded by the platform. No separate refund request is required for this internal credit restoration.`,
      `The restored amount remains available in your KmerHosting account and can be used for other supported services. An automatic account-credit restoration is not the same as an external payout to a bank account, Mobile Money account, or payment card.`,
    ],
  },
  {
    id: 'eligibility',
    title: '3. When an additional refund may apply',
    paragraphs: [
      `For an eligible new Shared Hosting subscription, you may request a refund within 30 calendar days after the initial service activation under the 30-day money-back guarantee. The request must be submitted by the account holder to billing@kmerhosting.com before the 30-day period expires. Normal provisioning, configuration and ordinary use of an eligible hosting account for evaluation do not by themselves cancel this 30-day guarantee.`,
      `We may also approve a full or partial refund, account credit, replacement, or another appropriate remedy when a qualifying service was not delivered as agreed, a duplicate payment is confirmed, another advertised service guarantee applies, or a mandatory consumer right requires a remedy. Eligibility is assessed according to the service, billing period, usage, cause of the issue, and applicable terms.`,
      `VPS Hosting (LXC): for the first paid VPS of your account, you may request a refund within 72 hours of the payment, from Invoices and receipts in the dashboard. The refund is the amount you really paid, after discounts, returned as KmerHosting account credit. It is never paid to a card, a bank account or Mobile Money, so sections 6 and 7 do not apply to it. After approval, the server is stopped and then deleted with its data.`,
      `This VPS refund is available once per account. An upgrade from the Free VPS to a paid plan counts as the first paid VPS. Renewals and further VPS are not included. It is not available after a breach of the Terms or when the server has used more than 100 GB of traffic.`,
    ],
  },
  {
    id: 'exclusions',
    title: '4. Services and charges that may be excluded',
    bullets: [
      'Domain registration, renewal, transfer, privacy, registry, and other third-party fees after submission or activation, except where a registry rule or mandatory law provides otherwise.',
      'Domain services, dedicated servers, licenses, add-ons, setup fees, migration work, custom work, and other services not expressly identified as eligible for the 30-day money-back guarantee. The first paid VPS follows the 72-hour rule in section 3.',
      'Non-hosting consumable services, usage-based charges, or work already delivered where the applicable terms do not provide a refund right. This exclusion does not remove the 30-day guarantee merely because an eligible new hosting account was provisioned or used normally for evaluation.',
      'Custom work, setup, migration, consulting, expedited work, or other work that has already been performed.',
      'Charges paid directly to an external provider or charges controlled by that provider’s refund policy.',
      'Requests arising from a violation of the Terms, acceptable-use rules, fraud, unauthorized use, or failure to provide required information.',
      'Payments and account credit linked to phishing, fraud, illegal content, or another serious violation described in section 9 of the Terms. The 30-day guarantee and the 72-hour VPS refund do not apply.',
      'Bank, currency-conversion, tax, chargeback, and third-party processing charges where the applicable provider does not return them.',
    ],
    link: 'Read the full Acceptable Use Policy',
  },
  {
    id: 'cancellation',
    title: '5. Cancellation is different from a refund',
    paragraphs: [
      `Disabling automatic renewal or cancelling a service stops future service periods when the request is completed before the applicable renewal deadline. It does not automatically refund the current paid period, reverse a completed domain transaction, or erase amounts already due. Some services may require cancellation through their dedicated management interface or provider process.`,
    ],
  },
  {
    id: 'external-refunds',
    title: '6. Returning funds outside your KmerHosting account',
    paragraphs: [
      `If you want an eligible refunded balance returned outside your KmerHosting account, you must submit a payout request. External refunds are processed separately from the immediate account-credit restoration described above and are therefore not instantaneous. Processing and settlement times vary according to your country, the selected payout method, banking or Mobile Money availability, payment-provider processing, verification requirements, and local operating days.`,
      `Where a direct refund to the original payment method is supported, KmerHosting may use that method. When it is unavailable or impractical, an alternative supported payout route may be used with your approval.`,
    ],
    bullets: [
      'Mobile Money: payment to a valid Mobile Money number where the relevant network and country are supported.',
      'Bank transfer: payment to bank account details supplied and verified by the customer.',
      'Card payout: use of a supported secure direct card payout or payment link supplied by the customer when this method is available.',
    ],
  },
  {
    id: 'request',
    title: '7. How to request an external refund',
    paragraphs: [
      `Email billing@kmerhosting.com from the email address associated with your KmerHosting account. Include the invoice or transaction reference, service name, purchase or renewal date, amount requested, reason for the request, and your preferred supported payout method. We may request additional information to verify the account holder and the destination before releasing funds.`,
      `For Mobile Money or bank transfer, provide only the information reasonably required to complete the payout. For card refunds, do not send a full card number, CVV, PIN, password, authentication code, private key, or other sensitive credential by email, chat, or support ticket. If a card payout link is used, it must be a supported secure payment link.`,
    ],
  },
  {
    id: 'review',
    title: '8. Review, settlement, and payment disputes',
    paragraphs: [
      `We may review account records, transaction data, service state, provisioning records, support communications, usage, and third-party payment records before approving an external refund. We will communicate the approved amount and available payout method. A refund decision for one service or invoice does not create a guarantee for another service.`,
      `Once an external payout has been initiated, the final settlement time is controlled in part by the receiving bank, Mobile Money operator, card network, or payment provider. KmerHosting cannot guarantee a fixed settlement time where those external systems are involved.`,
      `If you believe a charge is incorrect, contact billing@kmerhosting.com before initiating a chargeback where possible. A chargeback or payment dispute may require us to restrict the affected transaction or service while the payment provider reviews the case, without limiting any rights that cannot legally be waived.`,
    ],
  },
]

export default function RefundPage() {
  return (
    <LegalPolicyPage policy="refund"
      eyebrow="REFUND"
      title="Refund Policy"
      description="Automatic account-credit refunds, eligibility rules, and supported external refund methods."
      effectiveDate={refundEffectiveDate}
      sections={refundSections} links={{ exclusions: '/acceptable-use' }}
      contactEmail="billing@kmerhosting.com"
    />
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('refund'))
}
