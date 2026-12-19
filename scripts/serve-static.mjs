import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const publicRoot = path.join(projectRoot, "out");
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "0.0.0.0";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json; charset=utf-8",
};

async function resolveFile(requestPath) {
  const safePath = path.posix.normalize(requestPath).replace(/^(\.\.(\/|\\|$))+/, "");
  let filePath = path.join(publicRoot, safePath);
  if (!filePath.startsWith(publicRoot)) return null;

  let info = await stat(filePath).catch(() => null);
  if (info?.isDirectory()) {
    filePath = path.join(filePath, "index.html");
    info = await stat(filePath).catch(() => null);
  }
  return info?.isFile() ? filePath : null;
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", "http://localhost");
    let requestPath = decodeURIComponent(url.pathname);

    const filePath = await resolveFile(requestPath);
    if (!filePath) {
      const directory = await stat(path.join(publicRoot, requestPath)).catch(
        () => null,
      );
      if (directory?.isDirectory() && !requestPath.endsWith("/")) {
        response.writeHead(308, { Location: `${requestPath}/` });
        response.end();
        return;
      }
      const notFound = await readFile(path.join(publicRoot, "404.html"));
      response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      response.end(notFound);
      return;
    }

    const body = await readFile(filePath);
    const type =
      MIME_TYPES[path.extname(filePath).toLowerCase()] ||
      "application/octet-stream";
    response.writeHead(200, {
      "Content-Type": type,
      "Content-Length": body.length,
      "Cache-Control": "public, max-age=0, must-revalidate",
    });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Internal Server Error");
  }
});

server.listen(port, host, () => {
  console.log(`Static site serving from ${publicRoot}`);
  console.log(`Local:   http://localhost:${port}`);
  console.log(`Network: http://${host}:${port}`);
});
