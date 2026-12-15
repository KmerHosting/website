import { ServiceLandingPage, serviceLandingMetadata } from '@/components/service-landing-page'

export const meta = () => serviceLandingMetadata('reseller-hosting')

export default function Page() {
  return <ServiceLandingPage path="reseller-hosting" />
}
