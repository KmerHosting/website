// Live chat triggers (components/brevo-chat.tsx). The click is handled once for the whole page by
// behaviors/brevo.ts ([data-kh-livechat]), so these render as plain markup, inside islands or not.
import { Button, Link } from '@/carbon'

export function BrevoChatLink(props: { label: string; href?: string }) {
  return <Link href={props.href ?? '/support'} data-kh-livechat="" data-kh-track="chat.open">{props.label}</Link>
}

export function BrevoChatButton(props: { label: string; kind?: 'primary' | 'secondary' | 'tertiary' }) {
  return <Button kind={props.kind ?? 'primary'} data-kh-livechat="" data-kh-track="chat.open">{props.label}</Button>
}
