// Keeps the sliding thumb of every Carbon content switcher under its selected option
// (smooth-ui.scss draws the thumb from --kh-thumb-x and --kh-thumb-w). Measuring the real
// button lets options of different widths slide correctly, in any language. Until a switcher
// is measured it has no kh-switch-ready class, and its selected button keeps its own background.
// Same behaviour as components/switcher-thumbs.tsx of the Next.js site.
const READY = 'kh-switch-ready'
const INSTANT = 'kh-switch-instant'

function place(switcher: HTMLElement) {
  const selected = switcher.querySelector<HTMLElement>(':scope > .cds--content-switcher-btn.cds--content-switcher--selected')
  if (!selected || !selected.offsetWidth) {
    switcher.classList.remove(READY)
    return
  }
  switcher.style.setProperty('--kh-thumb-x', `${selected.offsetLeft}px`)
  switcher.style.setProperty('--kh-thumb-w', `${selected.offsetWidth}px`)
  if (!switcher.classList.contains(READY)) {
    // First placement: appear under the selected option, without sliding in from the edge.
    switcher.classList.add(INSTANT, READY)
    requestAnimationFrame(() => requestAnimationFrame(() => switcher.classList.remove(INSTANT)))
  }
}

export function installSwitcherThumbs() {
  const watched = new WeakSet<Element>()
  let frame = 0
  const resize = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const target = entry.target as HTMLElement
      const switcher = target.classList.contains('cds--content-switcher') ? target : target.parentElement
      if (switcher) place(switcher)
    }
  })
  const scan = () => {
    frame = 0
    document.querySelectorAll<HTMLElement>('.cds--content-switcher:not(.cds--content-switcher--icon-only)').forEach((switcher) => {
      for (const node of [switcher, ...Array.from(switcher.children)]) {
        if (!watched.has(node)) {
          watched.add(node)
          resize.observe(node)
        }
      }
      place(switcher)
    })
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(scan) }
  const mutations = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'childList') { schedule(); return }
      const target = record.target as Element
      if (target.classList.contains('cds--content-switcher-btn')) { schedule(); return }
    }
  })
  mutations.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
  scan()
}
