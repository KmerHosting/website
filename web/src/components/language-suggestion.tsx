// Small card at the bottom of the screen that offers the languages of the visitor's country
// (components/language-suggestion.tsx of the Next.js site). It depends on the visitor's country
// and cookies, so the build renders its pieces for each language (data.ts) and the Rust server
// puts them together in the <kh-slot data-slot="language-suggestion"> of each page.
// behaviors/language-suggestion.ts handles the clicks.
import { For } from 'solid-js'
import { COMMON_MESSAGES, isRtl, LOCALES, type KmerLocale } from '@/lib/locales'
import { IconButton } from '@/carbon'
import { Close } from '@/carbon/icons'
import { LanguageFlag } from '@/components/language-flag'
import { languageSuggestionIntro } from '@/lib/language-suggestion'

export function LanguageSuggestionOption(props: { code: KmerLocale; href: string }) {
  const item = () => LOCALES.find((entry) => entry.code === props.code)
  return (
    <li>
      <a class="language-suggestion__option" href={props.href} hreflang={props.code} lang={props.code} dir={isRtl(props.code) ? 'rtl' : 'ltr'}>
        <LanguageFlag emoji={item()?.flag} />
        <span>{item()?.nativeLabel}</span>
      </a>
    </li>
  )
}

export function LanguageSuggestionCard(props: { locale: KmerLocale; options: { code: KmerLocale; href: string }[] }) {
  return (
    <aside data-kh-zone="site.language" data-kh-placement="dialog" class="language-suggestion" aria-label={languageSuggestionIntro(props.locale)}>
      <p class="language-suggestion__intro">{languageSuggestionIntro(props.locale)}</p>
      <ul class="language-suggestion__list">
        <For each={props.options}>{(option) => <LanguageSuggestionOption code={option.code} href={option.href} />}</For>
      </ul>
      <IconButton data-kh-track="language.dismiss" class="language-suggestion__close" size="sm" kind="ghost" label={COMMON_MESSAGES[props.locale].close} align="top-end">
        <Close size={16} />
      </IconButton>
    </aside>
  )
}
