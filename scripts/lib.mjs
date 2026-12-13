// Shared palette, fonts and SVG helpers for every image in this profile.
// Black and white first; purple is a single accent, used once per image at most.

export const THEMES = {
  dark: {
    bg: '#0A0A0A',
    surface: '#111111',
    line: '#262626',
    faint: '#1C1C1C',
    muted: '#8A8A8A',
    soft: '#BDBDBD',
    text: '#FAFAFA',
    invText: '#0A0A0A',
    accent: '#A78BFA',
    levels: ['#161616', '#3A3A3A', '#6E6E6E', '#B5B5B5', '#FAFAFA'],
  },
  light: {
    bg: '#FFFFFF',
    surface: '#FAFAFA',
    line: '#E5E5E5',
    faint: '#F2F2F2',
    muted: '#737373',
    soft: '#404040',
    text: '#0A0A0A',
    invText: '#FAFAFA',
    accent: '#7C3AED',
    levels: ['#F0F0F0', '#CFCFCF', '#9A9A9A', '#555555', '#0A0A0A'],
  },
};

export const SANS = `'Inter','Geist','SF Pro Display',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif`;
export const MONO = `'JetBrains Mono','Geist Mono','SF Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace`;

// The house curve: a fast start that settles softly. Every entrance uses it.
export const EASE = 'cubic-bezier(.16,1,.3,1)';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Base CSS shared by every SVG. Animations only describe the *entrance*
// (fill-mode backwards), so the resting state is the final design and
// reduced-motion users simply see the finished image.
export const baseCss = (t) => `
  .sans{font-family:${SANS}}
  .mono{font-family:${MONO}}
  .t{fill:${t.text}} .m{fill:${t.muted}} .s{fill:${t.soft}} .a{fill:${t.accent}}
  .rise{animation:rise .9s ${EASE} backwards}
  .fade{animation:fade .8s ease-out backwards}
  .draw{animation:draw 1.4s ${EASE} backwards}
  @keyframes rise{from{transform:translateY(var(--dy,40px))}}
  @keyframes fade{from{opacity:0}}
  @keyframes draw{from{stroke-dashoffset:var(--len,1200)}}
  @keyframes blink{50%{opacity:0}}
  @keyframes pulse{0%{r:3.5;opacity:.9}70%{r:13;opacity:0}100%{r:13;opacity:0}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

export const svg = ({ w, h, t, title, css = '', body }) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img" aria-labelledby="title">
<title id="title">${esc(title)}</title>
<style>${baseCss(t)}${css}</style>
${body}
</svg>
`;

export const frame = (w, h, t, r = 16) =>
  `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r}" fill="${t.bg}" stroke="${t.line}"/>`;

export const delay = (s) => `style="animation-delay:${s.toFixed(3)}s"`;

// Odometer: each digit is a column of 0-9 twice, scrolled to the second copy
// of its value, so every digit spins at least one full turn before landing.
export function odometer({ value, x, y, size, t, cls = 't', start = 0, id }) {
  const str = typeof value === 'number' ? value.toLocaleString('pt-BR') : String(value);
  const cw = size * 0.62; // advance of tabular figures in most sans fonts
  const lh = size * 1.1;
  let cx = x;
  let out = `<g class="sans" font-size="${size}" font-weight="700" letter-spacing="-.02em">`;
  [...str].forEach((ch, i) => {
    if (!/\d/.test(ch)) {
      out += `<text x="${cx}" y="${y}" class="${cls} fade" ${delay(start + 0.2)}>${esc(ch)}</text>`;
      cx += size * 0.3;
      return;
    }
    const d = Number(ch);
    const clip = `${id}-c${i}`;
    let col = '';
    for (let k = 0; k < 20; k++) col += `<tspan x="${cx}" y="${y + k * lh}">${k % 10}</tspan>`;
    out += `<clipPath id="${clip}"><rect x="${cx - 2}" y="${y - size}" width="${cw + 4}" height="${size * 1.25}"/></clipPath>`;
    out += `<g clip-path="url(#${clip})"><text class="${cls} odo" style="--to:${-(10 + d) * lh}px;animation-delay:${(start + i * 0.07).toFixed(2)}s;transform:translateY(${-(10 + d) * lh}px)">${col}</text></g>`;
    cx += cw;
  });
  return { markup: out + '</g>', width: cx - x };
}

export const odometerCss = `
  .odo{animation:odo 1.8s ${EASE} backwards}
  @keyframes odo{from{transform:translateY(0)}}
`;
