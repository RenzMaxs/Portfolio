import { BufferGeometry } from "three/src/core/BufferGeometry.js";
import { Color } from "three/src/math/Color.js";
import { Float32BufferAttribute } from "three/src/core/BufferAttribute.js";
import { MathUtils } from "three/src/math/MathUtils.js";
import { Mesh } from "three/src/objects/Mesh.js";
import { OrthographicCamera } from "three/src/cameras/OrthographicCamera.js";
import { PerspectiveCamera } from "three/src/cameras/PerspectiveCamera.js";
import { PlaneGeometry } from "three/src/geometries/PlaneGeometry.js";
import { Points } from "three/src/objects/Points.js";
import { SRGBColorSpace } from "three/src/constants.js";
import { Scene } from "three/src/scenes/Scene.js";
import { ShaderMaterial } from "three/src/materials/ShaderMaterial.js";
import { Texture } from "three/src/textures/Texture.js";
import { Vector2 } from "three/src/math/Vector2.js";
import { Vector3 } from "three/src/math/Vector3.js";
import { WebGLRenderer } from "three/src/renderers/WebGLRenderer.js";
import { canAccelerate } from "./graphics";

export const compact = matchMedia("(max-width: 768px), (pointer: coarse)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = MathUtils.clamp;

// Each surface starts on first intersection. A draw requests another frame only
// while something is moving. In particular, a hidden pass owns no initial GPU work.
function surface(canvas, create) {
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  let visible = false, lost = false, frame = 0, renderer, effect;

  function invalidate() {
    if (visible && !lost && !document.hidden && !frame && effect)
      frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (!visible || lost || document.hidden || !canvas.isConnected) return;
    if (effect.draw(now)) invalidate();
  }
  function resize() {
    if (!visible || lost || !effect) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, compact.matches ? 1.5 : 2);
    renderer.setDrawingBufferSize(w, h, dpr);
    effect.resize(w, h, dpr);
    invalidate();
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    effect?.reset();
  }
  const size = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return pause();
    if (!renderer) {
      const gl = canAccelerate() && canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
      if (!gl) return dispose();
      renderer = new WebGLRenderer({ canvas, context: gl, alpha: true });
      effect = create(renderer, invalidate, options);
      size.observe(canvas);
    }
    resize();
  });
  visibility.observe(canvas);
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    pause();
    delete canvas.dataset.ready;
  }, options);
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    // Three restores the context in its own listener on the same event.
    queueMicrotask(resize);
  }, options);
  window.addEventListener("resize", resize, options);
  document.addEventListener("visibilitychange", () => document.hidden ? pause() : invalidate(), options);
  reduced.addEventListener("change", () => {
    effect?.reset();
    invalidate();
  }, options);
  function dispose() {
    visible = false;
    pause();
    events.abort();
    size.disconnect();
    visibility.disconnect();
    effect?.dispose();
    renderer?.dispose();
    if (!canvas.isConnected) renderer?.forceContextLoss();
    delete canvas.dataset.ready;
  }
  return dispose;
}

export function mountDepthField(panel) {
  const canvas = panel.querySelector(".depth-field");
  return surface(canvas, (renderer, invalidate, options) => {
    const camera = new PerspectiveCamera(50, 1, 0.1, 32);
    const scene = new Scene();
    const target = new Vector3();
    const geometry = new BufferGeometry();
    const positions = [], diameters = [];
    // Project rows of registration points toward the ridgeline.
    for (let row = 0; row < (compact.matches ? 20 : 28); row++) {
      for (let col = -32; col <= 32; col++) {
        positions.push(col * 0.64, -1.65, -3.3 - row * 0.64);
        diameters.push(0);
      }
    }
    // Fixed positions keep the same flecks in view after a resize.
    const random = MathUtils.seededRandom;
    random(37);
    for (let i = 0; i < (compact.matches ? 160 : 240); i++) {
      const depth = 3 + random() * 10;
      positions.push((random() - .5) * depth * 2.8, (random() - .5) * depth, -depth);
      diameters.push(i % 7 ? 1.2 + random() * 3 : 10 + random() * 24);
    }
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("diameter", new Float32BufferAttribute(diameters, 1));
    const uniforms = {
      crimson: { value: new Color(0xff1e38) },
      cobalt: { value: new Color(0x0066ff) },
      dpr: { value: 1 },
      time: { value: 0 },
    };
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms,
      vertexShader: `
        attribute float diameter;
        uniform float dpr, time;
        varying float side, opacity, bokeh;
        void main() {
          vec3 p = position;
          bool grid = diameter == 0.;
          if (!grid) p.y += .09 * sin(time + p.x * 8.);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
          vec2 screen = gl_Position.xy / gl_Position.w;
          side = screen.x;
          bokeh = step(9., diameter);
          float size = grid ? 2.3 : diameter;
          gl_PointSize = dpr * max(1., size * 4.5 / gl_Position.w);
          float edge = smoothstep(.05, .95, abs(side));
          opacity = grid ? .62 * smoothstep(.15, .8, -screen.y) :
            mix(.55, .18, bokeh) * (.28 + edge);
        }`,
      fragmentShader: `
        uniform vec3 crimson, cobalt;
        varying float side, opacity, bokeh;
        void main() {
          vec2 p = gl_PointCoord * 2. - 1.;
          float r = length(p);
          float mask = 1. - smoothstep(.48, 1., r);
          float rim = smoothstep(.45, .82, r) * (1. - smoothstep(.82, 1., r));
          float facing = .5 + .5 * p.x * sign(side);
          vec3 light = side < 0. ? crimson : cobalt;
          vec3 color = mix(light, vec3(1.), .16 * (1. - bokeh));
          gl_FragColor = vec4(color, opacity * mix(mask, .36 * mask + rim * facing, bokeh));
          #include <colorspace_fragment>
        }`,
    });
    scene.add(new Points(geometry, material));
    panel.addEventListener("pointermove", event => {
      if (reduced.matches || event.pointerType === "touch") return;
      const rect = panel.getBoundingClientRect();
      target.x = (event.clientX - rect.left) / rect.width * .52 - .26;
      target.y = .14 - (event.clientY - rect.top) / rect.height * .28;
      invalidate();
    }, options);
    panel.addEventListener("pointerleave", () => {
      target.set(0, 0, 0);
      invalidate();
    }, options);
    let last = 0;
    return {
      resize(w, h, dpr) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        uniforms.dpr.value = dpr;
      },
      draw(now) {
        const moving = camera.position.distanceToSquared(target) > 1e-7;
        const drift = !reduced.matches;
        if (drift && !moving && now - last < 33) return true;
        camera.position.lerp(target, 0.06);
        if (drift) uniforms.time.value = now * .00024;
        renderer.render(scene, camera);
        last = now;
        return moving || drift;
      },
      reset() {
        target.set(0, 0, 0);
        camera.position.copy(target);
        last = 0;
      },
      dispose() {
        geometry.dispose();
        material.dispose();
      },
    };
  });
}

const portraitFragment = `
  uniform sampler2D portrait;
  uniform vec2 size, center, velocity;
  uniform float focus, radius;
  varying vec2 vUv;

  // Keep distances in CSS pixels so the aperture stays circular at every DPR.
  void main() {
    vec2 delta = vUv * size - center;
    float r = length(delta) / radius;
    float aperture = focus * (1. - smoothstep(.25, 1., r));
    float barrel = .71 + .08 * r * r;
    vec2 sampleUv = vUv + delta * (barrel - 1.) * aperture / size;
    vec2 prism = velocity * (.32 + .68 * aperture) / size;
    vec4 base = texture2D(portrait, sampleUv);
    vec4 red = texture2D(portrait, sampleUv + prism);
    vec4 blue = texture2D(portrait, sampleUv - prism);
    gl_FragColor = vec4(red.r, base.g, blue.b, base.a);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= gl_FragColor.a;
  }
`;

export function mountPortraitLens(card) {
  const photo = card.querySelector(".pass-photo");
  const canvas = photo.querySelector("canvas");
  const image = photo.querySelector("img");
  const readout = photo.querySelector(".lens-position");
  return surface(canvas, (renderer, invalidate, options) => {
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
    camera.position.z = 1;
    const scene = new Scene();
    const size = new Vector2(), center = new Vector2(), velocity = new Vector2();
    const geometry = new PlaneGeometry(2, 2);
    const uniforms = {
      portrait: { value: null },
      size: { value: size },
      center: { value: center },
      velocity: { value: velocity },
      radius: { value: 1 },
      focus: { value: 0 },
    };
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0., 1.);
        }`,
      fragmentShader: portraitFragment,
    });
    scene.add(new Mesh(geometry, material));

    // srcset adjusts naturalWidth for display density. WebGL needs the
    // encoded pixel dimensions, so reuse the cached URL without a sizes hint.
    const pixels = new Image();
    function load() {
      const src = image.currentSrc || image.src;
      if (!image.naturalWidth || new URL(src).origin !== location.origin || location.protocol === "file:") return;
      if (pixels.src !== src) pixels.src = src;
    }
    pixels.addEventListener("load", () => {
      const texture = new Texture(pixels);
      texture.colorSpace = SRGBColorSpace;
      texture.needsUpdate = true;
      uniforms.portrait.value?.dispose();
      uniforms.portrait.value = texture;
      invalidate();
    }, options);
    image.addEventListener("load", load, options);
    if (image.complete) load();

    let active = false, previous = 0, last = 0;
    function point(x, y, time) {
      if (!size.x || !size.y || card.dataset.dragging || card.getAttribute("aria-pressed") === "true") return;
      const dt = Math.max(8, time - previous);
      if (active && previous && !reduced.matches) {
        velocity.set(x - center.x, size.y - y - center.y).multiplyScalar(2.6 / dt).clampLength(0, 3.4);
      }
      if (!active || time - previous > 100) last = 0;
      previous = time;
      center.set(x, size.y - y);
      active = true;
      const nx = clamp(x / size.x, 0, 1), ny = clamp(y / size.y, 0, 1);
      card.style.setProperty("--mx", nx * 100 + "%");
      card.style.setProperty("--my", ny * 100 + "%");
      if (!reduced.matches) {
        card.style.setProperty("--tilt-x", (0.5 - ny) * 20 + "deg");
        card.style.setProperty("--tilt-y", (nx - 0.5) * 20 + "deg");
      }
      readout.textContent = `X ${Math.round(x)}  Y ${Math.round(y)}`;
      photo.dataset.focus = "";
      invalidate();
    }
    function release() {
      active = false;
      previous = 0;
      delete photo.dataset.focus;
      for (const key of ["--mx", "--my", "--tilt-x", "--tilt-y"]) card.style.removeProperty(key);
      invalidate();
    }
    function reset() {
      release();
      uniforms.focus.value = last = 0;
      velocity.set(0, 0);
    }
    // offsetX/Y are local to the transformed photo, unlike its axis-aligned bounds.
    function move(event) {
      if (event.buttons && event.pointerType === "mouse") return;
      point(event.offsetX, event.offsetY, event.timeStamp);
    }
    photo.addEventListener("pointerenter", move, options);
    photo.addEventListener("pointermove", move, options);
    photo.addEventListener("pointerleave", event => {
      if (event.pointerType !== "touch") release();
    }, options);
    card.addEventListener("pointerdown", event => {
      if (event.pointerType === "mouse") release();
    }, options);
    card.addEventListener("lostpointercapture", release, options);
    card.addEventListener("focus", () => {
      if (card.matches(":focus-visible")) point(size.x / 2, size.y * .38, 0);
    }, options);
    card.addEventListener("blur", release, options);
    card.addEventListener("click", release, options);
    return {
      resize(w, h) {
        if (size.x !== w || size.y !== h) reset();
        size.set(w, h);
        uniforms.radius.value = Math.min(w, h) * .285;
      },
      draw(now) {
        if (!uniforms.portrait.value) return false;
        const dt = clamp(now - (last || now - 16), 1, 100);
        last = now;
        const goal = active ? 1 : 0;
        const focus = uniforms.focus;
        focus.value = reduced.matches ? goal : MathUtils.damp(focus.value, goal, 18, dt / 1000);
        if (Math.abs(focus.value - goal) < .001) focus.value = goal;
        velocity.multiplyScalar(Math.exp(-dt / 95));
        if (velocity.lengthSq() < .0001) velocity.set(0, 0);
        renderer.render(scene, camera);
        if (!canvas.hasAttribute("data-ready")) canvas.dataset.ready = "";
        return focus.value !== goal || velocity.lengthSq() > 0;
      },
      reset,
      dispose() {
        uniforms.portrait.value?.dispose();
        geometry.dispose();
        material.dispose();
      },
    };
  });
}
