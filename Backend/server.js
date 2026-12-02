/* Small dependency-free development server for the static prototype. */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const port = Number(process.env.PORT) || 4173;
const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon"
};

http.createServer((request, response) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname); }
    catch (_) { response.writeHead(400); response.end("Bad request"); return; }

    const requested = path.resolve(root, "." + pathname);
    const relative = path.relative(root, requested);
    if (relative.startsWith("..") || path.isAbsolute(relative) || relative.split(path.sep).includes(".git")) {
        response.writeHead(403); response.end("Forbidden"); return;
    }

    fs.stat(requested, (statError, info) => {
        const file = !statError && info.isDirectory() ? path.join(requested, "index.html") : requested;
        fs.readFile(file, (readError, content) => {
            if (readError) { response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); response.end("Not found"); return; }
            response.writeHead(200, {
                "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream",
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "no-cache"
            });
            response.end(content);
        });
    });
}).listen(port, "127.0.0.1", () => {
    console.log(`SANIT GLOBAL AUTO'S preview is running at http://127.0.0.1:${port}`);
    console.log("This server only serves files. Customer/admin records stay in browser storage.");
});
