// `npm run admin`: local PHP server for the blog admin, the blog API and the built website (like Hostinger).
//
//   http://localhost:8000/admin/   admin            http://localhost:8000/blog/   the last build
//
// PHP used: PHP_BIN if set, else MAMP's newest PHP 8 (C:\MAMP\bin\php\php8.x.x), else `php` from PATH.
// MAMP must be running (its MySQL). Database settings come from config.php next to package.json.
// Options: --no-open (do not open the browser), PORT=8001 npm run admin (another port).
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 8000);
const BASE = `http://localhost:${PORT}`;
const MAMP_PHP = "C:/MAMP/bin/php";

function findPhp() {
  if (process.env.PHP_BIN) return { bin: process.env.PHP_BIN, args: [], label: process.env.PHP_BIN };
  if (existsSync(MAMP_PHP)) {
    const num = (v) => v.replace("php", "").split(".").map(Number);
    const newest = readdirSync(MAMP_PHP)
      .filter((d) => /^php8\.\d+\.\d+$/.test(d) && existsSync(`${MAMP_PHP}/${d}/php.exe`))
      .sort((a, b) => { const [x, y] = [num(a), num(b)]; return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; })
      .pop();
    if (newest) {
      const ini = `C:/MAMP/conf/${newest}/php.ini`;
      return { bin: `${MAMP_PHP}/${newest}/php.exe`, args: existsSync(ini) ? ["-c", ini] : [], label: `MAMP ${newest}` };
    }
  }
  return { bin: "php", args: [], label: "php from PATH" };
}

if (!existsSync(join(ROOT, "config.php"))) {
  console.warn("⚠ config.php is missing: copy config.sample.php to config.php and fill in MAMP's database (see README).");
}

const php = findPhp();
// zlib.output_compression is On in MAMP's php.ini; with a router script PHP's built-in server then sends
// empty replies for CSS/JS/pictures to browsers (they ask for gzip), so it is turned off for this server only.
const server = spawn(php.bin, [...php.args, "-d", "zlib.output_compression=Off", "-S", `localhost:${PORT}`, "-t", ".", "scripts/php-router.php"], {
  cwd: ROOT,
  stdio: ["ignore", "inherit", "inherit"],
});
server.on("error", (e) => {
  console.error(`✖ Could not start PHP (${php.label}): ${e.message}. Install MAMP or set PHP_BIN to php.exe.`);
  process.exit(1);
});
server.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => server.kill());

// Wait for the server, check the database, then show the addresses and open the admin.
let health = null;
for (let i = 0; i < 40 && !health; i++) {
  await new Promise((r) => setTimeout(r, 150));
  health = await fetch(`${BASE}/api/health`).then((r) => r.json()).catch(() => null);
}
if (!health) {
  console.error(`✖ The local server did not answer on ${BASE}. If PHP printed "Address already in use", stop the other server or use PORT=8001.`);
  server.kill();
  process.exit(1);
}

console.log(`
  Schemax local server (${php.label})
  Admin   ${BASE}/admin/
  Blog    ${BASE}/blog/      (last build: run "npm run build:local" to add the admin's posts)
  API     ${BASE}/api/posts
  ${health.db ? "✓ Database connected" : "⚠ Database not connected: start MAMP (Start Servers) and check config.php"}
  Press Ctrl+C to stop.
`);

if (!process.argv.includes("--no-open")) {
  const open = process.platform === "win32" ? ["cmd", ["/c", "start", "", `${BASE}/admin/`]]
    : process.platform === "darwin" ? ["open", [`${BASE}/admin/`]] : ["xdg-open", [`${BASE}/admin/`]];
  spawn(open[0], open[1], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}
