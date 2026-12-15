import { ServiceLandingPage, serviceLandingMetadata } from '@/components/service-landing-page'

export const meta = () => serviceLandingMetadata('vps-hosting')

export default function Page() {
  return <ServiceLandingPage path="vps-hosting" />
}
