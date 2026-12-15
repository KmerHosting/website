import { For } from 'solid-js'
import { Column, Grid, Layer, StructuredListBody, StructuredListCell, StructuredListRow, StructuredListWrapper } from '@/carbon'

/** A titled block of name/description rows, shared by the trust, careers and compare pages. */
export function InfoSection(props: { id: string; title: string; intro?: string; rows: Array<[string, string]>; alt?: boolean }) {
  return (
    <section class={props.alt ? 'section products-section' : 'section'} aria-labelledby={props.id}>
      <Grid>
        <Column sm={4} md={4} lg={5}>
          <h2 id={props.id} class="section__title">{props.title}</h2>
          {props.intro ? <p class="section__subtitle">{props.intro}</p> : null}
        </Column>
        <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
          <Layer>
            <StructuredListWrapper aria-label={props.title}>
              <StructuredListBody>
                <For each={props.rows}>{([name, description]) => (
                  <StructuredListRow>
                    <StructuredListCell><strong>{name}</strong></StructuredListCell>
                    <StructuredListCell><p>{description}</p></StructuredListCell>
                  </StructuredListRow>
                )}</For>
              </StructuredListBody>
            </StructuredListWrapper>
          </Layer>
        </Column>
      </Grid>
    </section>
  )
}
