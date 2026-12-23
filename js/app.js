// Kiosk flow: idle -> map -> Sudair flight -> warehouse anatomy -> back to idle after 60 s without touch.
(() => {
  const T = THREE, { clamp, smooth } = PKL.math, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), cv = $('#gl'), lines = $('#lines'), F = PKL.sudairFacts;
  const IDLE_AFTER = 60, RESUME_AFTER = 8;
  const S = { view: 'idle', lang: 'en', t: 0, since: 0, W: 1, H: 1, u: 10 };
  const t = () => PKL.text[S.lang], rtl = () => S.lang === 'ar';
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
  const Q = { tier: 0, auto: true, ms: 16, n: 0, px: [3.7e6, 2.1e6, 1.1e6] };
  const size = () => {
    const vw = innerWidth, vh = innerHeight, a = vw / vh;
    S.H = vh; S.W = a > .66 ? Math.round(vh * 9 / 16) : vw; // landscape windows show the vertical screen centred
    S.u = S.W / (a > .66 || S.W > 480 ? 108 : 78);
    app.style.width = S.W + 'px'; app.style.height = S.H + 'px'; app.style.setProperty('--u', S.u + 'px');
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(Q.px[Q.tier] / (S.W * S.H)));
    R.setPixelRatio(dpr); R.setSize(S.W, S.H, false); comp.setPixelRatio(dpr); comp.setSize(S.W, S.H);
    bloom.resolution.set(S.W, S.H); cam.aspect = S.W / S.H; lines.setAttribute('viewBox', `0 0 ${S.W} ${S.H}`);
  };
  const setTier = n => { Q.tier = clamp(n, 0, 2); Q.n = 0; ao.enabled = Q.tier === 0; [an, su, mp].forEach(m => { const k = m.scene.userData.key; k.castShadow = Q.tier < 2; const s = Q.tier ? 2048 : 4096; if (k.shadow.mapSize.x !== s) { k.shadow.mapSize.set(s, s); k.shadow.map?.dispose(); k.shadow.map = null; } }); size(); };

  // ---------- worlds ----------
  const an = PKL.anatomy(R), su = PKL.sudair(R), mp = PKL.map(R);

  // ---------- camera rig: every view gives a base pose, touch adds an offset that can melt away ----------
  const off = { yaw: 0, pitch: 0, zoom: 1, vy: 0, vp: 0 }, pose = { x: 0, y: 0, z: 0, r: 200, yaw: 0, pitch: .4, fov: 24, sx: 0, sy: 0 };
  const applyCam = (p, lim) => {
    const yaw = p.yaw + off.yaw, pitch = clamp(p.pitch + off.pitch, lim[0], lim[1]), r = p.r * off.zoom * Math.max(1, .5625 / cam.aspect);
    cam.fov = p.fov; cam.position.set(p.x + r * Math.sin(yaw) * Math.cos(pitch), p.y + r * Math.sin(pitch), p.z + r * Math.cos(yaw) * Math.cos(pitch));
    cam.lookAt(p.x, p.y, p.z); cam.near = r * .04; cam.far = r + 2500;
    cam.setViewOffset(S.W, S.H, p.sx * S.W, p.sy * S.H, S.W, S.H); cam.updateMatrixWorld();
    return r;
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
  const P = { t: 0, play: true, stop: -1, hold: 0 }, LEN = 28, STOPS = [0, 7, 14, 21];
  // time, target x y z, distance, yaw, pitch, night
  const KEY = [
    [0, 0, 0, 40, 980, -1.15, .62, 0], [3.5, 0, 0, 24, 700, -.66, .5, 0], [7, -4, 0, 14, 600, -.36, .5, 0],
    [10, 0, 0, 18, 870, .02, .92, 0], [14, 0, 0, 14, 840, .3, .9, 0],
    [17, 6, 0, -50, 1010, .16, .62, .2], [21, 10, 0, -45, 960, .26, .58, .4],
    [24.5, 4, 6, 32, 150, .6, .24, .62], [28, 6, 7.5, 32, 64, .74, .1, .66]
  ];
  const cr = (a, b, c, d, k) => { const m1 = (c - a) / 2, m2 = (d - b) / 2, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * b + (k3 - 2 * k2 + k) * m1 + (3 * k2 - 2 * k3) * c + (k3 - k2) * m2; };
  const flight = time => {
    let i = KEY.findIndex((k, n) => n && time <= k[0]) - 1; if (i < 0) i = KEY.length - 2;
    const A = KEY[Math.max(0, i - 1)], B = KEY[i], C = KEY[i + 1], D = KEY[Math.min(KEY.length - 1, i + 2)], k = clamp((time - B[0]) / (C[0] - B[0]));
    const v = [1, 2, 3, 4, 5, 6, 7].map(n => n === 4 ? Math.exp(cr(...[A, B, C, D].map(q => Math.log(q[4])), k)) : cr(A[n], B[n], C[n], D[n], k));
    return { x: v[0], y: v[1], z: v[2], r: v[3], yaw: v[4], pitch: v[5], night: clamp(v[6]) };
  };
  const prPose = dt => {
    if (P.play) P.t = Math.min(LEN, P.t + dt);
    else if (!ptr.size && (P.hold += dt) > RESUME_AFTER) { P.play = true; }
    if (P.play) { const k = 1 - Math.exp(-dt * 2.2); off.yaw -= off.yaw * k; off.pitch -= off.pitch * k; off.zoom += (1 - off.zoom) * k; }
    const s = STOPS.findLastIndex(a => P.t >= a), end = P.t >= LEN ? P.after = (P.after || 0) + dt : P.after = 0;
    if (s !== P.stop) { P.stop = s; drawStop(); }
    const f = flight(P.t); f.yaw += .16 * Math.sin(end * .22); f.fov = lerp(40, 62, smooth(23, 27.6, P.t)); f.sx = 0; f.sy = lerp(.1, .055, smooth(22, 26, P.t)) - .03 * smooth(14, 17, P.t) * (1 - smooth(21.5, 24, P.t));
    su.st.night = f.night; su.st.per = smooth(7.5, 11, P.t) * (1 - smooth(20, 22.5, P.t)); su.st.arcs = smooth(14.5, 18.5, P.t) * (1 - smooth(20.6, 21.8, P.t));
    return f;
  };
  const mapPose = () => ({ x: 1.5, y: 0, z: 0, r: 368, yaw: .1 * Math.sin(S.t * .25), pitch: 1.02, fov: 30, sx: 0, sy: .125 });

  // ---------- screens ----------
  const I = {
    back: '<svg class="flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    fwd: '<svg class="flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    imgx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 17l5-5 4 4 3-3 4 4"/></svg>'
  };
  const foot = mid => `<div class="foot"><button class="t" data-go="back">${I.back}${t().back}</button>${mid || ''}<button class="t" data-go="lang" lang="${rtl() ? 'en' : 'ar'}">${t().lang}</button></div>`;
  const draw = () => {
    const x = t(), L = S.lang; app.lang = L; app.dir = rtl() ? 'rtl' : 'ltr';
    $('#v-map').innerHTML = PKL.projects.map(q => `<div class="pin ${q.live ? 'live' : ''}" data-pin="${q.id}">${q[L][0]}</div>`).join('') +
      `<div class="head"><h2>${x.mapTitle}</h2></div><div class="slices">${PKL.projects.map(q => `<button class="slice ${q.live ? 'live' : ''}" data-project="${q.id}"><img src="${q.img}" alt="" draggable="false"><div><b>${q[L][0]}</b><span>${q.live ? q[L][1] : x.next}</span></div></button>`).join('')}</div><div class="base"><button class="btn wide" data-go="wh">${x.openWh}${I.fwd}</button></div>` + foot();
    $('#v-project').innerHTML = `${[0, 1, 2].map(i => `<div class="tag" data-end="${i}">${x.places[i]}</div>`).join('')}<button class="tag" data-go="wh" id="hot"><span>${x.tapUnit}</span></button><div class="head in"></div><div class="data in"></div><div class="steps">${x.steps.map((s, i) => `<button data-stop="${i}"><u><i></i></u>${s}</button>`).join('')}</div>` + foot(`<small>${x.illus}</small>`);
    $('#v-wh').innerHTML = `${x.layers.map((l, i) => `<button class="lay" data-layer="${i}">${l[0]}</button>`).join('')}<div class="data in"></div>` + foot(`<button class="btn go" data-go="pull"></button>`);
    $('#v-photos').innerHTML = `<div class="reel" dir="ltr">${F.photos.map(p => `<img src="${p}" alt="${x.arrival[0]}" draggable="false">`).join('')}</div><div class="foot"><button class="btn" data-go="close">${I.back}${x.close}</button><span style="display:flex"><button class="btn" data-go="prev" aria-label="${x.prev}">${I.back}</button><button class="btn go" data-go="nextp" aria-label="${x.nextp}">${I.fwd}</button></span></div>`;
    P.stop = -1; whKey = ''; S.view === 'project' && (P.stop = STOPS.findLastIndex(a => P.t >= a), drawStop());
  };
  let cnt = 0;
  const drawStop = () => {
    const x = t(), chk = PKL.review && F.landDraft ? `&zwnj; <em>${x.confirm}</em>` : '', i = P.stop;
    $('#v-project .head').innerHTML = `<div><h2>${[x.arrival[0], x.scale, x.loc, x.inside[0]][i]}</h2>${i === 0 ? `<p>${x.arrival[1]}</p>` : i === 3 ? `<p>${x.inside[1]}</p>` : ''}</div>`;
    $('#v-project .data').innerHTML = [
      () => `<div class="thumbs">${F.photos.map((p, k) => `<button data-photo="${k}" aria-label="${x.photos}"><img src="${p}" alt="" draggable="false"></button>`).join('')}</div>`,
      () => `<div class="num huge" id="n1">0</div><div class="cap">${x.sqm} ${x.land}${chk}</div><div class="pair"><div><div class="num" id="n2">0</div><div class="cap">${x.units}</div></div><ul>${x.feats.map(f => `<li>${f}</li>`).join('')}</ul></div>`,
      () => `<div class="trio">${x.places.map((p, k) => `<div><span class="num">${F.km[k]}</span><small>${x.km}</small><div class="cap">${p}</div></div>`).join('')}</div>`,
      () => `<button class="btn go wide" data-go="wh">${x.open}${I.fwd}</button>`
    ][i](); cnt = 0;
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
  const show = (v, at = 0) => {
    S.view = v; S.t = 0; Object.assign(off, { yaw: 0, pitch: 0, zoom: 1, vy: 0, vp: 0 }); ptr.clear(); lines.innerHTML = '';
    app.classList.toggle('idle', v === 'idle'); $('#v-photos').classList.remove('on');
    if (v === 'idle') { app.lang = 'en'; app.dir = 'ltr'; }
    if (v === 'project') { Object.assign(P, { t: at, play: true, stop: -1, hold: 0, after: 0 }); }
    if (v === 'wh') { Object.assign(W, { e: 0, to: 0, drag: false, t: 0, touched: false }); an.st.sel = -1; an.st.night = .3; whKey = ''; }
    $$('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  };
  const go = (v, at) => {
    if (busy) return; busy = true; const w = $('#wipe'); w.className = 'in';
    setTimeout(() => { show(v, at); w.className = 'out'; setTimeout(() => { w.className = ''; busy = false; }, 520); }, 440);
  };
  const act = {
    back: () => S.view === 'wh' ? go(from, from === 'project' ? 25 : 0) : go(S.view === 'project' ? 'map' : 'idle'),
    lang: () => { S.lang = rtl() ? 'en' : 'ar'; draw(); }, wh: () => { from = S.view; go('wh'); },
    photos: (k = 0) => { setTimeout(() => $('.reel').scrollTo(k * $('.reel').clientWidth, 0)); $('#v-photos').classList.add('on'); P.play = false; P.hold = -9999; }, close: () => { $('#v-photos').classList.remove('on'); P.play = true; P.hold = 0; },
    prev: () => reel(-1), nextp: () => reel(1),
    pull: () => { W.touched = true; an.st.sel = -1; W.to = W.e > .5 ? 0 : 1; }
  };
  const reel = d => { const e = $('.reel'), n = F.photos.length, i = (Math.round(e.scrollLeft / e.clientWidth) + d + n) % n; e.scrollTo({ left: i * e.clientWidth, behavior: 'smooth' }); };
  const pick = i => { an.st.sel = an.st.sel === i ? -1 : i; };
  app.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.start) { S.lang = d.start; draw(); go('map'); }
    else if (d.go) act[d.go]();
    else if (d.project) { if (PKL.projects.find(q => q.id === d.project).live) go('project'); }
    else if (d.stop) { P.t = STOPS[+d.stop] + .01; P.play = true; P.hold = 0; }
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
      if (d0 > 8 && d1 > 8) off.zoom = clamp(off.zoom * d0 / d1, .45, 1.35); pause(); return;
    }
    p.x = ev.clientX; p.y = ev.clientY; g0.moved += Math.abs(dx) + Math.abs(dy); if (g0.moved < 8) return;
    const kx = 3.2 / S.W, ky = 2.2 / S.H;
    if (S.view === 'wh') {
      g0.axis ||= Math.abs(ev.clientY - g0.y) > Math.abs(ev.clientX - g0.x) ? 'y' : 'x';
      if (g0.axis === 'y') { W.touched = W.drag = true; W.e = clamp(W.e - dy / (S.H * .42)); W.v = -dy; }
      else { off.yaw -= dx * kx; off.vy = -dx * kx * 40; }
    } else if (S.view === 'project') { pause(); off.yaw -= dx * kx; off.pitch += dy * ky; off.vy = -dx * kx * 40; }
    else if (S.view === 'map') off.yaw = clamp(off.yaw - dx * kx * .4, -.5, .5);
  });
  const pause = () => { if (S.view === 'project') { P.play = false; P.hold = 0; } };
  const up = ev => {
    if (!ptr.delete(ev.pointerId)) return;
    if (W.drag) { W.drag = false; W.to = Math.abs(W.v) > 2 ? (W.v > 0 ? 1 : 0) : W.e > .45 ? 1 : 0; }
    if (g0 && g0.moved < 8 && ev.type === 'pointerup') tap(ev);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', ev => { if (S.view === 'idle') return; off.zoom = clamp(off.zoom * Math.exp(ev.deltaY * .0008), .45, 1.35); pause(); wake(); }, { passive: true });
  const ray = new T.Raycaster();
  const tap = ev => {
    const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2), cam);
    if (S.view === 'map') { const h = ray.intersectObjects(mp.pins.map(p => p.hit))[0]; if (h && PKL.projects.find(q => q.id === h.object.userData.project).live) go('project'); }
    else if (S.view === 'project') { if (ray.intersectObject(su.heroBox)[0]) { if (P.stop === 3) act.wh(); else { P.t = STOPS[3] + .01; P.play = true; } } else if (P.play) pause(); else { P.play = true; } }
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
      const a = su.st.arcs; [0, 1, 2].forEach(i => { const el = $(`[data-end="${i}"]`), [x, y] = px(su.ends[i].getPoint(1, v).project(cam)); place(el, x, y - S.u * 2); el.style.opacity = smooth(.5 + i * .15, .7 + i * .15, a); });
      const h = $('#hot'), k = smooth(24.6, 25.6, P.t); h.style.opacity = k; h.style.visibility = k > .05 ? 'visible' : 'hidden'; const [x, y] = px(v.set(su.hero.x - 2, 12.6, su.hero.z).project(cam)); place(h, x, y);
      $$('.steps button').forEach((b, i) => { b.classList.toggle('on', i === P.stop); $('i', b).style.width = clamp((P.t - STOPS[i]) / 7) * 100 + '%'; });
      if (P.stop === 1) { cnt = Math.min(1, cnt + S.dt / 1.6); const k2 = 1 - (1 - cnt) ** 3; $('#n1').textContent = Math.round(F.land * k2).toLocaleString('en-US'); $('#n2').textContent = Math.round(F.units * k2); }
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
    if (S.view !== 'idle' && S.since > IDLE_AFTER && !busy) { staff(false); go('idle'); }
    if (!ptr.size) { off.yaw += off.vy * dt; const k = Math.exp(-dt * 4); off.vy *= k; if (S.view === 'wh' || S.view === 'map') { const m = 1 - Math.exp(-dt * .35); if (S.since > 6) { off.yaw -= Math.atan2(Math.sin(off.yaw), Math.cos(off.yaw)) * m * 3; off.zoom += (1 - off.zoom) * m * 3; } } }
    let w = an, lim = [.08, 1.2], p;
    if (S.view === 'idle') p = idlePose(S.t); else if (S.view === 'wh') p = whPose(dt);
    else if (S.view === 'map') { p = mapPose(); w = mp; } else { p = prPose(dt); w = su; lim = [.09, 1.45]; }
    applyCam(p, lim);
    w.update(dt); rp.scene = ao.scene = S.scene = w.scene; if (S.aw !== w) { S.aw = w; ao.updateGtaoMaterial({ radius: w === an ? 3.2 : w === su ? 9 : 3, distanceExponent: 1.4, thickness: w === su ? 8 : 3, scale: 1.25, samples: 12 }); }
  };
  const render = () => { if (Q.tier < 2) { bloom.enabled = true; comp.render(); } else R.render(S.scene, cam); overlay(); };

  size(); addEventListener('resize', size); draw(); show('idle');
  const h0 = { '#map': 'map', '#sudair': 'project', '#warehouse': 'wh' }[location.hash]; if (h0) show(h0);
  let last = 0;
  const loop = now => {
    requestAnimationFrame(loop); const ms = now - last; last = now; const dt = Math.min(.15, ms / 1000);
    if (ms < 250) { Q.ms += (ms - Q.ms) * .04; Q.n++; if (Q.auto && Q.n > 150 && Q.ms > 27 && Q.tier < 2) { setTier(Q.tier + 1); Q.ms = 16; } }
    step(dt); render();
  };
  Object.assign(PKL, { S, P, W, an, su, mp, R, off, step, render, show, draw, act, setTier, size, go });
  Promise.all(['800 100px Inter', '600 100px Plex', '300 100px Inter'].map((f, i) => document.fonts.load(f, i === 1 ? 'جاهز' : 'READY'))).then(() => document.fonts.ready).then(() => {
    PKL.words = [PKL.kit.word('READY'), PKL.kit.word('جاهز', true)]; step(.016); render(); $('#load').classList.add('off'); if (!window.PKL_MANUAL) requestAnimationFrame(n => { last = n; loop(n); }); });
})();
