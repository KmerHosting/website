import { ServiceLandingPage, serviceLandingMetadata } from '@/components/service-landing-page'

export const meta = () => serviceLandingMetadata('domain-registration')

export default function Page() {
  return <ServiceLandingPage path="domain-registration" />
}
