// Which mum are you? Four personalities, 125 BPM, viewers comment their number.
(function () {
  const DUR = 15.84, B = .48, A0 = 1.92, L = 2.4, Q = A0 + 4 * L, END = 13.44;
  window.VH_SCENES = [{ name: 'Question', t0: 0, t1: A0 }, ...[1, 2, 3, 4].map(i => ({ name: 'Mum ' + i, t0: A0 + (i - 1) * L, t1: A0 + i * L })), { name: 'Comment', t0: Q, t1: END }, { name: 'Stay tuned', t0: END, t1: DUR }];
  const base = build; build = function () { base(); S.num = felt(260, 260, [{ d: circ(130, 130, 120), c: C.butter, st: C.green, in: 18, b: 8 }]); S.numC = felt(260, 260, [{ d: circ(130, 130, 120), c: C.cream, st: C.green, in: 18, b: 8 }]); S.hB = heart(C.butter, 8, C.green); S.hS = heart(C.sage, 8, C.cream); };
  const beat = t => Math.abs(Math.sin(t * Math.PI / (2 * B))), WHO = ['hP', 'hB', 'hC', 'hS'], KEY = ['blush', 'deep', 'cream', 'butter'];
  const WORDS = [['تشري', 'كل شي!'], ['تخبّي', 'للبيبي الجاي'], ['دبشها مازال', 'بالإيتيكات!'], ['تعطي', 'كل شي!']];
  const badge = (n, x, y, s, t, light) => { put(light ? S.numC : S.num, x, y, { s, r: jig(n + 40, t) * 3, up: 16 }); put(word(String(n), 170, C.green, 'Fraunces', 600), x, y + 56 * s, { ay: BASE, s, up: 3 }); };
  function act(i, t, T) {
    const t0 = A0 + i * L, e = Math.max(0, t - t0), dark = KEY[i] === 'deep'; bg(KEY[i]);
    g.save(); g.translate(W / 2, H / 2); const z = 1 + .03 * (T - t0) + .12 * Math.exp(-9 * (T - t0)); g.scale(z, z); g.translate(-W / 2, -H / 2);
    if (i === 0) { // buys everything: the pile lands on her head, one piece per half beat
      const N = ['on1', 'dr1', 'ha1', 'on3', 'so1', 'dr2', 'pa1', 'ha2'], got = Math.floor(Math.max(0, e - .2) / .24), sway = Math.sin(e * 4);
      mum(S.hP, W / 2 + sway * 14, 1740, t, { s: 1.05, happy: got < 5, wide: got >= 5, sq: (e > .2 ? .06 * Math.exp(-6 * ((e - .2) % .24)) : 0) + Math.min(.12, got * .015), r: sway * .03 });
      N.forEach((n, j) => { const d = e - .2 - j * .24; if (d < -.24) return; const f = d < 0 ? 1 - Math.pow(1 + d / .24, 2) : 0, sq = d >= 0 ? Math.exp(-9 * d) * .2 : 0; put(S[n], W / 2 + (j % 2 ? 46 : -46) + sway * (10 + j * 7), 1370 - j * 64 - f * 1300, { s: .68, r: (hash(j) - .5) * .9 + sway * .02 * j, sx: 1 + sq, sy: 1 - sq, up: 12 + f * 50 }); });
    } else if (i === 1) { // hides everything for the next baby: the doors will not shut
      const push = .25 + .2 * Math.sin(e * TAU / .96);
      g.save(); g.translate(W / 2, 1270); g.scale(.98, .98); put(S.ward, 0, 0, { up: 26 }); ['on2', 'dr1', 'on1', 'pa2', 'ha1', 'on3', 'dr2', 'so1', 'ha2'].forEach((n, j) => put(S[n], -170 + (j % 3) * 170, -250 + Math.floor(j / 3) * 240, { s: .6, r: hash(j + 4) - .5 + Math.sin(t * 20 + j) * .03, up: 6 }));
      for (const q of [-1, 1]) put(S.door, q * 300, -8, { ax: 0, sx: -q * (.95 - push * .9), up: 22 }); g.restore();
      mum(S.hB, 850 - push * 70, 1800, t, { s: .8, r: -.22 - push * .2, lx: -1, happy: push > .3, sq: -push * .1 });
    } else if (i === 2) { // never worn, tags still on: a whole washing line still tagged, and one on herself
      string(-60, 800, W + 60, 800, 0, 10, C.green);
      [['dr2', 190, .3], ['on1', 540, .1], ['dr1', 890, .5]].forEach(([n, x, ph], j) => { const k = spr(e + .1 - j * .12), r = Math.sin(e * 4 + ph * 9) * .06; if (k <= 0) return;
        put(S[n], x, 785, { s: .86 * k, ay: .06, r, up: 18 }); const d = spr(e - .5 - j * .24); if (d > 0) { const a = Math.sin(t * 6 + j) * .18, X = x + 62, Y = 985; string(X - 22, Y - 70, X, Y, 8, 6); put(S.tagS, X, Y - 6, { s: 1.25 * d, ay: .16, r: a, up: 16 }); } });
      const own = spr((e - 1.35) * .9), x0 = W / 2 - 40, y0 = 1740 - beat(t) * 46;
      mum(S.hC, x0, y0, t, { s: 1.3, happy: e < 1.35, wide: e >= 1.35, lx: e >= 1.5 ? 1 : 0, sq: e > 1.35 ? Math.exp(-7 * (e - 1.35)) * .18 : 0 });
      if (own > 0) { const a = -.12 + Math.sin(t * 7) * .16; string(x0 + 150, y0 - 400, x0 + 262, y0 - 320, 10, 8); g.save(); g.translate(x0 + 262, y0 - 325); g.rotate(a); put(S.tagS, 0, 0, { s: 2.2 * own, ay: .2, up: 24 }); g.restore(); }
    } else { // gives everything away
      mum(S.hS, 270, 1680, t, { s: 1.1, happy: 1, r: .1 - .22 * Math.abs(Math.sin(e * Math.PI / .24)), lx: 1 });
      ['on1', 'dr1', 'ha1', 'on3', 'so2', 'dr2', 'pa1', 'ha2', 'on2'].forEach((n, j) => { const d = e - .1 - j * .24; if (d < 0) return; const u = d / .9; put(S[n], 330 + u * 900, 1400 - Math.sin(Math.min(1.2, u) * Math.PI * .8) * 480, { s: .55 + u * .35, r: u * 5 + j, up: 20 + u * 60 }); });
      for (let j = 0; j < 8; j++) { const u = (e * .6 + j / 8) % 1; put(j % 2 ? S.hp : S.hc, 250 + Math.sin(j * 3) * 200, 1300 - u * 400, { s: .5 * Math.sin(u * Math.PI), r: Math.sin(t * 4 + j) * .3 }); }
    }
    g.restore();
    const k = spr(e + .12); badge(i + 1, 175, 330, Math.max(.02, k) * .85, t, KEY[i] === 'butter');
    say(WORDS[i][0], 640, 390, i === 2 ? 165 : 250, dark ? C.cream : C.green, t, t0 - .05); say(WORDS[i][1], W / 2, 650, 250, dark ? C.butter : C.ink, t, t0 + .4, { gap: .16 });
  }
  const POS = [[300, 1030], [780, 1030], [300, 1500], [780, 1500]];
  function four(t, t0, nums) { POS.forEach(([x, y], i) => { const k = spr(t - t0 - i * .24); if (k <= 0) return; mum(S[WHO[i]], x, y + 120 - Math.abs(Math.sin((t + i * .24) * Math.PI / .96)) * 40, t, { s: .9 * Math.max(.02, k), happy: i % 2 === 0, lx: i % 2 ? -1 : 1, ly: -.5 }); if (nums) badge(i + 1, x + 150, y - 190, .5 * Math.max(.02, k), t, 0); }); }
  film(DUR, (t, T) => {
    if (T < A0) { // one big heart keeps turning into the next mum, twice a beat
      bg('green'); const n = Math.floor((t + .22) / .24), q = p((t + .22) % .24, 0, .2), sx = Math.max(.06, Math.abs(Math.cos(Math.PI * q))), z = 1 + .04 * T;
      g.save(); g.translate(W / 2, 1640); g.scale(z * sx, z); mum(S[WHO[(q < .5 ? n + 3 : n) % 4]], 0, -beat(t) * 40, t, { s: 1.85, happy: n % 2 === 0, up: 26 }); g.restore();
      say('إنتِ أناهي', W / 2, 460, 260, C.cream, t, -.3, { gap: .2 }); say('مالأمّهات؟', W / 2, 790, 270, C.butter, t, .48);
    }
    else if (T < Q) act(Math.min(3, Math.floor((T - A0 + 1e-6) / L)), t, T);
    else if (T < END) { bg('blush'); four(t, Q - .1, 1); say('اكتبي رقمك', W / 2, 430, 250, C.green, t, Q - .1, { gap: .2 }); say('في الكومنتار!', W / 2, 660, 220, C.ink, t, Q + .48, { gap: .2 }); }
    else { bg('green'); g.save(); g.translate(W / 2, H / 2); const z = 1 + .02 * (T - END); g.scale(z, z); g.translate(-W / 2, -H / 2); endcard(t - END, t); g.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    [...KEY, 'blush', 'green'].forEach((key, i) => { const a = i < 5 ? A0 + i * L : END; if (T <= a - .22 || T >= a) return; const k = inC(p(T, a - .22, a - .01)); g.save(); if (i % 2) { g.translate(W / 2, 1200); g.scale(k * 130, k * 130); g.translate(-24, -22); g.clip(new Path2D(HEART)); g.setTransform(1, 0, 0, 1, 0, 0); } else { g.beginPath(); g.rect(0, H - H * k, W, H); g.clip(); } bg(key); g.restore(); });
  });
})();
