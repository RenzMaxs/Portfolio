import { readFile } from "node:fs/promises";
import { build } from "esbuild";

const production = {
  bundle: true,
  minify: true,
  treeShaking: true,
  define: { "process.env.NODE_ENV": '"production"' },
  target: "es2020",
  format: "iife",
  jsx: "automatic",
  loader: { ".svg": "dataurl" },
  logLevel: "info",
};

await build({
  ...production,
  entryPoints: {
    startup: "src/Startup.js",
    portfolio: "src/Portfolio.jsx",
    "field-camera": "src/FieldCamera.js",
  },
  outdir: "assets",
  // Three addons import the package root. Keep them on the same source
  // modules as our direct imports, avoiding a second copy of the renderer.
  plugins: [{
    name: "three-source",
    setup(builder) {
      // Source shaders retain comments and indentation that JS minification
      // cannot see. Preserve line boundaries for GLSL preprocessor directives.
      builder.onLoad({ filter: /three\/src\/renderers\/shaders\/.*\.glsl\.js$/ }, async ({ path }) => {
        const source = await readFile(path, "utf8");
        return { contents: source.replace(/\/\/[^\n]*/g, "").replace(/[ \t]*\n[\t \n]*/g, "\n") };
      });
      builder.onResolve({ filter: /^three$/ }, args =>
        builder.resolve("three/src/Three.js", { kind: args.kind, resolveDir: args.resolveDir }));
    },
  }],
});
