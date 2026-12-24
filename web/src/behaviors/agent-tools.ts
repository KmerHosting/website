// Read-only tools for AI agents that work inside the browser (WebMCP). Browsers without that
// feature skip everything here. Orders stay on the normal pages, with the customer's sign-in.
type Tool = { name: string; title: string; description: string; inputSchema: object; run: (input: Record<string, unknown>) => Promise<unknown> }
type Registry = { registerTool: (tool: object) => unknown }

async function json(url: string) {
  const answer = await fetch(url, { headers: { accept: 'application/json' } })
  if (!answer.ok) throw new Error(`The service answered ${answer.status}.`)
  return answer.json() as Promise<unknown>
}

const tools: Tool[] = [
  {
    name: 'list_services',
    title: 'List services',
    description: 'KmerHosting services with their availability and order address.',
    inputSchema: { type: 'object', properties: {} },
    run: () => json('/api/v1/catalog/offers'),
  },
  {
    name: 'check_domain',
    title: 'Check a domain name',
    description: 'Tells whether a domain name can be registered. It does not order anything.',
    inputSchema: { type: 'object', properties: { domain: { type: 'string', description: 'Full name, such as example.com' } }, required: ['domain'] },
    run: (input) => json(`https://api.kmerhosting.com/api/domain-search?domain=${encodeURIComponent(String(input.domain ?? ''))}`),
  },
]

export function installAgentTools() {
  const current = (window as unknown as { toolManager?: Registry }).toolManager
  const early = (document as unknown as { modelContext?: Partial<Registry> }).modelContext
  for (const { name, title, description, inputSchema, run } of tools) {
    try {
      const annotations = { readOnlyHint: true }
      const result = current
        ? current.registerTool({ name, title, annotations, execute: run, naturalLanguageProperties: { description, inputSchema, outputSchema: { type: 'object' } } })
        : early?.registerTool?.({ name, title, description, inputSchema, annotations, execute: run })
      void Promise.resolve(result).catch(() => {})
    } catch { /* an early version of the feature: the page works without it */ }
  }
}
