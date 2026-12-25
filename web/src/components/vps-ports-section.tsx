import { For } from 'solid-js'
import { Button, Column, Grid, Layer, StructuredListBody, StructuredListCell, StructuredListHead, StructuredListRow, StructuredListWrapper } from '@/carbon'
import type { KmerLocale } from '@/lib/locales'
import { docsHref } from '@/components/localized-href'
import { commitmentsCopy, extraPortsByPlan } from '@/lib/commitments-i18n'

/** VPS Hosting (LXC): how many ports each plan has on the shared public IPv4. */
export function VpsPortsSection(props: { locale: KmerLocale; localePrefix: string }) {
  const copy = commitmentsCopy(props.locale).ports
  return (
    <section class="section" id="ports" aria-labelledby="ports-title">
      <Grid>
        <Column sm={4} md={8} lg={12}>
          <h2 id="ports-title" class="section__title">{copy.title}</h2>
          <p class="section__subtitle">{copy.intro}</p>
          <Layer>
            <StructuredListWrapper class="commitment-table" aria-label={copy.title}>
              <StructuredListHead>
                <StructuredListRow head>
                  <StructuredListCell head>{copy.plan}</StructuredListCell>
                  <StructuredListCell head>{copy.extraPorts}</StructuredListCell>
                </StructuredListRow>
              </StructuredListHead>
              <StructuredListBody>
                <For each={extraPortsByPlan}>{([plan, ports]) => (
                  <StructuredListRow>
                    <StructuredListCell><strong>{plan}</strong></StructuredListCell>
                    <StructuredListCell>{ports || copy.none}</StructuredListCell>
                  </StructuredListRow>
                )}</For>
              </StructuredListBody>
            </StructuredListWrapper>
          </Layer>
          <div class="hero__actions">
            <Button href={docsHref('/docs/services/vps-network', props.locale)} kind="tertiary">{copy.docs}</Button>
            {/* The topic tells this link apart in the click statistics (behaviors/clicks.ts). */}
            <Button href={`${props.localePrefix}/support?topic=dedicated-ipv4`} kind="ghost">{copy.dedicated}</Button>
          </div>
        </Column>
      </Grid>
    </section>
  )
}
