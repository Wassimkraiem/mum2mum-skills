// Follow the heart: a real shell game. The answer is never shown, so people write it in the comments.
(function () {
  const DUR = 12;
  window.VH_SCENES = [{ name: 'Hide', t0: 0, t1: 1.92 }, { name: 'Shuffle', t0: 1.92, t1: 6.96 }, { name: 'Where is it?', t0: 6.96, t1: 9.6 }, { name: 'Stay tuned', t0: 9.6, t1: DUR }];
  const X = [205, 540, 875], Y = 1230;
  // swaps [start, length, slot a, slot b], faster and faster; a passes in front
  const SW = []; { const L = [.48, .48, .48, .48, .36, .36, .36, .36, .24, .24, .24, .24, .24, .24], P = [[1, 0], [2, 1], [0, 2], [1, 2], [0, 1], [2, 0], [1, 0], [2, 1], [0, 2], [1, 0], [2, 1], [0, 2], [1, 2], [0, 1]]; let t = 1.92; L.forEach((l, i) => { SW.push([t, l, ...P[i]]); t += l; }); }
  const order = [0, 1, 2]; // order[slot] = lid id, lid 1 hides the heart
  const path = SW.map(([t0, l, a, b]) => { const A = order[a], Bb = order[b]; order[a] = Bb; order[b] = A; return { t0, l, a, b, A, B: Bb }; });
  window.ANSWER = order.indexOf(1) + 1; // 1 = left, 2 = middle, 3 = right
  function lids(t) { const at = { 0: { x: X[0] }, 1: { x: X[1] }, 2: { x: X[2] } };
    for (const s of path) { const k = p(t, s.t0, s.t0 + s.l * .92); if (k <= 0) break; const e = io(k), h = Math.sin(k * Math.PI); at[s.A] = { x: lerp(X[s.a], X[s.b], e), z: h, tilt: (s.b - s.a) * .1 * h }; at[s.B] = { x: lerp(X[s.b], X[s.a], e), z: -h, tilt: (s.a - s.b) * .1 * h }; }
    return at; }
  function draw(t, T) {
    if (T >= 9.6) { const q = t - 9.6; bg('green'); g.save(); g.translate(W / 2, H / 2); g.scale(1 + .02 * q, 1 + .02 * q); g.translate(-W / 2, -H / 2); endcard(q, t); g.restore(); return; }
    const flip = T < 1.92 ? 'butter' : T < 3.84 ? 'blush' : T < 5.28 ? 'cream' : T < 6.96 ? 'deep' : 'butter'; bg(flip);
    const on = flip === 'deep' ? C.cream : C.green, hot = flip === 'deep' ? C.butter : C.ink;
    const fast = p(T, 1.92, 6.96), stop = t - 6.96, hit = stop > 0 ? Math.exp(-6 * stop) : 0;
    g.save(); g.translate(W / 2 + Math.sin(t * 70) * 14 * hit, H / 2); g.rotate(Math.sin(T * 5.2) * .025 * fast * (stop < 0)); const z = 1 + .1 * Math.sin(p(T, 1.92, 6.96) * Math.PI) + .07 * inC(p(T, 6.7, 6.96)) * (stop > 0 ? Math.exp(-3 * stop) : 1); g.scale(z, z); g.translate(-W / 2, -H / 2);
    // round felt mat
    g.save(); g.shadowColor = 'rgba(30,18,8,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = flip === 'deep' ? C.green : C.sage; g.beginPath(); g.ellipse(W / 2, Y + 130, 620, 250, 0, 0, TAU); g.fill(); g.restore();
    g.setLineDash([26, 22]); g.lineCap = 'round'; g.lineWidth = 8; g.strokeStyle = C.cream; g.beginPath(); g.ellipse(W / 2, Y + 130, 575, 215, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    const drop = i => { const t0 = .72 + i * .24; return t < t0 - .24 ? 1 : 1 - inC(p(t, t0 - .24, t0)); }, landed = i => Math.max(0, t - .72 - i * .24);
    const DROP = { 0: 0, 2: 1, 1: 2 };
    if (t < 1.2) mum(S.hP, X[1], Y + 180 - Math.abs(Math.sin(t * TAU / .96)) * 70, t, { s: .72, happy: t % .96 < .5, wide: t > .9, ly: t > .9 ? -1 : 0 });
    const at = lids(t), ids = t < .24 ? [] : [0, 1, 2].sort((a, b) => (at[a].z || 0) - (at[b].z || 0));
    for (const i of ids) { const L = at[i], k = DROP[i], d = drop(k), z2 = L.z || 0, rat = stop > .4 ? Math.sin(t * 40 + i * 2) * .035 * Math.max(0, Math.sin((stop - .4) * TAU / .96)) : 0, sq = d ? -.1 : Math.exp(-9 * landed(k)) * Math.cos(20 * landed(k)) * .2 * (T < 1.92);
      put(S.ha2, L.x, Y + 205 + z2 * 95 - d * 1700, { s: .8 * (1 + z2 * .13), ay: .95, r: (L.tilt || 0) + rat, sx: 1 + sq, sy: 1 - sq, up: 14 + d * 60 + Math.abs(z2) * 14 }); }
    if (stop > .2) [1, 2, 3].forEach((n, i) => { const k = spr(stop - .3 - i * .16); if (k > 0) { put(S.dot, X[i], Y + 330, { s: 1.3 * k, r: jig(i + 30, t) * 3, up: 10 }); put(word(String(n), 110, C.green, 'Fraunces', 600), X[i], Y + 368, { ay: BASE, s: k, up: 4 }); } });
    g.restore();
    say('تبّع القلب!', W / 2, 600, 300, on, t, -.3, { gap: .2, out: 1.72 });
    say('ركّز…', W / 2, 600, 300, on, t, 2.0, { out: 3.6 }); say('أسرع!', W / 2, 600, 320, hot, t, 3.86, { out: 5.06 }); say('مازلت معانا؟', W / 2, 600, 260, hot, t, 5.3, { gap: .15, out: 6.72 });
    say('وين القلب؟', W / 2, 560, 300, C.green, t, 6.98, { gap: .2 }); say('اكتبها في الكومنتار', W / 2, 760, 170, C.ink, t, 8.0, { gap: .16 });
    if (T > 9.28) { g.save(); g.translate(W / 2, Y); const k = inC(p(T, 9.28, 9.58)) * 120; g.scale(k, k); g.translate(-24, -22); g.clip(new Path2D(HEART)); g.setTransform(1, 0, 0, 1, 0, 0); bg('green'); g.restore(); }
  }
  film(DUR, draw);
})();
