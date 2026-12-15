// A single floating toast (top right) for feedback such as request errors
// (components/floating-toast.tsx of the Next.js site). It closes by itself after a few seconds.
import { ToastNotification } from '@/carbon'
import { createEffect, createSignal, on, onCleanup, Show } from 'solid-js'

type ToastKind = 'error' | 'info' | 'success' | 'warning'

export function FloatingToast(props: { kind: ToastKind; title: string | null | undefined; subtitle?: string; onClose?: () => void }) {
  const [dismissed, setDismissed] = createSignal(false)
  // A new message resets the dismissed state and starts its timer.
  createEffect(on(() => [props.title, props.subtitle], () => {
    setDismissed(false)
    if (!props.title) return
    const timer = window.setTimeout(() => close(), props.kind === 'error' ? 8000 : 5000)
    onCleanup(() => window.clearTimeout(timer))
  }, { defer: false }))
  const close = () => {
    setDismissed(true)
    props.onClose?.()
  }
  return (
    <Show when={props.title && !dismissed()}>
      <div class="floating-toast-region">
        <ToastNotification kind={props.kind} title={props.title!} subtitle={props.subtitle} role={props.kind === 'error' ? 'alert' : 'status'} onClose={close} />
      </div>
    </Show>
  )
}
