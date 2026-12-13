import { BufferGeometry } from "three/src/core/BufferGeometry.js";
import { Color } from "three/src/math/Color.js";
import { DoubleSide } from "three/src/constants.js";
import { Float32BufferAttribute } from "three/src/core/BufferAttribute.js";
import { Mesh } from "three/src/objects/Mesh.js";
import { PerspectiveCamera } from "three/src/cameras/PerspectiveCamera.js";
import { Scene } from "three/src/scenes/Scene.js";
import { ShaderMaterial } from "three/src/materials/ShaderMaterial.js";
import { WebGLRenderer } from "three/src/renderers/WebGLRenderer.js";
import { canAccelerate } from "./graphics";

// A continuous faceted shell. World-space distance along it anchors every rib,
// lane marking and reflection, including when the driver scrolls backwards.
const profile = [[-5, 0], [-5, 2.7], [-3.1, 4.6], [3.1, 4.6], [5, 2.7], [5, 0], [-5, 0]];
const fragmentShader = `
varying vec3 point;
float stripe(float x, float w) {
  float aa = max(fwidth(x), .001);
  return 1.0 - smoothstep(w-aa*.55, w+aa*.55, abs(x));
}
float grain(vec2 p) {
  vec3 v = fract(p.xyx * .1031);
  v += dot(v, v.yzx + 33.33);
  return fract((v.x+v.y)*v.z);
}
void main() {
  float x = abs(point.x);
  float z = -point.z;
  float y = point.y;
  float depth = cameraPosition.z + z;
  float rib = mod(z + 3., 10.) - 5.;
  float gap = abs(rib);
  vec3 lamp = mix(vec3(1., .012, .044), vec3(.006, .22, 1.), smoothstep(-.24,.24,point.x));
  vec3 color = vec3(.014,.022,.049);
  float haze = 1. - exp(-depth*.018);
  if (y > .0001) {
    // Narrow white-hot cores with a broad tinted spill onto dark wall panels.
    float segment = smoothstep(.12, .44, x);
    float seams = stripe(mod(z, 2.5)-1.25, .016) + stripe(mod(y, .44)-.22, .01);
    color += vec3(.041,.05,.08)*(1.-seams);
    color += lamp*(.06 + .22*exp(-gap*1.7) + .27*exp(-y*1.4));
    color += lamp*segment*(1.3*exp(-gap*4.) + stripe(rib,.139));
    color += vec3(.88)*segment*stripe(rib,.046);
    float guide = min(abs(y-.36),abs(y-.51));
    color += lamp*(.85*exp(-guide*10.) + stripe(guide,.024));
    color += vec3(.86)*stripe(y-.51,.014);
    color += lamp*.7*stripe(y-2.52,.022);
    if (y > 4.59) {
      color += vec3(.55,.67,.85)*stripe(x-.25,.028);
      color += lamp*.65*stripe(x-2.96,.016);
    }
  } else {
    float n = grain(floor(point.xz*vec2(64.,210.)));
    float streak = grain(floor(point.xz*vec2(120.,5.)));
    float pool = exp(-abs(x-3.8)*.91);
    color += vec3(.029,.037,.049)*(.55+n);
    color += lamp*(.08 + pool*(.29 + .70*exp(-gap*.81)))*(.43+.21*n+.19*streak);
    color += lamp*(.27*exp(-abs(x-4.63)*4.) + stripe(x-4.63,.045)*1.5);
    color += vec3(.68,.79,.96)*(stripe(x-4.36,.032) + stripe(x-1.57,.049)*step(0.,sin(z*1.047)));
    color += lamp*stripe(x-1.57,.087)*.15;
  }
  color = mix(color, vec3(.16,.23,.41) + lamp*.24, haze);
  color += vec3(.45,.61,.82)*pow(haze,5.);
  gl_FragColor = vec4(color,1.);
}`;

function tunnel(canvas, gl) {
  const renderer = new WebGLRenderer({ canvas, context: gl });
  const scene = new Scene();
  scene.background = new Color(0xc5e1ff);
  const camera = new PerspectiveCamera(60, 1, .05, 160);
  const vertices = [];
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1], b = profile[i];
    vertices.push(...a, 2, ...b, 2, ...a, -425, ...a, -425, ...b, 2, ...b, -425);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  const material = new ShaderMaterial({
    side: DoubleSide,
    vertexShader: `
      varying vec3 point;
      void main() {
        point = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader,
  });
  scene.add(new Mesh(geometry, material));
  return {
    resize(width, height) {
      const ratio = Math.min(devicePixelRatio, 1.5);
      if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio))
        renderer.setDrawingBufferSize(width, height, ratio);
      camera.aspect = width / height;
    },
    draw(metres, steer, speed) {
      camera.fov = 60 + speed * 8;
      camera.position.set(steer * 1.28, 1.26, -metres);
      camera.rotation.set(0, -.045 * steer, -.025 * steer);
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[9] = -.40;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

// Project the same arches when WebGL2 is unavailable.
function fallback(canvas) {
  const pen = canvas.getContext("2d");
  let w, h, dpr;
  return {
    resize(width, height) {
      const ratio = Math.min(devicePixelRatio, 1.5);
      if (w === width && h === height && dpr === ratio) return;
      dpr = ratio;
      w = width;
      h = height;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    draw(metres, steer, speed) {
      const f = h / (2 * Math.tan((60 + speed * 8) * Math.PI / 360));
      pen.save();
      pen.fillStyle = "#060917";
      pen.fillRect(0, 0, w, h);
      pen.translate(w / 2 - steer * f * .045, h * .3);
      pen.rotate(steer * .025);
      const mist = pen.createRadialGradient(0, 0, 0, 0, 0, h * .36);
      mist.addColorStop(0, "#87b0eb");
      mist.addColorStop(.24, "#1a2957");
      mist.addColorStop(1, "#04050a00");
      pen.fillStyle = mist;
      pen.fillRect(-w, -h, w * 2, h * 2);
      for (const side of [-1, 1]) {
        const neon = side < 0 ? "#ff153a" : "#006aff";
        const px = x => x * side - steer * 1.28;
        const light = width => {
          for (const [weight, color] of [[11, neon+"15"], [4, neon+"44"], [1.7, neon], [.55, "#ffeaff"]]) {
            pen.strokeStyle = color;
            pen.lineWidth = weight * width;
            pen.stroke();
          }
        };
        for (let z = 152 - metres % 10; z > .2; z -= 10) {
          const k = f / z;
          pen.globalAlpha = Math.min(1, 35 / z);
          pen.beginPath();
          pen.moveTo(px(.15)*k, -3.34*k);
          pen.lineTo(px(3.1)*k, -3.34*k);
          pen.lineTo(px(5)*k, -1.44*k);
          pen.lineTo(px(5)*k, 1.26*k);
          light(k*.14);
          pen.beginPath();
          pen.moveTo(px(5)*k, 1.26*k);
          pen.lineTo(px(1)*k, 3.8*k);
          pen.lineWidth = k*.72;
          pen.strokeStyle = neon+"18";
          pen.stroke();
        }
        pen.globalAlpha = 1;
        for (const y of [.75, 1.26]) {
          pen.beginPath();
          pen.moveTo(0,0);
          pen.lineTo(px(5)*f, y*f);
          light(1.7);
        }
        pen.fillStyle = "#e0edff";
        for (let z = 100 - metres % 6; z > .2; z -= 6) {
          pen.beginPath();
          for (const [x,d] of [[1.52,z],[1.62,z],[1.62,z+3],[1.52,z+3]])
            pen.lineTo(px(x)*f/d,1.26*f/d);
          pen.fill();
        }
      }
      pen.restore();
    },
    dispose() {},
  };
}

export function createHighway(canvas) {
  if (!canAccelerate()) return fallback(canvas);
  const gl = canvas.getContext("webgl2", { alpha: false, powerPreference: "low-power" });
  return gl ? tunnel(canvas, gl) : fallback(canvas);
}
