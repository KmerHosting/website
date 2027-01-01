// Carbon Design System components for Solid. Each one prints the markup and the cds-- classes
// @carbon/react 1.x prints, so the stylesheet from @carbon/styles (the same Sass @carbon/react
// ships) gives the same look. Behaviour that Carbon React kept in component state (accordion,
// tooltip, copy button) lives in ../behaviors.ts so it also works on pages rendered without
// JavaScript islands.
import { createUniqueId, For, Show, splitProps, type JSX } from 'solid-js'
import type { IconComponent } from './icon'
import {
  CheckmarkFilled,
  ChevronDown,
  ChevronRight,
  Close,
  Copy,
  ErrorFilled,
  InformationFilled,
  Launch,
  Search as SearchIcon,
  WarningFilled,
} from './icons'

/** Ids for labels and aria links: the same on the server and when an island hydrates. */
export function uid(prefix: string) {
  return `${prefix}-${createUniqueId()}`
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

type Size = 'sm' | 'md' | 'lg' | 'xl' | '2xl'
type Span = number | { span: number; offset?: number }

// Layout ---------------------------------------------------------------------------------------

export function Grid(props: { class?: string; narrow?: boolean; condensed?: boolean; fullWidth?: boolean; children?: JSX.Element; id?: string; 'aria-label'?: string }) {
  return (
    <div
      id={props.id}
      aria-label={props['aria-label']}
      class={cx(props.class, 'cds--css-grid', props.narrow && 'cds--css-grid--narrow', props.condensed && 'cds--css-grid--condensed', props.fullWidth && 'cds--css-grid--full-width')}
    >
      {props.children}
    </div>
  )
}

function spanClasses(name: string, value: Span | undefined) {
  if (value === undefined) return []
  if (typeof value === 'number') return [`cds--${name}:col-span-${value}`]
  const out: string[] = []
  if (value.offset !== undefined) out.push(value.offset > 0 ? `cds--${name}:col-start-${value.offset + 1}` : `cds--${name}:col-start-auto`)
  out.push(`cds--${name}:col-span-${value.span}`)
  return out
}

export function Column(props: { sm?: Span; md?: Span; lg?: Span; xlg?: Span; max?: Span; class?: string; children?: JSX.Element; as?: 'div' | 'li' }) {
  const classes = () => cx(props.class, ...spanClasses('sm', props.sm), ...spanClasses('md', props.md), ...spanClasses('lg', props.lg), ...spanClasses('xlg', props.xlg), ...spanClasses('max', props.max), 'cds--css-grid-column')
  return props.as === 'li' ? <li class={classes()}>{props.children}</li> : <div class={classes()}>{props.children}</div>
}

/** Carbon Layer: the next layer level (Layer inside the page is layer two, as in Carbon React). */
export function Layer(props: { level?: 0 | 1 | 2; class?: string; children?: JSX.Element }) {
  const name = () => ['cds--layer-one', 'cds--layer-two', 'cds--layer-three'][props.level ?? 1]
  return <div class={cx(name(), props.class)}>{props.children}</div>
}

export function Theme(props: { theme: 'white' | 'g10' | 'g90' | 'g100'; class?: string; children?: JSX.Element; as?: 'div' | 'footer' | 'section'; id?: string; 'aria-label'?: string }) {
  const [local, rest] = splitProps(props, ['theme', 'class', 'children', 'as'])
  const classes = () => cx(local.class, `cds--${local.theme}`, 'cds--layer-one')
  if (local.as === 'footer') return <footer class={classes()} {...rest}>{local.children}</footer>
  if (local.as === 'section') return <section class={classes()} {...rest}>{local.children}</section>
  return <div class={classes()} {...rest}>{local.children}</div>
}

// Buttons and links ----------------------------------------------------------------------------

export type ButtonKind = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger' | 'danger--tertiary' | 'danger--ghost'

export type ButtonProps = {
  kind?: ButtonKind
  size?: Size
  href?: string
  target?: string
  rel?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  class?: string
  renderIcon?: IconComponent
  iconDescription?: string
  hasIconOnly?: boolean
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>
  children?: JSX.Element
  id?: string
  title?: string
  tabIndex?: number
  form?: string
  download?: string
  'aria-label'?: string
  'aria-expanded'?: boolean
  'aria-haspopup'?: JSX.HTMLAttributes<HTMLElement>['aria-haspopup']
  'aria-controls'?: string
  'aria-describedby'?: string
  'aria-current'?: JSX.HTMLAttributes<HTMLElement>['aria-current']
  'aria-pressed'?: boolean
  'data-kh-action'?: string
  'data-kh-livechat'?: string
  'data-carbon-action'?: string
}

export function buttonClass(props: Pick<ButtonProps, 'kind' | 'size' | 'class' | 'disabled' | 'hasIconOnly'>) {
  return cx(
    props.class,
    'cds--btn',
    props.size && props.size !== 'lg' && `cds--btn--${props.size} cds--layout--size-${props.size}`,
    props.size === 'lg' && 'cds--btn--lg cds--layout--size-lg',
    `cds--btn--${props.kind ?? 'primary'}`,
    props.disabled && 'cds--btn--disabled',
    props.hasIconOnly && 'cds--btn--icon-only',
  )
}

export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, ['kind', 'size', 'href', 'type', 'class', 'renderIcon', 'iconDescription', 'hasIconOnly', 'children', 'disabled'])
  const icon = () => {
    const Icon = local.renderIcon
    return Icon ? <Icon size={16} class="cds--btn__icon" aria-label={local.hasIconOnly ? undefined : undefined} /> : null
  }
  const classes = () => buttonClass(local)
  if (local.href && !local.disabled) {
    return (
      <a class={classes()} href={local.href} {...rest}>
        {local.children}
        {icon()}
      </a>
    )
  }
  return (
    <button class={classes()} disabled={local.disabled} type={local.type ?? 'button'} {...rest}>
      {local.children}
      {icon()}
    </button>
  )
}

export function Link(props: {
  href?: string
  class?: string
  inline?: boolean
  size?: 'sm' | 'md' | 'lg'
  target?: string
  rel?: string
  renderIcon?: IconComponent
  children?: JSX.Element
  onClick?: JSX.EventHandlerUnion<HTMLAnchorElement, MouseEvent>
  id?: string
  hrefLang?: string
  'aria-label'?: string
  'aria-current'?: JSX.HTMLAttributes<HTMLElement>['aria-current']
  download?: string
  'data-kh-livechat'?: string
}) {
  const [local, rest] = splitProps(props, ['class', 'inline', 'size', 'renderIcon', 'children', 'rel', 'target'])
  const rel = () => local.rel ?? (local.target === '_blank' ? 'noopener' : undefined)
  return (
    <a
      class={cx('cds--link', local.inline && 'cds--link--inline', local.size && local.size !== 'md' && `cds--link--${local.size}`, local.renderIcon && 'cds--link--icon', local.class)}
      rel={rel()}
      target={local.target}
      {...rest}
    >
      {local.children}
      <Show when={local.renderIcon}>
        {(Icon) => {
          const Glyph = Icon()
          return <span class="cds--link__icon"><Glyph size={16} /></span>
        }}
      </Show>
    </a>
  )
}

/** HeaderGlobalAction, IconButton and the other icon-only buttons: a button in a Carbon tooltip. */
export function IconButton(props: {
  label: string
  align?: string
  kind?: ButtonKind
  size?: Size
  class?: string
  buttonClass?: string
  onClick?: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
  children?: JSX.Element
  'aria-label'?: string
  'aria-expanded'?: boolean
  'aria-haspopup'?: JSX.HTMLAttributes<HTMLElement>['aria-haspopup']
  ref?: (el: HTMLButtonElement) => void
  /** Name in the usage statistics (lib/usage-events.ts). */
  'data-kh-track'?: string
}) {
  const tooltipId = uid('tooltip')
  return (
    <span class={cx('cds--popover-container cds--popover--caret cds--popover--high-contrast', `cds--popover--${props.align ?? 'top'}`, 'cds--tooltip cds--icon-tooltip', props.class)}>
      <div class="cds--tooltip-trigger__wrapper">
        <button
          ref={props.ref}
          aria-label={props['aria-label']}
          aria-expanded={props['aria-expanded']}
          aria-haspopup={props['aria-haspopup']}
          aria-labelledby={tooltipId}
          class={buttonClass({ kind: props.kind ?? 'primary', size: props.size, class: props.buttonClass, hasIconOnly: true })}
          type="button"
          data-kh-track={props['data-kh-track']}
          onClick={props.onClick}
        >
          {props.children}
        </button>
      </div>
      <span aria-hidden="true" id={tooltipId} role="tooltip" class="cds--popover">
        <span class="cds--popover-content cds--tooltip-content">{props.label}</span>
        <span class="cds--popover-caret" />
      </span>
    </span>
  )
}

// Tiles and tags -------------------------------------------------------------------------------

export function Tile(props: { class?: string; children?: JSX.Element; id?: string; 'aria-label'?: string; role?: JSX.HTMLAttributes<HTMLElement>['role'] }) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return <div class={cx('cds--tile', local.class)} {...rest}>{local.children}</div>
}

/** Clickable tile with the v12 default arrow icon (the site enables enableV12TileDefaultIcons). */
export function ClickableTile(props: { href: string; class?: string; children?: JSX.Element; target?: string; rel?: string; 'aria-label'?: string; 'data-kh-livechat'?: string }) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <a class={cx('cds--link cds--tile cds--tile--clickable', local.class)} {...rest}>
      {local.children}
      <Launch size={16} class="cds--tile--icon" aria-hidden="true" />
    </a>
  )
}

export function Tag(props: { type?: string; size?: 'sm' | 'md' | 'lg'; class?: string; children: string; id?: string }) {
  const id = props.id ?? uid('tag-id')
  return (
    <div id={id} class={cx('cds--tag', props.size && props.size !== 'md' && `cds--tag--${props.size} cds--layout--size-${props.size}`, props.type && `cds--tag--${props.type}`, props.class)}>
      <span title={props.children} class="cds--tag__label" dir="auto">{props.children}</span>
    </div>
  )
}

// Accordion (open and close handled by behaviors.ts) -------------------------------------------

export function Accordion(props: { class?: string; size?: 'sm' | 'md' | 'lg'; align?: 'start' | 'end'; isFlush?: boolean; children?: JSX.Element }) {
  return (
    <ul class={cx('cds--accordion', props.class, `cds--accordion--${props.align ?? 'end'}`, props.isFlush && 'cds--accordion--flush', props.size && `cds--accordion--${props.size} cds--layout--size-${props.size}`)}>
      {props.children}
    </ul>
  )
}

export function AccordionItem(props: { title: JSX.Element; open?: boolean; class?: string; children?: JSX.Element; 'data-kh-track'?: string }) {
  const id = uid('accordion-item')
  return (
    <li class={cx('cds--accordion__item', props.open && 'cds--accordion__item--active', props.class)}>
      <button type="button" aria-controls={id} aria-expanded={props.open ? 'true' : 'false'} class="cds--accordion__heading" data-kh-track={props['data-kh-track'] ?? 'accordion.toggle'}>
        <ChevronRight size={16} class="cds--accordion__arrow" />
        <div class="cds--accordion__title" dir="auto">{props.title}</div>
      </button>
      <div class="cds--accordion__wrapper">
        <div id={id} class="cds--accordion__content">{props.children}</div>
      </div>
    </li>
  )
}

// Notifications --------------------------------------------------------------------------------

type NotificationKind = 'info' | 'error' | 'success' | 'warning'
const notificationIcons: Record<NotificationKind, IconComponent> = {
  info: InformationFilled,
  error: ErrorFilled,
  success: CheckmarkFilled,
  warning: WarningFilled,
}

export function InlineNotification(props: {
  kind?: NotificationKind
  lowContrast?: boolean
  hideCloseButton?: boolean
  title?: JSX.Element
  subtitle?: JSX.Element
  class?: string
  role?: JSX.HTMLAttributes<HTMLElement>['role']
  children?: JSX.Element
  onClose?: () => void
}) {
  const kind = () => props.kind ?? 'error'
  const Icon = notificationIcons[props.kind ?? 'error']
  return (
    <div
      role={props.role ?? 'status'}
      class={cx('cds--inline-notification', props.lowContrast && 'cds--inline-notification--low-contrast', `cds--inline-notification--${kind()}`, props.hideCloseButton && 'cds--inline-notification--hide-close-button', props.class)}
    >
      <div class="cds--inline-notification__details">
        <Icon size={20} aria-hidden="true" class="cds--inline-notification__icon" />
        <div class="cds--inline-notification__text-wrapper">
          <Show when={props.title}><div class="cds--inline-notification__title" dir="auto">{props.title}</div></Show>
          <Show when={props.subtitle}><div class="cds--inline-notification__subtitle" dir="auto">{props.subtitle}</div></Show>
          {props.children}
        </div>
      </div>
      <Show when={!props.hideCloseButton}>
        <button type="button" aria-label="close notification" title="close notification" class="cds--inline-notification__close-button" data-kh-dismiss="" data-kh-track="notice.close" onClick={() => props.onClose?.()}>
          <Close size={16} class="cds--inline-notification__close-icon" />
        </button>
      </Show>
    </div>
  )
}

export function ToastNotification(props: { kind?: NotificationKind; title?: JSX.Element; subtitle?: JSX.Element; class?: string; onClose?: () => void; role?: JSX.HTMLAttributes<HTMLElement>['role'] }) {
  const kind = () => props.kind ?? 'error'
  const Icon = notificationIcons[props.kind ?? 'error']
  return (
    <div role={props.role ?? 'status'} class={cx('cds--toast-notification', `cds--toast-notification--${kind()}`, props.class)}>
      <Icon size={20} aria-hidden="true" class="cds--toast-notification__icon" />
      <div class="cds--toast-notification__details">
        <Show when={props.title}><div class="cds--toast-notification__title" dir="auto">{props.title}</div></Show>
        <Show when={props.subtitle}><div class="cds--toast-notification__subtitle" dir="auto">{props.subtitle}</div></Show>
      </div>
      <button type="button" aria-label="close notification" title="close notification" class="cds--toast-notification__close-button" data-kh-track="notice.close" onClick={() => props.onClose?.()}>
        <Close size={16} class="cds--toast-notification__close-icon" />
      </button>
    </div>
  )
}

// Content switcher -----------------------------------------------------------------------------

export function ContentSwitcher(props: {
  items: { name: string; text: string }[]
  selectedIndex: number
  onChange: (item: { index: number; name: string }) => void
  /** Name in the usage statistics, or the comparison of periods (items named by their months). */
  'data-kh-track': string
  periodOf?: (name: string) => number | undefined
  class?: string
  'aria-label'?: string
}) {
  const focusAt = (event: KeyboardEvent, index: number) => {
    const count = props.items.length
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % count
    else if (event.key === 'ArrowLeft') next = (index - 1 + count) % count
    else return
    event.preventDefault()
    const container = (event.currentTarget as HTMLElement).parentElement
    const target = container?.children[next] as HTMLElement | undefined
    target?.focus()
    props.onChange({ index: next, name: props.items[next].name })
  }
  return (
    <div
      aria-label={props['aria-label']}
      role="tablist"
      class={cx('cds--content-switcher', props.class, 'cds--layout-constraint--size__default-md cds--layout-constraint--size__min-sm cds--layout-constraint--size__max-lg')}
    >
      <For each={props.items}>
        {(item, index) => (
          <button
            type="button"
            role="tab"
            tabIndex={props.selectedIndex === index() ? 0 : -1}
            aria-selected={props.selectedIndex === index() ? 'true' : 'false'}
            data-kh-track={props['data-kh-track']}
            data-kh-event={props.periodOf ? 'plan_compare' : undefined}
            data-kh-period={props.periodOf?.(item.name)}
            class={cx('cds--content-switcher-btn', props.selectedIndex === index() && 'cds--content-switcher--selected')}
            onClick={() => props.onChange({ index: index(), name: item.name })}
            onKeyDown={(event) => focusAt(event, index())}
          >
            <span class="cds--content-switcher__label" title={item.text}>{item.text}</span>
          </button>
        )}
      </For>
    </div>
  )
}

// Form controls --------------------------------------------------------------------------------

export function Form(props: JSX.FormHTMLAttributes<HTMLFormElement>) {
  const [local, rest] = splitProps(props, ['class', 'children', 'noValidate'])
  return <form class={cx('cds--form', local.class)} novalidate={local.noValidate} {...rest}>{local.children}</form>
}

type FieldProps = {
  id: string
  labelText: JSX.Element
  name?: string
  value?: string
  placeholder?: string
  required?: boolean
  invalid?: boolean
  invalidText?: JSX.Element
  helperText?: JSX.Element
  disabled?: boolean
  maxLength?: number
  autoComplete?: string
  class?: string
  onInput?: (value: string) => void
}

export function TextInput(props: FieldProps & { size?: 'sm' | 'md' | 'lg'; type?: string; tabIndex?: number; inputMode?: JSX.HTMLAttributes<HTMLInputElement>['inputMode']; pattern?: string }) {
  return (
    <div class={cx('cds--form-item cds--text-input-wrapper', props.class)}>
      <div class="cds--text-input__label-wrapper">
        <label for={props.id} class={cx('cds--label', props.disabled && 'cds--label--disabled')} dir="auto">{props.labelText}</label>
      </div>
      <div class="cds--text-input__field-outer-wrapper">
        <div class="cds--text-input__field-wrapper" data-invalid={props.invalid ? 'true' : undefined}>
          <input
            id={props.id}
            name={props.name}
            placeholder={props.placeholder}
            type={props.type ?? 'text'}
            class={cx('cds--text-input', props.size && props.size !== 'md' && `cds--text-input--${props.size} cds--layout--size-${props.size}`, props.invalid && 'cds--text-input--invalid')}
            title={props.placeholder}
            required={props.required}
            disabled={props.disabled}
            maxLength={props.maxLength}
            autocomplete={props.autoComplete}
            inputMode={props.inputMode}
            pattern={props.pattern}
            tabIndex={props.tabIndex}
            value={props.value}
            aria-describedby={!props.invalid && props.helperText ? `${props.id}-helper-text` : undefined}
            data-invalid={props.invalid ? 'true' : undefined}
            aria-invalid={props.invalid ? 'true' : undefined}
            aria-errormessage={props.invalid ? `${props.id}-error-msg` : undefined}
            onInput={(event) => props.onInput?.(event.currentTarget.value)}
          />
          <Show when={props.invalid}>
            <WarningFilled size={16} class="cds--text-input__invalid-icon" />
          </Show>
          <span class="cds--text-input__counter-alert" role="alert" aria-live="assertive" aria-atomic="true" />
        </div>
        <Show when={props.invalid && props.invalidText}>
          <div class="cds--form-requirement" id={`${props.id}-error-msg`} dir="auto">{props.invalidText}</div>
        </Show>
        <Show when={!props.invalid && props.helperText}>
          <div class="cds--form__helper-text" id={`${props.id}-helper-text`} dir="auto">{props.helperText}</div>
        </Show>
      </div>
    </div>
  )
}

export function TextArea(props: FieldProps & { rows?: number; maxCount?: number; hideLabel?: boolean; autoCapitalize?: JSX.HTMLAttributes<HTMLElement>['autocapitalize']; spellcheck?: boolean }) {
  const helperId = uid('text-area-helper-text-id')
  return (
    <div class={cx('cds--form-item', props.class)}>
      <div class="cds--text-area__label-wrapper">
        <label for={props.id} class={cx('cds--label', props.hideLabel && 'cds--visually-hidden')} dir="auto">{props.labelText}</label>
        <Show when={props.maxCount}>
          <div class="cds--label cds--text-area__label-counter" aria-hidden="true" dir="auto">{(props.value ?? '').length}/{props.maxCount}</div>
        </Show>
      </div>
      <div class="cds--text-area__wrapper" data-invalid={props.invalid ? 'true' : undefined}>
        <textarea
          id={props.id}
          name={props.name}
          placeholder={props.placeholder ?? ''}
          class={cx('cds--text-area', props.invalid && 'cds--text-area--invalid')}
          aria-invalid={props.invalid ? 'true' : 'false'}
          aria-describedby={props.invalid ? `${props.id}-error-msg` : props.helperText ? helperId : undefined}
          required={props.required}
          rows={props.rows ?? 4}
          autocapitalize={props.autoCapitalize}
          spellcheck={props.spellcheck}
          maxLength={props.maxCount ?? props.maxLength}
          value={props.value ?? ''}
          onInput={(event) => props.onInput?.(event.currentTarget.value)}
        />
        <Show when={props.invalid}>
          <WarningFilled size={16} class="cds--text-area__invalid-icon" />
        </Show>
        <span class="cds--text-area__counter-alert" role="alert" aria-live="assertive" aria-atomic="true" />
      </div>
      <Show when={props.invalid && props.invalidText}>
        <div class="cds--form-requirement" id={`${props.id}-error-msg`} dir="auto">{props.invalidText}</div>
      </Show>
      <Show when={!props.invalid && props.helperText}>
        <div class="cds--form__helper-text" id={helperId} dir="auto">{props.helperText}</div>
      </Show>
    </div>
  )
}

export function Select(props: FieldProps & { options: { value: string; text: string; disabled?: boolean }[]; onChange?: (value: string) => void }) {
  const selectedText = () => props.options.find((option) => option.value === props.value)?.text ?? props.options[0]?.text
  return (
    <div class={cx('cds--form-item', props.class)}>
      <div class={cx('cds--select', props.invalid && 'cds--select--invalid')}>
        <label for={props.id} class="cds--label" dir="auto">{props.labelText}</label>
        <div class="cds--select-input__wrapper" data-invalid={props.invalid ? 'true' : undefined}>
          <select
            id={props.id}
            name={props.name}
            class="cds--select-input"
            title={selectedText()}
            required={props.required}
            disabled={props.disabled}
            aria-invalid={props.invalid ? 'true' : undefined}
            onChange={(event) => props.onChange?.(event.currentTarget.value)}
          >
            <For each={props.options}>
              {(option) => (
                <option class="cds--select-option" value={option.value} disabled={option.disabled} selected={option.value === props.value}>
                  {option.text}
                </option>
              )}
            </For>
          </select>
          <ChevronDown size={16} class="cds--select__arrow" />
          <Show when={props.invalid}>
            <WarningFilled size={16} class="cds--select__invalid-icon" />
          </Show>
        </div>
        <Show when={props.invalid && props.invalidText}>
          <div class="cds--form-requirement" dir="auto">{props.invalidText}</div>
        </Show>
        <Show when={!props.invalid && props.helperText}>
          <div class="cds--form__helper-text" dir="auto">{props.helperText}</div>
        </Show>
      </div>
    </div>
  )
}

/** One choice of a radio group shown as a tile (styles/abuse.scss). */
export function RadioTile(props: { id: string; name: string; value: string; checked?: boolean; onSelect?: () => void; children?: JSX.Element }) {
  return (
    <div class="kh-radio-tile">
      <input type="radio" id={props.id} name={props.name} value={props.value} checked={props.checked} onChange={() => props.onSelect?.()} />
      <label for={props.id}>{props.children}</label>
    </div>
  )
}

export function Checkbox(props: { id: string; labelText: JSX.Element; checked?: boolean; required?: boolean; invalid?: boolean; invalidText?: JSX.Element; name?: string; onChange?: (checked: boolean) => void; class?: string }) {
  return (
    <div class={cx('cds--form-item cds--checkbox-wrapper', props.invalid && 'cds--checkbox-wrapper--invalid', props.class)}>
      <input
        type="checkbox"
        class="cds--checkbox"
        id={props.id}
        name={props.name}
        checked={props.checked}
        required={props.required}
        aria-invalid={props.invalid ? 'true' : undefined}
        aria-describedby={props.invalid ? `${props.id}-error-msg` : undefined}
        onChange={(event) => props.onChange?.(event.currentTarget.checked)}
      />
      <label for={props.id} class="cds--checkbox-label" title="">
        <div class="cds--checkbox-label-text" dir="auto">{props.labelText}</div>
      </label>
      <div class="cds--checkbox__validation-msg">
        <Show when={props.invalid && props.invalidText}>
          <WarningFilled size={16} class="cds--checkbox__invalid-icon" />
          <div class="cds--form-requirement" id={`${props.id}-error-msg`}>{props.invalidText}</div>
        </Show>
      </div>
    </div>
  )
}

export function Search(props: {
  id: string
  labelText: string
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  value: string
  class?: string
  closeButtonLabelText?: string
  onInput: (value: string) => void
  onKeyDown?: (event: KeyboardEvent) => void
  autoComplete?: string
  autoCapitalize?: JSX.HTMLAttributes<HTMLElement>['autocapitalize']
  spellcheck?: boolean
  ref?: (el: HTMLInputElement) => void
}) {
  let input: HTMLInputElement | undefined
  const clearLabel = () => props.closeButtonLabelText ?? 'Clear search input'
  return (
    <div role="search" aria-labelledby={`${props.id}-search`} class={cx('cds--search', `cds--search--${props.size ?? 'md'}`, `cds--layout--size-${props.size ?? 'md'}`, props.class)}>
      <div class="cds--search-magnifier" tabIndex={-1}>
        <SearchIcon size={16} class="cds--search-magnifier-icon" />
      </div>
      <label id={`${props.id}-search`} for={props.id} class="cds--label">{props.labelText}</label>
      <input
        ref={(el) => {
          input = el
          props.ref?.(el)
        }}
        autocomplete={props.autoComplete ?? 'off'}
        autocapitalize={props.autoCapitalize}
        spellcheck={props.spellcheck}
        class="cds--search-input"
        id={props.id}
        placeholder={props.placeholder}
        type="search"
        value={props.value}
        onInput={(event) => props.onInput(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && props.value) {
            event.stopPropagation()
            props.onInput('')
          }
          props.onKeyDown?.(event)
        }}
      />
      <button
        aria-label={clearLabel()}
        class={cx('cds--search-close', !props.value && 'cds--search-close--hidden')}
        data-kh-track="search.clear"
        title={clearLabel()}
        type="button"
        onClick={() => {
          props.onInput('')
          input?.focus()
        }}
      >
        <Close size={16} />
      </button>
    </div>
  )
}

// Lists and snippets ---------------------------------------------------------------------------

export function StructuredListWrapper(props: { isCondensed?: boolean; class?: string; 'aria-label'?: string; children?: JSX.Element }) {
  return (
    <div role="table" class={cx('cds--structured-list', props.isCondensed && 'cds--structured-list--condensed', props.class)} aria-label={props['aria-label']}>
      {props.children}
    </div>
  )
}

export function StructuredListHead(props: { children?: JSX.Element }) {
  return <div class="cds--structured-list-thead" role="rowgroup">{props.children}</div>
}

export function StructuredListBody(props: { children?: JSX.Element }) {
  return <div class="cds--structured-list-tbody" role="rowgroup">{props.children}</div>
}

export function StructuredListRow(props: { head?: boolean; class?: string; children?: JSX.Element }) {
  return <div role="row" class={cx('cds--structured-list-row', props.head && 'cds--structured-list-row--header-row', props.class)}>{props.children}</div>
}

export function StructuredListCell(props: { head?: boolean; noWrap?: boolean; class?: string; children?: JSX.Element }) {
  return (
    <div class={cx(props.head ? 'cds--structured-list-th' : 'cds--structured-list-td', props.noWrap && 'cds--structured-list-content--nowrap', props.class)} role={props.head ? 'columnheader' : 'cell'} dir="auto">
      {props.children}
    </div>
  )
}

/** Plain table with real table markup: the caller styles it. */
export function Table(props: { class?: string; 'aria-label'?: string; head: JSX.Element; children?: JSX.Element }) {
  return (
    <table class={props.class} aria-label={props['aria-label']}>
      <thead><tr>{props.head}</tr></thead>
      <tbody>{props.children}</tbody>
    </table>
  )
}

/** Icon-only copy button with a tooltip (Carbon CopyButton; copy handled by behaviors.ts). */
export function CopyButton(props: { text: string; label: string; feedback: string; class?: string; align?: string }) {
  const tooltipId = uid('tooltip')
  return (
    <span class={cx('cds--popover-container cds--popover--caret cds--popover--high-contrast', `cds--popover--${props.align ?? 'bottom'}`, 'cds--tooltip cds--icon-tooltip', props.class)}>
      <div class="cds--tooltip-trigger__wrapper">
        <button
          aria-labelledby={tooltipId}
          class="cds--copy-btn cds--copy cds--btn cds--btn--sm cds--layout--size-sm cds--btn--ghost cds--btn--icon-only"
          type="button"
          data-kh-track="copy.text"
          data-kh-copy={props.text}
          data-kh-feedback={props.feedback}
        >
          <Copy size={16} class="cds--snippet__icon" />
        </button>
      </div>
      <span aria-hidden="true" id={tooltipId} role="tooltip" class="cds--popover">
        <span class="cds--popover-content cds--tooltip-content">{props.label}</span>
        <span class="cds--popover-caret" />
      </span>
    </span>
  )
}

/** Inline CodeSnippet: a copy button around the code (copy handled by behaviors.ts). */
export function CodeSnippet(props: { type?: 'inline' | 'single' | 'multi'; feedback?: string; children: string; class?: string; copyLabel?: string }) {
  const tooltipId = uid('tooltip')
  const codeId = uid('code')
  if ((props.type ?? 'single') === 'inline') {
    return (
      <span class="cds--popover-container cds--popover--caret cds--popover--high-contrast cds--popover--bottom cds--tooltip cds--icon-tooltip">
        <div class="cds--tooltip-trigger__wrapper">
          <button
            aria-describedby={codeId}
            aria-labelledby={tooltipId}
            class={cx('cds--snippet cds--snippet--inline cds--copy cds--btn cds--btn--primary cds--btn--icon-only', props.class)}
            type="button"
            data-kh-track="copy.text"
            data-kh-copy={props.children}
            data-kh-feedback={props.feedback ?? 'Copied!'}
          >
            <code id={codeId}>{props.children}</code>
          </button>
        </div>
        <span aria-hidden="true" id={tooltipId} role="tooltip" class="cds--popover">
          <span class="cds--popover-content cds--tooltip-content">{props.copyLabel ?? 'Copy to clipboard'}</span>
          <span class="cds--popover-caret" />
        </span>
      </span>
    )
  }
  return (
    <div class={cx('cds--snippet', `cds--snippet--${props.type ?? 'single'}`, props.class)}>
      <div class="cds--snippet-container">
        <pre role="textbox" tabIndex={0} aria-label={props.copyLabel ?? 'Copy to clipboard'} aria-readonly="true" aria-multiline={props.type === 'multi' ? 'true' : undefined}>
          <code>{props.children}</code>
        </pre>
      </div>
      <div class="cds--layout-constraint--size__default-md cds--layout-constraint--size__max-lg">
        <span class="cds--popover-container cds--popover--caret cds--popover--high-contrast cds--popover--bottom cds--tooltip cds--icon-tooltip">
          <div class="cds--tooltip-trigger__wrapper">
            <button aria-labelledby={tooltipId} class="cds--copy-btn cds--copy cds--btn cds--btn--sm cds--layout--size-sm cds--btn--icon-only" type="button" data-kh-track="copy.text" data-kh-copy={props.children} data-kh-feedback={props.feedback ?? 'Copied!'}>
              <Copy size={16} class="cds--snippet__icon" />
            </button>
          </div>
          <span aria-hidden="true" id={tooltipId} role="tooltip" class="cds--popover">
            <span class="cds--popover-content cds--tooltip-content">{props.copyLabel ?? 'Copy to clipboard'}</span>
            <span class="cds--popover-caret" />
          </span>
        </span>
      </div>
    </div>
  )
}

// Skeletons and breadcrumbs --------------------------------------------------------------------

export function SkeletonText(props: { paragraph?: boolean; lineCount?: number; heading?: boolean; width?: string; class?: string }) {
  const lines = () => (props.paragraph ? props.lineCount ?? 3 : 1)
  const line = () => <p class={cx('cds--skeleton__text', props.heading && 'cds--skeleton__heading', props.class)} style={props.width ? { width: props.width } : undefined} />
  return lines() > 1 ? <div><For each={Array.from({ length: lines() })}>{() => line()}</For></div> : line()
}

export function SkeletonPlaceholder(props: { class?: string }) {
  return <div class={cx('cds--skeleton__placeholder', props.class)} />
}

export function ButtonSkeleton(props: { size?: Size; class?: string }) {
  const size = () => props.size ?? 'lg'
  return <div class={cx(props.class, 'cds--skeleton cds--btn', `cds--btn--${size()} cds--layout--size-${size()}`)} />
}

export function Breadcrumb(props: { noTrailingSlash?: boolean; 'aria-label'?: string; class?: string; children?: JSX.Element }) {
  return (
    <nav aria-label={props['aria-label'] ?? 'Breadcrumb'} class={props.class}>
      <ol class={cx('cds--breadcrumb', props.noTrailingSlash && 'cds--breadcrumb--no-trailing-slash')}>{props.children}</ol>
    </nav>
  )
}

export function BreadcrumbItem(props: { href?: string; isCurrentPage?: boolean; children?: JSX.Element }) {
  return (
    <li class={cx('cds--breadcrumb-item', props.isCurrentPage && 'cds--breadcrumb-item--current')}>
      <Show when={!props.isCurrentPage && props.href} fallback={<span aria-current={props.isCurrentPage ? 'true' : undefined} class="cds--link" dir="auto">{props.children}</span>}>
        <a class="cds--link" href={props.href}>{props.children}</a>
      </Show>
    </li>
  )
}
