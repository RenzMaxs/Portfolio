import { createHighway } from "./Highway";
import { mountWorld } from "./world/World";
import { compact, mountPortraitLens } from "./HeroOptics";
import { canAccelerate } from "./graphics";
// A small rangefinder assembled along its optical axis. The same model supplies
// the scroll sequence used on browsers without a WebGL context.
import { ACESFilmicToneMapping, PCFShadowMap, RepeatWrapping, SRGBColorSpace } from "three/src/constants.js";
import { BoxGeometry } from "three/src/geometries/BoxGeometry.js";
import { CanvasTexture } from "three/src/textures/CanvasTexture.js";
import { CylinderGeometry } from "three/src/geometries/CylinderGeometry.js";
import { DirectionalLight } from "three/src/lights/DirectionalLight.js";
import { Group } from "three/src/objects/Group.js";
import { HemisphereLight } from "three/src/lights/HemisphereLight.js";
import { InstancedMesh } from "three/src/objects/InstancedMesh.js";
import { LatheGeometry } from "three/src/geometries/LatheGeometry.js";
import { MathUtils } from "three/src/math/MathUtils.js";
import { Mesh } from "three/src/objects/Mesh.js";
import { MeshBasicMaterial } from "three/src/materials/MeshBasicMaterial.js";
import { MeshStandardMaterial } from "three/src/materials/MeshStandardMaterial.js";
import { Object3D } from "three/src/core/Object3D.js";
import { PMREMGenerator } from "three/src/extras/PMREMGenerator.js";
import { PerspectiveCamera } from "three/src/cameras/PerspectiveCamera.js";
import { PlaneGeometry } from "three/src/geometries/PlaneGeometry.js";
import { Scene } from "three/src/scenes/Scene.js";
import { ShaderMaterial } from "three/src/materials/ShaderMaterial.js";
import { Shape } from "three/src/extras/core/Shape.js";
import { ShapeGeometry } from "three/src/geometries/ShapeGeometry.js";
import { SphereGeometry } from "three/src/geometries/SphereGeometry.js";
import { TorusGeometry } from "three/src/geometries/TorusGeometry.js";
import { Vector2 } from "three/src/math/Vector2.js";
import { WebGLRenderer } from "three/src/renderers/WebGLRenderer.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const home = document.querySelector("#home");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function createScene(gl, stage, options, state) {
  const canvas = gl.canvas;
  const host = stage.parentElement;
  const renderer = new WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  const scene = new Scene();
  const room = new RoomEnvironment();
  const generator = new PMREMGenerator(renderer);
  const environment = generator.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  generator.dispose();
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 11);
  const rig = new Group();
  scene.add(rig);
  const metal = (color, metalness = 0.75, roughness = 0.26) =>
    new MeshStandardMaterial({ color, metalness, roughness });
  const alloy = metal(0xbfc1d0),
    black = metal(0x23222b, 0.62, 0.32),
    edge = metal(0x50495a),
    accent = metal(0xffa777, 0.48),
    rubber = metal(0x201f24, 0.05, 0.89);
  function mesh(parent, geometry, material, x, y, z) {
    const object = new Mesh(geometry, material);
    object.castShadow = material.isMeshStandardMaterial;
    object.receiveShadow = material.isMeshStandardMaterial;
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  function box(parent, w, h, d, r, mat, x, y, z) {
    return mesh(parent, new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z);
  }
  function disk(parent, r, depth, mat, x, y, z, forward = true) {
    const object = mesh(
      parent,
      new CylinderGeometry(r, r, depth, 80),
      mat,
      x,
      y,
      z,
    );
    if (forward) object.rotation.x = Math.PI / 2;
    return object;
  }
  function rim(parent, r, tube, mat, x, y, z) {
    return mesh(parent, new TorusGeometry(r, tube, 10, 96), mat, x, y, z);
  }
  function label(parent, str, width, x, y, z, color, type = "bold") {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = color;
    ctx.font = type + " 85px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (str === "Renzo") {
      ctx.scale(2.8, 1);
      ctx.fillText(str, 384 / 2.8, 67, 744 / 2.8);
    } else ctx.fillText(str, 384, 67, 744);
    const texture = new CanvasTexture(c);
    texture.colorSpace = SRGBColorSpace;
    mesh(
      parent,
      new PlaneGeometry(width, width / 6),
      new MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
      }),
      x,
      y,
      z,
    );
  }
  // Molded leatherette grain remains fixed to the body as it rotates.
  const grain = document.createElement("canvas");
  grain.width = grain.height = 128;
  const pen = grain.getContext("2d"),
    pixels = pen.createImageData(128, 128);
  let seed = 19;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (1664525 * seed + 1013904223) >>> 0;
    const n = 24 + (seed >>> 27);
    pixels.data.set([n, n - 1, n + 2, 255], i);
  }
  pen.putImageData(pixels, 0, 0);
  const texture = new CanvasTexture(grain);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(4, 2);
  texture.colorSpace = SRGBColorSpace;
  const leather = new MeshStandardMaterial({
    map: texture,
    bumpMap: texture,
    bumpScale: 0.027,
    roughness: 0.87,
  });
  box(rig, 3.8, 2.1, 1.09, 0.15, black, 0, 0, 0);
  box(rig, 3.82, 0.48, 1.11, 0.1, alloy, 0, 0.84, 0);
  box(rig, 3.8, 0.15, 1.08, 0.065, alloy, 0, -1, 0);
  box(rig, 3.75, 1.49, 1.12, 0.12, leather, 0, -0.16, 0.005);
  box(rig, 0.64, 1.51, 0.45, 0.14, leather, -1.43, -0.15, 0.54);
  box(rig, 0.67, 0.32, 0.1, 0.045, black, 1.36, 0.85, 0.57);
  box(
    rig,
    0.49,
    0.2,
    0.025,
    0.022,
    metal(0x514a78, 0.78, 0.08),
    1.36,
    0.86,
    0.632,
  );
  label(rig, "Renzo", 0.74, -1.22, 0.84, 0.562, "#292430", "900 italic");
  label(rig, "FIELD OPTICS", 0.72, 1.26, -0.74, 0.576, "#d5ccd9");
  disk(rig, 0.29, 0.14, black, -1.27, 1.14, 0, false);
  disk(rig, 0.23, 0.055, alloy, -1.27, 1.23, 0, false);
  disk(rig, 0.2, 0.11, alloy, 1.35, 1.12, 0.03, false);
  disk(rig, 0.115, 0.055, accent, 1.35, 1.19, 0.03, false);
  box(rig, 0.62, 0.075, 0.42, 0.02, black, -0.18, 1.11, -0.08);
  for (const x of [-1.8, 1.8]) disk(rig, 0.047, 0.025, edge, x, 0.84, 0.555);
  const optic = new Group();
  optic.position.set(0.2, -0.12, 0.58);
  rig.add(optic);
  disk(optic, 0.94, 0.19, alloy, 0, 0, 0.025);
  rim(optic, 0.88, 0.028, accent, 0, 0, 0.13);
  // The mount hardware is exposed as the barrel lifts away.
  disk(optic, 0.63, 0.024, black, 0, 0, 0.125);
  disk(optic, 0.46, 0.016, metal(0x29233d, 0.68, 0.16), 0, 0, 0.147);
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const lug = box(
      optic,
      0.24,
      0.07,
      0.064,
      0.016,
      alloy,
      Math.sin(angle) * 0.77,
      Math.cos(angle) * 0.77,
      0.15,
    );
    lug.rotation.z = -angle;
  }
  for (let i = 0; i < 5; i++) {
    const angle = 2.18 + i * 0.145;
    disk(
      optic,
      0.034,
      0.025,
      accent,
      Math.sin(angle) * 0.718,
      Math.cos(angle) * 0.718,
      0.16,
    );
  }
  const sections = [];
  function section(z, travel) {
    const part = new Group();
    optic.add(part);
    part.position.z = z;
    sections.push({ part, z, travel });
    return part;
  }
  const barrel = section(0.22, 0.35);
  // A machined annulus lets the mount show through the barrel.
  const profile = [
    [0.55, -0.18],
    [0.815, -0.18],
    [0.83, -0.165],
    [0.83, 0.165],
    [0.812, 0.18],
    [0.55, 0.18],
    [0.53, 0.155],
    [0.53, -0.16],
    [0.55, -0.18],
  ];
  const sleeve = mesh(
    barrel,
    new LatheGeometry(
      profile.map(([r, z]) => new Vector2(r, z)),
      80,
    ),
    black,
    0,
    0,
    0,
  );
  sleeve.rotation.x = Math.PI / 2;
  rim(barrel, 0.55, 0.014, edge, 0, 0, 0.174);
  for (let i = 0; i < 3; i++)
    rim(barrel, 0.536, 0.012, edge, 0, 0, -0.1 + i * 0.085);
  for (let i = 0; i < 7; i++)
    rim(barrel, 0.825, 0.013, i % 3 ? edge : alloy, 0, 0, -0.145 + i * 0.045);
  const iris = section(0.51, 1.04);
  disk(iris, 0.79, 0.22, rubber, 0, 0, 0);
  rim(iris, 0.755, 0.049, black, 0, 0, 0.13);
  // Six overlapping blades surround a recessed pupil.
  disk(iris, 0.63, 0.03, edge, 0, 0, 0.12);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      blade = new Shape();
    blade.moveTo(0.17, 0);
    blade.lineTo(0.53, -0.31);
    blade.quadraticCurveTo(0.74, -0.06, 0.57, 0.21);
    blade.lineTo(0.16, 0.18);
    blade.closePath();
    mesh(
      iris,
      new ShapeGeometry(blade),
      metal(i % 2 ? 0x595463 : 0x494352),
      0,
      0,
      0.146 + i * 0.001,
    ).rotation.z = a;
  }
  disk(iris, 0.17, 0.02, black, 0, 0, 0.16);
  const front = section(0.78, 1.76);
  disk(front, 0.81, 0.27, black, 0, 0, 0);
  for (let i = 0; i < 6; i++)
    rim(front, 0.803, 0.013, edge, 0, 0, -0.105 + i * 0.04);
  rim(front, 0.775, 0.027, alloy, 0, 0, 0.14);
  disk(front, 0.732, 0.017, rubber, 0, 0, 0.144);
  // Curved multicoated glass, with an off-axis highlight and an optical pupil.
  const glass = new ShaderMaterial({
    vertexShader: `
      varying vec2 glassXY;
      varying vec3 sight;
      void main(){
        glassXY = normal.xy;
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        sight = normalize(-p.xyz);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec2 glassXY;
      varying vec3 sight;
      void main(){
        vec2 p = glassXY;
        float r = length(p);
        float a = atan(p.y,p.x);
        vec3 coating = mix(vec3(.14,.13,.23),vec3(.04,.055,.11),smoothstep(.28,.61,r));
        float pupil = length(p-vec2(.04,-.05)) * (1.0+.055*cos(6.0*a));
        coating *= mix(.19,1.0,smoothstep(.29,.37,pupil));
        for(int n=0;n<4;n++){
          float band = .44+.119*float(n);
          coating += vec3(.14,.096,.20)*exp(-75.0*abs(r-band));
        }
        float arc = exp(-18.0*abs(length(p-vec2(.13,-.32))-.93));
        coating += arc * vec3(.17,.46,.55)*smoothstep(-.3,.75,p.y);
        coating += vec3(.38,.19,.52)*exp(-9.0*abs(length(p-vec2(-.24,.49))-.98))*smoothstep(.05,.8,-p.y);
        vec2 glint = (p-vec2(-.30,.44)-sight.xy*.18)*vec2(3.8,8.0);
        coating += vec3(.74,.84,.91)*exp(-dot(glint,glint)*2.8);
        coating *= 1.0-.6*smoothstep(.91,1.0,r);
        gl_FragColor = vec4(coating,1.0);
      }`,
  });
  const dome = mesh(
    front,
    new SphereGeometry(0.57, 64, 32),
    glass,
    0,
    0,
    0.154,
  );
  dome.scale.z = 0.14;
  for (const [radius, z] of [
    [0.59, 0.16],
    [0.54, 0.177],
  ])
    rim(front, radius, 0.009, edge, 0, 0, z);
  label(front, "Renzo   35 mm", 0.53, 0, 0.65, 0.154, "#dedbe6");
  label(front, "1 : 2.0", 0.38, 0, -0.64, 0.154, "#dedbe6");
  // Repeated engraved index marks on the focusing ring.
  const ticks = new InstancedMesh(
    new BoxGeometry(0.018, 0.055, 0.08),
    alloy,
    48,
  );
  const pose = new Object3D();
  for (let i = 0; i < 48; i++) {
    const t = (i * Math.PI) / 24;
    pose.position.set(Math.sin(t) * 0.79, Math.cos(t) * 0.79, -0.01);
    pose.rotation.z = -t;
    pose.updateMatrix();
    ticks.setMatrixAt(i, pose.matrix);
  }
  iris.add(ticks);
  scene.environmentIntensity = 0.83;
  scene.add(new HemisphereLight(0xf2e6ff, 0x4a324f, 0.95));
  const key = new DirectionalLight(0xffedd5, 2.6);
  key.position.set(-3.8, 5.2, 6.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -3.4,
    right: 3.4,
    top: 3.2,
    bottom: -3.2,
    near: 2,
    far: 15,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.008;
  key.shadow.bias = -0.00024;
  key.shadow.radius = 2.2;
  scene.add(key);
  for (const [x, color] of [[-4, 0xff1e38], [4, 0x0066ff]]) {
    const rimLight = new DirectionalLight(color, 3);
    rimLight.position.set(x, 1, -3);
    scene.add(rimLight);
  }

  let contextLost = false;
  canvas.addEventListener("webglcontextlost", () => {
    contextLost = true;
    delete stage.dataset.ready;
  }, options);
  canvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    resize();
  }, options);
  let yaw = 0,
    pitch = 0,
    progress = 0,
    pointerX = 0,
    pointerY = 0,
    frame = 0,
    last = 0,
    visible = false;
  function schedule() {
    if (!contextLost && !frame && visible && !document.hidden && !stage.hidden)
      frame = window.portfolioFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (contextLost || document.hidden || !visible || stage.hidden) return;
    const dt = Math.min(0.05, (now - (last || now - 16)) / 1000);
    last = now;
    const t = motion.matches ? 1 : 1 - Math.exp(-dt * 8);
    const open = state.target;
    const tx = motion.matches ? 0 : pointerX,
      ty = motion.matches ? 0 : pointerY;
    yaw += (tx - yaw) * t;
    pitch += (ty - pitch) * t;
    progress = state.easeLens ? progress + (open - progress) * t : open;
    rig.rotation.set(
      0.23 + pitch * 0.12 + progress * 0.075,
      -0.45 - progress * 0.41 + yaw * 0.18,
      -0.13 + progress * 0.045,
      "YXZ",
    );
    rig.position.set(
      0.24 + progress * 0.52,
      0.02 + progress * 0.09,
      -progress * 0.95,
    );
    // Front glass leads, followed by the diaphragm and finally the mount sleeve.
    for (const [i, { part, z, travel }] of sections.entries()) {
      const separation = MathUtils.smoothstep(
        progress,
        (2 - i) * 0.105,
        1 - i * 0.105,
      );
      part.position.z = z + travel * separation;
    }
    renderer.render(scene, camera);
    if (!stage.dataset.ready) stage.dataset.ready = "true";
    if (
      Math.abs(yaw - tx) + Math.abs(pitch - ty) + Math.abs(progress - open) >
      0.001
    )
      schedule();
  }
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h || contextLost || !visible) return;
    const dpr = Math.min(window.devicePixelRatio || 1, compact.matches ? 1.5 : 1.6);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      delete stage.dataset.ready;
      renderer.setDrawingBufferSize(w, h, dpr);
    }
    camera.aspect = w / h;
    camera.position.z = Math.max(8.1, 10.15 / camera.aspect);
    camera.updateProjectionMatrix();
    schedule();
  }
  home.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || motion.matches) return;
      const r = host.getBoundingClientRect();
      pointerX = MathUtils.clamp(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -1,
        1,
      );
      pointerY = MathUtils.clamp(
        ((e.clientY - r.top) / r.height) * 2 - 1,
        -1,
        1,
      );
      schedule();
    },
    { ...options, passive: true },
  );
  home.addEventListener("pointerleave", () => {
    pointerX = pointerY = 0;
    schedule();
  }, options);
  document.addEventListener("visibilitychange", schedule, options);
  motion.addEventListener("change", schedule, options);
  const size = new ResizeObserver(resize);
  size.observe(stage);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) delete stage.dataset.ready;
    if (visible) {
      resize();
      schedule();
    }
  });
  visibility.observe(canvas);
  state.schedule = schedule;
  resize();
  return () => {
    visible = false;
    size.disconnect();
    visibility.disconnect();
    const resources = new Set([environment, key.shadow]);
    scene.traverse(object => {
      if (object.isInstancedMesh) resources.add(object);
      if (object.geometry) resources.add(object.geometry);
      if (object.material) {
        resources.add(object.material);
        if (object.material.map) resources.add(object.material.map);
      }
    });
    resources.forEach(resource => resource.dispose());
    renderer.dispose();
  };
}

// Keep the expensive environment map and camera model out of portrait mode.
window.mountCamera = (stage, options) => {
  const state = { target: 0, easeLens: false };
  let dispose;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || stage.hidden) return;
    observer.disconnect();
    const gl = canAccelerate() && stage.querySelector("canvas").getContext("webgl2", {
      alpha: true, antialias: true, powerPreference: "low-power",
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return;
    try {
      dispose = createScene(gl, stage, options, state);
    } catch (error) {
      console.warn("Field camera still view enabled.", error);
    }
  });
  observer.observe(stage);
  return {
    update(target, easeLens) {
      state.target = target;
      state.easeLens = easeLens;
      state.schedule?.();
    },
    dispose() {
      observer.disconnect();
      dispose?.();
    },
  };
};

window.mountWorld = mountWorld;
window.mountPortraitLens = mountPortraitLens;
window.createHighway = createHighway;
window.dispatchEvent(new Event("portfolio:optics"));
