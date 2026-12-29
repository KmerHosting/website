import { existsSync, readdirSync } from 'node:fs';
const find = (path: string) => [`dist${path}`, `dist/_pages${path}.html`, `dist/_pages${path}/index.html`, `dist/_pages/en${path}.html`, `dist/_pages/en${path}/index.html`].find((f) => existsSync(f) && !f.endsWith('/') && Bun.file(f).size > 0 && (path.includes('.') || f.endsWith('.html')));
console.log('PAGES', readdirSync('dist/_pages').slice(0, 40).join(' '));
const server = Bun.serve({ port: 4599, fetch(req) { const f = find(new URL(req.url).pathname); return f ? new Response(Bun.file(f)) : new Response('', { status: 404 }); } });
const chrome = Bun.spawn(['google-chrome', '--headless=new', '--no-sandbox', '--remote-debugging-port=9333', '--hide-scrollbars', '--lang=fr-FR', 'about:blank'], { stderr: 'ignore', stdout: 'ignore' });
let target: any;
for (let i = 0; i < 60 && !target; i++) { await Bun.sleep(500); try { target = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t: any) => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let id = 0; const waiting = new Map<number, (v: any) => void>();
ws.onmessage = (e) => { const m = JSON.parse(String(e.data)); if (m.id) waiting.get(m.id)?.(m.result ?? m.error); else if (m.method === 'Runtime.exceptionThrown') console.log('PAGE', m.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const send = (method: string, params: any = {}) => new Promise<any>((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async (expression: string) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;
const until = async (expression: string, what: string) => { for (let i = 0; i < 80; i++) { if (await run(expression)) return; await Bun.sleep(250); } console.log('MISSING', what, (await run('document.body.innerText'))?.slice(0, 600)); };
const shot = async (name: string) => { const { data } = await send('Page.captureScreenshot', { format: 'png' }); console.log(`PICTURE ${name}`); for (let i = 0; i < data.length; i += 4000) console.log(`BYTES ${data.slice(i, i + 4000)}`); };
await send('Page.enable'); await send('Runtime.enable');
for (const [size, width, height] of [['ordinateur', 1280, 1000], ['telephone', 390, 844]] as const) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: size === 'telephone' ? 2 : 1.5, mobile: size === 'telephone' });
  for (const lang of ['fr', 'en']) {
    await send('Page.navigate', { url: `http://127.0.0.1:4599${lang === 'en' ? '' : '/fr'}/account-deletion` });
    await until(`document.querySelector('h1')`, 'title');
    await Bun.sleep(1500);
    await run(`[...document.querySelectorAll('h2')].find((h) => h.textContent.trim().startsWith('3.'))?.scrollIntoView({ block: 'center' })`);
    await Bun.sleep(800);
    await shot(`site-${size}-${lang}`);
  }
}
chrome.kill(); server.stop(true); process.exit(0);
