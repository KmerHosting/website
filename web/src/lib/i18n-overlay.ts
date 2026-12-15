// Fills a copy object with per-locale translations stored as { "path.to[0].key": "text" }.
// The base object is cloned (functions kept as they are); only the listed paths change.
// Translation tables live in lib/i18n/*.json, one file per copy module.

export type Overlay = Record<string, string>

function cloneDeep<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => cloneDeep(item)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, cloneDeep(item)])) as T
  }
  return value
}

function setPath(target: Record<string, unknown>, path: string, text: string) {
  const parts = path.match(/[^.[\]]+/g) || []
  let node: Record<string, unknown> | unknown[] = target
  for (let index = 0; index < parts.length - 1; index++) {
    const key = parts[index]
    const next = (node as Record<string, unknown>)[key]
    if (!next || typeof next !== 'object') return
    node = next as Record<string, unknown>
  }
  const last = parts[parts.length - 1]
  if (last !== undefined && typeof (node as Record<string, unknown>)[last] === 'string') {
    ;(node as Record<string, unknown>)[last] = text
  }
}

export function applyOverlay<T>(base: T, overlay?: Overlay): T {
  if (!overlay || !Object.keys(overlay).length) return base
  const copy = cloneDeep(base) as Record<string, unknown>
  for (const [path, text] of Object.entries(overlay)) setPath(copy, path, text)
  return copy as T
}
