// Per-language legal policies, same shape as lib/i18n/legal-fr.json, plus "_note" (English prevails).
// English is the source; French has its own module. One file per language.
import l_es from './es.json'
import l_pt from './pt.json'
import l_de from './de.json'
import l_zh_Hans from './zh-Hans.json'
import l_zh_Hant from './zh-Hant.json'
import l_ar from './ar.json'
import l_hi from './hi.json'
import l_bn from './bn.json'
import l_id from './id.json'
import l_ja from './ja.json'
import l_ru from './ru.json'
import l_it from './it.json'
import l_ko from './ko.json'
import l_tr from './tr.json'
import l_vi from './vi.json'
import l_ur from './ur.json'
import l_nl from './nl.json'
import l_pl from './pl.json'
import l_fa from './fa.json'
import l_pa from './pa.json'
import l_gu from './gu.json'
import l_mr from './mr.json'
import l_te from './te.json'
import l_ta from './ta.json'

export const legalByLocale: Record<string, Record<string, unknown>> = {
  'es': l_es,
  'pt': l_pt,
  'de': l_de,
  'zh-Hans': l_zh_Hans,
  'zh-Hant': l_zh_Hant,
  'ar': l_ar,
  'hi': l_hi,
  'bn': l_bn,
  'id': l_id,
  'ja': l_ja,
  'ru': l_ru,
  'it': l_it,
  'ko': l_ko,
  'tr': l_tr,
  'vi': l_vi,
  'ur': l_ur,
  'nl': l_nl,
  'pl': l_pl,
  'fa': l_fa,
  'pa': l_pa,
  'gu': l_gu,
  'mr': l_mr,
  'te': l_te,
  'ta': l_ta,
}
