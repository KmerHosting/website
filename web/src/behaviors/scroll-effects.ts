// Site-wide scroll behaviour (components/scroll-effects.tsx of the Next.js site), as plain DOM
// code: the header hides while scrolling down, a progress line follows the reading position,
// the page glides on wheel and touch input, and content below the fold fades in.
// Nothing is hidden before JavaScript runs, and reduced-motion visitors get no motion.

const REVEAL_SELECTOR = [
  'main section:not([data-kh-own]) .cds--css-grid > *',
  'main .stack-rails',
  'main [data-reveal]',
].join(', ')

const STAGGER_SELECTOR = [
  '.service-grid > *',
  '.datacenter-locations__region',
  '.pricing-card',
  '.services-index__grid > *',
  '.integration-card',
  '.site-map__group',
  '.faq-section[data-kh-own] .cds--accordion__item',
].join(', ')

type Scene = { element: HTMLElement; start: number; span: number; last: number }

function installScrollState() {
  const root = document.documentElement
  const progress = document.querySelector<HTMLElement>('.kh-scroll-progress')
  let lastY = window.scrollY
  let frame = 0
  let scrolled = false
  let navHidden = false
  let lastProgress = -1
  let lastFooter = -1

  // Layout facts are measured only when the page size changes, never while scrolling.
  let maxScroll = 0
  let footerTop = Infinity
  let footerHeight = 1
  let footerMark: HTMLElement | null = null
  let scenes: Scene[] = []
  // Sections are flat panels, like the dashboard and the LXC site: the scroll-driven scenes
  // stay off. Set this back to the reduced-motion check to bring them back.
  const scenesEnabled = false as boolean
  if (scenesEnabled) root.classList.add('kh-scenes')
  const measure = () => {
    if (scenesEnabled) {
      const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-kh-scene]'))
      // Rail distances first: they change the height of their scene.
      for (const element of elements) {
        const rail = element.querySelector<HTMLElement>('[data-kh-rail]')
        if (!rail || !rail.parentElement) continue
        const shift = `${Math.max(0, rail.scrollWidth - rail.parentElement.clientWidth)}px`
        if (element.style.getPropertyValue('--kh-rail-shift') !== shift) {
          element.style.setProperty('--kh-rail-shift', shift)
        }
      }
      const previous = new Map(scenes.map((scene) => [scene.element, scene.last]))
      scenes = elements.map((element) => {
        const rect = element.getBoundingClientRect()
        const top = rect.top + window.scrollY
        const mode = element.dataset.khScene
        const pinned = mode === 'pin'
        const leaving = mode === 'leave'
        return {
          element,
          start: pinned ? top : leaving ? Math.max(0, top - 48) : top - window.innerHeight,
          span: Math.max(1, pinned ? rect.height - window.innerHeight : leaving ? rect.height : window.innerHeight),
          last: previous.get(element) ?? -1,
        }
      })
    }
    maxScroll = root.scrollHeight - window.innerHeight
    const footer = document.querySelector('.site-footer, .kh-footer')
    footerMark = document.querySelector<HTMLElement>('.site-footer__mark')
    if (footer) {
      const rect = footer.getBoundingClientRect()
      footerTop = rect.top + window.scrollY
      footerHeight = Math.min(rect.height, window.innerHeight) || 1
    }
  }

  // Scroll-linked values go on the two elements that use them. Writing them on <html>
  // would invalidate the style of the whole page on every scrolled frame.
  const update = () => {
    frame = 0
    const y = window.scrollY

    const ratio = maxScroll > 0 ? Math.min(1, y / maxScroll) : 0
    if (progress && Math.abs(ratio - lastProgress) > 0.0005) {
      lastProgress = ratio
      progress.style.setProperty('--kh-scroll-progress', ratio.toFixed(4))
    }

    for (const scene of scenes) {
      const value = Math.min(1, Math.max(0, (y - scene.start) / scene.span))
      if (Math.abs(value - scene.last) > 0.0004) {
        scene.last = value
        scene.element.style.setProperty('--p', value.toFixed(4))
      }
    }

    const isScrolled = y > 8
    if (isScrolled !== scrolled) {
      scrolled = isScrolled
      root.classList.toggle('kh-scrolled', isScrolled)
    }

    // Footer arrival: 0 when the footer top meets the bottom of the screen, 1 once it is fully in view.
    if (footerMark) {
      const reveal = Math.min(1, Math.max(0, (y + window.innerHeight - footerTop) / footerHeight))
      if (Math.abs(reveal - lastFooter) > 0.002) {
        lastFooter = reveal
        footerMark.style.setProperty('--kh-footer-progress', reveal.toFixed(3))
      }
    }

    if (Math.abs(y - lastY) > 6) {
      const menuOpen = Boolean(document.querySelector('.cds--header [aria-expanded="true"]'))
      const hide = y > lastY && y > 160 && !menuOpen
      if (hide !== navHidden) {
        navHidden = hide
        root.classList.toggle('kh-nav-hidden', hide)
      }
      lastY = y
    }
  }

  const onScroll = () => {
    if (!frame) frame = window.requestAnimationFrame(update)
  }
  const onResize = () => {
    measure()
    onScroll()
  }

  measure()
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize)
  resizeObserver?.observe(document.body)
}

function installSmoothScroll() {
  const root = document.documentElement
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const wheelEnabled = window.matchMedia('(pointer: fine)').matches
  const touchEnabled = navigator.maxTouchPoints > 0 || 'ontouchstart' in window
  if (!wheelEnabled && !touchEnabled) return

  // limit is the lowest scroll position; it is read on input events only, never inside the
  // animation frame, so gliding does not force a layout. base is the glide time constant in
  // ms and landing how much longer it gets on the way into the footer.
  const state = { current: window.scrollY, target: window.scrollY, running: false, limit: 0, base: 85, landing: 130 }
  // Pages built from pinned scenes (the home page) are paced: a wheel step travels less, the
  // glide is longer and the target never runs more than part of a screen ahead, so spinning
  // the wheel hard cannot fly past a scene before it has played.
  const paced = () => Boolean(document.querySelector('[data-kh-scene="pin"]'))
  // Soft landing: over the last stretch before the bottom of the page (the footer) each
  // step travels less and the glide lasts longer, so the page settles on the very bottom
  // instead of hitting it.
  const landingZone = () => Math.min(900, window.innerHeight)
  const maxScroll = () => root.scrollHeight - window.innerHeight
  const clamp = (value: number) => Math.min(maxScroll(), Math.max(0, value))
  const soften = (delta: number, from: number) => {
    const left = state.limit - from
    const zone = landingZone()
    return delta > 0 && left < zone ? 0.4 + 0.6 * Math.max(0, left) / zone : 1
  }
  const scrollTo = (top: number) => window.scrollTo({ top, behavior: 'instant' })
  const blocked = () => Boolean(document.querySelector('.cds--modal.is-visible, .cds--side-nav--expanded'))

  const canScrollInside = (element: Element | null, delta: number) => {
    let node = element
    while (node && node !== document.body && node !== root) {
      const style = getComputedStyle(node)
      if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && node.scrollHeight > node.clientHeight) {
        if (delta > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true
        if (delta < 0 && node.scrollTop > 0) return true
      }
      node = node.parentElement
    }
    return false
  }

  let lastTime = 0
  const step = (time: number) => {
    if (!state.running) return
    // Frame-rate independent easing: the same glide at 60, 120 and 144 Hz.
    const dt = Math.min(64, lastTime ? time - lastTime : 16.7)
    lastTime = time
    const zone = landingZone()
    const near = Math.min(1, Math.max(0, 1 - (state.limit - state.current) / zone))
    state.current += (state.target - state.current) * (1 - Math.exp(-dt / (state.base + near * near * state.landing)))
    if (Math.abs(state.target - state.current) < 0.4) {
      state.current = state.target
      state.running = false
    }
    scrollTo(state.current)
    if (state.running) window.requestAnimationFrame(step)
  }
  const glide = () => {
    if (state.running) return
    state.running = true
    state.current = window.scrollY
    lastTime = 0
    window.requestAnimationFrame(step)
  }

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    if (blocked()) return
    const delta = event.deltaY * (event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? window.innerHeight : 1)
    if (canScrollInside(event.target as Element, delta)) return
    event.preventDefault()
    state.limit = maxScroll()
    const from = state.running ? state.target : window.scrollY
    const factor = soften(delta, from)
    const slow = paced()
    state.base = slow ? 200 : 85
    state.landing = 130
    if (slow) {
      const lead = window.innerHeight * 0.4
      const here = state.running ? state.current : window.scrollY
      state.target = clamp(Math.min(here + lead, Math.max(here - lead, from + delta * factor * 0.6)))
    } else {
      state.target = clamp(from + delta * factor)
    }
    glide()
  }

  // Touch. The gesture is decided on its first move: once the browser has started a native
  // scroll it no longer lets the page cancel it.
  const touch = { active: false, decided: false, native: false, startX: 0, startY: 0, lastY: 0, lastTime: 0, velocity: 0, target: null as Element | null }
  const onTouchStart = (event: TouchEvent) => {
    touch.active = event.touches.length === 1 && !blocked()
    if (!touch.active) return
    const point = event.touches[0]
    touch.decided = false
    touch.native = false
    touch.startX = point.clientX
    touch.startY = touch.lastY = point.clientY
    touch.lastTime = event.timeStamp
    touch.velocity = 0
    touch.target = event.target as Element
    // A finger on the page catches a running glide, as it catches native momentum.
    if (state.running) {
      state.running = false
      state.current = state.target = window.scrollY
    }
  }
  const onTouchMove = (event: TouchEvent) => {
    if (!touch.active) return
    if (event.touches.length !== 1) {
      touch.active = false
      return
    }
    const point = event.touches[0]
    if (!touch.decided) {
      touch.decided = true
      const dx = point.clientX - touch.startX
      const dy = touch.startY - point.clientY
      touch.native = !event.cancelable || Math.abs(dx) > Math.abs(dy)
        || canScrollInside(touch.target, dy)
        || (window.scrollY <= 0 && dy < 0)
      if (!touch.native) {
        state.limit = maxScroll()
        state.current = state.target = window.scrollY
      }
    }
    if (touch.native || !event.cancelable) return
    event.preventDefault()
    const delta = touch.lastY - point.clientY
    const elapsed = Math.max(1, event.timeStamp - touch.lastTime)
    touch.lastY = point.clientY
    touch.lastTime = event.timeStamp
    const moved = delta * soften(delta, state.target)
    // Velocity in px/ms, smoothed over the last few moves.
    touch.velocity = 0.8 * (moved / elapsed) + 0.2 * touch.velocity
    state.target = state.current = clamp(state.target + moved)
    scrollTo(state.current)
  }
  const onTouchEnd = (event: TouchEvent) => {
    if (!touch.active || touch.native || !touch.decided) {
      touch.active = false
      return
    }
    touch.active = false
    // A finger that rested before lifting does not fling.
    const velocity = event.timeStamp - touch.lastTime > 90 ? 0 : touch.velocity
    if (Math.abs(velocity) < 0.05) return
    state.limit = maxScroll()
    const from = window.scrollY
    const slow = paced()
    // An exponential glide with time constant base travels velocity × base in total, so the
    // fling starts at the finger's speed and decays like native momentum.
    state.base = slow ? 520 : 480
    state.landing = 420
    let distance = velocity * state.base * soften(velocity, from)
    if (slow) {
      const lead = window.innerHeight * 1.2
      distance = Math.max(-lead, Math.min(lead, distance))
    }
    state.target = clamp(from + distance)
    glide()
  }
  const onTouchCancel = () => {
    touch.active = false
  }

  const onScroll = () => {
    if (!state.running) state.current = state.target = window.scrollY
  }

  if (wheelEnabled) {
    root.classList.add('kh-lerp')
    window.addEventListener('wheel', onWheel, { passive: false })
  }
  if (touchEnabled) {
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchCancel, { passive: true })
  }
  window.addEventListener('scroll', onScroll, { passive: true })
}

function installReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!('IntersectionObserver' in window)) return

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('kh-revealed')
      observer.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })

  const mark = (element: Element, delay: number) => {
    if (!(element instanceof HTMLElement) || element.dataset.khReveal) return
    element.dataset.khReveal = 'true'
    // Content already on screen stays put: only what is still below the fold animates in.
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return
    element.style.setProperty('--kh-reveal-delay', `${delay}ms`)
    element.classList.add('kh-reveal')
    observer.observe(element)
  }

  const scan = () => {
    document.querySelectorAll(REVEAL_SELECTOR).forEach((element) => mark(element, 0))
    document.querySelectorAll(STAGGER_SELECTOR).forEach((element) => {
      const index = element.parentElement ? Array.prototype.indexOf.call(element.parentElement.children, element) : 0
      mark(element, Math.min(index, 8) * 70)
    })
  }

  window.setTimeout(scan, 60)
}

export function installScrollEffects() {
  installScrollState()
  installSmoothScroll()
  installReveal()
}
