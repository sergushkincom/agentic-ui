import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

// After `next build`. Fails if a visit would run on Vercel's servers:
// middleware/proxy, or a route rendered on demand (ƒ or partial prerender).
const root = process.cwd();
const allowFile = path.join(root, "cost-allowlist.json");
const logPath = process.argv[2] || path.join(root, "build-output.txt");
const errors = [];

let allowed = new Set();
if (!existsSync(allowFile)) {
  errors.push("Missing cost-allowlist.json.");
} else {
  try {
    const allow = JSON.parse(readFileSync(allowFile, "utf8"));
    if (!Array.isArray(allow.dynamicRoutes)) {
      errors.push('cost-allowlist.json needs a "dynamicRoutes" array.');
    } else {
      allowed = new Set(allow.dynamicRoutes);
    }
  } catch {
    errors.push("cost-allowlist.json is not valid JSON.");
  }
}

const names = ["middleware", "proxy"];
const exts = [".ts", ".tsx", ".js", ".jsx", ".mjs"];
for (const dir of ["", "src"]) {
  for (const name of names) {
    for (const ext of exts) {
      const file = path.join(root, dir, `${name}${ext}`);
      if (existsSync(file)) {
        errors.push(`${path.relative(root, file)} runs on every visit. Remove it.`);
      }
    }
  }
}

function readJson(relative) {
  const file = path.join(root, relative);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

const middlewareManifest = readJson(".next/server/middleware-manifest.json");
const middlewareEntry = middlewareManifest?.middleware?.["/"];
if (middlewareEntry && (middlewareEntry.files?.length || middlewareEntry.name)) {
  errors.push("The build includes middleware. Remove it.");
}
const functionsManifest = readJson(".next/server/functions-config-manifest.json");
if (functionsManifest?.functions?.["/_middleware"]) {
  errors.push("The build includes a proxy. Remove it.");
}

if (!existsSync(logPath)) {
  errors.push(`No build log at ${logPath}. Run next build and keep the output.`);
} else {
  const log = readFileSync(logPath, "utf8").replace(/\u001b\[[0-9;]*m/g, "");
  const start = log.indexOf("Route (app)");
  const markers = ["prerendered as static", "server-rendered on demand", "dynamic server-streamed"]
    .map((phrase) => log.indexOf(phrase, Math.max(start, 0)))
    .filter((index) => index >= 0);
  if (start < 0 || markers.length === 0) {
    errors.push("Build log has no route table.");
  } else {
    const table = log.slice(start, Math.min(...markers));
    let routes = 0;
    for (const line of table.split("\n")) {
      const match = line.match(/(○|●|◐|ƒ)\s+(\/\S+|Proxy)\b/);
      if (!match) continue;
      routes += 1;
      const symbol = match[1];
      const route = match[2];
      if (symbol === "○" || symbol === "●") continue;
      if (route !== "Proxy" && allowed.has(route)) continue;
      errors.push(route === "Proxy" ? "Proxy runs on every visit." : `${symbol} ${route} is rendered on demand.`);
    }
    if (routes === 0) errors.push("Build log route table listed no routes.");
  }
}

if (errors.length > 0) {
  console.error("Cost guard failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Cost guard passed. Every route is static.");
