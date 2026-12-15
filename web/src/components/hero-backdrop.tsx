// Backdrop of the home hero: real KmerHosting screens on a tilted plane, rendered twice in a row
// so the strip can glide sideways forever. Decorative only.
import { For } from 'solid-js'

const screens = ['lxc-overview', 'panel-dark', 'lxc-terminal', 'lxc-instance'] as const

export function HeroBackdrop() {
  return (
    <div class="hero-backdrop" aria-hidden="true">
      <div class="hero-backdrop__plane">
        <div class="hero-backdrop__track">
          <For each={[0, 1]}>
            {() => (
              <div class="hero-backdrop__group">
                <For each={screens}>
                  {(name) => <img class="hero-backdrop__screen" src={`/product/${name}-960.webp`} alt="" width={960} height={460} loading="lazy" decoding="async" draggable={false} />}
                </For>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  )
}
