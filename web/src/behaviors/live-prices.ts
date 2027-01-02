// Starting prices printed as text (the compare page): the element lists the plans behind its
// price as JSON `[[key, price], ...]` in data-kh-live-from and the price it shows in data-kh-live-price. When the
// live catalog moves the lowest price, the number in the text is replaced; the words stay.
import { fetchLivePrices, type LivePrices } from '@/lib/live-prices'

export function lowestLivePrice(spec: string, prices: LivePrices): number | null {
  let plans: unknown
  try {
    plans = JSON.parse(spec)
  } catch {
    return null
  }
  if (!Array.isArray(plans)) return null
  const values = plans.map((entry) => {
    if (!Array.isArray(entry)) return Number.NaN
    const [key, built] = entry as [unknown, unknown]
    const live = typeof key === 'string' ? prices[key] : undefined
    return typeof live === 'number' && Number.isFinite(live) && live > 0 ? live : Number(built)
  }).filter((value) => Number.isFinite(value) && value > 0)
  return values.length ? Math.min(...values) : null
}

export function installLivePrices() {
  const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-kh-live-from][data-kh-live-price]'))
  if (!elements.length) return
  void fetchLivePrices().then((prices) => {
    if (!prices) return
    for (const element of elements) {
      const from = lowestLivePrice(element.dataset.khLiveFrom ?? '', prices)
      // The price note also prints the amount of several months (data-kh-live-times).
      const lowest = from === null ? null : from * Number(element.dataset.khLiveTimes ?? 1)
      const shown = element.dataset.khLivePrice ?? ''
      if (lowest === null || lowest.toFixed(2) === shown) continue
      const text = element.textContent ?? ''
      if (!text.includes(`$${shown}`)) continue
      element.textContent = text.replace(`$${shown}`, `$${lowest.toFixed(2)}`)
      element.dataset.khLivePrice = lowest.toFixed(2)
    }
  })
}
