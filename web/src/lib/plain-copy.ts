/** The text fields of a copy object, without its functions, so it can be passed to an island. */
export type PlainCopy<T> = { [K in keyof T as T[K] extends (...args: never[]) => unknown ? never : K]: T[K] }

export function plainCopy<T extends object>(copy: T): PlainCopy<T> {
  return Object.fromEntries(Object.entries(copy).filter(([, value]) => typeof value !== 'function')) as PlainCopy<T>
}
