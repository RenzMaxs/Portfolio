import { canAccelerate } from "./graphics";
import { MathUtils } from "three/src/math/MathUtils.js";
import { Mesh } from "three/src/objects/Mesh.js";
import { OrthographicCamera } from "three/src/cameras/OrthographicCamera.js";
import { PlaneGeometry } from "three/src/geometries/PlaneGeometry.js";
import { SRGBColorSpace } from "three/src/constants.js";
import { Scene } from "three/src/scenes/Scene.js";
import { ShaderMaterial } from "three/src/materials/ShaderMaterial.js";
import { Texture } from "three/src/textures/Texture.js";
import { Vector2 } from "three/src/math/Vector2.js";
import { WebGLRenderer } from "three/src/renderers/WebGLRenderer.js";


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
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      delete canvas.dataset.ready;
      renderer.setDrawingBufferSize(w, h, dpr);
    }
    effect.resize(w, h, dpr);
    invalidate();
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    effect?.reset();
    delete canvas.dataset.ready;
  }
  const size = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return pause();
    if (!renderer) {
      const gl = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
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
  }
  return dispose;
}

const portraitFragment = `
  uniform sampler2D portrait;
  uniform vec2 size, center, velocity;
  uniform float focus, radius, opening;
  varying vec2 vUv;

  void main() {
    // The resting focus is on the eyes. Hover moves the optical axis.
    vec2 axis = mix(size * vec2(.5,.62), center, focus);
    vec2 delta = vUv * size - axis;
    float r = length(delta) / radius;
    float lens = 1. - smoothstep(.25, 1., r);
    float power = (.035 + focus * .22) * (.44 + opening);
    vec2 uv = vUv - delta * power * lens / size;
    float edge = smoothstep(.55, 2.15, r);
    vec2 prism = (velocity * (.32 + .68 * lens) + delta * .014 * edge) *
                 (.16 + opening) / size;
    vec4 base = texture2D(portrait, uv);
    vec3 rgb = vec3(texture2D(portrait, uv + prism).r, base.g,
                    texture2D(portrait, uv - prism).b);
    // Six blades, two rings. Weight by alpha to avoid dark cutout halos.
    float blur = edge * opening;
    if (blur > .035) {
      vec4 sum = vec4(rgb * base.a, base.a);
      vec2 dir = vec2(1.,0.);
      for (int i = 0; i < 6; ++i) {
        vec2 offset = dir * (blur * 4.2) / size;
        vec4 a = texture2D(portrait, uv + offset);
        vec4 b = texture2D(portrait, uv + offset * .48);
        sum += vec4(a.rgb * a.a + b.rgb * b.a, a.a + b.a);
        dir = mat2(.5,.8660254,-.8660254,.5) * dir;
      }
      rgb = mix(rgb, sum.rgb / max(.001, sum.a), .78 * blur);
      base.a = mix(base.a, sum.a / 13., blur);
    }
    gl_FragColor = vec4(rgb * (1. - blur * .34), base.a);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= gl_FragColor.a;
  }
`;

export function mountPortraitLens(card) {
  if (!canAccelerate()) return;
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
    const aperture = () => 1.4 / Number(card.dataset.stop || 2.8);
    card.addEventListener("aperturechange", invalidate, options);
    const uniforms = {
      opening: { value: aperture() },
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
        const target = aperture();
        const opening = uniforms.opening;
        opening.value = reduced.matches ? target : MathUtils.damp(opening.value, target, 23, dt / 1000);
        if (Math.abs(target - opening.value) < .001) opening.value = target;
        const goal = active ? 1 : 0;
        const focus = uniforms.focus;
        focus.value = reduced.matches ? goal : MathUtils.damp(focus.value, goal, 18, dt / 1000);
        if (Math.abs(focus.value - goal) < .001) focus.value = goal;
        velocity.multiplyScalar(Math.exp(-dt / 95));
        if (velocity.lengthSq() < .0001) velocity.set(0, 0);
        renderer.render(scene, camera);
        if (!canvas.hasAttribute("data-ready")) canvas.dataset.ready = "";
        return opening.value !== target || focus.value !== goal || velocity.lengthSq() > 0;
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
