// The three 3D worlds: warehouse anatomy, Sudair site, map of the Kingdom.
(() => {
  const T = THREE, { Builder, canvasTex, setNight, palm, bush, truck, car, lampPost, pool, glowTex, stage, rnd, field, tree } = PKL.kit;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  PKL.math = { clamp, smooth };

  const signTex = (text, logo, w = 1024, h = 256) => {
    const t = canvasTex(w, h, () => {}); t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    const g = t.image.getContext('2d');
    if (logo) { const im = new Image(); im.onload = () => { const s = Math.min(w / im.width, h / im.height) * .92; g.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s); t.needsUpdate = true; }; im.src = PKL.logo; }
    else { g.fillStyle = '#fff'; g.font = `600 ${h * .8}px Inter, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + h * .04); }
    return t;
  };
  const sign = (tex, w, h, x, y, z, ry = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, color: '#ffffff' }));
    m.position.set(x, y, z); m.rotation.y = ry; m.userData.noAO = true; m.raycast = () => {}; return m;
  };

  // navy PKL logo for the truck sides

  const truckTex = canvasTex(960, 344, () => {}); truckTex.wrapS = truckTex.wrapT = T.ClampToEdgeWrapping;
  { const im = new Image(); im.onload = () => { const g = truckTex.image.getContext('2d'); g.drawImage(im, 0, 0, 960, 344); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0b3560'; g.fillRect(0, 0, 960, 344); truckTex.needsUpdate = true; }; im.src = PKL.logo; }
  const truckLogos = (parent, x, y, z, ry = 0) => {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    for (const k of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(3.7, 3.7 * 172 / 480), new T.MeshStandardMaterial({ map: truckTex, transparent: true, roughness: .5 })); m.position.set(k * 1.262, 2.82, -1.35); m.rotation.y = k * Math.PI / 2; m.raycast = () => {}; m.userData.noAO = true; g.add(m); }
    parent.add(g); return g;
  };
  PKL.truckLogos = truckLogos;

  // ======================================================= 1. ANATOMY
  // Six layers, bottom to top: ground, offices+loading, structure+walls, fire, power, roof.
  PKL.anatomy = renderer => {
    const W = 24, D = 34, E = 9.6, R = 2.7, F = D / 2, B = -D / 2;
    const scene = stage(renderer, 62, { glowY: .62 }), root = new T.Group(); scene.add(root);
    const X0 = -16.5, X1 = 16.5, Z0 = B - 3, Z1 = F + 21;
    const layers = [], L = [];
    const nb = () => new Builder();

    // 0 ground
    let b = nb();
    b.box('soil', X1 - X0, 2.4, Z1 - Z0, 0, -2.6, (Z0 + Z1) / 2, { edge: true }); for (const y of [-.32, -2.62]) { for (const z of [Z0, Z1]) b.box('cyan', X1 - X0 + .1, .07, .07, 0, y, z); for (const x of [X0, X1]) b.box('cyan', .07, .07, Z1 - Z0 + .1, x, y, (Z0 + Z1) / 2); }
    b.box('lawn', 3, .06, D - 1, 15, 0, 0); b.box('lawn', 3, .06, D - 1, -15, 0, 0);
    b.box('conc', X1 - X0, .22, F + 11 - Z0, 0, -.2, (Z0 + F + 11) / 2);
    b.box('asphalt', X1 - X0, .2, 8, 0, -.2, F + 15, { edge: true });
    b.box('conc', X1 - X0, .3, 2, 0, -.2, F + 20);
    for (let x = X0 + 1.5; x < X1; x += 4.4) b.box('paint', 2.4, .02, .18, x + .8, .005, F + 15);
    b.box('kerb', X1 - X0, .28, .3, 0, -.1, F + 11); b.box('kerb', X1 - X0, .28, .3, 0, -.1, F + 19);
    for (let i = 0; i < 4; i++) b.box('paint', .14, .02, 5, -15.6 + i * 2.8, .03, F + 7.8);
    b.box('blue', 2.5, .02, 4.8, -14.2, .03, F + 7.8);
    car(b, -11.3, .02, F + 7.7, Math.PI, 'white'); 
    for (const [x, z, s] of [[-14.8, B - 1, .95], [14.9, B + 6, 1.1], [14.9, B + 18, .95], [-14.9, B + 12, 1.05]]) palm(b, x, .02, z, s);
    for (let z = B; z < F - 4; z += 2.6) { bush(b, 14.6, 0, z, .55); bush(b, -14.6, 0, z + 1, .5); }
    lampPost(b, 13.8, 0, F + 10.2, 0, 1, 7.5); lampPost(b, -15.4, 0, F + 10.2, 0, 1, 7.5);
    truck(b, 2.2, .02, F + 6.4, 0); truck(b, 12, 0, F + 15, Math.PI / 2);
    L[0] = b;
    // buried networks, a sub-group that drops out below the ground block
    const p = nb(); p.u = b.u;
    const wy = -1.1, sy = -1.75;
    for (const x of [-8, 0, 8]) { p.pipe('water', [x, wy, Z0 + 1], [x, wy, F + 17], .3); p.pipe('water', [x, wy, F - 3], [x, .0, F - 3], .2); }
    p.pipe('water', [X0 + 1, wy, F + 17], [X1 - 1, wy, F + 17], .42);
    for (const z of [B + 6, F - 8]) p.pipe('water', [-8, wy, z], [8, wy, z], .22);
    p.pipe('sewer', [X0 + 1, sy, F + 14.4], [X1 - 1, sy, F + 14.4], .6);
    for (const x of [-4, 4, 11.5]) { p.pipe('sewer', [x, sy, B + 1], [x, sy, F + 14.4], .4); p.pipe('conc', [x, sy - .3, F + 14.4], [x, .02, F + 14.4], .85, 16); }
    for (const x of [-8, 0, 8]) for (const z of [B + 6, F - 8, F + 17]) p.pipe('cyan', [x, wy - .05, z], [x, wy + .5, z], .42);

    // 1 offices and loading
    b = nb();
    b.box('slab', W + .4, .3, D + .4, 0, 0, 0, { edge: true });
    // racking
    for (const x of [-9, -3.2, 2.6, 8.4]) {
      const z0 = B + 2.4, n = 6, bay = 3;
      for (let i = 0; i <= n; i++) for (const s of [-.65, .65]) b.box('steel', .13, 5.2, .13, x + s, .3, z0 + i * bay);
      for (const y of [.35, 2, 3.65]) {
        for (const s of [-.65, .65]) b.box('yellow', .1, .16, n * bay, x + s, y + .05, z0 + n * bay / 2);
        for (let i = 0; i < n; i++) for (const o of [-.75, .7]) if (rnd() > .16) b.box(rnd() > .5 ? 'kraft' : 'kraft2', 1.25, .8 + rnd() * .5, 1.2, x, y + .22, z0 + (i + .5) * bay + o);
      }
    }
    // two-storey office, front left
    const ox = -W / 2 + 4.2, oz = F - 4.6;
    b.box('panel', 7.8, .25, 8, ox, 3.1, oz, { edge: true }); b.box('panel', 7.8, .25, 8, ox, 6.1, oz, { edge: true });
    b.box('panel', 7.8, 6, .2, ox, .3, oz + 3.9); for (const y of [.35, 3.4]) { b.box('glass', .1, 2.7, 7.8, ox - 3.8, y, oz); for (let i = 0; i <= 4; i++) b.box('trim', .16, 2.75, .14, ox - 3.84, y, oz - 3.9 + i * 1.95); }
    for (const y of [.35, 3.4]) { b.box('glass', .1, 2.7, 7.8, ox + 3.8, y, oz); b.box('glass', 7.6, 2.7, .1, ox, y, oz - 3.9); for (let i = 0; i <= 4; i++) { b.box('trim', .16, 2.75, .14, ox + 3.84, y, oz - 3.9 + i * 1.95); b.box('trim', .14, 2.75, .16, ox - 3.8 + i * 1.9, y, oz - 3.94); } }
    for (let i = 0; i < 3; i++) { b.box('white', 1.4, .08, .7, ox - 2 + i * 1.9, 4.1, oz + 1.6); b.box('trim', .7, .5, .06, ox - 2 + i * 1.9, 4.3, oz + 1.7); b.box('led', 1.2, .05, .2, ox - 2 + i * 1.9, 5.95, oz); b.box('led', 1.2, .05, .2, ox - 2 + i * 1.9, 2.98, oz); }
    // loading doors
    const docks = [2.2, 7.4];
    for (const x of docks) {
      b.box('gold', 3.6, 4, .12, x, .3, F + .05, { edge: true });
      b.box('black', .45, 4.4, .7, x - 2.02, .3, F + .4); b.box('black', .45, 4.4, .7, x + 2.02, .3, F + .4); b.box('black', 4.5, .6, .75, x, 4.3, F + .4);
      b.box('yellow', .2, 1.1, .2, x - 2.5, 0, F + 1.3); b.box('yellow', .2, 1.1, .2, x + 2.5, 0, F + 1.3); b.box('galv', 3, .06, 2.2, x, .3, F - 1.4);
    }
    b.box('charPlain', 1.3, 2.5, .12, -3.2, .3, F + .05, { edge: true });
    b.box('yellow', 1.2, 1, 2, 4.8, .65, F - 6); b.box('black', 1, .9, 1, 4.8, 1.6, F - 6.2); b.box('galv', .9, 3, .15, 4.8, .5, F - 4.9); b.box('kraft', 1.2, 1, 1.1, 4.8, .8, F - 4.2);
    L[1] = b;

    // 2 structure and walls
    b = nb();
    const bays = 5, bz = i => B + .3 + i * (D - .6) / bays;
    for (let i = 0; i <= bays; i++) {
      for (const s of [-1, 1]) { b.box('steel', .34, E - .2, .5, s * (W / 2 - .5), .3, bz(i)); b.beam('steel', [s * (W / 2 - .5), E - .1, bz(i)], [0, E + R - .25, bz(i)], .3, .55); }
      if (i < bays) for (const s of [-1, 1]) for (const y of [2.4, 5, 7.6]) b.box('purlin', .12, .2, (D - .6) / bays, s * (W / 2 - .2), y, bz(i) + (D - .6) / bays / 2);
    }
    for (const s of [-1, 1]) for (const i of [0, bays - 1]) { b.beam('purlin', [s * (W / 2 - .5), .6, bz(i)], [s * (W / 2 - .5), E - .6, bz(i + 1)], .12); b.beam('purlin', [s * (W / 2 - .5), E - .6, bz(i)], [s * (W / 2 - .5), .6, bz(i + 1)], .12); }
    const H1 = 5.4;
    const wall = (y0, y1, gable, holes) => {
      const s = new T.Shape(); const a = W / 2 + .2;
      s.moveTo(-a, y0); s.lineTo(a, y0); s.lineTo(a, y1); if (gable) s.lineTo(0, y1 + R); s.lineTo(-a, y1); s.closePath();
      for (const [x0, x1, h0, h1] of holes) { const h = new T.Path(); h.moveTo(x0, h0); h.lineTo(x0, h1); h.lineTo(x1, h1); h.lineTo(x1, h0); h.closePath(); s.holes.push(h); }
      return s;
    };
    const at = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
    b.shape('clad', wall(.3, H1, false, [...docks.map(x => [x - 1.8, x + 1.8, .32, 4.3]), [-3.85, -2.55, .32, 2.8], [-10.8, -5.2, 1.2, 3]]), .25, at(0, 0, F + .05));
    b.shape('char', wall(H1, E, true, [[-10.8, -5.2, 6.4, 8], [-2.8, 2.8, 6.4, 8], [5.2, 10.8, 6.4, 8]]), .3, at(0, 0, F + .05));
    b.shape('clad', wall(.3, H1, false, []), .25, at(0, 0, B - .3)); b.shape('char', wall(H1, E, true, []), .3, at(0, 0, B - .35));
    const win = (w, h, x, y, z) => { b.box('glass', w, h, .08, x, y, z); for (let i = 0; i <= 2; i++) b.box('trim', .12, h, .16, x - w / 2 + i * w / 2, y, z + .04); b.box('trim', w, .12, .16, x, y, z + .04); b.box('trim', w, .12, .16, x, y + h - .12, z + .04); };
    win(5.6, 1.8, -8, 1.2, F + .2); for (const x of [-8, 0, 8]) win(5.6, 1.6, x, 6.4, F + .25);
    for (const s of [-1, 1]) {
      b.box('clad', .25, H1 - .3, D, s * (W / 2 + .08), .3, 0, { edge: true }); 
      b.box('char', .3, 1, D, s * (W / 2 + .1), H1, 0); b.box('char', .3, E - 8, D, s * (W / 2 + .1), 8, 0);
      b.box('glass', .1, 1.6, D - 1, s * (W / 2 + .1), 6.4, 0);
      for (let i = 0; i <= 10; i++) b.box('char', .32, 1.6, i % 2 ? .3 : 1.6, s * (W / 2 + .1), 6.4, B + .6 + i * (D - 1.2) / 10);
      for (let z = B + 4; z < F; z += 6.5) b.box('lamp', .3, .2, .5, s * (W / 2 + .35), H1 - .5, z);
    }
    b.box('trim', W + 1, .35, 2.6, 0, H1 - .1, F + 1.5, { edge: true }); b.box('cyan', W + 1, .1, .06, 0, H1 + .03, F + 2.82);
    for (let x = -10.5; x <= 10.6; x += 3) b.box('lamp', .5, .06, .5, x, H1 - .16, F + 1.6);
    L[2] = b;

    // 3 fire safety
    b = nb();
    const fy = 8.4;
    b.pipe('red', [-10.4, fy, F - 1.5], [-10.4, .6, F - 1.5], .24); b.pipe('red', [-10.4, fy, F - 1.5], [-10.4, fy, B + 2], .27);
    for (let z = B + 2.5; z <= F - 2; z += 4.1) {
      b.pipe('red', [-10.4, fy, z], [10.6, fy, z], .15);
      for (let x = -8.4; x <= 10; x += 3.1) { b.pipe('red', [x, fy, z], [x, fy - .55, z], .08, 6); b.pipe('galv', [x, fy - .62, z], [x, fy - .52, z], .28, 10); }
    }
    b.pipe('red', [-10.4, .6, F - 1.5], [-10.4, .6, F - 4], .24); for (const z of [F - 2.4, F - 3.4]) b.pipe('yellow', [-10.4, .9, z], [-10.4, 1.15, z], .42, 14);
    b.box('red', .5, 1.5, 1.1, 10.8, 1.2, 4); b.box('red', .5, 1.5, 1.1, 10.8, 1.2, -9);
    L[3] = b;

    // 4 power and lighting
    b = nb();
    const py = 8.9;
    for (const x of [-9, 0, 9]) { for (const s of [-.35, .35]) b.box('galv', .08, .26, D - 3, x + s, py, 0); for (let z = B + 2; z < F - 1.5; z += 1.1) b.box('galv', .7, .06, .12, x, py, z); for (const [o, m] of [[-.18, 'yellow'], [0, 'cyan'], [.18, 'black']]) b.pipe(m, [x + o, py + .16, B + 1.5], [x + o, py + .16, F - 1.5], .07, 6); }
    b.box('galv', 18.6, .1, .7, 0, py, B + 2.2);
    for (const x of [-6, -2.2, 2.2, 6]) for (let z = B + 4; z < F - 2; z += 5.2) { b.box('trim', .5, .16, 3.4, x, py - .5, z); b.box('led', .4, .08, 3.3, x, py - .6, z); b.box('galv', .04, .5, .04, x, py - .4, z - 1.2); b.box('galv', .04, .5, .04, x, py - .4, z + 1.2); }
    for (let i = 0; i < 3; i++) { b.box('galv', 1.5, 3, .7, -3 + i * 1.7, 5.4, B + 1.1, { edge: true }); b.box('cyan', .9, .12, .05, -3 + i * 1.7, 7.7, B + 1.48); }
    L[4] = b;

    // 5 roof
    b = nb();
    const sl = Math.hypot(W / 2 + .9, R * (W / 2 + .9) / (W / 2)), an = Math.atan2(R, W / 2);
    for (const s of [-1, 1]) {
      const cx = s * (W / 2 + .9) / 2, cy = E + R / 2 + .1 - .1 * R;
      const put = (m, w, h, d, along, up, z, e) => { const M = new T.Matrix4().makeRotationZ(-s * an).setPosition(cx, cy, 0); b.add(m, new T.BoxGeometry(w, h, d), new T.Matrix4().makeTranslation(along * s, up + h / 2, z).premultiply(M), e); };
      for (let i = 0; i < 5; i++) put('purlin', .16, .24, D, -sl / 2 + .8 + i * (sl - 1.6) / 4, .02, 0);
      put('roof', sl, .16, D + 1.2, 0, .3, 0, true);
      for (const z of [-D / 2 - .55, D / 2 + .55]) put('trim', sl, .5, .14, 0, .1, z);
      put('trim', .2, .5, D + 1.2, sl / 2, .05, 0);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { if (i === 2 && j > 0) continue; put('solar', 2.15, .1, 4.3, -sl / 2 + 2.2 + j * 2.5, .62, -D / 2 + 3.2 + i * 5.5, false); }
      put('sky', 7.2, .08, 1.7, .8, .47, -D / 2 + 3.2 + 2 * 5.5);
    }
    b.box('trim', 1.1, .22, D + 1.2, 0, E + R + .38, 0);
    L[5] = b;

    L.forEach((bb, i) => { const g = bb.build(); g.userData.layer = i; g.traverse(o => o.userData.layer = i); layers.push(g); root.add(g); });
    const pipes = p.build(); pipes.traverse(o => o.userData.layer = 0); layers[0].add(pipes);
    truckLogos(layers[0], 2.2, .02, F + 6.4); truckLogos(layers[0], 12, 0, F + 15, Math.PI / 2);
    const signM = sign(signTex('', true), 6.6, 6.6 * 172 / 480, 0, E + .35, F + .42); layers[2].add(signM);
    const pools = [pool(30, 12, 0, .06, F + 4), pool(11, 9, 10.8, .07, F + 13), pool(11, 9, -10.8, .07, F + 13)]; pools.forEach(m => layers[0].add(m));
    const wash = [-8.2, 0, 8.2].map(x => { const m = pool(12, 9, x, 4.2, F + .62, '#ffb15a'); m.rotation.set(0, 0, 0); layers[2].add(m); return m; });

    // corner guides
    const guide = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: new T.Color('#00c3ee'), transparent: true, opacity: 0 }));
    guide.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(24), 3)); guide.frustumCulled = false; guide.raycast = () => {}; root.add(guide);
    const halo = pool(120, 120, 0, -14, 6, '#0a86c4'); halo.material.opacity = .34; halo.renderOrder = -5; root.add(halo);
    const floor = field(230, -14, 3.4, .16); floor.position.z = 6; root.add(floor);

    const OFF = [0, 9.5, 20, 31.5, 38.5, 48];
    const st = { e: 0, night: 0, sel: -1, flash: 1 };
    const all = [...layers, pipes];
    // half width, height, back, front of each layer: the label line starts at whichever corner is outermost on screen
    const EXT = [[X1, -1, Z0, Z1], [W / 2, .4, B, F], [W / 2, 5.4, B, F], [10.4, 8.4, B + 2.5, F - 2], [9, 8.9, B + 2, F - 2], [W / 2 + .9, 9.5, B - .5, F + .5]], tv = new T.Vector3();
    const sel = layers.map(() => 0);
    return {
      scene, root, layers, st, height: e => 58 * e + 13,
      anchor: (i, side, cam, out) => {
        const [w, y, z0, z1] = EXT[i]; let best = -9;
        for (const x of [-w, w]) for (const z of [z0, z1]) { tv.set(x, y + layers[i].position.y, z).project(cam); if (tv.x * side > best) { best = tv.x * side; out.copy(tv); } }
        return out;
      },
      update(dt) {
        const { e, night } = st; let lines = false;
        layers.forEach((g, i) => {
          const d = (5 - i) * .045, ei = smooth(0, 1, clamp((e * 1.225 - d) / 1));
          g.position.y = OFF[i] * ei;
          if (i === 0) pipes.position.y = -8.5 * ei;
          const bl = st.flash * smooth(.03, .16, ei) * (1 - smooth(.5, .86, ei));
          const want = st.sel < 0 ? 0 : st.sel === i ? 1 : -1;
          sel[i] += (want - sel[i]) * Math.min(1, dt * 7);
          const u = g.userData.u; u.uBlue.value = bl; u.uDim.value = Math.max(0, -sel[i]) * .92; u.uGlow.value = Math.max(0, sel[i]) * .8;
          for (const q of i ? [g] : [g, pipes]) { const l = q.userData.lines; if (l) { l.material.opacity = Math.max(bl * .9, Math.max(0, sel[i]) * .55); l.visible = l.material.opacity > .01; } }
        });
        signM.material.color.setScalar((1 - layers[2].userData.u.uBlue.value * .8) * (1 - layers[2].userData.u.uDim.value * .85) * (1 + night * .5));
        floor.material.uniforms.uT.value += dt; setNight(all, night); scene.userData.light(night);
        pools.forEach((m, i) => m.material.opacity = night * (i ? .5 : .75) * (1 - layers[0].userData.u.uDim.value));
        wash.forEach(m => m.material.opacity = night * .75 * (1 - layers[2].userData.u.uDim.value) * (1 - layers[2].userData.u.uBlue.value));
        const P = guide.geometry.attributes.position, top = layers[5].position.y + E, a = W / 2 + .9, f = F + .6;
        [[-a, f], [a, f], [a, -f], [-a, -f]].forEach(([x, z], k) => { P.setXYZ(k * 2, x, 0, z); P.setXYZ(k * 2 + 1, x, top, z); }); P.needsUpdate = true;
        guide.material.opacity = .5 * smooth(.1, .5, e) * (st.sel < 0 ? 1 : .3);
      }
    };
  };

  // ======================================================= 2. SUDAIR (layout read from the aerial photo, illustrative)
  PKL.sudair = renderer => {
    const scene = stage(renderer, 210, { glowY: .66, key: [.55, .95, .8], sun: 1.3, rim: [-300, 130, -260] });

    const site = new Builder(), bl = new Builder();
    const X0 = -132, X1 = 132, Z0 = -128, Z1 = 112;
    const flat = (m, w, d, x, z, y = 0, h = .2) => site.box(m, w, h, d, x, y - h, z);
    // plate
    site.box('soil', X1 - X0 + 14, 7, Z1 - Z0 + 46, 0, -7.3, (Z0 + Z1) / 2 + 14); { const w = X1 - X0 + 14, d = Z1 - Z0 + 46, zc = (Z0 + Z1) / 2 + 14; for (const y of [-.6, -7.3]) { for (const k of [-1, 1]) { site.box('cyan', w + .5, .4, .4, 0, y, zc + k * d / 2); site.box('cyan', .4, .4, d + .5, k * w / 2, y, zc); } } } flat('asphalt', X1 - X0, Z1 - Z0, 0, 0, 0, .3);
    // main road along the front
    flat('gravel', X1 - X0 + 14, 5, 0, Z1 + 2, .05); flat('asphalt', X1 - X0 + 14, 26, 0, Z1 + 18, .02);
    for (const z of [Z1 + 11.5, Z1 + 24.5]) site.box('yellow', X1 - X0 + 14, .03, .35, 0, .03, z);
    for (let x = X0; x < X1; x += 11) site.box('paint', 5, .03, .4, x + 2, .03, Z1 + 18);
    // front gravel plots with saplings, entry drive between them
    const plots = [[-66, 80, 112, 46], [70, 80, 112, 46]];
    for (const [x, z, w, d] of plots) {
      site.box('kerb', w + 1.4, .45, d + 1.4, x, 0, z); site.box('gravel', w, .2, d, x, .3, z);
      for (const s of [-1, 1]) { site.box('lawn', w - 3, .12, 7, x, .5, z + s * (d / 2 - 5)); for (let i = 0; i <= 13; i++) { const tx = x - w / 2 + 6 + i * (w - 12) / 13, tz = z + s * (d / 2 - 5); if (s < 0 && tx > -30 && tx < 62) bush(site, tx, .5, tz, 1); else tree(site, tx, .5, tz, .95 + rnd() * .45); } }
      site.box('conc', w - 3, .1, 3.4, x, .5, z); for (let i = 0; i < 7; i++) { palm(site, x - w / 2 + 12 + i * (w - 24) / 6, .5, z + 4.6, 1.35); bush(site, x - w / 2 + 18 + i * (w - 24) / 6, .5, z - 4.4, 1.3); }
    }
    // roads
    const dash = (x0, z0, x1, z1) => { const n = Math.hypot(x1 - x0, z1 - z0) / 9 | 0; for (let i = 0; i < n; i++) { const t = (i + .3) / n; site.box('paint', x0 === x1 ? .35 : 4, .03, x0 === x1 ? 4 : .35, x0 + (x1 - x0) * t, .02, z0 + (z1 - z0) * t); } };
    dash(2, 55, 2, Z1 - 6); dash(X0 + 8, 48, X1 - 8, 48); dash(27, -112, 27, 42); dash(-56, -112, -56, 42); dash(X1 - 11, -112, X1 - 11, 42); dash(X0 + 11, -112, X0 + 11, 42); dash(X0 + 8, -119, X1 - 8, -119);
    // buildings
    const H = 9.4;
    // unit A-11 is a real shell: walls with door openings and a roof with skylight openings, so the camera and the sun can get in
    const shell = () => {
      const h = PKL.hallBox, zc = (h.Z0 + h.Z1) / 2, D = h.Z1 - h.Z0, L = 26, lx = h.X0 - L / 2;
      bl.box('panel', L, H - 1.9, D, lx, .4, zc); bl.box('charPlain', L + .25, 1.9, D + .5, lx - .12, H - 1.6, zc); bl.box('roof', L - .5, .3, D - 1, lx + .25, H + .06, zc);
      const wx = (z0, z1, y0 = .4, y1 = H - 1.5) => bl.box('panel', .3, y1 - y0, z1 - z0, h.X1 - .15, y0, (z0 + z1) / 2); wx(h.Z0, h.DOCK - 2.3); wx(h.DOCK + 2.3, h.DOOR - 2.3); wx(h.DOOR + 2.3, h.Z1); for (const z of [h.DOCK, h.DOOR]) wx(z - 2.3, z + 2.3, 5.4);
      for (const z of [h.Z0 + .15, h.Z1 - .15]) bl.box('panel', h.X1 - h.X0, H - 1.9, .3, (h.X0 + h.X1) / 2, .4, z);
      bl.box('charPlain', .5, 1.9, D + .5, h.X1, H - 1.6, zc); for (const z of [h.Z0, h.Z1]) bl.box('charPlain', h.X1 - h.X0, 1.9, .5, (h.X0 + h.X1) / 2, H - 1.6, z);
      const s = h.strips, c = [h.X0, s[1] - .9, s[1] + .9, s[0] - .9, s[0] + .9, h.X1]; for (const i of [0, 2, 4]) bl.box('roof', c[i + 1] - c[i], .2, D - .4, (c[i] + c[i + 1]) / 2, 9.14, zc);
      for (const x of s) for (let z = h.Z0; z <= h.Z1 + .1; z += h.frame) bl.box('roof', 1.8, .2, 1.3, x, 9.14, Math.min(Math.max(z, h.Z0 + .7), h.Z1 - .7));
    };
    const block = (x, z, w, d, side, o = {}) => {
      site.box('kerb', w + 11.4, .4, d + 6.4, x, 0, z); site.box('conc', w + 11, .2, d + 6, x, .25, z);
      if (o.hero) shell(); else { bl.box('panel', w, H - 1.9, d, x, .4, z, { edge: false }); bl.box('charPlain', w + .5, 1.9, d + .5, x, H - 1.6, z); bl.box('roof', w - 1, .3, d - 1, x, H + .06, z); }
      for (const [ww, dd, xx, zz] of [[w + .5, .6, x, z - d / 2], [w + .5, .6, x, z + d / 2], [.6, d + .5, x - w / 2, z], [.6, d + .5, x + w / 2, z]]) bl.box('charPlain', ww, .8, dd, xx, H + .1, zz);
      if (!o.hero) for (const q of [-.3, 0, .3]) bl.box('sky', w * .55, .25, 1.5, x, H + .35, z + d * q); // skylights
      for (const q of [-.15, .15]) for (const k of o.hero ? [-.36] : [-.36, .36]) { bl.box('white', 3, 1.5, 2.2, x + w * k, H + .35, z + d * q); bl.box('trim', 2.2, .1, 1.5, x + w * k, H + 1.85, z + d * q); }
      // gable ends: small dark windows and a door
      for (const s of [-1, 1]) { const zz = z + s * (d / 2 + .05); const n = Math.max(3, w / 7 | 0); for (let i = 0; i < n; i++) { const xx = x - w / 2 + 4 + i * (w - 11) / Math.max(1, n - 1); bl.box('glass', 2.3, 1.9, .14, xx, 4.3, zz); bl.box('trim', .1, 1.9, .2, xx, 4.3, zz); } bl.box('galv', 1.2, 2.4, .14, x - 2, .4, zz); }
      // long sides, one unit every ~21 m: dark bay with golden shutter, door, windows, service annex
      const n = Math.max(1, Math.round(d / 22)), u = d / n;
      for (const s of side) for (let i = 0; i < n; i++) {
        const xx = x + s * (w / 2 + .05), z1 = z + d / 2 - i * u;
        if (o.hero && s > 0) { for (const k of [-1, 1]) bl.box('charPlain', .5, H - 1.6, 1.3, xx, .4, z1 - 3.5 + k * 2.95); bl.box('charPlain', .5, H - 6.8, 7.2, xx, 5.4, z1 - 3.5); }
        else { bl.box('charPlain', .5, H - 1.6, 7.2, xx, .4, z1 - 3.5); bl.box('gold', .7, 5, 4.6, xx, .4, z1 - 3.5); } bl.box('trim', .75, .3, 5, xx, 5.4, z1 - 3.5);
        bl.box('galv', .3, 2.4, 1.2, xx + s * .05, .4, z1 - 9); for (const o of [11.5, 14.5]) { bl.box('glass', .3, 2.8, 1.9, xx + s * .05, 1.6, z1 - o); }
        bl.box('panel', 4.4, 3.1, 5, xx + s * 2.2, .3, z1 - 18.2); bl.box('conc', 3.4, .12, 5, xx + s * 1.8, .32, z1 - 3.5, { rz: 0 });
        for (const o of [6.8, 13, 18]) { bl.beam('trim', [xx, 7.1, z1 - o], [xx + s * 1.3, 7.7, z1 - o], .1); bl.box('lamp', .7, .14, .4, xx + s * 1.5, 7.62, z1 - o); }
        site.box('paint', 5.2, .03, .18, xx + s * 8.5, .02, z1 - 9); for (let k = 0; k < 4; k++) site.box('paint', 5.2, .03, .16, xx + s * 8.5, .02, z1 - 9 - k * 2.9);
        if (rnd() > .35 && !(o.hero && s > 0 && !i)) car(bl, xx + s * 8.6, 0, z1 - 10.4 - (rnd() * 3 | 0) * 2.9, Math.PI / 2 * s);
      }
    };
    block(-99, 20, 27, 40, [1]); block(-99, -45, 27, 74, [1]); block(-99, -102, 27, 26, [1]);
    block(-15, 16, 52, 50, [1, -1], { hero: true }); block(-15, -38, 52, 44, [1, -1]); block(-15, -88, 52, 44, [1, -1]);
    block(74, 16, 56, 50, [-1, 1]); block(74, -38, 56, 44, [-1, 1]); block(74, -88, 56, 44, [-1, 1]);
    for (let x = X0 + 20; x < X1; x += 38) { lampPost(site, x, 0, Z1 + 3, 0, 1, 9); lampPost(site, x, 0, 53.5, 0, -1, 9); }
    for (let z = -100; z < 40; z += 34) { lampPost(site, 40, 0, z, -1, 0, 9); lampPost(site, -45.5, 0, z, -1, 0, 9); }
    const gs = site.build(), gb = bl.build(); scene.add(gs, gb);
    // the desert that fades in as the model becomes a place
    const sandM = new T.MeshStandardMaterial({ color: '#c9ad82', map: PKL.kit.TEX.gravel[1].clone(), roughness: 1, transparent: true, opacity: 0 }); sandM.map.repeat.set(500, 500);
    const sand = new T.Mesh(new T.PlaneGeometry(7000, 7000), sandM); sand.rotation.x = -Math.PI / 2; sand.position.y = -.14; sand.renderOrder = -4; sand.raycast = () => {}; sand.userData.noAO = true; scene.add(sand);
    scene.fog = new T.FogExp2('#ffffff', 0); scene.fog.color.setRGB(.84, .74, .58);
    const floor = field(900, -7.6, 11, .15); floor.position.z = 10; scene.add(floor);
    const halo = pool(620, 560, 0, -7.4, 14, '#0a86c4'); halo.material.opacity = .42; halo.renderOrder = -5; scene.add(halo);

    const A = (t, x, y, z, ry, w = 6) => scene.add(sign(signTex(t), w, w / 4, x, y, z, ry));
    const hx = -15 + 26 + .32, hz = 16 + 25;
    A('A-11', hx + .05, 7.1, hz - 3.5, Math.PI / 2, 8);
    // dark return of the hero corner on the front face
    const extra = [];
    const corner = new Builder(); corner.box('charPlain', 7, H - 1.6, .5, hx - 3.4, .4, hz + .05); const gcr = corner.build(); scene.add(gcr);

    // warm wash under the wall lights of the hero building
    const washes = [];
    for (const [x, z, ry] of [[hx + .4, hz - 6.8, 1], [hx + .4, hz - 13, 1], [hx + .4, hz - 18, 1], [hx + .4, hz - 31.8, 1], [hx + .4, hz - 38, 1], [hx - 13, hz + .5, 0], [hx - 22, hz + .5, 0], [hx - 31, hz + .5, 0], [hx - 40, hz + .5, 0]]) {
      const m = pool(9, 11, x, 4.6, z, '#ffb868'); m.rotation.set(0, ry * Math.PI / 2, 0); washes.push(m); scene.add(m);
    }
    for (const x of [13, 22, 31, 40]) { const lb = new Builder(); lb.beam('trim', [hx - x, 7.1, hz], [hx - x, 7.7, hz + 1.3], .1); lb.box('lamp', .4, .14, .7, hx - x, 7.62, hz + 1.5); const g = lb.build(); scene.add(g); extra.push(g); }
    const pools = [];
    for (let z = -100; z < 40; z += 24) for (const x of [16, 40, -45, -78]) { const m = pool(20, 20, x, .12, z); pools.push(m); scene.add(m); }
    for (let x = X0 + 20; x < X1; x += 38) { const m = pool(24, 24, x, .12, Z1 + 8); pools.push(m); scene.add(m); }

    // trucks on loops
    const tb = new Builder(); truck(tb, 0, 0, 0); const tproto = tb.build(); tproto.scale.setScalar(1.25); truckLogos(tproto, 0, 0, 0);
    const loops = [
      { p: [[-136, Z1 + 21.5], [136, Z1 + 21.5]], v: 15, o: 0 }, { p: [[136, Z1 + 14.5], [-136, Z1 + 14.5]], v: 13, o: 90 }, { p: [[-136, Z1 + 21.5], [136, Z1 + 21.5]], v: 15, o: 170 },
      { p: [[5, Z1 - 3], [5, 51], [30, 45], [30, -116], [-52, -116], [-52, 44], [-1, 51], [-1, Z1 - 3]], v: 11, o: 40 }, { p: [[5, Z1 - 3], [5, 51], [118, 45], [118, -116], [24, -116], [24, 45], [-1, 51], [-1, Z1 - 3]], v: 11, o: 260 }
    ].map(l => {
      const c = new T.CurvePath(); for (let i = 1; i < l.p.length; i++) c.add(new T.LineCurve3(new T.Vector3(l.p[i - 1][0], .1, l.p[i - 1][1]), new T.Vector3(l.p[i][0], .1, l.p[i][1])));
      const m = tproto.clone(); scene.add(m); return { ...l, c, len: c.getLength(), m, d: l.o, yaw: null };
    });

    // glowing perimeter, drawn on during the "scale" stop
    const rr = new T.CatmullRomCurve3([[X0, Z1 + 1], [0, Z1 + 1], [X1, Z1 + 1], [X1, 0], [X1, Z0], [0, Z0], [X0, Z0], [X0, 0]].map(([x, z]) => new T.Vector3(x, 1.2, z)), true, 'catmullrom', .02);
    const per = new T.Mesh(new T.TubeGeometry(rr, 600, .75, 6, true), new T.MeshBasicMaterial({ color: new T.Color('#00c3ee').multiplyScalar(2.4) })); per.raycast = () => {}; scene.add(per);
    const wallM = new T.MeshBasicMaterial({ color: '#00a6d6', transparent: true, opacity: 0, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false, map: (() => { const t = canvasTex(4, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#000'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, w, h); }); t.wrapT = T.ClampToEdgeWrapping; return t; })() });
    for (const [w, x, z, r] of [[X1 - X0, 0, Z1 + 1, 0], [X1 - X0, 0, Z0, 0], [Z1 - Z0, X0, 0, Math.PI / 2], [Z1 - Z0, X1, 0, Math.PI / 2]]) { const m = new T.Mesh(new T.PlaneGeometry(w, 16), wallM); m.position.set(x, 8, z); m.userData.noAO = true; m.rotation.y = r; m.raycast = () => {}; scene.add(m); }

    // connection arcs (not to scale)
    const ends = [[-165, 95, 30], [20, -330, 92], [215, -190, 80]];
    const arcs = ends.map(([x, z, h]) => {
      const c = new T.QuadraticBezierCurve3(new T.Vector3(0, 6, 0), new T.Vector3(x * .5, h * 1.7, z * .5), new T.Vector3(x, 0, z));
      const g = new T.TubeGeometry(c, 90, 1, 6), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color('#00c3ee').multiplyScalar(1.7) })); m.raycast = () => {};
      const dot = new T.Mesh(new T.SphereGeometry(3, 16, 12), new T.MeshBasicMaterial({ color: new T.Color('#ffffff').multiplyScalar(2) })); dot.raycast = () => {};
      const ring = pool(40, 40, x, .5, z, '#19c6f2'); scene.add(m, dot, ring); return { c, m, dot, ring, n: g.index.count };
    });

    const heroBox = new T.Mesh(new T.BoxGeometry(56, 14, 54), new T.MeshBasicMaterial({ visible: false })); heroBox.position.set(-15, 6, 16); heroBox.userData.hero = true; scene.add(heroBox);
    const st = { night: 0, per: 0, arcs: 0, hero: 0, time: 0, real: 0, inside: 0, near: 0 };
    const hall = PKL.hall(renderer, scene), { key } = scene.userData, kd = key.position.clone().normalize(), fillL = scene.children.filter(l => l.isDirectionalLight && l !== key)[0], hemiL = scene.children.find(l => l.isHemisphereLight); hall.root.visible = false;
    const warm = new T.Color('#ffd9a6'); let foc = -1;
    // tighter sun shadows as the camera gets closer
    const focus = n => { if (n === foc) return; foc = n; const e = [210, 74, 36][n], c = key.shadow.camera; key.target.position.set(n ? 0 : 0, 0, n ? 20 : 0); key.target.updateMatrixWorld(); key.position.copy(kd).multiplyScalar(n ? 260 : 700).add(key.target.position); Object.assign(c, { left: -e, right: e, top: e, bottom: -e, near: 1, far: n ? 520 : 1260 }); c.updateProjectionMatrix(); key.shadow.normalBias = [.25, .09, .035][n]; key.shadow.bias = [-.0004, -.0004, -.0007][n]; };
    const tmp = new T.Vector3();
    return {
      scene, st, heroBox, hall, ends: arcs.map(a => a.c), hero: new T.Vector3(hx, 6, hz),
      update(dt) {
        st.time += dt; floor.material.uniforms.uT.value = st.time; setNight([gs, gb, gcr, tproto, ...extra], st.night); washes.forEach(m => m.material.opacity = st.night * .85); scene.userData.light(st.night);
        focus(st.near); const re = st.real, ins = st.inside, bu = scene.userData.bg; bu.uSky.value = re; sand.visible = re > .01; sandM.opacity = re; scene.fog.density = .00105 * re; floor.material.uniforms.uA.value = 1 - re; halo.material.opacity = .42 * (1 - re); halo.visible = re < .99;
        key.color.lerp(warm, re * .85); key.intensity += (3.6 - key.intensity) * re * .8; fillL.intensity *= 1 - ins * .97; fillL.intensity *= 1 - .55 * re; hemiL.intensity += (.95 - hemiL.intensity) * re * (1 - ins); hemiL.intensity *= 1 - ins * .97; scene.environmentIntensity += .12 * re;
        hall.update(dt);

        pools.forEach(m => m.material.opacity = st.night * .55);
        per.visible = st.per > .002; per.geometry.setDrawRange(0, Math.floor(600 * clamp(st.per)) * 36); wallM.opacity = .34 * smooth(.6, 1, st.per);
        arcs.forEach((a, i) => { const q = smooth(i * .2, i * .2 + .55, st.arcs); a.m.visible = a.dot.visible = a.ring.visible = q > .01; a.m.geometry.setDrawRange(0, Math.floor(a.n / 36 * q / 1) * 36); a.c.getPoint(q < .99 ? q : (st.time * .35 + i * .3) % 1, a.dot.position); a.ring.material.opacity = q * (.5 + .3 * Math.sin(st.time * 3 + i)); });
        for (const l of loops) {
          l.d = (l.d + l.v * dt) % l.len; const u = l.d / l.len; l.c.getPoint(u, l.m.position); l.c.getTangent(u, tmp);
          l.m.visible = l.m.position.distanceTo(hall.camP) > 17; const y = Math.atan2(tmp.x, tmp.z); if (l.yaw === null || dt > .5) l.yaw = y; else { let k = y - l.yaw; k = Math.atan2(Math.sin(k), Math.cos(k)); l.yaw += k * Math.min(1, dt * 4); } l.m.rotation.y = l.yaw;
        }
      }
    };
  };

  // ======================================================= 3. MAP OF THE KINGDOM
  PKL.map = renderer => {
    const scene = stage(renderer, 70, { glowY: .68, key: [-.7, 1, .3] }), S = 5;
    const XY = (lon, lat) => [(lon - 45) * Math.cos(24 * Math.PI / 180) * S, -(lat - 24.2) * S];
    const pts = PKL.ksa.map(([a, b]) => XY(a, b));
    const sh = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
    const land = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false }), [new T.MeshStandardMaterial({ color: '#0c3157', roughness: .75, metalness: .1 }), new T.MeshStandardMaterial({ color: '#0b4f86', emissive: '#0077b0', emissiveIntensity: .45, roughness: .6 })]);
    land.rotation.x = -Math.PI / 2; land.position.y = -2.2; land.receiveShadow = true; scene.add(land);
    const edge = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, .06, z)), true, 'catmullrom', 0), 1600, .1, 5, true), new T.MeshBasicMaterial({ color: new T.Color('#00c3ee').multiplyScalar(1.5) })); scene.add(edge);
    // dot field
    const inside = (x, z) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [d, e] = pts[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
    const P = []; for (let x = -52; x < 52; x += 1.25) for (let z = -44; z < 44; z += 1.25) { const o = (Math.round(z / 1.25) % 2) * .62; if (inside(x + o, z) && inside(x + o + .5, z) && inside(x + o - .5, z)) P.push([x + o, z]); }
    const dots = new T.InstancedMesh(new T.CylinderGeometry(.27, .27, .35, 10), new T.MeshStandardMaterial({ color: '#2f86c4', roughness: .4, metalness: .2 }), P.length), M = new T.Matrix4(); dots.castShadow = false; scene.add(dots);
    const pins = PKL.projects.map(q => {
      const [x, z] = XY(...q.at), g = new T.Group(); g.position.set(x, 0, z);
      const live = q.live, ph = { sudair: 13, spark: 6, uhud: 9, airport: 8 }[q.id], col = new T.Color(live ? '#ffffff' : '#00c3ee');
      const beam = new T.Mesh(new T.CylinderGeometry(.16, .16, ph, 8), new T.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.6) })); beam.position.y = ph / 2;
      const head = new T.Mesh(new T.SphereGeometry(live ? 1.05 : .8, 24, 16), new T.MeshBasicMaterial({ color: col.clone().multiplyScalar(2) })); head.position.y = ph;
      const ring = pool(11, 11, 0, .3, 0, '#25cdf7'); ring.material.opacity = .8;
      const hit = new T.Mesh(new T.CylinderGeometry(3.6, 3.6, 14, 8), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 6; hit.userData.project = q.id;
      g.add(beam, head, ring, hit); scene.add(g); return { q, g, ring, hit, top: new T.Vector3(x, ph + 1.3, z) };
    });
    const st = { t: 0 };
    return {
      scene, st, pins,
      update(dt) {
        st.t += dt;
        P.forEach(([x, z], i) => { let h = .5; for (const p of pins) { const d = Math.hypot(x - p.g.position.x, z - p.g.position.z); const w = d - ((st.t * 7) % 26); h += 2.3 * Math.exp(-w * w * .35) * Math.exp(-d * .09); } M.makeScale(1, h * 1.6, 1).setPosition(x, .1 + h * .28, z); dots.setMatrixAt(i, M); });
        dots.instanceMatrix.needsUpdate = true;
        pins.forEach((p, i) => { const k = 1 + .25 * Math.sin(st.t * 2.4 + i * 1.6); p.ring.scale.setScalar(k); });
      }
    };
  };
})();
