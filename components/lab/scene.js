// The lab explainer's 3D production line. Framework-free so the site (three from npm, loaded on
// demand) and the standalone artifact (three's UMD build) run the same code.
//
// mountScene(THREE, { stage, canvas, labels, steps, reduce }) -> { setStep(i), setMotion(on), destroy() }
// stage: the element the canvas fills; labels: an absolutely placed element for station labels.
// The loop draws only while the stage is on screen and the tab is visible; with reduce it draws once
// per change and nothing moves.

const C = {
  bg: 0x08090b, floor: 0x0d0f12, belt: 0x1c1f24, con: 0x4b5059, conD: 0x2c3139, conL: 0x8a8f98,
  ink: 0x15181d, blue: 0x4d8dff, green: 0x5fd38d,
};

export function mountScene(T, { stage, canvas, labels, steps, reduce = false }) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  if ("outputColorSpace" in R) R.outputColorSpace = T.SRGBColorSpace;

  const sc = new T.Scene();
  sc.background = new T.Color(C.bg);
  sc.fog = new T.Fog(C.bg, 70, 200);
  const cam = new T.PerspectiveCamera(40, 1, 0.1, 400);
  sc.add(new T.HemisphereLight(0xdfe6ff, 0x1a1d22, 1.6));
  const sun = new T.DirectionalLight(0xffffff, 1.6);
  sun.position.set(20, 30, 18);
  sun.target.position.set(36, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 30, bottom: -30, near: 1, far: 120 });
  sc.add(sun, sun.target);

  const GAP = 8;
  const X = (i) => (i - 2) * GAP; // stations 2..11 sit on the belt; 1 (the kit check) sits before it
  const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o));
  const mat = {
    floor: M(C.floor), belt: M(C.belt), con: M(C.con), conD: M(C.conD), conL: M(C.conL), ink: M(C.ink),
    blue: M(C.blue, { roughness: 0.45, emissive: 0x0d2a66 }), lit: M(C.blue, { emissive: 0x1a4fb3 }),
  };
  const disposables = [];
  const keep = (g) => (disposables.push(g), g);

  const floor = new T.Mesh(keep(new T.PlaneGeometry(1200, 1200)), mat.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  sc.add(floor);
  const belt = new T.Mesh(keep(new T.BoxGeometry(X(11) - X(2) + 12, 0.2, 1.6)), mat.belt);
  belt.position.set((X(2) + X(11)) / 2, 0.1, 0);
  belt.receiveShadow = true;
  sc.add(belt);

  const box = (w, h, d, m, x, y, z, g) => {
    const o = new T.Mesh(keep(new T.BoxGeometry(w, h, d)), m);
    o.position.set(x, y + h / 2, z);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };
  const cyl = (r, h, m, x, y, z, g) => {
    const o = new T.Mesh(keep(new T.CylinderGeometry(r, r, h, 36)), m);
    o.position.set(x, y + h / 2, z);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };
  const ball = (r, m, g) => {
    const o = new T.Mesh(keep(new T.SphereGeometry(r, 20, 14)), m);
    o.castShadow = true;
    g.add(o);
    return o;
  };

  const N = steps.length;
  const pos = (i) => (i === 1 ? [X(2) - 13, 0, 4] : [X(i), 0, 0]);
  const st = [];
  for (let i = 1; i < N; i++) {
    const g = new T.Group();
    g.position.set(...pos(i));
    sc.add(g);
    st[i] = g;
  }
  const anim = []; // [stationIndex, fn(t, focused)]

  // 1 kit check: a test rig with its own loop of planted tokens, apart from the belt.
  cyl(2.2, 0.3, mat.conD, 0, 0, 0, st[1]);
  const rig = new T.Group();
  rig.position.y = 0.3;
  st[1].add(rig);
  for (let k = 0; k < 8; k++) {
    const s = ball(0.26, k < 6 ? mat.blue : mat.conL, rig);
    const a = (k / 8) * Math.PI * 2;
    s.position.set(Math.cos(a) * 1.5, 0.3, Math.sin(a) * 1.5);
  }
  box(0.3, 3, 0.3, mat.con, 2.6, 0, -1, st[1]);
  box(1.4, 0.9, 0.3, mat.con, 2.6, 3, -1, st[1]);
  anim.push([1, (t, on) => (rig.rotation.y = t * (on ? 1.1 : 0.3))]);

  // 2 data and the seal: find, check and sealed slabs; the sealed one carries a lock ring.
  box(5, 1.2, 1.6, mat.conL, 0, 0, -2.6, st[2]);
  box(5, 1.2, 1.6, mat.con, 0, 1.2, -2.6, st[2]);
  box(5, 1.2, 1.6, mat.ink, 0, 2.4, -2.6, st[2]);
  const ring = new T.Mesh(keep(new T.TorusGeometry(0.42, 0.1, 10, 28)), mat.conL);
  ring.position.set(0, 3, -1.75);
  st[2].add(ring);
  const fwd = box(5, 0.5, 1.6, mat.blue, 0, 3.6, -2.6, st[2]);
  anim.push([2, (t, on) => (fwd.scale.x = on ? 0.15 + 0.85 * ((t * 0.25) % 1) : 1, fwd.position.x = -2.5 + 2.5 * fwd.scale.x)]);

  // 3 screen: a grid of pillars, a couple of them odd.
  const pil = [];
  for (let a = 0; a < 7; a++)
    for (let b = 0; b < 4; b++) {
      const odd = (a === 4 && b === 1) || (a === 1 && b === 2);
      const p = box(0.5, 1, 0.5, odd ? mat.blue : mat.con, -2.4 + a * 0.8, 0, -3.8 + b * 0.8, st[3]);
      p.userData = { odd, ph: (a * 7 + b * 3) % 6 };
      pil.push(p);
    }
  anim.push([3, (t, on) => pil.forEach((p) => {
    const h = p.userData.odd ? (on ? 2.6 + Math.sin(t * 2) * 0.4 : 2.2) : 0.4 + 0.35 * (1 + Math.sin(t * 1.3 + p.userData.ph));
    p.scale.y = h;
    p.position.y = h / 2;
  })]);

  // 4 family: a frame holding 20 small cubes.
  const fr = new T.LineSegments(keep(new T.EdgesGeometry(new T.BoxGeometry(4.4, 3.4, 1.6))), new T.LineBasicMaterial({ color: C.conL }));
  fr.position.set(0, 1.9, -2.6);
  st[4].add(fr);
  const fam = [];
  for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) fam.push(box(0.55, 0.55, 0.55, mat.con, -1.6 + a * 0.8, 0.55 + b * 0.75, -2.6, st[4]));
  anim.push([4, (t, on) => fam.forEach((c, k) => (c.rotation.y = on ? t * 0.8 + k * 0.3 : 0))]);

  // 5 registry: a ledger of plates that keeps growing.
  const plates = [];
  for (let k = 0; k < 14; k++) plates.push(box(3.2, 0.16, 2.2, k % 2 ? mat.con : mat.conD, 0, k * 0.2, -2.8, st[5]));
  const pen = box(0.3, 0.16, 2.2, mat.blue, 0, 2.8, -2.8, st[5]);
  anim.push([5, (t, on) => {
    const n = on ? (Math.floor(t * 2) % 14) + 1 : 14;
    plates.forEach((p, k) => (p.visible = k < n));
    pen.position.y = n * 0.2 + 0.08;
  }]);

  // 6 twins: one token circled by its 10 random twins.
  cyl(1.4, 0.5, mat.conD, 0, 0, -2.8, st[6]);
  const hero = ball(0.42, mat.blue, st[6]);
  hero.position.set(0, 1, -2.8);
  const tw = [];
  for (let k = 0; k < 10; k++) tw.push(ball(0.22, mat.conL, st[6]));
  anim.push([6, (t, on) => {
    hero.position.y = 1 + 0.1 * Math.sin(t * 2);
    tw.forEach((s, k) => {
      const a = (k / 10) * Math.PI * 2 + t * (on ? 0.9 : 0.2);
      s.position.set(Math.cos(a) * 1.15, 0.75 + 0.12 * Math.sin(t * 3 + k), -2.8 + Math.sin(a) * 1.15);
    });
  }]);

  // 7 luck test: a gate across the belt whose bar rises and falls.
  box(0.5, 4, 0.5, mat.con, 0, 0, -1.4, st[7]);
  box(0.5, 4, 0.5, mat.con, 0, 0, 1.4, st[7]);
  box(0.7, 0.5, 3.3, mat.con, 0, 4, 0, st[7]);
  const lbar = box(0.18, 0.18, 2.4, mat.blue, 0, 1.6, 0, st[7]);
  anim.push([7, (t, on) => (lbar.position.y = on ? 1.5 + 0.9 * (0.5 + 0.5 * Math.sin(t * 1.6)) : 1.6)]);

  // 8 forward scoring: a server rack with blinking lights.
  box(2.2, 3.6, 1.6, mat.ink, 0, 0, -2.8, st[8]);
  const leds = [];
  for (let k = 0; k < 6; k++) leds.push(box(1.5, 0.1, 0.05, mat.conD, 0, 0.45 + k * 0.5, -1.98, st[8]));
  anim.push([8, (t, on) => leds.forEach((l, k) => (l.material = on && (Math.floor(t * 3) + k) % 3 === 0 ? mat.lit : mat.conD))]);

  // 9 incubation: three steps of risk; the token climbs only while focused.
  [0.5, 1, 2].forEach((h, k) => box(1.2, h, 1.6, k === 2 ? mat.conL : mat.con, -1.3 + k * 1.3, 0, -2.8, st[9]));
  const inc = ball(0.3, mat.blue, st[9]);
  anim.push([9, (t, on) => {
    const k = on ? Math.floor(t * 0.8) % 3 : 0, h = [0.5, 1, 2][k];
    inc.position.set(-1.3 + k * 1.3, h + 0.3 + Math.abs(Math.sin(t * 2.5)) * 0.25, -2.8);
  }]);

  // 10 money door: a heavy frame and a door that stays nearly shut.
  box(0.6, 5, 0.6, mat.ink, 0, 0, -1.6, st[10]);
  box(0.6, 5, 0.6, mat.ink, 0, 0, 1.6, st[10]);
  box(0.9, 0.6, 3.8, mat.ink, 0, 5, 0, st[10]);
  const hinge = new T.Group();
  hinge.position.set(0, 0, 1.3);
  st[10].add(hinge);
  box(0.2, 4.8, 2.6, mat.con, 0, 0, -1.3, hinge);
  anim.push([10, (t, on) => (hinge.rotation.y = on ? -0.12 * (0.5 + 0.5 * Math.sin(t * 0.8)) : 0)]);

  // 11 Cortex: a screen drawing a trade chart.
  box(0.4, 2.2, 0.4, mat.con, 0, 0, -2.8, st[11]);
  box(4.6, 2.8, 0.25, mat.ink, 0, 2.2, -2.8, st[11]);
  const pts = [];
  for (let k = 0; k <= 24; k++) pts.push(new T.Vector3(-2 + k / 6, 0, 0));
  const lineG = keep(new T.BufferGeometry().setFromPoints(pts));
  const chart = new T.Line(lineG, new T.LineBasicMaterial({ color: C.green }));
  chart.position.set(0, 3.6, -2.66);
  st[11].add(chart);
  anim.push([11, (t, on) => {
    const a = lineG.attributes.position;
    for (let k = 0; k <= 24; k++) a.setY(k, -0.8 + k * 0.05 + 0.25 * Math.sin(k * 0.9 + (on ? t * 2 : 0)));
    a.needsUpdate = true;
  }]);

  // Tokens: each is thrown off at one station; almost none get past the money door.
  const TK = 40, tok = [], tg = keep(new T.SphereGeometry(0.3, 16, 12));
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const drop = () => {
    const r = rnd();
    return r < 0.36 ? 3 : r < 0.56 ? 6 : r < 0.8 ? 7 : r < 0.9 ? 8 : r < 0.96 ? 9 : r < 0.997 ? 10 : 12;
  };
  const START = X(2) - 5, END = X(11) + 3;
  for (let k = 0; k < TK; k++) {
    const m = new T.Mesh(tg, mat.blue);
    sc.add(m);
    tok.push({ m, x: START + (k * (END - START)) / TK, d: drop(), fall: 0 });
  }

  // Labels, projected from 3D each frame.
  labels.textContent = "";
  const labs = steps.slice(1).map((s, j) => {
    const el = document.createElement("span");
    el.textContent = j === 0 ? `${s.label} (tests the line)` : s.label;
    labels.appendChild(el);
    return el;
  });

  let labW = []; // label widths, read on resize only

  // Camera.
  const camPos = new T.Vector3(), camLook = new T.Vector3(), wantPos = new T.Vector3(), wantLook = new T.Vector3();
  let cur = 0;
  function target(i) {
    const a = Math.max(0.45, cam.aspect || 1), hf = Math.tan((20 * Math.PI) / 180) * a;
    if (i === 0) {
      const n = a < 1;
      wantLook.set(X(n ? 5 : 4), 0, -1);
      wantPos.set(X(1) - (n ? 24 : 26), n ? 36 : 30, n ? 44 : 44);
    } else {
      const [x, , z] = pos(i), d = Math.max(8 / hf, 13);
      wantLook.set(x, 1.3, i === 1 ? z - 0.5 : z - 1.8);
      wantPos.set(x + d * 0.25, d * 0.5, z + d * 0.9);
    }
  }
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    labW = labs.map((l) => l.offsetWidth);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    target(cur);
    if (reduce) { camPos.copy(wantPos); camLook.copy(wantLook); }
    kick();
  }

  const v = new T.Vector3();
  let t = 0, last = 0, raf = 0, onScreen = true, moving = true;
  function draw(dt) {
    const k = reduce ? 1 : 1 - Math.pow(0.02, dt);
    camPos.lerp(wantPos, k);
    camLook.lerp(wantLook, k);
    cam.position.copy(camPos);
    cam.lookAt(camLook);
    anim.forEach(([i, f]) => f(t, cur === 0 || cur === i));
    if (!reduce && moving) {
      tok.forEach((o) => {
        if (o.fall > 0) {
          o.fall += dt;
          o.m.position.y -= dt * 2.6;
          o.m.position.z += dt * 2.2;
          const s = Math.max(0, 1 - o.fall * 1.2);
          o.m.scale.setScalar(s);
          if (s <= 0) { o.x = START; o.d = drop(); o.fall = 0; o.m.scale.setScalar(1); }
        } else {
          o.x += dt * 2.2;
          if (o.d < 12 && o.x >= X(o.d) + 0.6) o.fall = 0.001;
          if (o.x > END) { o.x = START; o.d = drop(); }
        }
      });
    }
    tok.forEach((o) => { if (!o.fall) o.m.position.set(o.x, 0.5, 0); });
    const w = stage.clientWidth, h = stage.clientHeight;
    const placed = [];
    labs.forEach((l, j) => {
      const i = j + 1, [x, , z] = pos(i);
      v.set(x, i === 10 ? 6.2 : 5.2, z - 2.6).project(cam);
      let vis = (cur === 0 || Math.abs(i - cur) <= 1) && v.z < 1 && v.x > -1.05 && v.x < 1.05;
      const lw = labW[j] || 120;
      let left = ((v.x + 1) / 2) * w, top = ((1 - v.y) / 2) * h;
      if (vis && cur === 0) {
        // Overview: keep labels inside the stage and lift each clear of the ones before it.
        left = Math.min(w - lw / 2 - 6, Math.max(lw / 2 + 6, left));
        const hit = () => placed.find((p) => Math.abs(p.left - left) < (p.lw + lw) / 2 + 4 && Math.abs(p.top - top) < 26);
        for (let p = hit(), n = 0; p && n < 12; p = hit(), n++) top = p.top - 26;
        // A label lifted too far no longer points at its station; narrow screens leave it out.
        vis = !hit() && top > 28 && ((1 - v.y) / 2) * h - top < (w > 600 ? 90 : 30);
        if (vis) placed.push({ left, top, lw });
      }
      l.style.visibility = vis ? "visible" : "hidden";
      l.className = i === cur ? "on" : "";
      l.style.left = `${left}px`;
      l.style.top = `${top}px`;
    });
    R.render(sc, cam);
  }
  function loop(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (moving) t += dt;
    draw(dt);
    // With motion stopped, keep drawing only until the camera has reached its step.
    const settled = !moving && camPos.distanceTo(wantPos) < 0.01 && camLook.distanceTo(wantLook) < 0.01;
    if (!reduce && !settled && onScreen && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function kick() {
    if (reduce) { draw(0); return; }
    if (!raf && onScreen && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); }
  }

  const ro = new ResizeObserver(size);
  ro.observe(stage);
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; kick(); });
  io.observe(stage);
  const onVis = () => kick();
  document.addEventListener("visibilitychange", onVis);

  function setStep(i) {
    cur = i;
    target(i);
    if (reduce) { camPos.copy(wantPos); camLook.copy(wantLook); }
    kick();
  }
  setStep(0);
  camPos.copy(wantPos);
  camLook.copy(wantLook);
  size();

  return {
    setStep,
    setMotion(on) {
      moving = on;
      kick();
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      disposables.forEach((g) => g.dispose());
      Object.values(mat).forEach((m) => m.dispose());
      R.forceContextLoss(); // frees the browser's WebGL slot at once on repeat visits
      R.dispose();
      labels.textContent = "";
    },
  };
}
