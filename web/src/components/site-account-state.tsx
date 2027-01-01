// Signed-in state from the dashboard's /auth-state bridge (iframe + postMessage), as in
// components/site-account-state.tsx of the Next.js site. The website never reads account data
// from cookies: any cookie scoped to .kmerhosting.com is readable by other subdomains.
import { Button } from '@/carbon'
import { User } from '@/carbon/icons'
import type { KmerLocale } from '@/lib/locales'
import { createMemo, createSignal, onCleanup, onMount, Show } from 'solid-js'

const dashUrl = 'https://dash.kmerhosting.com'
const dashOrigin = 'https://dash.kmerhosting.com'
const authBridgeUrl = `${dashUrl}/auth-state/`
const authStateMessageType = 'kmerhosting:auth-state'
const authStateRequestType = 'kmerhosting:auth-state-request'
const authBridgeTimeoutMs = 2500
const legacyAuthHintCookie = 'kmerhosting_auth_hint'

const signInLabels: Record<KmerLocale, string> = {
  en: 'Sign in',
  fr: 'Se connecter',
  es: 'Iniciar sesión',
  pt: 'Iniciar sessão',
  de: 'Anmelden',
  'zh-Hans': '登录', 'zh-Hant': '登入',
  ar: 'تسجيل الدخول',
  hi: 'साइन इन', pa: 'ਸਾਈਨ ਇਨ', gu: 'સાઇન ઇન', mr: 'साइन इन', te: 'సైన్ ఇన్', ta: 'உள்நுழை',
  bn: 'সাইন ইন',
  id: 'Masuk',
  ja: 'ログイン',
  ru: 'Войти',
  it: 'Accedi',
  ko: '로그인',
  tr: 'Giriş yap',
  vi: 'Đăng nhập',
  ur: 'سائن ان',
  nl: 'Inloggen',
  pl: 'Zaloguj się',
  fa: 'ورود',
}

type AuthState = {
  authenticated: boolean
  fullName?: string
  avatarUrl?: string | null
  email?: string
  creditCents?: number | null
  creditUpdatedAt?: string | null
}

const profileLabels: Partial<Record<KmerLocale, { email: string; credit: string; account: string; addCredit: string }>> = {
  en: { email: 'Email', credit: 'Account credit', account: 'Account settings', addCredit: 'Add credit' },
  fr: { email: 'E-mail', credit: 'Crédit du compte', account: 'Paramètres du compte', addCredit: 'Ajouter du crédit' },
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return ''
  return `${parts[0]?.[0] || ''}${parts.length > 1 ? parts[parts.length - 1]?.[0] || '' : ''}`.toUpperCase()
}

function expireLegacyAuthHintCookie() {
  if (!window.location.hostname.endsWith('kmerhosting.com')) return
  document.cookie = `${legacyAuthHintCookie}=; Path=/; Domain=.kmerhosting.com; Max-Age=0; SameSite=Lax; Secure`
}

function parseAuthStateMessage(origin: string, data: unknown): AuthState | null {
  if (origin !== dashOrigin) return null
  const payload = data as Record<string, unknown> | null
  if (!payload || typeof payload !== 'object' || payload.type !== authStateMessageType || typeof payload.authenticated !== 'boolean') return null
  if (!payload.authenticated) return { authenticated: false }
  return {
    authenticated: true,
    fullName: typeof payload.fullName === 'string' ? payload.fullName : undefined,
    avatarUrl: typeof payload.avatarUrl === 'string' && payload.avatarUrl ? payload.avatarUrl : null,
    email: typeof payload.email === 'string' ? payload.email : undefined,
    creditCents: typeof payload.creditCents === 'number' && Number.isFinite(payload.creditCents) ? payload.creditCents : null,
    creditUpdatedAt: typeof payload.creditUpdatedAt === 'string' ? payload.creditUpdatedAt : null,
  }
}

export function SiteAccountState(props: { locale: KmerLocale; dashLabel: string; accountLabel: string; closeSideNav: () => void }) {
  const [state, setState] = createSignal<AuthState>({ authenticated: false })
  const [profileOpen, setProfileOpen] = createSignal(false)
  // The iframe is only mounted after the message listener is in place, so the bridge's first
  // answer cannot arrive before we listen for it.
  const [bridgeSrc, setBridgeSrc] = createSignal<string>()
  let bridge: HTMLIFrameElement | undefined
  const fallbackInitials = createMemo(() => initials(state().fullName || ''))
  const labels = () => profileLabels[props.locale] || profileLabels.en!
  const credit = () => {
    const cents = state().creditCents
    return cents == null ? '—' : new Intl.NumberFormat(props.locale, { style: 'currency', currency: 'USD' }).format(cents / 100)
  }

  onMount(() => {
    expireLegacyAuthHintCookie()
    let answered = false
    // Signed-out UI is the fallback when the bridge does not answer in time.
    const fallback = window.setTimeout(() => {
      if (!answered) setState({ authenticated: false })
    }, authBridgeTimeoutMs)
    const receiveAuthState = (event: MessageEvent) => {
      if (event.origin !== dashOrigin) return
      if (bridge?.contentWindow && event.source !== bridge.contentWindow) return
      const next = parseAuthStateMessage(event.origin, event.data)
      if (!next) return
      answered = true
      window.clearTimeout(fallback)
      setState(next)
    }
    // Ask the bridge for a fresh state when the tab comes back.
    const requestRefresh = () => {
      if (document.visibilityState === 'hidden') return
      bridge?.contentWindow?.postMessage({ type: authStateRequestType }, dashOrigin)
    }
    window.addEventListener('message', receiveAuthState)
    setBridgeSrc(authBridgeUrl)
    window.addEventListener('focus', requestRefresh)
    window.addEventListener('pageshow', requestRefresh)
    document.addEventListener('visibilitychange', requestRefresh)
    onCleanup(() => {
      window.clearTimeout(fallback)
      window.removeEventListener('message', receiveAuthState)
      window.removeEventListener('focus', requestRefresh)
      window.removeEventListener('pageshow', requestRefresh)
      document.removeEventListener('visibilitychange', requestRefresh)
    })
  })

  onMount(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!profileOpen()) return
      const target = event.target as Element | null
      if (!target?.closest('.site-header__profile-menu')) setProfileOpen(false)
    }
    document.addEventListener('click', closeOnOutsideClick)
    onCleanup(() => document.removeEventListener('click', closeOnOutsideClick))
  })

  const closeAll = () => {
    props.closeSideNav()
    setProfileOpen(false)
  }

  return (
    <>
      <Show when={bridgeSrc()}>
        <iframe aria-hidden="true" class="site-header__auth-state-bridge" ref={bridge} src={bridgeSrc()} tabIndex={-1} title="" />
      </Show>
      <div class="site-header__account-state">
        <Show
          when={state().authenticated}
          fallback={
            <Button class="site-header__dash-button" href={`${dashUrl}/login`} kind="primary" onClick={() => props.closeSideNav()} size="sm">
              {signInLabels[props.locale] || signInLabels.en}
            </Button>
          }
        >
          <Button class="site-header__dash-button" href={`${dashUrl}/`} kind="primary" onClick={() => props.closeSideNav()} size="sm">
            {props.dashLabel}
          </Button>
          <div class="site-header__profile-menu">
            <Button
              data-kh-track="account.open"
              aria-expanded={profileOpen()}
              aria-haspopup="dialog"
              aria-label={state().fullName ? `${props.accountLabel}: ${state().fullName}` : props.accountLabel}
              class="site-header__profile-link"
              onClick={() => setProfileOpen((open) => !open)}
              title={state().fullName || props.accountLabel}
              type="button"
              kind="ghost"
              size="sm"
            >
              <Show
                when={state().avatarUrl}
                fallback={
                  <Show when={fallbackInitials()} fallback={<User aria-hidden="true" size={18} />}>
                    <span aria-hidden="true" class="site-header__profile-initials">{fallbackInitials()}</span>
                  </Show>
                }
              >
                <img alt="" class="site-header__profile-image" referrerPolicy="no-referrer" src={state().avatarUrl!} />
              </Show>
            </Button>
            <Show when={profileOpen()}>
              <div aria-label={props.accountLabel} class="site-header__profile-popover" role="dialog">
                <div class="site-header__profile-popover-identity">
                  <strong>{state().fullName || props.accountLabel}</strong>
                  <span>{state().email || '—'}</span>
                </div>
                <div class="site-header__profile-popover-credit">
                  <span>{labels().credit}</span>
                  <strong>{credit()}</strong>
                </div>
                <div class="site-header__profile-popover-actions">
                  <Button href={`${dashUrl}/?view=account`} kind="ghost" onClick={closeAll} size="sm">{labels().account}</Button>
                  <Button href={`${dashUrl}/?view=credit`} kind="primary" onClick={closeAll} size="sm">{labels().addCredit}</Button>
                </div>
              </div>
            </Show>
          </div>
        </Show>
      </div>
    </>
  )
}
