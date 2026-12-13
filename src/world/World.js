import {
  CatmullRomCurve3,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  PerspectiveCamera,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { canAccelerate } from "../graphics";
import { compact } from "../HeroOptics";
import { stageUniforms, chamberBackdrop, dust, prisms } from "./Chambers";
import { yamato } from "./Yamato";
import { createOptics } from "./Optics";

const { clamp, smoothstep, lerp } = MathUtils;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const path = new CatmullRomCurve3([
  new Vector3(0, 0.05, 8),
  new Vector3(0.48, 0.76, 0),
  new Vector3(-0.85, 3.45, -9),
  new Vector3(0.65, 2.18, -17),
  new Vector3(0, 1.26, -26),
]);

function disposeScene(scene) {
  const assets = new Set();
  scene.traverse((obj) => {
    if (obj.isInstancedMesh) assets.add(obj);
    if (obj.geometry) assets.add(obj.geometry);
    if (obj.material) assets.add(obj.material);
  });
  assets.forEach((asset) => asset.dispose());
  scene.clear();
}

function displayPose(model, pose, offset, camera, pointer) {
  const { root, sword, saya, uniforms, flare } = model;
  const { pull, drop, settle, tilt, flash } = pose;
  // While the two silhouettes separate, widen the frame. Recover the
  // close-up only once the lower silhouette has cleared the upper one.
  const split = pull * (1 - settle);
  const span = 11.2 + 7.88 * split;
  const base = -2.6 - 3.94 * split;
  sword.position.set(base, drop * 0.59, 0);
  sword.rotation.x = -0.28 + tilt + pointer.y * 0.09;
  saya.position.set(
    base + 7.88 * pull - 8.72 * settle,
    arcOffset(pull) - 1.85 * drop + 0.59 * settle,
    -0.036 - 0.24 * drop,
  );
  saya.rotation.z = 0.142 * split - 0.068 * drop;
  uniforms.sweep.value = pose.sweep + pointer.x * 0.36 * settle;
  uniforms.flash.value = flash;
  flare.visible = flash > 0.002;

  const aspect = camera.aspect;
  const portrait = reduced.matches ? 0 : 1 - smoothstep(aspect, 0.48, 1.27);
  const roll = reduced.matches ? 0.06 : lerp(0.19, 1.13, portrait) + 0.077 * tilt + pointer.x * 0.025;
  const yaw = 0.3 - 0.5 * tilt + pointer.x * 0.09;
  const height = 2 * 10 * Math.tan((camera.fov * Math.PI) / 360);
  const size =
    height *
    Math.min(
      (aspect * 0.835) / (span * Math.cos(roll) + 1.7 * Math.sin(roll)),
      0.78 / (span * Math.sin(roll) + 2.1 * Math.cos(roll)),
    );
  root.scale.setScalar(size);
  root.rotation.set(0, yaw, roll, "ZYX");
  // Compensate the projected center as the near end comes forward.
  const center = (0.019 + yaw * aspect * 0.068) * (1 - portrait);
  root.position.set(center * height * aspect, height * (0.5 - offset) - 0.14 * size, -10);
}

function arcOffset(pull) {
  return 0.56 * pull * pull;
}

export function mountWorld(canvas, gsap, ScrollTrigger) {
  // Software WebGL competes with the main thread on every scroll. Use the
  // illustrated stage and the existing 2D tunnel on those devices.
  if (!canAccelerate()) return;
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: compact.matches,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const renderer = new WebGLRenderer({ canvas, context: gl });
  const html = document.documentElement;
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  const band = document.getElementById("yamato");
  const skills = document.getElementById("skills");
  const work = document.getElementById("projects");
  const scene = new Scene();
  const camera = new PerspectiveCamera(48, 1, 0.08, 52);
  const u = stageUniforms();
  const crystals = prisms(u);
  const flecks = dust(u);
  const model = yamato();
  scene.add(camera, chamberBackdrop(u), crystals.mesh, flecks, new HemisphereLight(0xffffff, 0x617da0, 1.65));
  camera.add(model.root);
  for (const [x, y, z, color, intensity] of [
    [-4, 1, -2, 0xff1e38, 3.2],
    [4, 1, -2, 0x0066ff, 4.2],
    [1, 4, 4, 0xe3f1ff, 3.7],
  ]) {
    const light = new DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }

  const pointer = new Vector2(),
    target = new Vector2();
  const sight = new Vector3();
  let optics,
    lost = false,
    running = false,
    pulse = 0,
    slowFrames = 0,
    economy = false;
  let width,
    height,
    start,
    length,
    stops,
    scrollSpeed = 0;
  function measure() {
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    height = canvas.clientHeight;
    width = canvas.clientWidth;
    start = top(band);
    length = band.offsetHeight;
    stops = [
      0,
      start + length * 0.5 - height * 0.54,
      top(skills) + Math.min(skills.offsetHeight * 0.5, height * 0.5) - height * 0.52,
      top(work) - height * 0.2,
      ScrollTrigger.maxScroll(window),
    ];
    for (let i = 1; i < stops.length; i++) stops[i] = Math.max(stops[i], stops[i - 1] + 1);
  }

  function resize() {
    measure();
    if (lost || !width || !height) return;
    const small = compact.matches || economy;
    const limit = small ? 1.5 : 2;
    const pixelBudget = economy ? 850000 : small ? 1350000 : 2850000;
    const dpr = Math.min(devicePixelRatio || 1, limit, Math.sqrt(pixelBudget / (width * height)));
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr))
      renderer.setDrawingBufferSize(width, height, dpr);
    camera.aspect = u.aspect.value = width / height;
    camera.updateProjectionMatrix();
    u.dpr.value = dpr;
    crystals.resize(camera.aspect, small);
    flecks.geometry.setDrawRange(0, small ? 900 : 2600);
    if (small) {
      optics?.dispose();
      optics = null;
    } else {
      optics ??= createOptics();
      optics.resize(canvas.width, canvas.height);
    }
    wake();
  }

  function idle() {
    if (!running) return;
    gsap.ticker.remove(frame);
    running = false;
  }
  function blocked() {
    return lost || document.hidden || html.hasAttribute("data-driving") || html.hasAttribute("data-modal") || events.signal.aborted;
  }
  function wake() {
    if (blocked()) return idle();
    if (!running) {
      running = true;
      gsap.ticker.add(frame);
    }
  }

  const travel = { fraction: 0 };
  const pose = { pull: 0, drop: 0, settle: 0, flash: 0, tilt: 0, sweep: -0.1 };
  let armed = true;
  const media = gsap.matchMedia();
  measure();
  media.add(
    { motion: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" },
    (ctx) => {
      const still = ctx.conditions.still;
      pointer.set(0, 0);
      target.set(0, 0);
      scrollSpeed = 0;
      gsap.fromTo(
        travel,
        { fraction: 0 },
        {
          fraction: 1,
          ease: "none",
          onUpdate: wake,
          scrollTrigger: {
            start: 0,
            end: "max",
            scrub: still ? true : 0.16,
            onRefresh() {
              measure();
              wake();
            },
            onUpdate(self) {
              scrollSpeed = Math.min(1, Math.abs(self.getVelocity()) / 2400);
            },
          },
        },
      );
      if (still) {
        gsap.set(pose, { pull: 1, drop: 1, settle: 1, tilt: 0.1, sweep: 0.69, flash: 0 });
      } else {
        gsap
          .timeline({
            defaults: { ease: "power2.inOut" },
            onUpdate: wake,
            scrollTrigger: {
              trigger: band,
              start: "top 40%",
              end: "bottom 96%",
              scrub: 0.18,
              onUpdate(self) {
                if (self.progress < 0.25) armed = true;
              },
            },
          })
          .addLabel("draw", 0)
          .to(pose, { pull: 1, duration: 0.63 }, "draw")
          .to(pose, { tilt: 0.96, duration: 0.69 }, "draw")
          .to(pose, { sweep: 1, ease: "power1.in", duration: 0.64 }, "draw")
          .to(pose, { flash: 1, duration: 0.055 }, 0.585)
          .addLabel("glint", 0.64)
          .call(
            () => {
              if (armed && !blocked() && scrollY > start - height && scrollY < start + length)
                document.dispatchEvent(new Event("portfolio:shing"));
              armed = false;
            },
            [],
            "glint",
          )
          .to(pose, { flash: 0, duration: 0.19 }, "glint")
          .to(pose, { drop: 1, duration: 0.17 }, 0.62)
          .to(pose, { tilt: 0.08, duration: 0.43 }, "glint")
          .to(pose, { settle: 1, duration: 0.44, ease: "power3.out" }, 0.785)
          .to(pose, { sweep: 0.62, duration: 0.44, ease: "power2.out" }, 0.785);
      }
      wake();
    },
  );

  function frame(_, ms) {
    if (blocked() || !canvas.isConnected || !height || !width) return idle();
    const dt = Math.min(ms, 50) / 1000;
    const still = reduced.matches;
    const y = travel.fraction * stops[4];
    let section = 0;
    while (section < 3 && y > stops[section + 1]) ++section;
    const segment = (y - stops[section]) / (stops[section + 1] - stops[section]);
    const t = section + lerp(segment, smoothstep(segment, 0, 1), 0.58);
    u.travel.value = t;
    if (!still) u.time.value += dt;
    u.speed.value = still ? 0 : MathUtils.damp(u.speed.value, scrollSpeed, 9, dt);
    scrollSpeed *= Math.exp(-dt * 6);
    pointer.lerp(target, 1 - Math.exp(-dt * 5));
    path.getPoint(t * 0.25, camera.position);
    camera.position.x += pointer.x * 0.154;
    camera.position.y += pointer.y * 0.09;
    const pitch = smoothstep(t, 1.18, 2) * 0.52 * (1 - smoothstep(t, 2, 3.78));
    camera.rotation.set(-pitch + pointer.y * 0.014, -pointer.x * 0.019, 0.016 * Math.sin(t * Math.PI));
    crystals.mesh.visible = t < 0.67;
    crystals.mesh.rotation.y = pointer.x * 0.035 + 0.016 * Math.sin(u.time.value * 0.42);
    crystals.mesh.rotation.z = 0.012 * Math.sin(u.time.value * 0.33) + 0.023 * u.speed.value;
    // Hold the display clear of the sticky header and dock during the draw.
    const margin = camera.aspect < 1 ? 0.407 : 0.32;
    const top = (start - y) / height;
    const offset = still
      ? top + (0.5 * length) / height
      : clamp(0.53, top + margin, top + length / height - margin);
    model.root.visible = top < 1 && top + length / height > 0;
    if (model.root.visible) displayPose(model, pose, offset, camera, pointer);
    if (optics) optics.render(renderer, scene, camera);
    else renderer.render(scene, camera);
    if (!html.hasAttribute("data-world")) html.dataset.world = "";
    if (still) return idle();
    // Drop the bloom passes and cap resolution after sustained missed frames.
    // Ignore startup stalls, hidden tabs and isolated slow frames.
    if (!economy) {
      slowFrames = ms > 24 && ms < 120 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames >= 24) {
        economy = true;
        resize();
      }
    }
  }

  function ripple({ detail }) {
    if (blocked() || reduced.matches) return;
    const x = ((detail?.x ?? width * 0.5) / width) * 2 - 1;
    const y = 1 - ((detail?.y ?? height * 0.58) / height) * 2;
    sight.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
    sight.multiplyScalar(camera.position.y / Math.max(0.19, -sight.y)).add(camera.position);
    u.pulses.value[pulse].set(sight.x, sight.z, u.time.value, detail?.blue ? 1 : 0);
    pulse = (pulse + 1) % 4;
    wake();
  }
  window.addEventListener("portfolio:key-press", ripple, options);
  window.addEventListener("portfolio:drive", wake, options);
  window.addEventListener("portfolio:modal", wake, options);
  window.addEventListener(
    "pointermove",
    (e) => {
      if (blocked() || compact.matches || reduced.matches || e.pointerType === "touch") return;
      target.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2);
      wake();
    },
    options,
  );
  document.documentElement.addEventListener("pointerleave", () => target.set(0, 0), options);
  document.addEventListener("visibilitychange", wake, options);
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      lost = true;
      idle();
      delete html.dataset.world;
    },
    options,
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      lost = false;
      resize();
    },
    options,
  );
  compact.addEventListener("change", resize, options);
  window.addEventListener("resize", resize, options);
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  resize();
  // Compile the display materials against the same light set and target
  // as the first draw. No warm-up render or CPU-side shader polling.
  if (!blocked()) {
    renderer.setRenderTarget(optics?.target ?? null);
    renderer.compile(model.root, camera, scene);
    renderer.setRenderTarget(null);
  }
  return () => {
    events.abort();
    idle();
    size.disconnect();
    media.revert();
    optics?.dispose();
    disposeScene(scene);
    renderer.dispose();
    delete html.dataset.world;
  };
}
