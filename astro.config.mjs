import { defineConfig } from 'astro/config';

// Hosting własny: LXC na Proxmoxie, wystawiony przez Cloudflare Tunnel.
// Adres publiczny podaje się przy buildzie (SITE_URL) — na serwerze robi to
// skrypt deploy/update.sh, czytając go z /etc/portfolio-site-url.
// Trafia do linków hreflang i kanonicznych.
const site = process.env.SITE_URL ?? 'http://localhost';

export default defineConfig({
  site,
  base: '/',
  trailingSlash: 'always',
  build: {
    // Wbudowany CSS: strona z cache przeglądarki nigdy nie odwołuje się
    // do arkusza usuniętego przez kolejny deploy.
    inlineStylesheets: 'always',
  },
});
