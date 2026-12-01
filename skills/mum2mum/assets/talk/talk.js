// Talking head in the felt world. Footage plays at T (smooth); everything made of felt moves at t (on twos).
'use strict';
  // frames/0001.jpg... at 30 fps and words.json [[start, end, "word"], ...] come from scripts/talk.py
  const FOOT = { im: [], words: [], face: [.5, .38] }; // face = where the eyes are in the frame, as fractions: set it in film.js
  window.PRELOAD = (async () => {
    const { frames } = await (await fetch('footage.json')).json();
    FOOT.im = await Promise.all(Array.from({ length: frames }, (_, i) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('footage frame ' + (i + 1))); im.src = 'frames/' + String(i + 1).padStart(5, '0') + '.jpg'; })));
    const r = await fetch('words.json'); if (r.ok) FOOT.words = await r.json();
  })();
  const footAt = T => FOOT.im[clamp(Math.floor(T * 30 + 1e-4), 0, FOOT.im.length - 1)];
  // draw the footage so it covers x,y,w,h, keeping the face inside; zoom > 1 goes closer
  function footage(T, x, y, w, h, zoom = 1) {
    const im = footAt(T), k = Math.max(w / im.width, h / im.height) * zoom, dw = im.width * k, dh = im.height * k;
    g.drawImage(im, x + clamp(w / 2 - dw * FOOT.face[0], w - dw, 0), y + clamp(h * .42 - dh * FOOT.face[1], h - dh, 0), dw, dh);
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(246,227,161,.22)'; g.fillRect(x, y, w, h); g.restore(); // warm it towards the felt
  }
  function stitchAlong(d, col) { // hand stitches along a path
    const r = rnd(77); g.lineCap = 'round';
    for (const [x, y, tx, ty] of points(d, 30)) { const q = (r() - .5) * .25, c = Math.cos(q), n = Math.sin(q), vx = (tx * c - ty * n) * 9, vy = (tx * n + ty * c) * 9;
      for (const [k, o, w] of [['rgba(30,18,8,.35)', 3, 7], [col, 0, 6]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(x - vx, y - vy + o); g.lineTo(x + vx, y + vy + o); g.stroke(); } }
  }
  // 1. full frame, soft vignette so felt words read
  function full(T, zoom = 1) { footage(T, 0, 0, W, H, zoom); const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(30,20,8,.34)'); v.addColorStop(.28, 'rgba(30,20,8,0)'); v.addColorStop(.62, 'rgba(30,20,8,0)'); v.addColorStop(1, 'rgba(30,20,8,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
  // 2. felt patch: k 0 = full frame, 1 = stitched card sewn on the ground (draw bg first)
  function patch(T, k, x = 110, y = 820, w = 860, h = 940, key = C.cream) {
    if (k <= .001) return full(T);
    const X = lerp(0, x, k), Y = lerp(0, y, k), WW = lerp(W, w, k), HH = lerp(H, h, k), R = 60 * k, B = 34 * k;
    g.save(); g.shadowColor = 'rgba(30,18,8,.5)'; g.shadowBlur = 50 * k; g.shadowOffsetY = 22 * k; g.fillStyle = key; g.beginPath(); g.roundRect(X - B, Y - B, WW + 2 * B, HH + 2 * B, R + B); g.fill(); g.restore();
    g.save(); g.beginPath(); g.roundRect(X - B, Y - B, WW + 2 * B, HH + 2 * B, R + B); g.clip(); g.fillStyle = g.createPattern(fibre, 'repeat'); g.fillRect(X - B, Y - B, WW + 2 * B, HH + 2 * B); g.restore();
    g.save(); g.beginPath(); g.roundRect(X, Y, WW, HH, R); g.clip(); footage(T, X, Y, WW, HH, 1 + .08 * k); g.restore();
    if (k > .6) { g.globalAlpha = p(k, .6, 1); stitchAlong(rr(X - B / 2, Y - B / 2, WW + B, HH + B, R + B / 2), key === C.cream ? C.green : C.cream); g.globalAlpha = 1; }
  }
  // 3. the signature: the speaker inside the heart mum (s = heart size in px / 48)
  function heartCam(T, cx, cy, s, r = 0, zoom = 1.6, edge = C.blush) {
    const im = new Path2D(HEART);
    g.save(); g.translate(cx, cy); g.rotate(r); g.scale(s, s); g.translate(-24, -22);
    g.save(); g.shadowColor = 'rgba(30,18,8,.5)'; g.shadowBlur = 50; g.shadowOffsetY = 22; g.fillStyle = edge; g.fill(im); g.restore();
    g.lineJoin = 'round'; g.strokeStyle = edge; g.lineWidth = 3.4; g.stroke(im); g.save(); g.clip(im); footage(T, 5, 5, 38, 38, zoom); g.restore();
    g.setLineDash([.95, .75]); g.lineCap = 'round'; g.lineWidth = .3; g.strokeStyle = C.cream; g.stroke(im); g.setLineDash([]); g.restore();
  }
  // captions: groups of up to 3 words on a green felt label, the spoken word turns butter
  function captions(t, y = 1560, size = 104) {
    const ws = FOOT.words; let i = 0;
    while (i < ws.length) { let n = 1; while (n < 3 && i + n < ws.length && ws[i + n][0] - ws[i + n - 1][1] < .35 && !/[.؟!،?]$/.test(ws[i + n - 1][2])) n++;
      const a = ws[i][0], next = ws[i + n] ? ws[i + n][0] : 1e9, b = Math.min(next, ws[i + n - 1][1] + .35);
      if (t >= a - .03 && t < b) { // Latin tech words sit left to right inside the right-to-left line
        const grp = ws.slice(i, i + n), mkW = (w, col, z) => /[A-Za-z0-9]/.test(w) ? word(w, z * .86, col, 'Fraunces', 600) : word(w, z, col);
        let z = size, adv = grp.map(w => mkW(w[2], C.cream, z).adv), tot = adv.reduce((s, v) => s + v, 0) + z * .24 * (n - 1);
        if (tot > 820) { z = Math.floor(size * 820 / tot); adv = grp.map(w => mkW(w[2], C.cream, z).adv); tot = adv.reduce((s, v) => s + v, 0) + z * .24 * (n - 1); }
        const pop = Math.min(1, .86 + .14 * spr((t - a) * 1.6 + .05)), hh = size * 1.6, ww = tot + size * .9, key = Math.round(ww / 20) * 20;
        const L = capLabel(key, Math.round(hh)); put(L, W / 2, y, { s: pop, r: jig(i, t) * .5, up: 14 });
        let x = W / 2 + tot / 2; grp.forEach((w, j) => { x -= adv[j] / 2; const on = t >= w[0] - .03; put(mkW(w[2], on && (j === n - 1 || t < grp[j + 1][0] - .03) ? C.butter : C.cream, z), x, y + z * .32, { ay: BASE, s: pop, a: on ? 1 : .55, up: 4 }); x -= adv[j] / 2 + z * .24; });
      }
      i += n; }
  }
  const LABELS = new Map();
  function capLabel(w, h) { const k = w + 'x' + h; if (!LABELS.has(k)) LABELS.set(k, felt(w, h, [{ d: rr(5, 5, w - 10, h - 10, h / 2 - 6), c: C.green, st: C.cream, in: 14, b: 7 }])); return LABELS.get(k); }
