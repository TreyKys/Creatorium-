if(!self.define){let e,n={};const s=(s,i)=>(s=new URL(s+".js",i).href,n[s]||new Promise(n=>{if("document"in self){const e=document.createElement("script");e.src=s,e.onload=n,document.head.appendChild(e)}else e=s,importScripts(s),n()}).then(()=>{let e=n[s];if(!e)throw new Error(`Module ${s} didn’t register its module`);return e}));self.define=(i,c)=>{const o=e||("document"in self?document.currentScript.src:"")||location.href;if(n[o])return;let r={};const a=e=>s(e,o),l={module:{uri:o},exports:r,require:a};n[o]=Promise.all(i.map(e=>l[e]||a(e))).then(e=>(c(...e),r))}}define(["./workbox-cc25c9f2"],function(e){"use strict";self.skipWaiting(),e.clientsClaim(),e.precacheAndRoute([{url:"registerSW.js",revision:"4b9d85e906385d8db319dfa9c2a000c5"},{url:"favicon.svg",revision:"8d2f98932a485ecc06f16a2ca792eb09"},{url:"assets/index-D0IJEYok.css",revision:null},{url:"assets/index-Bk4FR5IV.js",revision:null},{url:"logos/pans-national.png",revision:"b8cfbc87690a1287c7e853ca3dc5f283"},{url:"logos/nl.png",revision:"eefe3e806ec71669e588300d721997f6"},{url:"logos/ndevl.png",revision:"4fc733db6729dfcaa5b0df23057d8342"},{url:"logos/ndevl-dark.png",revision:"171d3d6af90627dcec492168f8c71292"},{url:"icons/pwa-512x512.png",revision:"fb018d533c10f396abff8c91c8f8e36e"},{url:"icons/pwa-192x192.png",revision:"6973571967c99199a8e2282d44b03c11"},{url:"icons/apple-touch-icon.png",revision:"08edc1e2b91e076829e98e8712a02581"},{url:"favicon.svg",revision:"8d2f98932a485ecc06f16a2ca792eb09"},{url:"icons/apple-touch-icon.png",revision:"08edc1e2b91e076829e98e8712a02581"},{url:"icons/pwa-192x192.png",revision:"6973571967c99199a8e2282d44b03c11"},{url:"icons/pwa-512x512.png",revision:"fb018d533c10f396abff8c91c8f8e36e"},{url:"logos/ndevl-dark.png",revision:"171d3d6af90627dcec492168f8c71292"},{url:"logos/ndevl.png",revision:"4fc733db6729dfcaa5b0df23057d8342"},{url:"logos/nl.png",revision:"eefe3e806ec71669e588300d721997f6"},{url:"logos/pans-national.png",revision:"b8cfbc87690a1287c7e853ca3dc5f283"},{url:"manifest.webmanifest",revision:"74874fc7f8565c601f210a0c8feed914"}],{}),e.cleanupOutdatedCaches(),e.registerRoute(({request:e})=>"navigate"===e.mode,new e.NetworkFirst({cacheName:"gutcheck-pages-v2",networkTimeoutSeconds:3,plugins:[new e.ExpirationPlugin({maxEntries:10,maxAgeSeconds:604800}),new e.CacheableResponsePlugin({statuses:[0,200]})]}),"GET"),e.registerRoute(/\/bg\/.*\.webp$/i,new e.CacheFirst({cacheName:"gutcheck-editorial-bg-v1",plugins:[new e.ExpirationPlugin({maxEntries:24,maxAgeSeconds:2592e3}),new e.CacheableResponsePlugin({statuses:[0,200]})]}),"GET"),e.registerRoute(/^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,new e.CacheFirst({cacheName:"gutcheck-google-fonts-v1",plugins:[new e.ExpirationPlugin({maxEntries:12,maxAgeSeconds:31536e3}),new e.CacheableResponsePlugin({statuses:[0,200]})]}),"GET")});

;self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    let bustedLegacy = false;
    for (const key of keys) {
      if (key.includes('workbox-precache')) {
        const cache = await caches.open(key);
        const reqs = await cache.keys();
        for (const req of reqs) {
          if (req.url.includes('/index.html') || req.url.includes('ipsf-lasu.png')) {
            await cache.delete(req);
            bustedLegacy = true;
          }
        }
      }
    }
    await self.clients.claim();
    if (bustedLegacy) {
      const windowClients = await self.clients.matchAll({ type: 'window' });
      for (const client of windowClients) {
        try { await client.navigate(client.url); } catch {}
      }
    }
  })());
});
