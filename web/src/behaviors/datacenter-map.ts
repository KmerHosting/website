// Data center map: hovering a place in the list lights its marker on the map, as the React
// component did with its hover state (data-active on both the place and the marker).
export function installDatacenterMap() {
  const setActive = (id: string | null) => {
    document.querySelectorAll<HTMLElement | SVGElement>('[data-place], [data-marker]').forEach((element) => {
      const key = element.getAttribute('data-place') ?? element.getAttribute('data-marker')
      if (id && key === id) element.setAttribute('data-active', 'true')
      else element.removeAttribute('data-active')
    })
  }
  document.addEventListener('mouseover', (event) => {
    const place = (event.target as Element | null)?.closest?.('[data-place]')
    if (place) setActive(place.getAttribute('data-place'))
  })
  document.addEventListener('mouseout', (event) => {
    const place = (event.target as Element | null)?.closest?.('[data-place]')
    const next = (event.relatedTarget as Element | null)?.closest?.('[data-place]')
    if (place && place !== next) setActive(next?.getAttribute('data-place') ?? null)
  })
}
