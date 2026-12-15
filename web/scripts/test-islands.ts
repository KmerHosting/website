// Every island() on the server must have a loader of the same name in src/islands/registry.ts,
// and every loader must be used: otherwise a component renders but never hydrates in the browser.
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? walk(path) : Promise.resolve([path])
  }))
  return nested.flat()
}

const files = (await walk('src')).filter((path) => /\.tsx?$/.test(path))
const used = new Map<string, string>()
for (const path of files) {
  const source = await readFile(path, 'utf8')
  for (const match of source.matchAll(/\bisland\(\s*'([A-Za-z]+)'/g)) used.set(match[1], path)
}

const registry = await readFile('src/islands/registry.ts', 'utf8')
const registered = new Set([...registry.matchAll(/^\s+([A-Za-z]+): \(\) => import\(/gm)].map((match) => match[1]))

const problems: string[] = []
for (const [name, path] of used) if (!registered.has(name)) problems.push(`${path}: island '${name}' is missing from src/islands/registry.ts`)
for (const name of registered) if (!used.has(name)) problems.push(`src/islands/registry.ts: '${name}' is registered but no island() uses it`)

// island() renders on the server only: a module that the browser loads must not call it.
for (const path of files) {
  const source = await readFile(path, 'utf8')
  if (!/\bisland\(\s*'/.test(source)) continue
  for (const [name, loader] of registry.matchAll(/([A-Za-z]+): \(\) => import\('@\/([^']+)'\)/g)) {
    if (path === `src/${loader}.tsx` || path === `src/${loader}.ts`) problems.push(`${path} calls island() but is loaded by the browser as '${name}'`)
  }
}

if (problems.length) {
  console.error(`Island check failed:\n${problems.map((item) => `- ${item}`).join('\n')}`)
  process.exit(1)
}
console.log(`Island check passed: ${registered.size} islands.`)
