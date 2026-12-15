import type { JSX } from 'solid-js'
import type { Metadata } from '@/seo/metadata'

/** A page module: its metadata (read after the request locale and path are set) and its body. */
export type PageModule = {
  meta?: () => Metadata
  default: () => JSX.Element
}
