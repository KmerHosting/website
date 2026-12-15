import { splitProps, type JSX } from 'solid-js'

type Node = { elem: string; attrs: Record<string, string | number>; content?: Node[] }
export type IconDescriptor = Node

function attrValue(value: string | number) {
  return String(value).replace(/\s+/g, ' ').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function markup(nodes: Node[] = []): string {
  return nodes
    .map((node) => {
      const attrs = Object.entries(node.attrs ?? {}).map(([key, value]) => ` ${key}="${attrValue(value)}"`).join('')
      return `<${node.elem}${attrs}>${markup(node.content)}</${node.elem}>`
    })
    .join('')
}

export type IconProps = {
  size?: number | string
  class?: string
  'aria-hidden'?: boolean | 'true' | 'false'
  'aria-label'?: string
}

export type IconComponent = (props: IconProps) => JSX.Element

type Sizes = { 16: IconDescriptor; 20: IconDescriptor; 24: IconDescriptor; 32: IconDescriptor }

/** A Carbon icon component from its per-size descriptors. */
export function createIcon(sizes: Sizes): IconComponent {
  const inner = new Map<IconDescriptor, string>()
  const contentOf = (descriptor: IconDescriptor) => {
    let value = inner.get(descriptor)
    if (value === undefined) {
      value = markup(descriptor.content)
      inner.set(descriptor, value)
    }
    return value
  }
  return (props) => {
    const [local] = splitProps(props, ['size', 'class', 'aria-label'])
    const size = () => Number(local.size ?? 16)
    const descriptor = () => sizes[size() as keyof Sizes] ?? sizes[32]
    const label = () => local['aria-label']
    // focusable is an SVG 1.2 attribute Solid's types do not list; Carbon prints it for old Edge.
    const extra = () => (local.class ? { focusable: 'false', class: local.class } : { focusable: 'false' }) as Record<string, string>
    return (
      <svg
        {...extra()}
        preserveAspectRatio="xMidYMid meet"
        fill="currentColor"
        aria-label={label()}
        aria-hidden={label() ? undefined : 'true'}
        width={size()}
        height={size()}
        viewBox={String(descriptor().attrs.viewBox)}
        role={label() ? 'img' : undefined}
        xmlns="http://www.w3.org/2000/svg"
        innerHTML={contentOf(descriptor()) + (label() ? `<title>${attrValue(label()!)}</title>` : '')}
      />
    )
  }
}
