import { createSignal, onCleanup } from 'solid-js'
import { Button } from '@/carbon'
import { Checkmark, Copy } from '@/carbon/icons'

// "Copy code" button of an integration card (island): copies the quick start and shows
// "Copied" for 1.6 s, as the Next.js IntegrationsClient did.
export function QuickStartCopy(props: { value: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = createSignal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timer))

  const copy = async () => {
    await navigator.clipboard.writeText(props.value)
    setCopied(true)
    clearTimeout(timer)
    timer = setTimeout(() => setCopied(false), 1600)
  }

  return (
    <Button kind="ghost" size="sm" data-kh-track="copy.quick-start" renderIcon={copied() ? Checkmark : Copy} onClick={() => void copy()}>
      {copied() ? props.copiedLabel : props.label}
    </Button>
  )
}
