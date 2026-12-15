import { renderToString } from 'solid-js/web'
import type { Component, JSX } from 'solid-js'

// Islands: the page is rendered once to static HTML (no hydration markers); each interactive
// component is rendered on its own with a hydration key, inside a <kh-island> element that
// carries its name and props. client.tsx hydrates each island with the same props, so the
// browser keeps the server's markup and only attaches the behaviour.

let counter = 0

/** Called by the renderer before each page, so island ids restart at i0 on every page. */
export function resetIslands() {
  counter = 0
}

export type IslandProps<P> = { props: P; class?: string }

/**
 * Wraps a component as an island. `name` must be a key of islands/registry.ts, which the
 * browser uses to load the component (checked by scripts/test-islands.ts).
 */
export function island<P extends object>(name: string, component: Component<P>) {
  const Comp = component
  return function Island(props: P): JSX.Element {
    const id = `i${counter++}`
    const data = { ...props }
    const html = renderToString(() => <Comp {...data} />, { renderId: id })
    return <kh-island data-name={name} data-id={id} data-props={JSON.stringify(data)} innerHTML={html} />
  }
}
