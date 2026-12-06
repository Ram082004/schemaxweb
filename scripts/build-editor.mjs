// `npm run build:editor`: bundles the admin's post editor (admin-src/editor.js + TipTap) into
// admin/assets/editor.js. Run it after changing admin-src/editor.js; the built file is uploaded with admin/.
import { build } from "esbuild";
import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(ROOT, "admin/assets/editor.js");

await build({
  entryPoints: [join(ROOT, "admin-src/editor.js")],
  outfile: out,
  bundle: true,
  format: "iife",
  minify: true,
  target: ["es2020"],
  legalComments: "eof",
  banner: { js: "/* Schemax admin post editor. Built from admin-src/editor.js by `npm run build:editor`. TipTap: MIT licence. */" },
  logLevel: "warning",
});
console.log(`admin/assets/editor.js  ${(statSync(out).size / 1024).toFixed(0)} KB`);
