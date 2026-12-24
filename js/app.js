// Kiosk flow: idle -> map -> one unbroken flight into Sudair and through the loading door -> walk inside -> warehouse anatomy -> back to idle after 60 s without touch.
(() => {
  const T = THREE, { clamp, smooth } = PKL.math, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), cv = $('#gl'), lines = $('#lines'), F0 = PKL.sudairFacts;
  const IDLE_AFTER = 60, RESUME_AFTER = 8;
  const S = { view: 'idle', lang: 'en', t: 0, since: 0, W: 1, H: 1, u: 10 };
  const t = () => PKL.text[S.lang], tx = () => P.id === 'spark' ? { ...t(), ...t().spark } : t(), rtl = () => S.lang === 'ar';
  const lerp = (a, b, k) => a + (b - a) * k;

  // ---------- renderer and quality ----------
  const R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02;
  const cam = new T.PerspectiveCamera(24, 1, 5, 4000);
  const rt = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, samples: 4 });
  const comp = new T.EffectComposer(R, rt), rp = new T.RenderPass(new T.Scene(), cam), bloom = new T.UnrealBloomPass(new T.Vector2(2, 2), .42, .5, 1.6);
  class AO extends T.GTAOPass { overrideVisibility() { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.userData.noAO) o.visible = false; }); } }
  const ao = new AO(new T.Scene(), cam, 2, 2); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  comp.addPass(rp); comp.addPass(ao); comp.addPass(bloom); comp.addPass(new T.OutputPass());
  const Q = { tier: 0, auto: true, ms: 16, n: 0, log: [], px: [3.7e6, 2.1e6, 1.1e6] };
  const size = () => {
    const vw = innerWidth, vh = innerHeight, a = vw / vh;
    S.H = vh; S.W = a > .66 ? Math.round(vh * 9 / 16) : vw; // landscape windows show the vertical screen centred
    S.u = S.W / (a > .66 || S.W > 480 ? 108 : 78);
    app.style.width = S.W + 'px'; app.style.height = S.H + 'px'; app.style.setProperty('--u', S.u + 'px');
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(Q.px[Q.tier] / (S.W * S.H)));
    R.setPixelRatio(dpr); R.setSize(S.W, S.H, false); comp.setPixelRatio(dpr); comp.setSize(S.W, S.H);
    bloom.resolution.set(S.W, S.H); cam.aspect = S.W / S.H; lines.setAttribute('viewBox', `0 0 ${S.W} ${S.H}`);
  };
  const setTier = n => { Q.tier = clamp(n, 0, 2); Q.n = 0; Q.log = []; ao.enabled = Q.tier < 2; [an, su, mp, sp].forEach(m => { const k = m.scene.userData.key; k.castShadow = Q.tier < 2; const s = Q.tier ? 2048 : 4096; if (k.shadow.mapSize.x !== s) { k.shadow.mapSize.set(s, s); k.shadow.map?.dispose(); k.shadow.map = null; } }); size(); };

  // ---------- worlds ----------
  const an = PKL.anatomy(R), su = PKL.sudair(R), mp = PKL.map(R), sp = PKL.spark(R);

  // ---------- camera rig: every view gives a base pose, touch adds an offset that can melt away ----------
  const off = { yaw: 0, pitch: 0, zoom: 1, vy: 0, vp: 0 }, pose = { x: 0, y: 0, z: 0, r: 200, yaw: 0, pitch: .4, fov: 24, sx: 0, sy: 0 };
  const applyCam = (p, lim) => {
    const yaw = p.yaw + off.yaw, pitch = clamp(p.pitch + off.pitch, lim[0], lim[1]), r = p.r * off.zoom * Math.max(1, .5625 / cam.aspect);
    cam.fov = p.fov; cam.position.set(p.x + r * Math.sin(yaw) * Math.cos(pitch), p.y + r * Math.sin(pitch), p.z + r * Math.cos(yaw) * Math.cos(pitch));
    cam.lookAt(p.x, p.y, p.z); cam.near = r * .04; cam.far = r + 2500;
    cam.setViewOffset(S.W, S.H, p.sx * S.W, p.sy * S.H, S.W, S.H); cam.updateMatrixWorld();
    return r;
  };

  // free eye for the street and the walk inside
  const eyeCam = (e, yaw, pitch, fov, near, sy = 0) => {
    cam.fov = fov; cam.position.set(e.x, e.y, e.z); cam.lookAt(e.x + Math.sin(yaw) * Math.cos(pitch), e.y + Math.sin(pitch), e.z + Math.cos(yaw) * Math.cos(pitch));
    cam.near = near; cam.far = 5000; cam.setViewOffset(S.W, S.H, 0, sy * S.H, S.W, S.H); cam.updateMatrixWorld();
  };

  // ---------- start film ----------
  const film = $('#film'), say = $('#say'), Fm = { ok: false, n: -2, ask: 0 };
  film.addEventListener('playing', () => { Fm.ok = true; app.classList.remove('nofilm'); });
  const noFilm = () => { Fm.ok = false; app.classList.add('nofilm'); }; film.addEventListener('error', noFilm); // the live 3D idle takes over
  const ask = on => { Fm.ask = on ? 12 : 0; $('#v-idle').classList.toggle('asking', !!on); };
  const filmStep = dt => {
    if (Fm.ask > 0 && (Fm.ask -= dt) <= 0) ask(false);
    if (!Fm.ok && (Fm.wait = (Fm.wait || 0) + dt) > 3 && !app.classList.contains('nofilm')) { app.classList.add('nofilm'); if (!film.error) film.play().catch(() => {}); } // until the film plays, show the live 3D
    if (Fm.ok && film.paused && !document.hidden) film.play().catch(noFilm);
    const c = Fm.ok ? film.currentTime : S.t % 33, n = PKL.filmTitles.findIndex(q => c >= q[0] && c < q[1]); if (n === Fm.n) return; Fm.n = n;
    if (n < 0) { say.className = 'out'; return; } const q = PKL.filmTitles[n]; say.className = ''; say.innerHTML = `<p class="en"><span>${q[2]}</span></p><p class="ar" lang="ar" dir="rtl"><span>${q[3]}</span></p>`; void say.offsetWidth; say.className = 'in';
  };

  // ---------- idle ----------
  const idlePose = time => {
    const T0 = 24, k = time % T0;
    const e = smooth(2.5, 8.5, k) * (1 - smooth(13.5, 18.5, k)), night = smooth(10, 16, k) * (1 - smooth(22, 24, k));
    an.st.e = e; an.st.night = night; an.st.sel = -1; an.st.flash = 1;
    const B = an.scene.userData.bg, ar = Math.floor(time / T0) % 2 === 1; // the word behind the building: English one loop, Arabic the next
    B.uW.value = PKL.words[ar ? 1 : 0]; B.uWA.value = smooth(0, 1.2, k) * (1 - smooth(23, 24, k)) * (1 - .45 * smooth(.35, .9, e)); B.uWP.value.set(.5, 1 - (.255 - .02 * e) , 1.02, 1.02 * .5 * S.W / S.H);
    return { x: 0, y: lerp(4, 27, e), z: 6, r: lerp(196, 306, e), yaw: .62 * Math.sin(time * 6.283 / 48 + .9), pitch: lerp(.3, .4, e), fov: 24, sx: 0, sy: lerp(.035, .075, e) };
  };

  // ---------- warehouse ----------
  const W = { e: 0, to: 0, drag: false, t: 0, touched: false };
  const whPose = dt => {
    W.t += dt;
    if (!W.touched) { const k = W.t; if (k > 7) { W.to = 1; W.touched = true; } else W.to = k > 1.2 && k < 2.6 ? .16 : k > 3.6 && k < 5 ? .16 : 0; }
    if (!W.drag) W.e += (W.to - W.e) * (1 - Math.exp(-dt * 2.6));
    if (Math.abs(W.to - W.e) < .002 && !W.drag) W.e = W.to;
    const e = W.e, d = rtl() ? -1 : 1, s = smooth(.55, 1, e);
    an.st.e = e; an.st.flash = 1; an.st.sel = e > .8 ? an.st.sel : -1; an.scene.userData.bg.uWA.value = 0; an.st.night += ((an.st.sel === 4 ? .8 : .12) - an.st.night) * Math.min(1, dt * 2);
    return { x: 0, y: lerp(4, 25, e), z: 7, r: lerp(204, 312, e), yaw: d * .6 + .05 * Math.sin(W.t * .4), pitch: lerp(.36, .4, e), fov: 24, sx: -d * .1 * s, sy: lerp(.08, .105, e) };
  };

  // ---------- Sudair flight ----------
  const P = { id: 'sudair', t: 0, play: true, stop: -1, hold: 0 };
  const J = () => PJ[P.id];
  // time, target x y z, distance, yaw, pitch, night
  const KEY = [
    [0, 0, 0, 40, 980, -1.15, .62, 0], [3.5, 0, 0, 24, 700, -.66, .5, 0], [7, -4, 0, 14, 600, -.36, .5, 0],
    [10, 0, 0, 18, 870, .02, .92, 0], [14, 0, 0, 14, 840, .3, .9, 0],
    [17, 6, 0, -50, 1010, .16, .62, .2], [21, 10, 0, -45, 960, .26, .58, .4]
  ];
  const cr = (a, b, c, d, k) => { const m1 = (c - a) / 2, m2 = (d - b) / 2, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * b + (k3 - 2 * k2 + k) * m1 + (3 * k2 - 2 * k3) * c + (k3 - k2) * m2; };
  const flight = (time, KEY = J().key) => {
    let i = KEY.findIndex((k, n) => n && time <= k[0]) - 1; if (i < 0) i = KEY.length - 2;
    const A = KEY[Math.max(0, i - 1)], B = KEY[i], C = KEY[i + 1], D = KEY[Math.min(KEY.length - 1, i + 2)], k = clamp((time - B[0]) / (C[0] - B[0]));
    const v = [1, 2, 3, 4, 5, 6, 7].map(n => n === 4 ? Math.exp(cr(...[A, B, C, D].map(q => Math.log(q[4])), k)) : cr(A[n], B[n], C[n], D[n], k));
    return { x: v[0], y: v[1], z: v[2], r: v[3], yaw: v[4], pitch: v[5], night: clamp(v[6]) };
  };
  // from the sky to the street, through the loading door and into the hall: time, eye, look
  const orb = (x, y, z, r, yaw, pitch) => [x + r * Math.sin(yaw) * Math.cos(pitch), y + r * Math.sin(pitch), z + r * Math.cos(yaw) * Math.cos(pitch), x, y, z];
  const WAY = [
    [21, ...orb(10, 0, -45, 960, .26, .58)], [23, ...orb(8, 3, 20, 330, .5, .42)], [25, 58, 26, 104, 8, 5, 36], [27, 33, 6.4, 60, 9, 4.6, 38], [28.6, 26, 3.5, 45, 6, 3.2, 37.6],
    [30, 18.5, 2.7, 38.4, 0, 2.9, 37.5], [31.3, 11.4, 2.45, 37.5, -6, 3.2, 37.4], [32.8, 4.4, 2.35, 37.2, -7.5, 3.6, 36.6], [34.6, -.4, 2.3, 34.8, -4.6, 3.1, 24], [36.5, -1.2, 2.24, 30, -1.2, 3, 8]
  ];
  const slopes = WAY => WAY.map((w, i) => w.map((q, n) => { // monotone cubic, so the camera never overshoots a wall
    const a = WAY[i - 1], c = WAY[i + 1]; if (!n) return 0; if (!a) return (c[n] - q) / (c[0] - w[0]) * .35; if (!c) return 0;
    const h0 = w[0] - a[0], h1 = c[0] - w[0], d0 = (q - a[n]) / h0, d1 = (c[n] - q) / h1; if (d0 * d1 <= 0) return 0; const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / d0 + w2 / d1);
  }));
  const way = (time, WAY = J().way, slope = J().slope) => {
    let i = 0; while (i < WAY.length - 2 && time > WAY[i + 1][0]) i++; const a = WAY[i], c = WAY[i + 1], h = c[0] - a[0], k = clamp((time - a[0]) / h), k2 = k * k, k3 = k2 * k;
    const v = [1, 2, 3, 4, 5, 6].map(n => (2 * k3 - 3 * k2 + 1) * a[n] + (k3 - 2 * k2 + k) * h * slope[i][n] + (3 * k2 - 2 * k3) * c[n] + (k3 - k2) * h * slope[i + 1][n]);
    const dx = v[3] - v[0], dy = v[4] - v[1], dz = v[5] - v[2]; return { x: v[0], y: v[1], z: v[2], yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
  };
  // Spark: the same kind of flight, then a stop per unit type, then down to the street in front of block B
  const SKEY = [
    [0, 0, 0, 10, 1560, -2.15, .46, 0], [3.5, 0, 0, 0, 1340, -1.82, .46, 0], [7, -10, 0, 0, 1240, -1.5, .5, 0],
    [10, 0, 0, 0, 1420, -1.5, .86, 0], [14, 0, 0, 0, 1430, -1.4, .84, 0], [17, 130, 0, -20, 1500, -1.3, .6, .22], [21, 130, 0, -20, 1420, -1.42, .62, .38]
  ];
  const SWAY = [
    [41, ...orb(-40, 0, 0, 1000, -1.5, .6)], [43.8, -430, 170, 60, -140, 5, -60], [46.4, -262, 60, 26, -146, 6, -86], [48.6, -196, 26, -22, -145, 6, -92], [50.6, -169, 11.5, -46, -143, 6, -96], [53, -166.5, 2.6, -52, -144, 4.9, -92]
  ];
  // where the camera goes for each type: target x z, distance, yaw, pitch
  const TYPE_CAM = [[-150, 0, 1010, -1.5, .66], [-60, 0, 1000, -1.42, .72], [130, 60, 830, -1.36, .74], [118, -128, 640, -1.3, .62]];
  const U = { x: 0, z: 0, r: 1400, yaw: -1.4, pitch: .6 };
  const PJ = {
    sudair: { w: su, len: 36.5, stops: [0, 7, 14, 21], from: 21, key: KEY, way: WAY, slope: slopes(WAY), f: F0 },
    spark: { w: sp, len: 53, stops: [0, 7, 14, 21, 41], from: 41, key: SKEY, way: SWAY, slope: slopes(SWAY), f: PKL.sparkFacts }
  };
  const world = (real, open, inside, near, shaft = 1) => { Object.assign(su.st, { real, inside, near }); su.hall.st.open = open; su.hall.st.shaft = shaft; };
  const FOV_IN = 72;
  const flyIn = () => {
    const q = P.t, e = way(q); world(smooth(20.8, 24.4, q), smooth(26.4, 29.4, q), smooth(26.2, 30.5, q), q > 31.6 ? 2 : q > 23.4 ? 1 : 0);
    su.st.night = .4 * (1 - smooth(20.8, 23.6, q)); su.st.per = 0; su.st.arcs = 1 - smooth(20.6, 21.8, q);
    eyeCam(e, e.yaw + off.yaw, clamp(e.pitch - off.pitch, -1.2, 1.2), q < 27 ? lerp(40, 56, smooth(21, 27, q)) : lerp(56, FOV_IN, smooth(27, 32, q)), clamp(e.y * .05, .12, 40), lerp(.07, 0, smooth(24, 31, q)));
    if (q >= J().len && P.play && !ptr.size) enter(e);
  };

  // ---------- walking inside ----------
  const K = { x: 0, z: 0, yaw: Math.PI, pitch: 0, v: 0, path: [], goal: -1, look: false, seen: new Set(), rest: 0, vy: 0, vp: 0, mark: 0 };
  const EYE = 2.24;
  const enter = e => { Object.assign(K, { x: e.x, z: e.z, yaw: e.yaw, pitch: e.pitch, v: 0, path: [], goal: -1, look: false, rest: 0, vy: 0, vp: 0, mark: 0 }); K.seen.clear(); S.view = 'in'; S.t = 0; S.since = 0; ptr.clear(); inKey = ''; Object.assign(off, { yaw: 0, pitch: 0, zoom: 1, vy: 0, vp: 0 }); $$('.view').forEach(q => q.classList.toggle('on', q.id === 'v-in')); };
  const walkTo = (x, z, goal = -1) => { const p = su.hall.route(K.x, K.z, x, z); K.path = p; K.goal = goal; K.look = goal >= 0; K.free = false; K.rest = 0; K.vy = K.vp = 0; if (p.length) { const e = p[p.length - 1]; K.mx = e[0]; K.mz = e[1]; K.mark = goal < 0 ? 1 : 0; } inKey = ''; };
  const turn = (yaw, pitch, dt, k) => { const d = Math.atan2(Math.sin(yaw - K.yaw), Math.cos(yaw - K.yaw)), f = 1 - Math.exp(-dt * k); K.yaw += clamp(d * f, -dt * 1.5, dt * 1.5); K.pitch += (pitch - K.pitch) * f; };
  const inPose = dt => {
    K.rest += dt; K.mark = Math.max(0, K.mark - dt * .55); const pts = su.hall.points;
    if (K.path.length) {
      let left = 0, a = [K.x, K.z]; for (const p of K.path) { left += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; }
      K.v += (Math.min(3.1, .35 + left * 1.5) - K.v) * Math.min(1, dt * 2.2); let go = K.v * dt;
      while (go > 0 && K.path.length) { const [x, z] = K.path[0], d = Math.hypot(x - K.x, z - K.z); if (d <= go) { K.x = x; K.z = z; K.path.shift(); go -= d; } else { K.x += (x - K.x) / d * go; K.z += (z - K.z) / d * go; go = 0; } }
      if (!K.free && K.path.length && left > (K.look ? 3 : .8)) { const n = K.path[0], m = Math.hypot(n[0] - K.x, n[1] - K.z) < 1.6 && K.path[1] || n; turn(Math.atan2(m[0] - K.x, m[1] - K.z), .02, dt, 2.4); }
      K.rest = 0;
    } else K.v = 0;
    if (K.goal >= 0 && !K.free) { const l = pts[K.goal].look, d = Math.hypot(l[0] - K.x, l[2] - K.z), s = pts[K.goal].stand; if (Math.hypot(s[0] - K.x, s[1] - K.z) < 3.2 || !K.path.length) turn(Math.atan2(l[0] - K.x, l[2] - K.z), Math.atan2(l[1] - EYE, d), dt, 2); }
    if (K.goal >= 0 && !K.path.length) K.seen.add(K.goal);
    if (!ptr.size) { K.yaw += K.vy * dt; K.vy *= Math.exp(-dt * 5); if (S.since > 10 && K.rest > 7.5) { const n = pts.findIndex((_, i) => !K.seen.has(i)); if (n >= 0) walkPoint(n); } }
    world(1, 1, 1, 2); su.st.night = su.st.per = su.st.arcs = 0; K.y = EYE; eyeCam(K, K.yaw, K.pitch, FOV_IN, .12, -.02);
  };
  const walkPoint = i => walkTo(...su.hall.points[i].stand, i);
  const prPose = dt => {
    const LEN = J().len, STOPS = J().stops; if (P.play) P.t = Math.min(LEN, P.t + dt);
    else if (!ptr.size && (P.hold += dt) > RESUME_AFTER) { P.play = true; }
    if (P.play) { const k = 1 - Math.exp(-dt * 2.2); off.yaw -= off.yaw * k; off.pitch -= off.pitch * k; off.zoom += (1 - off.zoom) * k; }
    const s = STOPS.findLastIndex(a => P.t >= a), end = P.t >= LEN ? P.after = (P.after || 0) + dt : P.after = 0;
    if (s !== P.stop) { P.stop = s; drawStop(); }
    if (P.id === 'spark') return sparkPose(dt);
    if (P.t > 21) { flyIn(); return null; }
    const f = flight(P.t), hi = P.high = Math.max(0, (P.high || 0) - dt / 3.2), h3 = hi * hi * hi; f.r *= 1 + 2.4 * h3; f.pitch += .75 * h3; f.fov = 40; f.sx = 0; f.sy = .1 - .03 * smooth(14, 17, P.t);
    world(0, 0, 0, 0); su.st.night = f.night; su.st.per = smooth(7.5, 11, P.t) * (1 - smooth(20, 22.5, P.t)); su.st.arcs = smooth(14.5, 18.5, P.t) * (1 - smooth(20.6, 21.8, P.t));
    return f;
  };
  const sparkPose = dt => {
    const q = P.t, s = sp.st, hi = P.high = Math.max(0, (P.high || 0) - dt / 3.2), h3 = hi * hi * hi;
    s.night = q > 21 ? .38 * (1 - smooth(21, 24, q)) : 0; s.per = smooth(7.5, 11, q) * (1 - smooth(20, 22, q)); s.arcs = smooth(14.5, 18.5, q) * (1 - smooth(20.6, 21.8, q)); s.sel = q > 21 && q < 41 ? Math.min(3, (q - 21) / 5 | 0) : -1; s.real = smooth(41.5, 45.5, q); s.near = q > 50 ? 2 : q > 46 ? 1 : 0;
    if (q <= 21) { const f = flight(q); s.night = f.night; Object.assign(U, { x: f.x, z: f.z, r: f.r, yaw: f.yaw, pitch: f.pitch }); P.dyn = false; f.r *= 1 + 2 * h3; f.pitch += .8 * h3; f.fov = 40; f.sx = 0; f.sy = .03 + .075 * smooth(6, 9, q) - .035 * smooth(14, 17, q); return f; }
    if (q < 41) { const g = TYPE_CAM[s.sel], k = 1 - Math.exp(-dt * 1.7); U.x += (g[0] - U.x) * k; U.z += (g[1] - U.z) * k; U.r += (g[2] - U.r) * k; U.yaw += (g[3] + .1 * Math.sin(S.t * .3) - U.yaw) * k; U.pitch += (g[4] - U.pitch) * k; P.dyn = false; return { x: U.x, y: 4, z: U.z, r: U.r, yaw: U.yaw, pitch: U.pitch, fov: 40, sx: 0, sy: .1 }; }
    if (!P.dyn) { P.dyn = true; P.t = 41.001; const c = cam.position, e = PJ.spark; e.way = [[41, c.x, c.y, c.z, U.x, 0, U.z], ...SWAY.slice(1)]; e.slope = slopes(e.way); off.yaw = off.pitch = 0; off.zoom = 1; }
    const e = way(q), a = P.after || 0; sp.look.set(e.x + 30 * Math.sin(e.yaw), 0, e.z + 30 * Math.cos(e.yaw)); if (q > 49) sp.look.set(-150, 0, -84);
    eyeCam(e, e.yaw + off.yaw + .07 * Math.sin(a * .22), clamp(e.pitch - off.pitch, -.6, 1), lerp(40, 60, smooth(43, 52, q)), clamp(e.y * .05, .25, 40), lerp(.1, -.02, smooth(43, 51, q))); return null;
  };
  const mapPose = dt => {
    const p = { x: 1.5, y: 0, z: 0, r: 368, yaw: .1 * Math.sin(S.t * .25), pitch: 1.02, fov: 30, sx: 0, sy: .125 }, d = S.dive; if (!d) return p;
    d.t = Math.min(1, d.t + dt / 1.5); const k = d.t * d.t * (3 - 2 * d.t), g = mp.pins.find(q => q.q.id === d.id).top; p.x = lerp(p.x, g.x, Math.min(1, k * 1.5)); p.z = lerp(p.z, g.z, Math.min(1, k * 1.5)); p.r = 368 * Math.pow(.09, k * k); p.pitch = lerp(1.02, 1.35, k); p.sy *= 1 - k; return p;
  };
  const dive = (id, at = 0) => { if (busy) return; busy = true; S.dive = { t: 0, id, at }; $('#v-map').classList.remove('on'); };

  // ---------- screens ----------
  const I = {
    back: '<svg class="flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    fwd: '<svg class="flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    imgx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 17l5-5 4 4 3-3 4 4"/></svg>'
  };
  const foot = mid => `<div class="foot"><button class="t" data-go="back">${I.back}${t().back}</button>${mid || ''}<button class="t" data-go="lang" lang="${rtl() ? 'en' : 'ar'}">${t().lang}</button></div>`;
  const draw = () => {
    const x = t(), y = tx(), F = J().f, L = S.lang; app.lang = L; app.dir = rtl() ? 'rtl' : 'ltr';
    $('#v-map').innerHTML = PKL.projects.map(q => `<div class="pin ${q.live ? 'live' : ''}" data-pin="${q.id}">${q[L][0]}</div>`).join('') +
      `<div class="head"><h2>${x.mapTitle}</h2></div><div class="slices">${PKL.projects.map(q => `<button class="slice ${q.live ? 'live' : ''}" data-project="${q.id}"><img src="${q.img}" alt="" draggable="false"><div><b>${q[L][0]}</b><span>${q.live ? q[L][1] : x.next}</span></div></button>`).join('')}</div><div class="base"><button class="btn wide" data-go="inside">${x.openWh}${I.fwd}</button></div>` + foot();
    $('#v-project').innerHTML = `${[0, 1, 2].map(i => `<div class="tag" data-end="${i}">${y.places[i]}</div>`).join('')}<div class="head in"></div><div class="data in"></div><div class="steps ${y.steps.length > 4 ? 'five' : ''}">${y.steps.map((s, i) => `<button data-stop="${i}"><u><i></i></u>${s}</button>`).join('')}</div>` + foot(`<small>${x.illus}</small>`);
    $('#v-wh').innerHTML = `${x.layers.map((l, i) => `<button class="lay" data-layer="${i}">${l[0]}</button>`).join('')}<div class="data in"></div>` + foot(`<button class="btn go" data-go="pull"></button>`);
    $('#v-in').innerHTML = `<small class="note">${x.illusIn}</small>${x.points.map((p, i) => `<button class="spot" data-point="${i}"><i></i><span>${p[0]}</span></button>`).join('')}<div class="data in"></div><div class="steps five">${x.points.map((p, i) => `<button data-point="${i}"><u><i></i></u>${p[0]}</button>`).join('')}</div>` + foot(`<button class="btn go" data-go="wh">${x.built}</button>`); inKey = '';
    $('#v-photos').innerHTML = `<div class="reel" dir="ltr">${F.photos.map(p => `<img src="${p}" alt="${y.arrival[0]}" draggable="false">`).join('')}</div><div class="foot"><button class="btn" data-go="close">${I.back}${x.close}</button><span style="display:flex"><button class="btn" data-go="prev" aria-label="${x.prev}">${I.back}</button><button class="btn go" data-go="nextp" aria-label="${x.nextp}">${I.fwd}</button></span></div>`;
    P.stop = -1; whKey = ''; S.view === 'project' && (P.stop = J().stops.findLastIndex(a => P.t >= a), drawStop());
  };
  let cnt = 0;
  const drawStop = () => {
    const x = tx(), F = J().f, spk = P.id === 'spark', chk = PKL.review && F.landDraft ? `&zwnj; <em>${x.confirm}</em>` : '', i = P.stop;
    $('#v-project .head').innerHTML = `<div><h2>${(spk ? [x.arrival[0], x.scale, x.loc, x.unitsTitle, x.inside[0]] : [x.arrival[0], x.scale, x.loc, x.inside[0]])[i]}</h2>${i === 0 ? `<p>${x.arrival[1]}</p>${spk ? `<b class="chip">${x.tag}</b>` : ''}` : i === (spk ? 4 : 3) ? `<p>${x.inside[1]}</p>` : ''}</div>`; tyKey = '';
    $('#v-project .data').innerHTML = [
      () => `<div class="thumbs">${F.photos.map((p, k) => `<button data-photo="${k}" aria-label="${x.photos}"><img src="${p}" alt="" draggable="false"></button>`).join('')}</div>`,
      () => `<div class="num huge" id="n1">0</div><div class="cap">${x.sqm} ${x.land}${chk}</div><div class="pair"><div><div class="num" id="n2">0</div><div class="cap">${x.units}</div></div><ul>${x.feats.map(f => `<li>${f}</li>`).join('')}</ul></div>`,
      () => `<div class="trio">${x.places.map((p, k) => `<div><span class="num">${F.km[k]}</span><small>${x.km}</small><div class="cap">${p}</div></div>`).join('')}</div>`,
      () => spk ? `<div class="kinds">${x.types.map((q, k) => `<button data-kind="${k}">${q[0]}</button>`).join('')}</div><div class="kind"></div>` : '',
      () => `<button class="btn go wide" data-go="inside">${x.openWh}${I.fwd}</button>`
    ][i](); cnt = 0;
  };
  let tyKey = '';
  const drawKind = k => {
    const x = tx(), q = x.types[k], key = k + S.lang; if (key === tyKey || !q) return; tyKey = key;
    $('#v-project .kind').innerHTML = `<div class="in"><div class="num" dir="${rtl() ? 'rtl' : 'ltr'}">${q[1]}</div><span class="cap">${x.sqm}</span></div><b>${q[2]}</b><p>${q[3]}</p>`;
    $$('#v-project [data-kind]').forEach((b, i) => b.classList.toggle('on', i === k));
  };
  let inKey = '';
  const drawIn = () => {
    const x = t(), k = K.goal >= 0 ? K.goal : -1, key = `${k}${S.lang}`; if (key === inKey) return; inKey = key;
    $('#v-in .data').innerHTML = k < 0 ? `<h2>${x.walk[0]}</h2><p>${x.walk[1]}</p>` : `<h2>${x.points[k][0]}</h2><p>${x.points[k][1]}</p>`;
  };
  let whKey = '';
  const drawWh = () => {
    const x = t(), open = W.e > .8, s = an.st.sel, key = `${open}${s}${S.lang}`; if (key === whKey) return; whKey = key;
    $('#v-wh .data').innerHTML = !open ? `<div class="pull"><svg viewBox="0 0 36 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><g><path d="M8 20l10-10 10 10M8 34l10-10 10 10"/></g></svg><h2>${x.pull}</h2></div>`
      : s < 0 ? `<h2>${x.pulled[0]}</h2><p>${x.pulled[1]}</p>` : `<h2>${x.layers[s][0]}</h2><p>${x.layers[s][1]}</p>`;
    $('#v-wh [data-go=pull]').textContent = open ? x.rebuild : x.doPull;
    $$('.lay').forEach((b, i) => { b.classList.toggle('on', i === s); b.style.opacity = open ? 1 : 0; b.style.visibility = open ? 'visible' : 'hidden'; });
  };

  let busy = false, from = 'map';
  const show = (v, at = 0, id) => {
    if (v === 'project' && id && id !== P.id) { P.id = id; draw(); }
    S.view = v; S.t = 0; Object.assign(off, { yaw: 0, pitch: 0, zoom: 1, vy: 0, vp: 0 }); ptr.clear(); lines.innerHTML = '';
    app.classList.toggle('idle', v === 'idle'); $('#v-photos').classList.remove('on');
    if (v === 'idle') { app.lang = 'en'; app.dir = 'ltr'; ask(false); if (film.readyState) { film.currentTime = 0; film.play().catch(noFilm); } } else film.pause();
    if (v === 'project') { Object.assign(P, { t: at, play: true, stop: -1, hold: 0, after: 0, high: at ? 0 : 1, dyn: false }); }
    if (v === 'in') { S.view = 'in'; inKey = ''; }
    if (v === 'wh') { Object.assign(W, { e: 0, to: 0, drag: false, t: 0, touched: false }); an.st.sel = -1; an.st.night = .3; whKey = ''; }
    $$('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  };
  const go = (v, at) => {
    if (busy) return; busy = true; const w = $('#wipe'); w.className = 'in';
    setTimeout(() => { show(v, at); w.className = 'out'; setTimeout(() => { w.className = ''; busy = false; }, 520); }, 440);
  };
  // from the Spark street to the walkable interior, which is modelled in Sudair unit A-11
  const goIn = () => { if (busy) return; busy = true; const w = $('#wipe'); w.className = 'in'; setTimeout(() => { P.id = 'sudair'; draw(); show('project', 27.2); w.className = 'out'; setTimeout(() => { w.className = ''; busy = false; }, 520); }, 440); };
  const act = {
    back: () => S.view === 'wh' ? go(from) : S.view === 'in' ? go('map') : go(S.view === 'project' ? 'map' : 'idle'),
    lang: () => { S.lang = rtl() ? 'en' : 'ar'; draw(); }, wh: () => { from = S.view; go('wh'); }, inside: () => S.view === 'project' ? goIn() : dive('sudair', 21.6),
    photos: (k = 0) => { setTimeout(() => $('.reel').scrollTo(k * $('.reel').clientWidth, 0)); $('#v-photos').classList.add('on'); P.play = false; P.hold = -9999; }, close: () => { $('#v-photos').classList.remove('on'); P.play = true; P.hold = 0; },
    prev: () => reel(-1), nextp: () => reel(1),
    pull: () => { W.touched = true; an.st.sel = -1; W.to = W.e > .5 ? 0 : 1; }
  };
  const reel = d => { const e = $('.reel'), n = J().f.photos.length, i = (Math.round(e.scrollLeft / e.clientWidth) + d + n) % n; e.scrollTo({ left: i * e.clientWidth, behavior: 'smooth' }); };
  const pick = i => { an.st.sel = an.st.sel === i ? -1 : i; };
  app.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (S.view === 'idle' && !(b && (b.dataset.start || b.id === 'logo' || b.dataset.staff))) { if (!busy) ask(true); return; } if (!b) return; const d = b.dataset;
    if (d.start) { S.lang = d.start; draw(); go('map'); }
    else if (d.go) act[d.go]();
    else if (d.project) { if (PKL.projects.find(q => q.id === d.project).live) dive(d.project); }
    else if (d.stop) { P.t = J().stops[+d.stop] + .01; P.play = true; P.hold = 0; P.high = 0; }
    else if (d.kind) { P.t = 21 + 5 * d.kind + .01; P.play = false; P.hold = -4; }
    else if (d.point) walkPoint(+d.point);
    else if (d.photo) act.photos(+d.photo);
    else if (d.layer) pick(+d.layer);
    else if (b.id === 'logo') { taps = taps.filter(x => performance.now() - x < 2500); taps.push(performance.now()); if (taps.length > 4) { taps = []; staff(true); } }
    else if (d.staff) staffAct(d.staff);
  });

  // ---------- touch ----------
  const ptr = new Map(); let g0 = null;
  const wake = () => { S.since = 0; };
  addEventListener('pointerdown', wake, true); addEventListener('pointermove', ev => { if (ev.buttons || ev.pointerType === 'touch') wake(); }, true);
  addEventListener('contextmenu', ev => ev.preventDefault());
  cv.addEventListener('pointerdown', ev => {
    cv.setPointerCapture?.(ev.pointerId); ptr.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (ptr.size === 1) g0 = { x: ev.clientX, y: ev.clientY, axis: null, moved: 0, e: W.e }; else g0.moved = 99;
    off.vy = off.vp = 0;
  });
  cv.addEventListener('pointermove', ev => {
    const p = ptr.get(ev.pointerId); if (!p || !g0) return;
    const dx = ev.clientX - p.x, dy = ev.clientY - p.y;
    if (ptr.size === 2) {
      const [a, b] = [...ptr.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y); p.x = ev.clientX; p.y = ev.clientY; const d1 = Math.hypot(a.x - b.x, a.y - b.y);
      if (S.view === 'in') { if (Math.abs(d1 - d0) > 1) stepFwd((d1 - d0) / S.W * 14); return; }
      if (d0 > 8 && d1 > 8) off.zoom = clamp(off.zoom * d0 / d1, .45, 1.35); pause(); return;
    }
    p.x = ev.clientX; p.y = ev.clientY; g0.moved += Math.abs(dx) + Math.abs(dy); if (g0.moved < 8) return;
    const kx = 3.2 / S.W, ky = 2.2 / S.H;
    if (S.view === 'wh') {
      g0.axis ||= Math.abs(ev.clientY - g0.y) > Math.abs(ev.clientX - g0.x) ? 'y' : 'x';
      if (g0.axis === 'y') { W.touched = W.drag = true; W.e = clamp(W.e - dy / (S.H * .42)); W.v = -dy; }
      else { off.yaw -= dx * kx; off.vy = -dx * kx * 40; }
    } else if (S.view === 'project') { pause(); off.yaw -= dx * kx; off.pitch += dy * ky; off.vy = -dx * kx * 40; }
    else if (S.view === 'in') { K.free = true; K.rest = 0; K.yaw += dx * 2.1 / S.W; K.pitch = clamp(K.pitch + dy * 1.7 / S.H, -.75, 1); K.vy = dx * 2.1 / S.W * 40; }
    else if (S.view === 'map') off.yaw = clamp(off.yaw - dx * kx * .4, -.5, .5);
  });
  const stepFwd = d => { const [x, z] = su.hall.near(K.x + Math.sin(K.yaw) * d, K.z + Math.cos(K.yaw) * d); if (Math.hypot(x - K.x, z - K.z) < Math.abs(d) + .8) { K.path = []; K.goal = -1; K.free = true; K.rest = 0; K.x += clamp(x - K.x, -.3, .3); K.z += clamp(z - K.z, -.3, .3); } };
  const pause = () => { if (S.view === 'project') { P.play = false; P.hold = 0; } };
  const up = ev => {
    if (!ptr.delete(ev.pointerId)) return;
    if (W.drag) { W.drag = false; W.to = Math.abs(W.v) > 2 ? (W.v > 0 ? 1 : 0) : W.e > .45 ? 1 : 0; }
    if (g0 && g0.moved < 8 && ev.type === 'pointerup') tap(ev);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', ev => { if (S.view === 'idle') return; if (S.view === 'in') { stepFwd(-ev.deltaY * .006); wake(); return; } off.zoom = clamp(off.zoom * Math.exp(ev.deltaY * .0008), .45, 1.35); pause(); wake(); }, { passive: true });
  const ray = new T.Raycaster();
  const tap = ev => {
    const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2), cam);
    if (S.view === 'map') { const h = ray.intersectObjects(mp.pins.map(p => p.hit))[0]; if (h && PKL.projects.find(q => q.id === h.object.userData.project).live) dive(h.object.userData.project); }
    else if (S.view === 'project') { if (P.id === 'spark' && P.t > 21 && P.t < 41) { const k = sp.types.findIndex(g => ray.intersectObject(g, true)[0]); let best = -1, bd = 1e9; sp.types.forEach((g, i) => { const h = ray.intersectObject(g, true)[0]; if (h && h.distance < bd) { bd = h.distance; best = i; } }); if (best >= 0) { P.t = 21 + 5 * best + .01; P.play = false; P.hold = -4; } }
      else if (P.id === 'sudair' && P.t < 21 && ray.intersectObject(su.heroBox)[0]) { { P.t = 21.01; P.play = true; } } else if (P.play) pause(); else { P.play = true; } }
    else if (S.view === 'in') { const sp = $$('.spot').find(e => { const r = e.getBoundingClientRect(), m = S.u * 1.5; return +e.style.opacity > .1 && ev.clientX > r.left - m && ev.clientX < r.right + m && ev.clientY > r.top - m && ev.clientY < r.bottom + m; }); if (sp) return walkPoint(+sp.dataset.point); const h = ray.intersectObject(su.hall.floor)[0]; if (h) walkTo(h.point.x, h.point.z); else { K.free = true; } }
    else if (S.view === 'wh') { if (W.e > .8) { const h = ray.intersectObjects(an.layers, true)[0]; an.st.sel = h ? (an.st.sel === h.object.userData.layer ? -1 : h.object.userData.layer) : -1; } else act.pull(); }
  };

  // ---------- staff panel (tap the logo five times) ----------
  let taps = [];
  const staff = on => {
    const s = $('#staff'); s.hidden = !on; if (!on) return;
    s.innerHTML = `<b>Staff settings</b><span>Average frame ${Q.ms.toFixed(1)} ms, quality ${['high', 'medium', 'light'][Q.tier]}${Q.auto ? ' (automatic)' : ''}</span>${['High', 'Medium', 'Light', 'Automatic'].map((n, i) => `<button class="btn" data-staff="${i}">${n}${i < 3 ? ' quality' : ' quality'}</button>`).join('')}<button class="btn" data-staff="marks">${PKL.review ? 'Hide' : 'Show'} "To confirm" marks</button><button class="btn go" data-staff="close">Close</button>`;
  };
  const staffAct = a => { if (a === 'marks') { PKL.review = !PKL.review; draw(); } else if (a === '3') { Q.auto = true; setTier(0); } else if (a !== 'close') { Q.auto = false; setTier(+a); } staff(a !== 'close'); };

  // ---------- frame ----------
  const v = new T.Vector3(), px = p => [(p.x + 1) / 2 * S.W, (1 - p.y) / 2 * S.H];
  const place = (el, x, y, ax = .5, ay = 1) => { const w = el.offsetWidth, h = el.offsetHeight, m = S.u * 2; el.style.transform = `translate(${clamp(x - w * ax, m, S.W - w - m).toFixed(1)}px,${(y - h * ay).toFixed(1)}px)`; };
  const overlay = () => {
    if (S.view === 'map') mp.pins.forEach(p => { const [x, y] = px(v.copy(p.top).project(cam)); place($(`[data-pin=${p.q.id}]`), x, y - S.u * .6); });
    if (S.view === 'project') {
      const { w: pw, stops: STOPS, len: LEN, f: F } = J(), spk = P.id === 'spark', a = pw.st.arcs; [0, 1, 2].forEach(i => { const el = $(`[data-end="${i}"]`), [x, y] = px(pw.ends[i].getPoint(1, v).project(cam)); place(el, x, y - S.u * 2); el.style.opacity = smooth(.5 + i * .15, .7 + i * .15, a); });
      $('#v-project .head').style.opacity = spk ? 1 : 1 - smooth(28.6, 29.6, P.t); if (spk && P.stop === 3) drawKind(Math.max(0, sp.st.sel));
      $$('.steps button').forEach((b, i) => { b.classList.toggle('on', i === P.stop); $('i', b).style.width = clamp((P.t - STOPS[i]) / ((STOPS[i + 1] || LEN) - STOPS[i])) * 100 + '%'; });
      if (P.stop === 1) { cnt = Math.min(1, cnt + S.dt / 1.6); const k2 = 1 - (1 - cnt) ** 3; $('#n1').textContent = Math.round(F.land * k2).toLocaleString('en-US'); $('#n2').textContent = Math.round(F.units * k2); }
    }
    if (S.view === 'in') {
      drawIn(); let s = '';
      $$('.spot').forEach((el, i) => { const p = su.hall.points[i].pin; v.set(...p).project(cam); const d = Math.hypot(p[0] - K.x, p[2] - K.z), on = v.z < 1 && Math.abs(v.x) < .96 && Math.abs(v.y) < .8 && i !== K.goal && d > 2; el.style.opacity = on ? clamp(1.25 - d / 38, .35, 1) * smooth(.4, 1.4, S.t) : 0; el.style.visibility = on ? 'visible' : 'hidden'; if (on) { const [x, y] = px(v); place(el, x, y); } });
      $$('#v-in .steps button').forEach((b, i) => { b.classList.toggle('on', i === K.goal); $('i', b).style.width = K.seen.has(i) ? '100%' : i === K.goal ? '35%' : '0'; });
      if (K.mark > 0) { let p = ''; for (let k = 0; k <= 28; k++) { const a = k / 28 * 6.2832, r = .3 + .35 * (1 - K.mark); v.set(K.mx + Math.cos(a) * r, .48, K.mz + Math.sin(a) * r).project(cam); if (v.z > 1) { p = ''; break; } const [x, y] = px(v); p += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } if (p) s = `<path d="${p}Z" style="stroke:#00c3ee;stroke-width:${S.u * .5};opacity:${K.mark}"/>`; }
      lines.innerHTML = s;
    }
    if (S.view === 'wh') {
      drawWh(); let s = '';
      if (W.e > .8) {
        const side = rtl() ? 1 : -1, els = $$('.lay'), rows = els.map((el, i) => { const [x, y] = px(an.anchor(i, side, cam, v)); return { el, i, x, y, ly: i ? y : y + S.u * 6 }; }).sort((a, b) => a.y - b.y);
        const gap = S.u * 8.4; let last = S.u * 22; for (const r of rows) { r.ly = Math.max(r.ly, last); last = r.ly + gap; }
        for (const r of rows) { const h = r.el.offsetHeight, w = r.el.offsetWidth, ex = rtl() ? S.W - S.u * 4 - w : S.u * 4 + w; r.el.style.transform = `translateY(${(r.ly - h / 2).toFixed(1)}px)`; const o = (an.st.sel < 0 || an.st.sel === r.i ? 1 : .35) * smooth(.8, .97, W.e); r.el.style.opacity = Math.max(o, smooth(.8, .97, W.e) * .75); if (!r.i && (r.x - ex) * -side < S.u * 3) s += `<g opacity="${o}"><path d="M${r.x.toFixed(1)} ${(r.ly - h / 2 + S.u).toFixed(1)}L${r.x.toFixed(1)} ${r.y.toFixed(1)}"/><circle cx="${r.x.toFixed(1)}" cy="${r.y.toFixed(1)}" r="${(S.u * .6).toFixed(1)}"/></g>`; else if ((r.x - ex) * -side > S.u) s += `<g opacity="${o}"><path d="M${ex.toFixed(1)} ${r.ly.toFixed(1)}L${r.x.toFixed(1)} ${r.y.toFixed(1)}"/><circle cx="${r.x.toFixed(1)}" cy="${r.y.toFixed(1)}" r="${(S.u * .6).toFixed(1)}"/></g>`; }
      }
      lines.innerHTML = s;
    }
  };
  const step = dt => {
    S.dt = dt; S.t += dt; S.since += dt;
    if (S.view !== 'idle' && S.since > (S.view === 'project' && P.play ? 110 : IDLE_AFTER) && !busy) { staff(false); go('idle'); }
    if (!ptr.size) { off.yaw += off.vy * dt; const k = Math.exp(-dt * 4); off.vy *= k; if (S.view === 'wh' || S.view === 'map') { const m = 1 - Math.exp(-dt * .35); if (S.since > 6) { off.yaw -= Math.atan2(Math.sin(off.yaw), Math.cos(off.yaw)) * m * 3; off.zoom += (1 - off.zoom) * m * 3; } } }
    let w = an, lim = [.08, 1.2], p;
    if (S.view === 'idle') p = idlePose(S.t); else if (S.view === 'wh') p = whPose(dt);
    else if (S.view === 'map') { p = mapPose(dt); w = mp; } else if (S.view === 'in') { inPose(dt); w = su; } else { p = prPose(dt); w = J().w; lim = [.09, 1.45]; }
    if (p) applyCam(p, lim);
    if (S.dive && S.dive.t >= 1) { const d = S.dive; S.dive = null; show('project', d.at, d.id); busy = false; S.out = 1; return step(0); }
    S.out = Math.max(0, (S.out || 0) - dt / 1.1); cloud.style.opacity = S.dive ? smooth(.5, .97, S.dive.t) : S.out * S.out * (3 - 2 * S.out);
    if (w === su) { const u = su.scene.userData.bg; u.uRay.value.copy(cam.matrixWorld).setPosition(0, 0, 0).multiply(cam.projectionMatrixInverse); su.hall.camP.copy(cam.position); su.hall.root.visible = S.view === 'in' || P.t > 21.2; app.classList.toggle('real', su.st.real > .5); } else if (w === sp) { sp.scene.userData.bg.uRay.value.copy(cam.matrixWorld).setPosition(0, 0, 0).multiply(cam.projectionMatrixInverse); sp.camP.copy(cam.position); app.classList.toggle('real', sp.st.real > .5); } else app.classList.remove('real');
    bloom.strength = w === su ? lerp(.42, .2, su.st.inside) : .42; R.toneMappingExposure = 1.02 + (w === su ? .2 * su.st.inside : 0);
    w.update(dt); rp.scene = ao.scene = S.scene = w.scene; const am = w === su ? 'su' + su.st.near : w === an ? 'an' : w === sp ? 'sp' + sp.st.near : 'mp'; if (S.aw !== am) { S.aw = am; const q = { an: [3.2, 3], mp: [3, 3], su0: [9, 8], su1: [3, 4], su2: [1.1, 1.4], sp0: [14, 12], sp1: [4, 5], sp2: [1.6, 2] }[am]; ao.updateGtaoMaterial({ radius: q[0], distanceExponent: 1.4, thickness: q[1], scale: 1.25, samples: 12 }); }
  };
  const cloud = $('#cloud');
  const render = () => { if (S.scene === su.scene) su.hall.reflect(cam, Q.tier < 2 && su.st.inside > .02); if (Q.tier < 2) { bloom.enabled = true; comp.render(); } else R.render(S.scene, cam); overlay(); };

  size(); addEventListener('resize', size); draw(); show('idle');
  const h0 = { '#map': 'map', '#sudair': 'project', '#warehouse': 'wh', '#spark': 'project' }[location.hash]; if (h0) show(h0, 0, location.hash.slice(1));
  let last = 0;
  const loop = now => {
    requestAnimationFrame(loop); const ms = now - last; last = now; const dt = Math.min(.15, ms / 1000);
    if (ms < 250) { Q.ms += (ms - Q.ms) * .04; Q.log.push(ms); if (Q.log.length > 120) { const m = Q.log.sort((a, b) => a - b)[60]; Q.log = []; if (Q.auto && m > 25 && Q.tier < 2) setTier(Q.tier + 1); } } // the median ignores loading hiccups
    if (S.view === 'idle') filmStep(dt);
    if (S.view === 'idle' && Fm.ok) { S.t += dt; S.since += dt; return; } // the film needs no 3D, so the PC rests between visitors
    step(dt); render();
  };
  Object.assign(PKL, { Fm, film, filmStep, ask, sp, cam, comp, ao, bloom, Q, eyeCam, applyCam, idlePose, PJ, S, P, W, an, su, mp, R, off, step, render, show, draw, act, setTier, size, go, K, enter, way, walkPoint, walkTo });
  Promise.all(['800 100px Inter', '600 100px Plex', '300 100px Inter'].map((f, i) => document.fonts.load(f, i === 1 ? 'جاهز' : 'READY'))).then(() => document.fonts.ready).then(() => {
    PKL.words = [PKL.kit.word('READY'), PKL.kit.word('جاهز', true)]; su.st.real = su.st.inside = 1; su.st.near = 2; su.hall.st.open = 1; su.hall.root.visible = true; su.update(0); su.hall.bake(); su.hall.root.visible = false; [mp, su, sp, an].forEach(w => { R.compile(w.scene, cam); }); if (location.hash === '#inside') { P.t = 36.5; enter(way(36.5)); } step(.016); render(); $('#load').classList.add('off'); if (!window.PKL_MANUAL) requestAnimationFrame(n => { last = n; loop(n); }); });
})();
