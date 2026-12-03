import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://pranav6862.github.io',
  // Project repo on GitHub Pages is served from a subpath: /ai-agents-skillmark
  base: '/ai-agents-skillmark',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
  compressHTML: true,
  server: {
    // Allow the sandbox preview host so the live preview can load.
    allowedHosts: true,
  },
});
