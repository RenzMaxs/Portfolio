import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  InstancedMesh,
  MathUtils,
  Mesh,
  Object3D,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Vector4,
} from "three";

export function stageUniforms() {
  return {
    time: { value: 0 },
    travel: { value: 0 },
    speed: { value: 0 },
    dpr: { value: 1 },
    aspect: { value: 1 },
    red: { value: new Color(0xff1e38) },
    blue: { value: new Color(0x0066ff) },
    ice: { value: new Color(0x00d4ff) },
    black: { value: new Color(0x040508) },
    pulses: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, -20, 0)) },
  };
}

const palette = `
  uniform vec3 red, blue, ice, black;
  uniform float time, travel, speed, dpr, aspect;
  float sq(float x) { return x*x; }
  float noiseAt(vec2 p) {
    vec3 a = fract(p.xyx * .1031);
    a += dot(a, a.yzx + 33.33);
    return fract((a.x + a.y) * a.z);
  }`;

// Reconstruct the sightline once per corner. The workbench and the reflected
// pools are intersections with the same world-space floor at y=0.
export function chamberBackdrop(uniforms) {
  const mesh = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms,
      vertexShader: `
      varying vec2 screen;
      varying vec3 ray;
      void main() {
        screen = position.xy;
        ray = vec3(screen / vec2(projectionMatrix[0][0], projectionMatrix[1][1]), -1.) * mat3(viewMatrix);
        gl_Position = vec4(screen, .999, 1.);
      }`,
      fragmentShader: `
      ${palette}
      varying vec2 screen;
      varying vec3 ray;
      uniform vec4 pulses[4];

      void main() {
        float x = abs(screen.x);
        float side = smoothstep(.015,.4,x);
        vec3 tint = screen.x < 0. ? red : blue;
        float forge = smoothstep(.28,.96,travel) * (1.-smoothstep(1.05,1.58,travel));
        float grid = smoothstep(1.38,1.94,travel)*(1.-smoothstep(3.,3.76,travel));
        float finale = smoothstep(3.,3.92,travel);
        float mist = exp(-sq((screen.y-.12*screen.x)*1.8));
        float fringe = exp(-sq((x-.98)*2.6)-sq(screen.y*.95));
        vec3 color = black + vec3(.002,.003,.006) * mist;
        color += tint * (fringe*(.042 + .035*forge) + mist*.012*forge)*side*(1.-.85*finale);
        color += vec3(.019,.029,.047)*mist*forge*(1.-.72*x);
        float mask = 0.;
        float dist = cameraPosition.y / max(.001,-ray.y);
        vec2 point = cameraPosition.xz + ray.xz * dist;
        float floorFade = 1. - smoothstep(9.,30.,dist);
        if (grid > .0) {
          vec2 pos = point * 1.38;
          vec2 width = max(fwidth(pos),vec2(.0001));
          vec2 edge = abs(fract(pos+.5)-.5)/width;
          float lines = 1.-smoothstep(.15,1.05,min(edge.x,edge.y));
          float dotLight = 1.-smoothstep(.6,2.,length(edge));
          vec3 ink = vec3(.014,.021,.035) + tint*side*.023;
          float energy = 0.;
          vec3 waveColor = vec3(0.);
          for (int i = 0; i < 4; ++i) {
            vec4 pulse = pulses[i];
            float age = time - pulse.z;
            if (age >= 0. && age < 1.45) {
              float radius = distance(point, pulse.xy);
              float delta = abs(radius-age*7.);
              float aa = min(.12,length(width)*.52);
              float wave = (1.-smoothstep(.5,1.45,age)) *
                (.82*(1.-smoothstep(.018,.055+aa,delta)) + (.08+.78*lines)*exp(-delta*5.));
              if (wave > energy) {
                waveColor = pulse.w > .5 ? blue : red;
                energy = wave;
              }
            }
          }
          float amount = grid*floorFade;
          color += ink * amount * (.56*lines + 1.9*dotLight);
          color = mix(color, black + waveColor*energy, amount*smoothstep(0.,.14,energy));
          mask = min(1.,energy*amount);
        }
        if (finale > 0.) {
          // Gaussian cross-section through a tapered shaft. Continue the
          // axis below the horizon as a broken reflection on brushed stone.
          float z = (-34.-cameraPosition.z)/ray.z;
          vec2 wall = cameraPosition.xy + ray.xy*z;
          float h = max(wall.y,0.);
          float axis = (.86 + .87*h)*aspect;
          float radius = (.93-.115*min(h,5.))*aspect + .04;
          float beam = (abs(wall.x)-axis)/radius;
          float scatter = exp(-sq(beam)*1.5)*.105 + exp(-sq(beam)*.28)*.033;
          scatter *= .91+.07*sin(beam*17.+time*.3)+.02*sin(beam*41.);
          float pool = exp(-sq((abs(point.x)/aspect-.86)*1.25)-sq((point.y+34.)*.56));
          float streak = noiseAt(floor(point*vec2(53.,230.)));
          float mirror = exp(-sq((abs(point.x)/aspect-.86-.47*(point.y+34.))*1.6));
          float floorLight = (.26*pool + .084*mirror)*(.46+streak*.61);
          float light = mix(floorLight,scatter,smoothstep(-.08,.22,wall.y));
          color += tint*light*finale*smoothstep(.01,.28,x);
        }
        gl_FragColor = vec4(color,1.-mask);
        #include <colorspace_fragment>
      }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

export function dust(uniforms) {
  const random = MathUtils.seededRandom;
  random(772);
  const geometry = new BufferGeometry();
  const positions = [],
    sizes = [];
  for (let i = 0; i < 2600; ++i) {
    positions.push(22 * (random() - 0.5), random() * 10 - 3, 7 - random() * 47);
    sizes.push(0.5 + random() ** 3 * 2.8);
  }
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("diameter", new Float32BufferAttribute(sizes, 1));
  return new Points(
    geometry,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: `
      ${palette}
      attribute float diameter;
      varying vec4 shade;
      void main() {
        vec3 p = position;
        p.y += .32*sin(time*.36+p.z*4.);
        p.x += .22*cos(time*.29+p.y*6.);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
        float depth = gl_Position.w;
        gl_PointSize = dpr * clamp(diameter*6./max(.1,depth),1.,6.);
        vec3 tint = gl_Position.x < 0. ? red : blue;
        shade = vec4(mix(tint,vec3(.88,.94,1.),.22),
          smoothstep(.55,2.8,depth)*(1.-smoothstep(5.,18.,depth))*(.42+.2*sin(time+p.x*25.)));
      }`,
      fragmentShader: `
      varying vec4 shade;
      void main() {
        float r = length(gl_PointCoord-.5);
        gl_FragColor = vec4(shade.rgb,shade.a*(1.-smoothstep(.09,.5,r)));
        #include <colorspace_fragment>
      }`,
    }),
  );
}

// A sheared crystal with uneven facets. Separate face UVs give the shader
// physical seams to split into a saturated rim and a fine inner reflection.
export function prisms(uniforms) {
  const positions = [],
    uvs = [];
  const ring = [
    [-0.55, 0.12],
    [-0.42, 0.38],
    [0.19, 0.51],
    [0.52, 0.17],
    [0.34, -0.42],
    [-0.39, -0.27],
  ];
  const end = (i, top) => {
    const [x, z] = ring[i % ring.length];
    return top ? [x * 0.68 + 0.12, 0.5 + x * 0.18 - z * 0.09, z * 0.75] : [x, -0.5 + x * 0.26 + z * 0.12, z];
  };
  function face(a, b, c, d) {
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  }
  for (let i = 0; i < ring.length; i++) face(end(i, 0), end(i + 1, 0), end(i + 1, 1), end(i, 1));
  for (const t of [0, 1]) {
    const k = t ? 1 : -1;
    const p = (i) => end((6 + i * k) % 6, t);
    face(p(0), p(1), p(2), p(3));
    face(p(0), p(3), p(4), p(5));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `
      ${palette}
      varying vec2 st;
      varying vec3 n, eye;
      varying float side;
      void main() {
        st = uv;
        mat3 m = mat3(instanceMatrix);
        vec3 v = instanceMatrix[3].xyz;
        side = sign(v.x);
        vec3 p = m*position + v;
        p.y += .13*sin(time*.43+v.z);
        vec4 mv = modelViewMatrix*vec4(p,1.);
        eye = -mv.xyz;
        n = normalize(normalMatrix*m*(normal / vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: `
      ${palette}
      varying vec2 st;
      varying vec3 n, eye;
      varying float side;
      void main() {
        vec2 dist = min(st,1.-st)/max(fwidth(st),vec2(.00001));
        float edge = min(dist.x, dist.y)/dpr;
        vec3 light = normalize(vec3(side,.4,-.18));
        float fresnel = pow(1.-abs(dot(normalize(eye),n)),3.);
        float rim = max(0.,dot(n,light));
        vec3 bounce = reflect(-normalize(eye),n);
        float panel = exp(-abs(bounce.y+.36*bounce.x-.28)*8.);
        float hairline = exp(-abs(bounce.y+.36*bounce.x-.28)*160.);
        float fade = (1.-smoothstep(.12,.67,travel))*smoothstep(.5,3.,eye.z);
        float dispersion = 1.2+speed*1.8+fresnel;
        float split = exp(-sq((edge-dispersion)*1.3));
        float core = 1.-smoothstep(.18,1.1,edge);
        float shine = .5+.5*cos(9.*st.y + n.y*8. + time*.38);
        vec3 tint = side < 0. ? red : blue;
        vec3 facet = vec3(.003,.004,.007)*(.13+abs(n.y)+.35*shine);
        facet += (tint*.28+vec3(.018,.021,.028))*(panel*.5+hairline*.46);
        facet += tint*(.002 + rim*rim*.065 + fresnel*.13 + .18*exp(-edge*.32)*rim);
        float glint = core*(.045+.72*shine*shine+.19*rim+.12*fresnel);
        facet += tint*glint + (side < 0. ? red : ice)*split*(.014+.13*rim);
        gl_FragColor = vec4(black+fade*facet,1.-fade*glint);
        #include <colorspace_fragment>
      }`,
  });
  // Coordinates relative to the initial frustum, alternating sides by depth.
  const layout = [
    [-1.07, 0.24, 5.1, 1.18, 4.1, -0.36],
    [0.98, -0.18, 4.9, 1.12, 4.55, -0.42],
    [-0.69, -1.07, 7.1, 0.93, 2.55, -0.78],
    [0.39, 0.98, 6.9, 1.05, 3.25, -0.72],
    [-0.38, 1.14, 8.2, 1.4, 3.14, -0.84],
    [0.67, -1.04, 8, 0.95, 2.5, -0.85],
    [-0.13, -1.15, 8.7, 0.68, 3.53, -1.07],
    [0.87, 0.72, 9, 0.94, 3.22, -0.51],
    [-0.81, 0.86, 9.4, 0.51, 2.36, -0.42],
    [0.042, -0.49, 8.8, 0.28, 1.15, -0.63],
    [-0.42, -0.96, 5, 0.17, 0.98, -0.62],
    [0.23, 0.67, 7, 0.23, 0.8, -0.55],
    [-0.11, 0.68, 6, 0.16, 0.58, -0.6],
    [0.91, -0.89, 5, 0.36, 1.68, -0.47],
  ];
  const mesh = new InstancedMesh(geometry, material, layout.length);
  const dummy = new Object3D();
  function resize(aspect, small) {
    mesh.count = small ? 6 : layout.length;
    layout.slice(0, mesh.count).forEach(([x, y, d, w, h, r], i) => {
      const scale = Math.min(1, aspect * 0.95);
      const inset = aspect < 0.8 && i < 2 ? 1.12 : 1;
      dummy.position.set(x * d * 0.445 * aspect * inset, y * d * 0.445, 8 - d);
      dummy.rotation.set(0.24 * Math.sin(i), i * 0.87 - 0.5, r * scale);
      dummy.scale.set(w * scale, h * Math.sqrt(scale), w * scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }
  return { mesh, resize };
}
