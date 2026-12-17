/* Film 3D en temps réel (version sans vidéo) : le symbole SF SOUMAFÊ en verre fumé, arêtes argent.
   Même géométrie exacte que le logo (assets/img/marque-symbole_contours.json, recouvrement 0,9987).
   Le défilement fait avancer la caméra d'un plan à l'autre (plan large → 3 gros plans → recul), le logo tourne dans un
   seul sens de −30° à +30°. Au chargement seul : le cadre s'approche et le logo tourne lentement.
   Mouvement réduit : une image fixe par chapitre, aucune animation. Scroll natif, aucune vidéo. */
const host = document.querySelector('[data-live3d]');
if (host) start().catch((e) => console.warn('3D indisponible', e));

async function start() {
  const THREE = await import('./vendor/three.module.min.js');
  const C = await (await fetch('assets/img/marque-symbole_contours.json')).json();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = C.w, H = C.h, D = 170;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 20000);

  // environnement : ciel couvert en haut, sol sombre en bas, une trouée claire = reflet principal
  const pmrem = new THREE.PMREMGenerator(renderer);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const gx = cv.getContext('2d');
  const grd = gx.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, '#e6e9ec'); grd.addColorStop(.36, '#9da2a8'); grd.addColorStop(.5, '#5c6066'); grd.addColorStop(.54, '#16171a'); grd.addColorStop(1, '#050506');
  gx.fillStyle = grd; gx.fillRect(0, 0, 1024, 512);
  const rg = gx.createRadialGradient(330, 110, 10, 330, 110, 230); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  gx.fillStyle = rg; gx.fillRect(0, 0, 1024, 512);
  const tex = new THREE.CanvasTexture(cv); tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace;
  scene.environment = pmrem.fromEquirectangular(tex).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-600, 1600, 900); scene.add(key);

  const back = new THREE.MeshPhysicalMaterial({ color: 0x141619, roughness: .05, transparent: true, opacity: .78, side: THREE.BackSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.6 });
  const front = back.clone(); front.side = THREE.FrontSide; front.opacity = .56; front.envMapIntensity = 2.2;
  const trim = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: .1, envMapIntensity: 2.4 });
  const logo = new THREE.Group();
  const toShape = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => { const x = p[0] - W / 2, y = -(p[1] - H / 2); i ? s.lineTo(x, y) : s.moveTo(x, y); }); s.closePath(); return s; };
  const sharp = (pts, i) => { const n = pts.length, a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
    const v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - b[0], c[1] - b[1]], l1 = Math.hypot(...v1), l2 = Math.hypot(...v2);
    return l1 > 30 && l2 > 30 && (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2) < .9; };
  for (const pts of C.shapes) {
    const g = new THREE.ExtrudeGeometry(toShape(pts), { depth: D, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -D / 2);
    const mb = new THREE.Mesh(g, back); mb.renderOrder = 1; logo.add(mb);
    const mf = new THREE.Mesh(g, front); mf.renderOrder = 2; logo.add(mf);
    for (const z of [D / 2, -D / 2]) {
      const path = new THREE.CurvePath();
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-6) continue;
        path.add(new THREE.LineCurve3(new THREE.Vector3(a[0] - W / 2, -(a[1] - H / 2), z), new THREE.Vector3(b[0] - W / 2, -(b[1] - H / 2), z))); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(path, pts.length * 2, 4.2, 8, true), trim); m.renderOrder = 3; logo.add(m);
    }
    pts.forEach((p, i) => { if (!sharp(pts, i)) return; const c = new THREE.CylinderGeometry(4.2, 4.2, D, 8); c.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(c, trim); m.position.set(p[0] - W / 2, -(p[1] - H / 2), 0); m.renderOrder = 3; logo.add(m); });
  }
  const tilt = new THREE.Group(); tilt.rotation.x = -.17; tilt.add(logo); scene.add(tilt);

  // Plans : rotation (degrés), point visé sur le logo (x, y), distance de la caméra, hauteur de caméra
  // A large → B large → C2 pointe haute → G2 fente en S → D2 pointe basse → E recul
  const K = [
    { yaw: -30, tx: 0, ty: 0, d: 2900, h: 120 },
    { yaw: -15, tx: 0, ty: 0, d: 2700, h: 120 },
    { yaw: 0, tx: 20, ty: 250, d: 1350, h: 120 },
    { yaw: 7.5, tx: 0, ty: 20, d: 1150, h: 40 },
    { yaw: 15, tx: -40, ty: -230, d: 1450, h: -40 },
    { yaw: 30, tx: 0, ty: 0, d: 2900, h: 120 },
  ];
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  const root = document.getElementById('film');
  const bands = [...root.querySelectorAll('[data-scrub-band]')];
  let starts = [], top0 = 0, vw = innerWidth, vh = innerHeight, mobile = false;
  function measure() {
    vw = host.clientWidth; vh = host.clientHeight; mobile = vw < 861;
    renderer.setSize(vw, vh, false); camera.aspect = vw / vh;
    // décale le centre optique : logo à droite du texte sur ordinateur, en haut sur mobile
    if (mobile) camera.setViewOffset(vw, vh, 0, vh * .2, vw, vh); else camera.setViewOffset(vw, vh, -vw * .21, 0, vw, vh);
    camera.updateProjectionMatrix();
    top0 = root.getBoundingClientRect().top + scrollY;
    starts = bands.map((b) => { const r = b.getBoundingClientRect(); return [r.top + scrollY - top0, r.height]; });
  }
  measure(); addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);

  // état lissé (même lissage que le moteur vidéo : indépendant de la fréquence d'écran)
  let p = 0, pS = 0, last = performance.now(), visible = true, t0 = performance.now();
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(host);
  const progress = () => {
    const y = scrollY - top0 + vh * .0;
    for (let i = 0; i < starts.length; i++) { const [s, h] = starts[i]; if (y < s + h || i === starts.length - 1) return i + Math.min(1, Math.max(0, (y - s) / Math.max(1, h - vh * .6))); }
    return starts.length;
  };
  function pose(v, intro, idle) {
    if (!Number.isFinite(v)) v = 0;
    v = Math.min(K.length - 1, Math.max(0, v));
    const i = Math.min(K.length - 2, Math.floor(v)), t = ease(Math.min(1, v - i)), a = K[i], b = K[i + 1];
    const yaw = lerp(a.yaw, b.yaw, t) + idle, tx = lerp(a.tx, b.tx, t), ty = lerp(a.ty, b.ty, t);
    let d = lerp(a.d, b.d, t) * (mobile ? (a.d < 2000 || b.d < 2000 ? 1.9 : 1.45) : 1) + intro, h = lerp(a.h, b.h, t);
    logo.rotation.y = yaw * Math.PI / 180;
    const target = new THREE.Vector3(tx, ty, 0).applyMatrix4(tilt.matrixWorld);
    camera.position.set(target.x, target.y + h, target.z + d);
    camera.lookAt(target.x, target.y + h * .35, target.z);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(64, now - last); last = now;
    if (!visible) return;
    p = progress();
    const k = 1 - Math.pow(.86, dt / 16.67);
    pS += (p - pS) * k;
    // ouverture seule au chargement : la caméra s'approche (1,6 s), puis le logo tourne très lentement tant qu'on n'a pas défilé
    const el = (now - t0) / 1000;
    const intro = reduce ? 0 : 900 * Math.pow(1 - Math.min(1, el / 1.8), 3);
    const idleTarget = reduce || scrollY > 4 ? 0 : Math.min(6, el * .6);
    idle += (idleTarget - idle) * Math.min(1, k * .5);
    pose(Math.min(K.length - 1, pS), intro, idle);
    renderer.render(scene, camera);
  }
  let idle = 0;
  tilt.updateMatrixWorld();
  if (reduce) {
    // une image fixe par chapitre, rafraîchie seulement quand le chapitre change
    let cur = -1;
    const draw = () => { const v = Math.round(Math.min(K.length - 1, progress())); if (v === cur) return; cur = v; pose(v, 0, 0); renderer.render(scene, camera); };
    addEventListener('scroll', draw, { passive: true }); addEventListener('resize', () => { cur = -1; draw(); }); draw();
  } else requestAnimationFrame(frame);
  host.classList.add('is-ready');
}
