// A Mum2Mum talking head: footage on T, felt on t. Starter: full frame -> felt patch -> heart -> end card.
(function () {
  const DUR = __DUR__, VID = __VID__, END = VID; // the end card starts when the clip stops
  FOOT.face = [.5, .38]; // set from a still: where the eyes are, as fractions of the frame
  const A = VID * .3, B = VID * .7; // replace with real beat times from words.json
  window.VH_SCENES = [{ name: 'Full', t0: 0, t1: A }, { name: 'Patch', t0: A, t1: B }, { name: 'Heart', t0: B, t1: END }, { name: 'End', t0: END, t1: DUR }];
  film(DUR, (t, T) => {
    if (T >= END) { bg('green'); endcard(t - END, t); return; }
    if (T < A) full(T, 1 + .04 * T / A);
    else if (T < B) { // the card is sewn onto the ground, a garment peeks over its edge, the words take the top
      const k = io(p(T, A, A + .5)) * (1 - io(p(T, B - .35, B))); bg('butter');
      const up = spr(t - A - .5); if (up > 0) buddy('on1', 850, 800 - 60 * up, { s: .5, r: .1 + jig(1, t), happy: 1 });
      patch(T, k); say('من ماما', W / 2, 350, 210, C.green, t, A + .3, { out: B - .5 }); say('لماما', W / 2, 570, 220, C.ink, t, A + .7, { out: B - .5 });
    } else { bg('blush'); const k = spr((t - B) * .9 + .12);
      ['hp', 'hc', 'hb', 'hp'].forEach((n, i) => { const u = (T * .3 + i / 4) % 1; put(S[n], 160 + i * 250, 1700 - u * 1400, { s: .7 * Math.sin(u * Math.PI), r: Math.sin(t * 3 + i) * .3 }); });
      heartCam(T, W / 2, 900, 23 * Math.max(.05, k), jig(2, t) * .6); }
    captions(t, T >= A && T < B ? 1690 : 1500);
  });
})();
