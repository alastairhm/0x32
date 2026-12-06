/* Squid Generator - random squid/octopus in block-print or LEGO style.
   Port of octopus.py and lego_squid.py. Used by the {{< squid-generator >}} shortcode. */
(function () {
/* ================= random numbers ================= */
function RNG(seed) {
  let a = (seed >>> 0) ^ 0x9e3779b9;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return {
    random: r,
    randint: (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)),
    choice: arr => arr[Math.floor(r() * arr.length)],
    shuffle: arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
    sample: (arr, k) => { const c = arr.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c.slice(0, k); }
  };
}

/* ================= creature generator (port of octopus.py) ================= */
const DOWN = [0, 1], UP = [0, -1], LEFT = [-1, 0], RIGHT = [1, 0], DIRS = [UP, DOWN, LEFT, RIGHT];
const cw = d => [-d[1], d[0]], ccw = d => [d[1], -d[0]];
const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
const K = (x, y) => x + ',' + y;

class Creature {
  constructor(rng, kind, symmetric) {
    Object.assign(this, { rng, kind, symmetric, G: 17, n: 8, occ: new Set(), body: [], extra: [], eyes: [], tentacles: [],
      piece: new Map(), crossed: new Set(), crossings: [], owner: new Map(), back: new Set() });
  }
  free(x, y) { return x >= 0 && x < this.G && y >= 0 && y < this.G && !this.occ.has(K(x, y)); }
  build() {
    const r = this.rng, G = this.G, squid = this.kind === 'squid';
    const hw = squid ? 3 : r.choice([3, 3, 3, 5]);
    const hh = squid ? r.randint(3, 4) : r.randint(2, 3);
    const top = squid ? 2 : 1, c0 = Math.floor((G - hw) / 2);
    this.c0 = c0; this.hw = hw;
    for (let y = top; y < top + hh; y++) for (let x = c0; x < c0 + hw; x++) {
      const tl = y === top && !squid && x === c0, tr = y === top && !squid && x === c0 + hw - 1;
      this.body.push({ x, y, tl, tr }); this.occ.add(K(x, y));
    }
    if (squid) {
      const x0 = c0, x1 = c0 + hw, yt = top;
      this.extra.push([[x0, yt], [x1, yt], [(x0 + x1) / 2, yt - 1.6]]);
      const f0 = yt + 0.2, f1 = yt + 2.2;
      this.extra.push([[x0, f0], [x0 - 1.1, f0 - 0.4], [x0, f1]]);
      this.extra.push([[x1, f0], [x1 + 1.1, f0 - 0.4], [x1, f1]]);
      for (let y = top; y < top + 2; y++) { this.occ.add(K(c0 - 1, y)); this.occ.add(K(c0 + hw, y)); }
      for (let x = c0; x < c0 + hw; x++) this.occ.add(K(x, top - 1));
    }
    const e = top + hh, bh = squid ? r.randint(1, 2) : 1;
    for (let y = e; y < e + 2 + bh; y++) for (let x = c0; x < c0 + hw; x++) { this.body.push({ x, y }); this.occ.add(K(x, y)); }
    this.eyes = [[c0, e + 1], [c0 + hw, e + 1]];
    [[c0 - 1, e], [c0 - 1, e + 1], [c0 + hw, e], [c0 + hw, e + 1]].forEach(c => this.occ.add(K(...c)));
    const bottom = e + 2 + bh;
    this.bodyCells = new Set(this.occ); this.rootCells = new Set();
    const ports = [];
    for (let x = c0; x < c0 + hw; x++) ports.push([[x, bottom], DOWN]);
    for (let y = e + 2; y < bottom; y++) { ports.push([[c0 - 1, y], LEFT]); ports.push([[c0 + hw, y], RIGHT]); }
    ports.push([[c0 - 1, bottom], DOWN], [[c0 + hw, bottom], DOWN], [[c0 - 1, bottom], LEFT], [[c0 + hw, bottom], RIGHT],
               [[c0 - 2, e + 1], LEFT], [[c0 + hw + 1, e + 1], RIGHT]);
    this.ports = ports;
    this.grow();
  }
  grow() {
    const r = this.rng, squid = this.kind === 'squid', n = this.n;
    if (this.symmetric) {
      const mid = this.G - 1;
      const left = r.shuffle(this.ports.filter(p => p[0][0] * 2 < mid));
      for (const [c, d] of left) {
        if (this.tentacles.length >= n) break;
        for (let a = 0; a < 40; a++) {
          const t = this.walk(c, d, this.len(), false);
          if (!t) continue;
          const m = { cells: t.cells.map(([x, y]) => [mid - x, y]), dirs: t.dirs.map(([dx, dy]) => [-dx, dy]), club: t.club,
                      xs: new Set([...t.xs].map(k => { const [x, y] = k.split(',').map(Number); return K(mid - x, y); })) };
          const tset = new Set(t.cells.map(c2 => K(...c2)));
          let bad = false;
          m.cells.forEach((cc, i) => {
            const k = K(...cc);
            if (m.xs.has(k)) { if (tset.has(k) || !this.crossable(cc, m.dirs[i])) bad = true; return; }
            if (this.occ.has(k) || tset.has(k) || DIRS.some(nd => { const nk = K(cc[0] + nd[0], cc[1] + nd[1]); return tset.has(nk) && !t.xs.has(nk); })) bad = true;
          });
          if (bad) continue;
          this.commit(t); this.commit(m); break;
        }
      }
      return;
    }
    const ports = r.shuffle(this.ports.slice());
    let longLeft = squid ? 2 : 0;
    for (const [c, d] of ports) {
      if (this.tentacles.length >= n) break;
      const club = longLeft > 0 && eq(d, DOWN);
      for (let a = 0; a < 40; a++) {
        const L = this.len() + (club ? r.randint(3, 5) : 0);
        const t = this.walk(c, d, L, club);
        if (t) { this.commit(t); if (club) longLeft--; break; }
      }
    }
  }
  crossable(c, d) {
    const k = K(...c), pd = this.piece.get(k);
    return !!pd && !this.crossed.has(k) && pd[0] * d[0] + pd[1] * d[1] === 0;
  }
  clear(c, prev, step, d) {
    for (const nd of DIRS) {
      const nx = c[0] + nd[0], ny = c[1] + nd[1], nk = K(nx, ny);
      if ((prev && prev[0] === nx && prev[1] === ny) || !this.occ.has(nk)) continue;
      if (step < 2 && (this.bodyCells.has(nk) || this.rootCells.has(nk))) continue;
      if (d && eq(nd, d) && this.crossable([nx, ny], d)) continue;
      return false;
    }
    return true;
  }
  len() { return this.kind === 'squid' ? this.rng.randint(5, 10) : this.rng.randint(4, 8); }
  commit(t) {
    const idx = this.tentacles.length;
    this.tentacles.push({ cells: t.cells, dirs: t.dirs, club: t.club });
    t.cells.slice(0, 2).forEach(c => this.rootCells.add(K(...c)));
    t.cells.forEach((c, i) => {
      const k = K(...c); this.occ.add(k);
      if (t.xs.has(k)) { this.crossed.add(k); this.crossings.push({ cell: c, dir: t.dirs[i], top: idx, under: this.owner.get(k) }); }
      else { this.owner.set(k, idx); if (i + 1 < t.cells.length && eq(t.dirs[i + 1], t.dirs[i])) this.piece.set(k, t.dirs[i]); }
    });
  }
  assignDepth() {
    const r = this.rng, n = this.tentacles.length;
    const unders = new Set(this.crossings.map(c => c.under));
    let groups, want;
    if (this.symmetric) { groups = []; for (let i = 0; i < n - 1; i += 2) groups.push([i, i + 1]); want = 2; }
    else { groups = [...Array(n).keys()].map(i => [i]); want = r.randint(3, 4); }
    r.shuffle(groups);
    groups.sort((a, b) => (a.some(i => unders.has(i)) ? 0 : 1) - (b.some(i => unders.has(i)) ? 0 : 1));
    groups.slice(0, want).forEach(g => g.forEach(i => this.back.add(i)));
    for (const c of this.crossings)
      if (this.back.has(c.top) && !this.back.has(c.under)) { c.dir = cw(c.dir); [c.top, c.under] = [c.under, c.top]; }
  }
  walk(start, d, length, club) {
    const r = this.rng;
    if (!this.free(...start) || !this.clear(start, null, 0, d)) return null;
    const squid = this.kind === 'squid';
    const cells = [start], dirs = [d], seen = new Set([K(...start)]), xs = new Set();
    let cur = start, curd = d;
    const curl = r.choice([cw, ccw]);
    for (let i = 0; i < length - 1; i++) {
      const nearEnd = i >= length - 3 && !club;
      const opts = [];
      for (const [turn, base] of [[null, 2.2], [cw, 1.5], [ccw, 1.5]]) {
        const nd = turn ? turn(curd) : curd;
        let w = base;
        if (squid) w *= turn ? 0.6 : 2.0;
        if (eq(nd, DOWN)) w *= 2.2; else if (eq(nd, UP)) w *= 0.15;
        if (nearEnd) w = turn === curl ? 4.0 : 0.3;
        if (cells.length === 1 && turn && r.random() < 0.5) w *= 0.4;
        opts.push({ w, nd });
      }
      opts.forEach(o => o.key = -o.w * r.random());
      opts.sort((a, b) => a.key - b.key);
      let moved = false;
      for (const { nd } of opts) {
        const nxt = [cur[0] + nd[0], cur[1] + nd[1]], nk = K(...nxt);
        if (eq(nd, curd) && this.crossable(nxt, nd) && !seen.has(nk)) {
          const n2 = [nxt[0] + nd[0], nxt[1] + nd[1]], k2 = K(...n2);
          if (this.free(...n2) && !seen.has(k2) && this.clear(n2, nxt, cells.length, nd)) {
            cells.push(nxt, n2); dirs.push(nd, nd); seen.add(nk); seen.add(k2); xs.add(nk);
            cur = n2; curd = nd; moved = true; break;
          }
          continue;
        }
        if (this.free(...nxt) && !seen.has(nk) && this.clear(nxt, cur, cells.length, nd)) {
          cells.push(nxt); dirs.push(nd); seen.add(nk); cur = nxt; curd = nd; moved = true; break;
        }
      }
      if (!moved) break;
    }
    return cells.length < 3 ? null : { cells, dirs, club, xs };
  }
}

function makeCreature(seed, kind, symmetric) {
  const rng = RNG(seed);
  if (kind === 'either') kind = rng.choice(['octopus', 'octopus', 'squid']);
  for (let i = 0; i < 3000; i++) {
    const cr = new Creature(rng, kind, symmetric);
    cr.build();
    if (cr.tentacles.length === cr.n) { cr.assignDepth(); return { cr, rng }; }
  }
  return null;
}

/* ================= block print renderer ================= */
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function printMask(cr, S) {
  const size = (cr.G + 2) * S, off = S, g = Math.max(3, S * 0.12), W = S * 0.8;
  const cv = canvas(size, size), x = cv.getContext('2d');
  const R = (x0, y0, x1, y1, on) => { if (x1 > x0 && y1 > y0) { x.fillStyle = on ? '#fff' : '#000'; x.fillRect(x0, y0, x1 - x0, y1 - y0); } };
  const disc = (cx, cy, r, on) => { x.fillStyle = on ? '#fff' : '#000'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  const cxy = c => [off + (c[0] + 0.5) * S, off + (c[1] + 0.5) * S];
  x.fillStyle = '#000'; x.fillRect(0, 0, size, size);
  for (const b of cr.body) {
    const x0 = off + b.x * S + g / 2, y0 = off + b.y * S + g / 2, x1 = off + (b.x + 1) * S - g / 2, y1 = off + (b.y + 1) * S - g / 2;
    if (b.tl || b.tr) {
      const r = Math.min(S * 0.9, x1 - x0);
      x.fillStyle = '#fff'; x.beginPath();
      if (b.tl) { x.moveTo(x0, y0 + r); x.arc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI); } else x.moveTo(x0, y0);
      if (b.tr) { x.lineTo(x1 - r, y0); x.arc(x1 - r, y0 + r, r, 1.5 * Math.PI, 2 * Math.PI); } else x.lineTo(x1, y0);
      x.lineTo(x1, y1); x.lineTo(x0, y1); x.closePath(); x.fill();
    } else R(x0, y0, x1, y1, true);
  }
  x.fillStyle = '#fff';
  for (const poly of cr.extra) { x.beginPath(); poly.forEach(([px, py], i) => x[i ? 'lineTo' : 'moveTo'](off + px * S, off + py * S)); x.closePath(); x.fill(); }
  const ro = S * 0.98, ri = S * 0.5;
  for (const [vx, vy] of cr.eyes) disc(off + vx * S, off + vy * S, ro, true);
  for (const t of cr.tentacles) {
    t.cells.forEach((c, i) => {
      const din = t.dirs[i], dout = i + 1 < t.cells.length ? t.dirs[i + 1] : null, [X, Y] = cxy(c);
      if (!dout || eq(dout, din)) {
        if (din[0] === 0) R(X - W / 2, Y - S / 2, X + W / 2, Y + S / 2, true); else R(X - S / 2, Y - W / 2, X + S / 2, Y + W / 2, true);
      } else {
        const cx = X + S / 2 * (-din[0] + dout[0]), cy = Y + S / 2 * (-din[1] + dout[1]);
        const rO = S / 2 + W / 2, rI = Math.max(0, S / 2 - W / 2);
        let a1 = Math.atan2(-dout[1], -dout[0]), a2 = Math.atan2(din[1], din[0]);
        const sweep = ((a2 - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        if (Math.abs(sweep - Math.PI / 2) > 0.01) [a1, a2] = [a2, a1];
        x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, rO, a1, a2, false); x.arc(cx, cy, rI, a2, a1, true); x.closePath(); x.fill();
      }
    });
    if (t.club) { const [X, Y] = cxy(t.cells[t.cells.length - 1]); disc(X, Y, S * 0.75, true); }
  }
  for (const [vx, vy] of cr.eyes) {
    const X = off + vx * S, Y = off + vy * S;
    disc(X, Y, ri, false);
    R(X - ro - 2, Y - g / 2, X + ro + 2, Y + g / 2, false);
    R(X - g / 2, Y - ro - 2, X + g / 2, Y + ro + 2, false);
  }
  if (cr.kind === 'squid')
    for (let cx = cr.c0 + 1; cx < cr.c0 + cr.hw; cx++) { const X = off + cx * S; R(X - g / 2, 0, X + g / 2, off + (cr.eyes[0][1] - 1) * S, false); }
  const gx = g * 1.3;
  for (const c of cr.crossings) {
    const [X, Y] = cxy(c.cell);
    R(X - S / 2, Y - S / 2, X + S / 2, Y + S / 2, false);
    if (c.dir[0] === 0) { R(X - W / 2, Y - S / 2, X + W / 2, Y + S / 2, true); R(X - S / 2, Y - W / 2, X - W / 2 - gx, Y + W / 2, true); R(X + W / 2 + gx, Y - W / 2, X + S / 2, Y + W / 2, true); }
    else { R(X - S / 2, Y - W / 2, X + S / 2, Y + W / 2, true); R(X - W / 2, Y - S / 2, X + W / 2, Y - W / 2 - gx, true); R(X - W / 2, Y + W / 2 + gx, X + W / 2, Y + S / 2, true); }
  }
  for (const t of cr.tentacles) {
    const chain = [[t.cells[0][0] - t.dirs[0][0], t.cells[0][1] - t.dirs[0][1]], ...t.cells];
    for (let j = 0; j < chain.length - 1; j++) {
      if (j > 0 && cr.rng.random() < 0.25) continue;
      if (t.club && j === chain.length - 2) continue;
      const [ax, ay] = cxy(chain[j]), [bx, by] = cxy(chain[j + 1]), mx = (ax + bx) / 2, my = (ay + by) / 2;
      if (ax === bx) R(mx - S / 2, my - g / 2, mx + S / 2, my + g / 2, false); else R(mx - g / 2, my - S / 2, mx + g / 2, my + S / 2, false);
    }
  }
  return cv;
}

function backRegion(cr, S) {
  const size = (cr.G + 2) * S, off = S, W = S * 0.8, cv = canvas(size, size), x = cv.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, size, size);
  const frontTop = new Map(cr.crossings.filter(c => !cr.back.has(c.top)).map(c => [K(...c.cell), c.dir]));
  for (const i of cr.back) {
    const t = cr.tentacles[i];
    for (const c of t.cells) {
      const X = off + (c[0] + 0.5) * S, Y = off + (c[1] + 0.5) * S;
      x.fillStyle = '#fff'; x.fillRect(X - S / 2, Y - S / 2, S, S);
      const d = frontTop.get(K(...c));
      if (d) { x.fillStyle = '#000'; if (d[0] === 0) x.fillRect(X - W / 2, Y - S / 2, W, S); else x.fillRect(X - S / 2, Y - W / 2, S, W); }
    }
    if (t.club) { const c = t.cells[t.cells.length - 1]; x.fillStyle = '#fff'; x.beginPath(); x.arc(off + (c[0] + 0.5) * S, off + (c[1] + 0.5) * S, S, 0, 7); x.fill(); }
  }
  return cv;
}

/* gaussian blur via three box passes */
function blur(src, w, h, sigma) {
  const n = 3, wI = Math.sqrt(12 * sigma * sigma / n + 1);
  let wl = Math.floor(wI); if (wl % 2 === 0) wl--;
  const m = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4));
  let a = Float32Array.from(src), b = new Float32Array(src.length);
  for (let p = 0; p < n; p++) {
    const r = ((p < m ? wl : wl + 2) - 1) / 2;
    if (r < 1) continue;
    pass(a, b, w, h, r, 1, w); pass(b, a, h, w, r, w, 1);
  }
  return a;
  function pass(s, d, len, lines, r, step, lineStep) {
    const k = 1 / (2 * r + 1);
    for (let l = 0; l < lines; l++) {
      const base = l * lineStep;
      let acc = s[base] * (r + 1);
      for (let i = 1; i <= r; i++) acc += s[base + Math.min(i, len - 1) * step];
      for (let i = 0; i < len; i++) {
        d[base + i * step] = acc * k;
        acc += s[base + Math.min(i + r + 1, len - 1) * step] - s[base + Math.max(i - r, 0) * step];
      }
    }
  }
}
function norm(a) { let lo = Infinity, hi = -Infinity; for (const v of a) { if (v < lo) lo = v; if (v > hi) hi = v; } const s = 1 / (hi - lo + 1e-9); for (let i = 0; i < a.length; i++) a[i] = (a[i] - lo) * s; return a; }

function stamp(mask, w, h, strength, rand) {
  const N = w * h, noise = () => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = rand(); return a; };
  const soft = blur(mask, w, h, 1.4), edge = norm(blur(noise(), w, h, 1.2));
  const blotch = norm(blur(noise(), w, h, Math.max(8, w / 25))), fleck = norm(blur(noise(), w, h, 1.0));
  const dots = norm(blur(noise(), w, h, 0.8)), near = blur(mask, w, h, 6);
  const ink = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    let on = soft[i] + (edge[i] - 0.5) * 0.55 * strength > 0.5;
    on = on && fleck[i] < 0.85 - 0.35 * strength * blotch[i] * blotch[i];
    if (!on && dots[i] > 0.985 && near[i] > 0.05 && rand() < 0.15) on = true;
    ink[i] = on ? 1 : 0;
  }
  return ink;
}

function renderPrint(cr, rng, opts, out) {
  const S = 56, T = S * 14;
  const mask = printMask(cr, S), region = backRegion(cr, S);
  const mw = mask.width, md = mask.getContext('2d').getImageData(0, 0, mw, mw).data;
  let x0 = mw, y0 = mw, x1 = 0, y1 = 0;
  for (let y = 0; y < mw; y++) for (let x = 0; x < mw; x++) if (md[(y * mw + x) * 4] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const side = Math.max(x1 - x0, y1 - y0) + 2 * S, k = side > T ? T / side : 1;
  const ox = (T - side * k) / 2 + (side / 2 - (x0 + x1) / 2) * k, oy = (T - side * k) / 2 + (side / 2 - (y0 + y1) / 2) * k;
  const frame = src => { const c = canvas(T, T), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, T, T); x.drawImage(src, ox, oy, mw * k, mw * k); return x.getImageData(0, 0, T, T).data; };
  const m = frame(mask), rg = frame(region), N = T * T;
  const front = new Float32Array(N), back = new Float32Array(N);
  for (let i = 0; i < N; i++) { const on = m[i * 4] > 127; if (on && rg[i * 4] > 127) back[i] = 1; else if (on) front[i] = 1; }
  let fi, bi;
  if (opts.texture) { fi = stamp(front, T, T, 1.0, rng.random); bi = stamp(back, T, T, 1.6, rng.random); }
  else { fi = front; bi = back; }
  out.width = out.height = T;
  const ctx = out.getContext('2d'), img = ctx.createImageData(T, T), px = img.data;
  const paper = [255, 255, 255], ink = hex(opts.ink), f = opts.fade;
  const bcol = ink.map((c, i) => Math.round(c + (paper[i] - c) * f));
  for (let i = 0; i < N; i++) {
    const c = fi[i] ? ink : (bi[i] && f < 1 ? bcol : paper);
    px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

/* ================= LEGO renderer (port of lego_squid.py) ================= */
const COLOURS = { 'Black': [27, 42, 52], 'White': [244, 244, 244], 'Blue': [0, 85, 191], 'Red': [201, 26, 9], 'Dark Red': [114, 14, 15],
  'Orange': [254, 138, 24], 'Dark Orange': [169, 85, 0], 'Bright Light Orange': [248, 187, 61], 'Yellow': [242, 205, 55],
  'Bright Pink': [228, 173, 200], 'Magenta': [146, 57, 120], 'Lime': [187, 233, 11], 'Green': [35, 120, 65],
  'Medium Lavender': [172, 120, 186], 'Dark Purple': [63, 54, 145], 'Coral': [255, 105, 143], 'Dark Pink': [200, 112, 160] };
const SCHEMES = { coral: ['Coral', 'Dark Pink', 'Bright Pink'], red: ['Red', 'Dark Red', 'Bright Light Orange'], orange: ['Orange', 'Dark Orange', 'Yellow'],
  pink: ['Bright Pink', 'Magenta', 'White'], lime: ['Lime', 'Green', 'Yellow'], purple: ['Medium Lavender', 'Dark Purple', 'Bright Pink'], yellow: ['Yellow', 'Orange', 'White'] };
const PLATES = { '1x1': '3024', '1x2': '3023', '1x3': '3623', '1x4': '3710', '1x6': '3666', '1x8': '3460', '2x2': '3022', '2x3': '3021', '2x4': '3020', '2x6': '3795', '2x8': '3034' };
const SPECIAL = { quarter: ['Plate Round Corner 2 x 2', '7904'], round2: ['Plate Round 2 x 2', '4032'], round4: ['Plate Round 4 x 4 with Hole', '60474'], round1: ['Plate Round 1 x 1', '4073'] };
const BASEPLATE = { 32: '3811', 48: '4186' };

function inside(x, y, poly) {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi) ins = !ins;
  }
  return ins;
}
function specialStuds(sp) {
  if (sp.k === 'quarter') {
    const xs = sp.qx > 0 ? [sp.x, sp.x + 1] : [sp.x - 1, sp.x - 2], ys = sp.qy > 0 ? [sp.y, sp.y + 1] : [sp.y - 1, sp.y - 2], out = [];
    for (const x of xs) for (const y of ys) if (!(x === xs[1] && y === ys[1])) out.push([x, y]);
    return out;
  }
  if (sp.k === 'round2') return [[sp.x, sp.y], [sp.x + 1, sp.y], [sp.x, sp.y + 1], [sp.x + 1, sp.y + 1]];
  if (sp.k === 'round4') { const out = []; for (let dx = -2; dx < 2; dx++) for (let dy = -2; dy < 2; dy++) if (!((dx === -2 || dx === 1) && (dy === -2 || dy === 1))) out.push([sp.x + dx, sp.y + dy]); return out; }
  return [];
}

function legoLayout(cr, rng, scheme) {
  const [bodyC, backC, spotC] = scheme, grid = new Map(), specials = [];
  const put = (x, y, part, colour) => grid.set(K(x, y), { part, colour });
  const order = [...cr.tentacles.keys()].sort((a, b) => (cr.back.has(a) ? 0 : 1) - (cr.back.has(b) ? 0 : 1));
  for (const i of order) {
    const t = cr.tentacles[i], colour = cr.back.has(i) ? backC : bodyC, part = 't' + i;
    t.cells.forEach(([cx, cy], j) => {
      const din = t.dirs[j], dout = j + 1 < t.cells.length ? t.dirs[j + 1] : din;
      let skip = null;
      if (!eq(dout, din)) {
        const ox = din[0] - dout[0], oy = din[1] - dout[1];
        skip = K(2 * cx + (ox > 0 ? 1 : 0), 2 * cy + (oy > 0 ? 1 : 0));
        specials.push({ k: 'quarter', x: 2 * cx + 1 - ox, y: 2 * cy + 1 - oy, qx: ox, qy: oy, colour, part });
      } else if (j === t.cells.length - 1 && !t.club) specials.push({ k: 'round2', x: 2 * cx, y: 2 * cy, colour, part });
      for (const dx of [0, 1]) for (const dy of [0, 1]) if (K(2 * cx + dx, 2 * cy + dy) !== skip) put(2 * cx + dx, 2 * cy + dy, part, colour);
    });
    if (t.club) {
      const [cx, cy] = t.cells[t.cells.length - 1];
      specials.push({ k: 'round4', x: 2 * cx + 1, y: 2 * cy + 1, colour, part });
      for (let dx = -1; dx < 3; dx++) for (let dy = -1; dy < 3; dy++) {
        if ((dx === -1 || dx === 2) && (dy === -1 || dy === 2)) continue;
        const g = grid.get(K(2 * cx + dx, 2 * cy + dy));
        if (!g || g.part === part) put(2 * cx + dx, 2 * cy + dy, part, colour);
      }
    }
  }
  for (const b of cr.body) {
    for (const dx of [0, 1]) for (const dy of [0, 1]) {
      if ((b.tl && !dx && !dy) || (b.tr && dx && !dy)) continue;
      put(2 * b.x + dx, 2 * b.y + dy, 'body', bodyC);
    }
    if (b.tl) specials.push({ k: 'quarter', x: 2 * b.x + 2, y: 2 * b.y + 2, qx: -1, qy: -1, colour: bodyC, part: 'body' });
    if (b.tr) specials.push({ k: 'quarter', x: 2 * b.x, y: 2 * b.y + 2, qx: 1, qy: -1, colour: bodyC, part: 'body' });
  }
  for (const poly of cr.extra) {
    const p = poly.map(([x, y]) => [x * 2, y * 2]), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let sx = Math.floor(Math.min(...xs)) - 1; sx <= Math.ceil(Math.max(...xs)) + 1; sx++)
      for (let sy = Math.floor(Math.min(...ys)) - 1; sy <= Math.ceil(Math.max(...ys)) + 1; sy++)
        if (inside(sx + 0.5, sy + 0.5, p)) put(sx, sy, 'body', bodyC);
  }
  const eyeTop = 2 * cr.eyes[0][1] - 2;
  const head = [...grid.entries()].filter(([k, v]) => v.part === 'body' && +k.split(',')[1] < eyeTop).map(([k]) => k);
  for (const k of rng.sample(head, Math.min(head.length, rng.randint(2, 5)))) { const [x, y] = k.split(',').map(Number); put(x, y, 'spots', spotC); }
  cr.eyes.forEach(([vx, vy], n) => {
    const bx = 2 * vx, by = 2 * vy;
    for (let dx = -2; dx < 2; dx++) for (let dy = -2; dy < 2; dy++) if (!((dx === -2 || dx === 1) && (dy === -2 || dy === 1))) put(bx + dx, by + dy, 'eyering' + n, bodyC);
    specials.push({ k: 'round4', x: bx, y: by, colour: bodyC, part: 'eyering' + n });
    specials.push({ k: 'eye', x: bx, y: by, n });
  });
  const prio = { eye: 0, round4: 1, quarter: 2, round2: 3 }, keep = [], taken = new Set();
  specials.sort((a, b) => prio[a.k] - prio[b.k]);
  for (const sp of specials) {
    if (sp.k === 'eye') { keep.push(sp); continue; }
    const st = specialStuds(sp);
    if (st.every(([x, y]) => { const g = grid.get(K(x, y)); return g && g.part === sp.part && g.colour === sp.colour && !taken.has(K(x, y)); })) {
      keep.push(sp); st.forEach(([x, y]) => taken.add(K(x, y)));
    }
  }
  /* greedy plate packing */
  const shapes = [];
  for (const s of Object.keys(PLATES)) { const [a, b] = s.split('x').map(Number); shapes.push([a, b]); if (a !== b) shapes.push([b, a]); }
  const used = new Set(taken), plates = [];
  const keys = [...grid.keys()].map(k => k.split(',').map(Number)).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  for (const [x, y] of keys) {
    if (used.has(K(x, y))) continue;
    const { part, colour } = grid.get(K(x, y));
    rng.shuffle(shapes); shapes.sort((a, b) => b[0] * b[1] - a[0] * a[1]);
    for (const [w, h] of shapes) {
      const cells = [];
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.push(K(x + i, y + j));
      if (cells.every(c => { const g = grid.get(c); return g && !used.has(c) && g.part === part && g.colour === colour; })) {
        cells.forEach(c => used.add(c)); plates.push({ x, y, w, h, colour }); break;
      }
    }
  }
  return { grid, plates, specials: keep };
}

const shade = (rgb, f) => f >= 1 ? rgb.map(c => Math.round(c + (255 - c) * (f - 1))) : rgb.map(c => Math.round(c * f));
const css = rgb => `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

function stud(x, cx, cy, P, rgb, flat) {
  const r = P * 0.31;
  if (!flat) { x.fillStyle = css(shade(rgb, 0.62)); x.beginPath(); x.arc(cx + P * 0.05, cy + P * 0.07, r, 0, 7); x.fill(); }
  x.fillStyle = css(shade(rgb, flat ? 1 : 1.08)); x.strokeStyle = css(shade(rgb, 0.8)); x.lineWidth = 1;
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke();
  x.strokeStyle = css(shade(rgb, 1.45)); x.lineWidth = Math.max(1, P * 0.06);
  x.beginPath(); x.arc(cx - r * 0.2, cy - r * 0.2, r * 0.55, 190 * Math.PI / 180, 260 * Math.PI / 180); x.stroke();
}

function renderLego(cr, rng, opts, out) {
  const scheme = SCHEMES[opts.scheme], L = legoLayout(cr, rng, scheme);
  const xs = [], ys = [];
  for (const k of L.grid.keys()) { const [x, y] = k.split(',').map(Number); xs.push(x); ys.push(y); }
  const w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1;
  const side = [32, 48].find(n => n >= Math.max(w, h) + 2) || Math.max(w, h) + 2;
  const x0 = Math.min(...xs) - Math.floor((side - w) / 2), y0 = Math.min(...ys) - Math.floor((side - h) / 2);
  const P = Math.round(1152 / side);
  out.width = out.height = side * P;
  const x = out.getContext('2d'), X = v => (v - x0) * P, Y = v => (v - y0) * P;
  if (opts.plate) {
    const bp = COLOURS.Blue; x.fillStyle = css(bp); x.fillRect(0, 0, side * P, side * P);
    for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) stud(x, (i + 0.5) * P, (j + 0.5) * P, P, bp, true);
  } else { x.fillStyle = '#ffffff'; x.fillRect(0, 0, side * P, side * P); }
  for (const p of L.plates) {
    const rgb = COLOURS[p.colour], X0 = X(p.x), Y0 = Y(p.y), X1 = X0 + p.w * P - 1, Y1 = Y0 + p.h * P - 1, b = Math.max(1, Math.round(P * 0.07));
    x.fillStyle = css(shade(rgb, 0.45)); x.fillRect(X0, Y0, X1 - X0 + 1, Y1 - Y0 + 1);
    x.fillStyle = css(rgb); x.fillRect(X0 + 1, Y0 + 1, X1 - X0 - 1, Y1 - Y0 - 1);
    x.fillStyle = css(shade(rgb, 1.25)); x.fillRect(X0 + 1, Y0 + 1, X1 - X0 - 1, b);
    x.fillStyle = css(shade(rgb, 1.15)); x.fillRect(X0 + 1, Y0 + 1, b, Y1 - Y0 - 1);
    x.fillStyle = css(shade(rgb, 0.75)); x.fillRect(X0 + 1, Y1 - b, X1 - X0 - 1, b);
    x.fillStyle = css(shade(rgb, 0.82)); x.fillRect(X1 - b, Y0 + 1, b, Y1 - Y0 - 1);
    for (let i = 0; i < p.w; i++) for (let j = 0; j < p.h; j++) stud(x, X0 + (i + 0.5) * P, Y0 + (j + 0.5) * P, P, rgb);
  }
  const disc = (cx, cy, r, rgb) => { x.fillStyle = css(shade(rgb, 0.45)); x.beginPath(); x.arc(cx, cy, r + 1, 0, 7); x.fill(); x.fillStyle = css(rgb); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  const prio = { quarter: 0, round2: 0, round4: 1, eye: 2 };
  for (const sp of [...L.specials].sort((a, b) => prio[a.k] - prio[b.k])) {
    if (sp.k === 'eye') {
      const white = COLOURS.White, black = COLOURS.Black, pupil = sp.n === 0 ? [sp.x, sp.y] : [sp.x - 1, sp.y];
      disc(X(sp.x), Y(sp.y), P - 1.5, white);
      for (const s of [[sp.x - 1, sp.y - 1], [sp.x, sp.y - 1], [sp.x - 1, sp.y], [sp.x, sp.y]]) if (!eq(s, pupil)) stud(x, X(s[0] + 0.5), Y(s[1] + 0.5), P, white);
      disc(X(pupil[0] + 0.5), Y(pupil[1] + 0.5), P * 0.47, black); stud(x, X(pupil[0] + 0.5), Y(pupil[1] + 0.5), P, black);
      continue;
    }
    const rgb = COLOURS[sp.colour];
    let studs = specialStuds(sp);
    if (sp.k === 'quarter') {
      const start = { '1,1': 0, '-1,1': 90, '-1,-1': 180, '1,-1': 270 }[sp.qx + ',' + sp.qy] * Math.PI / 180;
      const cx = X(sp.x), cy = Y(sp.y), r = 2 * P - 1;
      x.fillStyle = css(shade(rgb, 0.45)); x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r + 1, start, start + Math.PI / 2); x.closePath(); x.fill();
      x.fillStyle = css(rgb); x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, start, start + Math.PI / 2); x.closePath(); x.fill();
      x.strokeStyle = css(shade(rgb, 0.8)); x.lineWidth = Math.max(1, P * 0.07); x.beginPath(); x.arc(cx, cy, r - P * 0.08, start, start + Math.PI / 2); x.stroke();
    } else if (sp.k === 'round2') disc(X(sp.x + 1), Y(sp.y + 1), P - 1.5, rgb);
    else if (sp.k === 'round4') {
      disc(X(sp.x), Y(sp.y), 2 * P - 1.5, rgb);
      x.fillStyle = css(shade(rgb, 0.5)); x.beginPath(); x.arc(X(sp.x), Y(sp.y), P * 0.25, 0, 7); x.fill();
      studs = studs.filter(([a, b]) => a === sp.x - 2 || a === sp.x + 1 || b === sp.y - 2 || b === sp.y + 1);
    }
    for (const [a, b] of studs) stud(x, X(a + 0.5), Y(b + 0.5), P, rgb);
  }
  /* parts list */
  const count = new Map(), add = (colour, name, id) => { const k = colour + '|' + name + '|' + id; count.set(k, (count.get(k) || 0) + 1); };
  for (const p of L.plates) { const a = Math.min(p.w, p.h), b = Math.max(p.w, p.h); add(p.colour, `Plate ${a} x ${b}`, PLATES[a + 'x' + b]); }
  for (const sp of L.specials) {
    if (sp.k === 'eye') { add('White', ...SPECIAL.round2); add('Black', ...SPECIAL.round1); }
    else add(sp.colour, ...SPECIAL[sp.k]);
  }
  const parts = [...count.entries()].map(([k, n]) => { const [colour, name, id] = k.split('|'); return { n, name, id, colour }; })
    .sort((a, b) => a.colour.localeCompare(b.colour) || a.name.localeCompare(b.name));
  if (opts.plate) parts.push({ n: 1, name: `Baseplate ${side} x ${side}`, id: BASEPLATE[side] || '', colour: 'Blue' });
  return { parts, side, scheme };
}

/* ================= page ================= */
const $ = id => document.getElementById('sqg-' + id);
if (!$('cv')) return;
const cv = $('cv');
const INKS = { '#1b1b1b': 'Black', '#1d2f6f': 'Navy', '#c3272b': 'Red', '#1f5e3b': 'Green', '#0055bf': 'Blue' };
const state = { style: 'print', kind: 'squid', seed: 12, sym: false, ink: '#1b1b1b', fade: 0.55, tex: true, scheme: 'coral', plate: true };
let lastParts = [];
const framed = false;

/* settings from the page address (used on the blog; the Claude viewer passes none) */
try {
  const q = new URLSearchParams(location.search);
  if (q.has('seed')) state.seed = Math.max(0, Math.min(999999, parseInt(q.get('seed'), 10) || 0));
  if (['print', 'lego'].includes(q.get('style'))) state.style = q.get('style');
  if (['squid', 'octopus', 'either'].includes(q.get('kind'))) state.kind = q.get('kind');
  if (q.has('sym')) state.sym = q.get('sym') === '1';
  if (q.has('ink') && INKS['#' + q.get('ink')]) state.ink = '#' + q.get('ink');
  if (q.has('fade')) state.fade = Math.max(0, Math.min(0.9, parseFloat(q.get('fade')) || 0));
  if (q.has('tex')) state.tex = q.get('tex') !== '0';
  if (SCHEMES[q.get('colour')]) state.scheme = q.get('colour');
  if (q.has('plate')) state.plate = q.get('plate') !== '0';
} catch (e) {}

$('inks').innerHTML = Object.entries(INKS).map(([h, n]) => `<button type="button" class="sw" id="sqg-ink-${h.slice(1)}" data-ink="${h}" style="background:${h}" aria-label="${n} ink"></button>`).join('');
$('schemes').innerHTML = Object.entries(SCHEMES).map(([k, s]) => `<button type="button" class="sw lego" id="sqg-sc-${k}" data-scheme="${k}" style="background:${css(COLOURS[s[0]])}" aria-label="${s[0]}"></button>`).join('');

function syncControls() {
  $('st-' + state.style).checked = true; $('k-' + state.kind).checked = true;
  $('seed').value = state.seed; $('sym').checked = state.sym; $('fade').value = state.fade; $('tex').checked = state.tex; $('plate').checked = state.plate;
  $('fadeOut').textContent = Math.round(state.fade * 100) + '%';
  document.querySelectorAll('[data-ink]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ink === state.ink));
  document.querySelectorAll('[data-scheme]').forEach(b => b.setAttribute('aria-pressed', b.dataset.scheme === state.scheme));
  const lego = state.style === 'lego';
  $('printOpts').hidden = lego; $('legoOpts').hidden = !lego; $('dlCsv').hidden = !lego; $('partsSec').hidden = !lego;
}

function query() {
  const q = new URLSearchParams({ seed: state.seed, style: state.style, kind: state.kind });
  if (state.sym) q.set('sym', '1');
  if (state.style === 'print') { q.set('ink', state.ink.slice(1)); q.set('fade', state.fade); if (!state.tex) q.set('tex', '0'); }
  else { q.set('colour', state.scheme); if (!state.plate) q.set('plate', '0'); }
  return q.toString();
}

let pending = 0;
function draw() {
  syncControls();
  $('busy').classList.add('on');
  const ticket = ++pending;
  requestAnimationFrame(() => setTimeout(() => {
    if (ticket !== pending) return;
    const made = makeCreature(state.seed, state.kind, state.sym);
    $('busy').classList.remove('on');
    if (!made) { note("Couldn't fit eight tentacles for this seed. Try another."); return; }
    const { cr, rng } = made, name = cr.kind === 'squid' ? 'Squid' : 'Octopus';
    if (state.style === 'print') {
      renderPrint(cr, rng, { ink: state.ink, fade: state.fade, texture: state.tex }, cv);
      $('capR').textContent = `${INKS[state.ink]} ink · ${cr.back.size} tentacles behind`;
      lastParts = [];
    } else {
      const r = renderLego(cr, rng, { scheme: state.scheme, plate: state.plate }, cv);
      lastParts = r.parts;
      const total = r.parts.filter(p => !p.name.startsWith('Baseplate')).reduce((s, p) => s + p.n, 0);
      $('capR').textContent = `${r.scheme[0]} · ${total} pieces${state.plate ? ` · ${r.side}×${r.side} baseplate` : ''}`;
      $('partsSub').textContent = `${total} pieces for this ${name.toLowerCase()} (seed ${state.seed})${state.plate ? `, plus a ${r.side}×${r.side} baseplate` : ''}.`;
      $('partsBody').innerHTML = r.parts.map(p => `<tr><td class="n">${p.n}</td><td>${p.name}</td><td class="id">${p.id}</td><td><span class="chip" style="background:${css(COLOURS[p.colour] || [200, 200, 200])}"></span>${p.colour}</td></tr>`).join('');
    }
    const cap = $('capL'); cap.textContent = ''; const b = document.createElement('b'); b.textContent = name; cap.append(b, ` · seed ${state.seed}`);
    if (!framed) try { history.replaceState(null, '', '?' + query()); } catch (e) {}
    note('');
  }, 0));
}

function note(t) { $('note').textContent = t; }

function saveFile(filename, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const fileBase = () => `${state.style === 'lego' ? 'lego-' : ''}${state.kind}-${state.seed}`;
const csvText = () => ['quantity,part,part number,colour', ...lastParts.map(p => `${p.n},${p.name},${p.id},${p.colour}`)].join('\n') + '\n';

$('ctl').addEventListener('submit', e => e.preventDefault());
$('ctl').addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'style') state.style = t.value;
  else if (t.name === 'kind') state.kind = t.value;
  else if (t.id === 'sym') state.sym = t.checked;
  else if (t.id === 'tex') state.tex = t.checked;
  else if (t.id === 'plate') state.plate = t.checked;
  else if (t.id === 'seed') state.seed = Math.max(0, Math.min(999999, parseInt(t.value, 10) || 0));
  else if (t.id === 'fade') state.fade = +t.value;
  else return;
  draw();
});
$('fade').addEventListener('input', e => { $('fadeOut').textContent = Math.round(e.target.value * 100) + '%'; });
$('seed').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
$('inks').addEventListener('click', e => { const b = e.target.closest('[data-ink]'); if (b) { state.ink = b.dataset.ink; draw(); } });
$('schemes').addEventListener('click', e => { const b = e.target.closest('[data-scheme]'); if (b) { state.scheme = b.dataset.scheme; draw(); } });
$('roll').addEventListener('click', () => { state.seed = Math.floor(Math.random() * 1000000); draw(); });
document.addEventListener('keydown', e => { if (e.key === 'n' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey) { state.seed = Math.floor(Math.random() * 1000000); draw(); } });
$('dlPng').addEventListener('click', () => cv.toBlob(b => b && saveFile(fileBase() + '.png', b), 'image/png'));
$('dlCsv').addEventListener('click', () => saveFile(fileBase() + '-parts.csv', new Blob([csvText()], { type: 'text/csv' })));
$('cpParts').addEventListener('click', async () => {
  const txt = lastParts.map(p => `${p.n} x ${p.name} (${p.id}) ${p.colour}`).join('\n');
  try { await navigator.clipboard.writeText(txt); $('cpParts').textContent = 'Copied'; setTimeout(() => $('cpParts').textContent = 'Copy list', 1500); }
  catch (e) { $('cpParts').textContent = 'Copy failed'; }
});
if (!framed) {
  $('cpLink').hidden = false;
  $('cpLink').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.origin + location.pathname + '?' + query()); note('Link copied.'); } catch (e) { note('Could not copy the link.'); }
  });
}
draw();
})();
