// Serves `out/` the way Cloudflare Pages does: `/path` reads `path.html`,
// a file with an extension is itself, and a missing path is `404.html`.
// `next start` cannot run an `output: "export"` build.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { basename, extname, join, sep } from "node:path";

const root = join(process.cwd(), "out");

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".rsc": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

function args(argv) {
  let hostname = "127.0.0.1";
  let port = Number(process.env.PORT) || 3000;
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--hostname" || arg === "--host") {
      hostname = argv[i + 1] ?? hostname;
      i += 1;
    } else if (arg === "--port" || arg === "-p") {
      port = Number(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith("--port=")) {
      port = Number(arg.slice("--port=".length));
    }
  }
  if (!Number.isInteger(port) || port <= 0) throw new Error(`Invalid port: ${port}`);
  return { hostname, port };
}

function insideRoot(file) {
  const rootWithSep = root.endsWith(sep) ? root : `${root}${sep}`;
  return file === root || file.startsWith(rootWithSep);
}

function asFile(relative) {
  const file = join(root, relative);
  if (!insideRoot(file) || !existsSync(file)) return null;
  return statSync(file).isFile() ? file : null;
}

function fileFor(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const parts = decoded.split("/").filter((part) => part !== "" && part !== ".");
  if (parts.some((part) => part === ".." || part.includes("\0"))) return null;
  const relative = parts.join("/");
  if (relative === "") return asFile("index.html");

  const exact = asFile(relative);
  if (exact) return exact;
  if (extname(relative)) return null;
  return asFile(`${relative}.html`) || asFile(join(relative, "index.html"));
}

function contentType(file, urlPath) {
  if (basename(file) === "opengraph-image") return "image/png";
  const type = TYPES[extname(file).toLowerCase()];
  if (type) return type;
  if (urlPath === "/r" || urlPath.startsWith("/r/")) return "application/json; charset=utf-8";
  return "application/octet-stream";
}

function send(req, res, status, file, type) {
  res.writeHead(status, {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  createReadStream(file).pipe(res);
}

if (!existsSync(root)) {
  console.error("No out/ directory. Run npm run build first.");
  process.exit(1);
}

const { hostname, port } = args(process.argv);
const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  const file = fileFor(url.pathname);
  if (file) {
    send(req, res, 200, file, contentType(file, url.pathname));
    return;
  }
  const missing = asFile("404.html");
  if (missing) {
    send(req, res, 404, missing, "text/html; charset=utf-8");
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(port, hostname, () => {
  console.log(`Serving out/ at http://${hostname}:${port}`);
});
