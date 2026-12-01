// The felt kit: materials, garments, words, the heart mum. Shared by copy between the Mum2Mum films.
'use strict';
  const CV = document.getElementById('c'), W = CV.width, H = CV.height, TAU = Math.PI * 2, g = CV.getContext('2d');
  const C = { cream: '#FBF8F4', green: '#5A7A57', deep: '#3F5B3D', sage: '#A9BEA3', blush: '#EBB3A6', butter: '#F6E3A1', ink: '#2E2A27', kraft: '#CFA97C', wood: '#B98D63' };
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
    txt = txt.replace('…', '...'); // Lalezar draws the ellipsis glyph as one dot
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

  const FLY = ['on1', 'dr1', 'so1', 'ha1', 'on3', 'dr2', 'so2', 'on2', 'ha2', 'pa1', 'pa2', 'on1', 'dr1', 'ha2', 'on3', 'so2', 'dr2', 'on2', 'so1', 'pa2'];
  function face(u, o = {}) { // face drawn around the current origin
    g.lineCap = 'round'; g.strokeStyle = g.fillStyle = C.ink;
    for (const e of [-1, 1]) { g.lineWidth = 2.2 * u; g.fillStyle = C.ink; g.beginPath();
      if (o.happy) { g.arc(e * 14 * u, 2 * u, 5 * u, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { g.arc(e * 14 * u, 0, (o.wide ? 6 : 4.8) * u, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e * 14 * u - 1.5 * u, -1.7 * u, 1.6 * u, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(220,110,95,.45)'; g.beginPath(); g.ellipse(e * 23 * u, 9 * u, 5.4 * u, 3.6 * u, 0, 0, TAU); g.fill(); }
    g.fillStyle = C.ink; g.lineWidth = 2 * u; g.beginPath(); if (o.wide) { g.ellipse(0, 10 * u, 3.4 * u, 4.6 * u, 0, 0, TAU); g.fill(); } else { g.arc(0, 5 * u, 5.5 * u, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
  }
  const FACE_Y = { on: -50, dr: 60, pa: -40, ha: -10, so: -70 };
  function buddy(n, x, y, o = {}) { // a garment with a face
    put(S[n], x, y, o); g.save(); g.translate(x, y); g.rotate(o.r || 0); const k = o.s === undefined ? 1 : o.s; g.scale(k * (o.sx || 1), k * (o.sy || 1)); g.translate(n[0] === 's' ? -20 : 0, FACE_Y[n.slice(0, 2)]); face(2.6, o); g.restore();
  }
  function logo(x, y, k, pulse = 0) { // centred lockup, 760 wide at k = 1
    g.save(); g.translate(x, y); g.scale(k, k); const hs = .349 * (1 + pulse);
    put(S.hC2, -318, -6, { s: hs }); put(S.hG, -262, 6, { s: hs * 1.14, up: 0 }); put(S.hP2, -262, 6, { s: hs });
    put(word('Mum2Mum', 100, C.cream, 'Fraunces', 600), 105, 34, { ay: BASE, up: 5 }); g.restore();
  }
  function endcard(q, t, y = 930) { // "stay tuned", same layout as the teaser; q = seconds since it starts
    const b = word('استنّاونا', 250, C.cream), k = spr(q), d = q - .6, w = spr(q - .25);
    if (k > 0) put(b, W / 2 + 40, y, { ay: BASE, s: Math.max(.02, k), up: 12, r: jig(70, t) * .3 });
    if (d > -.3) { const h = d < 0 ? (1 - Math.pow(1 + d / .3, 2)) * 1200 : Math.abs(Math.sin(d * 9)) * Math.exp(-4.5 * d) * 160, sq = d >= 0 ? Math.exp(-12 * d) * .35 : -.15; put(S.dot, W / 2 - 5 - b.adv / 2, y - 5 - h, { ay: .95, s: .55, sx: 1 + sq, sy: 1 - sq, up: 8 + h * .06 }); }
    thread([[W / 2 + 52, y + 185], [W / 2 - 52, y + 185]], io(p(q, .1, .5)), C.blush, 9);
    if (w > 0) logo(W / 2, y + 370, w, q > .8 ? Math.max(0, Math.sin((q - .8) * TAU / .96)) * .035 : 0);
  }
  function grainOver(f) { g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .1; g.translate(-hash(f) * 256, -hash(f + .5) * 256); g.scale(1.3, 1.3); g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W * 1.2, H * 1.2); g.restore(); }
  function film(dur, draw, step = .4) { // draw(t on twos, smooth t)
    window.renderOut = T => { T = clamp(+T || 0, 0, dur); const f = Math.floor(T * 15 + 1e-4); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; draw(f / 15, T); grainOver(f); };
    (async () => {
      await window.PRELOAD; // talking-head footage, when there is some
      for (const [n, f, d] of [['Lalezar', 'Lalezar-Regular.ttf', {}], ['Fraunces', 'Fraunces-600.ttf', { weight: '600' }]]) document.fonts.add(await new FontFace(n, `url(assets/fonts/${f})`, d).load());
      groundOf('cream', '#FFFCF8', '#F6EBDC', .14); groundOf('blush', '#F2C9C0', '#E9AFA1', .16); groundOf('butter', '#F6E3A1', '#EDCF7F', .18); groundOf('deep', '#48664a', '#263a26'); groundOf('green', '#62835F', '#4C6A49'); groundOf('night', '#18221a', '#080c09', .5);
      build(); for (let t = 0; t <= dur; t += step) window.renderOut(t);
      window.renderOut(0); window.READY = true;
      if (/[?&]play\b/.test(location.search)) { // preview without Edit Hub: index.html?play plays the film with its sound, on a loop
        const a = new Audio('audio/mix.wav'); a.loop = true; let t0 = performance.now();
        document.onclick = () => { a.currentTime = 0; t0 = performance.now(); a.play().catch(() => {}); }; a.play().catch(() => {});
        const tick = now => { window.renderOut(((now - t0) / 1000) % dur); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      }
    })();
  }
