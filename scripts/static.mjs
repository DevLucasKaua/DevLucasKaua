// Hand-drawn, animated SVGs that do not depend on live data:
// hero, section headers, stack and project cards. Run: node scripts/static.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { THEMES, EASE, MONO, esc, svg, frame, delay } from './lib.mjs';

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const write = (name, s) => writeFileSync(new URL(name, OUT), s);

/* ------------------------------------------------------------------ hero */
// Halftone portrait: every dot's radius follows the photo's tone. The dots fly
// in from outside, settle in rings from the center, then "breathe" in a slow
// ripple. Dark theme: light dots on black. Light theme: dark dots on white.
const PORTRAIT = JSON.parse(readFileSync(new URL('../assets/portrait.json', import.meta.url)));
const PX = Buffer.from(PORTRAIT.data, 'base64');
const lumAt = (u, v) => {
  const n = PORTRAIT.n, x = Math.min(n - 1.001, Math.max(0, u * (n - 1))), y = Math.min(n - 1.001, Math.max(0, v * (n - 1)));
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, g = (i, j) => PX[j * n + i] / 255;
  return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy;
};
const RINGS = 9, SECTORS = 8;

function portrait(t, dark) {
  const S = 380, x0 = 748, y0 = 26, sp = 5.1, dy = sp * 0.866, rMax = sp * 0.56;
  let dots = '', count = 0;
  for (let row = 0, y = y0; y <= y0 + S; row++, y += dy) {
    for (let x = x0 + (row % 2 ? sp / 2 : 0); x <= x0 + S; x += sp) {
      const u = (x - x0) / S, v = (y - y0) / S;
      const du = (u - 0.5) / 0.5, dv = (v - 0.47) / 0.53;
      const d = Math.hypot(du, dv);
      const fade = Math.min(1, Math.max(0, (1.04 - d) / 0.26));
      if (fade <= 0) continue;
      const lum = lumAt(u, v);
      const tone = (dark ? lum : 1 - lum) * fade * (0.55 + 0.45 * fade);
      const r = rMax * Math.sqrt(tone);
      if (r < 0.5) continue;
      const k = Math.min(RINGS - 1, Math.floor(d * RINGS));
      const ang = (Math.atan2(dv, du) + Math.PI * 2) % (Math.PI * 2);
      const a = Math.floor((ang / (Math.PI * 2)) * SECTORS) % SECTORS;
      dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" class="k${k} a${a}"/>`;
      count++;
    }
  }
  let css = `.pd circle{transform-box:fill-box;transform-origin:center;animation:form 1.5s ${EASE} backwards,breathe 5.5s ease-in-out infinite}
    @keyframes form{from{transform:translate(var(--x),var(--y)) scale(0);opacity:0}}
    @keyframes breathe{0%,100%{opacity:1}50%{opacity:.5}}`;
  for (let k = 0; k < RINGS; k++) css += `.k${k}{animation-delay:${(0.25 + k * 0.11).toFixed(2)}s,${(2.4 + k * 0.32).toFixed(2)}s}`;
  for (let a = 0; a < SECTORS; a++) {
    const ang = ((a + 0.5) / SECTORS) * Math.PI * 2;
    css += `.a${a}{--x:${(Math.cos(ang) * 90).toFixed(0)}px;--y:${(Math.sin(ang) * 90).toFixed(0)}px}`;
  }
  const body = `<g class="pd" fill="${t.text}">${dots}</g>
  <text x="1142" y="402" class="mono m fade" font-size="11" letter-spacing=".08em" text-anchor="end" style="animation-delay:2s">retrato · ${(count / 1000).toFixed(1).replace('.', ',')} mil pontos · svg</text>`;
  return { css, body };
}

function hero(t, dark) {
  const W = 1200, H = 480;
  const tagline = 'full stack developer — front-end, interfaces & motion';
  const tagX = 58, tagY = 392, tagW = tagline.length * 10.8; // forced with textLength
  const stack = 'Next.js  ·  React  ·  TypeScript  ·  Motion  ·  GSAP  ·  Three.js  ·  Tailwind  ·  Astro  ·  Node  ·  NestJS  ·  Fastify  ·  PostgreSQL  ·  Supabase  ·  Prisma  ·  Redis  ·  Docker  ·  AI SDK  ·  ';
  const mqW = stack.length * 7.8;
  const pt = portrait(t, dark);

  const css = `
    .name{font-size:132px;font-weight:800;letter-spacing:-.055em}
    .big{animation:rise 1.1s ${EASE} backwards;--dy:150px}
    @keyframes rise{from{transform:translateY(var(--dy,40px))}}
    .type{transform-box:fill-box;transform-origin:left;animation:type 2.2s steps(${tagline.length}) 1s backwards}
    @keyframes type{from{transform:scaleX(0)}}
    .cursor{animation:caret 2.2s steps(${tagline.length}) 1s backwards,blink 1s step-end 3.2s infinite}
    @keyframes caret{from{transform:translateX(${-tagW}px)}}
    .mq{animation:mq 40s linear infinite}
    @keyframes mq{to{transform:translateX(${-mqW}px)}}
    ${pt.css}
  `;

  const body = `
  <defs>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${t.line}"/></pattern>
    <radialGradient id="vg" cx="25%" cy="40%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="vgm"><rect width="${W}" height="${H}" fill="url(#vg)"/></mask>
    <linearGradient id="edge" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="mqm"><rect x="56" y="420" width="1088" height="30" fill="url(#edge)"/></mask>
    <clipPath id="l1"><rect x="0" y="78" width="740" height="150"/></clipPath>
    <clipPath id="l2"><rect x="0" y="200" width="740" height="150"/></clipPath>
    <clipPath id="tp"><rect class="type" x="${tagX}" y="370" width="${tagW + 30}" height="32"/></clipPath>
  </defs>
  ${frame(W, H, t, 20)}
  <rect width="${W}" height="${H}" fill="url(#dots)" mask="url(#vgm)"/>
  ${pt.body}

  <g class="mono fade" font-size="13" letter-spacing=".14em">
    <text x="58" y="56" class="m">LUCAS KAUÃ  /  GITHUB</text>
    <text x="58" y="80" class="m" font-size="11">PERNAMBUCO — BR</text>
  </g>

  <g class="sans name">
    <g clip-path="url(#l1)"><text x="50" y="206" class="t big" ${delay(0.1)}>Lucas</text></g>
    <g clip-path="url(#l2)"><text x="50" y="328" class="t big" ${delay(0.22)}>Kauã<tspan class="a">.</tspan></text></g>
  </g>

  <g clip-path="url(#tp)"><text x="${tagX}" y="${tagY}" class="mono s" font-size="18" textLength="${tagW}" lengthAdjust="spacing">${esc(tagline)}</text></g>
  <rect class="cursor" x="${tagX + tagW + 4}" y="376" width="10" height="20" fill="${t.text}"/>

  <line class="draw" x1="56" y1="414" x2="1144" y2="414" stroke="${t.line}" style="--len:1088;stroke-dasharray:1088;animation-delay:.6s"/>
  <g mask="url(#mqm)"><g class="mq"><text x="56" y="440" class="mono m" font-size="13" textLength="${mqW}" lengthAdjust="spacing">${esc(stack)}</text><text x="${56 + mqW}" y="440" class="mono m" font-size="13" textLength="${mqW}" lengthAdjust="spacing">${esc(stack)}</text></g></g>
  `;
  return svg({ w: W, h: H, t, css, title: 'Lucas Kauã — full stack developer, front-end, interfaces e motion. Retrato formado por pontos.', body });
}

/* --------------------------------------------------------------- headers */
function header(t, num, title, tag) {
  const W = 1200, H = 92;
  const body = `
  <defs><clipPath id="c"><rect x="0" y="18" width="1000" height="56"/></clipPath></defs>
  <text x="2" y="56" class="mono m fade" font-size="14" letter-spacing=".1em">${num}</text>
  <g clip-path="url(#c)"><text x="46" y="60" class="sans t rise" font-size="34" font-weight="700" letter-spacing="-.03em" style="--dy:48px;animation-delay:.08s">${esc(title)}</text></g>
  <text x="1198" y="56" class="mono m fade" font-size="13" text-anchor="end" ${delay(0.3)}>${esc(tag)}</text>
  <line class="draw" x1="0" y1="84" x2="1200" y2="84" stroke="${t.line}" style="--len:1200;stroke-dasharray:1200;animation-delay:.15s"/>
  `;
  const css = `@keyframes rise{from{transform:translateY(var(--dy,40px))}}`;
  return svg({ w: W, h: H, t, css, title, body });
}

/* ----------------------------------------------------------------- stack */
const STACK = [
  ['FRONT-END', true, ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Astro', 'Vite', 'shadcn/ui', 'Design systems']],
  ['MOTION & 3D', true, ['Motion', 'GSAP', 'Three.js', 'CSS 3D', 'Lenis', 'Scroll-driven', 'SVG']],
  ['BACK-END', false, ['Node.js', 'NestJS', 'Fastify', 'Java · Spring', 'Python', 'Rust', 'REST · OpenAPI']],
  ['DADOS & INFRA', false, ['PostgreSQL', 'Supabase · RLS', 'Prisma', 'Drizzle', 'Redis · BullMQ', 'Docker', 'Vercel', 'GitHub Actions']],
  ['IA', false, ['AI SDK', 'Agentes', 'Pipelines com gates']],
];
function stack(t) {
  const W = 1200, rowH = 54, top = 92;
  const H = top + STACK.length * rowH + 30;
  let body = frame(W, H, t, 20);
  body += `<text x="40" y="52" class="mono m fade" font-size="12" letter-spacing=".12em">STACK  /  O QUE USO NO DIA A DIA</text>`;
  body += `<g class="fade" ${delay(0.2)}><rect x="908" y="40" width="14" height="14" rx="4" fill="${t.text}"/><text x="930" y="52" class="mono m" font-size="12">foco principal</text><rect x="1046" y="40" width="14" height="14" rx="4" stroke="${t.line}" fill="none"/><text x="1068" y="52" class="mono m" font-size="12">também</text></g>`;
  body += `<line class="draw" x1="40" y1="72" x2="1160" y2="72" stroke="${t.line}" style="--len:1120;stroke-dasharray:1120"/>`;
  let n = 0;
  STACK.forEach(([label, focus, items], r) => {
    const y = top + r * rowH;
    body += `<text x="40" y="${y + 22}" class="mono ${focus ? 't' : 'm'} fade" font-size="12" letter-spacing=".12em" ${delay(0.1 + r * 0.08)}>${esc(label)}</text>`;
    let x = 230;
    items.forEach((it) => {
      const w = Math.round(it.length * 8.1 + 30);
      const d = 0.2 + n++ * 0.035;
      body += `<g class="chip" ${delay(d)}><rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="${focus ? t.text : 'none'}" stroke="${focus ? t.text : t.line}"/><text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" class="sans" font-size="14" font-weight="${focus ? 600 : 500}" fill="${focus ? t.invText : t.soft}">${esc(it)}</text></g>`;
      x += w + 10;
    });
  });
  const css = `.chip{animation:chip .7s ${EASE} backwards;transform-box:fill-box;transform-origin:left center}@keyframes chip{from{opacity:0;transform:translateY(10px)}}`;
  return svg({ w: W, h: H, t, css, title: 'Stack: front-end e motion como foco, com back-end, dados, infra e IA', body });
}

/* ------------------------------------------------------------ portfolio */
// Wide banner for the sites/landing pages portfolio: three browser windows,
// each page scrolling on its own, with the URL as the call to action.
function sites(t) {
  const W = 1200, H = 260;
  const win = (x, y, w, h, i) => {
    const id = `w${i}`;
    let blocks = '';
    // an abstract page: hero, text lines, a row of cards, more text, footer
    let yy = 0;
    const add = (hh, inner) => { blocks += `<g transform="translate(0 ${yy})">${inner}</g>`; yy += hh; };
    for (let rep = 0; rep < 2; rep++) {
      add(70, `<rect x="14" y="12" width="${w * 0.55}" height="12" rx="3" fill="${t.text}"/><rect x="14" y="30" width="${w * 0.4}" height="12" rx="3" fill="${t.text}"/><rect x="14" y="50" width="54" height="14" rx="7" fill="none" stroke="${t.text}"/>`);
      add(56, [0, 1, 2].map((k) => `<rect x="${14 + k * ((w - 28) / 3)}" y="6" width="${(w - 28) / 3 - 8}" height="42" rx="5" fill="${t.faint}" stroke="${t.line}"/>`).join(''));
      add(40, `<rect x="14" y="8" width="${w - 60}" height="5" rx="2.5" fill="${t.line}"/><rect x="14" y="20" width="${w - 90}" height="5" rx="2.5" fill="${t.line}"/>`);
      add(48, `<rect x="14" y="6" width="${w - 28}" height="34" rx="6" fill="${t.text}" opacity=".08"/>`);
    }
    const page = yy / 2;
    return `<g class="win" style="animation-delay:${(0.15 + i * 0.12).toFixed(2)}s">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${t.bg}" stroke="${t.line}"/>
      <circle cx="${x + 14}" cy="${y + 13}" r="3" fill="${t.line}"/><circle cx="${x + 25}" cy="${y + 13}" r="3" fill="${t.line}"/><circle cx="${x + 36}" cy="${y + 13}" r="3" fill="${t.line}"/>
      <rect x="${x + 50}" y="${y + 7}" width="${w - 64}" height="12" rx="6" fill="${t.faint}"/>
      <clipPath id="${id}"><rect x="${x + 1}" y="${y + 26}" width="${w - 2}" height="${h - 27}"/></clipPath>
      <g clip-path="url(#${id})"><g transform="translate(${x} ${y + 26})"><g class="scroll" style="--page:${-page}px;animation-duration:${(9 + i * 2.5).toFixed(1)}s;animation-delay:${(-i * 1.7).toFixed(1)}s">${blocks}</g></g></g>
    </g>`;
  };
  let body = frame(W, H, t, 20);
  body += `<text x="44" y="58" class="mono m fade" font-size="12" letter-spacing=".12em">SITES INSTITUCIONAIS  /  LANDING PAGES</text>`;
  body += `<defs><clipPath id="st"><rect x="0" y="72" width="640" height="56"/></clipPath></defs>`;
  body += `<g clip-path="url(#st)"><text x="42" y="114" class="sans t rise" font-size="38" font-weight="800" letter-spacing="-.035em" style="--dy:52px;animation-delay:.1s">Portfólio de sites no ar</text></g>`;
  body += `<text x="44" y="152" class="sans m fade" font-size="16" ${delay(0.3)}>Landing pages e sites institucionais publicados para clientes reais.</text>`;
  body += `<g class="fade" ${delay(0.45)}><rect x="44" y="180" width="262" height="40" rx="20" fill="${t.text}"/><text x="175" y="205" text-anchor="middle" class="mono" font-size="13" fill="${t.invText}">lucaskaua-dev.vercel.app ↗</text></g>`;
  body += win(690, 44, 220, 176, 0) + win(838, 30, 230, 196, 1) + win(990, 52, 170, 168, 2);
  const css = `@keyframes rise{from{transform:translateY(var(--dy,40px))}}
    .win{animation:win .9s ${EASE} backwards}@keyframes win{from{opacity:0;transform:translateY(24px)}}
    .scroll{animation:scroll 10s ${EASE} infinite}
    @keyframes scroll{0%,12%{transform:translateY(0)}38%,50%{transform:translateY(calc(var(--page) * .45))}76%,88%{transform:translateY(var(--page))}100%{transform:translateY(var(--page))}}`;
  return svg({ w: W, h: H, t, css, title: 'Portfólio de sites institucionais e landing pages em lucaskaua-dev.vercel.app', body });
}

/* --------------------------------------------------------------- buttons */
// Contact buttons: LinkedIn filled (primary), e-mail outlined. The text uses
// textLength so it fits whatever monospace GitHub's viewer falls back to.
const ICONS = {
  linkedin: (t, fg, x, y) => `<g transform="translate(${x} ${y})"><rect width="20" height="20" rx="4.5" fill="${fg}"/><circle cx="6" cy="5.6" r="1.7" fill="${t.text === fg ? t.invText : t.text}"/><rect x="4.4" y="8.4" width="3.2" height="7.6" rx=".6" fill="${t.text === fg ? t.invText : t.text}"/><path d="M9.6 8.4h3v1.2c.5-.9 1.5-1.5 2.7-1.5 2 0 3 1.3 3 3.6V16h-3.2v-4c0-1-.4-1.6-1.3-1.6-.9 0-1.4.6-1.4 1.6v4H9.6z" fill="${t.text === fg ? t.invText : t.text}"/></g>`,
  mail: (t, fg, x, y) => `<g transform="translate(${x} ${y})" stroke="${fg}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><rect x="1" y="3" width="20" height="15" rx="3"/><path d="M2.5 5.5l8.5 6.3 8.5-6.3"/></g>`,
};
function button(t, { label, icon, w, filled, title }) {
  const H = 52;
  const fg = filled ? t.invText : t.text;
  const tx = 58, tw = w - tx - 26;
  let body = `<rect x=".75" y=".75" width="${w - 1.5}" height="${H - 1.5}" rx="${H / 2 - 1}" fill="${filled ? t.text : t.bg}" stroke="${filled ? t.text : t.line}" stroke-width="1.5"/>`;
  body += `<g class="fade">${ICONS[icon](t, fg, 26, 16)}</g>`;
  body += `<text x="${tx}" y="31.5" class="mono rise" font-size="14" font-weight="${filled ? 600 : 500}" fill="${fg}" textLength="${tw}" lengthAdjust="spacingAndGlyphs" style="--dy:10px;animation-delay:.08s">${esc(label)}</text>`;
  return svg({ w, h: H, t, title, body });
}

/* ------------------------------------------------------------- projects */
const CW = 580, CH = 360, IX = 20, IY = 20, IW = 540, IH = 200;

function card(t, { title, desc, tech, tag, art, artCss = '', alt }) {
  const body = `
  ${frame(CW, CH, t, 16)}
  <rect x="${IX}" y="${IY}" width="${IW}" height="${IH}" rx="10" fill="${t.surface}" stroke="${t.line}"/>
  <defs><clipPath id="art"><rect x="${IX}" y="${IY}" width="${IW}" height="${IH}" rx="10"/></clipPath><clipPath id="tt"><rect x="0" y="232" width="${CW}" height="40"/></clipPath></defs>
  <g clip-path="url(#art)" class="fade" ${delay(0.1)}><g transform="translate(${IX} ${IY})">${art(t)}</g></g>
  <g clip-path="url(#tt)"><text x="28" y="264" class="sans t rise" font-size="24" font-weight="700" letter-spacing="-.02em" style="--dy:34px;animation-delay:.15s">${esc(title)}</text></g>
  <text x="${CW - 28}" y="262" class="mono m fade" font-size="11" letter-spacing=".1em" text-anchor="end" ${delay(0.3)}>${esc(tag)}</text>
  <text x="28" y="294" class="sans m fade" font-size="14.5" ${delay(0.25)}>${esc(desc)}</text>
  <line x1="28" y1="312" x2="${CW - 28}" y2="312" stroke="${t.line}" class="draw" style="--len:524;stroke-dasharray:524;animation-delay:.3s"/>
  <text x="28" y="337" class="mono s fade" font-size="12" ${delay(0.4)}>${esc(tech)}</text>
  `;
  const css = `@keyframes rise{from{transform:translateY(var(--dy,40px))}}
    .o{transform-box:fill-box;transform-origin:center}${artCss}`;
  return svg({ w: CW, h: CH, t, css, title: alt, body });
}

const label = (t, x, y, s, anchor = 'start') =>
  `<text x="${x}" y="${y}" class="mono m" font-size="10.5" letter-spacing=".06em" text-anchor="${anchor}">${esc(s)}</text>`;

const PROJECTS = [
  {
    file: 'mittos', title: 'Mittos', tag: 'PRIVADO · 550+ COMMITS',
    desc: 'Fábrica de landing pages: agentes de IA escrevem, o código renderiza.',
    tech: 'Next.js 16 · Astro · AI SDK · Postgres (Neon) · monorepo',
    alt: 'Mittos: pipeline de agentes briefing, estratégia, copy, arte e QA acendendo em sequência',
    art: (t) => {
      const xs = [70, 170, 270, 370, 470], names = ['briefing', 'estratégia', 'copy', 'arte', 'QA'];
      let s = label(t, 22, 30, 'PIPELINE DE AGENTES') + label(t, 518, 30, 'LCP ≤ 1,5s · AA · anti-genérico', 'end');
      s += `<line x1="70" y1="104" x2="470" y2="104" stroke="${t.line}" stroke-width="2"/>`;
      s += `<line class="flow" x1="70" y1="104" x2="470" y2="104" stroke="${t.text}" stroke-width="2" pathLength="1" stroke-dasharray="1"/>`;
      xs.forEach((x, i) => {
        s += `<circle cx="${x}" cy="104" r="17" fill="${t.surface}" stroke="${t.line}" stroke-width="1.5"/>`;
        s += `<circle class="o lit" cx="${x}" cy="104" r="17" fill="${t.text}" style="animation-delay:${(i * 0.55).toFixed(2)}s"/>`;
        s += `<text x="${x}" y="108.5" text-anchor="middle" class="mono" font-size="11" font-weight="700" fill="${t.muted}">0${i + 1}</text>`;
        s += `<text class="lab" x="${x}" y="108.5" text-anchor="middle" font-family="${MONO}" font-size="11" font-weight="700" fill="${t.invText}" style="animation-delay:${(i * 0.55).toFixed(2)}s">0${i + 1}</text>`;
        s += label(t, x, 146, names[i], 'middle');
      });
      s += `<g class="ok" transform="translate(410 166)"><rect width="108" height="22" rx="11" fill="none" stroke="${t.text}"/><text x="54" y="15" text-anchor="middle" class="mono t" font-size="10.5">publicado ✓</text></g>`;
      return s;
    },
    artCss: `.lit,.lab{animation:lit 5.5s ${EASE} infinite backwards}
      @keyframes lit{0%{opacity:0;transform:scale(.4)}6%{opacity:1;transform:scale(1)}58%{opacity:1;transform:scale(1)}66%,100%{opacity:0;transform:scale(1)}}
      .flow{animation:flow 5.5s ${EASE} infinite}
      @keyframes flow{0%{stroke-dashoffset:1}45%,58%{stroke-dashoffset:0}66%,100%{stroke-dashoffset:0;opacity:0}}
      .ok{animation:ok 5.5s ${EASE} infinite}
      @keyframes ok{0%,40%{opacity:0;transform:translate(410px,174px)}48%,58%{opacity:1;transform:translate(410px,166px)}66%,100%{opacity:0;transform:translate(410px,166px)}}`,
  },
  {
    file: 'minicrm', title: 'Mini-CRM WhatsApp', tag: 'CÓDIGO ABERTO ↗',
    desc: 'CRM multiatendimento: inbox do WhatsApp isolado por unidade.',
    tech: 'NestJS · Prisma · PostgreSQL · React 19 · Docker',
    alt: 'Mini-CRM WhatsApp: lista de conversas com mensagens chegando e o bot respondendo',
    art: (t) => {
      let s = label(t, 22, 30, 'INBOX · MATRIZ') + label(t, 518, 30, 'BOT ATIVO', 'end');
      [0, 1, 2, 3].forEach((r) => {
        const y = 44 + r * 36;
        s += `<rect x="22" y="${y}" width="170" height="28" rx="6" fill="${r === 0 ? t.faint : 'none'}" stroke="${t.line}"/>`;
        s += `<circle cx="38" cy="${y + 14}" r="7" fill="${t.line}"/><rect x="52" y="${y + 8}" width="${60 + r * 14}" height="5" rx="2.5" fill="${t.muted}" opacity=".6"/><rect x="52" y="${y + 17}" width="${90 - r * 10}" height="4" rx="2" fill="${t.line}"/>`;
        if (r < 2) s += `<circle class="o unread" cx="180" cy="${y + 14}" r="4" fill="${t.text}" style="animation-delay:${(r * 0.7).toFixed(1)}s"/>`;
      });
      s += `<line x1="212" y1="40" x2="212" y2="190" stroke="${t.line}"/>`;
      const msgs = [[0, 232, 150, 'in'], [1, 330, 168, 'out'], [2, 232, 120, 'in']];
      msgs.forEach(([i, x, w, dir]) => {
        const y = 48 + i * 40;
        s += `<g class="msg" style="animation-delay:${(0.3 + i * 0.9).toFixed(1)}s"><rect x="${x}" y="${y}" width="${w}" height="28" rx="12" fill="${dir === 'out' ? t.text : t.faint}" stroke="${dir === 'out' ? t.text : t.line}"/><rect x="${x + 14}" y="${y + 12}" width="${w - 50}" height="4" rx="2" fill="${dir === 'out' ? t.invText : t.muted}" opacity=".7"/></g>`;
      });
      s += `<g class="typing"><rect x="232" y="168" width="54" height="22" rx="11" fill="${t.faint}" stroke="${t.line}"/>${[0, 1, 2].map((k) => `<circle class="o dot" cx="${248 + k * 11}" cy="179" r="2.6" fill="${t.muted}" style="animation-delay:${(k * 0.15).toFixed(2)}s"/>`).join('')}</g>`;
      return s;
    },
    artCss: `.unread{animation:unread 2.2s ease-in-out infinite}@keyframes unread{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.55);opacity:.4}}
      .msg{animation:msg 5.4s ${EASE} infinite backwards}@keyframes msg{0%{opacity:0;transform:translateY(10px)}8%,88%{opacity:1;transform:none}100%{opacity:0}}
      .dot{animation:dot 1s ease-in-out infinite}@keyframes dot{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-3px);opacity:1}}`,
  },
  {
    file: 'aiflix', title: 'AIFlix', tag: 'PRIVADO · STREAMING',
    desc: 'Streaming pessoal: player HLS próprio, perfis e pipeline de ingestão.',
    tech: 'Next.js · hls.js · ffmpeg · Redis/BullMQ · Docker · 2FA',
    alt: 'AIFlix: player de vídeo com barra de progresso e escada de qualidades 1080p, 720p e 480p transcodificando',
    art: (t) => {
      let s = `<rect x="22" y="22" width="290" height="156" rx="8" fill="${t.bg}" stroke="${t.line}"/>`;
      s += `<path d="M156 82 L156 118 L186 100 Z" fill="${t.text}" class="o play"/>`;
      s += `<rect x="38" y="156" width="258" height="4" rx="2" fill="${t.line}"/><rect class="bar" x="38" y="156" width="258" height="4" rx="2" fill="${t.text}"/>`;
      s += `<g class="thumb"><rect x="22" y="112" width="44" height="28" rx="3" fill="${t.faint}" stroke="${t.muted}"/></g>`;
      s += label(t, 38, 44, '▶ CONTINUAR ASSISTINDO');
      s += label(t, 340, 40, 'FFMPEG → HLS');
      ['1080p', '720p', '480p'].forEach((q, i) => {
        const y = 62 + i * 40;
        s += label(t, 340, y + 4, q);
        s += `<rect x="388" y="${y - 4}" width="130" height="10" rx="5" fill="${t.faint}" stroke="${t.line}"/><rect class="q" x="388" y="${y - 4}" width="130" height="10" rx="5" fill="${t.text}" style="animation-delay:${(i * 0.35).toFixed(2)}s"/>`;
      });
      s += label(t, 340, 186, 'fila: BullMQ · worker');
      return s;
    },
    artCss: `.bar{transform-box:fill-box;transform-origin:left;animation:bar 6s linear infinite}
      @keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
      .thumb{animation:thumb 6s linear infinite}@keyframes thumb{from{transform:translateX(16px)}to{transform:translateX(274px)}}
      .q{transform-box:fill-box;transform-origin:left;animation:q 3.2s ${EASE} infinite}
      @keyframes q{0%{transform:scaleX(0)}60%,85%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
      .play{animation:play 6s ${EASE} infinite}@keyframes play{0%,4%{transform:scale(.6);opacity:0}12%,90%{transform:scale(1);opacity:1}100%{opacity:1}}`,
  },
  {
    file: 'mesa-rpg', title: 'Mesa RPG', tag: 'DEMO ↗',
    desc: 'Mesa de D&D 5e online e cinematográfica, em tempo real com os amigos.',
    tech: 'Next.js 16 · Motion · Supabase realtime · RLS + pgTAP',
    alt: 'Mesa RPG: dado d20 girando e parando no 20, com log da mesa em tempo real',
    art: (t) => {
      const cx = 270, cy = 100, R = 66;
      const hex = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
      const tri = [[cx, cy - R * 0.62], [cx + R * 0.56, cy + R * 0.34], [cx - R * 0.56, cy + R * 0.34]];
      const pts = (a) => a.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
      let s = `<g class="o die">`;
      s += `<polygon points="${pts(hex)}" stroke="${t.text}" stroke-width="1.6" fill="${t.bg}"/>`;
      s += `<polygon points="${pts(tri)}" stroke="${t.muted}" stroke-width="1.2"/>`;
      tri.forEach((p, i) => { s += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${hex[[4, 0, 2][i]][0].toFixed(1)}" y2="${hex[[4, 0, 2][i]][1].toFixed(1)}" stroke="${t.line}"/>`; s += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${hex[[5, 1, 3][i]][0].toFixed(1)}" y2="${hex[[5, 1, 3][i]][1].toFixed(1)}" stroke="${t.line}"/>`; });
      s += `</g>`;
      const seq = [20, 7, 13, 2, 18, 9, 11, 20];
      s += `<clipPath id="num"><rect x="${cx - 30}" y="${cy - 4}" width="60" height="30"/></clipPath><g clip-path="url(#num)"><text class="roll sans t" font-size="22" font-weight="800" text-anchor="middle">${seq.map((v, i) => `<tspan x="${cx}" y="${cy + 18 + i * 30}">${v}</tspan>`).join('')}</text></g>`;
      s += `<text x="${cx}" y="190" class="mono t nat" font-size="11" letter-spacing=".2em" text-anchor="middle">NAT 20</text>`;
      ['iniciativa  +3', 'mestre narrando…', '● 4 jogadores online'].forEach((l, i) => { s += `<text x="24" y="${44 + i * 22}" class="mono m log" font-size="10.5" style="animation-delay:${(i * 0.5).toFixed(1)}s">${esc(l)}</text>`; });
      s += label(t, 518, 30, 'HP 38 / 44', 'end') + `<rect x="398" y="40" width="120" height="6" rx="3" fill="${t.faint}"/><rect x="398" y="40" width="104" height="6" rx="3" fill="${t.text}"/>`;
      return s;
    },
    artCss: `.die{animation:die 5s ${EASE} infinite}@keyframes die{0%{transform:rotate(0)}40%,100%{transform:rotate(720deg)}}
      .roll{animation:roll 5s ${EASE} infinite}@keyframes roll{0%{transform:translateY(0)}40%,100%{transform:translateY(-210px)}}
      .nat{animation:nat 5s ease-out infinite}@keyframes nat{0%,38%{opacity:0}46%,92%{opacity:1}100%{opacity:0}}
      .log{animation:log 5s ease-out infinite backwards}@keyframes log{0%{opacity:0;transform:translateX(-8px)}10%,90%{opacity:1;transform:none}100%{opacity:0}}`,
  },
  {
    file: 'feed', title: 'Feed de Novidades', tag: 'CÓDIGO ABERTO ↗',
    desc: 'API REST: clientes seguem lojas e recebem as novidades num feed.',
    tech: 'Fastify 5 · Zod · Drizzle · PostgreSQL · OpenAPI · Vitest',
    alt: 'Feed de Novidades: requisição GET ao feed respondendo 200 e cards de novidades entrando em ordem',
    art: (t) => {
      let s = `<rect x="22" y="22" width="240" height="156" rx="8" fill="${t.bg}" stroke="${t.line}"/>`;
      s += `<text x="38" y="48" class="mono t" font-size="11.5">GET /clientes/1/feed</text>`;
      s += `<g class="res"><text x="38" y="72" class="mono s" font-size="11">200 OK · application/json</text>`;
      ['{ "itens": [', '  { "loja": "…", "titulo": "…" },', '  { "loja": "…", "titulo": "…" }', '], "proximo": "cursor" }'].forEach((l, i) => {
        s += `<text x="38" y="${96 + i * 18}" class="mono m line" font-size="10.5" xml:space="preserve" style="animation-delay:${(0.6 + i * 0.18).toFixed(2)}s">${esc(l)}</text>`;
      });
      s += `</g>`;
      s += label(t, 290, 30, 'FEED · CLIENTE 1');
      [0, 1, 2].forEach((i) => {
        const y = 42 + i * 46;
        s += `<g class="item" style="animation-delay:${(1.2 + i * 0.25).toFixed(2)}s"><rect x="290" y="${y}" width="228" height="38" rx="8" fill="${t.faint}" stroke="${t.line}"/><rect x="302" y="${y + 9}" width="20" height="20" rx="5" fill="${i === 0 ? t.text : t.line}"/><rect x="332" y="${y + 11}" width="${110 - i * 18}" height="5" rx="2.5" fill="${t.soft}" opacity=".8"/><rect x="332" y="${y + 22}" width="${150 - i * 12}" height="4" rx="2" fill="${t.line}"/></g>`;
      });
      return s;
    },
    artCss: `.res{animation:res 6s ease-out infinite backwards}@keyframes res{0%,8%{opacity:0}12%,90%{opacity:1}100%{opacity:0}}
      .line{animation:res 6s ease-out infinite backwards}
      .item{animation:item 6s ${EASE} infinite backwards}@keyframes item{0%{opacity:0;transform:translateY(-14px)}8%,88%{opacity:1;transform:none}100%{opacity:0}}`,
  },
  {
    file: 'glassdeck', title: 'Glass Deck', tag: 'PRIVADO · LAB DE MOTION',
    desc: 'Painel de atalhos em vidro: uma versão em CSS 3D e outra em Three.js.',
    tech: 'CSS 3D · Three.js · GSAP · transmissão e bloom',
    alt: 'Glass Deck: painel de atalhos com grade 3 por 3 de teclas de vidro em perspectiva sendo pressionadas em onda',
    art: (t) => {
      let s = `<g transform="translate(270 104) rotate(-8) skewX(-18) scale(1 .78) translate(-90 -90)">`;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const x = c * 64, y = r * 64, d = ((r + c) * 0.18).toFixed(2);
        s += `<rect x="${x + 4}" y="${y + 6}" width="52" height="52" rx="12" fill="${t.bg}" opacity=".9"/>`;
        s += `<g class="o key" style="animation-delay:${d}s"><rect x="${x}" y="${y}" width="52" height="52" rx="12" fill="${t.faint}" stroke="${t.line}"/><rect class="glow" x="${x}" y="${y}" width="52" height="52" rx="12" fill="${t.text}" style="animation-delay:${d}s"/><rect x="${x + 8}" y="${y + 6}" width="22" height="3" rx="1.5" fill="${t.text}" opacity=".35"/></g>`;
      }
      s += `</g>`;
      s += label(t, 22, 30, 'CSS 3D') + label(t, 518, 30, 'THREE.JS', 'end') + label(t, 518, 188, 'teclas 1–9 · ← →', 'end');
      return s;
    },
    artCss: `.key{animation:key 3.2s ${EASE} infinite}@keyframes key{0%,100%{transform:translateY(0)}8%{transform:translateY(5px) scale(.94)}22%{transform:translateY(0) scale(1)}}
      .glow{opacity:0;animation:glow 3.2s ease-out infinite}@keyframes glow{0%,100%{opacity:0}8%{opacity:.9}40%{opacity:0}}`,
  },
];

for (const [mode, t] of Object.entries(THEMES)) {
  if (mode === 'dark') write('hero.svg', hero(t, true)); // the black banner reads well on both GitHub themes
  write(`stack-${mode}.svg`, stack(t));
  write(`sites-${mode}.svg`, sites(t));
  [['about', '01', 'Sobre', '/ about'], ['stack', '02', 'Stack', '/ stack'], ['projects', '03', 'Projetos', '/ selected work'], ['numbers', '04', 'Em números', '/ público + privado'], ['contact', '05', 'Contato', '/ vamos conversar']]
    .forEach(([f, n, ti, tag]) => write(`h-${f}-${mode}.svg`, header(t, n, ti, tag)));
  PROJECTS.forEach((p) => write(`p-${p.file}-${mode}.svg`, card(t, p)));
  write(`btn-linkedin-${mode}.svg`, button(t, { label: 'LinkedIn ↗', icon: 'linkedin', w: 196, filled: true, title: 'LinkedIn de Lucas Kauã' }));
  write(`btn-email-${mode}.svg`, button(t, { label: 'lucaskaua2003@gmail.com', icon: 'mail', w: 330, filled: false, title: 'E-mail: lucaskaua2003@gmail.com' }));
}
console.log('static assets written');
