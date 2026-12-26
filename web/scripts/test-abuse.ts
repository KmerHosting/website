// The abuse report page: every text in every language, and the addresses people type.
import { SUPPORTED_LOCALES } from '../src/lib/locales'
import { abuseEnglish } from '../src/lib/abuse-i18n'
import translations from '../src/lib/i18n/abuse.json'
import { isTarget, parseTargets } from '../src/lib/abuse-targets'

const problems: string[] = []
const tables = translations as Record<string, Record<string, string>>
const keys = Object.keys(abuseEnglish) as (keyof typeof abuseEnglish)[]
for (const locale of SUPPORTED_LOCALES.filter((code) => code !== 'en')) {
  const table = tables[locale] ?? {}
  for (const key of keys) {
    if (!table[key]?.trim()) problems.push(`${locale}: ${key} is missing`)
    for (const mark of abuseEnglish[key].match(/\{\w+\}/g) ?? []) if (!table[key]?.includes(mark)) problems.push(`${locale}: ${key} lost ${mark}`)
  }
  for (const key of Object.keys(table)) if (!(key in abuseEnglish)) problems.push(`${locale}: unknown key ${key}`)
}

const same = (typed: string, expected: string[]) => {
  const got = parseTargets(typed)
  if (JSON.stringify(got) !== JSON.stringify(expected)) problems.push(`${JSON.stringify(typed)} gives ${JSON.stringify(got)}`)
}
same('hxxps://bad[.]example/login\r\n\n  bad(dot)example  \nbad.example', ['https://bad.example/login', 'bad.example'])
same('hXXp[:]//a[.]b{.}example\n<https://c.example/>', ['http://a.b.example', 'https://c.example/'])
same('192[.]0[.]2[.]7\nhttp://[2001:db8::1]/x', ['192.0.2.7', 'http://[2001:db8::1]/x'])

for (const good of ['bad.example', 'bad.example:8080/a?b=c', 'https://bad.example/a', 'http://[2001:db8::1]/x', '2001:db8::1', '192.0.2.7', 'münchen.example', 'ftp://files.example', 'a_b.example']) {
  if (!isTarget(good)) problems.push(`${good} must be accepted`)
}
for (const bad of ['hello', '1234', 'a b.example', 'person@bad.example', 'javascript:alert(1)', 'file:///etc/hosts', 'https://', '192.0.2.999', `https://bad.example/${'a'.repeat(500)}`]) {
  if (isTarget(bad)) problems.push(`${bad.slice(0, 40)} must be refused`)
}

if (problems.length) {
  console.error(`Abuse page check failed:\n${problems.map((item) => `- ${item}`).join('\n')}`)
  process.exit(1)
}
console.log(`Abuse page check passed: ${keys.length} texts in ${SUPPORTED_LOCALES.length} languages.`)
