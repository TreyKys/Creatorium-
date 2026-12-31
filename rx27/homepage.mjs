// Adds the Rx27 strip and footer link to the live NeuroDev Labs homepage. Idempotent; refuses if the page changed shape.
export const STRIP = `
  <!-- ============ RX27 NEW YEAR DROP ============ -->
  <a class="rx27-strip" href="/rx27/"><strong>New year. New dose.</strong><span>Rx27 is live, with IPSF-PANS LASU</span><em>Open &rarr;</em></a>
  <style>
    .rx27-strip{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:40;display:flex;align-items:stretch;border-radius:99px;overflow:hidden;text-decoration:none;color:#1C1300;background:#FFD60A;font:600 .95rem/1.2 "Space Grotesk",sans-serif;width:max-content;max-width:calc(100vw - 24px);box-shadow:0 10px 30px rgba(28,19,0,.22)}
    .rx27-strip>*{padding:.95rem 1.1rem;display:flex;align-items:center}.rx27-strip strong{padding-right:0;font-weight:700;white-space:nowrap}.rx27-strip em{font-style:normal;background:#FF2F7D;font-weight:700;white-space:nowrap}
    .rx27-strip:focus-visible{outline:3px solid #1C1300;outline-offset:3px}@media(max-width:640px){.rx27-strip span{display:none}.rx27-strip strong{padding-right:1.1rem}}
  </style>
`;
export function patch(html) {
  if (html.includes('rx27-strip')) return html;
  const foot = '<a href="gutcheck/">60-Second Gut Check</a>', main = '<!-- ============ HERO ============ -->';
  for (const k of [foot, main]) if (html.split(k).length !== 2) throw new Error('Homepage changed: cannot find ' + k);
  return html.replace(main, () => STRIP.trim() + '\n\n  ' + main).replace(foot, () => foot + '\n        <span aria-hidden="true">·</span>\n        <a href="rx27/">Rx27</a>');
}
