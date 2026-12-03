// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';

// SITE / BASE_PATH are set by the GitHub Pages workflow; local dev runs at "/".
export default defineConfig({
  site: process.env.SITE || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [svelte()],
  // Content security policy (emitted as <meta>; GitHub Pages can't set headers).
  // Everything must come from our own origin; Astro adds hashes for its inline scripts.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' blob: data:",
        "font-src 'self'",
        "connect-src 'self'",
        "worker-src 'self' blob:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
      // WebAssembly (Typst compiler) needs 'wasm-unsafe-eval'. The typst.ts wasm-bindgen
      // glue also builds small helper functions with `new Function` ("return true", stubs),
      // which needs 'unsafe-eval'. Neither allows loading code from other origins.
      scriptDirective: { resources: ["'self'", "'wasm-unsafe-eval'", "'unsafe-eval'"] },
      // The preview SVG carries <style> elements and Svelte sets inline styles.
      styleDirective: { resources: ["'self'", "'unsafe-inline'"] },
    },
  },
  vite: {
    // typst.ts ships its WASM next to its JS glue; let Vite handle it as an asset.
    optimizeDeps: {
      exclude: ['@myriaddreamin/typst-ts-web-compiler', '@myriaddreamin/typst-ts-renderer'],
    },
  },
});
