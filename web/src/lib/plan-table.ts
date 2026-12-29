// Turns the plans of a service into a table: one column per value that changes from plan to plan,
// the features every plan has, and what is left of each plan. Read from the English catalog; the
// page then shows the same features, by position, in its own language.
import type { CatalogItem, PricingGroup } from '@/lib/catalog'
import type { DetailColumn } from '@/lib/detail-content'

/** A cell: a text, or the position of the feature that holds a price ("$15.98 renewal"), which can change live. */
export type PlanCell = string | { feature: number }
export type PlanTable = {
  columns: string[]
  cells: PlanCell[][]
  /** Positions in the features of the first plan. */
  common: number[]
  /** Positions in the features of each plan. */
  rest: number[][]
  /** The plans have too many differences for the table: they are listed further down the page. */
  long: boolean
}

const words: Record<string, 'unlimited' | 'weekly' | 'daily' | 'standard' | 'private'> = { No: 'unlimited', Unlimited: 'unlimited', Weekly: 'weekly', Daily: 'daily', Standard: 'standard', Private: 'private' }

function planTable(group: PricingGroup, columns: readonly DetailColumn[], text: (english: string) => string, heading: (english: string) => string, word: (key: (typeof words)[string]) => string): PlanTable {
  const found = (features: string[], column: DetailColumn) => features.findIndex((feature) => column.match.test(feature))
  const used = columns.filter((column) => group.plans.some((plan) => found(plan.features, column) >= 0))
  const cell = (features: string[], column: DetailColumn): PlanCell => {
    const index = found(features, column)
    if (index < 0) return '–'
    const value = features[index].match(column.match)?.[1] ?? ''
    if (value.startsWith('$')) return { feature: index }
    return words[value] ? word(words[value]) : text(value.replace(/ or /g, ', '))
  }
  const plain = (features: string[]) => features.map((_, index) => index).filter((index) => !columns.some((column) => column.match.test(features[index])))
  const first = group.plans[0]?.features ?? []
  const common = plain(first).filter((index) => group.plans.every((plan) => plan.features.includes(first[index])))
  const shared = new Set(common.map((index) => first[index]))
  const rest = group.plans.map((plan) => plain(plan.features).filter((index) => !shared.has(plan.features[index])))
  return {
    columns: used.map((column) => heading(column.label)),
    cells: group.plans.map((plan) => used.map((column) => cell(plan.features, column))),
    common,
    rest,
    long: rest.some((features) => features.length > 2),
  }
}

export function planTables(item: CatalogItem | undefined, columns: readonly DetailColumn[], text: (english: string) => string, heading: (english: string) => string, word: (key: (typeof words)[string]) => string): PlanTable[] {
  return (item?.pricing ?? []).map((group) => planTable(group, columns, text, heading, word))
}

/** One free plan has no table: its page says everything above and below. */
export function hasPlanTable(item: CatalogItem) {
  const groups = item.pricing ?? []
  return groups.length > 1 || (groups[0]?.plans.length ?? 0) > 1
}
