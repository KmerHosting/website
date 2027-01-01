// A dotted world map with a numbered marker per region, and the same regions listed underneath.
// Static: hovering a place lights its marker through behaviors/datacenter-map.ts.
import type { KmerLocale } from '@/lib/locales'
import { For } from 'solid-js'
import { Column, Grid, Tile } from '@/carbon'
import { fixedLabels } from '@/lib/fixed-labels'
import { homeCopy, type HomeCopy } from '@/lib/home-i18n'
import { MAP_COLS, MAP_LAND, MAP_ROWS, mapPoint } from '@/lib/world-map'

type RegionKey = 'americas' | 'europe' | 'asiaPacific'

type Location = { id: string; label: string; country: string; code: string; city?: boolean; lon: number; lat: number }

function countryName(location: Location, locale: string) {
  if (locale === 'en') return location.label
  return new Intl.DisplayNames([locale], { type: 'region' }).of(location.code) ?? location.country
}

// Positions are approximate regional markers, not street addresses.
const regions: { key: RegionKey; locations: Location[] }[] = [
  {
    key: 'americas',
    locations: [
      { id: 'us-west', label: 'US West', country: 'United States', code: 'US', lon: -122.4, lat: 37.8 },
      { id: 'us-central', label: 'US Central', country: 'United States', code: 'US', lon: -96.8, lat: 32.8 },
      { id: 'us-east', label: 'US East', country: 'United States', code: 'US', lon: -77.5, lat: 39 },
    ],
  },
  {
    key: 'europe',
    locations: [
      { id: 'uk', label: 'United Kingdom', country: 'United Kingdom', code: 'GB', lon: -0.1, lat: 51.5 },
      { id: 'eu', label: 'EU', country: 'European Union', code: 'EU', lon: 8.7, lat: 50.1 },
    ],
  },
  {
    key: 'asiaPacific',
    locations: [
      { id: 'india', label: 'India', country: 'India', code: 'IN', lon: 72.9, lat: 19.1 },
      { id: 'singapore', label: 'Singapore', country: 'Singapore', code: 'SG', lon: 103.8, lat: 1.35 },
      { id: 'japan', label: 'Japan', country: 'Japan', code: 'JP', lon: 139.7, lat: 35.7 },
      { id: 'sydney', label: 'Sydney', country: 'Australia', code: 'AU', city: true, lon: 151.2, lat: -33.9 },
    ],
  },
]

// One cell of the dot grid is 10 drawing units wide, with a small margin around the map.
const CELL = 10
const MARGIN = 20
const VIEW_WIDTH = MAP_COLS * CELL + MARGIN * 2
const VIEW_HEIGHT = MAP_ROWS * CELL + MARGIN * 2

// All land dots as a single path of zero-length round-capped segments: one element, any zoom.
const landPath = MAP_LAND.flatMap((row, r) =>
  Array.from(row).flatMap((cell, c) => (cell === '#' ? [`M${MARGIN + (c + 0.5) * CELL} ${MARGIN + (r + 0.5) * CELL}h0`] : [])),
).join('')

const markers = regions.flatMap(({ locations }) => locations).map((location, index) => {
  const { x, y } = mapPoint(location.lon, location.lat)
  return { ...location, number: index + 1, cx: MARGIN + x * CELL, cy: MARGIN + y * CELL }
})

export function DatacenterLocations(props: { copy?: HomeCopy; locale?: KmerLocale }) {
  const copy = () => props.copy ?? homeCopy('en')
  const locale = () => props.locale ?? 'en'
  const names = () => fixedLabels(locale())
  const place = (location: Location) => location.city ? location.label : location.id in names() ? names()[location.id as 'us-west'] : countryName(location, locale())

  return (
    <section data-kh-zone="datacenter-locations" class="section datacenter-locations" aria-labelledby="datacenter-locations-title">
      <Grid>
        <Column sm={4} md={8} lg={10}>
          <h2 id="datacenter-locations-title" class="section__title">{copy().dataCenterLocations}</h2>
          <p class="section__subtitle">{copy().regionAvailability}</p>
        </Column>
        <Column sm={4} md={8} lg={16}>
          <Tile class="datacenter-map">
            <svg
              class="datacenter-map__svg"
              viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
              role="img"
              aria-label={copy().availableRegions}
              preserveAspectRatio="xMidYMid meet"
            >
              <path class="datacenter-map__land" d={landPath} />
              <For each={markers}>
                {(marker) => (
                  <g class="datacenter-map__marker" data-marker={marker.id} transform={`translate(${marker.cx} ${marker.cy})`}>
                    <title>{marker.label}</title>
                    <circle class="datacenter-map__pulse" r="22" />
                    <circle class="datacenter-map__dot" r="19" />
                    <text class="datacenter-map__number" text-anchor="middle" dominant-baseline="central">{marker.number}</text>
                  </g>
                )}
              </For>
            </svg>

            <ul class="datacenter-locations__regions" aria-label={copy().availableRegions}>
              <For each={regions}>
                {(region) => (
                  <li class="datacenter-locations__region">
                    <span class="datacenter-locations__region-name">{names()[region.key]}</span>
                    <ul class="datacenter-locations__places">
                      <For each={region.locations}>
                        {(location) => (
                          <li class="datacenter-locations__place" data-place={location.id}>
                            <span class="datacenter-locations__number" aria-hidden="true">{markers.find((marker) => marker.id === location.id)?.number}</span>
                            <span>{place(location)}</span>
                            <span class="sr-only">{locale() === 'en' ? location.country : countryName(location, locale())}</span>
                          </li>
                        )}
                      </For>
                    </ul>
                  </li>
                )}
              </For>
            </ul>
          </Tile>
          <div class="datacenter-locations__brands" aria-label={copy().infrastructureTechnologies}>
            <img src="/brand/brands-ds-2.svg" alt="HPE and AMD EPYC" width="1200" height="200" loading="lazy" decoding="async" />
          </div>
        </Column>
      </Grid>
    </section>
  )
}
