// Spark: built to scale from the concept masterplan (REV.01, 02-12-2026).
// Plan units: X(px), Z(py) convert masterplan drawing pixels to metres (2.54 px per metre, 101 m block = 257 px).
(() => {
  const T = THREE, { clamp, smooth } = PKL.math, { Builder, canvasTex, DEF, TEX, rnd, truck, palm, bush, tree, lampPost, pool, stage, field, setNight } = PKL.kit;
  const K = 2.54, X = p => (p - 843) / K, Z = p => (p - 560.5) / K;
  const pvT = canvasTex(1024, 1024, (g, w) => { // one 20 x 20 m roof bay: metal deck, solar field, two skylights
    const m = w / 20; g.fillStyle = '#c3c9cf'; g.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { g.fillStyle = '#aab1b8'; g.fillRect(i * w / 40, 0, 2, w); }
    g.fillStyle = '#17345f'; g.fillRect(.6 * m, .7 * m, 18.8 * m, 18.6 * m);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 18; x++) { const q = g.createLinearGradient(0, (.7 + y * 2.067) * m, 0, (2.7 + y * 2.067) * m); q.addColorStop(0, '#254f8c'); q.addColorStop(1, '#1a3a69'); g.fillStyle = q; g.fillRect((.66 + x * 1.044) * m, (.76 + y * 2.067) * m, .97 * m, 1.95 * m); }
    g.fillStyle = 'rgba(190,210,235,.35)'; for (let x = 0; x <= 18; x++) g.fillRect((.6 + x * 1.044) * m, .7 * m, 1.6, 18.6 * m); for (let y = 0; y <= 9; y++) g.fillRect(.6 * m, (.7 + y * 2.067) * m, 18.8 * m, 1.6);
    for (const x of [5.3, 14.7]) { g.fillStyle = '#c9cfd4'; g.fillRect((x - 1.9) * m, 11.4 * m, 3.8 * m, 3.9 * m); g.fillStyle = '#f2f5f7'; g.fillRect((x - 1.15) * m, 12.1 * m, 2.3 * m, 2.5 * m); g.fillStyle = '#9ed4ea'; g.fillRect((x - .95) * m, 12.3 * m, 1.9 * m, 2.1 * m); }
  });
  Object.assign(TEX, { pv: [20, pvT] });
  Object.assign(DEF, { pv: ['#ffffff', 'pv', .34, .3], clad2: ['#a4abb2', 'ribV', .46, .25], plank: ['#878e95', 'ribV', .55, .3], wallW: ['#f0eee9', 'panel', .8, 0], cap: ['#c9cfd4', null, .4, .4], sand2: ['#d9b27c', 'panel', .85, 0], sand3: ['#c0935c', null, .85, 0], ramp: ['#c4c5c2', 'pave', .9, 0], win: ['#5c9fd0', null, .06, .55, { kind: 'glass' }], fence: ['#30363c', null, .6, .4], shutS: ['#8a9299', 'slats', .45, .3], lampS: ['#fff4de', null, .4, 0, { kind: 'lamp' }] });

  PKL.spark = renderer => {
    const scene = stage(renderer, 345, { glowY: .62, key: [-.72, .86, .5], sun: 1.32, rim: [320, 150, -260], sky: [-.6, .34, .62] }); scene.userData.key.shadow.normalBias = .34;
    const site = new Builder(), types = [new Builder(), new Builder(), new Builder(), new Builder()], svc = new Builder();
    const EDGE = [[180, 38], [1506, 38], [1506, 1004], [1428, 1083], [256, 1083], [180, 1006]];

    // ---------- ground, drawn from the masterplan ----------
    const GX0 = 168, GY0 = 28, GW = 1350, GH = 1065, S = 4096 / GW, stalls = [];
    const gT = canvasTex(4096, Math.round(GH * S), (g, cw, ch) => {
      g.save(); g.scale(S, S); g.translate(-GX0, -GY0);
      const poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }, rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
      const GR = '#5b7f3d', AS = '#565c63', PV = '#cfbd98';
      poly(EDGE, GR); g.fillStyle = AS; g.beginPath(); g.moveTo(230, 49); g.lineTo(1440, 49); g.quadraticCurveTo(1482, 49, 1482, 92); g.lineTo(1482, 996); g.lineTo(1420, 1063); g.lineTo(262, 1063); g.lineTo(188, 994); g.lineTo(188, 92); g.quadraticCurveTo(188, 49, 230, 49); g.fill();
      for (const y of [526, 545]) rr(178, 520, 30, 62, 0, AS); rr(1478, 370, 30, 76, 0, AS); rr(755, 1058, 76, 27, 0, AS);
      // pavements around every block
      for (const [x, y, w, h] of [[228, 72, 172, 352], [228, 678, 172, 352], [462, 71, 292, 322], [462, 707, 292, 324], [848, 71, 564, 322], [848, 440, 564, 262], [848, 707, 564, 324]]) rr(x, y, w, h, 14, PV);
      rr(262, 424, 508, 254, 16, PV); for (const y of [427, 584]) rr(260, y, 108, 92, 4, AS);
      g.strokeStyle = 'rgba(120,98,62,.28)'; g.lineWidth = .3; for (const [x, y, w, h] of [[368, 424, 402, 254]]) { for (let i = 0; i < w; i += 3) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = 0; i < h; i += 3) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); } }
      // lawns
      for (const [x, y, w, h, r] of [[377, 440, 87, 66, 3], [377, 597, 87, 60, 3], [267, 531, 163, 40, 19], [581, 444, 159, 58, 10], [581, 511, 159, 83, 10], [581, 603, 159, 54, 10], [744, 448, 18, 36, 8], [744, 620, 18, 36, 8], [377, 429, 87, 8, 2], [377, 664, 87, 8, 2], [474, 444, 46, 7, 2], [536, 444, 30, 7, 2], [474, 651, 92, 7, 2], [222, 454, 26, 28, 8], [222, 620, 26, 28, 8], [863, 442, 257, 15, 2], [1140, 442, 257, 15, 2], [863, 703, 257, 7, 2], [1140, 703, 257, 7, 2], [1127, 79, 7, 306, 1], [1127, 465, 7, 231, 1], [1127, 716, 7, 307, 1]]) { rr(x, y, w, h, r, '#6b8f45'); g.strokeStyle = '#e9e2d0'; g.lineWidth = .7; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); }
      for (let i = 0; i < 26000; i++) { const x = GX0 + rnd() * GW, y = GY0 + rnd() * GH; g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},${rnd() * .05})`; g.fillRect(x, y, rnd() * 3, rnd() * 3); }
      // lane marks
      g.strokeStyle = 'rgba(245,246,244,.9)'; g.lineWidth = .5; g.setLineDash([9, 6]); for (const p of [[206, 120, 206, 980], [230, 60, 1440, 60], [1462, 110, 1462, 980], [280, 1047, 1410, 1047], [420, 90, 420, 400], [420, 700, 420, 1030], [800, 80, 800, 1030], [440, 407, 1440, 407], [440, 695, 780, 695]]) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); } g.setLineDash([]);
      // parking rows: x0, x1, y, depth, nose direction; vertical rows use v
      const row = (a0, a1, b0, d, face, v) => { g.strokeStyle = 'rgba(250,250,248,.95)'; g.lineWidth = .4; for (let a = a0; a <= a1 + .1; a += 6.6) { g.beginPath(); v ? (g.moveTo(b0, a), g.lineTo(b0 + d, a)) : (g.moveTo(a, b0), g.lineTo(a, b0 + d)); g.stroke(); if (a + 6.6 <= a1 + .1) stalls.push(v ? [X(b0 + d / 2), Z(a + 3.3), face] : [X(a + 3.3), Z(b0 + d / 2), face]); } };
      const H = Math.PI / 2;
      for (const [a, c] of [[485, 716], [866, 1112], [1141, 1395]]) { rr(a - 2, 1062, c - a + 4, 17, 0, AS); row(a, c, 1064, 13, 0); }
      for (const [a, c] of [[866, 1114], [1142, 1394], [480, 738]]) { rr(a - 2, 423, c - a + 4, 15, 0, AS); row(a, c, 424, 13, Math.PI); } rr(478, 663, 262, 15, 0, AS); row(480, 738, 664, 13, 0);
      for (const y of [430, 459, 474, 503, 587, 616, 631, 659]) row(265, 344, y, 12.5, y % 2 ? Math.PI : 0); for (const y0 of [450, 596]) row(y0, y0 + 60, 354, 13, H, true);
      for (const [a, c] of [[110, 180], [255, 345], [760, 860], [945, 985]]) { rr(1482, a - 3, 17, c - a + 6, 0, AS); row(a, c, 1485, 13, -H, true); }
      for (const y of [104, 222, 341, 703, 822, 940]) for (const x of [229, 384]) { rr(x, y, 14, 28, 0, AS); row(y + .5, y + 27, x + .5, 13, x < 300 ? -H : H, true); }
      // crossings
      g.fillStyle = 'rgba(248,248,246,.9)'; for (const [x, y, w, h, v] of [[190, 512, 26, 9, 0], [190, 586, 26, 9, 0], [772, 414, 9, 22, 1], [772, 668, 9, 22, 1], [812, 400, 34, 9, 0], [812, 690, 34, 9, 0]]) for (let i = 0; i < (v ? h : w); i += 3) v ? g.fillRect(x, y + i, w, 1.6) : g.fillRect(x + i, y, 1.6, h);
      g.restore();
    }); gT.anisotropy = 16; gT.wrapS = gT.wrapT = T.ClampToEdgeWrapping;
    const shp = new T.Shape(EDGE.map(([x, y]) => new T.Vector2(X(x), -Z(y)))), gg = new T.ShapeGeometry(shp), gp = gg.attributes.position, gu = gg.attributes.uv; for (let i = 0; i < gp.count; i++) gu.setXY(i, (gp.getX(i) * K + 843 - GX0) / GW, 1 - (-gp.getY(i) * K + 560.5 - GY0) / GH); gg.rotateX(-Math.PI / 2);
    const grit = TEX.asphalt[1], gm = new T.MeshStandardMaterial({ map: gT, roughness: .86 }), uDim = { value: 0 };
    gm.onBeforeCompile = s => { s.uniforms.tG = { value: grit }; s.uniforms.uD = uDim; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vP;\nvoid main() { vP = position;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D tG; uniform float uD; varying vec3 vP;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n float gr = texture2D(tG, vP.xz / 5.).g * texture2D(tG, vP.zx / 37.).g; diffuseColor.rgb *= .42 + .76 * gr;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * .34 + vec3(.0,.006,.016), uD);'); };
    const ground = new T.Mesh(gg, gm); ground.receiveShadow = true; scene.add(ground);
    const pl = new T.ExtrudeGeometry(shp, { depth: 7, bevelEnabled: false }); pl.rotateX(-Math.PI / 2); pl.translate(0, -7.06, 0); const plinth = new T.Mesh(pl, new T.MeshStandardMaterial({ color: '#0d3358', roughness: .5, metalness: .25 })); scene.add(plinth);
    const rim = EDGE.map(([x, y]) => new T.Vector3(X(x), 0, Z(y))), cyanM = new T.MeshBasicMaterial({ color: new T.Color('#00c3ee').multiplyScalar(1.6) }); const rims = new T.Group(); scene.add(rims);
    for (const y of [-.4, -7]) rim.forEach((a, i) => { const c = rim[(i + 1) % rim.length], m = new T.Mesh(new T.CylinderGeometry(.28, .28, a.distanceTo(c), 6), cyanM); m.position.copy(a).add(c).multiplyScalar(.5).setY(y); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), c.clone().sub(a).normalize()); rims.add(m); });

    // ---------- buildings ----------
    const wedge = (b, x, z, s, w, len, h) => { const q = new T.Shape(); q.moveTo(0, 0); q.lineTo(len, 0); q.lineTo(len, .02); q.lineTo(0, h); q.closePath(); const g = new T.ExtrudeGeometry(q, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); if (s < 0) g.rotateY(Math.PI); b.add('ramp', g, new T.Matrix4().makeTranslation(x, 0, z)); for (const k of [-1, 1]) b.beam('yellow', [x, h + .04, z + k * (w / 2 - .12)], [x + s * len, .06, z + k * (w / 2 - .12)], .2, .1); };
    const bollard = (b, x, z) => { b.pipe('safety', [x, 0, z], [x, 1.15, z], .13, 10); for (const y of [.35, .8]) b.pipe('black', [x, y, z], [x, y + .16, z], .135, 10); };
    const docks = [], letters = [];
    // one loading module on a long side: offices at the south end, docks beside them under a canopy
    const bay = (b, x, s, z0, L, yb, H, small, name) => {
      const at = d => x + s * d, off = 8.2, zo = z0 + L - off / 2 - .2, dl = L - off - .4, zd = z0 + dl / 2 + .1, fl = 1.1;
      b.box('wallW', 2.5, yb, off, at(-1.25), 0, zo); b.box('trim', .1, 1.35, 5.2, at(.03), 1.75, zo - .8); b.box('win', .1, 1.15, 5, at(.07), 1.85, zo - .8); for (let i = 1; i < 5; i++) b.box('trim', .1, 1.15, .07, at(.1), 1.85, zo - 3.3 + i);
      b.box('plank', .12, 2.35, 1.15, at(.03), .35, zo + 3); b.box('conc', 1.7, .35, 1.9, at(.8), 0, zo + 3);
      b.box('ramp', 2.5, fl, dl, at(-1.25), 0, zd); b.box('cap', 4.4, .26, dl + .5, at(-.3), yb - .16, zd); b.box('trim', 4.4, .06, dl + .5, at(-.3), yb - .2, zd); for (const k of [-.36, 0, .36]) b.box('lampS', .34, .03, .34, at(.5), yb - .235, zd + k * dl);
      const doors = small ? [0] : [-dl / 4, dl / 4]; doors.forEach((o, i) => { b.box('trim', .1, yb - fl - .1, 4.7, at(-2.46), fl, zd + o); b.box('shutS', .12, yb - fl - .9, 4.4, at(-2.42), fl, zd + o); b.box('win', .1, .5, 4.2, at(-2.42), yb - .75, zd + o); for (const k of [-1, 1]) bollard(b, at(.5), zd + o + k * 2.7); if (i === 0) wedge(b, at(0), zd + o, s, 5, small ? 8 : 13, fl); else docks.push([at(0), zd + o, s]); });
      b.box('trim', .1, 1.5, L - 5, at(.03), yb + 1.55, z0 + L / 2); b.box('win', .1, 1.26, L - 5.3, at(.07), yb + 1.67, z0 + L / 2); const n = Math.round((L - 5.3) / 2); for (let i = 1; i < n; i++) b.box('trim', .1, 1.26, .08, at(.1), yb + 1.67, z0 + 2.65 + i * (L - 5.3) / n);
      if (name) letters.push([name, at(.16), yb + (H - yb) * .74, zo - .4, s]);
    };
    const block = (t, px, py, w, d, H, sides, seg, tag) => { // px, py = drawing corner; w, d in metres
      const b = types[t], x = X(px) + w / 2, z = Z(py) + d / 2, yb = H > 11 ? 5.4 : 4.7, l = sides.includes(-1) ? 2.5 : 0, r = sides.includes(1) ? 2.5 : 0;
      b.box('plank', w - l - r, yb, d, x + (l - r) / 2, 0, z); b.box('clad2', w, H - yb, d, x, yb, z, { edge: true }); b.box('cap', w + .3, .3, d + .3, x, H, z);
      for (const s of [-1, 1]) { b.box('wallW', w, yb, .3, x, 0, z + s * d / 2); b.box('trim', w * .5, 1.5, .1, x, yb + 1.55, z + s * (d / 2 + .03)); b.box('win', w * .5 - .3, 1.26, .1, x, yb + 1.67, z + s * (d / 2 + .07)); }
      for (const s of [-1, 1]) if (!sides.includes(s)) b.box('wallW', .3, yb, d, x + s * w / 2, 0, z);
      const g = new T.PlaneGeometry(w - 1.2, d - 1.2), u = g.attributes.uv, nx = Math.max(1, Math.round(w / 20)), nz = Math.max(1, Math.round(d / 20)); g.rotateX(-Math.PI / 2); g.translate(x, H + .62, z); const gi = g.toNonIndexed(), uu = gi.attributes.uv; for (let i = 0; i < uu.count; i++) uu.setXY(i, uu.getX(i) * nx, uu.getY(i) * nz); (b.parts.pv ||= []).push(gi);
      for (let i = 1; i < seg; i++) b.box('cap', w - 1, .5, .5, x, H + .4, z - d / 2 + i * d / seg); for (const [ww, dd, a, c] of [[w, .4, 0, -d / 2 + .2], [w, .4, 0, d / 2 - .2], [.4, d, -w / 2 + .2, 0], [.4, d, w / 2 - .2, 0]]) b.box('clad2', ww, .9, dd, x + a, H + .1, z + c);
      const n = Math.round(d / 20), L = d / n; for (const s of sides) for (let i = 0; i < n; i++) bay(b, x + s * w / 2, s, z - d / 2 + i * L, L, yb, H, H < 11, tag && (i % Math.max(1, Math.round(n / seg)) === Math.max(1, Math.round(n / seg)) - 1) ? tag() : '');
      boxes[t].push([x, z, w, d, H]);
    };
    const boxes = [[], [], [], []]; let nA = 0, nB = 0, nC = 0;
    for (const y of [82, 201, 319, 681, 799, 917]) block(0, 248, y, 51, 41, 10, [-1, 1], 2, () => 'A' + ++nA);
    for (const y of [79, 716]) block(1, 479, y, 101, 121, 13.2, [-1, 1], 3, () => 'B' + ++nB);
    for (const [y, d, n] of [[465, 91, 3], [716, 121, 4]]) for (const [x, s] of [[863, -1], [1140, 1]]) block(2, x, y, 101, d, 13.2, [s], n, () => 'C' + ++nC);
    for (const [x, s] of [[863, -1], [1140, 1]]) block(3, x, 79, 101, 121, 13.2, [s], 2, null);
    // services building: two wings, a taller entrance and a courtyard
    { const b = svc, x0 = X(473), x1 = X(566), z0 = Z(462), z1 = Z(638), zc = (z0 + z1) / 2, W = x1 - x0, wing = (za, zb) => { b.box('sand2', W, 4.6, zb - za, (x0 + x1) / 2, 0, (za + zb) / 2, { edge: true }); b.box('sand3', W + 1.4, .5, zb - za + 1.4, (x0 + x1) / 2, 4.6, (za + zb) / 2); const g = new T.PlaneGeometry(W * .6, (zb - za) * .72); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2 - 2, 5.14, (za + zb) / 2); (b.parts.pv ||= []).push(g.toNonIndexed()); };
      wing(z0, Z(524)); wing(Z(580), z1); b.box('sand2', X(566) - X(528), 4.6, Z(580) - Z(524), (X(566) + X(528)) / 2, 0, zc); b.box('sand3', X(566) - X(528) + 1, .5, Z(580) - Z(524), (X(566) + X(528)) / 2, 4.6, zc); b.box('sand2', X(512) - X(463), 6.2, Z(604) - Z(498), (X(512) + X(463)) / 2, 0, zc); b.box('sand3', X(512) - X(463) + 3.4, .6, Z(604) - Z(498) + 2, (X(512) + X(463)) / 2 - 1.4, 6.2, zc);
      for (const [x, s] of [[x0, -1], [x1, 1]]) for (let z = z0 + 3; z < z1 - 2; z += 4.2) { if (s < 0 && z > Z(498) - 1 && z < Z(604) + 1) continue; b.box('win', .2, 2.9, 2.6, x + s * .05, .8, z); b.box('sand3', .7, 4.6, .5, x + s * .3, 0, z + 2.1); }
      for (let z = Z(498) + 2; z < Z(604) - 1; z += 3.6) { b.box('win', .2, 4.4, 2.8, X(463) - .05, .3, z); b.box('sand3', .5, 6.2, .5, X(463) - 2.6, 0, z + 1.8); } }
    // gates and fence
    const gate = (x, z, w, d) => { site.box('sand2', w, 1, d, x, 5, z); site.box('sand3', w + .8, .3, d + .8, x, 6, z); const lz = d > w; for (const k of [-1, 0, 1]) site.box('sand2', lz ? w : 1.4, 5, lz ? 1.4 : d, x + (lz ? 0 : k * (w / 2 - 1)), 0, z + (lz ? k * (d / 2 - 1) : 0)); site.box('lampS', lz ? w * .6 : w * .9, .06, lz ? d * .9 : d * .6, x, 4.95, z); };
    gate(X(188), Z(551), 6, 22); gate(X(1494), Z(408), 7, 30); gate(X(793), Z(1073), 30, 7);
    rim.forEach((a, i) => { const c = rim[(i + 1) % rim.length], n = Math.max(1, a.distanceTo(c) / 6 | 0); for (let k = 0; k < n; k++) { const p = a.clone().lerp(c, k / n), q = a.clone().lerp(c, (k + 1) / n), m = p.clone().lerp(q, .5); if (Math.hypot(m.x - X(180), m.z - Z(551)) < 14 || Math.hypot(m.x - X(1506), m.z - Z(408)) < 18 || Math.hypot(m.x - X(793), m.z - Z(1083)) < 18) continue; for (const y of [.5, 1.9]) site.beam('fence', [p.x, y, p.z], [q.x, y, q.z], .07); site.box('sand2', .5, 2.3, .5, p.x, 0, p.z); for (let j = 1; j < 6; j++) { const r = p.clone().lerp(q, j / 6); site.box('fence', .05, 1.6, .05, r.x, .4, r.z); } } });
    for (const y of [150, 270, 390, 520, 640, 760, 880, 1000]) for (const [x, d] of [[404, 1], [785, 1], [1476, -1]]) lampPost(site, X(x), 0, Z(y), d, 0, 9);
    const gs = site.build(), gt = types.map(b => b.build()), gv = svc.build(); scene.add(gs, gv, ...gt);
    // block letters
    const lt = {}; for (const [t, x, y, z, s] of letters) { const small = t[0] === 'A', tx = lt[t] ||= canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#17191c'; g.font = `800 ${h * .92}px Inter, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h * .54); }); const m = new T.Mesh(new T.PlaneGeometry(small ? 4.4 : 6.4, small ? 2.2 : 3.2), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .6 })); m.position.set(x, y, z); m.rotation.y = s * Math.PI / 2; m.userData.noAO = true; m.raycast = () => {}; gt['ABC'.indexOf(t[0])].add(m); }

    // ---------- instanced planting and cars ----------
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), V = new T.Vector3(), SC = new T.Vector3(), col = new T.Color();
    const spread = (fn, list, par = scene) => { const b = new Builder(); fn(b); const g = b.build(), out = []; for (const c of g.children) { if (!c.isMesh) continue; const m = new T.InstancedMesh(c.geometry, c.material, list.length); list.forEach(([x, z, s, y = 0], i) => m.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromAxisAngle(UP, i * 2.4), SC.setScalar(s)))); m.castShadow = m.receiveShadow = true; m.raycast = () => {}; m.computeBoundingSphere(); par.add(m); out.push(m); } return out; };
    const palms = [], along = (x0, y0, x1, y1, step, s = 1.35) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / K / step)); for (let i = 0; i <= n; i++) { const x = X(x0 + (x1 - x0) * i / n), z = Z(y0 + (y1 - y0) * i / n); palms.push([x + rnd() - .5, z + rnd() - .5, s * (.85 + rnd() * .35)]); } };
    along(192, 43, 1496, 43, 13); along(184, 60, 184, 505, 13); along(184, 600, 184, 990, 13); along(200, 1022, 258, 1076, 11); along(1430, 1076, 1500, 1008, 11); along(1502, 470, 1502, 960, 26); along(270, 1073, 470, 1073, 13); along(728, 1073, 748, 1073, 8);
    for (const y of [505, 598]) along(582, y, 742, y, 9, 1.25); for (const y of [447, 656]) along(585, y, 738, y, 10, 1.2); along(272, 551, 425, 551, 10, 1.25); for (const [y, h] of [[442, 503], [600, 655]]) { along(380, y, 460, y, 10, 1.2); along(380, h, 460, h, 10, 1.2); along(380, y + 10, 380, h - 10, 10, 1.2); }
    spread(b => palm(b, 0, 0, 0, 1), palms);
    const shrubs = []; for (const [x0, y0, x1, y1] of [[865, 449, 1118, 449], [1142, 449, 1395, 449], [865, 706, 1118, 706], [1142, 706, 1395, 706], [1130, 82, 1130, 384], [1130, 468, 1130, 694], [1130, 720, 1130, 1020], [186, 60, 186, 500], [186, 600, 186, 990], [200, 45, 1490, 45], [380, 433, 462, 433], [380, 668, 462, 668]]) { const n = Math.hypot(x1 - x0, y1 - y0) / K / 4 | 0; for (let i = 0; i <= n; i++) shrubs.push([X(x0 + (x1 - x0) * i / n) + rnd() * 1.2 - .6, Z(y0 + (y1 - y0) * i / n) + rnd() * 1.2 - .6, .8 + rnd() * .8]); }
    for (const [x, z] of [[-141.4, -67.2], [-139.5, -66.6], [-137, -67], [-134, -66.5], [-131, -67.2]]) shrubs.push([x, z, 1.1 + rnd() * .5]);
    spread(b => bush(b, 0, 0, 0, .9), shrubs);
    // cars
    const prof = (pts, w, y = 0) => { const q = new T.Shape(); pts.forEach(([a, c], i) => i ? q.lineTo(a, c) : q.moveTo(a, c)); const g = new T.ExtrudeGeometry(q, { depth: w - .16, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }); g.translate(0, y, -(w - .16) / 2); g.rotateY(-Math.PI / 2); return g; };
    const paint = (g, c) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); col.set(c); for (let i = 0; i < n; i++) col.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
    const wheels = [], tail = []; for (const z of [-1.35, 1.4]) for (const x of [-.82, .82]) { const g = new T.CylinderGeometry(.34, .34, .24, 14); g.rotateZ(Math.PI / 2); g.translate(x, .34, z); wheels.push(paint(g, '#0c0d0f')); } for (const x of [-.65, .65]) { const g = new T.BoxGeometry(.4, .14, .06); g.translate(x, .78, 2.29); tail.push(paint(g, '#fffbe8')); const h = new T.BoxGeometry(.4, .14, .06); h.translate(x, .82, -2.27); tail.push(paint(h, '#c21e1e')); }
    const carG = T.mergeGeometries([paint(prof([[-2.2, .3], [2.2, .3], [2.2, .72], [1.2, .92], [.5, 1.38], [-1.1, 1.42], [-1.75, 1.02], [-2.2, .95]], 1.8), '#ffffff'), paint(prof([[1.05, .95], [.48, 1.33], [-1.05, 1.36], [-1.62, 1]], 1.86), '#0f161d'), ...wheels, ...tail]);
    const parked = stalls.filter(() => rnd() < .56), cars = new T.InstancedMesh(carG, new T.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .35 }), parked.length); const CC = ['#ffffff', '#f2f3f4', '#ffffff', '#c3c8cd', '#23272c', '#5b636b', '#8f1f22', '#27466f', '#d9cdb8'];
    parked.forEach(([x, z, r], i) => { cars.setMatrixAt(i, M4.compose(V.set(x, .02, z), Q.setFromAxisAngle(UP, r + (rnd() > .7 ? Math.PI : 0)), SC.setScalar(1))); cars.setColorAt(i, col.set(CC[rnd() * CC.length | 0])); }); cars.castShadow = cars.receiveShadow = true; cars.raycast = () => {}; scene.add(cars);
    // trucks at the docks and on the roads
    const tb = new Builder(); truck(tb, 0, 0, 0); const tp = tb.build(); tp.scale.setScalar(1.25); PKL.truckLogos(tp, 0, 0, 0); const docked = [];
    docks.forEach(([x, z, s], i) => { const hero = x < -143 && z > -110 && z < -69; if (hero ? z > -90 : i % 3 === 1) return; const m = tp.clone(); m.position.set(x + s * 6.4, 0, z); m.rotation.y = s * Math.PI / 2; m.userData.t = 1; docked.push(m); scene.add(m); });
    const RT = [[[214, 54], [1469, 54], [1469, 1041], [214, 1041], [214, 54]], [[1455, 1053], [806, 1053], [806, 401], [1455, 401], [1455, 1053]], [[426, 401], [426, 66], [794, 66], [794, 401], [426, 401]], [[794, 701], [794, 1041], [426, 1041], [426, 701], [794, 701]]].map(r => r.map(([x, y]) => new T.Vector3(X(x), .05, Z(y))));
    const movers = [[0, 11, 30], [0, 12, 700], [0, 11, 1250], [1, 10, 100], [1, 10, 620], [2, 8, 60], [3, 8, 200], [2, 8, 420]].map(([r, v, d], i) => { const c = new T.CurvePath(); for (let k = 1; k < RT[r].length; k++) c.add(new T.LineCurve3(RT[r][k - 1], RT[r][k])); const m = tp.clone(); scene.add(m); return { c, v, d, m, len: c.getLength(), yaw: null }; });

    // ---------- the desert and public roads that appear as the model becomes a place ----------
    const sandM = new T.MeshStandardMaterial({ color: '#d2a26a', roughness: 1, transparent: true, opacity: 0 });
    sandM.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vP;\nvoid main() { vP = position.xy;'); s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec2 vP; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); } float fb(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n2(p); p = p * 2.13 + 7.; a *= .5; } return s; }
      void main() {`).replace('#include <map_fragment>', `float f1 = fb(vP / 260.), f2 = fb(vP / 34. + f1 * 3.), f3 = fb(vP / 3.7); vec3 sc = mix(vec3(.62,.36,.17), vec3(.86,.60,.33), smoothstep(.3, .72, f1 * .55 + f2 * .45)); sc = mix(sc, vec3(.42,.26,.14), smoothstep(.56, .8, f2) * .55); sc *= .8 + .42 * f3; float tr = smoothstep(.035, .0, abs(fract(vP.y / 210. + .18 * fb(vP / 330.)) - .5)) * smoothstep(.45, .6, f1); sc = mix(sc, sc * 1.22, tr); diffuseColor.rgb = sc;`); };
    const sand = new T.Mesh(new T.PlaneGeometry(9000, 9000), sandM); sand.rotation.x = -Math.PI / 2; sand.position.y = -.2; sand.renderOrder = -4; sand.receiveShadow = true; sand.userData.noAO = true; sand.raycast = () => {}; scene.add(sand);
    const roadT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#565c62'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},0,.03)`; g.fillRect(rnd() * w, rnd() * h, 3, 3); } g.fillStyle = '#e8e6df'; g.fillRect(2, 0, 1.6, h); g.fillRect(w - 4, 0, 1.6, h); g.fillRect(31, 0, 2, 110); });
    const outer = new T.Group(), rdM = []; scene.add(outer);
    const road = (x0, z0, x1, z1, w = 14) => { const l = Math.hypot(x1 - x0, z1 - z0), t = roadT.clone(); t.repeat.set(1, l / 16); t.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(w, l), new T.MeshStandardMaterial({ map: t, roughness: .92, transparent: true })); m.rotation.set(-Math.PI / 2, 0, -Math.atan2(x1 - x0, z1 - z0) + Math.PI); m.position.set((x0 + x1) / 2, -.12, (z0 + z1) / 2); m.receiveShadow = true; m.renderOrder = -3; m.userData.noAO = true; rdM.push(m.material); outer.add(m); };
    const disc = (x, z, r, c, y) => { const m = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshStandardMaterial({ color: c, roughness: .95, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = -2; m.receiveShadow = true; m.userData.noAO = true; rdM.push(m.material); outer.add(m); };
    const RW = -294, RS = 240, RE = 292; road(RW, -1400, RW, RS); road(RW, RS, RW, 1400); road(RW, RS, 1500, RS); road(-1500, RS, RW, RS); road(RE, -900, RE, RS); road(RW, -262, 900, -262); road(X(180), Z(551), RW, Z(551), 18); road(X(1506), Z(408), RE, Z(408), 24); road(X(793), Z(1083), X(793), RS, 24);
    for (const [x, z] of [[RW, RS], [RE, RS]]) { disc(x, z, 34, '#565c62', -.1); disc(x, z, 20, '#6b8f45', -.06); }
    const op = []; for (let i = 0; i < 26; i++) op.push([RW + 11, -240 + i * 18, 1.3 + rnd() * .3, -.1]); for (let i = 0; i < 30; i++) op.push([RW + 40 + i * 18, RS - 11, 1.2 + rnd() * .3, -.1]); for (const [x, z] of [[RW, RS], [RE, RS]]) for (let i = 0; i < 7; i++) op.push([x + 11 * Math.cos(i * .9), z + 11 * Math.sin(i * .9), 1.4, 0]); spread(b => palm(b, 0, 0, 0, 1), op.filter(([x, z]) => Math.abs(z - Z(551)) > 14 && Math.abs(x - X(793)) > 16), outer);
    const scrub = []; while (scrub.length < 520) { const a = rnd() * 6.283, r = 300 + rnd() ** 1.6 * 900, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x - RW) > 14 && Math.abs(z - RS) > 14 && Math.abs(x - RE) > 14 && Math.abs(z + 262) > 14 && (Math.abs(x) > 270 || Math.abs(z) > 216)) scrub.push([x, z, .7 + rnd() * 1.9, -.2]); } spread(b => bush(b, 0, 0, 0, 1), scrub, outer);
    const cars2 = new T.InstancedMesh(carG, cars.material, 16), c2 = [...Array(16)].map((_, i) => ({ ax: i % 2, d: rnd() * 1600 - 800, v: (i % 4 < 2 ? 1 : -1) * (15 + rnd() * 6) })); c2.forEach((_, i) => cars2.setColorAt(i, col.set(CC[i % CC.length]))); cars2.castShadow = true; cars2.frustumCulled = false; outer.add(cars2);
    scene.fog = new T.FogExp2('#ffffff', 0); scene.fog.color.setRGB(.84, .74, .58);
    const floor = field(1150, -7.5, 13, .15); scene.add(floor); const halo = pool(980, 860, 0, -7.4, 0, '#0a86c4'); halo.renderOrder = -5; scene.add(halo);

    // ---------- glowing outline, links to ports and airports, night pools ----------
    const pts = []; rim.forEach((a, i) => { const c = rim[(i + 1) % rim.length]; for (let k = 0; k < 24; k++) pts.push(a.clone().lerp(c, k / 24).setY(1.6)); }); const per = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true, 'catmullrom', 0), 720, 1.25, 6, true), new T.MeshBasicMaterial({ color: new T.Color('#00c3ee').multiplyScalar(2.4) })); per.raycast = () => {}; scene.add(per);
    const arcs = [[430, 190, 120], [560, -40, 150], [380, -300, 130]].map(([x, z, h]) => { const c = new T.QuadraticBezierCurve3(new T.Vector3(0, 10, 0), new T.Vector3(x * .5, h * 1.7, z * .5), new T.Vector3(x, -6, z)), g = new T.TubeGeometry(c, 90, 1.7, 6), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color('#00c3ee').multiplyScalar(1.7) })), dot = new T.Mesh(new T.SphereGeometry(5, 16, 12), new T.MeshBasicMaterial({ color: new T.Color('#ffffff').multiplyScalar(2) })), ring = pool(70, 70, x, -5, z, '#19c6f2'); scene.add(m, dot, ring); return { c, m, dot, ring }; });
    const pools = []; for (const y of [150, 270, 390, 520, 640, 760, 880, 1000]) for (const x of [412, 794, 1468]) { const m = pool(26, 26, X(x), .14, Z(y)); pools.push(m); scene.add(m); }

    const st = { night: 0, per: 0, arcs: 0, sel: -1, real: 0, near: 0, time: 0 }, lift = [0, 0, 0, 0], dimK = [0, 0, 0, 0], { key } = scene.userData, kd = key.position.clone().normalize(), fillL = scene.children.filter(l => l.isDirectionalLight && l !== key)[0], hemiL = scene.children.find(l => l.isHemisphereLight), warm = new T.Color('#ffd3a0'), tmp = new T.Vector3(), camP = new T.Vector3(0, 1e4, 0), look = new T.Vector3(); let foc = '';
    const focus = () => { const n = st.near, id = n + (n ? [look.x, look.z].map(q => Math.round(q / 12)).join() : ''); if (id === foc) return; foc = id; const e = [345, 110, 48][n], c = key.shadow.camera; key.target.position.set(n ? Math.round(look.x / 12) * 12 : 0, 0, n ? Math.round(look.z / 12) * 12 : 0); key.target.updateMatrixWorld(); key.position.copy(kd).multiplyScalar(n ? 320 : 800).add(key.target.position); Object.assign(c, { left: -e, right: e, top: e, bottom: -e, near: 1, far: n ? 640 : 1500 }); c.updateProjectionMatrix(); key.shadow.normalBias = [.34, .12, .05][n]; key.shadow.bias = -.0004; };
    // zoning colours come from the masterplan legend, translated to the PKL palette: selected type rises and glows
    const groups = [gs, gv, ...gt, tp];
    return {
      scene, st, camP, look, ends: arcs.map(a => a.c), boxes, types: gt,
      centre: i => { const b = boxes[i]; return b.reduce((a, q) => [a[0] + q[0] / b.length, a[1] + q[1] / b.length], [0, 0]); },
      update(dt) {
        st.time += dt; floor.material.uniforms.uT.value = st.time; setNight(groups, st.night); scene.userData.light(st.night); focus();
        const re = st.real, bu = scene.userData.bg; bu.uSky.value = re; sand.visible = outer.visible = re > .01; sandM.opacity = re; rdM.forEach(m => m.opacity = re); scene.fog.density = .00078 * re; floor.material.uniforms.uA.value = 1 - re; floor.visible = halo.visible = rims.visible = plinth.visible = re < .99; halo.material.opacity = .42 * (1 - re);
        key.color.lerp(warm, re * .9); key.intensity += (4.4 - key.intensity) * re * .85 * (1 - st.night); fillL.intensity *= 1 - .6 * re; hemiL.intensity += (1.15 - hemiL.intensity) * re * (1 - st.night);
        const any = st.sel >= 0; uDim.value += ((any ? .75 : 0) - uDim.value) * Math.min(1, dt * 4);
        gt.forEach((g, i) => { const on = st.sel === i; lift[i] += ((on ? 7 : 0) - lift[i]) * Math.min(1, dt * 3.2); dimK[i] += ((any && !on ? .8 : 0) - dimK[i]) * Math.min(1, dt * 4); g.position.y = lift[i]; const u = g.userData.u; u.uDim.value = dimK[i]; u.uGlow.value = lift[i] / 7 * .32; const l = g.userData.lines; l.visible = lift[i] > .05; l.material.opacity = lift[i] / 7; });
        gv.userData.u.uDim.value = uDim.value; docked.forEach(m => m.visible = uDim.value < .3);
        pools.forEach(m => m.material.opacity = st.night * .55); per.visible = st.per > .002; per.geometry.setDrawRange(0, Math.floor(720 * clamp(st.per)) * 36);
        arcs.forEach((a, i) => { const q = smooth(i * .2, i * .2 + .55, st.arcs); a.m.visible = a.dot.visible = a.ring.visible = q > .01; a.m.geometry.setDrawRange(0, Math.floor(90 * q) * 36); a.c.getPoint(q < .99 ? q : (st.time * .35 + i * .3) % 1, a.dot.position); a.ring.material.opacity = q * (.5 + .3 * Math.sin(st.time * 3 + i)); });
        for (const l of movers) { l.d = (l.d + l.v * dt) % l.len; const u = l.d / l.len; l.c.getPoint(u, l.m.position); l.c.getTangent(u, tmp); const y = Math.atan2(tmp.x, tmp.z); if (l.yaw === null || dt > .5) l.yaw = y; else { let k = y - l.yaw; k = Math.atan2(Math.sin(k), Math.cos(k)); l.yaw += k * Math.min(1, dt * 3); } l.m.rotation.y = l.yaw; l.m.visible = l.m.position.distanceTo(camP) > 9; }
        if (outer.visible) { c2.forEach((c, i) => { c.d += c.v * dt; if (c.d > 900) c.d = -900; if (c.d < -900) c.d = 900; const s = Math.sign(c.v) * 3.3; cars2.setMatrixAt(i, M4.compose(c.ax ? V.set(RW + s, -.1, c.d) : V.set(c.d, -.1, RS - s), Q.setFromAxisAngle(UP, c.ax ? (c.v > 0 ? 0 : Math.PI) : (c.v > 0 ? Math.PI / 2 : -Math.PI / 2)), SC.setScalar(1))); }); cars2.instanceMatrix.needsUpdate = true; }
      }
    };
  };
})();
