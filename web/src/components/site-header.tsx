// Site header (island): Carbon UI shell header with the language menu, the theme switch, the
// account state and the side menu of small screens. Same markup and behaviour as
// components/site-header.tsx of the Next.js site.
import { buttonClass, uid } from '@/carbon'
import { Application, Asleep, Checkmark, Close, Currency, DataBase, Document, Email, Light, Menu, Partnership, VirtualMachine, Terminal, Wikis } from '@/carbon/icons'
import { isRtl, LOCALES, localeCookie, type CommonMessages, type KmerLocale } from '@/lib/locales'
import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { theme, toggleTheme } from '@/behaviors/theme'
import { LanguageFlag } from '@/components/language-flag'
import { localizedHref, stripLocale } from '@/components/localized-href'
import { SiteAccountState } from '@/components/site-account-state'
import type { SiteShellCopy } from '@/lib/site-i18n'

export type HeaderCopy = SiteShellCopy & { skip: string } & Pick<CommonMessages, 'language' | 'createAccount'>

// The same links, in the same order, on desktop and in the small screen menu.
const navLinks = [
  { href: '/vps-hosting', label: 'navVps', icon: VirtualMachine },
  { href: '/services/bare-metal-server', label: 'navDedicated', icon: Terminal },
  { href: '/shared-hosting', label: 'navShared', icon: Application },
  { href: '/reseller-hosting', label: 'navReseller', icon: Partnership },
  { href: '/services/database-hosting', label: 'navDatabase', icon: DataBase },
  { href: '/domain-registration', label: 'navDomains', icon: Wikis },
  { href: '/email-hosting', label: 'navEmail', icon: Email },
  { href: '/pricing', label: 'pricing', icon: Currency },
  { href: '/docs', label: 'docs', icon: Document },
] as const

function MobileMenu(props: { copy: HeaderCopy; locale: KmerLocale; onNavigate: () => void }) {
  return (
    <li class="mobile-menu" data-kh-placement="menu">
      <ul class="mobile-menu__grid">
        <For each={navLinks}>
          {(link) => {
            const Icon = link.icon
            return (
              <li>
                <a class="mobile-menu__tile" href={localizedHref(link.href, props.locale)} onClick={() => props.onNavigate()}>
                  <Icon size={32} class="mobile-menu__icon" aria-hidden="true" />
                  <span class="mobile-menu__label">{props.copy[link.label]}</span>
                </a>
              </li>
            )
          }}
        </For>
      </ul>
    </li>
  )
}

function LanguageMenu(props: { locale: KmerLocale; copy: HeaderCopy; pathname: string; closeSideNav: () => void }) {
  const [open, setOpen] = createSignal(false)
  const [position, setPosition] = createSignal({ left: 0, top: 0 })
  const tooltipId = uid('tooltip')
  const menuId = uid('overflow-menu')
  let trigger: HTMLButtonElement | undefined
  let menu: HTMLUListElement | undefined
  const current = () => LOCALES.find((item) => item.code === props.locale)
  const label = () => `${props.copy.language}: ${current()?.nativeLabel || props.locale}`

  const place = () => {
    if (!trigger) return
    const box = trigger.getBoundingClientRect()
    const width = menu?.offsetWidth ?? 0
    // Carbon's flipped bottom placement: right edges aligned, just under the button.
    setPosition({ left: box.right - width + window.scrollX, top: box.bottom + window.scrollY })
  }
  const toggle = () => {
    const next = !open()
    setOpen(next)
    if (next) {
      props.closeSideNav()
      requestAnimationFrame(() => {
        place()
        menu?.querySelector<HTMLElement>('[aria-current="true"], .cds--overflow-menu-options__btn')?.focus()
      })
    }
  }
  const close = (focus = false) => {
    setOpen(false)
    if (focus) trigger?.focus()
  }

  onMount(() => {
    const onDocument = (event: MouseEvent) => {
      if (!open()) return
      const target = event.target as Node
      if (menu?.contains(target) || trigger?.contains(target)) return
      close()
    }
    const onResize = () => { if (open()) place() }
    document.addEventListener('click', onDocument)
    window.addEventListener('resize', onResize)
    onCleanup(() => {
      document.removeEventListener('click', onDocument)
      window.removeEventListener('resize', onResize)
    })
  })

  const selectLocale = (next: KmerLocale) => {
    close()
    if (next === props.locale) return
    document.cookie = localeCookie(next, window.location.hostname.endsWith('kmerhosting.com') ? '.kmerhosting.com' : undefined)
    document.documentElement.lang = next
    document.documentElement.dir = isRtl(next) ? 'rtl' : 'ltr'
    const bare = stripLocale(window.location.pathname || props.pathname)
    const target = next === 'en' ? bare : `/${next}${bare === '/' ? '/' : bare}`
    window.location.assign(`${target}${window.location.search}${window.location.hash}`)
  }

  const onMenuKey = (event: KeyboardEvent) => {
    const items = Array.from(menu?.querySelectorAll<HTMLElement>('.cds--overflow-menu-options__btn') ?? [])
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      items[(index + 1) % items.length]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      items[(index - 1 + items.length) % items.length]?.focus()
    } else if (event.key === 'Tab') {
      close()
    }
  }

  return (
    <span class="cds--overflow-menu__wrapper" aria-owns={open() ? menuId : undefined}>
      <span class="cds--popover-container cds--popover--caret cds--popover--high-contrast cds--popover--bottom cds--tooltip cds--icon-tooltip">
        <div class="cds--tooltip-trigger__wrapper">
          <button
            ref={trigger}
            data-kh-track="language.open"
            aria-haspopup="true"
            aria-expanded={open() ? 'true' : 'false'}
            aria-controls={open() ? menuId : undefined}
            aria-labelledby={tooltipId}
            class={`site-header__language-menu cds--header__action cds--overflow-menu${open() ? ' cds--overflow-menu--open' : ''} cds--overflow-menu--lg cds--layout--size-lg ${buttonClass({ kind: 'ghost', size: 'lg', hasIconOnly: true })}`}
            type="button"
            onClick={toggle}
          >
            <LanguageFlag emoji={current()?.flag} />
          </button>
        </div>
        <span aria-hidden="true" id={tooltipId} role="tooltip" class="cds--popover">
          <span class="cds--popover-content cds--tooltip-content">{label()}<span class="cds--popover-caret" /></span>
        </span>
      </span>
      <Show when={open()}>
        <Portal>
          <ul
            ref={menu}
            class="site-header__language-menu-options cds--overflow-menu-options cds--overflow-menu--flip cds--overflow-menu-options--open cds--overflow-menu-options--lg cds--layout--size-lg"
            tabIndex={-1}
            role="menu"
            aria-label={label()}
            id={menuId}
            data-floating-menu-direction="bottom"
            style={{ left: `${position().left}px`, top: `${position().top}px`, right: 'auto' }}
            onKeyDown={onMenuKey}
          >
            <For each={LOCALES}>
              {(item) => (
                <li class="cds--overflow-menu-options__option" role="none">
                  <button
                    class={`cds--overflow-menu-options__btn ${item.code === props.locale ? 'site-header__language-option site-header__language-option--current' : 'site-header__language-option'}`}
                    role="menuitem"
                    data-kh-track="language.choose"
                    data-kh-placement="menu"
                    tabIndex={-1}
                    aria-current={item.code === props.locale ? 'true' : undefined}
                    onClick={() => selectLocale(item.code)}
                  >
                    <span class="site-header__language-row">
                      <LanguageFlag emoji={item.flag} />
                      <span class="site-header__language-names">
                        <span class="site-header__language-native" lang={item.code} dir={isRtl(item.code) ? 'rtl' : 'ltr'}>{item.nativeLabel}</span>
                        <Show when={item.label !== item.nativeLabel}>
                          <span class="site-header__language-english" lang="en">{item.label}</span>
                        </Show>
                      </span>
                      <Show when={item.code === props.locale}>
                        <Checkmark size={16} aria-hidden="true" class="site-header__language-check" />
                      </Show>
                    </span>
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Portal>
      </Show>
    </span>
  )
}

// On desktop, when the links do not fit next to the logo and the actions, the header switches
// to the menu button and the side menu instead of letting the sign-in button slide out.
function useHeaderFold() {
  const [fold, setFold] = createSignal(false)
  onMount(() => {
    const check = () => {
      const header = document.querySelector<HTMLElement>('.site-header')
      const list = header?.querySelector<HTMLElement>('.cds--header__nav .cds--header__menu-bar')
      const brand = header?.querySelector<HTMLElement>('.site-header__brand')
      const bar = header?.querySelector<HTMLElement>('.cds--header__global')
      if (!header || !list || !brand || !bar || window.innerWidth < 1056) {
        setFold(false)
        return
      }
      const actions = [...bar.children].map((child) => child.getBoundingClientRect()).filter((box) => box.width > 0)
      const actionsLeft = actions.length ? Math.min(...actions.map((box) => box.left)) : bar.getBoundingClientRect().right
      const room = actionsLeft - brand.getBoundingClientRect().right - 32
      const linksWidth = [...list.children].reduce((sum, item) => sum + item.getBoundingClientRect().width, 0)
      setFold(linksWidth > room)
    }
    check()
    const observer = new ResizeObserver(check)
    observer.observe(document.documentElement)
    void document.fonts?.ready.then(check)
    onCleanup(() => observer.disconnect())
  })
  return fold
}

export function SiteHeader(props: { locale: KmerLocale; copy: HeaderCopy; pathname: string }) {
  const [expanded, setExpanded] = createSignal(false)
  const isDark = () => theme() === 'g100'
  const barePath = () => stripLocale(props.pathname || '/')
  const fold = useHeaderFold()
  const themeTooltip = uid('tooltip')
  const closeSideNav = () => setExpanded(false)

  onMount(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && expanded()) setExpanded(false)
    }
    window.addEventListener('keydown', onKey)
    onCleanup(() => window.removeEventListener('keydown', onKey))
  })

  return (
    <header aria-label="KmerHosting" data-kh-zone="site.header" class={`cds--header site-header${fold() ? ' site-header--fold' : ''}`}>
      <a class="cds--skip-to-content" href="#main-content" tabIndex={0}>{props.copy.skip}</a>
      <button
        data-kh-track="menu.toggle"
        aria-expanded={expanded() ? 'true' : 'false'}
        aria-label={expanded() ? props.copy.closeNavigation : props.copy.openNavigation}
        class={`cds--header__action${expanded() ? ' cds--header__action--active' : ''} cds--header__menu-trigger cds--header__menu-toggle cds--header__menu-toggle__hidden`}
        title={expanded() ? props.copy.closeNavigation : props.copy.openNavigation}
        type="button"
        onClick={() => setExpanded((value) => !value)}
      >
        <Show when={expanded()} fallback={<Menu size={20} />}>
          <Close size={20} />
        </Show>
      </button>
      <a href={localizedHref('/', props.locale)} class="cds--header__name site-header__brand">
        <span>
          <img
            alt=""
            loading="eager"
            width="32"
            height="32"
            decoding="async"
            class="site-header__brand-image"
            src={isDark() ? '/brand/logo-white-transparent.png' : '/brand/logo-blue-transparent.png'}
          />
        </span>
      </a>
      <nav aria-label={props.copy.primaryNavigation} class="cds--header__nav">
        <ul class="cds--header__menu-bar">
          <For each={navLinks}>
            {(link) => (
              <li>
                <a
                  href={localizedHref(link.href, props.locale)}
                  // Carbon's HeaderMenuItem drops the --current class when aria-current is "page".
                  class="cds--header__menu-item"
                  tabIndex={0}
                  aria-current={barePath() === link.href ? 'page' : undefined}
                >
                  <span class="cds--text-truncate--end">{props.copy[link.label]}</span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </nav>
      <div class="cds--header__global">
        <LanguageMenu locale={props.locale} copy={props.copy} pathname={props.pathname} closeSideNav={closeSideNav} />
        <span class="cds--popover-container cds--popover--caret cds--popover--high-contrast cds--popover--bottom-end cds--tooltip cds--icon-tooltip">
          <div class="cds--tooltip-trigger__wrapper">
            <button
              data-kh-track="theme.toggle"
              aria-label={isDark() ? props.copy.useLightTheme : props.copy.useDarkTheme}
              aria-labelledby={themeTooltip}
              class={`cds--header__action ${buttonClass({ kind: 'ghost', size: 'lg', hasIconOnly: true })}`}
              type="button"
              onClick={toggleTheme}
            >
              <Show when={isDark()} fallback={<Asleep size={20} />}>
                <Light size={20} />
              </Show>
            </button>
          </div>
          <span aria-hidden="true" id={themeTooltip} role="tooltip" class="cds--popover">
            <span class="cds--popover-content cds--tooltip-content">
              {isDark() ? props.copy.useLightTheme : props.copy.useDarkTheme}
              <span class="cds--popover-caret" />
            </span>
          </span>
        </span>
        <SiteAccountState locale={props.locale} dashLabel={props.copy.dash} accountLabel={props.copy.account} closeSideNav={closeSideNav} />
      </div>
      <div class={`cds--side-nav__overlay${expanded() ? ' cds--side-nav__overlay--active' : ''}`} onClick={closeSideNav} />
      <nav
        tabIndex={-1}
        class={`cds--side-nav__navigation cds--side-nav${expanded() ? ' cds--side-nav--expanded' : ''} cds--side-nav--ux cds--side-nav--hidden`}
        aria-label={props.copy.mobileNavigation}
      >
        <ul class="cds--side-nav__items">
          <ul class="cds--side-nav__header-navigation">
            <MobileMenu copy={props.copy} locale={props.locale} onNavigate={closeSideNav} />
          </ul>
        </ul>
      </nav>
    </header>
  )
}
