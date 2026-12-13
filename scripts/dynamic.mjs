// Live numbers: real commit activity across public AND private repositories,
// rendered as animated SVGs. Only aggregate counts leave this script: no
// repository names, messages or client data end up in the images.
//
//   PROFILE_TOKEN=<token with read access to your repos> node scripts/dynamic.mjs
//
// Writes dist/activity-{dark,light}.svg and dist/languages-{dark,light}.svg.
import { mkdirSync, writeFileSync } from 'node:fs';
import { THEMES, EASE, esc, svg, frame, delay, odometer, odometerCss } from './lib.mjs';

// GITHUB_TOKEN from Actions cannot see private repos, so it is never used here.
const TOKEN = process.env.PROFILE_TOKEN;
if (!TOKEN) { console.error('PROFILE_TOKEN is not set'); process.exit(1); }
const TZ_OFFSET_H = -3; // America/Recife
const OUT = new URL('../dist/', import.meta.url);
mkdirSync(OUT, { recursive: true });

async function gql(query, variables = {}) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const r = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `bearer ${TOKEN}`, 'User-Agent': 'profile-readme-generator' },
      body: JSON.stringify({ query, variables }),
    });
    if (r.ok) {
      const j = await r.json();
      if (j.data && !j.errors) return j.data;
      if (j.data && j.errors) { console.warn('partial:', j.errors[0]?.message); return j.data; }
    }
    await new Promise((s) => setTimeout(s, 1500 * (attempt + 1)));
  }
  throw new Error('GitHub GraphQL failed after retries');
}

/* ------------------------------------------------------------------ data */
const now = new Date();
const since = new Date(now.getTime() - 365 * 864e5);
const me = (await gql(`{ viewer { id login createdAt pullRequests { totalCount } } }`)).viewer;

const repos = [];
for (let c = null; ;) {
  const d = await gql(`query($c:String){ viewer { repositories(first:100, after:$c, ownerAffiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER]) {
      pageInfo { hasNextPage endCursor }
      nodes { nameWithOwner isPrivate isFork owner { login } defaultBranchRef { name }
        languages(first:10, orderBy:{field:SIZE, direction:DESC}) { edges { size node { name } } } } } } }`, { c });
  const p = d.viewer.repositories;
  repos.push(...p.nodes);
  if (!p.pageInfo.hasNextPage) break;
  c = p.pageInfo.endCursor;
}
const own = repos.filter((r) => r.owner.login === me.login && !r.isFork);

// Commits authored by me on each repository's default branch.
const days = new Map();
let total12 = 0, totalAll = 0;
const withBranch = repos.filter((r) => r.defaultBranchRef && !r.isFork);
const HIST = `history(first:100, after:$c, author:{id:$id}, since:$since) { totalCount pageInfo { hasNextPage endCursor } nodes { authoredDate } }`;
const bump = (iso) => {
  const d = new Date(new Date(iso).getTime() + TZ_OFFSET_H * 36e5).toISOString().slice(0, 10);
  days.set(d, (days.get(d) || 0) + 1);
};
for (let i = 0; i < withBranch.length; i += 15) {
  const chunk = withBranch.slice(i, i + 15);
  const q = `query($id:ID!, $since:GitTimestamp, $c:String) { ${chunk.map((r, k) => {
    const [o, n] = r.nameWithOwner.split('/');
    return `r${k}: repository(owner:${JSON.stringify(o)}, name:${JSON.stringify(n)}) { defaultBranchRef { target { ... on Commit { all: history(author:{id:$id}) { totalCount } ${HIST} } } } }`;
  }).join('\n')} }`;
  const d = await gql(q, { id: me.id, since: since.toISOString(), c: null });
  for (let k = 0; k < chunk.length; k++) {
    const tgt = d[`r${k}`]?.defaultBranchRef?.target;
    if (!tgt) continue;
    totalAll += tgt.all.totalCount;
    total12 += tgt.history.totalCount;
    tgt.history.nodes.forEach((n) => bump(n.authoredDate));
    let page = tgt.history.pageInfo;
    while (page.hasNextPage) {
      const [o, n] = chunk[k].nameWithOwner.split('/');
      const more = await gql(`query($id:ID!, $since:GitTimestamp, $c:String) { repository(owner:${JSON.stringify(o)}, name:${JSON.stringify(n)}) { defaultBranchRef { target { ... on Commit { ${HIST} } } } } }`, { id: me.id, since: since.toISOString(), c: page.endCursor });
      const h = more.repository.defaultBranchRef.target.history;
      h.nodes.forEach((x) => bump(x.authoredDate));
      page = h.pageInfo;
    }
  }
  process.stdout.write(`\rrepos ${Math.min(i + 15, withBranch.length)}/${withBranch.length}`);
}
console.log();

// Calendar: 53 columns of weeks (Sunday first), ending today, like GitHub.
const today = new Date(now.getTime() + TZ_OFFSET_H * 36e5);
const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
const start = new Date(end.getTime() - (52 * 7 + end.getUTCDay()) * 864e5);
const cells = [];
for (let t = start.getTime(), i = 0; t <= end.getTime(); t += 864e5, i++) {
  const key = new Date(t).toISOString().slice(0, 10);
  cells.push({ key, col: Math.floor(i / 7), row: i % 7, n: days.get(key) || 0, date: new Date(t) });
}
const active = cells.filter((c) => c.n > 0);
const sorted = active.map((c) => c.n).sort((a, b) => a - b);
const q = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] || 1;
const level = (n) => (n === 0 ? 0 : n <= q(0.25) ? 1 : n <= q(0.5) ? 2 : n <= q(0.8) ? 3 : 4);
let streak = 0, run = 0;
cells.forEach((c) => { run = c.n ? run + 1 : 0; streak = Math.max(streak, run); });
const peak = active.reduce((a, c) => (c.n > (a?.n || 0) ? c : a), null);

const langs = new Map();
own.forEach((r) => r.languages.edges.forEach((e) => langs.set(e.node.name, (langs.get(e.node.name) || 0) + e.size)));
const langTotal = [...langs.values()].reduce((a, b) => a + b, 0);
const topLangs = [...langs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([name, size]) => ({ name, pct: (100 * size) / langTotal }));

const data = {
  generatedAt: now.toISOString(),
  commits12: total12, commitsAll: totalAll, activeDays: active.length, streak,
  repos: own.length, privateRepos: own.filter((r) => r.isPrivate).length,
  pullRequests: me.pullRequests.totalCount, peak: peak && { day: peak.key, n: peak.n }, topLangs,
};
console.log(JSON.stringify(data, null, 2));
writeFileSync(new URL('data.json', OUT), JSON.stringify(data, null, 2));

/* -------------------------------------------------------------- activity */
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtDate = (d) => new Date(d).toLocaleDateString('pt-BR', { timeZone: 'America/Recife' });

function activity(t) {
  const W = 1200, CELL = 17, GAP = 4, STEP = CELL + GAP, gx = 44, gy = 236;
  const H = gy + 7 * STEP + 64;
  let body = frame(W, H, t, 20);
  body += `<text x="44" y="52" class="mono m fade" font-size="12" letter-spacing=".12em">COMMITS REAIS  /  ÚLTIMOS 12 MESES  /  REPOSITÓRIOS PÚBLICOS + PRIVADOS</text>`;
  body += `<g class="fade" ${delay(0.3)}><circle cx="1150" cy="48" r="4" class="a"/><circle cx="1150" cy="48" r="4" class="a ping"/></g>`;
  body += `<text x="1136" y="52" class="mono m fade" font-size="12" text-anchor="end">ao vivo · atualiza todo dia</text>`;

  const stats = [
    [data.commits12, 'commits em 12 meses'],
    [data.activeDays, 'dias com código'],
    [data.streak, 'dias seguidos (recorde)'],
    [data.commitsAll, 'commits no total'],
  ];
  stats.forEach(([v, l], i) => {
    const x = 44 + i * 284;
    body += odometer({ value: v, x, y: 136, size: 56, t, start: 0.2 + i * 0.12, id: `o${i}` }).markup;
    body += `<text x="${x}" y="170" class="mono m fade" font-size="12" letter-spacing=".04em" ${delay(0.4 + i * 0.12)}>${esc(l)}</text>`;
  });
  body += `<line class="draw" x1="44" y1="198" x2="1156" y2="198" stroke="${t.line}" style="--len:1112;stroke-dasharray:1112;animation-delay:.3s"/>`;

  // month labels
  let lastM = -1;
  cells.forEach((c) => {
    if (c.row === 0 && c.date.getUTCMonth() !== lastM && c.date.getUTCDate() <= 7) {
      lastM = c.date.getUTCMonth();
      if (c.col < 52) body += `<text x="${gx + c.col * STEP}" y="${gy - 12}" class="mono m fade" font-size="11" ${delay(0.5)}>${MONTHS[lastM]}</text>`;
    }
  });
  body += '<g>';
  cells.forEach((c) => {
    const x = gx + c.col * STEP, y = gy + c.row * STEP, lv = level(c.n);
    const d = (0.5 + c.col * 0.016 + c.row * 0.025).toFixed(3);
    const isPeak = peak && c.key === peak.key;
    body += `<rect class="cell" x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="4" fill="${t.levels[lv]}" style="animation-delay:${d}s"><title>${c.n} commits em ${fmtDate(c.date)}</title></rect>`;
    if (isPeak) body += `<rect class="peak" x="${x - 3}" y="${y - 3}" width="${CELL + 6}" height="${CELL + 6}" rx="6" fill="none" stroke="${t.accent}" stroke-width="1.5"/>`;
  });
  body += '</g>';
  // scanning playhead across the year
  body += `<g class="scan"><rect x="${gx - 2}" y="${gy - 4}" width="2" height="${7 * STEP + 4}" rx="1" fill="${t.text}" opacity=".35"/></g>`;

  const ly = gy + 7 * STEP + 30;
  body += `<text x="44" y="${ly}" class="mono m fade" font-size="11.5" ${delay(1.2)}>${data.repos} repositórios · ${data.privateRepos} privados · ${data.pullRequests} pull requests · pico: ${peak ? `${peak.n} commits em ${fmtDate(peak.date ?? peak.day + 'T12:00:00Z')}` : '—'} · atualizado em ${fmtDate(now)}</text>`;
  const lx = 1156 - 5 * 20 - 60;
  body += `<text x="${lx - 8}" y="${ly}" class="mono m fade" font-size="11.5" text-anchor="end" ${delay(1.2)}>menos</text>`;
  t.levels.forEach((c, i) => { body += `<rect class="fade" x="${lx + i * 20}" y="${ly - 12}" width="15" height="15" rx="4" fill="${c}" ${delay(1.2 + i * 0.05)}/>`; });
  body += `<text x="${lx + 5 * 20 + 4}" y="${ly}" class="mono m fade" font-size="11.5" ${delay(1.45)}>mais</text>`;

  const css = `${odometerCss}
    .cell{transform-box:fill-box;transform-origin:center;animation:pop .6s ${EASE} backwards}
    @keyframes pop{from{transform:scale(0);opacity:0}}
    .peak{transform-box:fill-box;transform-origin:center;animation:peak 2.4s ease-in-out 2s infinite}
    @keyframes peak{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(1.18)}}
    .ping{transform-box:fill-box;transform-origin:center;animation:ping 2s ease-out infinite}
    @keyframes ping{from{transform:scale(1);opacity:.8}to{transform:scale(3.2);opacity:0}}
    .scan{animation:scan 7s linear 2s infinite backwards}
    @keyframes scan{from{transform:translateX(0);opacity:0}4%{opacity:1}92%{opacity:1}to{transform:translateX(${53 * STEP}px);opacity:0}}`;
  return svg({ w: W, h: H, t, css, title: `${data.commits12} commits nos últimos 12 meses em repositórios públicos e privados, ${data.activeDays} dias ativos`, body });
}

/* ------------------------------------------------------------- languages */
function languages(t) {
  const W = 1200, H = 214, bx = 44, bw = 1112, by = 84;
  const shades = [t.text, t.soft, t.muted, t.levels[2], t.levels[1], t.line, t.faint];
  let body = frame(W, H, t, 20);
  body += `<text x="44" y="52" class="mono m fade" font-size="12" letter-spacing=".12em">LINGUAGENS  /  SOMA DE TODOS OS MEUS REPOSITÓRIOS, INCLUSIVE OS PRIVADOS</text>`;
  const shown = topLangs.reduce((a, l) => a + l.pct, 0);
  let x = bx;
  topLangs.forEach((l, i) => {
    const w = Math.max(3, (l.pct / shown) * bw - 3);
    body += `<rect class="seg" x="${x.toFixed(1)}" y="${by}" width="${w.toFixed(1)}" height="14" rx="4" fill="${shades[i]}" style="animation-delay:${(0.2 + i * 0.08).toFixed(2)}s"/>`;
    x += w + 3;
  });
  topLangs.forEach((l, i) => {
    const lx = 44 + (i % 4) * 280, ly = 140 + Math.floor(i / 4) * 34;
    body += `<g class="fade" ${delay(0.5 + i * 0.06)}><rect x="${lx}" y="${ly - 11}" width="12" height="12" rx="3" fill="${shades[i]}" stroke="${t.line}"/><text x="${lx + 22}" y="${ly}" class="sans t" font-size="15" font-weight="600">${esc(l.name)}</text><text x="${lx + 236}" y="${ly}" class="mono m" font-size="12" text-anchor="end">${l.pct.toFixed(1)}%</text></g>`;
  });
  const css = `.seg{transform-box:fill-box;transform-origin:left;animation:seg 1.2s ${EASE} backwards}@keyframes seg{from{transform:scaleX(0)}}`;
  return svg({ w: W, h: H, t, css, title: `Linguagens: ${topLangs.map((l) => `${l.name} ${l.pct.toFixed(0)}%`).join(', ')}`, body });
}

for (const [mode, t] of Object.entries(THEMES)) {
  writeFileSync(new URL(`activity-${mode}.svg`, OUT), activity(t));
  writeFileSync(new URL(`languages-${mode}.svg`, OUT), languages(t));
}
console.log('dynamic assets written');
