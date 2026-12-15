// Real screens of the KmerHosting products, shown as framed pictures. Decorative only: hidden
// from assistive technology. Files live in public/product in two widths.
const shots = {
  overview: { width: 1550, height: 695 },
  start: { width: 1550, height: 695 },
  'docs-mcp': { width: 1584, height: 761 },
  'docs-sdks': { width: 1583, height: 759 },
  'domain-pricing': { width: 1550, height: 695 },
  'directadmin-plans': { width: 1550, height: 695 },
  'cpanel-plans': { width: 1550, height: 695 },
  developer: { width: 1550, height: 695 },
  signup: { width: 1600, height: 770 },
  'panel-light': { width: 1570, height: 760 },
  'panel-dark': { width: 1570, height: 760 },
  'panel-apps': { width: 1080, height: 695 },
  softaculous: { width: 1550, height: 695 },
  webmail: { width: 1598, height: 760 },
  'lxc-overview': { width: 1550, height: 695 },
  'lxc-instance': { width: 1550, height: 695 },
  'lxc-terminal': { width: 1599, height: 762 },
} as const

export type ProductShotName = keyof typeof shots

export function ProductShot(props: { name: ProductShotName; class?: string; eager?: boolean; bare?: boolean; sizes?: string }) {
  const size = () => shots[props.name]
  return (
    <span class={`product-shot${props.bare ? ' product-shot--bare' : ''}${props.class ? ` ${props.class}` : ''}`} aria-hidden="true">
      {!props.bare && <span class="product-shot__bar"><i /><i /><i /></span>}
      <img
        class="product-shot__image"
        src={`/product/${props.name}-960.webp`}
        srcset={`/product/${props.name}-960.webp 960w, /product/${props.name}-1600.webp ${size().width}w`}
        sizes={props.sizes ?? '(min-width: 66rem) 56rem, 92vw'}
        width={size().width}
        height={size().height}
        alt=""
        loading={props.eager ? 'eager' : 'lazy'}
        fetchpriority={props.eager ? 'high' : undefined}
        decoding="async"
        draggable={false}
      />
    </span>
  )
}
