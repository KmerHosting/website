// Copy of kmerhosting.com/verify-invoice. Other languages: lib/i18n/verify-invoice.json.
import { applyOverlay, type Overlay } from './i18n-overlay'
import translations from './i18n/verify-invoice.json'

const en = {
  metaTitle: 'Verify an invoice',
  metaDescription: 'Check that a KmerHosting invoice, receipt or credit note is authentic.',
  eyebrow: 'Document verification',
  title: 'Verify an invoice',
  intro: 'Check that an invoice, receipt or credit note was issued by KmerHosting. Compare the details below with the document you have.',
  loading: 'Checking the document…',
  validTitle: 'Authentic document',
  validText: 'KmerHosting issued this document. If any detail differs from your copy, contact support.',
  voidTitle: 'This document was cancelled',
  voidText: 'KmerHosting issued this document and later cancelled it. It is no longer valid.',
  notFoundTitle: 'No document found',
  notFoundText: 'This link does not match any KmerHosting document. Scan the QR code on the document again, or contact support.',
  errorTitle: 'Verification is unavailable right now',
  errorText: 'We could not check this document. This says nothing about whether it is authentic. Please try again in a moment.',
  retry: 'Try again',
  support: 'Contact support',
  number: 'Number',
  type: 'Type',
  status: 'Status',
  product: 'Product',
  description: 'Description',
  amount: 'Amount',
  issued: 'Issue date',
  billedTo: 'Billed to',
  kinds: { invoice: 'Invoice', receipt: 'Receipt', credit_note: 'Credit note' } as Record<string, string>,
  statuses: { paid: 'Paid', issued: 'Issued', open: 'Open', pending: 'Pending', unpaid: 'Unpaid', overdue: 'Overdue', refunded: 'Refunded', void: 'Cancelled' } as Record<string, string>,
}

const fr: typeof en = {
  metaTitle: 'Vérifier une facture',
  metaDescription: 'Vérifiez qu’une facture, un reçu ou un avoir KmerHosting est authentique.',
  eyebrow: 'Vérification de document',
  title: 'Vérifier une facture',
  intro: 'Vérifiez qu’une facture, un reçu ou un avoir a bien été émis par KmerHosting. Comparez les informations ci-dessous avec le document en votre possession.',
  loading: 'Vérification du document…',
  validTitle: 'Document authentique',
  validText: 'KmerHosting a émis ce document. Si une information diffère de votre exemplaire, contactez l’assistance.',
  voidTitle: 'Ce document a été annulé',
  voidText: 'KmerHosting a émis ce document puis l’a annulé. Il n’est plus valable.',
  notFoundTitle: 'Aucun document trouvé',
  notFoundText: 'Ce lien ne correspond à aucun document KmerHosting. Scannez à nouveau le code QR du document, ou contactez l’assistance.',
  errorTitle: 'Vérification momentanément indisponible',
  errorText: 'Nous n’avons pas pu vérifier ce document. Cela ne préjuge pas de son authenticité. Veuillez réessayer dans un instant.',
  retry: 'Réessayer',
  support: 'Contacter l’assistance',
  number: 'Numéro',
  type: 'Type',
  status: 'Statut',
  product: 'Produit',
  description: 'Description',
  amount: 'Montant',
  issued: 'Date d’émission',
  billedTo: 'Facturé à',
  kinds: { invoice: 'Facture', receipt: 'Reçu', credit_note: 'Avoir' },
  statuses: { paid: 'Payée', issued: 'Émise', open: 'Ouverte', pending: 'En attente', unpaid: 'Impayée', overdue: 'En retard', refunded: 'Remboursée', void: 'Annulée' },
}

export type VerifyInvoiceCopy = typeof en

export function verifyInvoiceCopy(locale: string): VerifyInvoiceCopy {
  return locale === 'fr' ? fr : applyOverlay(en, (translations as Record<string, Overlay>)[locale])
}
