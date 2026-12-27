import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage, type PolicySection } from '@/components/legal-policy-page'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Third-Party Trademarks & Notices',
  description: 'Notices for third-party trademarks, logos, payment marks, operating-system marks and other brand assets displayed or referenced by KmerHosting.',
  alternates: { canonical: 'https://kmerhosting.com/third-party-notices' },
  openGraph: {
    title: 'Third-Party Trademarks & Notices',
    description: 'Notices for third-party trademarks, logos, payment marks, operating-system marks and other brand assets displayed or referenced by KmerHosting.',
    url: 'https://kmerhosting.com/third-party-notices',
    type: 'website',
  },
}

const sections: PolicySection[] = [
  {
    id: 'scope',
    title: '1. Scope',
    paragraphs: [
      'KmerHosting may display or reference third-party names, trademarks, service marks, logos and product names to identify supported technologies, control panels, operating systems, payment methods, integrations, demo environments and social destinations. These marks remain the property of their respective owners.',
      'A third-party mark appearing on KmerHosting does not by itself mean that the mark owner sponsors, endorses, certifies, operates, or is affiliated with KmerHosting. Any actual commercial, reseller, integration, or provider relationship is described separately where relevant.',
      'Trademark and logo rights are separate from software copyright and open-source licence rights. An open-source software licence does not automatically grant unrestricted rights to use the project name or logo.',
    ],
  },
  {
    id: 'control-panels',
    title: '2. Hosting and control-panel marks',
    bullets: [
      'cPanel® and WHM® are registered trademarks of cPanel, L.L.C. KmerHosting uses the cPanel name and logo only to identify cPanel-based hosting, related functionality, and the official cPanel demo environment.',
      'DirectAdmin is software provided by JBMC Software. KmerHosting uses the DirectAdmin name and official graphical resources only to identify DirectAdmin-based hosting, related functionality, and the official DirectAdmin demo environment.',
    ],
  },
  {
    id: 'operating-systems',
    title: '3. Operating-system and open-source project marks',
    paragraphs: [
      'Operating-system names and logos may be shown to identify an available or compatible operating system. KmerHosting does not claim ownership of those project marks and does not imply project endorsement.',
      'Programming-language, framework and database logos on the homepage come from Devicon (MIT License, Copyright (c) 2015 konpa) and are shown only to identify technologies that can run on KmerHosting services. The marks remain the property of their owners.',
    ],
    bullets: [
      'Linux® is the registered trademark of Linus Torvalds in the U.S. and other countries.',
      'Debian is a registered trademark owned by Software in the Public Interest, Inc. KmerHosting is not affiliated with or endorsed by the Debian Project.',
      'CentOS marks are trademarks of Red Hat, Inc. KmerHosting is not endorsed by the CentOS Project.',
      'Ubuntu is a registered trademark of Canonical Ltd. KmerHosting is not affiliated with or endorsed by Canonical solely because Ubuntu is offered or referenced.',
      'AlmaLinux OS marks are trademarks of the AlmaLinux OS Foundation. KmerHosting is not endorsed by the AlmaLinux OS Foundation.',
      'Rocky Linux marks are trademarks of The Rocky Enterprise Software Foundation. KmerHosting is not affiliated with or endorsed by the Foundation.',
      'FreeBSD and its marks are owned or administered by their respective rights holders, including The FreeBSD Foundation where applicable. Their use is solely descriptive of supported or available software.',
      'openSUSE and related marks are owned by their respective rights holders. Their use is solely descriptive of supported or available software.',
    ],
  },
  {
    id: 'payments',
    title: '4. Payment and financial-service marks',
    paragraphs: [
      'Payment names and marks are displayed only to identify payment methods or networks that may be available. Payment availability can vary by service, country, currency, account, provider and checkout. Display of a payment mark does not imply that the payment brand endorses KmerHosting.',
    ],
    bullets: [
      'Visa and the Visa brand marks are trademarks or other intellectual property of Visa and its affiliated entities.',
      'Mastercard and the Mastercard brand marks are trademarks or other intellectual property of Mastercard and its affiliated entities.',
      'PayPal and the PayPal marks are trademarks or other intellectual property of PayPal and its affiliated entities.',
      'Apple and Apple Pay are trademarks of Apple Inc. Apple Pay artwork and naming are subject to Apple’s applicable marketing and trademark guidelines.',
      'MTN, MoMo and MTN Mobile Money marks are the property of their respective MTN rights holders.',
      'Orange and Orange Money marks are the property of their respective Orange rights holders.',
    ],
  },
  {
    id: 'social-platforms',
    title: '5. Social and developer-platform marks',
    paragraphs: [
      'KmerHosting may use names or icons for GitHub, YouTube, LinkedIn, Slack and X to identify KmerHosting profiles, repositories, community destinations, or links to those services. Those names and marks belong to their respective owners and do not imply endorsement of KmerHosting.',
    ],
  },
  {
    id: 'images-media',
    title: '6. Images, artwork and other copyrighted material',
    paragraphs: [
      'Third-party photographs, illustrations, screenshots, artwork and other copyrighted material must be used under an applicable licence, permission, contractual right, or other lawful basis. Where a licence requires a visible attribution or specific notice, KmerHosting should provide it next to the material or in an applicable credits or notices section.',
      'A general notice on this page does not replace a licence, permission, attribution, brand guideline, or other condition required by a rights holder.',
    ],
  },
  {
    id: 'brand-use',
    title: '7. Brand-use principles',
    bullets: [
      'Third-party logos should be sourced from official brand resources where the owner requires official artwork.',
      'Third-party logos should not be recoloured, distorted, combined with the KmerHosting logo, or altered where the applicable brand rules prohibit those changes.',
      'KmerHosting branding should remain clearly distinguishable from third-party branding.',
      'Compatibility, availability, or support statements must be factual and must not be presented as certification, partnership, or endorsement unless that relationship actually exists.',
      'If a rights holder changes its brand or trademark rules, the current rules published by that rights holder control over this summary.',
    ],
  },
  {
    id: 'corrections',
    title: '8. Rights-holder requests and corrections',
    paragraphs: [
      'If you own or represent a trademark, logo, image, or other copyrighted work shown by KmerHosting and believe that an attribution is missing, an asset is outdated, or a use should be changed, contact hello@kmerhosting.com with the affected page and the relevant rights information. KmerHosting will review the request and make appropriate corrections where required.',
    ],
  },
]

export default function ThirdPartyNoticesPage() {
  return (
    <LegalPolicyPage policy="thirdParty"
      eyebrow="LEGAL NOTICE"
      title="Third-Party Trademarks & Notices"
      description="Ownership, attribution and non-affiliation notices for third-party brands and copyrighted material referenced by KmerHosting."
      effectiveDate="September 6, 2026"
      sections={sections}
    />
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('thirdParty'))
}
