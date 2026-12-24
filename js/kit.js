// Shared 3D kit: textures, materials with blueprint/dim/glow controls, and a small geometry builder.
window.PKL = window.PKL || {};
(() => {
  const T = THREE;
  const canvasTex = (w, h, draw, srgb = true) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const noise = (base, amp) => (g, w, h) => {
    const d = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const n = (rnd() - .5) * amp;
      for (let k = 0; k < 3; k++) d.data[i * 4 + k] = base + n;
      d.data[i * 4 + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  };
  // size = metres covered by one repeat
  const TEX = {
    ribV: [1.2, canvasTex(128, 8, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#a9adb3'; g.fillRect(i * 32, 0, 5, h); g.fillStyle = '#d9dbde'; g.fillRect(i * 32 + 5, 0, 6, h); } })],
    ribRoof: [1.6, canvasTex(8, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { g.fillStyle = '#a4aab1'; g.fillRect(0, i * 42, w, 5); g.fillStyle = '#d5d9dd'; g.fillRect(0, i * 42 + 5, w, 7); } })],
    panel: [8, canvasTex(256, 256, (g, w, h) => { noise(247, 9)(g, w, h); g.fillStyle = '#b9b6b0'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 64, w, 2); g.fillStyle = '#cfccc6'; g.fillRect(0, 0, 2, h); })],
    slats: [.9, canvasTex(8, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#9b9b9b'; g.fillRect(0, i * 32, w, 5); g.fillStyle = '#dcdcdc'; g.fillRect(0, i * 32 + 5, w, 8); } })],
    asphalt: [9, canvasTex(256, 256, noise(225, 60))],
    gravel: [7, canvasTex(256, 256, noise(205, 100))],
    pave: [2.4, canvasTex(128, 128, (g, w, h) => { noise(244, 14)(g, w, h); g.strokeStyle = '#c3c3c3'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } })],
    slab: [6, canvasTex(256, 256, (g, w, h) => { noise(240, 14)(g, w, h); g.fillStyle = '#bdbdbd'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); })],
    solar: [2.2, canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#16396b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3e6da8'; g.lineWidth = 1.5; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(i * 21.3, 0); g.lineTo(i * 21.3, h); g.moveTo(0, i * 21.3); g.lineTo(w, i * 21.3); g.stroke(); } g.strokeStyle = '#c9d6e6'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); })],
    kerb: [2, canvasTex(64, 8, (g, w, h) => { g.fillStyle = '#e8b21e'; g.fillRect(0, 0, w, h); g.fillStyle = '#17191c'; g.fillRect(0, 0, w / 2, h); })]
  };
  // name: [colour, texture, roughness, metalness, extra]
  const DEF = {
    clad: ['#f1ede4', 'ribV', .55, .12], char: ['#3b424b', 'ribV', .5, .35], charPlain: ['#343b44', null, .7, .1],
    panel: ['#f4eee6', 'panel', .85, 0], roof: ['#cfd6dd', 'ribRoof', .62, .3], roofLt: ['#dfe5ea', 'ribRoof', .45, .35], trim: ['#2a3038', null, .5, .4],
    steel: ['#1f63a8', null, .4, .45], purlin: ['#19b9e6', null, .4, .35], galv: ['#b8c2cb', null, .35, .75],
    slab: ['#d8d9d8', 'slab', .5, .02], conc: ['#bfc1c1', 'pave', .9, 0], asphalt: ['#454d57', 'asphalt', .95, 0], soil: ['#0d3358', null, .5, .25], soilTop: ['#7a6a55', 'gravel', 1, 0],
    gravel: ['#9c917f', 'gravel', 1, 0], lawn: ['#4f7a48', 'gravel', 1, 0], paint: ['#f4f6f7', null, .8, 0], yellow: ['#f0b91f', null, .6, .05], kerb: ['#ffffff', 'kerb', .8, 0],
    shutter: ['#4a525c', 'slats', .45, .5], gold: ['#e0b85c', 'slats', .45, .35], black: ['#14171b', null, .8, .05], white: ['#f7f8f9', null, .4, .08],
    safety2: ['#ff9a1f', null, .4, 0], red: ['#e2312b', null, .35, .25], water: ['#1f9bff', null, .35, .25], sewer: ['#d98b3a', null, .55, .1], kraft: ['#c99d66', null, .9, 0], kraft2: ['#b5854f', null, .9, 0],
    solar: ['#ffffff', 'solar', .18, .45], trunk: ['#8a6a48', null, 1, 0], leaf: ['#4f9a55', null, .7, 0, { side: T.DoubleSide }], leaf2: ['#5f9a50', null, .85, 0], leaf3: ['#7fb062', null, .85, 0], navy: ['#0b3560', null, .4, .3],
    blue: ['#1d6fd8', null, .7, 0], ctx: ['#0f2b4a', null, .9, 0], ctx2: ['#0b2038', null, .95, 0],
    glass: ['#29425c', null, .08, .7, { kind: 'glass' }], lamp: ['#fff4de', null, .4, 0, { kind: 'lamp' }], led: ['#f4fbff', null, .4, 0, { kind: 'led' }],
    cyan: ['#00c3ee', null, .4, 0, { kind: 'cyan' }], sky: ['#dff2fb', null, .25, .1, { kind: 'sky' }]
  };
  const inject = (m, u) => {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', 'uniform float uBlue,uDim,uGlow;\nvoid main() {')
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          float fr_ = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.);
          vec3 c_ = gl_FragColor.rgb;
          c_ = mix(c_, vec3(.004,.028,.075) + vec3(0.,.16,.27) * fr_, uBlue);
          c_ = mix(c_, c_ * .1 + vec3(.002,.008,.02), uDim);
          c_ += vec3(0.,.42,.6) * uGlow * (.07 + .5 * fr_);
          gl_FragColor.rgb = c_;`);
    };
    m.customProgramCacheKey = () => 'pkl';
  };
  const newUniforms = () => ({ uBlue: { value: 0 }, uDim: { value: 0 }, uGlow: { value: 0 } });

  class Builder {
    constructor() { this.parts = {}; this.edges = []; this.u = newUniforms(); }
    add(mat, geo, m4, edge = false) {
      let g = geo.index ? geo.toNonIndexed() : geo.clone();
      if (m4) g.applyMatrix4(m4);
      const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
      const def = DEF[mat]; const s = def[1] ? 1 / TEX[def[1]][0] : 1;
      for (let i = 0; i < p.count; i++) {
        const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
        const u = ay > ax && ay > az ? p.getX(i) : ax > az ? p.getZ(i) : p.getX(i);
        const v = ay > ax && ay > az ? p.getZ(i) : p.getY(i);
        uv[i * 2] = u * s; uv[i * 2 + 1] = v * s;
      }
      const out = new T.BufferGeometry();
      out.setAttribute('position', p); out.setAttribute('normal', n); out.setAttribute('uv', new T.BufferAttribute(uv, 2));
      (this.parts[mat] ||= []).push(out);
      if (edge) this.edges.push(new T.EdgesGeometry(out, 25));
      return this;
    }
    // y is the underside
    box(mat, w, h, d, x, y, z, o = {}) {
      const m = new T.Matrix4().compose(new T.Vector3(x, y + h / 2, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new T.Vector3(1, 1, 1));
      return this.add(mat, new T.BoxGeometry(w, h, d), m, o.edge);
    }
    beam(mat, a, b, w, h = w, edge) {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), d.clone().normalize());
      return this.add(mat, new T.BoxGeometry(d.length(), h, w), new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new T.Vector3(1, 1, 1)), edge);
    }
    pipe(mat, a, b, r, seg = 10) {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
      return this.add(mat, new T.CylinderGeometry(r, r, d.length(), seg), new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new T.Vector3(1, 1, 1)));
    }
    shape(mat, sh, depth, m4, edge = true) { return this.add(mat, new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false }), m4, edge); }
    build() {
      const g = new T.Group(); g.userData.u = this.u; g.userData.mats = [];
      for (const k in this.parts) {
        const [color, tex, roughness, metalness, x = {}] = DEF[k];
        const o = { color, roughness, metalness, side: x.side || T.FrontSide };
        if (tex) { const t = TEX[tex][1]; o.map = t; }
        const m = new T.MeshStandardMaterial(o);
        m.userData.kind = x.kind; inject(m, this.u);
        const mesh = new T.Mesh(T.mergeGeometries(this.parts[k]), m);
        mesh.castShadow = !['lamp', 'led', 'cyan', 'paint'].includes(k); mesh.receiveShadow = true;
        g.add(mesh); g.userData.mats.push(m);
      }
      if (this.edges.length) {
        const lm = new T.LineBasicMaterial({ color: new T.Color('#35d4ff').multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false });
        const l = new T.LineSegments(T.mergeGeometries(this.edges), lm); l.visible = false; l.userData.noAO = true; l.raycast = () => {};
        g.add(l); g.userData.lines = l;
      }
      this.parts = null; this.edges = null;
      return g;
    }
  }
  const setNight = (groups, n) => {
    for (const g of groups) for (const m of g.userData.mats) {
      const k = m.userData.kind; if (!k) continue;
      if (k === 'lamp') { m.emissive.set('#ffbd6b'); m.emissiveIntensity = .5 + 5.5 * n; }
      else if (k === 'led') { m.emissive.set('#d9f3ff'); m.emissiveIntensity = 1.2 + 3.2 * n; }
      else if (k === 'glass') { m.emissive.set('#ffb765'); m.emissiveIntensity = 1.5 * n; }
      else if (k === 'sky') { m.emissive.set('#ffd9a0'); m.emissiveIntensity = 1.1 * n; }
      else if (k === 'cyan') { m.emissive.set('#00c3ee'); m.emissiveIntensity = 1 + 1.6 * n; }
    }
  };

  // ---- shared props -------------------------------------------------------
  const frond = (() => { // one drooping frond: a midrib with paired leaflets, pointing to +z
    const v = [], rib = t => [0, 1.15 * t - 2.5 * t * t, 3.1 * t], n = 13;
    for (let i = 1; i <= n; i++) {
      const t = i / n, [, y, z] = rib(t), l = .95 * Math.sin(Math.PI * Math.min(1, t * .92 + .1)) + .12, t2 = Math.max(0, t - .055), [, y2, z2] = rib(t2);
      for (const k of [-1, 1]) v.push(0, y, z, 0, y2, z2, k * l, y - l * .42, z + .42 * l);
    }
    for (let i = 0; i < 8; i++) { const a = rib(i / 8), c = rib((i + 1) / 8); v.push(-.05, a[1], a[2], .05, a[1], a[2], 0, c[1], c[2]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
  })();
  const palm = (b, x, y, z, s = 1) => {
    for (let i = 0; i < 6; i++) b.add('trunk', new T.CylinderGeometry(.2 * s, .27 * s, .95 * s, 8), new T.Matrix4().makeTranslation(x + .02 * i * i * s, y + (.45 + i * .9) * s, z));
    const X = x + .55 * s, Y = y + 5.5 * s, a0 = rnd() * 6;
    for (let i = 0; i < 17; i++) { const up = i % 3; b.add('leaf', frond, new T.Matrix4().makeRotationY(a0 + i * 2.4).multiply(new T.Matrix4().makeRotationX(-.5 + up * .42)).scale(new T.Vector3(s, s, s)).setPosition(X, Y, z)); }
  };
  const blob = (b, m, r, x, y, z) => { const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 + .13 * Math.sin(X * 7 / r + x) * Math.sin(Y * 6 / r + z) + .08 * Math.sin(Z * 11 / r); p.setXYZ(i, X * k, Y * k * .86, Z * k); g.attributes.normal.setXYZ(i, X / r, Y / r, Z / r); } b.add(m, g, new T.Matrix4().makeTranslation(x, y, z)); };
  const bush = (b, x, y, z, r = .6) => { blob(b, 'leaf2', r * .75, x, y + r * .4, z); blob(b, 'leaf3', r * .5, x + r * .6, y + r * .3, z + r * .25); blob(b, 'leaf2', r * .45, x - r * .5, y + r * .28, z - r * .3); };
  const tree = (b, x, y, z, s = 1) => { b.pipe('trunk', [x, y, z], [x, y + 2.4 * s, z], .16 * s, 6); blob(b, 'leaf2', 1.5 * s, x, y + 3.3 * s, z); blob(b, 'leaf3', 1.05 * s, x + .8 * s, y + 3.9 * s, z + .3 * s); blob(b, 'leaf2', .95 * s, x - .8 * s, y + 3 * s, z - .5 * s); };
  // nose points to +z
  const cabGeo = (() => { const q = new T.Shape(); q.moveTo(-1.05, 0); q.lineTo(-1.05, 2.45); q.quadraticCurveTo(-1, 2.6, -.8, 2.6); q.lineTo(.35, 2.5); q.quadraticCurveTo(.6, 2.46, .7, 2.2); q.lineTo(1.12, 1.2); q.lineTo(1.2, .2); q.lineTo(1.2, 0); q.closePath(); const g = new T.ExtrudeGeometry(q, { depth: 2.2, bevelSize: .1, bevelThickness: .1, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -1.1); g.rotateY(-Math.PI / 2); return g; })();
  const truck = (b, x, y, z, ry = 0) => {
    const M = new T.Matrix4().makeRotationY(ry).setPosition(x, y, z), at = (X, Y, Z) => new T.Matrix4().makeTranslation(X, Y, Z).premultiply(M);
    const bx = (m, w, h, d, X, Y, Z, e) => b.add(m, new T.BoxGeometry(w, h, d), at(X, Y + h / 2, Z), e);
    bx('white', 2.5, 2.75, 7.2, 0, 1.12, -1.35, true); bx('navy', 2.54, .55, 7.24, 0, 1.12, -1.35); bx('cyan', 2.55, .07, 7.25, 0, 1.68, -1.35);
    for (const X of [-1.24, 1.24]) for (const Z of [-4.93, 2.23]) bx('galv', .08, 2.8, .08, X, 1.1, Z);
    for (const X of [-.6, .6]) { bx('galv', 1.14, 2.5, .03, X, 1.25, -4.96); bx('white', 1.1, 2.44, .03, X, 1.28, -4.975); for (const k of [-.18, .18]) bx('galv', .035, 2.4, .04, X * .55 + k * .5, 1.3, -5); } bx('trim', 2.4, .16, .12, 0, .78, -4.95); for (const X of [-1.02, 1.02]) { bx('red', .3, .14, .06, X, .95, -5); bx('safety2', .12, .14, .06, X * .78, .95, -5); }
    bx('black', 2, .45, 9.3, 0, .62, 0); for (const X of [-1.15, 1.15]) bx('trim', .12, .5, 3.2, X, .5, .2);
    b.add('white', cabGeo, at(0, .72, 3.6), true);
    b.add('glass', new T.BoxGeometry(2.05, 1.06, .06), at(0, 2.42, 4.56).multiply(new T.Matrix4().makeRotationX(-.4)));
    for (const X of [-1.21, 1.21]) { bx('glass', .04, .75, .95, X, 2, 3.75); bx('trim', .25, .5, .12, X * 1.12, 2.1, 4.45); }
    bx('trim', 2.3, .35, .16, 0, .62, 4.86); bx('black', 1.4, .4, .06, 0, 1.15, 4.86); for (const X of [-.88, .88]) bx('lamp', .4, .2, .08, X, 1.1, 4.86);
    for (const Z of [-3.7, -2.55, 3.4]) for (const k of [-1, 1]) { const R = new T.Matrix4().makeRotationZ(Math.PI / 2); b.add('black', new T.CylinderGeometry(.52, .52, .36, 20), at(k * 1.05, .52, Z).multiply(R)); b.add('galv', new T.CylinderGeometry(.27, .27, .4, 14), at(k * 1.06, .52, Z).multiply(R)); }
  };
  const CAR = ['white', 'charPlain', 'galv', 'blue'];
  const car = (b, x, y, z, ry = 0, c = CAR[rnd() * 4 | 0]) => {
    const M = new T.Matrix4().makeRotationY(ry).setPosition(x, y, z);
    const bx = (m, w, h, d, X, Y, Z) => b.add(m, new T.BoxGeometry(w, h, d), new T.Matrix4().makeTranslation(X, Y + h / 2, Z).premultiply(M));
    bx(c, 1.8, .7, 4.3, 0, .35, 0); bx('black', 1.6, .55, 2.3, 0, 1.02, -.2); bx(c, 1.55, .08, 1.9, 0, 1.55, -.2);
  };
  const lampPost = (b, x, y, z, dx = 0, dz = 1, h = 8) => {
    b.pipe('trim', [x, y, z], [x, y + h, z], .1, 6); b.beam('trim', [x, y + h, z], [x + dx * 1.8, y + h + .15, z + dz * 1.8], .12);
    b.box('lamp', .5, .12, .5, x + dx * 1.8, y + h, z + dz * 1.8);
  };
  const glowTex = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const pool = (w, d, x, y, z, color = '#ffb35c') => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
    m.userData.noAO = true; m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.raycast = () => {}; return m;
  };

  // ---- scene shell: backdrop + lights ------------------------------------
  let env;
  const stage = (renderer, ext, o = {}) => {
    const sc = new T.Scene();
    env ||= new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), .04).texture;
    sc.environment = env;
    const bg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { uC: { value: new T.Vector2(.5, o.glowY ?? .6) }, uN: { value: 0 }, uW: { value: null }, uWA: { value: 0 }, uWP: { value: new T.Vector4(.5, .75, 1, .3) }, uSky: { value: 0 }, uRay: { value: new T.Matrix4() }, uSun: { value: new T.Vector3(...(o.sky || [.55, .62, .8])).normalize() } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `varying vec2 v; uniform vec2 uC; uniform float uN, uWA; uniform sampler2D uW; uniform vec4 uWP; uniform float uSky; uniform mat4 uRay; uniform vec3 uSun;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
        float cn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
        float cf(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * cn(p); p = mat2(1.6,1.2,-1.2,1.6) * p; a *= .5; } return s; }
        void main(){ vec2 d = (v - uC) * vec2(.95, 1.25); float g = exp(-dot(d,d) * 5.);
          vec3 c = mix(vec3(.0022,.0085,.020), mix(vec3(.007,.040,.105), vec3(.005,.020,.062), uN), g);
          vec2 w = (v - uWP.xy) / uWP.zw + .5;
          if (uWA > 0. && w.x > 0. && w.x < 1. && w.y > 0. && w.y < 1.) { float a = texture2D(uW, w).a; c = mix(c, mix(vec3(.0,.055,.13), vec3(.16,.62,.9), smoothstep(.12, .95, w.y)) * mix(1., .8, uN), a * uWA); }
          if (uSky > 0.) { vec4 q = uRay * vec4(v * 2. - 1., 1., 1.); vec3 r = normalize(q.xyz / q.w); float e = max(r.y, 0.);
            vec3 s = mix(vec3(.86,.77,.62), vec3(.30,.50,.80), smoothstep(0., .30, e)); s = mix(s, vec3(.07,.21,.50), smoothstep(.22, .95, e));
            if (r.y > .015) { vec2 p = r.xz / (r.y + .16) * vec2(1.5, 2.6); float w1 = cf(p * .7 + 3.), cl = smoothstep(.47, .86, cf(p + w1 * 1.7) * .72 + w1 * .34) * smoothstep(.015, .17, r.y); s = mix(s, mix(vec3(.90,.88,.86), vec3(1.05,.97,.86), max(dot(r, uSun), 0.)), cl * .72); }
            float sd = max(dot(r, uSun), 0.); s += vec3(1.,.72,.38) * (.35 * pow(sd, 6.) + .8 * pow(sd, 90.)); c = mix(c, s, uSky); }
          c += (h(gl_FragCoord.xy) - .5) * .0016;
          gl_FragColor = vec4(max(c, 0.), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    bg.frustumCulled = false; bg.renderOrder = -10; bg.userData.noAO = true; sc.userData.bg = bg.material.uniforms; bg.raycast = () => {}; sc.add(bg);
    const key = new T.DirectionalLight('#fff1dc', 3), fill = new T.DirectionalLight('#57b6ff', .7), hemi = new T.HemisphereLight('#cfe6ff', '#3b3a3d', .5);
    const K = (o.key || [-.55, 1, .75]); key.position.set(K[0] * ext * 2, K[1] * ext * 2, K[2] * ext * 2); fill.position.set(...(o.rim || [ext, ext * .45, -ext]));
    key.castShadow = true; const s = key.shadow; s.mapSize.set(4096, 4096); s.bias = -.0004; s.normalBias = ext * .0012;
    Object.assign(s.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: ext * 6 });
    sc.add(key, key.target, fill, hemi);
    const day = new T.Color('#fff1dc'), eve = new T.Color('#7ea6ff');
    sc.userData.light = n => {
      key.color.lerpColors(day, eve, n); key.intensity = (2.05 - 1.5 * n) * (o.sun || 1); fill.intensity = 1.5 - .5 * n; hemi.intensity = .45 - .27 * n;
      sc.environmentIntensity = .46 - .3 * n; bg.material.uniforms.uN.value = n;
    };
    sc.userData.key = key; sc.userData.light(0);
    return sc;
  };
  // the world floor: a field of dots, the same language as the map, with slow ripples running outwards
  const field = (R, y, gap, dot) => {
    const m = new T.Mesh(new T.PlaneGeometry(R * 2, R * 2), new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uR: { value: R }, uG: { value: gap }, uD: { value: dot }, uA: { value: 1 } },
      vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 p; uniform float uT, uR, uG, uD, uA;
        void main(){ vec2 q = p / uG; q.x += step(1., mod(floor(q.y), 2.)) * .5; vec2 f = fract(q) - .5; float r = length(p) / uR;
          float w = pow(.5 + .5 * sin(r * 26. - uT * 1.1), 6.); float s = uD * (.55 + .75 * w); float aa = fwidth(q.y) * .9;
          float d = 1. - smoothstep(s - aa, s + aa, length(f)); d *= mix(1., .35, smoothstep(.25, .9, aa));
          float a = d * pow(max(0., 1. - r), 1.6) * (.38 + .62 * w) * uA;
          gl_FragColor = vec4(mix(vec3(.01,.17,.33), vec3(.0,.55,.85), w), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = -6; m.userData.noAO = true; m.raycast = () => {}; return m;
  };
  const word = (text, ar) => canvasTex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (ar) g.direction = 'rtl';
    const f = n => g.font = ar ? `600 ${n}px Plex` : `800 ${n}px Inter`; f(500); f(500 * (ar ? 1500 : 1800) / g.measureText(text).width);
    if (!ar) g.setTransform(1, 0, -.2, 1, h * .1, 0); g.fillText(text, w / 2, h * (ar ? .47 : .53));
  });
  PKL.kit = { DEF, TEX, field, word, tree, blob, Builder, canvasTex, setNight, palm, bush, truck, car, lampPost, pool, glowTex, stage, rnd };
})();
