// Test a detached surface before committing a visible canvas to WebGL.
// Some CPU rasterizers accept failIfMajorPerformanceCaveat but stall on
// readback. Keep the actual canvas available for its 2D fallback there.
let accelerated;
export function canAccelerate() {
  if (accelerated !== undefined) return accelerated;
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2", {
    powerPreference: "low-power", failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  accelerated = !info || !/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(
    gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
  );
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return accelerated;
}
