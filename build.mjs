import { readFile, writeFile, access } from "node:fs/promises";
import { build } from "esbuild";
import { catalog } from "./src/catalog.mjs";

const ids = new Set(["overview"]);
for (const project of catalog) {
  if (ids.has(project.id)) throw new Error("Duplicate or reserved project ID: " + project.id);
  for (const key of ["id", "name", "category", "description"]) {
    if (!project[key]?.trim()) throw new Error(`Missing ${key} in project ${project.id}`);
  }
  for (const key of ["stack", "highlights"]) {
    if (!Array.isArray(project[key])) throw new Error(`Expected a list for ${project.id}.${key}`);
  }
  ids.add(project.id);
  await access(project.preview);
  if (project.cover) await access(project.cover);
}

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

// Keep the links available before React loads and when scripts are disabled.
const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const cards = catalog.map(project => {
  const name = escape(project.name);
  return `          <article data-project="${escape(project.id)}">
            <h3>${name}</h3>
            <p>${escape(project.description)}</p>
            <a href="${escape(project.href)}" aria-label="Live demo of ${name}">Live demo</a>
            <a href="${escape(project.github)}" aria-label="GitHub for ${name}">GitHub</a>
          </article>`;
}).join("\n");
const html = await readFile("index.html", "utf8");
const region = /<!-- projects:start -->[\s\S]*?<!-- projects:end -->/;
if (!region.test(html)) throw new Error("Missing project markers in index.html");
await writeFile("index.html", html.replace(region, () =>
  `<!-- projects:start -->\n${cards}\n          <!-- projects:end -->`));
