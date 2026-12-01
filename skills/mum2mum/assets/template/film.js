// A Mum2Mum film. t is stepped to 15 per second (objects, words), T is smooth (camera, wipes).
(function () {
  const DUR = __DUR__, END = Math.max(0, DUR - 3);
  window.VH_SCENES = [{ name: 'Opening', t0: 0, t1: END }, { name: 'Stay tuned', t0: END, t1: DUR }];
  film(DUR, (t, T) => {
    if (T >= END) { bg('green'); endcard(t - END, t, H * .48); return; }
    bg('cream'); const d = t - .3, hop = Math.abs(Math.sin(t * Math.PI / .6)) * 70;
    buddy('on1', W / 2 + 170, H * .68, { s: .9 * spr(d), r: jig(1, t), happy: 1 });
    mum(S.hP, W / 2 - 190, H * .78 - hop, t, { s: .7, lx: 1, up: 10 + hop * .12 });
    say('من ماما لماما', W / 2, H * .3, 210, C.green, t, -.3);
  });
})();
