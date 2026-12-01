// Mum2Mum teaser: a hand-sewn felt world, shot like stop-motion. Every frame is a pure function of t.
(function () {
  'use strict';
  const W = 1080, H = 1920, DUR = 21.6, TAU = Math.PI * 2;
  const g = document.getElementById('c').getContext('2d');
  const C = { cream: '#FBF8F4', green: '#5A7A57', deep: '#3F5B3D', sage: '#A9BEA3', blush: '#EBB3A6', butter: '#F6E3A1', ink: '#2E2A27', kraft: '#CFA97C', wood: '#B98D63' };
  window.VH_SCENES = [
    { name: 'Too many clothes', t0: 0, t1: 3.6 }, { name: 'The tag', t0: 3.6, t1: 6 }, { name: 'Wardrobe', t0: 6, t1: 9.6 },
    { name: 'On the fire', t0: 9.6, t1: 14.4 }, { name: 'Mum to mum', t0: 14.4, t1: 16.8 }, { name: 'Stay tuned', t0: 16.8, t1: DUR }];

  // ---- maths
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const p = (t, a, b) => clamp((t - a) / (b - a));
  const io = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const outC = x => 1 - Math.pow(1 - clamp(x), 3);
  const inC = x => Math.pow(clamp(x), 3);
  const spr = x => x <= 0 ? 0 : 1 - Math.exp(-6.5 * x) * Math.cos(13 * x);
  const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const rnd = seed => () => hash(seed++);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  // ---- felt
  const fibre = (() => { // tileable wool fibres
    const S = 512, c = mk(S, S), x = c.getContext('2d'), r = rnd(5);
    for (let i = 0; i < 9000; i++) {
      const a = r() * TAU, l = 5 + r() * 14, px = r() * S, py = r() * S, b = r() * 1.6 - .8;
      x.strokeStyle = r() < .5 ? `rgba(0,0,0,${.03 + r() * .06})` : `rgba(255,255,255,${.04 + r() * .08})`; x.lineWidth = .6 + r() * .9;
      for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) {
        if (px + ox < -30 || px + ox > S + 30 || py + oy < -30 || py + oy > S + 30) continue;
        x.beginPath(); x.moveTo(px + ox, py + oy);
        x.quadraticCurveTo(px + ox + Math.cos(a + b) * l, py + oy + Math.sin(a + b) * l, px + ox + Math.cos(a) * l * 1.6, py + oy + Math.sin(a) * l * 1.6); x.stroke();
      }
    }
    return c;
  })();
  const grain = (() => { const c = mk(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256), r = rnd(91);
    for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; })();

  function finish(mask, color, bevel = 5) { // coloured, fibrous, softly bevelled copy of an alpha mask
    const w = mask.width, h = mask.height, c = mk(w, h), x = c.getContext('2d');
    x.drawImage(mask, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = x.createPattern(fibre, 'repeat'); x.fillRect(0, 0, w, h);
    const inv = mk(w, h), y = inv.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'destination-out'; y.drawImage(mask, 0, 0);
    const edge = (col, dx, dy, a) => { const e = mk(w, h), z = e.getContext('2d'); z.drawImage(inv, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = col; z.fillRect(0, 0, w, h);
      x.globalAlpha = a; x.filter = `blur(${bevel}px)`; x.drawImage(e, dx, dy); x.filter = 'none'; x.globalAlpha = 1; };
    edge('#2a1c10', -bevel * .6, -bevel * .8, .42); edge('#fff', bevel * .5, bevel * .7, .4);
    return c;
  }
  function shadowOf(c) { const pad = 40, s = mk(c.width + pad * 2, c.height + pad * 2), x = s.getContext('2d');
    x.filter = 'blur(13px)'; x.drawImage(c, pad, pad); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1d140c'; x.fillRect(0, 0, s.width, s.height); return { c: s, pad }; }
  const svgP = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  function points(d, step) { svgP.setAttribute('d', d); const L = svgP.getTotalLength(), o = [];
    for (let l = 0; l < L; l += step) { const a = svgP.getPointAtLength(l), b = svgP.getPointAtLength(Math.min(L, l + .5)); const n = Math.hypot(b.x - a.x, b.y - a.y) || 1; o.push([a.x, a.y, (b.x - a.x) / n, (b.y - a.y) / n]); } return o; }
  // layers: {d path, c colour, k scale, x, y, st stitch colour, in stitch inset, b bevel, over: may leave the first layer's shape}
  function felt(w, h, layers) {
    const M = 14, out = mk(w + M * 2, h + M * 2), x = out.getContext('2d'); let seed = 1;
    for (const L of layers) {
      const k = L.k || 1, ox = M + (L.x || 0), oy = M + (L.y || 0), path = new Path2D(); path.addPath(new Path2D(L.d), new DOMMatrix([k, 0, 0, k, ox, oy]));
      const mask = mk(out.width, out.height), m = mask.getContext('2d'); m.fill(path);
      const r = rnd(seed += 333); m.lineWidth = 1;
      for (const [a, b] of points(L.d, 2.2 / k)) { const q = r() * TAU, l = 1 + r() * 4, X = a * k + ox, Y = b * k + oy; m.globalAlpha = .55; m.beginPath(); m.moveTo(X, Y); m.lineTo(X + Math.cos(q) * l, Y + Math.sin(q) * l); m.stroke(); }
      const f = finish(mask, L.c, L.b || 5);
      if (L === layers[0]) x.drawImage(f, 0, 0);
      else { x.save(); x.globalCompositeOperation = 'source-atop'; x.shadowColor = 'rgba(40,26,14,.4)'; x.shadowBlur = 7; x.shadowOffsetY = 3; x.drawImage(f, 0, 0); x.restore(); if (L.over) x.drawImage(f, 0, 0); }
      if (L.st) { // hand stitches just inside the edge
        const off = L.in || 13, dash = 13; x.lineCap = 'round';
        for (const [a, b, tx, ty] of points(L.d, 23 / k)) {
          let nx = -ty, ny = tx; const X = a * k + ox, Y = b * k + oy;
          if (!m.isPointInPath(path, X + nx * off, Y + ny * off)) { nx = -nx; ny = -ny; if (!m.isPointInPath(path, X + nx * off, Y + ny * off)) continue; }
          const j = (r() - .5) * .35, cx = X + nx * (off + (r() - .5) * 3), cy = Y + ny * (off + (r() - .5) * 3), ca = Math.cos(j), sa = Math.sin(j), vx = (tx * ca - ty * sa) * dash / 2, vy = (tx * sa + ty * ca) * dash / 2;
          x.strokeStyle = 'rgba(30,18,8,.3)'; x.lineWidth = 4.2; x.beginPath(); x.moveTo(cx - vx + 1, cy - vy + 2.5); x.lineTo(cx + vx + 1, cy + vy + 2.5); x.stroke();
          x.strokeStyle = L.st; x.lineWidth = 3.4; x.beginPath(); x.moveTo(cx - vx, cy - vy); x.lineTo(cx + vx, cy + vy); x.stroke();
        }
      }
    }
    return { c: out, sh: shadowOf(out), w: out.width, h: out.height };
  }
  function put(s, x, y, o = {}) { // draw a sprite anchored on x,y (centre by default); up = height above the sheet
    const a = o.a === undefined ? 1 : o.a; if (a <= 0 || o.s === 0) return;
    const k = o.s === undefined ? 1 : o.s, up = o.up === undefined ? 10 : o.up, ax = o.ax === undefined ? .5 : o.ax, ay = o.ay === undefined ? .5 : o.ay;
    const go = () => { g.rotate(o.r || 0); g.scale(k * (o.sx === undefined ? 1 : o.sx), k * (o.sy === undefined ? 1 : o.sy)); };
    if (up > 0) { g.save(); g.globalAlpha = a * .36; g.translate(x + up * .5, y + up); go(); g.drawImage(s.sh.c, -s.w * ax - s.sh.pad, -s.h * ay - s.sh.pad); g.restore(); }
    g.save(); g.globalAlpha = a; g.translate(x, y); go(); g.drawImage(s.c, -s.w * ax, -s.h * ay); g.restore();
  }

  // ---- things to look at
  const HEART = 'M24 42C24 42 6 30 6 17C6 10.5 11 6 17 6C20.5 6 23 8 24 10.5C25 8 27.5 6 31 6C37 6 42 10.5 42 17C42 30 24 42 24 42Z';
  const heart = (c, k, st) => felt(48 * k, 48 * k, [{ d: HEART, c, k, st, in: 14 }]);
  const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  const FLAME = ['M65 6Q120 80 120 128Q120 184 65 184Q10 184 10 128Q10 90 40 70Q46 44 65 6Z', 'M65 80Q96 122 96 146Q96 176 65 176Q34 176 34 146Q34 124 65 80Z'];
  let S = {};
  function build() {
    const onesie = (c, st, patch) => felt(400, 460, [
      { d: 'M130 30Q200 85 270 30L335 60L392 165L322 205L300 168V330Q300 405 250 442L216 442Q200 400 184 442L150 442Q100 405 100 330V168L78 205L8 165L65 60Z', c, st },
      { d: 'M122 24Q200 100 278 24L292 40Q200 128 108 40Z', c: patch, b: 3 }, { d: HEART, c: patch, k: 2.5, x: 140, y: 190, b: 3 },
      { d: circ(160, 420, 8), c: patch, b: 2 }, { d: circ(240, 420, 8), c: patch, b: 2 }]);
    const dress = (c, st, band) => felt(400, 440, [
      { d: 'M140 24Q200 78 260 24L306 56L286 172L378 400Q200 448 22 400L114 172L94 56Z', c, st },
      { d: 'M108 160Q200 186 292 160L298 200Q200 226 102 200Z', c: band, b: 3 },
      ...[[130, 290], [200, 270], [270, 290], [95, 355], [165, 345], [235, 345], [305, 355]].map(q => ({ d: circ(q[0], q[1], 11), c: band, b: 2 }))]);
    const sock = (c, st, cuff) => felt(400, 400, [
      { d: 'M110 24H250V214Q362 236 372 308Q376 372 300 372H172Q104 372 112 296Z', c, st }, { d: 'M100 16H260V92H100Z', c: cuff, b: 4 }, { d: 'M300 220Q376 236 376 310Q376 376 300 376Q262 300 300 220Z', c: cuff, b: 4 }]);
    const hat = (c, st, brim) => felt(400, 370, [
      { d: 'M52 345V290Q60 78 200 78Q340 78 348 290V345Z', c }, { d: circ(200, 62, 46), c: brim, over: 1 }, { d: rr(26, 262, 348, 88, 30), c: brim, st, over: 1 }]);
    const pants = (c, st, patch) => felt(400, 430, [
      { d: 'M88 30H312L346 404L222 414L200 200L178 414L54 404Z', c, st }, { d: 'M84 22H316L320 84H80Z', c: patch, b: 4 }, { d: HEART, c: patch, k: 1.7, x: 78, y: 270, b: 3 }]);
    S = {
      on1: onesie(C.sage, C.cream, C.cream), on2: onesie(C.cream, C.green, C.blush), on3: onesie(C.butter, C.green, C.green),
      dr1: dress(C.blush, C.cream, C.cream), dr2: dress(C.green, C.butter, C.butter),
      so1: sock(C.butter, C.green, C.blush), so2: sock(C.blush, C.cream, C.green), ha1: hat(C.green, C.cream, C.cream), ha2: hat(C.butter, C.green, C.blush),
      pa1: pants(C.deep, C.butter, C.sage), pa2: pants(C.blush, C.cream, C.green),
      hP: heart(C.blush, 8, '#fff6f0'), hC: heart(C.cream, 8, C.blush), hp: heart(C.blush, 2.4), hb: heart(C.butter, 2.4), hc: heart(C.cream, 2.4),
      hP2: heart(C.blush, 8), hC2: heart(C.cream, 8), hG: heart(C.green, 8),
      dot: felt(120, 120, [{ d: circ(60, 60, 54), c: C.butter }]),
      tagS: felt(96, 140, [{ d: 'M24 6H72L92 34V132H4V34Z', c: C.kraft, b: 4 }, { d: circ(48, 32, 9), c: C.ink, b: 1 }, { d: HEART, c: C.green, k: 1.1, x: 22, y: 66, b: 2 }]),
      tag: felt(760, 1040, [{ d: 'M190 20H570L740 210V1020H20V210Z', c: C.kraft, st: '#8a6238', in: 34, b: 9 }, { d: circ(380, 150, 46), c: C.cream, b: 4 }, { d: circ(380, 150, 26), c: '#6b4c2c', b: 3 }]),
      ward: felt(700, 900, [{ d: rr(10, 10, 680, 860, 34), c: C.wood, st: C.cream, in: 20, b: 9 }, { d: rr(52, 60, 596, 760, 20), c: '#4b3722', b: 12 }]),
      door: felt(300, 764, [{ d: rr(2, 2, 296, 760, 14), c: C.kraft, st: '#8a6238', in: 24, b: 8 }, { d: rr(64, 90, 172, 250, 20), c: C.wood, b: 5 }, { d: rr(64, 400, 172, 270, 20), c: C.wood, b: 5 }, { d: circ(262, 390, 17), c: C.butter, b: 4 }]),
      potB: felt(700, 120, [{ d: 'M20 60Q20 12 350 12Q680 12 680 60Q680 108 350 108Q20 108 20 60Z', c: '#2c3f2a', b: 8 }]),
      hand: felt(120, 150, [{ d: 'M20 30Q104 20 104 75Q104 130 20 120V92Q70 98 70 75Q70 52 20 58Z', c: C.blush, b: 6 }]),
      pot: felt(720, 440, [{ d: 'M20 34H700L672 340Q660 424 570 424H150Q60 424 48 340Z', c: C.cream, st: C.blush, in: 40, b: 12 }, { d: rr(6, 10, 708, 62, 28), c: C.blush, over: 1, b: 7 }, { d: HEART, c: C.blush, k: 4.4, x: 254, y: 138, st: '#fff6f0', in: 11 }]),
      lid: felt(700, 220, [{ d: 'M14 206Q20 66 350 66Q680 66 686 206Z', c: C.cream, st: C.blush, in: 24, b: 9 }, { d: circ(350, 48, 40), c: C.blush, over: 1, b: 7 }]),
      fl1: felt(130, 190, [{ d: FLAME[0], c: C.butter, b: 6 }, { d: FLAME[1], c: C.blush, b: 4 }]),
      fl2: felt(130, 190, [{ d: FLAME[0], c: C.blush, b: 6 }, { d: FLAME[1], c: C.butter, b: 4 }]),
    };
  }
  const ground = {};
  function groundOf(key, a, b, dark = .3) { // felt sheet, two tones blended into a ramp
    const c = mk(W + 200, H + 200), x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, a); gr.addColorStop(1, b);
    x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = x.createPattern(fibre, 'repeat'); x.fillRect(0, 0, c.width, c.height);
    x.save(); x.scale(1.7, 1.7); x.globalAlpha = .6; x.fillStyle = x.createPattern(fibre, 'repeat'); x.fillRect(0, 0, c.width, c.height); x.restore();
    x.globalAlpha = .45; x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; // keep the ramp true to the brand colour
    const v = x.createRadialGradient(c.width * .42, c.height * .4, 300, c.width / 2, c.height / 2, 1300); v.addColorStop(0, 'rgba(255,250,235,.12)'); v.addColorStop(1, `rgba(60,36,14,${dark})`); x.fillStyle = v; x.fillRect(0, 0, c.width, c.height);
    ground[key] = c;
  }
  const bg = key => g.drawImage(ground[key], -100, -100);

  // ---- felt words
  const words = new Map();
  function word(txt, size, color, font = 'Lalezar', wt = 400) {
    const key = txt + size + color + font; if (words.has(key)) return words.get(key);
    const ar = font === 'Lalezar', f = `${wt} ${size}px ${font}`, q = mk(4, 4).getContext('2d'); q.font = f; q.direction = ar ? 'rtl' : 'ltr';
    const adv = q.measureText(txt).width, mask = mk(adv + size * .7, size * 1.9), m = mask.getContext('2d');
    m.font = f; m.direction = q.direction; m.textAlign = 'center'; m.textBaseline = 'alphabetic'; if (!ar) m.letterSpacing = `${-size * .02}px`; m.fillText(txt, mask.width / 2, size * 1.2);
    const c = finish(mask, color, Math.max(2, size * .016)), s = { c, sh: shadowOf(c), w: c.width, h: c.height, adv };
    words.set(key, s); return s;
  }
  const BASE = 1.2 / 1.9; // anchor on the baseline
  const jig = (id, t) => (hash(id * 3.1 + Math.floor(t * 7.5) * 7.7) - .5) * .022; // stop-motion boil
  function say(line, cx, y, size, color, t, t0, o = {}) { // right-to-left line, words pop one by one; y = baseline
    const set = z => { const ws = line.split(' ').map(w => word(w, z, color)), gap = z * .2; return { ws, gap, tot: ws.reduce((a, w) => a + w.adv, 0) + gap * (ws.length - 1) }; };
    let L = set(size); if (L.tot > 900) L = set(Math.floor(size * 900 / L.tot)); // keep every line inside the side margins
    const { ws, gap, tot } = L;
    let x = cx + tot / 2; const out = o.out === undefined ? 0 : inC(p(t, o.out, o.out + .24));
    ws.forEach((w, i) => { const d = t - t0 - i * (o.gap || .15); x -= w.adv / 2;
      if (d > 0 && out < 1) put(w, x, y - out * 160, { s: Math.max(.02, spr(d)), r: (1 - Math.min(1, d * 4)) * (i % 2 ? .25 : -.25) + jig(i + size, t) * .7, ay: BASE, up: 9 + 26 * Math.max(0, 1 - d * 4), a: 1 - out });
      x -= w.adv / 2 + gap; });
  }

  // ---- heart mum
  function mum(s, x, y, t, o = {}) { // x,y = feet
    const k = o.s || .75, sq = o.sq || 0, u = k * 3.84;
    g.save(); g.translate(x, y); g.rotate((o.r || 0) + jig(s === S.hP ? 1 : 2, t)); g.scale(1 + sq, 1 - sq);
    put(s, 0, -s.h * k * .42, { s: k, up: o.up === undefined ? 12 : o.up });
    g.translate((o.lx || 0) * 3 * u, -s.h * k * .5 + (o.ly || 0) * 3 * u);
    const blink = o.happy || (t % 2.3) < .1; g.lineCap = 'round';
    for (const e of [-1, 1]) {
      g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineWidth = 2.2 * u;
      if (blink) { g.beginPath(); g.arc(e * 14 * u, 2 * u, 5 * u, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { g.beginPath(); g.arc(e * 14 * u, 0, (o.wide ? 5.6 : 4.6) * u, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e * 14 * u - 1.5 * u, -1.7 * u, 1.5 * u, 0, TAU); g.fill(); }
      g.fillStyle = s === S.hP ? 'rgba(214,110,95,.45)' : 'rgba(235,160,145,.6)'; g.beginPath(); g.ellipse(e * 23 * u, 9 * u, 5.4 * u, 3.6 * u, 0, 0, TAU); g.fill();
    }
    g.strokeStyle = g.fillStyle = C.ink; g.lineWidth = 2 * u; g.beginPath();
    if (o.wide) { g.ellipse(0, 10 * u, 3.4 * u, 4.6 * u, 0, 0, TAU); g.fill(); }
    else { if (o.sad) g.arc(0, 14 * u, 4.5 * u, Math.PI * 1.15, Math.PI * 1.85); else g.arc(0, 5 * u, 5.5 * u, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
    g.restore();
  }
  function thread(pts, k, col, w = 7) { // dashes sewn progressively along a polyline
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([L, l]); L += l; }
    const at = d => { let i = 0; while (i < seg.length - 1 && d > seg[i][0] + seg[i][1]) i++; const q = (d - seg[i][0]) / seg[i][1]; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; };
    g.lineCap = 'round';
    for (let d = 0, i = 0; d + 20 <= L * k + .01; d += 35, i++) { const a = at(d), b = at(d + 20), j = (hash(i) - .5) * 4;
      g.lineWidth = w; g.strokeStyle = 'rgba(30,18,8,.28)'; g.beginPath(); g.moveTo(a[0] + 2, a[1] + 5 + j); g.lineTo(b[0] + 2, b[1] + 5); g.stroke();
      g.strokeStyle = col; g.beginPath(); g.moveTo(a[0], a[1] + j); g.lineTo(b[0], b[1]); g.stroke(); }
  }
  function string(x0, y0, x1, y1, sag, w = 6, col = '#8a6238') { g.lineCap = 'round'; for (const [c, o] of [['rgba(30,18,8,.25)', 5], [col, 0]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0 + o); g.quadraticCurveTo((x0 + x1) / 2 + sag, (y0 + y1) / 2 + o, x1, y1 + o); g.stroke(); } }
  const tagOn = (x, y, t, id, s = 1) => { const r = Math.sin(t * 5 + id * 2) * .16; string(x, y, x + 26 * s + r * 60, y + 46 * s, 6, 4 * s); put(S.tagS, x + 26 * s + r * 60, y + 34 * s, { s, r: -.15 + r, ay: .1, up: 8 }); };

  // ---- S1: clothes rain, the heart rides the pile
  const PILE = [ // [sprite, x, y, rot, land time, scale]
    ['on1', 380, 1500, -.5, .3, .95], ['pa1', 720, 1510, .45, .6, .95], ['dr1', 545, 1440, .12, .9, 1], ['so1', 260, 1420, -.9, 1.2, .8], ['ha1', 830, 1400, .5, 1.5, .85],
    ['on3', 420, 1330, .5, 1.8, .92], ['dr2', 690, 1310, -.35, 2.1, .92], ['so2', 330, 1230, .35, 2.4, .75], ['on2', 560, 1200, -.06, 2.7, 1.0], ['ha2', 800, 1190, .6, 3.0, .72]];
  const HOP = [[200, 1660], [250, 1560], [545, 1330], [545, 1330], [300, 1330], [300, 1330], [420, 1190], [760, 1180], [760, 1180], [330, 1120], [330, 1120]];
  function s1(t, ct) {
    const z = 1 + .04 * ct + 7 * inC(p(ct, 3.15, 3.62)), k = io(p(ct, 3.1, 3.5));
    bg('cream');
    g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-lerp(W / 2, 668, k), -lerp(H / 2, 1120, k));
    const last = PILE.filter(q => t >= q[4]).length;
    PILE.forEach((q, i) => { const d = t - q[4]; if (d < -.3) return;
      const fall = d < 0 ? 1 - Math.pow(1 + d / .3, 2) : 0, sq = d >= 0 ? Math.exp(-9 * d) * Math.cos(22 * d) * .22 : -.12;
      const push = PILE.slice(i + 1).reduce((a, n) => { const e = t - n[4]; return a + (e > 0 ? Math.exp(-8 * e) * Math.sin(20 * e) * 9 : 0); }, 0);
      put(S[q[0]], q[1], q[2] - fall * 1500 + push, { s: q[5], r: q[3] * (1 - fall * 1.6) + jig(i + 20, t), sx: 1 + sq, sy: 1 - sq, up: 12 + fall * 60 });
      if (d > 0 && [0, 2, 5].includes(i)) tagOn(q[1] + 60, q[2] - 110 + push, t, i, .9); });
    if (t > 2.7) tagOn(640, 1050, t, 8, 1.1);
    // the heart hops up the pile, one landing per garment
    const at = Math.min(last, HOP.length - 1), from = HOP[Math.max(0, at - 1)], to = HOP[at], t0 = at ? PILE[at - 1][4] : -1, h = p(t, t0, t0 + .22), moved = at > 0 && (from[0] !== to[0] || from[1] !== to[1]);
    const arc = Math.sin(h * Math.PI) * (moved ? 170 : 60), land = t - t0 - .22;
    mum(S.hP, lerp(from[0], to[0], h), lerp(from[1], to[1], h) - arc, t, { s: .62, sq: land > 0 ? Math.exp(-10 * land) * .2 : -.08, r: moved ? (to[0] - from[0]) * .0006 * Math.sin(h * Math.PI) : 0, ly: -.5, happy: last % 3 === 1, up: 10 + arc * .12, wide: t > 2.75 });
    say('قدّاش من حاجة', W / 2, 480, 215, C.green, t, -.35, { gap: .13 });
    say('شريتها للبيبي؟', W / 2, 730, 215, C.ink, t, .85, { gap: .2 });
    g.restore();
  }

  // ---- S2: the tag, flipped like the ones on the site
  function s2(t, ct) {
    bg('blush');
    const e = t - 3.6, up = inC(p(ct, 5.75, 6.05)), z = (1 + .03 * e) * lerp(2.1, 1, outC(e / .35));
    const fs = Math.cos(p(t, 4.75, 5.1) * Math.PI), front = fs > 0, sx = Math.max(.03, Math.abs(fs)), sw = Math.sin(e * 5) * .07 * Math.exp(-e * .5) + jig(50, t) * .4;
    g.save(); g.translate(W / 2, 400 - up * 2000); g.scale(z, z); g.rotate(sw);
    put(S.tag, 0, 160, { ay: .15, sx, up: 34, s: 1.12 });
    string(-30, -900, 0, 170, -60, 12, C.cream); string(40, -900, 0, 170, 50, 12, C.cream);
    g.save(); g.scale(sx, 1);
    if (front) { const k = spr(e - .12), k2 = spr(e - .34); if (k > 0) put(word('وما', 230, C.ink), 0, 560, { ay: BASE, s: k, up: 6, r: -.03 }); if (k2 > 0) put(word('لبسهاش!', 190, C.green), 0, 830, { ay: BASE, s: k2, up: 8, r: .03 }); }
    else { put(word('مازالت', 200, C.ink), 0, 540, { ay: BASE, up: 6, s: .95 + .05 * spr(t - 4.95) }); put(word('بالإيتيكات', 178, C.deep), 0, 810, { ay: BASE, up: 8, r: -.02, s: .9 + .1 * spr(t - 5.1) }); thread([[-250, 965], [250, 950]], io(p(t, 5.1, 5.6)), C.cream, 9); }
    g.restore(); g.restore();
    if (t > 4.3 && up < 1) mum(S.hP, 880, 1790 - 170 * spr((t - 4.3) * .8) + up * 400, t, { s: .6, r: -.14, wide: front, sad: !front, ly: -1, lx: -.6 });
  }

  // ---- S3: the wardrobe
  const FLY = ['on1', 'dr1', 'so1', 'ha1', 'on3', 'dr2', 'so2', 'on2', 'ha2', 'pa1', 'pa2', 'on1', 'dr1', 'ha2', 'on3', 'so2', 'dr2', 'on2', 'so1', 'pa2'];
  function s3(t, ct) {
    const burst = t - 8.4, bulge = p(t, 7.2, 8.4), shut = burst < 0;
    g.save(); g.translate(0, (1 - outC(p(ct, 5.75, 6.1))) * H); bg('butter');
    const shake = t > 7.2 && shut ? Math.sin(t * 62) * 9 * bulge : 0, z = 1 + .05 * p(ct, 6, 9.6) + .12 * inC(p(ct, 8.2, 8.45)) * (shut ? 1 : Math.exp(-burst * 3));
    g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
    say('البيبي كبر فيسع', W / 2, 400, 185, C.green, t, 6.05, { gap: .15 });
    say('والخزانة تعبّات', W / 2, 600, 185, C.ink, t, 7.2, { gap: .2 });
    const Y = 1200;
    g.save(); g.translate(W / 2 + shake, Y + 450); g.scale(1 + (shut ? bulge * .03 * Math.sin(t * 30) : 0), .6 + .4 * spr((t - 6) * .8)); g.rotate(shake * .0016); g.translate(0, -450);
    put(S.ward, 0, 0, { up: 26 });
    ['on2', 'dr1', 'on1', 'pa2', 'ha1', 'on3', 'dr2', 'so1'].forEach((n, i) => put(S[n], [-150, 150, -150, 150, -120, 130, 0, 0][i], [-230, -230, 10, 10, 240, 240, -110, 140][i], { s: shut ? .62 : Math.max(0, .62 - burst), r: (hash(i + 4) - .5) * 1.2, up: 6 }));
    const open = shut ? bulge * .1 * (1 + Math.sin(t * 44) * .4) : spr(burst * 1.4) * 1.05, dk = Math.max(-.42, Math.cos(open * 1.9));
    for (const e of [-1, 1]) put(S.door, e * 300, -8, { ax: 0, sx: -e * dk, up: 14 + open * 20 });
    g.restore();
    if (shut && t > 6.4) mum(S.hP, 905, 1690 + shake * .4, t, { s: .5, wide: bulge > .25, lx: -1, r: bulge > .25 ? .12 : 0, sq: Math.exp(-8 * (t - 6.4)) * .25 });
    if (!shut) {
      FLY.forEach((n, i) => { const d = burst - i * .035; if (d < 0) return;
        const a = hash(i + 1) * TAU, r = outC(d / 1.1) * (380 + hash(i + 9) * 620), s = .5 + d * (1.1 + hash(i + 30) * 1.4);
        put(S[n], W / 2 + Math.cos(a) * r, Y - 100 + Math.sin(a) * r * 1.25 + 260 * d * d - 160 * d, { s, r: (hash(i + 60) - .5) * 5 * d + a, up: 20 + d * 60 }); });
      mum(S.hP, 905 + burst * 130, 1690 - 900 * burst + 700 * burst * burst, t, { s: .5 + burst * .5, r: burst * 5, wide: 1, up: 40 });
    }
    g.restore();
  }

  // ---- S4: something is on the fire
  const DIVE = ['on1', 'so1', 'dr1', 'ha2', 'on3', 'so2', 'on2'];
  function s4(t, ct) {
    const z = 1 + .05 * p(ct, 10.6, 12) + .13 * inC(p(ct, 12, 14.4)), heat = p(t, 12.3, 14.35);
    bg('deep');
    g.save(); g.translate(W / 2, 1000); g.scale(z, z); g.translate(-W / 2, -1000);
    // "but..." : one word and three butter dots
    if (t < 10.95) { const o = inC(p(t, 10.62, 10.9)), k = spr((t - 9.68) * .9); if (k > 0) put(word('أما', 420, C.cream), W / 2 + 130, 1010 - o * 500, { ay: BASE, s: k, a: 1 - o });
      [0, 1, 2].forEach(i => { const d = t - 9.98 - i * .18; if (d > 0) { const b = Math.abs(Math.cos(d * 9)) * Math.exp(-5 * d) * 260; put(S.dot, 325 - i * 105, 975 - b - o * 500, { s: .62, up: 10 + b * .2, a: 1 - o }); } }); }
    if (t > 10.5) {
      const X = W / 2 + (1 - spr((t - 10.55) * .75)) * 1200, rat = heat * heat, sx = Math.sin(t * 47) * 7 * rat, Y = 1390;
      const gl = g.createRadialGradient(X, Y - 160, 40, X, Y - 160, 760); gl.addColorStop(0, `rgba(246,227,161,${.14 + .42 * heat + .06 * Math.sin(t * 17)})`); gl.addColorStop(1, 'rgba(246,227,161,0)'); g.fillStyle = gl; g.fillRect(-200, 300, W + 400, 1700);
      for (let i = 0; i < 6; i++) { const f = Math.floor(t * 7.5) + i, k = (.75 + .25 * hash(f * 3.3)) * (.8 + .5 * heat) * clamp((t - 11) * 3); put((f + i) % 2 ? S.fl1 : S.fl2, X - 250 + i * 100, Y + 355, { ay: 1, s: k * 1.05, sx: f % 2 ? 1 : -1, r: (hash(f) - .5) * .18, up: 4 }); }
      put(S.hand, X + 385 + sx, Y - 40); put(S.hand, X - 385 + sx, Y - 40, { sx: -1 });
      put(S.potB, X + sx, Y - 190, { up: 0 });
      DIVE.forEach((n, i) => { const d = (t - 10.85 - i * .13) / .34; if (d <= 0 || d >= 1) return; put(S[n], X + (hash(i + 3) - .5) * 260 * (1 - d * .4), lerp(-250, Y - 20, d * d), { s: .78 - .2 * d, r: (hash(i) - .5) * 3 * (1 - d) + .2, up: 16 }); });
      const hd = (t - 11.62) / .42; if (hd > 0 && hd < 1) mum(S.hP, lerp(880, X, hd), lerp(1150, Y + 60, hd) - Math.sin(hd * Math.PI) * 420, t, { s: .55 - .08 * hd, r: -hd * 1.2, happy: 1 });
      else if (t > 11.1 && hd <= 0) mum(S.hP, 880, 1150 - (1 - spr((t - 11.1) * .8)) * 900, t, { s: .55, lx: -1, happy: t > 11.4 });
      put(S.pot, X + sx, Y, { up: 26, r: sx * .0012, sy: 1 + .012 * Math.sin(t * 30) * rat });
      const ld = t - 12.12, ly = ld < 0 ? -(1 - inC(p(t, 11.85, 12.12))) * 1500 : -Math.abs(Math.sin(t * 23)) * 46 * rat - Math.exp(-7 * ld) * Math.abs(Math.sin(ld * 18)) * 40;
      if (ld > 0) for (let i = 0; i < 12; i++) { const c = 1.5, age = t - 12.2 - i * c / 12; if (age < 0) continue; const u = (age % c) / c, side = i % 2 ? 1 : -1; // heart-shaped steam
        put([S.hp, S.hb, S.hc][i % 3], X + side * (250 + 70 * hash(i)) + Math.sin(u * 7 + i) * 46, Y - 210 - u * (420 + 200 * heat), { s: (.35 + .55 * hash(i + 5)) * Math.sin(u * Math.PI) * (.7 + .6 * heat), r: Math.sin(u * 6 + i) * .4, up: 8 }); }
      if (t > 11.85) put(S.lid, X + sx * 1.6, Y - 278 + ly, { r: Math.sin(t * 29) * .06 * rat, up: 12 - ly * .15 });
    }
    g.restore();
    say('فما حاجة', W / 2, 520, 220, C.cream, t, 10.8, { gap: .2, out: 13.05 });
    say('على النار', W / 2, 770, 250, C.butter, t, 11.4, { gap: .2, out: 13.1 });
    say('قاعدين', W / 2, 520, 230, C.cream, t, 13.2);
    say('نحضّرولكم فيها', W / 2, 760, 205, C.butter, t, 13.4, { gap: .25 });
  }

  // ---- S5: mum to mum
  function s5(t) {
    const e = t - 14.4; bg('butter');
    g.save(); g.translate(W / 2, 1200); g.rotate(e * .12); // sun rays, cut by hand
    for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); g.fillStyle = 'rgba(255,250,232,.5)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-120 - 20 * hash(i), -1900); g.lineTo(120 + 20 * hash(i + 4), -1900); g.fill(); } g.restore();
    const sh = Math.exp(-6 * e) * 30; g.save(); g.translate(Math.sin(t * 70) * sh, Math.cos(t * 61) * sh);
    if (e < 1) put(S.lid, W / 2 + e * 250, 1100 - e * 2600, { r: e * 5, s: 1 + e * .6, up: 60 });
    for (let i = 0; i < 26; i++) { const a = hash(i + 2) * TAU, v = (500 + 900 * hash(i + 8)) * outC(e / .9), n = i % 5 === 0 ? FLY[i % FLY.length] : null, s = n ? S[n] : [S.hp, S.hb, S.hc, S.dot][i % 4];
      put(s, W / 2 + Math.cos(a) * v, 1200 + Math.sin(a) * v - 300 * e + 900 * e * e, { s: (n ? .42 : .5) * (1 + .4 * hash(i)), r: a + e * 4 * (hash(i + 3) - .5), up: 24 }); }
    if (e > .3) thread([[800, 1150], [680, 1215], [540, 1235], [400, 1215], [280, 1150]], io(p(t, 14.95, 15.4)), C.green, 8);
    const jump = (tx, d0) => { const k = p(e, d0, d0 + .55), la = e - d0 - .55; return { x: lerp(W / 2, tx, outC(k)), y: lerp(1500, 1330, k) - Math.sin(k * Math.PI) * 720, sq: la > 0 ? Math.exp(-8 * la) * Math.cos(20 * la) * .2 : -.1, r: (1 - k) * (tx > 540 ? 2 : -2) }; };
    const A = jump(815, 0), B = jump(265, .05), pass = io(p(t, 15.35, 16.15)), got = t - 16.15;
    mum(S.hP, A.x, A.y, t, { s: .95, sq: A.sq, r: A.r, happy: e < .6 || t > 15.6, lx: -1, ly: pass * .4 });
    mum(S.hC, B.x, B.y, t, { s: .95, sq: B.sq + (got > 0 ? Math.exp(-6 * got) * Math.sin(16 * got) * .16 : 0), r: B.r, happy: got > -.05, wide: got < -.05 && t > 15.3, lx: 1 });
    if (t > 15.1) { const x = lerp(690, 390, pass), y = 1330 + Math.sin(pass * Math.PI) * 50; put(S.on1, x, y - 110, { s: .62 * spr((t - 15.1) * 1.1), ay: .06, r: Math.sin(t * 9) * .12, up: 18 }); }
    say('من ماما', W / 2, 560, 270, C.green, t, 14.7, { gap: .2 });
    say('لماما', W / 2, 850, 310, C.ink, t, 15.55);
    g.restore();
  }

  // ---- S6: stay tuned
  function s6(t, ct) {
    bg('green');
    g.save(); const z = 1 + .025 * p(ct, 16.8, DUR); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
    const k = io(p(t, 17.0, 17.55)), m = io(p(t, 18.0, 18.5)), face = 1 - p(t, 17.75, 18.0), pulse = t > 19.2 ? Math.max(0, Math.sin((t - 19.2) * TAU / 1.2)) * .035 : 0;
    // mark: same geometry as the site's logo (second heart offset by 36,8 in a 112x82 box)
    const u = lerp(5.4, 1.55, m) * (1 + pulse), mx = lerp(540, 250, m), my = lerp(960, 1300, m), hs = lerp(.95, 1.8 * u / 8, k);
    const cx = lerp(220, mx - 18 * u, k), px = lerp(860, mx + 18 * u, k), dy = 4 * u;
    put(face > 0 ? S.hC : S.hC2, cx, my - dy, { s: hs, r: (1 - k) * -.1 });
    if (k > .55) put(S.hG, px, my + dy, { s: hs * 1.14, up: 0, a: p(k, .55, 1) });
    put(face > 0 ? S.hP : S.hP2, px, my + dy, { s: hs, r: (1 - k) * .1 });
    if (face > 0) for (const [x, y] of [[cx - 30 * k, my - dy], [px, my + dy]]) { const q = hs * 3.84; g.globalAlpha = face * (x === px ? 1 : 1 - p(k, .5, .9)); g.strokeStyle = C.ink; g.lineWidth = 2.2 * q; g.lineCap = 'round';
      for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * 13 * q, y - 8 * q, 5 * q, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.beginPath(); g.arc(x, y - 4 * q, 5.5 * q, .15 * Math.PI, .85 * Math.PI); g.stroke(); g.globalAlpha = 1; }
    const w = spr(t - 18.35); if (w > 0) put(word('Mum2Mum', 100, C.cream, 'Fraunces', 600), 645, 1334, { ay: BASE, s: w, up: 5 });
    if (t > 18.2) thread([[592, 1115], [488, 1115]], io(p(t, 18.2, 18.6)), C.blush, 9);
    const b = word('استنّاونا', 250, C.cream), d = t - 18.6; if (d > 0) put(b, W / 2 + 40, 930, { ay: BASE, s: Math.max(.02, spr(d)), up: 12, r: jig(70, t) * .3 });
    const q = t - 19.2; if (q > -.3) { const h = q < 0 ? (1 - Math.pow(1 + q / .3, 2)) * 1200 : Math.abs(Math.sin(q * 9)) * Math.exp(-4.5 * q) * 160, sq = q >= 0 ? Math.exp(-12 * q) * .35 : -.15; put(S.dot, W / 2 + 40 - b.adv / 2 - 45, 925 - h, { ay: .95, s: .55, sx: 1 + sq, sy: 1 - sq, up: 8 + h * .06 }); }
    g.restore();
  }

  window.renderOut = function (T) {
    T = clamp(+T || 0, 0, DUR); const f = Math.floor(T * 15 + 1e-4), t = f / 15; // everything moves on twos; only the camera is smooth
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (T < 3.6) s1(t, T); else if (T < 6.1) { s2(t, T); if (T >= 5.75) s3(t, T); } else if (T < 9.6) s3(t, T); else if (T < 14.4) s4(t, T); else if (T < 16.8) s5(t); else s6(t, T);
    if (T >= 9.2 && T < 9.6) { g.save(); g.beginPath(); g.arc(W / 2, 1100, inC(p(T, 9.2, 9.58)) * 1500, 0, TAU); g.clip(); bg('deep'); g.restore(); }
    if (T >= 14.4 && T < 14.7) { g.save(); g.globalAlpha = 1 - p(T, 14.42, 14.7); g.fillStyle = '#FFF9E3'; g.fillRect(0, 0, W, H); g.restore(); }
    if (T >= 16.4 && T < 16.8) { const k = inC(p(T, 16.4, 16.78)) * 110; g.save(); g.translate(W / 2, 1200); g.scale(k, k); g.translate(-24, -22); g.clip(new Path2D(HEART)); g.setTransform(1, 0, 0, 1, 0, 0); bg('green'); g.restore(); }
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .1; g.translate(-hash(f) * 256, -hash(f + .5) * 256); g.scale(1.3, 1.3); g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W * 1.2, H * 1.2); g.restore();
  };

  (async () => {
    for (const [n, f, d] of [['Lalezar', 'Lalezar-Regular.ttf', {}], ['Fraunces', 'Fraunces-600.ttf', { weight: '600' }]]) document.fonts.add(await new FontFace(n, `url(assets/fonts/${f})`, d).load());
    groundOf('cream', '#FFFCF8', '#F6EBDC', .14); groundOf('blush', '#F2C9C0', '#E9AFA1', .16); groundOf('butter', '#F6E3A1', '#EDCF7F', .18); groundOf('deep', '#48664a', '#263a26'); groundOf('green', '#62835F', '#4C6A49');
    build();
    for (let t = 0; t <= DUR; t += .4) window.renderOut(t); // bakes every word before playback
    window.renderOut(0); window.READY = true;
  })();
})();
