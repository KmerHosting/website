// Texts of the public commitments shared by several pages: when they were last updated and the
// public ports of a VPS. Every language has its own entry.
import { normalizeLocale } from '@/lib/locales'
import commitments from './i18n/commitments.json'

/** Day the SLA, refund, support and Free VPS rules were last changed. */
export const commitmentsDate = '2026-12-24'

export type CommitmentsCopy = {
  updated: string
  ports: { title: string; intro: string; plan: string; extraPorts: string; none: string; docs: string }
}

export function commitmentsCopy(locale: string): CommitmentsCopy {
  return (commitments as Record<string, CommitmentsCopy>)[normalizeLocale(locale) || 'en'] ?? commitments.en
}
