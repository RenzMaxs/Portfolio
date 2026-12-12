// Some browsers accept failIfMajorPerformanceCaveat even on CPU rasterizers.
// Use the existing poster sequences there so rendering can't block the intro.
export function isSoftwareRenderer(gl) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return !!info && /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(
    gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
  );
}
