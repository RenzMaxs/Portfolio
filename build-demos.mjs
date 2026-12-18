import { readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";

// A scripts-only iframe has an opaque origin. Serve classic bundles so local
// modules work there without granting same-origin access to the parent.
const portfolio = "projects/2nd-Portfolio";
execFileSync("npm", ["run", "build", "--", "--outDir", "demo"], { cwd: portfolio, stdio: "inherit" });
const page = portfolio + "/demo/index.html";
const html = await readFile(page, "utf8");
await writeFile(page, html.replace('type="module" crossorigin', 'defer')
  .replace('rel="stylesheet" crossorigin', 'rel="stylesheet"')
  .replace("</body>", '<script src="../../preview.js"></script></body>'));

const christmas = "projects/3D-Christmas-Web";
await build({
  entryPoints: [christmas + "/main.js"], outfile: christmas + "/demo.js",
  bundle: true, minify: true, format: "iife",
});
const greeting = await readFile(christmas + "/index.html", "utf8");
await writeFile(christmas + "/demo.html", greeting
  .replace(/  <link rel="preconnect"[\s\S]*?<link rel="stylesheet"/, '  <link rel="stylesheet"')
  .replace(/  <script type="importmap">[\s\S]*?<\/script>/, '  <script src="../preview.js"></script>')
  .replace('type="module" src="main.js"', 'defer src="demo.js"'));

execFileSync(process.execPath, ["bundle.mjs"], { cwd: "projects/Driving-Simulator" });
