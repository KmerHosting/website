// Three rows of logos that slide in opposite directions as the page scrolls past them (island).
// The strengths are resolved on the server (stack-rails-copy.ts) and passed in as props.
import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import type { StackRailsCopy } from './stack-rails-copy'

type StackLogo = { name: string; file: string; mono?: boolean; src?: string }

// Logos: Devicon 2.16 (MIT License, Copyright (c) 2015 konpa).
const rails: StackLogo[][] = [
  [
    { name: 'PHP', file: 'php' },
    { name: 'JavaScript', file: 'javascript' },
    { name: 'TypeScript', file: 'typescript' },
    { name: 'Python', file: 'python' },
    { name: 'Node.js', file: 'nodejs' },
    { name: 'Go', file: 'go' },
    { name: 'Ruby', file: 'ruby' },
    { name: 'Java', file: 'java' },
    { name: 'Rust', file: 'rust', mono: true },
    { name: 'C#', file: 'csharp' },
    { name: 'Kotlin', file: 'kotlin' },
    { name: 'Dart', file: 'dart' },
    { name: 'HTML', file: 'html5' },
    { name: 'CSS', file: 'css3' },
    { name: 'MySQL', file: 'mysql' },
    { name: 'PostgreSQL', file: 'postgresql' },
  ],
  [
    { name: 'WordPress', file: 'wordpress' },
    { name: 'Laravel', file: 'laravel' },
    { name: 'React', file: 'react' },
    { name: 'Next.js', file: 'nextjs', mono: true },
    { name: 'Vue.js', file: 'vuejs' },
    { name: 'Angular', file: 'angular' },
    { name: 'Django', file: 'django' },
    { name: 'Flask', file: 'flask', mono: true },
    { name: 'Express', file: 'express', mono: true },
    { name: 'Symfony', file: 'symfony', mono: true },
    { name: 'Nuxt', file: 'nuxtjs' },
    { name: 'Svelte', file: 'svelte' },
    { name: 'Docker', file: 'docker' },
    { name: 'Nginx', file: 'nginx' },
    { name: 'Redis', file: 'redis' },
    { name: 'MongoDB', file: 'mongodb' },
  ],
  [
    { name: 'Ubuntu', file: 'ubuntu', src: '/os-logos/ubuntu.svg' },
    { name: 'Debian', file: 'debian', src: '/os-logos/debian.svg' },
    { name: 'AlmaLinux', file: 'almalinux', src: '/os-logos/almalinux.svg' },
    { name: 'Rocky Linux', file: 'rockylinux', src: '/os-logos/rockylinux.svg' },
    { name: 'CentOS', file: 'centos', src: '/os-logos/centos.svg' },
    { name: 'openSUSE', file: 'opensuse', src: '/os-logos/opensuse.svg' },
    { name: 'FreeBSD', file: 'freebsd', src: '/os-logos/freebsd.svg' },
    { name: 'cPanel', file: 'cpanel', src: '/platform-logos/cpanel.svg' },
    { name: 'DirectAdmin', file: 'directadmin', src: '/platform-logos/directadmin.svg' },
    { name: 'Ubuntu', file: 'ubuntu-2', src: '/os-logos/ubuntu.svg' },
    { name: 'Debian', file: 'debian-2', src: '/os-logos/debian.svg' },
    { name: 'AlmaLinux', file: 'almalinux-2', src: '/os-logos/almalinux.svg' },
    { name: 'Rocky Linux', file: 'rockylinux-2', src: '/os-logos/rockylinux.svg' },
    { name: 'cPanel', file: 'cpanel-2', src: '/platform-logos/cpanel.svg' },
    { name: 'DirectAdmin', file: 'directadmin-2', src: '/platform-logos/directadmin.svg' },
  ],
]

const keyOf = (file: string) => file.replace(/-2$/, '')

export function StackRails(props: { copy: StackRailsCopy }) {
  let section: HTMLElement | undefined
  const tracks: (HTMLUListElement | undefined)[] = []
  const [tip, setTip] = createSignal<{ name: string; text: string; left: number; top: number } | null>(null)
  const textFor = (file: string) => props.copy.strengths[keyOf(file)] ?? ''

  onMount(() => {
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const host = section
    let visible = false
    let frame = 0
    const positions: (number | null)[] = rails.map(() => null)

    const tick = () => {
      frame = 0
      const rect = host.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)))
      let moving = false
      tracks.forEach((track, index) => {
        if (!track) return
        const range = Math.max(0, track.scrollWidth - host.clientWidth)
        const target = index % 2 === 0 ? -range * (1 - progress) : -range * progress
        const current = positions[index] ?? target
        const next = current + (target - current) * 0.1
        positions[index] = Math.abs(target - next) < 0.2 ? target : next
        if (positions[index] !== target) moving = true
        track.style.transform = `translate3d(${(positions[index] as number).toFixed(2)}px, 0, 0)`
      })
      // Keep easing towards the target, then rest until the next scroll.
      if (visible && moving) frame = window.requestAnimationFrame(tick)
    }

    const schedule = () => {
      if (visible && !frame) frame = window.requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    observer.observe(host)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const hide = () => setTip(null)
    window.addEventListener('scroll', hide, { passive: true })
    onCleanup(() => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', hide)
      if (frame) window.cancelAnimationFrame(frame)
    })
  })

  const showTip = (element: HTMLElement, name: string, file: string) => {
    const text = textFor(file)
    if (!text) return
    const rect = element.getBoundingClientRect()
    // Keep the 16rem tooltip fully on screen near the edges.
    const left = Math.min(window.innerWidth - 140, Math.max(140, rect.left + rect.width / 2))
    setTip({ name, text, left, top: rect.top })
  }

  return (
    <section ref={section} class="stack-rails" aria-label={props.copy.label}>
      <For each={rails}>
        {(logos, railIndex) => (
          <div class="stack-rails__rail">
            <ul ref={(element) => { tracks[railIndex()] = element }} class="stack-rails__track">
              <For each={logos}>
                {(logo) => (
                  <li
                    class="stack-rails__item"
                    tabIndex={0}
                    aria-label={`${logo.name}: ${textFor(logo.file)}`}
                    onPointerEnter={(event) => showTip(event.currentTarget, logo.name, logo.file)}
                    onPointerLeave={() => setTip(null)}
                    onFocus={(event) => showTip(event.currentTarget, logo.name, logo.file)}
                    onBlur={() => setTip(null)}
                  >
                    <span class="stack-rails__tile">
                      <img
                        class={`stack-rails__logo${logo.mono ? ' stack-rails__logo--mono' : ''}`}
                        src={logo.src ?? `/stack-logos/${logo.file}.svg`}
                        alt=""
                        width="40"
                        height="40"
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span class="stack-rails__name">{logo.name}</span>
                  </li>
                )}
              </For>
            </ul>
          </div>
        )}
      </For>
      {/* On <body>: the page wrapper is transformed, which would offset a fixed tooltip. */}
      <Show when={tip()}>
        {(current) => (
          <Portal>
            <div class="stack-rails__tip" role="tooltip" style={{ left: `${current().left}px`, top: `${current().top}px` }}>
              <strong>{current().name}</strong>
              <span>{current().text}</span>
            </div>
          </Portal>
        )}
      </Show>
    </section>
  )
}
