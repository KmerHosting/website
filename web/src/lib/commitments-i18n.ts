// Texts of the public commitments shared by several pages: when they were last updated, the first
// response targets (Support) and the ports of each VPS plan. Every language has its own entry.
import { normalizeLocale } from '@/lib/locales'
import commitments from './i18n/commitments.json'

/** Day the SLA, refund, support and Free VPS rules were last changed. */
export const commitmentsDate = '2026-12-24'

export type CommitmentsCopy = {
  updated: string
  support: { title: string; intro: string; rows: string[][] }
  ports: { title: string; intro: string; plan: string; extraPorts: string; none: string; docs: string; dedicated: string }
}

export function commitmentsCopy(locale: string): CommitmentsCopy {
  return (commitments as Record<string, CommitmentsCopy>)[normalizeLocale(locale) || 'en'] ?? commitments.en
}

/** Extra public ports of each VPS plan on the shared IPv4 (0: only the SSH port). Same numbers as the docs. */
export const extraPortsByPlan: ReadonlyArray<readonly [plan: string, ports: number]> = [
  ['Free VPS', 0],
  ['Tiny 512', 5],
  ['Tiny 1G', 10],
  ['Tiny 2G', 20],
  ['Tiny 4G', 20],
  ['Tiny 8G', 30],
  ['Tiny 12G', 30],
  ['Tiny 16G', 30],
]
