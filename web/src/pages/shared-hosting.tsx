import { ServiceLandingPage, serviceLandingMetadata } from '@/components/service-landing-page'

export const meta = () => serviceLandingMetadata('shared-hosting')

export default function Page() {
  return <ServiceLandingPage path="shared-hosting" />
}
