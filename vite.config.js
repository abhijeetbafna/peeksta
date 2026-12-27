import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const instagramAvatarPlugin = () => ({
  name: 'instagram-avatar-endpoint',
  configureServer(server) {
    const avatarCache = new Map(); // handle -> { buffer, contentType }
    const inFlight = new Map(); // handle -> Promise<{ buffer, contentType }>

    server.middlewares.use(async (req, res, next) => {
      if (req.url && req.url.startsWith('/api/profile')) {
        try {
          const urlObj = new URL(req.url, 'http://localhost');
          const username = urlObj.searchParams.get('username');
          const handle = (username || '').toLowerCase().trim().replace(/^@/, '');
          if (!handle || !/^[a-z0-9_.-]{1,30}$/.test(handle)) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Invalid username' }));
            return;
          }

          const fetchRes = await fetch(`https://www.instagram.com/${encodeURIComponent(handle)}/`, {
            headers: {
              'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
              'Accept': 'text/html'
            },
            signal: AbortSignal.timeout(5000)
          });

          if (!fetchRes.ok) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Profile unavailable' }));
            return;
          }

          const html = await fetchRes.text();
          const getMeta = (prop) => {
            const m1 = html.match(new RegExp(`property="${prop}"\\s+content="([^"]+)"`, 'i'));
            const m2 = html.match(new RegExp(`content="([^"]+)"\\s+property="${prop}"`, 'i'));
            const raw = (m1 && m1[1]) || (m2 && m2[1]) || '';
            return raw
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#x27;/g, "'")
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)));
          };

          const ogTitle = getMeta('og:title');
          const ogDesc = getMeta('og:description');
          const hasAvatar = Boolean(getMeta('og:image'));

          const displayName = ogTitle
            ? ogTitle.replace(/\s*\(@[^)]+\)\s*•.*$/i, '').replace(/\s*•\s*Instagram.*$/i, '').trim()
            : '';

          let followers = null;
          let following = null;
          let posts = null;
          let bio = '';

          if (ogDesc) {
            const fMatch = ogDesc.match(/([\d.,]+[KMB]?)\s+Followers/i);
            const gMatch = ogDesc.match(/([\d.,]+[KMB]?)\s+Following/i);
            const pMatch = ogDesc.match(/([\d.,]+[KMB]?)\s+Posts/i);
            if (fMatch) followers = fMatch[1];
            if (gMatch) following = gMatch[1];
            if (pMatch) posts = pMatch[1];

            const bioMatch = ogDesc.match(/on Instagram:\s*"([\s\S]*)"\s*$/i);
            if (bioMatch) bio = bioMatch[1].trim();
          }

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(JSON.stringify({ handle, displayName, followers, following, posts, bio, hasAvatar }));
          return;
        } catch {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Profile fetch failed' }));
          return;
        }
      }
      if (req.url && req.url.startsWith('/api/avatar')) {
        try {
          const urlObj = new URL(req.url, 'http://localhost');
          const username = urlObj.searchParams.get('username');
          if (!username) {
            res.statusCode = 400;
            res.end('Missing username');
            return;
          }

          const handle = username.toLowerCase().trim().replace(/^@/, '');
          if (!handle) {
            res.statusCode = 400;
            res.end('Invalid username');
            return;
          }

          if (avatarCache.has(handle)) {
            const cached = avatarCache.get(handle);
            if (cached) {
              res.setHeader('Content-Type', cached.contentType || 'image/jpeg');
              res.setHeader('Cache-Control', 'public, max-age=86400');
              res.end(cached.buffer);
              return;
            } else {
              res.statusCode = 404;
              res.end('Not found');
              return;
            }
          }

          let fetchPromise = inFlight.get(handle);
          if (!fetchPromise) {
            fetchPromise = (async () => {
              try {
                const fetchRes = await fetch(`https://www.instagram.com/${encodeURIComponent(handle)}/`, {
                  headers: {
                    'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
                    'Accept': 'text/html'
                  },
                  signal: AbortSignal.timeout(5000)
                });

                if (fetchRes.ok) {
                  const html = await fetchRes.text();
                  const m = html.match(/property="og:image"\s+content="([^"]+)"/i) ||
                            html.match(/content="([^"]+)"\s+property="og:image"/i);
                  if (m && m[1]) {
                    const cdnUrl = m[1].replace(/&amp;/g, '&');
                    const imgRes = await fetch(cdnUrl, {
                      headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                      },
                      signal: AbortSignal.timeout(5000)
                    });
                    if (imgRes.ok) {
                      const buffer = Buffer.from(await imgRes.arrayBuffer());
                      const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
                      avatarCache.set(handle, { buffer, contentType });
                      return { buffer, contentType };
                    }
                  }
                }
              } catch {
                // Ignore network error
              }
              avatarCache.set(handle, null);
              return null;
            })();
            inFlight.set(handle, fetchPromise);
          }

          const result = await fetchPromise;
          inFlight.delete(handle);

          if (result && result.buffer) {
            res.setHeader('Content-Type', result.contentType || 'image/jpeg');
            res.setHeader('Cache-Control', 'public, max-age=86400');
            res.end(result.buffer);
            return;
          } else {
            res.statusCode = 404;
            res.end('Avatar not found');
            return;
          }
        } catch {
          res.statusCode = 500;
          res.end('Internal error');
          return;
        }
      }
      next();
    });
  }
});

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 9001
  },
  preview: {
    port: 9001
  },
  plugins: [
    react(),
    instagramAvatarPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'favicon.svg',
        'apple-touch-icon-180x180.png',
        'pwa-64x64.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'maskable-icon-512x512.png'
      ],
      manifest: {
        name: 'Peeksta - Instagram Audience & Chat Intelligence',
        short_name: 'Peeksta',
        description: 'Client-side private Instagram DM & relationship analytics, story recaps and audience insights',
        theme_color: '#4A154B',
        background_color: '#F7F5F2',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png'
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}']
      }
    })
  ],
})
