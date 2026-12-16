import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Rewrites relative /og-image.png to an absolute HTTPS URL and adds og:url/canonical when CF_PAGES_URL or VITE_SITE_URL is set. */
function openGraphUrlPlugin(siteUrl: string): Plugin {
  const normalized = siteUrl.trim().replace(/\/+$/, '');
  return {
    name: 'open-graph-url',
    transformIndexHtml(html) {
      if (!normalized) return html;
      return {
        html: html.replaceAll('content="/og-image.png"', `content="${normalized}/og-image.png"`),
        tags: [
          {
            tag: 'meta',
            attrs: { property: 'og:url', content: `${normalized}/` },
            injectTo: 'head',
          },
          {
            tag: 'link',
            attrs: { rel: 'canonical', href: `${normalized}/` },
            injectTo: 'head',
          },
        ],
      };
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', ['VITE_SITE_URL', 'CF_PAGES_URL']);
  const siteUrl = env.VITE_SITE_URL || env.CF_PAGES_URL || '';

  return {
    plugins: [react(), tailwindcss(), openGraphUrlPlugin(siteUrl)],
  };
});
