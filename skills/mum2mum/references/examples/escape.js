// The great escape: the clothes are fed up with the wardrobe. 125 BPM, a cut or a hit on every beat.
(function () {
  const B = .48, DUR = 14.4;
  window.VH_SCENES = [{ name: 'Eyes in the dark', t0: 0, t1: 2.88 }, { name: 'Breakout', t0: 2.88, t1: 4.8 }, { name: 'The run', t0: 4.8, t1: 8.64 }, { name: 'Zip line', t0: 8.64, t1: 11.52 }, { name: 'Stay tuned', t0: 11.52, t1: DUR }];
  const cam = (z, x, y, r = 0) => { g.translate(W / 2, H / 2); g.rotate(r); g.scale(z, z); g.translate(-x, -y); };

  // eyes open in the dark, one pair per beat, one brave onesie in the middle
  const EYES = [[540, 1180, 1.25, 0], [250, 1010, .8, .96], [830, 1060, .9, 1.44], [330, 1420, .85, 1.92], [770, 1430, .8, 1.92], [560, 1640, .75, 2.4], [150, 1260, .7, 2.4], [930, 1290, .7, 2.4]];
  function dark(t, ct) {
    bg('night'); g.save(); cam(1 + .07 * ct + .5 * inC(p(ct, 2.55, 2.88)), W / 2, lerp(960, 1180, p(ct, 2.4, 2.88)));
    const slit = 5 + 5 * Math.sin(t * 9); g.fillStyle = `rgba(246,227,161,${.22 + .5 * p(t, 2.2, 2.88)})`; g.fillRect(W / 2 - slit / 2, 880, slit, 1500); // light through the doors
    EYES.forEach(([x, y, s, t0], i) => { const d = t - t0, o = i ? clamp(d * 9) : 1; if (o <= 0) return; const blink = !i && Math.abs(t - .6) < .07 || i && Math.abs(d - .5) < .07 ? .1 : 1, look = i ? Math.sin(t * 3 + i) * 5 : Math.sin(t * 4) * 12;
      for (const e of [-1, 1]) { g.save(); g.translate(x + e * 46 * s, y); g.scale(s, s * o * blink); g.fillStyle = C.butter; g.beginPath(); g.ellipse(0, 0, 33, 42, 0, 0, TAU); g.fill(); g.fillStyle = C.ink; g.beginPath(); g.arc(look, 4, 17, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(look - 6, -4, 5, 0, TAU); g.fill(); g.restore(); } });
    g.restore();
    say('الدبش ملّ', W / 2, 500, 260, C.cream, t, -.3, { gap: .2 }); say('من الخزانة!', W / 2, 770, 230, C.butter, t, 1.4, { gap: .24 });
  }

  function breakout(t, ct) {
    const e = t - 2.88, b = t - 3.84, shut = b < 0; bg('butter');
    const shake = shut ? Math.sin(t * 66) * (5 + 12 * p(t, 3, 3.84)) : Math.exp(-5 * b) * Math.sin(t * 80) * 34;
    g.save(); cam(1 + .1 * inC(p(ct, 3.4, 3.84)) + (shut ? 0 : .1 * Math.exp(-4 * b)), W / 2 + shake, 960);
    if (!shut) { g.save(); g.translate(W / 2, 1230); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = 'rgba(255,250,232,.55)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-130, -2000); g.lineTo(130, -2000); g.fill(); } g.restore(); }
    g.save(); g.translate(W / 2, 1250); g.scale(1.1 + (shut ? .02 * Math.sin(t * 40) : 0), 1.1); g.rotate(shake * .0014); put(S.ward, 0, 0, { up: 26 });
    const open = shut ? .12 * (1 + Math.sin(t * 50)) : 1.1 * spr(b * 1.6); for (const q of [-1, 1]) put(S.door, q * 300, -8, { ax: 0, sx: -q * Math.max(-.45, Math.cos(open * 1.9)), up: 18 }); g.restore();
    if (!shut) ['pa1', 'ha1', 'dr1', 'so1', 'on3', 'dr2', 'ha2', 'so2', 'on1'].forEach((n, i) => { const d = b - i * .05; if (d < 0) return; const a = -Math.PI / 2 + (i - 4) * .34, r = outC(d / .9) * (420 + 60 * (i % 3)); // heroes burst at the lens
      buddy(n, W / 2 + Math.cos(a) * r * 1.05, 1250 + Math.sin(a) * r * 1.15 - 200 * d + 500 * d * d, { s: .45 + d * (.55 + .4 * hash(i)), r: (hash(i + 4) - .5) * 2.4 * d, happy: i % 2, wide: !(i % 2), up: 24 + 60 * d }); });
    g.restore();
    say('الليلة…', W / 2, 430, 240, C.green, t, 2.9, { out: 3.76 }); say('نهربو!', W / 2, 480, 340, C.ink, t, 3.84);
  }

  // side-scrolling run over felt hills
  function hill(y, amp, wl, col, sc, dark) { g.fillStyle = col; g.beginPath(); g.moveTo(-200, H + 200); for (let x = -200; x <= W + 200; x += 20) g.lineTo(x, y + Math.sin((x + sc) / wl) * amp + Math.sin((x + sc) / wl * 2.3) * amp * .3); g.lineTo(W + 200, H + 200); g.closePath(); g.save(); g.shadowColor = 'rgba(20,12,4,.45)'; g.shadowBlur = 30; g.shadowOffsetY = -8; g.fill(); g.restore(); g.save(); g.clip(); g.globalAlpha = .9; const off = -((sc % 512) + 512) % 512; g.translate(off - 512, 0); g.fillStyle = FIB; g.fillRect(0, 0, W + 1200, H + 200); g.restore(); }
  const FIB = g.createPattern(fibre, 'repeat');
  const gy = (x, sc) => 1390 + Math.sin((x + sc) / 260) * 70 + Math.sin((x + sc) / 260 * 2.3) * 21;
  const CREW = [['on1', 800, 0], ['dr1', 590, .5], ['ha2', 400, .25], ['so1', 240, .75], ['pa2', 80, .1]];
  function run(t, ct) {
    const e = t - 4.8, sc = -(e * 1150 + 120 * e * e) * -1; bg('deep');
    g.save(); cam(1.04 + .05 * Math.sin(ct * 1.6), W / 2, 960, Math.sin(ct * 2.2) * .02);
    put(S.hb, 200 - e * 20, 960, { s: 1.6, r: -.15 + jig(3, t), up: 20 }); // heart moon
    for (let i = 0; i < 16; i++) put(S.dot, ((hash(i) * 1400 - sc * .06) % 1400 + 1400) % 1400 - 150, 120 + hash(i + 20) * 900, { s: .1 + .12 * hash(i + 7 + Math.floor(t * 4)), up: 2 });
    hill(1180, 90, 330, '#36512f', sc * .35); hill(1390, 70, 260, C.green, sc);
    for (let i = 0; i < 18; i++) { const x = i * 80 - sc % 80 - 100; g.strokeStyle = C.butter; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, gy(x, sc) + 34); g.lineTo(x + 40, gy(x + 40, sc) + 34); g.stroke(); } // the stitched road
    CREW.forEach(([n, x0, ph], i) => { const x = x0 + Math.sin(t * 2 + i) * 40 - (1 - outC(e / .5)) * 900, c = ((t / B + ph) % 1 + 1) % 1, up = Math.sin(c * Math.PI), sq = c < .12 || c > .9 ? .14 : -.06; // one hop per beat
      buddy(n, x, gy(x, sc) - 125 - up * 190, { s: .68, r: .2 - c * .4 + .1, sx: 1 + sq, sy: 1 - sq, happy: i % 2 === 0, wide: i % 2, up: 14 + up * 90 }); });
    for (let i = 0; i < 9; i++) { const y = 300 + hash(i) * 1300, x = (((hash(i + 3) * 2400 - e * 4200) % 2400) + 2400) % 2400 - 600; g.strokeStyle = 'rgba(251,248,244,.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 240, y); g.stroke(); }
    hill(1720, 60, 210, '#2b4128', sc * 1.7);
    g.restore();
    say('كل قطعة', W / 2, 350, 220, C.cream, t, 4.9, { gap: .2 }); say('تلوّج على', W / 2, 550, 200, C.cream, t, 5.76, { gap: .2 }); say('بيبي جديد', W / 2, 790, 250, C.butter, t, 6.72, { gap: .24 });
  }

  // zip line down the thread into the new mum's arms
  function zip(t, ct) {
    const e = t - 8.64; bg('blush'); g.save();
    const bump = [0, 1, 2, 3].reduce((a, i) => { const d = e - .86 - i * .38; return a + (d > 0 ? Math.exp(-8 * d) * Math.sin(20 * d) : 0); }, 0);
    cam(1 + .05 * e, W / 2, 960 + bump * 10, -.02 * e);
    string(-120, 560, 1200, 1190, -30, 12, C.cream);
    mum(S.hC, 640, 1620, t, { s: 1.15, wide: e < 2, happy: e >= 2, lx: -1, ly: -1, sq: bump * .12 });
    ['on1', 'dr1', 'so1', 'ha2', 'on3'].forEach((n, i) => { const d = e - .1 - i * .38, k = d / .76; if (d < 0) return;
      if (k < 1) { const u = k * k * .55 + k * .45, x = lerp(-250, 640, u), y = 515 + (x + 120) * .477; string(x, y - 10, x, y + 60, 0, 6, C.green); buddy(n, x, y + 190, { s: .66, r: -.35 + Math.sin(t * 12 + i) * .16, wide: 1, up: 50 }); }
      else { const q = Math.min(1, (k - 1) * 2); buddy(n, 640 + (i - 2) * 135, lerp(1160, 1130 + Math.abs(i - 2) * 50, q) - Math.sin(q * Math.PI) * 120, { s: .5, r: (i - 2) * .16 + jig(i + 4, t), happy: 1, up: 16 }); } });
    for (let i = 0; i < 14; i++) { const d = e - 2; if (d > 0) put([S.hp, S.hb, S.hc][i % 3], 640 + (hash(i) - .5) * 900, 1250 - d * (500 + 600 * hash(i + 4)), { s: .5 * Math.min(1, d * 5), r: Math.sin(t * 5 + i) * .4 }); }
    g.restore();
    say('وين ماشين؟', W / 2, 420, 260, C.green, t, 8.7, { gap: .2, out: 10.5 }); say('قريب تعرفو…', W / 2, 430, 240, C.ink, t, 10.56, { gap: .24 });
  }

  function end(t, ct) {
    const q = t - 11.52; bg('green'); g.save(); cam(1 + .02 * q, W / 2, 960);
    ['on1', 'dr1', 'ha2', 'on3'].forEach((n, i) => { const d = q - .9 - i * .12, k = spr(d * .9); if (d > 0) buddy(n, 180 + i * 240, 2080 - 360 * k + Math.abs(Math.sin(t * TAU / .96 + i)) * -26, { s: .62, r: (i - 1.5) * .08 + jig(i, t), happy: i % 2 === 0, up: 18 }); });
    endcard(q, t, 820); g.restore();
  }

  film(DUR, (t, T) => {
    if (T < 2.88) dark(t, T); else if (T < 4.8) breakout(t, T); else if (T < 8.64) run(t, T); else if (T < 11.52) zip(t, T); else end(t, T);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (T >= 3.84 && T < 4) { g.globalAlpha = 1 - p(T, 3.84, 4); g.fillStyle = '#FFF9E3'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    for (const [a, key] of [[4.8, 'deep'], [8.64, 'blush']]) if (T > a - .28 && T < a) { g.save(); g.beginPath(); g.arc(W / 2, 1100, inC(p(T, a - .28, a - .02)) * 1500, 0, TAU); g.clip(); bg(key); g.restore(); }
    if (T > 11.2 && T < 11.52) { g.save(); g.translate(640, 1400); const k = inC(p(T, 11.2, 11.5)) * 130; g.scale(k, k); g.translate(-24, -22); g.clip(new Path2D(HEART)); g.setTransform(1, 0, 0, 1, 0, 0); bg('green'); g.restore(); }
  });
})();
