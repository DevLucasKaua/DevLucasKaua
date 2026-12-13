// Hand-drawn, animated SVGs that do not depend on live data:
// hero, section headers, stack and project cards. Run: node scripts/static.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { THEMES, EASE, MONO, esc, svg, frame, delay } from './lib.mjs';

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const write = (name, s) => writeFileSync(new URL(name, OUT), s);

/* ------------------------------------------------------------------ hero */
function hero(t) {
  const W = 1200, H = 480;
  // Panel that plots the house easing curve, cubic-bezier(.16,1,.3,1).
  const px = 800, py = 318, pw = 300, ph = 140; // origin bottom-left
  const P = [[0, 0], [0.16, 1], [0.3, 1], [1, 1]];
  const bez = (s, i) => 3 * (1 - s) ** 2 * s * P[1][i] + 3 * (1 - s) * s ** 2 * P[2][i] + s ** 3 * P[3][i];
  // For time x, find curve parameter s, then progress y: lets a dot ride the
  // curve with x moving linearly in time, exactly like a CSS timing function.
  const yAt = (x) => {
    let lo = 0, hi = 1;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; bez(m, 0) < x ? (lo = m) : (hi = m); }
    return bez((lo + hi) / 2, 1);
  };
  const N = 36, RUN = 62; // % of the loop spent moving
  let ride = '';
  for (let k = 0; k <= N; k++) {
    const x = k / N, y = yAt(x);
    ride += `${((x * RUN)).toFixed(2)}%{transform:translate(${(x * pw).toFixed(1)}px,${(-y * ph).toFixed(1)}px)}`;
  }
  ride += `100%{transform:translate(${pw}px,${-ph}px)}`;
  const curve = `M${px} ${py} C${px + 0.16 * pw} ${py - ph} ${px + 0.3 * pw} ${py - ph} ${px + pw} ${py - ph}`;

  const tagline = 'full stack developer — front-end, interfaces & motion';
  const tagX = 58, tagY = 392, tagW = tagline.length * 10.8; // forced with textLength
  const stack = 'Next.js  ·  React  ·  TypeScript  ·  Motion  ·  GSAP  ·  Three.js  ·  Tailwind  ·  Astro  ·  Node  ·  NestJS  ·  Fastify  ·  PostgreSQL  ·  Supabase  ·  Prisma  ·  Redis  ·  Docker  ·  Rust  ·  AI SDK  ·  ';
  const mqW = stack.length * 7.8;

  const css = `
    .name{font-size:132px;font-weight:800;letter-spacing:-.055em}
    .big{animation:rise 1.1s ${EASE} backwards;--dy:150px}
    @keyframes rise{from{transform:translateY(var(--dy,40px))}}
    .type{transform-box:fill-box;transform-origin:left;animation:type 2.2s steps(${tagline.length}) 1s backwards}
    @keyframes type{from{transform:scaleX(0)}}
    .cursor{animation:caret 2.2s steps(${tagline.length}) 1s backwards,blink 1s step-end 3.2s infinite}
    @keyframes caret{from{transform:translateX(${-tagW}px)}}
    .ride{animation:ride 3.2s linear 1.2s infinite}
    @keyframes ride{${ride}}
    .head{animation:head 3.2s linear 1.2s infinite}
    @keyframes head{0%{transform:translateX(0)}${RUN}%{transform:translateX(${pw}px)}100%{transform:translateX(${pw}px)}}
    .prog{animation:prog 3.2s 1.2s infinite}
    @keyframes prog{0%{transform:translateX(0);animation-timing-function:${EASE}}${RUN}%{transform:translateX(${pw - 28}px)}100%{transform:translateX(${pw - 28}px)}}
    .mq{animation:mq 40s linear infinite}
    @keyframes mq{to{transform:translateX(${-mqW}px)}}
    .curve{stroke-dasharray:1;animation:draw 1.6s ${EASE} .5s backwards;--len:1}
  `;

  const body = `
  <defs>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${t.line}"/></pattern>
    <radialGradient id="vg" cx="30%" cy="40%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="vgm"><rect width="${W}" height="${H}" fill="url(#vg)"/></mask>
    <linearGradient id="edge" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="mqm"><rect x="56" y="420" width="1088" height="30" fill="url(#edge)"/></mask>
    <clipPath id="l1"><rect x="0" y="78" width="760" height="150"/></clipPath>
    <clipPath id="l2"><rect x="0" y="200" width="760" height="150"/></clipPath>
    <clipPath id="tp"><rect class="type" x="${tagX}" y="370" width="${tagW + 30}" height="32"/></clipPath>
  </defs>
  ${frame(W, H, t, 20)}
  <rect width="${W}" height="${H}" fill="url(#dots)" mask="url(#vgm)"/>

  <g class="mono fade" font-size="13" letter-spacing=".14em">
    <text x="58" y="56" class="m">LUCAS KAUÃ  /  GITHUB</text>
    <text x="1142" y="56" class="m" text-anchor="end">PERNAMBUCO — BR</text>
  </g>

  <g class="sans name">
    <g clip-path="url(#l1)"><text x="50" y="206" class="t big" ${delay(0.1)}>Lucas</text></g>
    <g clip-path="url(#l2)"><text x="50" y="328" class="t big" ${delay(0.22)}>Kauã<tspan class="a">.</tspan></text></g>
  </g>

  <g clip-path="url(#tp)"><text x="${tagX}" y="${tagY}" class="mono s" font-size="18" textLength="${tagW}" lengthAdjust="spacing">${esc(tagline)}</text></g>
  <rect class="cursor" x="${tagX + tagW + 4}" y="376" width="10" height="20" fill="${t.text}"/>

  <!-- easing plot -->
  <g class="fade" ${delay(0.35)}>
    <rect x="770" y="104" width="360" height="262" rx="12" fill="${t.bg}" stroke="${t.line}"/>
    <text x="790" y="132" class="mono m" font-size="11" letter-spacing=".08em">cubic-bezier(.16, 1, .3, 1)</text>
    <path d="M${px} ${py - ph}H${px + pw}M${px} ${py - ph / 2}H${px + pw}" stroke="${t.faint}" stroke-dasharray="3 5"/>
    <path d="M${px} ${py - ph - 8}V${py}H${px + pw + 8}" stroke="${t.line}"/>
    <text x="${px + pw}" y="${py + 18}" class="mono m" font-size="10" text-anchor="end">tempo</text>
    <text x="${px + 6}" y="${py - ph - 14}" class="mono m" font-size="10">progresso</text>
  </g>
  <path class="curve" d="${curve}" pathLength="1" stroke="${t.text}" stroke-width="2" stroke-linecap="round"/>
  <line class="head" x1="${px}" y1="${py - ph - 4}" x2="${px}" y2="${py}" stroke="${t.muted}" stroke-opacity=".5"/>
  <g transform="translate(${px} ${py})"><g class="ride"><circle r="9" fill="${t.text}" fill-opacity=".12"/><circle r="4.5" fill="${t.text}"/></g></g>
  <rect x="${px}" y="340" width="${pw}" height="12" rx="6" fill="${t.faint}"/>
  <g transform="translate(${px} 340)"><rect class="prog" width="28" height="12" rx="6" fill="${t.text}"/></g>

  <line class="draw" x1="56" y1="414" x2="1144" y2="414" stroke="${t.line}" style="--len:1088;stroke-dasharray:1088;animation-delay:.6s"/>
  <g mask="url(#mqm)"><g class="mq"><text x="56" y="440" class="mono m" font-size="13" textLength="${mqW}" lengthAdjust="spacing">${esc(stack)}</text><text x="${56 + mqW}" y="440" class="mono m" font-size="13" textLength="${mqW}" lengthAdjust="spacing">${esc(stack)}</text></g></g>
  `;
  return svg({ w: W, h: H, t, css, title: 'Lucas Kauã — full stack developer, front-end, interfaces e motion', body });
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
    file: 'lpflow', title: 'LP Flow', tag: 'PRIVADO · 480+ COMMITS',
    desc: 'Gestão estilo ClickUp com espelho bidirecional e design system próprio.',
    tech: 'Next.js · Drizzle · Postgres · Auth.js · webhooks',
    alt: 'LP Flow: duas colunas de tarefas sincronizando nos dois sentidos',
    art: (t) => {
      let s = label(t, 22, 30, 'CLICKUP') + label(t, 518, 30, 'LP FLOW', 'end');
      const rows = [0, 1, 2, 3];
      rows.forEach((r) => {
        const y = 48 + r * 36;
        s += `<rect x="22" y="${y}" width="190" height="26" rx="6" fill="${t.faint}" stroke="${t.line}"/><rect x="34" y="${y + 10}" width="${70 + ((r * 37) % 60)}" height="6" rx="3" fill="${t.line}"/>`;
        s += `<rect x="328" y="${y}" width="190" height="26" rx="6" fill="${t.faint}" stroke="${t.line}"/><rect x="340" y="${y + 10}" width="${70 + ((r * 37) % 60)}" height="6" rx="3" fill="${t.line}"/>`;
        const d = (r * 0.9).toFixed(2);
        s += `<rect class="hl" x="22" y="${y}" width="190" height="26" rx="6" fill="none" stroke="${t.text}" style="animation-delay:${d}s"/>`;
        s += `<rect class="hl" x="328" y="${y}" width="190" height="26" rx="6" fill="none" stroke="${t.text}" style="animation-delay:${(r * 0.9 + 0.45).toFixed(2)}s"/>`;
      });
      s += `<line x1="226" y1="92" x2="314" y2="92" stroke="${t.line}" stroke-dasharray="2 4"/><line x1="226" y1="122" x2="314" y2="122" stroke="${t.line}" stroke-dasharray="2 4"/>`;
      s += `<g class="go"><circle cx="226" cy="92" r="4" fill="${t.text}"/></g><g class="back"><circle cx="314" cy="122" r="4" fill="${t.text}"/></g>`;
      s += label(t, 270, 80, '→', 'middle') + label(t, 270, 142, '←', 'middle');
      s += label(t, 270, 188, 'sincronia nos dois sentidos', 'middle');
      return s;
    },
    artCss: `.hl{opacity:0;animation:hl 3.6s ease-out infinite}
      @keyframes hl{0%{opacity:0}8%{opacity:1}30%{opacity:0}100%{opacity:0}}
      .go{animation:go 1.8s ${EASE} infinite}@keyframes go{from{transform:translateX(0);opacity:1}80%{opacity:1}to{transform:translateX(88px);opacity:0}}
      .back{animation:back 1.8s ${EASE} .9s infinite}@keyframes back{from{transform:translateX(0);opacity:1}80%{opacity:1}to{transform:translateX(-88px);opacity:0}}`,
  },
  {
    file: 'aiflix', title: 'AIFlix', tag: 'PRIVADO · STREAMING',
    desc: 'Streaming pessoal: player HLS próprio, perfis e pipeline de ingestão.',
    tech: 'Next.js · hls.js · ffmpeg · Redis/BullMQ · Rust · 2FA',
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
    file: 'devme', title: 'dev.me', tag: 'PRIVADO · EM ANDAMENTO',
    desc: 'Plataforma gamificada de estudo: trilhas, provas e flashcards (FSRS).',
    tech: 'React 19 · Vite · Motion · Web Workers · Fastify · Vitest',
    alt: 'dev.me: árvore de habilidades se conectando enquanto a barra de XP enche',
    art: (t) => {
      const N = { a: [70, 96], b: [200, 54], c: [200, 138], d: [330, 34], e: [330, 96], f: [330, 158], g: [460, 96] };
      const E = [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['e', 'g'], ['d', 'g'], ['f', 'g']];
      let s = '';
      E.forEach(([p, q], i) => {
        const [x1, y1] = N[p], [x2, y2] = N[q];
        s += `<path d="M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}" stroke="${t.line}" stroke-width="1.5"/>`;
        s += `<path class="edge" d="M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}" stroke="${t.text}" stroke-width="1.5" pathLength="1" stroke-dasharray="1" style="animation-delay:${(0.2 + Math.floor(i / 2) * 0.45).toFixed(2)}s"/>`;
      });
      const order = { a: 0, b: 1, c: 1, d: 2, e: 2, f: 2, g: 3 };
      Object.entries(N).forEach(([k, [x, y]]) => {
        s += `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="8" fill="${t.surface}" stroke="${t.line}" stroke-width="1.5"/>`;
        s += `<rect class="o node" x="${x - 13}" y="${y - 13}" width="26" height="26" rx="8" fill="${t.text}" style="animation-delay:${(order[k] * 0.45 + 0.1).toFixed(2)}s"/>`;
      });
      s += `<rect x="22" y="182" width="420" height="6" rx="3" fill="${t.faint}"/><rect class="xp" x="22" y="182" width="420" height="6" rx="3" fill="${t.text}"/>`;
      s += label(t, 518, 189, 'XP · streak', 'end');
      return s;
    },
    artCss: `.edge{animation:edge 5s ${EASE} infinite backwards}@keyframes edge{0%{stroke-dashoffset:1}14%,85%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
      .node{animation:node 5s ${EASE} infinite backwards}@keyframes node{0%{transform:scale(0);opacity:0}10%,85%{transform:scale(1);opacity:1}100%{opacity:0}}
      .xp{transform-box:fill-box;transform-origin:left;animation:xp 5s ${EASE} infinite}@keyframes xp{0%{transform:scaleX(.05)}70%,90%{transform:scaleX(.82)}100%{transform:scaleX(.82);opacity:0}}`,
  },
  {
    file: 'glassdeck', title: 'Glass Deck', tag: 'PRIVADO · LAB DE MOTION',
    desc: 'Stream Deck de vidro na web: perspectiva CSS 3D e versão em Three.js.',
    tech: 'CSS 3D · Three.js · GSAP · transmissão e bloom',
    alt: 'Glass Deck: grade 3 por 3 de teclas de vidro em perspectiva sendo pressionadas em onda',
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
  write(`hero-${mode}.svg`, hero(t));
  write(`stack-${mode}.svg`, stack(t));
  [['about', '01', 'Sobre', '/ about'], ['stack', '02', 'Stack', '/ stack'], ['projects', '03', 'Projetos', '/ selected work'], ['numbers', '04', 'Em números', '/ público + privado']]
    .forEach(([f, n, ti, tag]) => write(`h-${f}-${mode}.svg`, header(t, n, ti, tag)));
  PROJECTS.forEach((p) => write(`p-${p.file}-${mode}.svg`, card(t, p)));
}
console.log('static assets written');
