// Behaviour that Carbon React keeps in component state, done with event delegation so it also
// works on the static parts of the page (no island needed for an accordion or a copy button).

const TOOLTIP_OPEN = 'cds--popover--open'

function toggleAccordion(button: HTMLElement) {
  const item = button.closest('.cds--accordion__item')
  if (!item) return
  const open = button.getAttribute('aria-expanded') !== 'true'
  button.setAttribute('aria-expanded', open ? 'true' : 'false')
  item.classList.toggle('cds--accordion__item--active', open)
}

async function copyText(button: HTMLElement) {
  const text = button.dataset.khCopy ?? ''
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    return
  }
  // Carbon shows the feedback text in the button's tooltip for two seconds.
  const container = button.closest('.cds--popover-container')
  const content = container?.querySelector('.cds--tooltip-content')
  if (!content || !container) return
  const previous = content.textContent
  content.textContent = button.dataset.khFeedback || 'Copied!'
  container.classList.add(TOOLTIP_OPEN)
  window.setTimeout(() => {
    content.textContent = previous
    container.classList.remove(TOOLTIP_OPEN)
  }, 2000)
}

export function installCarbonBehaviors() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null
    if (!target) return
    const heading = target.closest<HTMLElement>('.cds--accordion__heading')
    if (heading && !heading.closest('kh-island[data-own-accordion]')) {
      toggleAccordion(heading)
      return
    }
    const copy = target.closest<HTMLElement>('[data-kh-copy]')
    if (copy) {
      void copyText(copy)
      return
    }
    const dismiss = target.closest<HTMLElement>('[data-kh-dismiss]')
    if (dismiss && !dismiss.closest('kh-island')) {
      dismiss.closest('.cds--inline-notification, .cds--toast-notification')?.remove()
    }
  })

  // Icon tooltips: open on hover and keyboard focus, like Carbon's Tooltip (100 ms in, 300 ms out).
  const timers = new WeakMap<Element, number>()
  const schedule = (container: Element, open: boolean) => {
    window.clearTimeout(timers.get(container))
    timers.set(container, window.setTimeout(() => container.classList.toggle(TOOLTIP_OPEN, open), open ? 100 : 300))
  }
  const tooltipOf = (node: EventTarget | null) => (node instanceof Element ? node.closest('.cds--tooltip') : null)
  document.addEventListener('mouseover', (event) => {
    const container = tooltipOf(event.target)
    if (container && !container.contains(event.relatedTarget as Node | null)) schedule(container, true)
  })
  document.addEventListener('mouseout', (event) => {
    const container = tooltipOf(event.target)
    if (container && !container.contains(event.relatedTarget as Node | null)) schedule(container, false)
  })
  document.addEventListener('focusin', (event) => {
    const container = tooltipOf(event.target)
    if (container && (event.target as Element).matches(':focus-visible')) schedule(container, true)
  })
  document.addEventListener('focusout', (event) => {
    const container = tooltipOf(event.target)
    if (container) schedule(container, false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return
    document.querySelectorAll(`.cds--tooltip.${TOOLTIP_OPEN}`).forEach((node) => node.classList.remove(TOOLTIP_OPEN))
  })
}
