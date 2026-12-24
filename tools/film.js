// Shot list for the start-screen film. film(t) poses everything for second t; returns the scene render flags.
window.film = (() => {
  const { su, sp, an, mp, cam, S, K, bloom, ao, R } = PKL, T = THREE, L = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const eye = (e, l, fov, near = .3) => { cam.fov = fov; cam.near = near; cam.far = 6000; cam.position.set(...e); cam.lookAt(...l); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  const mix = (a, b, k) => a.map((v, i) => L(v, b[i], k));
  const spark = (o, near, look) => { Object.assign(sp.st, { night: 0, per: 0, arcs: 0, sel: -1, real: 1, near, ...o }); sp.look.set(...look); return sp; };
  const hall = (o, open = 1) => { Object.assign(su.st, { night: 0, per: 0, arcs: 0, real: 1, inside: 1, near: 2, ...o }); su.hall.st.open = open; su.hall.st.shaft = 1.5; return su; };
  const SHOTS = [
    [4.6, k => { const e = ss(-.6, 1.3, k), a = L(-2.32, -1.78, e), r = L(620, 520, e); eye([r * Math.sin(a), L(118, 150, e), r * Math.cos(a)], [L(-20, 10, e), 0, L(-20, 10, e)], 46, 4); return spark({}, 0, [0, 0, 0]); }],
    [3.2, k => { eye(mix([-304, 14.5, 3], [-206, 14, 9], k), mix([-180, 6.5, -4], [-90, 6.5, -6], k), 52); return spark({}, 1, [-150, 0, 0]); }],
    [3.6, k => { eye(mix([-169, 1.3, -56], [-167, 2.2, -71], k), mix([-148, 5.2, -92], [-147.5, 4.6, -106], k), 56); return spark({}, 2, [-152, 0, -84]); }],
    [5.8, k => { const q = L(27.5, 33.6, k), e = PKL.way(q, PKL.PJ.sudair.way, PKL.PJ.sudair.slope); PKL.eyeCam(e, e.yaw, e.pitch, L(56, 70, ss(27, 32, q)), .12, 0); return hall({ inside: ss(26.2, 30.5, q), near: q > 31.6 ? 2 : 1 }, ss(27.2, 29.8, q)); }],
    [3.8, k => { eye(mix([-1.1, 1.15, 26], [-1.3, 1.5, 15.5], k), mix([-1, 2.5, 6], [-1.2, 2.7, -4], k), 66, .1); return hall({}); }],
    [2.4, k => { eye(mix([-9.8, 6.6, 26], [-9.8, 5.4, 12], k), mix([-10, 4.2, 6], [-10, 3.6, -8], k), 70, .1); return hall({}); }],
    [5.2, k => { const e = ss(.08, .55, k); Object.assign(an.st, { e, night: ss(.3, .8, k), sel: -1, flash: 1 }); an.scene.userData.bg.uWA.value = 0; const r = L(212, 310, e), y = L(.95, .35, k), p = L(.26, .4, e); eye([r * Math.sin(y) * Math.cos(p), L(6, 27, e) + r * Math.sin(p), 6 + r * Math.cos(y) * Math.cos(p)], [0, L(6, 27, e), 6], 24, 5); return an; }],
    [4.4, k => { const a = L(-1.75, -1.42, k), r = 800; eye([r * Math.sin(a), L(330, 380, k), r * Math.cos(a)], [0, 0, 0], 46, 6); return spark({ real: 0, night: L(.35, .85, k), per: ss(.05, .7, k) }, 0, [0, 0, 0]); }]
  ];
  const total = SHOTS.reduce((a, s) => a + s[0], 0), cuts = []; { let a = 0; for (const s of SHOTS) { cuts.push(+a.toFixed(2)); a += s[0]; } }
  let last = -1;
  const pose = (time, dt) => {
    let a = 0, i = 0; while (i < SHOTS.length - 1 && time >= a + SHOTS[i][0]) a += SHOTS[i++][0];
    const w = SHOTS[i][1]((time - a) / SHOTS[i][0]); if (w !== an) w.scene.userData.bg.uRay.value.copy(cam.matrixWorld).setPosition(0, 0, 0).multiply(cam.projectionMatrixInverse);
    if (w === su) { su.hall.camP.copy(cam.position); su.hall.root.visible = true; } if (w === sp) sp.camP.copy(cam.position);
    if (i !== last) { last = i; if (w === sp) for (let n = 0; n < 6; n++) w.update(.2); }
    w.update(dt); S.scene = w.scene; PKL.comp.passes[0].scene = ao.scene = w.scene;
    const q = w === an ? [3.2, 3] : w === su ? (su.st.near === 2 ? [1.1, 1.4] : [3, 4]) : [[10, 9], [4, 5], [1.6, 2]][sp.st.near]; ao.updateGtaoMaterial({ radius: q[0], distanceExponent: 1.4, thickness: q[1], scale: 1.25, samples: 12 });
    bloom.strength = w === su ? L(.42, .2, su.st.inside) : .3; R.toneMappingExposure = 1.02 + (w === su ? .2 * su.st.inside : 0);
    if (w === su) su.hall.reflect(cam, su.st.inside > .02); PKL.comp.render(); return i;
  };
  return { pose, total, cuts, SHOTS };
})();
