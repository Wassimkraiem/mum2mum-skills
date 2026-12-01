// Five 4:5 posts, one per second: node render.js snap 0.2 1.2 2.2 3.2 4.2
(function () {
  window.VH_SCENES = ['Tags', 'Wardrobe', 'Pot', 'Mum to mum', 'Stay tuned'].map((name, i) => ({ name, t0: i, t1: i + 1 }));
  const line = (txt, y, size, col, x = W / 2) => say(txt, x, y, size, col, 99, 0);
  const sign = dark => { // small signature; on light grounds it sits on a green felt label
    if (!dark) { const s = S.label || (S.label = felt(430, 110, [{ d: rr(4, 4, 422, 102, 51), c: C.green, st: C.cream, in: 13, b: 6 }])); put(s, W / 2, 1255, { up: 10 }); }
    logo(W / 2 + 2, 1255, dark ? .55 : .46);
  };
  const posts = [
    () => { bg('blush'); string(500, -60, 540, 250, -40, 12, C.cream); string(590, -60, 540, 250, 40, 12, C.cream);
      put(S.on2, 190, 1010, { s: 1.15, r: -.35, up: 18 }); put(S.dr2, 905, 1040, { s: 1.05, r: .4, up: 18 }); put(S.ha2, 950, 240, { s: .8, r: .35 }); put(S.so1, 130, 300, { s: .75, r: -.5 });
      g.save(); g.translate(540, 230); g.rotate(-.05); put(S.tag, 0, 0, { ay: .15, s: .92, up: 34 }); string(-20, -330, 0, 5, -20, 12, C.cream); string(30, -330, 0, 5, 30, 12, C.cream);
      line('شريتها بالفرحة', 350, 94, C.green, 0); line('ومازالت', 510, 135, C.ink, 0); line('بالإيتيكات؟', 665, 122, C.deep, 0); g.restore(); mum(S.hP, 830, 1130, 1, { s: .55, sad: 1, r: -.1 }); sign(0); },
    () => { bg('night'); line('فما شكون', 330, 210, C.cream); line('يستنّى في الظلمة…', 520, 160, C.butter);
      [[540, 800, 1.5], [230, 720, .8], [850, 730, .85], [290, 1010, .9], [800, 1010, .85], [545, 1090, .7], [110, 890, .6], [970, 890, .6]].forEach(([x, y, s], i) => { for (const e of [-1, 1]) { g.fillStyle = C.butter; g.beginPath(); g.ellipse(x + e * 46 * s, y, 33 * s, 42 * s, 0, 0, TAU); g.fill(); const q = [8, 10, -8, 8, -8, 0, 8, -8][i] * s; g.fillStyle = C.ink; g.beginPath(); g.arc(x + e * 46 * s + q, y - 4 * s, 17 * s, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + e * 46 * s + q - 6 * s, y - 11 * s, 5 * s, 0, TAU); g.fill(); } });
      sign(1); },
    () => { bg('deep'); const X = 540, Y = 850, gl = g.createRadialGradient(X, Y - 160, 40, X, Y - 160, 700); gl.addColorStop(0, 'rgba(246,227,161,.6)'); gl.addColorStop(1, 'rgba(246,227,161,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      g.save(); g.translate(X, Y); g.scale(.82, .82); g.translate(-X, -Y);
      for (let i = 0; i < 6; i++) put(i % 2 ? S.fl1 : S.fl2, X - 250 + i * 100, Y + 365, { ay: 1, s: 1.05 + .2 * hash(i), up: 4 });
      put(S.hand, X + 385, Y - 40); put(S.hand, X - 385, Y - 40, { sx: -1 }); put(S.potB, X, Y - 190, { up: 0 }); put(S.on1, X - 150, Y - 250, { s: .6, r: -.4 }); put(S.so2, X + 190, Y - 270, { s: .55, r: .5 }); mum(S.hP, X + 10, Y - 130, 1, { s: .62, happy: 1 });
      put(S.pot, X, Y, { up: 26 }); g.restore(); put(S.lid, 835, 570, { s: .55, r: .45, up: 40 });
      [[190, 590], [270, 480], [130, 460], [900, 700], [960, 600]].forEach(([x, y], i) => put([S.hp, S.hb, S.hc][i % 3], x, y, { s: .45 + .35 * hash(i), r: hash(i + 2) - .5 }));
      line('فما حاجة', 240, 190, C.cream); line('على النار…', 410, 190, C.butter, 480); sign(1); },
    () => { bg('butter'); g.save(); g.translate(540, 840); for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); g.fillStyle = 'rgba(255,250,232,.5)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-130, -1500); g.lineTo(130, -1500); g.fill(); } g.restore();
      line('من ماما', 310, 230, C.green); line('لماما', 540, 260, C.ink); thread([[800, 780], [680, 845], [540, 865], [400, 845], [280, 780]], 1, C.green, 8);
      mum(S.hP, 830, 1000, 1, { s: .95, happy: 1, lx: -1 }); mum(S.hC, 250, 1000, 1, { s: .95, lx: 1 }); buddy('on1', 540, 1010, { s: .68, r: .06, happy: 1, up: 20 }); sign(0); },
    () => { bg('green'); [['on1', 130, 1180, .5], ['dr1', 345, 1240, -.2], ['pa1', 760, 1250, .25], ['on3', 950, 1170, -.45], ['so1', 560, 1270, .1], ['ha2', 90, 130, -.4], ['so2', 985, 140, .5], ['dr2', 560, 30, 3]].forEach(([n, x, y, r], i) => put(S[n], x, y, { s: i < 5 ? .75 : .62, r, up: 16 })); endcard(50.2, 1, 540); },
  ];
  film(5, t => posts[Math.min(4, Math.floor(t))](), .5);
})();
