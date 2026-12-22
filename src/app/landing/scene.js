import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import pattern from "./pattern.js";

export function setup(root, state, signal) {
  const canvas = root.querySelector("canvas"),
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.05, 160),
    group = new T.Group();
  scene.add(group);
  camera.position.z = 45;
  let seed = 4128;
  const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    signed = () => random() * 2 - 1;
  const clamp = (x) => Math.min(1, Math.max(0, x)),
    smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  // A brushed, optical coating. The long studio reflections continue across the individual bevels.
  const vertexShader = `
 varying vec3 vN,vV,vP,vColor;
 void main(){
 vec4 pt=instanceMatrix*vec4(position,1.);
 vN=normalize(normalMatrix * mat3(instanceMatrix)*normal);
 vec4 eye=modelViewMatrix*pt;
 vP=pt.xyz;vV=-eye.xyz;vColor=instanceColor;
 gl_Position=projectionMatrix*eye;
 }`;
  const fragmentShader = `
 varying vec3 vN,vV,vP,vColor;
 float streak(float d,float w){return exp(-abs(d)/w);}
 void main(){
 vec3 N=normalize(vN),V=normalize(vV);vec3 R=reflect(-V,N);
 float rim=pow(1.-abs(dot(N,V)),2.);
 float t=R.y+.28*R.x+vP.x*.025+vP.y*.017;
 float soft=clamp(.65+.25*sin(5.*t)+.2*cos(t*10.),0.,1.);
 vec3 silver=mix(vec3(.085,.20,.82),vec3(.39,.66,1.),soft);
 vec3 green=mix(vec3(.005,.04,.48),vec3(.07,.31,1.),soft);
 vec3 paint=mix(silver,green,min(1.,vColor.r));
 float a=dot(N,normalize(vec3(-.25,.55,1.)));
 vec3 dark=mix(vec3(.043,.065,.09),vec3(.11,.19,.48),.5+.5*sin(t*16.));
 vec3 base=mix(dark,paint,smoothstep(.15,.83,a));
 base*=.80+.14*vColor.g;
 base+=.32*streak(t-.36,.09)+.31*streak(t+.79,.065);
 base+=vec3(.54,.65,1.)*streak(R.x-.77+.17*R.y,.068);
 base+=vec3(.25,.55,1.)*streak(R.x+.94,.06);
 base+=vec3(.43,.64,1.)*rim*.85;
 base+=vec3(.89,.94,1.)*pow(max(0.,dot(R,normalize(vec3(-.54,.51,.68)))),30.)*.37;

 if(vColor.r>1.5){
   vec3 orange=mix(vec3(.92,.24,.02),vec3(1.,.58,.125),soft);
   base=mix(vec3(.72,.14,.012),orange,smoothstep(.04,.77,a));
   base+=vec3(.4,.45,.28)*(streak(t-.36,.09)+streak(t+.79,.065)+rim*.45);
 }
 base*=vColor.b;
 gl_FragColor=vec4(base,1.);
 }`;
  const metal = new T.ShaderMaterial({ vertexShader, fragmentShader });
  const round = (w, h = w, d = 1.25, b = 0.155) =>
    new RoundedBoxGeometry(w, h, d, 2, b);
  function ring() {
    function path(p, k, r) {
      p.moveTo(-k + r, -k);
      p.lineTo(k - r, -k);
      p.quadraticCurveTo(k, -k, k, -k + r);
      p.lineTo(k, k - r);
      p.quadraticCurveTo(k, k, k - r, k);
      p.lineTo(-k + r, k);
      p.quadraticCurveTo(-k, k, -k, k - r);
      p.lineTo(-k, -k + r);
      p.quadraticCurveTo(-k, -k, -k + r, -k);
    }
    let s = new T.Shape(),
      inner = new T.Path();
    path(s, 3.32, 1.18);
    path(inner, 2.52, 0.62);
    s.holes.push(inner);
    return new T.ExtrudeGeometry(s, {
      depth: 1.04,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 5,
      curveSegments: 9,
    }).translate(0, 0, -0.52);
  }
  const blocks = [],
    rims = [],
    cores = [],
    chips = [],
    fog = [];
  function part(x, y, z, s, c, kind = 0) {
    let early = (x - y * 0.43 + 7) / 24;
    let delay = 0.016 + (1 - early) * 0.155 + random() * 0.072;
    const spin = signed();
    return {
      x,
      y,
      z,
      s,
      c,
      kind,
      delay,
      spin,
      bias: random(),
      dx: signed() * 12 + 1,
      dy: signed() * 13 + 2,
      dz: 24 + random() * 30,
      rx: signed() * 4,
      ry: signed() * 5,
      rz: signed() * 4,
    };
  }
  for (let [x, y] of [
    [-7, 7],
    [7, 7],
    [-7, -7],
  ]) {
    rims.push(part(x, y, 0.13, 1, 1, 1));
    cores.push(part(x, y, 0.22, 1, x > 0 ? 2 : 0, 1));
  }
  pattern.forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (
        v === "0" ||
        (i <= 6 && j <= 6) ||
        (i >= 14 && j <= 6) ||
        (i <= 6 && j >= 14)
      )
        return;
      let x = i - 10,
        y = 10 - j;
      let d = smooth((x - y * 0.55 - 3) / 12);
      const c = random() > 0.18 ? 1 : 0;
      let p = part(
        x + signed() * 0.25 * d,
        y + signed() * 0.46 * d,
        random() * 0.33 + d * random() * 1.7,
        0.985 - 0.4 * d * random(),
        c,
      );
      p.baseRot = d * signed() * 0.4;
      blocks.push(p);
    }),
  );
  // Fragment each marked cell into its own group of flying shards.
  const origins = [...blocks];
  for (const a of rims)
    for (let y = -3; y <= 3; y++)
      for (let x = -3; x <= 3; x++)
        if (
          Math.max(Math.abs(x), Math.abs(y)) === 3 ||
          Math.max(Math.abs(x), Math.abs(y)) < 2
        )
          origins.push({
            ...a,
            x: a.x + x,
            y: a.y + y,
            c: Math.abs(x) < 2 && Math.abs(y) < 2 ? 1 : 0,
          });
  for (const p of origins)
    for (let i = 0; i < 8; i++) {
      let k = part(
        p.x + signed() * 0.43,
        p.y + signed() * 0.43,
        p.z + signed() * 0.48,
        0.05 + random() ** 2 * 0.36,
        p.c,
        2,
      );
      k.delay = p.delay + random() * 0.03 - 0.018;
      chips.push(k);
    }
  for (let j = 0; j < 230; j++) {
    let r = random() ** 1.9;
    let x = 2 + random() * 9,
      y = signed() * 10;
    if (j < 110) {
      x = signed() * 11;
      y = (random() < 0.5 ? 1 : -1) * 10;
    }
    let p = part(
      x + 3 * r + random() ** 2 * 9,
      y - r * 4 + signed() ** 3 * 6,
      signed() * 7,
      (0.04 + random() ** 4 * 0.46) * (0.4 + r),
      random() > 0.72 ? 2 : 1,
      3,
    );
    p.baseRot = signed() * 3;
    p.bright = 0.87 + random() * 0.13;
    fog.push(p);
  }
  const obj = new T.Object3D(),
    col = new T.Color(),
    groups = [];
  function create(geo, parts) {
    let mesh = new T.InstancedMesh(geo, metal, parts.length);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parts.forEach((p, i) =>
      mesh.setColorAt(i, col.setRGB(p.c, p.bias, p.bright || 1)),
    );
    groups.push({ mesh, parts, kind: parts[0].kind });
    group.add(mesh);
  }
  create(round(0.955), blocks);
  create(ring(), rims);
  create(round(2.94, 2.94, 1.45, 0.42), cores);
  create(new T.BoxGeometry(1, 1, 1), chips);
  create(new T.BoxGeometry(1, 1, 1), fog);
  const dustN = innerWidth < 740 ? 3200 : 9800,
    positions = [],
    ends = [],
    extras = [];
  for (let n = 0; n < dustN; n++) {
    let a = origins[Math.floor(random() * origins.length)],
      free = n % 3 === 0;
    let x = free ? 9 + signed() * 6 : a.x,
      y = free ? signed() * 10 : a.y;
    let s = random() ** 2;
    positions.push(
      x + signed() * 0.65 + (free ? s * 11 : 0),
      y + signed() * 0.7 + (free ? s * signed() * 7 : 0),
      signed() * (free ? 8 : 1),
    );
    ends.push(signed() * 13 + 6, signed() * 14, 14 + random() * 34);
    extras.push(free ? -1 : a.delay, random(), random());
  }
  let g = new T.BufferGeometry();
  for (let [n, v] of [
    ["position", positions],
    ["flight", ends],
    ["extra", extras],
  ])
    g.setAttribute(n, new T.Float32BufferAttribute(v, 3));
  const dust = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.NormalBlending,
      uniforms: { t: { value: 0 }, res: { value: 1 } },
      vertexShader: `
 uniform float t,res;attribute vec3 flight,extra;varying float f,c;
 void main(){
 bool free=extra.x<0.; float u=clamp((t-(free?0.:extra.x))/.34,0.,1.);
 vec3 pt=position+flight*u*u;pt.y+=sin(u*6.+extra.y*6.)*u*2.;
 vec4 mv=modelViewMatrix*vec4(pt,1.);
 gl_Position=projectionMatrix*mv;
 f=(free?.55:smoothstep(.0,.11,u))*(1.-smoothstep(.28,.65,u))*(.32+.68*extra.z);
 c=extra.y;gl_PointSize=min(9.,res*(.35+2.*pow(c,5.))*45./max(4.,-mv.z));
 }`,
      fragmentShader: `varying float f,c; void main(){float a=1.-smoothstep(.15,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(mix(vec3(1.,.48,.06),vec3(.18,.41,1.),step(.52,c)),a*f);}`,
    }),
  );
  dust.frustumCulled = false;
  group.add(dust);

  // Two raised enamel stamps, with separate metal rims and inlaid symbols.
  const light = new T.DirectionalLight(0xfff6ea, 2.1);
  light.position.set(-5, 9, 10);
  scene.add(light, new T.HemisphereLight(0xffffff, 0xaccaff, 1.66));
  const edgeLight = new T.DirectionalLight(0xffffff, 1.15);
  edgeLight.position.set(6, 1, 4);
  scene.add(edgeLight);
  function coin(reward) {
    const coin = new T.Group();
    const enamel = (color, shine = 0.28) =>
      new T.MeshStandardMaterial({ color, roughness: shine, metalness: 0.15 });
    const paint = enamel(reward ? 0xff6507 : 0x154aff),
      edge = enamel(reward ? 0xff8a26 : 0x528dff),
      ivory = enamel(0xfff9ef);
    function layer(geo, material, z) {
      const m = new T.Mesh(geo, material);
      m.position.z = z;
      coin.add(m);
      return m;
    }
    const shape = new T.Shape();
    shape.absarc(0, 0, 1.84, 0, Math.PI * 2, false);
    const extrude = (s, d, b) =>
      new T.ExtrudeGeometry(s, {
        curveSegments: 44,
        depth: d,
        bevelSegments: 5,
        bevelSize: b,
        bevelThickness: b,
      });
    layer(extrude(shape, 0.49, 0.16), paint, -0.26);
    layer(new T.TorusGeometry(1.72, 0.068, 12, 70), edge, 0.4);
    layer(new T.TorusGeometry(1.965, 0.034, 12, 70), edge, -0.19);
    const glyph = new T.Shape();
    const coords = reward
      ? Array.from({ length: 10 }, (_, i) => {
          const angle = (i * Math.PI) / 5,
            r = i % 2 ? 0.63 : 1.26;
          return [Math.sin(angle) * r, Math.cos(angle) * r];
        })
      : [
          [-1.13, 0.03],
          [-0.83, 0.34],
          [-0.32, -0.17],
          [0.86, 0.94],
          [1.16, 0.63],
          [-0.32, -0.85],
        ];
    // Soft corners, particularly at the tips of the star.
    coords.forEach(([x, y], j) => {
      const [a, b] = coords[(j + coords.length - 1) % coords.length],
        [c, d] = coords[(j + 1) % coords.length];
      glyph[j ? "lineTo" : "moveTo"](x + (a - x) * 0.16, y + (b - y) * 0.16);
      glyph.quadraticCurveTo(x, y, x + (c - x) * 0.16, y + (d - y) * 0.16);
    });
    glyph.closePath();
    layer(extrude(glyph, 0.115, 0.058), ivory, 0.4);
    scene.add(coin);
    return coin;
  }
  const prize = coin(true),
    tick = coin(false);
  let rev = -1,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    anim = 0,
    last = -1,
    portrait = false;
  function draw(time = 0) {
    anim = 0;
    let { q, moving, visible, revision } = state.current;
    if (!visible || document.hidden || q > 0.46) return;
    if (rev !== revision) {
      rev = revision;
      let w = canvas.clientWidth,
        h = canvas.clientHeight;
      portrait = matchMedia(
        "(max-aspect-ratio:1/1),(max-width:750px) and (orientation:portrait)",
      ).matches;
      const px = portrait
        ? Math.min(w * 0.716, h * (h < 690 ? 0.285 : 0.343))
        : Math.min(w * 0.372, h * 0.57);
      let fh = (21 * h) / px;
      camera.fov = (2 * Math.atan(fh / 90) * 180) / Math.PI;
      camera.aspect = w / h;
      camera.setViewOffset(
        w,
        h,
        portrait ? 0 : -w * 0.218,
        portrait ? -h * (h < 690 ? 0.196 : 0.18) : 0,
        w,
        h,
      );
      camera.updateProjectionMatrix();
      let ratio = Math.min(
        devicePixelRatio,
        portrait ? 1.8 : 1.6,
        Math.sqrt(3300000 / (w * h)),
      );
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      dust.material.uniforms.res.value = ratio;
      last = -1;
    }

    const sec = moving ? time * 0.001 : 0,
      wobble = Math.sin(sec * 1.35);
    const scatter = smooth(q / 0.38);
    prize.position.set(
      7.7 + scatter * 4,
      -7.65 + wobble * 0.46 - scatter * 5,
      7 + scatter * 15,
    );
    prize.rotation.set(
      -0.27 + Math.sin(sec) * 0.13,
      -0.52 + Math.sin(sec * 1.3) * 0.33 + scatter * 6,
      0.3 + sec * 0.13,
    );
    prize.scale.setScalar(1.19 * (1 - scatter));
    tick.position.set(
      -9.65 - scatter * 3,
      8.35 - wobble * 0.55 + scatter * 4,
      5 + scatter * 17,
    );
    tick.rotation.set(
      0.26 + Math.sin(sec) * 0.12,
      0.62 + Math.sin(sec) * 0.21 - scatter * 6,
      -0.09 + wobble * 0.15,
    );
    tick.scale.setScalar(0.79 * (1 - scatter));
    tick.visible = prize.visible = scatter < 0.998;
    group.position.y = 0.23 * wobble;

    if (!moving) {
      tx = ty = x = y = 0;
    }
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    const turn = smooth(q / 0.43);
    group.rotation.set(
      -0.26 + y * 0.09 + turn * 0.35,
      -0.4 + Math.sin(sec * 0.9) * 0.055 + x * 0.21 + turn * 0.52,
      -0.225 + x * 0.025 + turn * 0.36,
      "ZXY",
    );
    group.position.z = turn * 8;
    group.position.x = portrait ? 0 : -smooth((q - 0.11) / 0.29) * 6;
    if (last !== q) {
      for (const { mesh, parts, kind } of groups) {
        let idx = 0;
        for (const a of parts) {
          const u = clamp((q - a.delay) / 0.26);
          let fly = u * u,
            sz = a.s,
            rot = a.baseRot || 0;
          if (kind === 2) {
            if (!u || u === 1) continue;
            sz *= smooth(u / 0.15) * (1 - smooth((u - 0.56) / 0.44));
          } else if (kind === 3) {
            fly = (q / 0.45) ** 2;
            sz *= 1 - smooth(q / 0.37);
          } else {
            sz *= 1 - smooth(u / (kind === 1 ? 0.36 : 0.52));
            fly *= 0.69;
          }
          if (sz < 0.002) continue;
          obj.position.set(
            a.x + a.dx * fly,
            a.y + a.dy * fly + Math.sin(7 * u) * u * a.spin * 2,
            a.z + a.dz * fly,
          );
          obj.rotation.set(
            rot + fly * a.rx,
            rot * 0.7 + fly * a.ry,
            rot + fly * a.rz,
          );
          obj.scale.setScalar(sz);
          obj.updateMatrix();
          mesh.setMatrixAt(idx, obj.matrix);
          mesh.setColorAt(idx++, col.setRGB(a.c, a.bias, a.bright || 1));
        }
        mesh.count = idx;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
      dust.material.uniforms.t.value = q;
      last = q;
    }
    renderer.render(scene, camera);
    if (moving && q < 0.36) request();
  }

  let rendered = 0;
  function request() {
    if (!anim)
      anim = requestAnimationFrame((t) => {
        if (
          t - rendered < 29 &&
          last === state.current.q &&
          rev === state.current.revision &&
          state.current.moving
        ) {
          anim = 0;
          request();
          return;
        }
        rendered = t;
        draw(t);
      });
  }
  document.addEventListener("visibilitychange", request, { signal });
  addEventListener(
    "pointermove",
    (e) => {
      if (
        e.pointerType === "mouse" &&
        state.current.moving &&
        state.current.q < 0.54
      ) {
        tx = e.clientX / innerWidth - 0.5;
        ty = e.clientY / innerHeight - 0.5;
        request();
      }
    },
    { passive: true, signal },
  );
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      root.classList.add("fallback");
      canvas.style.visibility = "hidden";
    },
    { signal },
  );
  state.renderQR = request;
  root.classList.remove("fallback");
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(anim);
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
        if (object.isInstancedMesh) object.dispose();
      });
      renderer.dispose();
    },
    { once: true },
  );
  draw(performance.now());
}
