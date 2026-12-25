/* ============================================================================
   Vũ Xuân Toàn — Single Centerpiece 3D Monolith (Three.js r128)
   Studio PMREM lighting · Liquid-chrome + satin pearl beveled T-monolith
   Continuous scroll morphing across Hero -> Story 01..05
   ============================================================================ */
(function () {
  'use strict';

  const cv = document.getElementById('gl');
  if (!cv || !window.THREE) return;

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: cv,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (e) {
    cv.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.25, 16.5);

  /* ---- Procedural Studio Softbox Environment (piano-black obsidian reflections) ---- */
  function buildStudioEnv() {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x020203);

    const panelGeo = new THREE.PlaneGeometry(1, 1);
    const makePanel = (color, intensity, sx, sy, px, py, pz, rx, ry, rz) => {
      const m = new THREE.Mesh(
        panelGeo,
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
      );
      m.scale.set(sx, sy, 1);
      m.position.set(px, py, pz);
      m.rotation.set(rx || 0, ry || 0, rz || 0);
      envScene.add(m);
    };

    // High-contrast studio strips on near-black walls -> liquid obsidian speculars
    makePanel(0xffffff, 5.5, 16, 4.2, 0, 12, 3, Math.PI / 2, 0, 0);
    makePanel(0xffffff, 7.2, 2.2, 16, -11, 2, 5, 0, Math.PI / 2.6, 0);
    makePanel(0xf5f5f7, 3.8, 7.5, 1.8, 2, 7.5, 12, 0, Math.PI, 0);
    makePanel(0xcafce3, 2.8, 1.6, 13, 12, 1, -2, 0, -Math.PI / 2.2, 0);
    makePanel(0xd4d4d8, 2.8, 12, 2.2, 0, 3.5, -12, 0, 0, 0);
    makePanel(0x2c2e36, 0.9, 14, 4, 0, -11, 3, -Math.PI / 2.1, 0, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const rt = pmrem.fromScene(envScene, 0.055);
    pmrem.dispose();
    return rt.texture;
  }

  scene.environment = buildStudioEnv();

  /* ---- Lights ---- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.18));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
  keyLight.position.set(7, 10, 11);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7cf0ba, 0.55);
  rimLight.position.set(-9, 3, -5);
  scene.add(rimLight);

  const coreGlowLight = new THREE.PointLight(0xffffff, 0, 12, 2.0);
  coreGlowLight.position.set(0, 0, 2.4);
  scene.add(coreGlowLight);

  /* ---- Materials ---- */
  const pearlWhite = new THREE.MeshPhysicalMaterial({
    color: 0xf1f1f3,
    metalness: 0.06,
    roughness: 0.28,
    clearcoat: 0.45,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.65
  });

  const mirrorObsidian = new THREE.MeshPhysicalMaterial({
    color: 0x050507,
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.05
  });

  const liquidChrome = new THREE.MeshPhysicalMaterial({
    color: 0xd9dbe0,
    metalness: 1.0,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.25
  });

  const emeraldAccent = new THREE.MeshPhysicalMaterial({
    color: 0x4cc38a,
    emissive: 0x1a7f4e,
    emissiveIntensity: 0.9,
    metalness: 0.25,
    roughness: 0.14,
    clearcoat: 1.0
  });

  /* ---- Rounded geometry helpers ---- */
  function roundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function roundedTShape(scale) {
    // Crisp architectural rounded-corner T silhouette
    const s = scale || 1;
    const hw = 2.45 * s, topY = 2.3 * s, midY = 0.72 * s, sw = 0.88 * s, botY = -2.35 * s, r = 0.42 * s;
    const sh = new THREE.Shape();
    sh.moveTo(-hw + r, topY);
    sh.lineTo(hw - r, topY);
    sh.quadraticCurveTo(hw, topY, hw, topY - r);
    sh.lineTo(hw, midY + r);
    sh.quadraticCurveTo(hw, midY, hw - r, midY);
    sh.lineTo(sw + r * 0.65, midY);
    sh.quadraticCurveTo(sw, midY, sw, midY - r * 0.65);
    sh.lineTo(sw, botY + r);
    sh.quadraticCurveTo(sw, botY, sw - r, botY);
    sh.lineTo(-sw + r, botY);
    sh.quadraticCurveTo(-sw, botY, -sw, botY + r);
    sh.lineTo(-sw, midY - r * 0.65);
    sh.quadraticCurveTo(-sw, midY, -sw - r * 0.65, midY);
    sh.lineTo(-hw + r, midY);
    sh.quadraticCurveTo(-hw, midY, -hw, midY + r);
    sh.lineTo(-hw, topY - r);
    sh.quadraticCurveTo(-hw, topY, -hw + r, topY);
    return sh;
  }

  /* ---- Master Root Group ---- */
  const root = new THREE.Group();
  scene.add(root);

  // Subtle dark contact shadow disc below monolith
  function makeShadowTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 12, 128, 128, 122);
    gr.addColorStop(0, 'rgba(0,0,0,0.68)');
    gr.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2),
    new THREE.MeshBasicMaterial({ map: makeShadowTex(), transparent: true, depthWrite: false, opacity: 0.72 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.set(0, -3.55, 0);
  root.add(shadowDisc);

  // Part A: Sculpted satin pearl-white beveled T-monolith
  const tGeo = new THREE.ExtrudeGeometry(roundedTShape(1.0), {
    depth: 1.05,
    bevelEnabled: true,
    bevelThickness: 0.36,
    bevelSize: 0.32,
    bevelSegments: 12,
    curveSegments: 32
  });
  tGeo.center();
  const monolithT = new THREE.Mesh(tGeo, pearlWhite);
  monolithT.position.set(-0.18, 0.05, -0.1);
  root.add(monolithT);

  // Part B: Detachable Mirror-Obsidian Beveled Core Cube (tucked in right pocket of T)
  const coreGroup = new THREE.Group();
  const coreOuterGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.96, 1.96, 0.56), {
    depth: 0.82,
    bevelEnabled: true,
    bevelThickness: 0.3,
    bevelSize: 0.28,
    bevelSegments: 20,
    curveSegments: 40
  });
  coreOuterGeo.center();
  coreOuterGeo.computeVertexNormals();
  const coreBody = new THREE.Mesh(coreOuterGeo, mirrorObsidian);
  coreGroup.add(coreBody);

  // Precision hollow metallic bezel frame (NOT a flat white square!)
  const bezelShape = roundedRectShape(1.32, 1.32, 0.32);
  const bezelHole = new THREE.Path();
  const hw = 0.58, hr = 0.26;
  bezelHole.moveTo(-hw + hr, -hw);
  bezelHole.lineTo(hw - hr, -hw);
  bezelHole.quadraticCurveTo(hw, -hw, hw, -hw + hr);
  bezelHole.lineTo(hw, hw - hr);
  bezelHole.quadraticCurveTo(hw, hw, hw - hr, hw);
  bezelHole.lineTo(-hw + hr, hw);
  bezelHole.quadraticCurveTo(-hw, hw, -hw, hw - hr);
  bezelHole.lineTo(-hw, -hw + hr);
  bezelHole.quadraticCurveTo(-hw, -hw, -hw + hr, -hw);
  bezelShape.holes.push(bezelHole);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 6,
    curveSegments: 28
  });
  bezelGeo.center();
  const bezelMesh = new THREE.Mesh(bezelGeo, liquidChrome);
  bezelMesh.position.z = 0.72;
  bezelMesh.visible = false;
  coreGroup.add(bezelMesh);

  // Crisp glowing optical aperture inside core (subtle in Hero, luminous in Story 01–02)
  function makeCoreGlowTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 8, 128, 128, 120);
    gr.addColorStop(0, 'rgba(255,255,255,0.98)');
    gr.addColorStop(0.38, 'rgba(240,248,255,0.88)');
    gr.addColorStop(0.7, 'rgba(130,220,180,0.22)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  const coreFaceMat = new THREE.MeshBasicMaterial({
    map: makeCoreGlowTex(),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const coreFace = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.18), coreFaceMat);
  coreFace.position.z = 0.735;
  coreGroup.add(coreFace);

  // Subtle emerald optical status pip in upper-right corner of the core
  const statusPip = new THREE.Mesh(new THREE.SphereGeometry(0.068, 24, 24), emeraldAccent);
  statusPip.position.set(0.66, 0.66, 0.72);
  coreGroup.add(statusPip);

  coreGroup.position.set(1.96, -0.78, 0.38);
  coreGroup.scale.setScalar(0.8);
  root.add(coreGroup);

  /* ---- Story 02: 5 Orbiting Dark-Glass C-Suite Plates (CanvasTexture) ---- */
  const cardData = [
    { code: 'CEO', color: '#e4e4e7', title: 'Chiến lược', sub: 'Định vị & ưu tiên' },
    { code: 'CTO', color: '#8fb4dc', title: 'Kỹ thuật', sub: 'Kiến trúc & deploy' },
    { code: 'CFO', color: '#8fcca5', title: 'Chi phí', sub: 'Ngân sách & hiệu quả' },
    { code: 'COO', color: '#dca68e', title: 'Vận hành', sub: 'Tự động & theo dõi' },
    { code: 'CMO', color: '#d6bf7e', title: 'Ra mắt', sub: 'Nội dung & phân phối' }
  ];

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function makeAgentCardTex(d) {
    const c = document.createElement('canvas');
    c.width = 360; c.height = 460;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 360, 460);
    bg.addColorStop(0, '#191a20');
    bg.addColorStop(1, '#0c0c10');
    drawRoundRect(g, 6, 6, 348, 448, 32);
    g.fillStyle = bg; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 3; g.stroke();

    // role pill
    drawRoundRect(g, 34, 34, 86, 42, 10);
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.fill();
    g.strokeStyle = d.color; g.lineWidth = 2; g.stroke();
    g.fillStyle = d.color;
    g.font = '600 20px monospace';
    g.fillText(d.code, 55, 62);

    // live dot
    g.beginPath(); g.arc(286, 55, 6, 0, Math.PI * 2);
    g.fillStyle = '#4cc38a'; g.fill();
    g.fillStyle = '#4cc38a';
    g.font = '500 17px monospace';
    g.fillText('LIVE', 300, 61);

    // title & subtitle
    g.fillStyle = '#ededef';
    g.font = '600 48px Inter, sans-serif';
    g.fillText(d.code, 34, 165);

    g.fillStyle = '#a3a3ad';
    g.font = '500 26px Inter, sans-serif';
    g.fillText(d.title, 34, 212);

    // hairline divider
    g.fillStyle = 'rgba(255,255,255,0.09)';
    g.fillRect(34, 252, 292, 2);

    g.fillStyle = '#6b6b76';
    g.font = '500 17px monospace';
    g.fillText('VAI TRÒ HỆ THỐNG', 34, 296);

    g.fillStyle = '#d4d4da';
    g.font = '400 24px Inter, sans-serif';
    g.fillText(d.sub, 34, 342);

    g.fillStyle = 'rgba(255,255,255,0.09)';
    g.fillRect(34, 384, 292, 2);
    g.fillStyle = '#4cc38a';
    g.font = '600 19px monospace';
    g.fillText('✓ SẴN SÀNG', 34, 422);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  const cardGroup = new THREE.Group();
  root.add(cardGroup);
  const agentCards = cardData.map((d) => {
    const tex = makeAgentCardTex(d);
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      metalness: 0.15,
      roughness: 0.25,
      clearcoat: 0.9,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.98), mat);
    cardGroup.add(m);
    return m;
  });

  /* ---- Story 03–05: Beveled Voxel T-Cityscape Platform (InstancedMesh) ---- */
  const voxelGroup = new THREE.Group();
  root.add(voxelGroup);

  // Subtle floor wireframe grid beneath voxel T
  const floorGrid = new THREE.GridHelper(16, 16, 0x262830, 0x16171d);
  floorGrid.position.y = -0.35;
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = 0;
  voxelGroup.add(floorGrid);

  const voxelCoords = [];
  for (let gx = -5; gx <= 5; gx++) {
    for (let gz = -4; gz <= 4; gz++) {
      // Crisp T footprint on XZ plane
      const inTopBar = (gz <= -1 && Math.abs(gx) <= 5);
      const inStem = (gz > -1 && Math.abs(gx) <= 1);
      if (inTopBar || inStem) {
        const dist = Math.hypot(gx * 0.6, gz * 0.8);
        const h = 0.25 + ((Math.abs(gx * 7 + gz * 13) % 5) * 0.26) + (inStem && gz >= 2 ? 0.5 : 0);
        const accent = ((gx + gz) % 7 === 0 && (Math.abs(gx) + Math.abs(gz)) > 2);
        voxelCoords.push({ x: gx * 0.62, z: gz * 0.62, h, accent, delay: dist * 0.08 + Math.random() * 0.18 });
      }
    }
  }

  const vBoxGeo = new THREE.BoxGeometry(0.56, 1, 0.56);
  const whiteVoxMat = new THREE.MeshPhysicalMaterial({
    color: 0xeff0f4,
    metalness: 0.12,
    roughness: 0.2,
    clearcoat: 0.7
  });
  const greenVoxMat = new THREE.MeshPhysicalMaterial({
    color: 0x4cc38a,
    emissive: 0x145a38,
    emissiveIntensity: 0.75,
    metalness: 0.2,
    roughness: 0.18,
    clearcoat: 0.9
  });

  const whiteVox = voxelCoords.filter(v => !v.accent);
  const greenVox = voxelCoords.filter(v => v.accent);
  const whiteInst = new THREE.InstancedMesh(vBoxGeo, whiteVoxMat, whiteVox.length);
  const greenInst = new THREE.InstancedMesh(vBoxGeo, greenVoxMat, greenVox.length);
  whiteInst.visible = false;
  greenInst.visible = false;
  voxelGroup.add(whiteInst);
  voxelGroup.add(greenInst);

  /* ---- Story 04–05: 3D Titanium Phone Approval Slab ---- */
  function makePhoneTex(approved) {
    const c = document.createElement('canvas');
    c.width = 400; c.height = 760;
    const g = c.getContext('2d');
    drawRoundRect(g, 0, 0, 400, 760, 56);
    g.fillStyle = '#090a0d'; g.fill();
    // dynamic island
    drawRoundRect(g, 146, 26, 108, 28, 14);
    g.fillStyle = '#181a21'; g.fill();

    g.fillStyle = '#6b6b76';
    g.font = '600 18px monospace';
    g.fillText('VŨ XUÂN TOÀN · COCKPIT', 42, 108);

    // Card container
    drawRoundRect(g, 32, 150, 336, 430, 30);
    g.fillStyle = '#121319'; g.fill();
    g.strokeStyle = approved ? 'rgba(76,195,138,0.85)' : 'rgba(255,255,255,0.16)';
    g.lineWidth = 3; g.stroke();

    if (approved) {
      g.beginPath(); g.arc(200, 278, 56, 0, Math.PI * 2);
      g.fillStyle = 'rgba(76,195,138,0.16)'; g.fill();
      g.strokeStyle = '#4cc38a'; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#4cc38a'; g.font = '600 62px Inter, sans-serif';
      g.textAlign = 'center'; g.fillText('✓', 200, 298);
      g.fillStyle = '#ededef'; g.font = '600 38px Inter, sans-serif';
      g.fillText('Đã phê duyệt', 200, 400);
      g.fillStyle = '#4cc38a'; g.font = '500 22px monospace';
      g.fillText('LIVE · 200 OK', 200, 448);
      g.fillStyle = '#a3a3ad'; g.font = '400 22px Inter, sans-serif';
      g.fillText('play.vuxuantoan.me', 200, 514);
      g.textAlign = 'left';
    } else {
      g.fillStyle = '#e9b55c';
      g.font = '600 18px monospace';
      g.fillText('● CHỜ PHÊ DUYỆT', 60, 206);

      g.fillStyle = '#ededef';
      g.font = '600 34px Inter, sans-serif';
      g.fillText('Deploy Dungeon V1', 60, 272);
      g.fillText('lên production?', 60, 316);

      g.fillStyle = '#a3a3ad';
      g.font = '400 22px Inter, sans-serif';
      g.fillText('Kiểm thử: Pass 100%', 60, 378);
      g.fillText('Chi phí tự động: 0đ', 60, 412);

      // buttons
      drawRoundRect(g, 58, 476, 132, 64, 16);
      g.fillStyle = '#1c1d24'; g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#a3a3ad'; g.font = '600 22px Inter, sans-serif';
      g.textAlign = 'center'; g.fillText('Từ chối', 124, 516);

      drawRoundRect(g, 206, 476, 138, 64, 16);
      g.fillStyle = '#f2f2f3'; g.fill();
      g.fillStyle = '#0b0b0d'; g.fillText('Duyệt', 275, 516);
      g.textAlign = 'left';
    }

    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  const phoneGroup = new THREE.Group();
  const phoneBodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(2.15, 4.1, 0.34), {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.055,
    bevelSegments: 8,
    curveSegments: 24
  });
  phoneBodyGeo.center();
  const phoneBody = new THREE.Mesh(phoneBodyGeo, mirrorObsidian);
  phoneGroup.add(phoneBody);

  const phoneTexPending = makePhoneTex(false);
  const phoneTexApproved = makePhoneTex(true);
  const phoneScreenMat = new THREE.MeshBasicMaterial({ map: phoneTexPending, transparent: true, opacity: 1 });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 3.86), phoneScreenMat);
  phoneScreen.position.z = 0.14;
  phoneGroup.add(phoneScreen);
  phoneGroup.visible = false;
  scene.add(phoneGroup);

  /* ---- Subtle floating star dust ---- */
  const starCount = 460;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 42;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
    starPos[i * 3 + 2] = -6 - Math.random() * 14;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xbac2d4, size: 0.045, transparent: true, opacity: 0.42 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ---- Pointer & Scroll State ---- */
  let mx = 0, my = 0;
  let smx = 0, smy = 0;
  window.addEventListener('pointermove', (e) => {
    mx = (e.clientX / window.innerWidth) - 0.5;
    my = (e.clientY / window.innerHeight) - 0.5;
  }, { passive: true });

  const heroEl = document.querySelector('header.hero');
  const storyEl = document.getElementById('story');
  let targetProgress = -1; // -1 = hero, 0..5 = story progress
  let smoothProgress = -1;

  let glVisible = true;
  function computeScroll() {
    if (!heroEl || !storyEl) return;
    const vh = window.innerHeight;
    const heroRect = heroEl.getBoundingClientRect();
    const storyRect = storyEl.getBoundingClientRect();

    // Fade canvas out cleanly and pause rendering after story section
    if (storyRect.bottom < vh * 0.08) {
      cv.style.opacity = '0';
      glVisible = false;
    } else {
      const fade = storyRect.bottom < vh * 0.65 ? Math.max(0, (storyRect.bottom - vh * 0.08) / (vh * 0.57)) : 1;
      cv.style.opacity = String(fade);
      glVisible = fade > 0.01;
    }

    if (storyRect.top > vh * 0.35) {
      const hProg = Math.min(1, Math.max(0, -heroRect.top / Math.max(1, heroRect.height)));
      targetProgress = -1 + hProg * 0.7;
    } else {
      const total = Math.max(1, storyRect.height - vh);
      const p = Math.min(1, Math.max(0, -storyRect.top / total));
      targetProgress = p * 5;
    }
  }

  window.addEventListener('scroll', computeScroll, { passive: true });
  computeScroll();

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };

  const dummy = new THREE.Object3D();
  const clockStart = performance.now();

  function renderFrame(now) {
    if (!reduced) requestAnimationFrame(renderFrame);
    if (!glVisible) return;

    const t = reduced ? 0 : (now - clockStart) * 0.001;
    smx += (mx - smx) * 0.06;
    smy += (my - smy) * 0.06;
    smoothProgress += (targetProgress - smoothProgress) * (reduced ? 1 : 0.11);

    const p = smoothProgress; // -1 (hero) .. 0 (intro) .. 5 (final)
    const isMobile = window.innerWidth < 960;
    const isSmallMob = window.innerWidth < 640;

    // Beat envelopes (tightly synced to scroll beats 01..05)
    const b1 = smoothstep(0.18, 0.72, p); // Story 01: core detaches & dominates
    const b2 = smoothstep(1.22, 1.85, p); // Story 02: 5 C-suite cards orbit
    const b3 = smoothstep(2.22, 2.85, p); // Story 03: voxel T builds + isometric
    const b4 = smoothstep(3.08, 3.68, p); // Story 04: phone approval rises + core docks
    const b5 = smoothstep(4.15, 4.72, p); // Story 05: emerald pulse + approved state

    // Root placement (clean right-half framing with generous margin!)
    const heroX = isMobile ? 0 : lerp(3.45, 2.3, Math.min(1, window.innerWidth < 1200 ? 0.55 : 0));
    const storyX = isMobile ? 0 : 1.95;
    const toStory = smoothstep(-0.85, 0.25, p);
    root.position.x = lerp(heroX, storyX, toStory);
    root.position.y = isMobile
      ? lerp(isSmallMob ? 3.55 : 2.9, 1.85, toStory) + Math.sin(t * 1.1) * 0.06
      : lerp(-0.08, 0.28, toStory) + Math.sin(t * 1.05) * 0.1;

    const baseScale = isSmallMob ? 0.36 : (isMobile ? 0.52 : (window.innerWidth < 1200 ? 0.82 : 0.98));
    root.scale.setScalar(baseScale * lerp(1.0, 0.92, b3));

    // Root rotation tracks cursor gently + tilts into isometric at story 03
    root.rotation.y = lerp(-0.32 + Math.sin(t * 0.32) * 0.14, -0.52 + Math.sin(t * 0.24) * 0.12, b3) + smx * 0.38;
    root.rotation.x = lerp(0.10 + Math.sin(t * 0.27) * 0.05, 0.46, b3) + smy * 0.2;
    root.rotation.z = Math.sin(t * 0.22) * 0.022 * (1 - b3 * 0.6);

    // Part A (White T-monolith): hides cleanly down & back during Story 01+
    const hideT = b1;
    monolithT.position.y = lerp(0.05, -6.8, hideT);
    monolithT.position.z = lerp(-0.1, -6.5, hideT);
    monolithT.scale.setScalar(lerp(1.0, 0.36, hideT));
    monolithT.visible = hideT < 0.98;

    // Shadow disc softens during voxel mode
    shadowDisc.material.opacity = lerp(0.75, 0.14, b3);
    shadowDisc.position.y = lerp(-3.55, -1.65, b3);

    // Part B (Mirror-Obsidian Core): tucked in hero -> center hero in 01/02 -> docks in 04/05
    const coreHeroX = 1.96, coreHeroY = -0.78, coreHeroZ = 0.38;
    const coreSoloX = 0.0, coreSoloY = 0.35, coreSoloZ = 1.1;
    const coreDockX = 0.0, coreDockY = 1.05, coreDockZ = 0.0;

    let cx = lerp(coreHeroX, coreSoloX, b1);
    let cy = lerp(coreHeroY, coreSoloY, b1);
    let cz = lerp(coreHeroZ, coreSoloZ, b1);
    let cScale = lerp(0.8, 1.42, b1);

    cx = lerp(cx, coreDockX, b3);
    cy = lerp(cy, lerp(2.05, coreDockY, b4), b3);
    cz = lerp(cz, coreDockZ, b3);
    cScale = lerp(cScale, lerp(0.9, 0.68, b4), b3);

    coreGroup.position.set(cx, cy + Math.sin(t * 1.4) * 0.08 * (1 - b4 * 0.7), cz);
    coreGroup.scale.set(cScale, cScale, cScale * lerp(1, 0.56, b4));
    coreGroup.rotation.y = lerp(0.18, -0.28 + Math.sin(t * 0.55) * 0.36, b1) * (1 - b4) + smx * 0.36;
    coreGroup.rotation.x = lerp(0.08, 0.12 + Math.sin(t * 0.45) * 0.16, b1) * (1 - b4);

    // Internal glow lights up dramatically in Story 01–02 (pure obsidian in Hero!)
    const glowFactor = b1 * (1 - b3 * 0.78);
    coreFaceMat.opacity = glowFactor * 0.88;
    coreGlowLight.intensity = glowFactor * 2.0;
    bezelMesh.visible = glowFactor > 0.12;
    emeraldAccent.emissiveIntensity = 0.75 + b5 * 1.5 + Math.sin(t * 3.0) * 0.22;

    // Story 02 & 03: Orbiting 5 C-suite Agent Plates (clean radius, never hits right rail)
    const cardVis = b2 * (1 - b4 * 0.92);
    cardGroup.visible = cardVis > 0.025;
    if (cardGroup.visible) {
      const orbitR = lerp(2.75, 3.65, b3) * (isMobile ? 0.82 : 1);
      agentCards.forEach((m, i) => {
        const ang = (i / agentCards.length) * Math.PI * 2 + t * 0.32;
        const flyIn = smoothstep(0, 1, b2);
        const zDepth = lerp(-5, Math.sin(ang) * 1.75, flyIn);
        m.position.set(
          Math.cos(ang) * orbitR,
          lerp(0.32 + Math.sin(ang * 1.3 + t) * 0.42, 1.9 + Math.sin(ang + t * 0.8) * 0.24, b3),
          zDepth
        );
        m.lookAt(camera.position.x - root.position.x, camera.position.y - root.position.y, camera.position.z);
        m.material.opacity = cardVis * 0.96;
      });
    }

    // Story 03–05: Voxel T-Cityscape Platform
    const showVox = b3 > 0.02;
    whiteInst.visible = showVox;
    greenInst.visible = showVox;
    floorGrid.material.opacity = b3 * 0.62;
    voxelGroup.position.set(0, -1.05, 0);

    if (showVox) {
      const updateInst = (inst, list, isGreen) => {
        for (let i = 0; i < list.length; i++) {
          const v = list[i];
          const appear = smoothstep(v.delay * 0.45, Math.min(1, v.delay * 0.45 + 0.52), b3);
          const pulse = (b5 > 0.05 && isGreen) ? (Math.sin(t * 2.8 + i) * 0.28 + 0.42) * b5 : (Math.sin(t * 1.4 + i * 0.6) * 0.04 * b3);
          const hh = Math.max(0.001, (v.h + pulse) * appear);
          dummy.position.set(v.x, hh * 0.5 - 0.3 + (1 - appear) * 2.8, v.z);
          dummy.scale.set(appear, hh, appear);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      };
      updateInst(whiteInst, whiteVox, false);
      updateInst(greenInst, greenVox, true);
    }

    // Story 04–05: 3D Titanium Phone Approval Slab (fully framed cleanly!)
    const showPhone = b4 > 0.02;
    phoneGroup.visible = showPhone;
    if (showPhone) {
      const phX = isMobile ? 0.05 : 3.95;
      const phTargetY = isMobile ? 0.6 : -0.1;
      phoneGroup.position.set(
        phX,
        lerp(-5.4, phTargetY, b4) + Math.sin(t * 1.2) * 0.07,
        isMobile ? 2.5 : 2.15
      );
      phoneGroup.scale.setScalar((isMobile ? 0.62 : 0.88) * lerp(0.76, 1, b4));
      phoneGroup.rotation.set(
        -0.05 + smy * 0.16,
        lerp(-0.46, -0.22, b5) + smx * 0.24,
        0.03
      );
      const wantTex = b5 > 0.28 ? phoneTexApproved : phoneTexPending;
      if (phoneScreenMat.map !== wantTex) {
        phoneScreenMat.map = wantTex;
        phoneScreenMat.needsUpdate = true;
      }
    }

    stars.rotation.y = t * 0.012 + smx * 0.05;
    stars.rotation.x = smy * 0.03;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(renderFrame);
})();
