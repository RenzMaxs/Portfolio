import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderTarget,
} from "three";

// Opaque stage. Reserve inverse alpha for the optical mask. This keeps the
// base depth test (including occlusion) and needs no second scene traversal.
export function createOptics() {
  const base = new WebGLRenderTarget(1, 1, { colorSpace: SRGBColorSpace });
  const glow = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const geometry = new PlaneGeometry(2, 2);
  const uniforms = {
    source: { value: base.texture },
    bloom: { value: glow.texture },
    stepUV: { value: new Vector2() },
  };
  function pass(fragment) {
    const mesh = new Mesh(
      geometry,
      new ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms,
        vertexShader: `
        varying vec2 st;
        void main() { st = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
        fragmentShader: `
        varying vec2 st;
        uniform vec2 stepUV;
        uniform sampler2D source, bloom;
        ${fragment}`,
      }),
    );
    mesh.frustumCulled = false;
    return mesh;
  }
  const extract = pass(`
    vec3 tap(vec2 d) {
      vec4 s = texture(source, st + stepUV*d);
      return s.rgb * (1. - s.a);
    }
    void main() {
      gl_FragColor = vec4(.25*(tap(vec2(-1,-1)) + tap(vec2(1,-1)) +
                              tap(vec2(-1,1)) + tap(vec2(1,1))), 1.);
    }`);
  const finish = pass(`
    void main() {
      vec2 d = stepUV*4.;
      vec3 light = texture(bloom, st).rgb * .4 +
        .15 * (texture(bloom, st+d).rgb + texture(bloom, st-d).rgb +
               texture(bloom, st+vec2(d.x,-d.y)).rgb + texture(bloom, st+vec2(-d.x,d.y)).rgb);
      vec2 p = st*2.-1.;
      vec3 rgb = texture(source, st).rgb + .34*light;
      gl_FragColor = vec4(rgb * (1. - .32*smoothstep(.28,1.95,dot(p,p))), 1.);
      #include <colorspace_fragment>
    }`);
  return {
    target: base,
    resize(w, h) {
      base.setSize(w, h);
      glow.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
      uniforms.stepUV.value.set(1 / w, 1 / h);
    },
    render(renderer, scene, camera3D) {
      renderer.setRenderTarget(base);
      renderer.render(scene, camera3D);
      renderer.setRenderTarget(glow);
      renderer.render(extract, camera);
      renderer.setRenderTarget(null);
      renderer.render(finish, camera);
    },
    dispose() {
      base.dispose();
      glow.dispose();
      geometry.dispose();
      finish.material.dispose();
      extract.material.dispose();
    },
  };
}
