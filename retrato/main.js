// Halftone portrait where every dot is a tiny spring.
// The cursor bends the dots toward it ("seguir") or pushes them away ("afastar");
// a click sends a shockwave. The loop sleeps when everything is at rest.
(() => {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d', { alpha: false });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BG = '#0a0a0a', DOT = '#fafafa', ACCENT = '#a78bfa';

  // 200x200 brightness grid (0-255) derived from the photo.
  const N = 200;
  const bin = atob(window.PORTRAIT);
  const px = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) px[i] = bin.charCodeAt(i);
  const lum = (u, v) => {
    const x = Math.min(N - 1.001, Math.max(0, u * (N - 1))), y = Math.min(N - 1.001, Math.max(0, v * (N - 1)));
    const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, g = (i, j) => px[j * N + i] / 255;
    return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy;
  };

  let W = 0, H = 0, dpr = 1, dots = [], mode = 'follow';
  let hx = new Float32Array(0), hy, x, y, vx, vy, r, phase;
  const pointer = { x: -1e4, y: -1e4, active: false, tx: -1e4, ty: -1e4 };
  let running = false, t0 = performance.now();

  function build() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const S = Math.min(W, H);
    const sp = Math.max(4.2, S / 105), dy = sp * 0.866, rMax = sp * 0.56;
    const ox = (W - S) / 2, oy = (H - S) / 2;
    dots = [];
    for (let row = 0, py = oy; py <= oy + S; row++, py += dy) {
      for (let pxx = ox + (row % 2 ? sp / 2 : 0); pxx <= ox + S; pxx += sp) {
        const u = (pxx - ox) / S, v = (py - oy) / S;
        const d = Math.hypot((u - 0.5) / 0.5, (v - 0.47) / 0.53);
        const fade = Math.min(1, Math.max(0, (1.04 - d) / 0.26));
        if (fade <= 0) continue;
        const tone = lum(u, v) * fade * (0.55 + 0.45 * fade);
        const rad = rMax * Math.sqrt(tone);
        if (rad < 0.45) continue;
        dots.push([pxx, py, rad, d]);
      }
    }
    const n = dots.length;
    const prev = hx.length === n ? { x, y, vx, vy } : null;
    hx = new Float32Array(n); hy = new Float32Array(n); r = new Float32Array(n); phase = new Float32Array(n);
    x = new Float32Array(n); y = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
    dots.forEach(([a, b, c, d], i) => {
      hx[i] = a; hy[i] = b; r[i] = c; phase[i] = d;
      if (prev) { x[i] = prev.x[i]; y[i] = prev.y[i]; vx[i] = prev.vx[i]; vy[i] = prev.vy[i]; }
      else if (reduce) { x[i] = a; y[i] = b; }
      else {
        // entrance: every dot starts scattered outside its home and springs in
        const ang = Math.random() * Math.PI * 2, dist = S * (0.25 + Math.random() * 0.45);
        x[i] = a + Math.cos(ang) * dist; y[i] = b + Math.sin(ang) * dist;
      }
    });
    document.getElementById('hint').dataset.count = n;
    wake();
  }

  function step(now) {
    const n = hx.length;
    const t = (now - t0) / 1000;
    const S = Math.min(W, H);
    const R = S * 0.24, R2 = R * R;
    // pointer is smoothed so the lens glides instead of snapping
    pointer.x += (pointer.tx - pointer.x) * 0.25;
    pointer.y += (pointer.ty - pointer.y) * 0.25;
    const pxp = pointer.x, pyp = pointer.y, on = pointer.active;
    const k = 0.075, damp = 0.8;
    let energy = 0;

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = DOT;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      let tx = hx[i], ty = hy[i], grow = 1;
      if (on) {
        const dx = pxp - hx[i], dy = pyp - hy[i], d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const f = 1 - Math.sqrt(d2) / R, f2 = f * f;
          if (mode === 'follow') { tx += dx * f2 * 0.55; ty += dy * f2 * 0.55; grow = 1 + f2 * 0.6; }
          else { const inv = 1 / (Math.sqrt(d2) + 0.001); tx -= dx * inv * f2 * R * 0.45; ty -= dy * inv * f2 * R * 0.45; grow = 1 - f2 * 0.35; }
        }
      }
      if (!reduce) {
        vx[i] = (vx[i] + (tx - x[i]) * k) * damp;
        vy[i] = (vy[i] + (ty - y[i]) * k) * damp;
        x[i] += vx[i]; y[i] += vy[i];
        energy += Math.abs(vx[i]) + Math.abs(vy[i]);
      } else { x[i] = tx; y[i] = ty; }
      // slow ripple that leaves the center every few seconds
      const breathe = reduce ? 1 : 0.86 + 0.14 * Math.sin(t * 1.4 - phase[i] * 5);
      const rad = r[i] * grow * breathe;
      ctx.moveTo(x[i] + rad, y[i]);
      ctx.arc(x[i], y[i], rad, 0, Math.PI * 2);
    }
    ctx.fill();

    if (on && !reduce) {
      ctx.strokeStyle = ACCENT; ctx.globalAlpha = 0.9; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.arc(pxp, pyp, 5, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    return energy / Math.max(1, n);
  }

  function loop(now) {
    const e = step(now);
    // keep breathing while visible; stop entirely under reduced motion once settled
    if (reduce && e < 0.01 && !pointer.active) { running = false; return; }
    if (document.hidden) { running = false; return; }
    requestAnimationFrame(loop);
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(loop); } }

  function setPointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = e.clientX - rect.left; pointer.ty = e.clientY - rect.top;
    if (!pointer.active) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
    pointer.active = true; wake();
  }
  canvas.addEventListener('pointermove', setPointer);
  canvas.addEventListener('pointerdown', (e) => {
    setPointer(e);
    if (reduce) return;
    // shockwave: impulse away from the click, stronger near it
    const S = Math.min(W, H), R = S * 0.5;
    for (let i = 0; i < hx.length; i++) {
      const dx = x[i] - pointer.tx, dy = y[i] - pointer.ty, d = Math.hypot(dx, dy) + 0.001;
      if (d < R) { const f = (1 - d / R) ** 2 * S * 0.09; vx[i] += (dx / d) * f; vy[i] += (dy / d) * f; }
    }
  });
  const leave = () => { pointer.active = false; pointer.tx = pointer.ty = -1e4; wake(); };
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointercancel', leave);

  document.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('.modes button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    document.getElementById('live').textContent = mode === 'follow' ? 'Os pontos seguem o cursor' : 'Os pontos se afastam do cursor';
  }));

  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  let rz;
  new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(build, 120); }).observe(canvas);
  build();
})();
