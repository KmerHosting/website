import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

// Two builds share this file: the browser bundle (default) and, with --ssr, the renderer used
// by scripts/prerender.ts. Both compile Solid in hydratable SSR mode, so the islands rendered at
// build time hydrate in the browser without being rebuilt.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [solid({ ssr: true })],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  publicDir: isSsrBuild ? false : 'public',
  // The Next.js site's public variable names, unchanged (NEXT_PUBLIC_SUPABASE_URL, ...).
  envPrefix: ['NEXT_PUBLIC_', 'VITE_'],
  css: { preprocessorOptions: { scss: { quietDeps: true, silenceDeprecations: ['import', 'global-builtin'] } } },
  build: isSsrBuild
    ? { ssr: 'src/ssr.tsx', outDir: '.ssr', emptyOutDir: true, target: 'esnext', rollupOptions: { output: { entryFileNames: 'ssr.js' } } }
    : {
        outDir: 'dist',
        emptyOutDir: true,
        target: 'es2022',
        manifest: true,
        assetsDir: '_assets',
        rollupOptions: { input: 'src/client.tsx' },
      },
}))
