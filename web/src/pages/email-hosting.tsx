import { ServiceLandingPage, serviceLandingMetadata } from '@/components/service-landing-page'

export const meta = () => serviceLandingMetadata('email-hosting')

export default function Page() {
  return <ServiceLandingPage path="email-hosting" />
}
