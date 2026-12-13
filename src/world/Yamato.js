import {
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Path,
  ShaderMaterial,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Display model based on the two local illustrations. Sweep a ribbon of
// independent strips so creases don't share normals with adjacent facets.
const arc = (x) => 0.009 * x * x;
const tau = Math.PI * 2;
function surface(rows, columns, sample) {
  const position = [],
    uv = [],
    indices = [];
  for (let i = 0; i <= rows; ++i) {
    for (let j = 0; j <= columns; ++j) {
      const u = i / rows,
        v = j / columns;
      const [x, y, z, t = v] = sample(u, v, j);
      position.push(x, y, z);
      uv.push(u, t);
      if (i && j) {
        const k = i * (columns + 1) + j;
        indices.push(k - columns - 2, k - 1, k, k - columns - 2, k, k - columns - 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function combine(parts) {
  const result = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return result;
}

function steelGeometry() {
  const strips = [];
  for (const side of [-1, 1]) {
    const profile = [
      [0, 0],
      [0.065, 0.014],
      [0.69, 0.076],
      [0.74, 0.076],
      [0.96, 0.047],
      [1, 0],
    ];
    for (let j = 1; j < profile.length; j++) {
      strips.push(
        surface(104, 1, (u, v) => {
          const [t, z] = profile[j - 1 + v];
          const x = u * 8;
          const point = Math.max(0, (u - 0.923) / 0.077);
          const width = (0.438 - 0.12 * u) * (1 - point ** 1.68);
          return [x, arc(x) + 0.19 - 0.052 * u - width * (1 - t), side * z * (1 - point), t];
        }),
      );
    }
  }
  return combine(strips);
}

const vertexShader = `
  varying vec3 view, n;
  varying vec2 st;
  void main() {
    vec4 mv = modelViewMatrix*vec4(position,1.);
    view = -mv.xyz;
    n = normalMatrix*normal;
    st = uv;
    gl_Position = projectionMatrix*mv;
  }`;
const steelFragment = `
  uniform float sweep, flash;
  varying vec3 view, n;
  varying vec2 st;
  float band(float d,float width) { return exp(-abs(d)/width); }
  void main() {
    vec3 N = normalize(n), V = normalize(view);
    if(dot(N,V)<0.) N = -N;
    vec3 R = reflect(-V,N);
    float u = st.x, v = st.y;
    float tip = smoothstep(.921,.925,u);
    float fiber = fract(sin(dot(floor(st*vec2(21.,143.)),vec2(12.9898,78.233)))*43758.5453);
    float hamon = .27+.052*sin(u*72.+sin(u*29.))+.027*sin(188.*u)+.02*sin(302.*u);
    float roughness = .14+.14*fiber+.1*step(hamon,v);
    float metal = .96-.12*fiber;
    float strip = u + R.x*.32 + R.y*.21 + .025*v + tip*.12;
    float shade = .12+.55*pow(.5+.5*sin(strip*17.),3.)+.23*band(strip-.5,.15);
    float hot = band(u-sweep+.018*(v-.5),roughness*.19);
    float temper = band(v-hamon,.044);
    shade *= .72+.22*fiber+.14*step(v,hamon);
    shade += .19*temper + .6*band(v-.725,.024)+.78*band(v-.025,.058);
    shade += hot*(.64+temper) + tip*(.18+flash*.48);
    vec3 silver = mix(vec3(.36,.45,.58),vec3(.8,.91,1.),min(shade,1.));
    vec3 col = silver*shade*shade*metal + vec3(.012,.023,.037);
    col += vec3(.03,.48,1.) * (.3*hot + flash*tip);
    float mask = flash*smoothstep(.91,.99,u);
    gl_FragColor = vec4(col,1.-mask);
    #include <colorspace_fragment>
  }`;

function sleeve(start, length, width, depth, curve = false) {
  return surface(curve ? 56 : 2, 28, (u, v) => {
    const x = start + u * length;
    const scale = curve ? 1 - 0.18 * u : 1;
    return [x, (curve ? arc(x) : 0) + Math.sin(tau * v) * width * scale, Math.cos(tau * v) * depth * scale];
  });
}

function ornament() {
  const outline = new Shape();
  for (let i = 0; i <= 96; i++) {
    const a = (tau * i) / 96;
    const r = 0.54 + 0.047 * Math.cos(4 * a);
    outline[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  for (let i = 0; i < 8; ++i) {
    const a = (tau * i) / 8;
    const hole = new Path();
    hole.absellipse(0.38 * Math.cos(a), 0.38 * Math.sin(a), 0.061, 0.098, 0, tau, true, a);
    outline.holes.push(hole);
  }
  return new ExtrudeGeometry(outline, {
    depth: 0.088,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 10,
  })
    .translate(0, 0, -0.044)
    .rotateY(Math.PI / 2);
}

export function yamato() {
  const root = new Group(),
    sword = new Group(),
    saya = new Group();
  root.add(sword, saya);
  function add(parent, geometry, material) {
    const mesh = new Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  }
  const uniforms = { sweep: { value: 0 }, flash: { value: 0 } };
  add(
    sword,
    steelGeometry(),
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: steelFragment,
      side: DoubleSide,
    }),
  );
  const iron = new MeshStandardMaterial({
    color: 0x56657a,
    metalness: 0.78,
    roughness: 0.29,
    side: DoubleSide,
  });
  const trim = new MeshStandardMaterial({
    color: 0xc1cedb,
    metalness: 0.62,
    roughness: 0.25,
    side: DoubleSide,
  });
  function cap(x, y, w, d) {
    return surface(1, 28, (u, v) => [x, y + w * u * Math.sin(tau * v), d * u * Math.cos(tau * v)]);
  }
  add(sword, ornament(), iron);
  function ring(x, r, w) {
    return new TorusGeometry(r, w, 8, 48).rotateY(Math.PI / 2).translate(x, 0, 0);
  }
  add(
    sword,
    combine([
      ring(0.066, 0.289, 0.018),
      ring(-0.066, 0.289, 0.018),
      ring(0.063, 0.469, 0.009),
      ring(-0.063, 0.469, 0.009),
      sleeve(0.054, 0.36, 0.251, 0.136),
      sleeve(-0.24, 0.2, 0.253, 0.188),
      sleeve(-3, 0.2, 0.24, 0.19),
      cap(-3, 0, 0.24, 0.19),
    ]),
    iron,
  );
  add(
    sword,
    combine([
      sleeve(0.095, 0.035, 0.255, 0.144),
      sleeve(0.361, 0.027, 0.255, 0.14),
      sleeve(-0.23, 0.025, 0.255, 0.194),
      sleeve(-2.85, 0.029, 0.246, 0.196),
    ]),
    trim,
  );
  add(
    sword,
    sleeve(-2.86, 2.72, 0.196, 0.151),
    new ShaderMaterial({
      side: DoubleSide,
      vertexShader,
      fragmentShader: `
      varying vec2 st;
      varying vec3 n;
      void main() {
        vec2 p = st*vec2(79.,36.);
        p.x += .5*mod(floor(p.y),2.);
        float bead = 1.-smoothstep(.2,.54,length(fract(p)-.5));
        gl_FragColor = vec4(vec3(.67,.76,.82)*(.21+.64*bead)*abs(n.z),1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  // Two interlaced helices, with a raised center on each fabric ribbon.
  const braid = [];
  for (const sign of [-1, 1]) {
    braid.push(
      surface(390, 6, (u, v) => {
        const a = sign * u * tau * 5;
        const rise = 0.027 * Math.sin(v * Math.PI) + sign * 0.008 * Math.cos(a * 2);
        const y = Math.sin(a);
        const twist = Math.cos(a) * y * 0.059 * sign;
        return [-2.81 + u * 2.6 + 0.245 * (v - 0.5) + twist, (0.21 + rise) * y, (0.164 + rise) * Math.cos(a)];
      }),
    );
  }
  add(
    sword,
    combine(braid),
    new ShaderMaterial({
      side: DoubleSide,
      vertexShader,
      fragmentShader: `
      varying vec3 n, view;
      varying vec2 st;
      void main() {
        vec3 normal = normalize(n);
        float thread = .78+.22*cos(st.y*57.+sin(st.x*520.));
        float edge = pow(1.-abs(dot(normal,normalize(view))),2.);
        float sheen = pow(abs(dot(normal,normalize(vec3(-.24,.53,1.)))),8.);
        vec3 rgb = vec3(.007,.011,.021) + vec3(.046,.064,.096)*(sheen+.58*edge);
        gl_FragColor = vec4(rgb*thread,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  add(
    saya,
    sleeve(0.398, 7.79, 0.298, 0.185, true),
    new ShaderMaterial({
      vertexShader,
      side: DoubleSide,
      fragmentShader: `
      varying vec3 n,view;
      varying vec2 st;
      void main() {
        vec3 V = normalize(view), N = normalize(n);
        vec3 R = reflect(-V,N);
        float glint = exp(-abs(R.y-.65)*12.)+.06*exp(-abs(R.y-.6)*2.);
        float rim = pow(1.-abs(dot(N,V)),3.);
        float gloss = (.5+.5*cos(st.x*13.+R.x))*.23+.06;
        vec3 col = vec3(.003,.005,.011)+vec3(.47,.64,.85)*(gloss*(glint+.24*rim));
        col += vec3(0.,.13,1.)*(.16*rim+.032*glint);
        gl_FragColor = vec4(col,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  add(
    saya,
    combine([
      sleeve(0.4, 0.09, 0.31, 0.199, true),
      sleeve(0.53, 0.024, 0.309, 0.194, true),
      sleeve(8.03, 0.17, 0.259, 0.16, true),
      cap(8.2, arc(8.2), 0.247, 0.153),
    ]),
    iron,
  );
  const cord = [];
  for (let i = 0; i < 11; i++) cord.push(ring(0.77 + i * 0.065, 0.25, 0.043).scale(1, 1.23, 0.81));
  for (const side of [-1, 1]) {
    const path = new CatmullRomCurve3([
      new Vector3(1, 0.08, 0.22),
      new Vector3(1.34, -0.18, 0.27),
      new Vector3(1.77, -0.39 + 0.09 * side, 0.15),
      new Vector3(2.4, -0.38, 0.26),
      new Vector3(2.75 + 0.21 * side, -0.56 + 0.07 * side, 0.21),
    ]);
    cord.push(new TubeGeometry(path, 32, 0.033, 6, false));
  }
  add(saya, combine(cord), new MeshStandardMaterial({ color: 0x103878, roughness: 0.62 }));
  add(saya, ring(0.84, 0.257, 0.043).scale(1, 1.23, 0.81), new MeshStandardMaterial({ color: 0xff1e38 }));

  // A tiny optical star at the end of the sweep, in the local display plane.
  const flare = add(
    sword,
    surface(1, 1, (u, v) => [(u - 0.5) * 2.5, (v - 0.5) * 0.8, 0]),
    new ShaderMaterial({
      uniforms,
      vertexShader,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      forceSinglePass: true,
      fragmentShader: `
        varying vec2 st;
        uniform float flash;
        void main() {
          vec2 p = abs(st-.5);
          float a = exp(-p.y*110.-p.x*8.)+exp(-p.x*155.-p.y*10.)+exp(-length(p)*18.);
          gl_FragColor=vec4(mix(vec3(0.,.4,1.),vec3(1.),min(a,1.)),min(a*flash,1.));
          #include <colorspace_fragment>
        }`,
    }),
  );
  flare.position.set(7.95, 0.687, 0.075);
  return { root, sword, saya, flare, uniforms };
}
