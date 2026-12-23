// Inside unit A-11: a walkable warehouse hall that lives in the same coordinates as the Sudair model,
// so the camera can fly through the loading door without a cut. Illustrative interior.
(() => {
  const T = THREE, { clamp, smooth } = PKL.math, { Builder, canvasTex, DEF, TEX, rnd, truck, glowTex } = PKL.kit;
  const X0 = -15, X1 = 11, Z0 = -9, Z1 = 41, FY = .46, TOP = 9, DOOR = 37.5, DOCK = 12.5;
  PKL.hallBox = { X0, X1, Z0, Z1, FY, TOP, DOOR, DOCK, strips: [3.4, -6.5], frame: 6.25 };

  // ---------- textures ----------
  const normalOf = (tex, k = 2) => {
    const c = tex.image, w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, L = (x, y) => s[(((y + h) % h) * w + (x + w) % w) * 4 + 1] / 255;
    return canvasTex(w, h, g => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (L(x - 1, y) - L(x + 1, y)) * k, dy = (L(x, y + 1) - L(x, y - 1)) * k, q = 1 / Math.hypot(dx, dy, 1), i = (y * w + x) * 4; d.data[i] = (dx * q * .5 + .5) * 255; d.data[i + 1] = (dy * q * .5 + .5) * 255; d.data[i + 2] = (q * .5 + .5) * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, false);
  };
  const speck = (g, w, h, n, a, r = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},${rnd() * a})`; const q = rnd() * r + .4; g.fillRect(rnd() * w, rnd() * h, q, q); } };
  const cartons = (cols, rows, wrap) => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#4a3420'; g.fillRect(0, 0, w, h); const cw = w / cols, ch = h / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cw + 2, y = j * ch + 2, a = cw - 4, b = ch - 4, l = 50 + rnd() * 9;
      const q = g.createLinearGradient(x, y, x, y + b); q.addColorStop(0, `hsl(31,40%,${l + 5}%)`); q.addColorStop(1, `hsl(29,40%,${l - 5}%)`); g.fillStyle = q; g.fillRect(x, y, a, b);
      g.fillStyle = 'rgba(235,210,165,.55)'; g.fillRect(x + a * .44, y, a * .12, b); g.fillStyle = 'rgba(70,45,20,.35)'; g.fillRect(x, y + b * .5, a, 1.5);
      if (rnd() > .35) { const lx = x + a * .62, ly = y + b * .16; g.fillStyle = '#f3f1ea'; g.fillRect(lx, ly, a * .27, b * .3); g.fillStyle = '#33373c'; for (let k = 0; k < 9; k++) g.fillRect(lx + a * .03 + k * a * .024, ly + b * .15, a * .012, b * .1); g.fillRect(lx + a * .03, ly + b * .05, a * .16, b * .03); }
      if (rnd() > .5) { g.fillStyle = 'rgba(60,38,18,.55)'; for (const k of [.1, .2]) { g.beginPath(); g.moveTo(x + a * k, y + b * .72); g.lineTo(x + a * (k + .035), y + b * .62); g.lineTo(x + a * (k + .07), y + b * .72); g.fill(); g.fillRect(x + a * (k + .02), y + b * .72, a * .03, b * .14); } }
    }
    speck(g, w, h, 900, .08);
    if (wrap) { g.fillStyle = 'rgba(226,236,244,.5)'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(255,255,255,${.08 + rnd() * .3})`; g.lineWidth = 1 + rnd() * 7; const y = rnd() * h; g.beginPath(); g.moveTo(-10, y); g.quadraticCurveTo(w / 2, y + rnd() * 26 - 13, w + 10, y + rnd() * 70 - 35); g.stroke(); } }
  });
  const crate = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d7dade'; g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const x = i * 128, y = j * 64; g.fillStyle = '#6d7278'; g.fillRect(x, y, 128, 3); g.fillRect(x, y, 3, 64); g.fillStyle = '#b4b9be'; for (let k = 0; k < 7; k++) g.fillRect(x + 12 + k * 16, y + 16, 5, 40); g.fillStyle = '#50555b'; g.fillRect(x + 46, y + 9, 36, 9); } });
  const deckT = canvasTex(256, 16, (g, w, h) => { g.fillStyle = '#eee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const q = g.createLinearGradient(i * 64, 0, i * 64 + 64, 0); q.addColorStop(0, '#8b9097'); q.addColorStop(.14, '#f4f5f6'); q.addColorStop(.5, '#fbfbfb'); q.addColorStop(.62, '#c9cdd1'); q.addColorStop(1, '#a6abb1'); g.fillStyle = q; g.fillRect(i * 64, 0, 64, h); } });
  const wallT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f1f0ec'; g.fillRect(0, 0, w, h); speck(g, w, h, 5000, .035, 3); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(120,112,100,${rnd() * .035})`; g.fillRect(rnd() * w, 0, 10 + rnd() * 50, h); } g.fillStyle = '#9d9b96'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); g.fillStyle = '#ffffff'; g.fillRect(0, 3, w, 2); });
  const woodT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#c09a68'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(95,64,30,${rnd() * .25})`; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd() * 6 - 3, w * .6, y + rnd() * 6 - 3, w, y); g.stroke(); } });
  Object.assign(TEX, { deck: [1.6, deckT], wallIn: [5, wallT], wood: [1.2, woodT] });
  Object.assign(DEF, {
    wallIn: ['#f3f2ee', 'wallIn', .78, 0], deck: ['#dfe3e6', 'deck', .5, .35], frame: ['#c9d0d6', null, .42, .35], rackB: ['#1c4f9c', null, .38, .35], rackO: ['#f0701c', null, .38, .3], wood: ['#ffffff', 'wood', .85, 0],
    fork: ['#f5a30f', null, .32, .15], rubber: ['#17191b', null, .85, 0], grey: ['#7d868e', null, .5, .4], desk: ['#e9e4da', null, .5, 0], carpet: ['#33475c', null, .95, 0], safety: ['#ffd21a', null, .5, 0], ex: ['#13a35b', null, .5, 0],
    warm: ['#ffe9c8', null, .5, 0, { kind: 'in', e: 2.2 }], ledIn: ['#ffffff', null, .5, 0, { kind: 'in', e: 7 }], skyIn: ['#e8f4ff', null, .5, 0, { kind: 'in', e: 3.4 }], screen: ['#8fd8ff', null, .4, 0, { kind: 'in', e: 1.1 }]
  });

  // ---------- the hall ----------
  PKL.hall = (renderer, scene) => {
    const root = new T.Group(); scene.add(root); const mats = new Set();
    const b = new Builder(), W = X1 - X0, D = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, frames = []; for (let z = Z0; z <= Z1 + .1; z += 6.25) frames.push(z);

    // walls with the two door openings, skirting, columns
    const wallX = (z0, z1, y0 = FY, y1 = TOP) => b.box('wallIn', .1, y1 - y0, z1 - z0, X1 - .36, y0, (z0 + z1) / 2);
    wallX(Z0, DOCK - 2.3); wallX(DOCK + 2.3, DOOR - 2.3); wallX(DOOR + 2.3, Z1); for (const z of [DOCK, DOOR]) wallX(z - 2.3, z + 2.3, 5.4);
    b.box('wallIn', .1, TOP - FY, D, X0 + .05, FY, cz); for (const z of [Z0 + .35, Z1 - .35]) b.box('wallIn', W, TOP - FY, .1, cx, FY, z);
    for (const z of [DOCK, DOOR]) { for (const k of [-1, 1]) { b.box('safety', .16, 1.1, .16, X1 - 1, FY, z + k * 2.6); b.box('trim', .12, 5.1, .14, X1 - .46, FY, z + k * 2.35); } b.box('trim', .5, .55, 5.2, X1 - .6, 5.35, z); b.box('safety', .02, .12, 4.6, X1 - .86, 5.5, z); }
    frames.forEach((z, i) => {
      const zz = clamp(z, Z0 + .6, Z1 - .6);
      for (const x of [X0 + .32, X1 - .62]) { b.box('frame', .36, TOP - FY, .06, x, FY, zz - .15); b.box('frame', .36, TOP - FY, .06, x, FY, zz + .15); b.box('frame', .05, TOP - FY, .3, x, FY, zz); b.box('safety', .4, 1.2, .4, x, FY, zz); b.box('black', .41, .16, .41, x, FY + .5, zz); }
      b.box('frame', W, .05, .3, cx, 8.12, zz); b.box('frame', W, .05, .3, cx, 8.78, zz); b.box('frame', W, .66, .04, cx, 8.14, zz); // rafter
      for (const [x, k] of [[X0 + .4, 1], [X1 - .7, -1]]) b.beam('frame', [x, 6.9, zz], [x + k * 1.9, 8.2, zz], .1, .3);
      if (i < frames.length - 1 && (i === 0 || i === frames.length - 2)) { const a = zz + .3, c = Math.min(z + 6.25, Z1 - .6) - .3; for (const x of [X0 + .3]) { b.pipe('galv', [x, FY + .3, a], [x, 7.9, c], .035, 6); b.pipe('galv', [x, 7.9, a], [x, FY + .3, c], .035, 6); } }
    });
    for (let x = X0 + 1.2; x < X1; x += 1.9) b.box('galv', .07, .2, D - .8, x, 8.82, cz);
    // roof deck with real openings for daylight
    const S = PKL.hallBox.strips, sw = .9, cuts = [X0, S[1] - sw, S[1] + sw, S[0] - sw, S[0] + sw, X1];
    for (const i of [0, 2, 4]) b.box('deck', cuts[i + 1] - cuts[i], .08, D, (cuts[i] + cuts[i + 1]) / 2, TOP, cz);
    for (const x of S) for (let i = 0; i < frames.length; i++) b.box('deck', sw * 2, .08, i && i < frames.length - 1 ? 1.3 : 1.4, x, TOP, clamp(frames[i], Z0 + .6, Z1 - .6));

    // services: sprinkler main and drops, cable trays, LED lines
    const pipeY = 7.75;
    b.pipe('red', [1.4, pipeY, Z0 + 1], [1.4, pipeY, Z1 - 1.2], .1, 14); b.pipe('red', [1.4, pipeY, Z1 - 1.2], [1.4, FY + .6, Z1 - .75], .1, 14);
    for (let z = Z0 + 2.4; z < Z1 - 1; z += 3.1) { b.pipe('red', [X0 + 1, pipeY + .12, z], [X1 - 1.4, pipeY + .12, z], .035, 8); for (let x = X0 + 2; x < X1 - 1; x += 3) { b.pipe('red', [x, pipeY - .06, z], [x, pipeY + .12, z], .025, 6); b.pipe('galv', [x, pipeY - .09, z], [x, pipeY - .06, z], .06, 8); } }
    for (const x of [-10, 5.6]) { b.box('galv', .5, .02, D - 2, x, 7.5, cz); for (const k of [-.25, .25]) b.box('galv', .02, .1, D - 2, x + k, 7.5, cz); for (const k of [-.12, 0, .1]) b.pipe('black', [x + k, 7.56, Z0 + 1], [x + k, 7.56, Z1 - 1], .025, 6); }
    const led = new Builder(); for (const x of [-10, -1.2, 7.4]) for (let z = Z0 + 3.1; z < Z1 - 1; z += 3.12) { led.box('ledIn', .16, .03, 1.7, x, 7.2, z); b.box('white', .24, .08, 1.8, x, 7.23, z); for (const k of [-.7, .7]) b.pipe('galv', [x, 7.3, z + k], [x, 8.2, z + k], .008, 4); }
    const skyB = new Builder(); for (const x of S) for (let i = 0; i < frames.length - 1; i++) skyB.box('skyIn', sw * 2, .04, 5.1, x, TOP + .1, frames[i] + 3.12);

    // wall equipment: fire hose cabinet, extinguishers, electrical panels, exit sign
    b.box('red', .9, 1, .3, 5.2, FY + .9, Z1 - .58); b.box('glass', .7, .8, .02, 5.2, FY + 1, Z1 - .74); for (const x of [6.2, 6.6]) b.pipe('red', [x, FY + .35, Z1 - .62], [x, FY + .95, Z1 - .62], .1, 14);
    const swT = canvasTex(1024, 560, (g, w, h) => { // switchgear front: doors, meters, vents, labels
      for (let i = 0; i < 4; i++) { const x = i * 256, q = g.createLinearGradient(x, 0, x + 256, 0); q.addColorStop(0, '#b9c0c5'); q.addColorStop(.5, '#d6dbde'); q.addColorStop(1, '#adb4ba'); g.fillStyle = q; g.fillRect(x, 0, 256, h); g.strokeStyle = '#4d555c'; g.lineWidth = 3; g.strokeRect(x + 1, 1, 254, h - 2); g.lineWidth = 2; g.strokeRect(x + 14, 14, 228, 150); g.strokeRect(x + 14, 176, 228, 300); g.fillStyle = '#0a3a68'; g.fillRect(x + 14, 14, 228, 22);
        g.fillStyle = '#15242f'; g.fillRect(x + 32, 52, 88, 58); g.fillStyle = '#6fe0ff'; g.font = '600 20px Inter'; g.textAlign = 'left'; g.fillText(['DB 1', 'DB 2', 'DB 3', 'DB 4'][i], x + 40, 78); g.fillRect(x + 40, 90, 30 + i * 11, 5); for (let k = 0; k < 3; k++) { g.fillStyle = ['#e23b30', '#f1b421', '#28b463'][k]; g.beginPath(); g.arc(x + 146 + k * 32, 70, 9, 0, 7); g.fill(); g.strokeStyle = '#59626a'; g.lineWidth = 2; g.stroke(); } g.fillStyle = '#23282d'; g.fillRect(x + 138, 104, 80, 34); g.fillStyle = '#d33'; g.fillRect(x + 168, 108, 18, 26);
        g.fillStyle = '#ffd21a'; g.beginPath(); g.moveTo(x + 128, 212); g.lineTo(x + 162, 270); g.lineTo(x + 94, 270); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(x + 132, 226); g.lineTo(x + 118, 250); g.lineTo(x + 127, 250); g.lineTo(x + 122, 265); g.lineTo(x + 139, 243); g.lineTo(x + 130, 243); g.fill();
        g.fillStyle = '#2c3339'; g.fillRect(x + 216, 300, 12, 62); for (let k = 0; k < 9; k++) { g.fillStyle = '#5d666d'; g.fillRect(x + 50, 392 + k * 8, 156, 3); } g.fillStyle = '#3a4147'; g.fillRect(x, 496, 256, 64); } });
    swT.wrapS = swT.wrapT = T.ClampToEdgeWrapping; const swM = new T.MeshStandardMaterial({ map: swT, normalMap: normalOf(swT, .8), roughness: .42, metalness: .15 }); mats.add(swM); const swg = new T.Mesh(new T.PlaneGeometry(4.08, 2.2), swM); swg.position.set(-1.87, FY + 1.1, Z1 - .935); swg.rotation.y = Math.PI; swg.receiveShadow = true; root.add(swg); b.box('grey', 4.08, 2.2, .5, -1.87, FY, Z1 - .68); b.box('safety', 5, .02, .1, -1.87, FY + .005, Z1 - 1.9);
    for (let i = 0; i < 6; i++) b.pipe('galv', [-3.6 + i * .6, FY + 2.2, Z1 - .62], [-3.6 + i * .6, 7.5, Z1 - .62], .04, 8);
    b.box('ex', .9, .32, .05, 8.2, 5.7, Z1 - .5); b.box('ex', .05, .32, .9, X1 - .5, 5.95, 30);

    // racking: four rows, eleven bays, four levels
    const rows = [[-13.75, 1], [-6.15, -1], [-4.95, 1], [2.55, -1], [3.75, 1]], RZ0 = -4.6, BAY = 2.78, N = 10, LV = [.12, 2.05, 3.95, 5.85].map(y => y + FY), DEP = 1.05;
    const loads = [[], [], [], []], pal = [];
    for (const [x, face] of rows) {
      for (let i = 0; i <= N; i++) { const z = RZ0 + i * BAY; for (const k of [-DEP / 2, DEP / 2]) b.box('rackB', .1, 7.1, .09, x + k, FY, z); for (let j = 0; j < 6; j++) b.beam('rackB', [x - DEP / 2, FY + .3 + j * 1.1, z], [x + DEP / 2, FY + .3 + (j + 1) * 1.1 * (1) - .1, z], .04, .04); for (const k of [-DEP / 2, DEP / 2]) b.box('safety', .16, .42, .16, x + k, FY, z); }
      for (let i = 0; i < N; i++) for (let l = 0; l < 4; l++) {
        const z = RZ0 + (i + .5) * BAY, y = LV[l]; if (l) for (const k of [-DEP / 2, DEP / 2]) b.box('rackO', .06, .13, BAY - .1, x + k, y - .14, z);
        for (const q of [-.66, .66]) { if (rnd() < (l === 3 ? .3 : .1)) continue; const h = .75 + rnd() * .68, type = rnd() < .45 ? 0 : rnd() < .5 ? 1 : rnd() < .55 ? 2 : 3; pal.push([x, l ? y : FY, z + q, 0]); loads[type].push([x, (l ? y : FY) + .15, z + q, 1.02, h, 1.12, (rnd() - .5) * .05]); }
      }
    }
    // staging pallets near the doors
    for (const [x, z, h] of [[-3.6, 27.5, 1.1], [-3.6, 29, 1.35], [-5, 27.6, .9], [8.6, 24.2, 1.3], [8.6, 22.6, 1], [8.6, 21, 1.4], [7.2, 6.4, 1.2], [8.7, 6.4, 1.1], [8.7, 4.7, 1.35]]) { pal.push([x, FY, z, rnd() * .06]); loads[rnd() < .5 ? 1 : 0].push([x, FY + .15, z, 1.02, h, 1.12, rnd() * .06]); }

    // office pod with glass fronts, facing the door
    const OX = -7.6, OZ = 33.6, OH = 3.3, o = new Builder(), glass = [];
    o.box('carpet', OX - X0, .03, Z1 - OZ, (X0 + OX) / 2, FY, (OZ + Z1) / 2); o.box('white', OX - X0 + .3, .22, Z1 - OZ + .3, (X0 + OX) / 2, FY + OH, (OZ + Z1) / 2); o.box('navy', .3, 1.75, Z1 - OZ, OX, FY + OH + .22, (OZ + Z1) / 2); o.box('cyan', .32, .06, Z1 - OZ, OX, FY + OH + .16, (OZ + Z1) / 2);
    for (let z = OZ; z <= Z1; z += 1.85) o.box('trim', .08, OH, .08, OX, FY, Math.min(z, Z1 - .4)); for (let x = X0 + .2; x <= OX + .1; x += 1.85) o.box('trim', .08, OH, .08, x, FY, OZ); o.box('trim', .1, .12, Z1 - OZ, OX, FY, (OZ + Z1) / 2); o.box('trim', OX - X0, .12, .1, (X0 + OX) / 2, FY, OZ);
    for (const [x, z] of [[-9.7, 35.6], [-12.6, 35.6], [-9.7, 38.6], [-12.6, 38.6]]) { o.box('desk', 1.7, .05, .8, x, FY + .72, z); for (const k of [-.75, .75]) o.box('trim', .05, .72, .7, x + k, FY, z); o.box('trim', .6, .38, .03, x, FY + .9, z - .2); o.box('screen', .56, .34, .01, x, FY + .92, z - .18); o.box('trim', .06, .15, .06, x, FY + .77, z - .22); o.box('charPlain', .5, .08, .5, x, FY + .46, z + .75); o.box('charPlain', .48, .6, .07, x, FY + .52, z + 1); o.pipe('galv', [x, FY + .05, z + .75], [x, FY + .46, z + .75], .03, 8); }
    for (const x of [-10, -12.8]) for (const z of [35.6, 38.6]) o.box('warm', 1.3, .03, .35, x, FY + OH - .04, z);
    o.box('leaf2', .5, .9, .5, -8.3, FY + .4, 40.2); o.box('white', .5, .4, .5, -8.3, FY, 40.2);
    const glassM = new T.MeshStandardMaterial({ color: '#bfe0ee', transparent: true, opacity: .16, roughness: .04, metalness: .1, depthWrite: false }); mats.add(glassM);
    for (const [w, x, z, ry] of [[Z1 - OZ, OX + .02, (OZ + Z1) / 2, Math.PI / 2], [OX - X0, (X0 + OX) / 2, OZ - .02, Math.PI]]) { const m = new T.Mesh(new T.PlaneGeometry(w, OH), glassM); m.position.set(x, FY + OH / 2, z); m.rotation.y = ry; m.userData.noAO = true; glass.push(m); root.add(m); }
    const logoT = canvasTex(960, 344, () => {}); logoT.wrapS = logoT.wrapT = T.ClampToEdgeWrapping; { const im = new Image(); im.onload = () => { logoT.image.getContext('2d').drawImage(im, 0, 0, 960, 344); logoT.needsUpdate = true; }; im.src = PKL.logo; }
    const logoM = new T.MeshStandardMaterial({ map: logoT, emissiveMap: logoT, emissive: '#ffffff', emissiveIntensity: .9, transparent: true, roughness: .4 }); mats.add(logoM);
    const logo = new T.Mesh(new T.PlaneGeometry(3.9, 1.4), logoM); logo.position.set(OX + .17, FY + OH + 1.1, 37.4); logo.rotation.y = Math.PI / 2; logo.userData.noAO = true; root.add(logo);
    // packing bench by the right wall
    b.box('wood', 1, .06, 3, 9.6, FY + .9, 28.6); for (const z of [27.3, 29.9]) b.box('rackB', .9, .9, .06, 9.6, FY, z); b.box('rackB', .06, 1.1, 3, 10.1, FY + .9, 28.6); b.box('wood', .4, .05, 3, 9.95, FY + 1.75, 28.6); for (const z of [27.7, 28.3, 29.3]) b.box('kraft', .35, .3, .42, 9.95, FY + 1.8, z); b.box('kraft', .5, .35, .6, 9.5, FY + .96, 28.4); b.box('screen', .02, .32, .5, 10, FY + 1.35, 29.4);

    // truck at the second door, backed in
    const tb = new Builder(); truck(tb, 0, 0, 0); const tk = tb.build(); tk.scale.setScalar(1.25); tk.rotation.y = Math.PI / 2; tk.position.set(X1 + 6.6, 0, DOCK); PKL.truckLogos(tk, 0, 0, 0);

    const gb = b.build(), gl = led.build(), gs = skyB.build(), go = o.build(); root.add(gb, gl, gs, go, tk);
    for (const g of [gl, gs]) g.traverse(m => { m.castShadow = false; m.userData.noAO = true; });
    for (const g of [gb, gl, gs, go]) for (const m of g.userData.mats) { mats.add(m); if (m.userData.kind === 'in') { const e = Object.values(DEF).find(d => d[4]?.kind === 'in' && new T.Color(d[0]).equals(m.color)); m.emissive.copy(m.color); m.emissiveIntensity = e ? e[4].e : 2; } if (m.userData.kind === 'cyan') { m.emissive.set('#00c3ee'); m.emissiveIntensity = 1.6; } }

    // instanced pallets and loads
    const pg = (() => { const p = new Builder(), q = []; const add = (w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y + h / 2, z); q.push(g); }; for (let i = 0; i < 5; i++) add(1.1, .022, .15, 0, .122, -.5 + i * .25); for (const x of [-.48, 0, .48]) { add(.1, .1, 1.18, x, .02, 0); } for (const z of [-.5, 0, .5]) add(1.1, .02, .12, 0, 0, z); return T.mergeGeometries(q); })();
    const M = new T.Matrix4(), E = new T.Euler(), Qn = new T.Quaternion(), V = new T.Vector3(), Sc = new T.Vector3(), col = new T.Color();
    const inst = (geo, mat, list, f) => { const m = new T.InstancedMesh(geo, mat, Math.max(1, list.length)); list.forEach((q, i) => { M.compose(V.set(q[0], q[1] + (f ? q[4] / 2 : 0), q[2]), Qn.setFromEuler(E.set(0, q[f ? 6 : 3] || 0, 0)), f ? Sc.set(q[3], q[4], q[5]) : Sc.set(1, 1, 1)); m.setMatrixAt(i, M); if (f) m.setColorAt(i, f(col, i)); }); m.castShadow = m.receiveShadow = true; mats.add(mat); root.add(m); m.computeBoundingSphere(); return m; };
    inst(pg, new T.MeshStandardMaterial({ map: woodT, roughness: .9 }), pal);
    const box = new T.BoxGeometry(1, 1, 1), c1 = cartons(3, 3), c2 = cartons(2, 4, true), c3 = cartons(2, 3);
    const lm = (map, r, k, x = {}) => new T.MeshStandardMaterial({ map, normalMap: normalOf(map, k), roughness: r, ...x });
    const warmV = c => c.setHSL(.085, .12, .78 + rnd() * .2);
    const loadMats = [lm(c1, .86, 1.6), lm(c2, .3, 1.2, { envMapIntensity: 1.3 }), lm(crate, .45, 2.2), lm(c3, .86, 1.6)];
    [warmV, c => c.setScalar(.92 + rnd() * .08), c => c.set(['#2d74c4', '#2d74c4', '#c9ced3', '#d9502e'][rnd() * 4 | 0]), warmV].forEach((f, i) => inst(box, loadMats[i], loads[i], f));

    // ---------- floor: sealed concrete with markings, baked contact shading and a real mirror pass ----------
    const PX = 56, floorT = canvasTex(W * PX, D * PX, (g, w, h) => {
      const at = (x, z) => [(x - X0) * PX, (z - Z0) * PX];
      g.fillStyle = '#a9adae'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const r = 60 + rnd() * 330, x = rnd() * w, y = rnd() * h, q = g.createRadialGradient(x, y, 0, x, y, r), c = rnd() > .5 ? '216,218,216' : '116,121,124'; q.addColorStop(0, `rgba(${c},${.05 + rnd() * .1})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
      speck(g, w, h, 26000, .09, 2.4);
      g.strokeStyle = 'rgba(66,70,73,.75)'; g.lineWidth = 2; for (let x = 0; x <= W; x += 5.2) { g.beginPath(); g.moveTo(x * PX, 0); g.lineTo(x * PX, h); g.stroke(); } for (let z = 0; z <= D; z += 5) { g.beginPath(); g.moveTo(0, z * PX); g.lineTo(w, z * PX); g.stroke(); }
      // tyre marks
      g.lineCap = 'round'; for (let i = 0; i < 44; i++) { g.strokeStyle = `rgba(34,36,38,${.03 + rnd() * .07})`; g.lineWidth = 9; const lane = [-1.2, 7.4, -10][rnd() * 3 | 0] + rnd() * 1.6 - .8, [x, y] = at(lane, -6 + rnd() * 14), [x2, y2] = at(lane + rnd() * .7 - .35, 20 + rnd() * 16); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 10, (y + y2) / 2, x2 - 14, (y + y2) / 2, x2, y2); g.stroke(); }
      const line = (c, lw, ...p) => { g.strokeStyle = c; g.lineWidth = lw * PX; g.lineCap = 'butt'; g.beginPath(); p.forEach((q, i) => { const [x, y] = at(...q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
      const yel = '#eab61c'; for (const x of [-4.15, 1.75]) line(yel, .12, [x, RZ0 - .3], [x, 26]); line(yel, .12, [4.55, RZ0 - .3], [4.55, 26]); line(yel, .12, [-6.95, RZ0 - .3], [-6.95, 26]); line(yel, .12, [-13, RZ0 - .3], [-13, 26]);
      // walkway from the door to the office
      g.fillStyle = 'rgba(28,122,92,.82)'; { const [x, y] = at(-7.2, 31.2); g.fillRect(x, y, 15.4 * PX, 1.5 * PX); } line('#f0f2f1', .08, [-7.2, 31.2], [8.2, 31.2]); line('#f0f2f1', .08, [-7.2, 32.7], [8.2, 32.7]);
      // hatched loading zones
      for (const z of [DOCK, DOOR]) { const [x, y] = at(8, z - 2.4), a = 2.5 * PX, c = 4.8 * PX; g.save(); g.beginPath(); g.rect(x, y, a, c); g.clip(); g.strokeStyle = yel; g.lineWidth = .16 * PX; for (let k = -10; k < 20; k++) { g.beginPath(); g.moveTo(x + k * .55 * PX, y); g.lineTo(x + k * .55 * PX + c, y + c); g.stroke(); } g.restore(); g.strokeStyle = yel; g.lineWidth = .12 * PX; g.strokeRect(x, y, a, c); }
      g.save(); { const [x, y] = at(4.2, DOOR); g.translate(x, y); } g.rotate(-Math.PI / 2 + Math.PI); g.rotate(Math.PI); g.fillStyle = 'rgba(244,246,246,.85)'; g.font = `800 ${1.5 * PX}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A-11', 0, 0); g.restore();
      speck(g, w, h, 9000, .16, 2.2);
      // contact shading under everything that stands on the floor
      g.save(); g.filter = `blur(${.32 * PX}px)`; g.fillStyle = 'rgba(8,11,15,.62)'; const sh = (x0, z0, x1, z1) => { const [x, y] = at(x0, z0); g.fillRect(x, y, (x1 - x0) * PX, (z1 - z0) * PX); };
      for (const [x] of rows) sh(x - .6, RZ0 - .1, x + .6, RZ0 + N * BAY + .1); sh(X0 - 1, Z0 - 1, X0 + .3, Z1 + 1); sh(X0, Z0 - 1, X1, Z0 + .4); sh(X0, Z1 - .5, X1, Z1 + 1); sh(9.1, 27, 10.3, 30.2); for (const q of pal.slice(-9)) sh(q[0] - .55, q[2] - .62, q[0] + .55, q[2] + .62); sh(-4, 40, .6, 41); g.restore();
    }); floorT.wrapS = floorT.wrapT = T.ClampToEdgeWrapping; floorT.anisotropy = 16;
    const mirror = new T.WebGLRenderTarget(540, 960, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), mU = { tR: { value: mirror.texture }, uTM: { value: new T.Matrix4() }, uRA: { value: 0 } };
    const fm = new T.MeshStandardMaterial({ map: floorT, roughness: .42, metalness: 0 }); mats.add(fm);
    fm.onBeforeCompile = s => { Object.assign(s.uniforms, mU);
      s.vertexShader = s.vertexShader.replace('void main() {', 'uniform mat4 uTM; varying vec4 vR; varying vec3 vWp;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vR = uTM * vec4(transformed, 1.); vWp = transformed;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform sampler2D tR; uniform float uRA; varying vec4 vR; varying vec3 vWp;
        float hh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
        void main() {`).replace('#include <opaque_fragment>', `#include <opaque_fragment>
          if (uRA > 0.) { vec2 q = vR.xy / vR.w; float n1 = vn(vWp.xz * 1.3), n2 = vn(vWp.xz * 7.); q += (vec2(vn(vWp.xz * 11.), vn(vWp.zx * 11. + 7.)) - .5) * .006;
            float dist = length(vViewPosition), sp = .0035 + .012 * n1; vec3 c = vec3(0.); for (int i = 0; i < 6; i++) { float a = float(i) - 2.5; c += texture2D(tR, q + vec2(a * sp * .35, a * sp), 1.5 + n1 * 1.6).rgb; } c /= 6.;
            float f = 1. - abs(dot(normalize(vViewPosition), normal)); f = .075 + .62 * f * f * f * f; gl_FragColor.rgb += min(c, vec3(4.)) * f * uRA * (.72 + .4 * n2 * n1); }`); };
    const fg = new T.PlaneGeometry(W, D); fg.rotateX(-Math.PI / 2); fg.translate(cx, FY, cz); const floor = new T.Mesh(fg, fm); floor.receiveShadow = true; root.add(floor);

    // ---------- light shafts and dust ----------
    const shaftT = canvasTex(64, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.5, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const p = g.createLinearGradient(0, 0, w, 0); p.addColorStop(0, 'rgba(0,0,0,0)'); p.addColorStop(.25, '#000'); p.addColorStop(.75, '#000'); p.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = p; g.fillRect(0, 0, w, h); });
    shaftT.wrapS = shaftT.wrapT = T.ClampToEdgeWrapping; const shM = new T.MeshBasicMaterial({ map: shaftT, color: '#ffe6bf', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const dirS = [-.55 / .95, -1, -.8 / .95], sv = [], su = [], quad = (p, q, L) => { const r = p.map((a, i) => a + dirS[i] * L), t = q.map((a, i) => a + dirS[i] * L); sv.push(...p, ...r, ...q, ...q, ...r, ...t); su.push(0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0); };
    for (const x of S) for (let i = 0; i < frames.length - 1; i++) { const a = frames[i] + .7, c = frames[i] + 5.55; for (let k = 0; k < 3; k++) { const X = x - .7 + k * .7; quad([X, TOP, a], [X, TOP, c], 8.4); } for (let k = 0; k < 4; k++) { const z = a + .4 + k * 1.35; quad([x - .9, TOP, z], [x + .9, TOP, z], 8.4); } }
    const shG = new T.BufferGeometry(); shG.setAttribute('position', new T.Float32BufferAttribute(sv, 3)); shG.setAttribute('uv', new T.Float32BufferAttribute(su, 2)); const shafts = new T.Mesh(shG, shM); shafts.userData.noAO = true; shafts.renderOrder = 5; root.add(shafts);
    const dN = 900, dp = new Float32Array(dN * 3); for (let i = 0; i < dN; i++) { dp[i * 3] = X0 + 1 + rnd() * (W - 2); dp[i * 3 + 1] = FY + .3 + rnd() * 7; dp[i * 3 + 2] = Z0 + 1 + rnd() * (D - 2); }
    const dG = new T.BufferGeometry(); dG.setAttribute('position', new T.BufferAttribute(dp, 3)); const dust = new T.Points(dG, new T.PointsMaterial({ map: glowTex, color: '#fff0d6', size: .035, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); dust.userData.noAO = true; root.add(dust);

    // ---------- people ----------
    const pm = (c, r = .85) => { const m = new T.MeshStandardMaterial({ color: c, roughness: r }); mats.add(m); return m; };
    const PM = { vest: pm('#ff6a13', .7), vest2: pm('#d7f13a', .7), trous: pm('#26364a'), trous2: pm('#3c4148'), skin: pm('#b98a66', .65), skin2: pm('#8f6343', .65), hat: pm('#f7f8f9', .35), hat2: pm('#1c6fd0', .35), boot: pm('#1b1c1e'), refl: pm('#e8eef2', .25), shirt: pm('#1f3f63') };
    const skinM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72 }); mats.add(skinM);
    const cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14), part = (g, m, x, y, z, p) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; (p || root).add(q); return q; };
    const person = (v, hat, skin, tr) => {
      const g = new T.Group(), limbs = []; root.add(g);
      const body = part(cap(.165, .34), v, 0, 1.2, 0, g); body.scale.set(1.12, 1, .74); part(cap(.15, .1), tr, 0, .93, 0, g).scale.set(1.08, 1, .8);
      for (const y of [1.08, 1.2]) { const s = part(new T.CylinderGeometry(.187, .187, .035, 24), PM.refl, 0, y, 0, g); s.scale.z = .74; } for (const x of [-.095, .095]) part(new T.BoxGeometry(.032, .36, .02), PM.refl, x, 1.3, .118, g);
      part(new T.CylinderGeometry(.055, .06, .1, 12), skin, 0, 1.49, 0, g); const h = part(new T.SphereGeometry(.1, 20, 16), skin, 0, 1.61, .005, g); h.scale.set(.88, 1.12, 1);
      part(new T.SphereGeometry(.122, 20, 12, 0, 6.284, 0, 1.62), hat, 0, 1.635, 0, g); const br = part(new T.CylinderGeometry(.14, .145, .014, 24), hat, 0, 1.635, .02, g); br.scale.z = 1.15;
      for (const k of [-1, 1]) {
        const leg = new T.Group(); leg.position.set(k * .088, .9, 0); g.add(leg); part(cap(.075, .3), tr, 0, -.2, 0, leg); const kn = new T.Group(); kn.position.y = -.42; leg.add(kn); part(cap(.06, .3), tr, 0, -.2, 0, kn); const f = part(cap(.05, .13), PM.boot, 0, -.425, .05, kn); f.rotation.x = Math.PI / 2;
        const arm = new T.Group(); arm.position.set(k * .235, 1.4, 0); g.add(arm); part(cap(.05, .2), PM.shirt, 0, -.13, 0, arm); const el = new T.Group(); el.position.y = -.28; arm.add(el); part(cap(.04, .18), PM.shirt, 0, -.12, 0, el); part(new T.SphereGeometry(.045, 12, 10), skin, 0, -.27, 0, el); limbs.push({ k, leg, kn, arm, el });
      }
      // one mesh per moving part: colours and gloss are baked into the vertices, so a person costs nine draws
      g.updateMatrixWorld(true); const joint = q => q.type === 'Group';
      for (const J of [g, ...limbs.flatMap(l => [l.leg, l.kn, l.arm, l.el])]) {
        const own = J.children.filter(q => q.isMesh), gs = own.map(q => { q.updateMatrix(); const e = (q.geometry.index ? q.geometry.toNonIndexed() : q.geometry.clone()).applyMatrix4(q.matrix), n = e.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.material.color.toArray(c, i * 3); e.setAttribute('color', new T.BufferAttribute(c, 3)); return e; });
        own.forEach(q => J.remove(q)); const m = new T.Mesh(T.mergeGeometries(gs), skinM); m.castShadow = m.receiveShadow = true; J.add(m);
      }
      return { g, pose(a, s, hold = 0) { for (const l of limbs) { const p = a + (l.k > 0 ? 0 : Math.PI); l.leg.rotation.x = -Math.sin(p) * .48 * s; l.kn.rotation.x = Math.max(0, Math.sin(p - 1.9)) * .8 * s; l.arm.rotation.x = Math.sin(p) * .4 * s * (1 - hold) - hold * .5; l.arm.rotation.z = l.k * .07; l.el.rotation.x = -.25 - .2 * s - hold * 1.15; } g.position.y = FY + .012 * Math.abs(Math.cos(a)) * s; }, g };
    };
    const walkers = [
      { p: person(PM.vest, PM.hat, PM.skin, PM.trous), path: [[6.6, 31.9], [-6.2, 31.9]], v: 1.25, d: 3 },
      { p: person(PM.vest2, PM.hat2, PM.skin2, PM.trous2), path: [[-3.35, 25.5], [-3.35, 2]], v: 1.15, d: 9 }
    ];
    const still = [[person(PM.vest2, PM.hat, PM.skin2, PM.trous), 8.75, 28.4, Math.PI / 2, 1], [person(PM.vest, PM.hat, PM.skin, PM.trous2), 7.1, 14.6, 2.2, .9], [person(PM.vest2, PM.hat2, PM.skin, PM.trous), 7.95, 13.7, -1.2, 0]];
    const clip = part(new T.BoxGeometry(.24, .32, .02), PM.hat, 7.42, FY + 1.16, 14.32); clip.rotation.set(-.9, 2.2, 0);

    // ---------- forklift ----------
    const mkFork = () => {
      const f = new Builder(), s = (m, r, w, x, z) => { f.pipe(m, [x - w / 2, r, z], [x + w / 2, r, z], r, 22); };
      f.box('fork', 1.08, .5, 1.5, 0, .32, -.25); f.box('fork', 1.08, .42, .55, 0, .82, -.78); f.box('trim', 1.1, .4, .35, 0, .3, -1.12); f.box('trim', .55, .12, .5, 0, .84, -.2); f.box('trim', .52, .55, .1, 0, .95, -.48); f.box('fork', 1, .45, .12, 0, .8, .5); f.box('trim', .5, .06, .35, 0, 1.22, .42);
      for (const k of [-1, 1]) { f.beam('trim', [k * .48, 1.2, .52], [k * .44, 2.12, .25], .06); f.beam('trim', [k * .48, 1.2, -.85], [k * .44, 2.12, -.65], .06); f.box('trim', .06, .06, 1, k * .44, 2.1, -.2); f.box('grey', .1, 2.35, .14, k * .33, .12, .82); f.box('galv', .1, .045, 1.15, k * .25, .1, 1.45); f.box('galv', .1, .5, .05, k * .25, .1, .92); s('rubber', .3, .2, k * .47, .5); s('rubber', .24, .18, k * .45, -.72); s('grey', .14, .22, k * .47, .5); s('grey', .11, .2, k * .45, -.72); }
      for (let i = 0; i < 6; i++) f.box('trim', .9, .03, .04, 0, 2.13, -.62 + i * .17); for (const y of [.35, 1.2, 2.3]) f.box('grey', .7, .1, .1, 0, y, .82); f.box('lamp', .14, .1, .05, -.36, 2.02, .32); f.box('lamp', .14, .1, .05, .36, 2.02, .32); f.box('safety', .1, .12, .1, .3, 2.16, -.6);
      const g = f.build(); g.userData.mats.forEach(m => { mats.add(m); if (m.userData.kind === 'lamp') { m.emissive.set('#fff1d0'); m.emissiveIntensity = 4; } });
      const dr = person(PM.vest2, PM.hat, PM.skin2, PM.trous); g.add(dr.g); dr.pose(0, 0, .75); dr.g.position.set(0, .06, -.2); dr.g.traverse(q => 0); for (const c of dr.g.children) if (c.type === 'Group' && Math.abs(c.position.y - .9) < .01) { c.rotation.x = -1.45; c.children.find(q => q.type === 'Group').rotation.x = 1.4; }
      const p = part(pg, new T.MeshStandardMaterial({ map: woodT, roughness: .9 }), 0, .15, 1.5, g), l = part(box, loadMats[1], 0, .85, 1.5, g); l.scale.set(1, 1.1, 1.05); mats.add(p.material); root.add(g); return g;
    };
    const forkC = new T.CatmullRomCurve3([[.55, 24], [.55, 12], [.55, 0], [.7, -4.6], [2.4, -7], [5.6, -7], [7.2, -4.8], [7.3, 3], [7.1, 14], [7, 22], [5.4, 25.8], [2.6, 26.2]].map(([x, z]) => new T.Vector3(x, FY, z)), true, 'centripetal'), forkL = forkC.getLength(), fork = { g: mkFork(), d: 18, v: 2.3, s: 2.3 };

    // ---------- moving loading door ----------
    const db = new Builder(); db.box('gold', .16, 5, 4.6, 0, -5, 0); const door = db.build(); door.position.set(X1 - .02, 5.42, DOOR); scene.add(door);

    // ---------- light inside: capture the hall twice so walls and goods light each other ----------
    root.traverse(m => m.layers.enable(1)); door.traverse(m => m.layers.enable(1)); scene.traverse(l => l.isLight && l.layers.enable(1));
    const day = new T.Mesh(new T.PlaneGeometry(9, 7), new T.MeshBasicMaterial({ color: new T.Color(.95, .93, .86).multiplyScalar(1.5) })); day.position.set(X1 + 9, 3.6, DOOR); day.rotation.y = -Math.PI / 2; day.layers.set(1); day.userData.noAO = true; day.raycast = () => {}; root.add(day);
    let env = null;
    const bake = () => {
      const pm = new T.PMREMGenerator(renderer), was = root.visible, auto = renderer.shadowMap.autoUpdate; root.visible = true;
      const { key } = scene.userData; for (const m of mats) { m.envMap = null; }
      for (let k = 0; k < 2; k++) {
        const crt = new T.WebGLCubeRenderTarget(128, { type: T.HalfFloatType }), cc = new T.CubeCamera(.1, 200, crt); cc.layers.set(1); cc.children.forEach(c => c.layers.set(1)); cc.position.set(-1.2, 4.2, 18); mU.uRA.value = 0;
        cc.update(renderer, scene); renderer.shadowMap.autoUpdate = false; const e = pm.fromCubemap(crt.texture).texture; for (const m of mats) { m.envMap = e; m.envMapIntensity = (m.userData.ei ||= m.envMapIntensity || 1) * (k ? 1.95 : 1); m.needsUpdate = true; } env?.dispose(); env = e; crt.dispose();
      }
      renderer.shadowMap.autoUpdate = auto; root.visible = was;
    };

    // ---------- mirror pass ----------
    const vc = new T.PerspectiveCamera(), dir = new T.Vector3(), bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); vc.layers.set(1);
    const reflect = (cam, on) => {
      const k = on && root.visible ? 1 : 0; mU.uRA.value = 0; if (!k || cam.position.y < FY) return;
      cam.getWorldDirection(dir); vc.position.set(cam.position.x, 2 * FY - cam.position.y, cam.position.z); vc.fov = Math.min(110, cam.fov * 1.16); vc.aspect = cam.aspect; vc.near = .1; vc.far = 160; vc.lookAt(vc.position.x + dir.x, vc.position.y - dir.y, vc.position.z + dir.z); vc.updateProjectionMatrix(); vc.updateMatrixWorld();
      mU.uTM.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
      const a = renderer.shadowMap.autoUpdate, t = renderer.getRenderTarget(), f = floor.visible, sh = shafts.visible, du = dust.visible; renderer.shadowMap.autoUpdate = false; floor.visible = shafts.visible = dust.visible = false;
      renderer.setRenderTarget(mirror); renderer.setClearColor('#000000', 1); renderer.clear(); renderer.render(scene, vc); renderer.setRenderTarget(t); floor.visible = f; shafts.visible = sh; dust.visible = du; renderer.shadowMap.autoUpdate = a; mU.uRA.value = 1;
    };

    // ---------- walking: a one-metre grid and a short path search around the racks ----------
    const G = .5, gw = Math.round(W / G), gd = Math.round(D / G), blocked = new Uint8Array(gw * gd), wall = (x0, z0, x1, z1) => { for (let j = 0; j < gd; j++) for (let i = 0; i < gw; i++) { const x = X0 + (i + .5) * G, z = Z0 + (j + .5) * G; if (x > x0 && x < x1 && z > z0 && z < z1) blocked[j * gw + i] = 1; } };
    wall(X0 - 1, Z0, X0 + 1, Z1); wall(X1 - 1.4, Z0, X1 + 1, Z1); wall(X0, Z0 - 1, X1, Z0 + 1); wall(X0, Z1 - 1.6, X1, Z1 + 1); wall(X0, OZ - .8, OX + .9, Z1); for (const [x] of rows) wall(x - 1.15, RZ0 - .7, x + 1.15, RZ0 + N * BAY + .7); wall(8.4, 26.4, X1, 30.8); for (const q of pal.slice(-9)) wall(q[0] - 1.05, q[2] - 1.1, q[0] + 1.05, q[2] + 1.1);
    const cell = (x, z) => [clamp(Math.floor((x - X0) / G), 0, gw - 1), clamp(Math.floor((z - Z0) / G), 0, gd - 1)], free = (i, j) => i >= 0 && j >= 0 && i < gw && j < gd && !blocked[j * gw + i];
    const near = (x, z) => { let [i, j] = cell(x, z); if (free(i, j)) return [i, j]; let best = null, bd = 1e9; for (let b2 = 0; b2 < gd; b2++) for (let a = 0; a < gw; a++) if (free(a, b2)) { const d = (a - i) ** 2 + (b2 - j) ** 2; if (d < bd) { bd = d; best = [a, b2]; } } return best; };
    const clear = (a, c) => { const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) * 3); for (let k = 0; k <= n; k++) if (!free(Math.round(a[0] + (c[0] - a[0]) * k / n), Math.round(a[1] + (c[1] - a[1]) * k / n))) return false; return true; };
    const route = (x0, z0, x1, z1) => {
      const s = near(x0, z0), e = near(x1, z1), id = (i, j) => j * gw + i, dist = new Float32Array(gw * gd).fill(1e9), prev = new Int32Array(gw * gd).fill(-1), open = [[0, ...s]]; dist[id(...s)] = 0;
      while (open.length) { let m = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[m][0]) m = k; const [, i, j] = open.splice(m, 1)[0]; if (i === e[0] && j === e[1]) break; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = i + a, q = j + c; if (!free(p, q) || (a && c && (!free(p, j) || !free(i, q)))) continue; const d = dist[id(i, j)] + Math.hypot(a, c); if (d < dist[id(p, q)] - 1e-4) { dist[id(p, q)] = d; prev[id(p, q)] = id(i, j); open.push([d + Math.hypot(p - e[0], q - e[1]), p, q]); } } }
      let k = id(...e); if (prev[k] < 0 && k !== id(...s)) return []; const raw = []; while (k >= 0) { raw.unshift([k % gw, k / gw | 0]); k = prev[k]; }
      const out = [raw[0]]; let a = 0; while (a < raw.length - 1) { let c = raw.length - 1; while (c > a + 1 && !clear(raw[a], raw[c])) c--; out.push(raw[c]); a = c; }
      return out.slice(1).map(([i, j]) => [X0 + (i + .5) * G, Z0 + (j + .5) * G]);
    };

    // where to stand, what to look at
    const points = [
      { stand: [4.9, 24.4], look: [9.6, 2.5, 12.6], pin: [10.4, 3.4, 12.5] }, { stand: [1.2, 33.8], look: [-8.6, 3, 37.2], pin: [-7.5, 3, 36.4] },
      { stand: [-1.2, 23.6], look: [.9, 6.7, 8], pin: [1.4, 7.4, 12] }, { stand: [1.2, 35.2], look: [-1.5, 1.9, 41], pin: [-1.9, 2.9, 40.2] }, { stand: [-1.2, -5.8], look: [-1.5, 3.6, 24], pin: [-1.2, 5, 1] }
    ];
    const tmp = new T.Vector3(), tan = new T.Vector3(), camP = new T.Vector3(1e3, 0, 0); let time = 0;
    return {
      root, floor, door, mats, points, route, near: (x, z) => { const c = near(x, z); return [X0 + (c[0] + .5) * G, Z0 + (c[1] + .5) * G]; }, bake, reflect, camP, truck: tk, st: { open: 0, shaft: 1 },
      update(dt) {
        const q = clamp(this.st.open); door.scale.y = Math.max(.03, 1 - q); door.visible = q < .99;
        if (!root.visible) return; time += dt; shM.opacity = .05 * this.st.shaft;
        for (let i = 0; i < dN; i++) { dp[i * 3 + 1] -= dt * .03; dp[i * 3] += Math.sin(time * .3 + i) * dt * .05; if (dp[i * 3 + 1] < FY + .1) dp[i * 3 + 1] = 7.6; } dG.attributes.position.needsUpdate = true;
        for (const w of walkers) { const [a, c] = w.path, L = Math.hypot(c[0] - a[0], c[1] - a[1]); w.d = (w.d + w.v * dt) % (2 * L); const f = w.d < L, u = f ? w.d / L : 2 - w.d / L, e = clamp(Math.min(w.d % L, L - w.d % L) / .7); w.p.g.position.set(a[0] + (c[0] - a[0]) * u, FY, a[1] + (c[1] - a[1]) * u); const y = Math.atan2((c[0] - a[0]) * (f ? 1 : -1), (c[1] - a[1]) * (f ? 1 : -1)); w.yaw ??= y; const k = Math.atan2(Math.sin(y - w.yaw), Math.cos(y - w.yaw)); w.yaw += k * Math.min(1, dt * 6); w.p.g.rotation.y = w.yaw; w.p.pose(time * w.v * 4.3, .4 + .6 * e); w.p.g.visible = w.p.g.position.distanceTo(tmp.set(camP.x, FY, camP.z)) > 1.1; }
        for (const [p, x, z, ry, h] of still) { p.g.position.set(x, FY, z); p.g.rotation.y = ry + .12 * Math.sin(time * .5 + x); p.pose(0, 0, h * (.92 + .08 * Math.sin(time * 1.7 + z))); }
        // the forklift gives way to visitors
        const ahead = forkC.getPointAt(((fork.d + 3.5) % forkL) / forkL, tmp), dc = Math.min(Math.hypot(ahead.x - camP.x, ahead.z - camP.z), Math.hypot(fork.g.position.x - camP.x, fork.g.position.z - camP.z)); fork.s += ((dc < 4.6 ? 0 : fork.v) - fork.s) * Math.min(1, dt * 3);
        fork.d = (fork.d + fork.s * dt) % forkL; forkC.getPointAt(fork.d / forkL, fork.g.position); forkC.getTangentAt(fork.d / forkL, tan); fork.g.rotation.y = Math.atan2(tan.x, tan.z);
      }
    };
  };
})();
