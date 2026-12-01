// Servidor estático mínimo para desenvolvimento local: npm start
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative, resolve, sep } from "node:path";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
};
const root = resolve(process.argv[2] ?? "src");

// Allowlist: lista os arquivos existentes na inicialização.
// A URL só escolhe uma chave desta lista; ela nunca vira caminho de arquivo.
const files = new Map();
for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const full = join(entry.parentPath, entry.name);
  files.set("/" + relative(root, full).split(sep).join("/"), full);
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  let key = pathname;
  try {
    key = decodeURIComponent(pathname);
  } catch {
    /* URL malformada: cai no 404 abaixo */
  }
  if (key.endsWith("/")) key += "index.html";

  const file = files.get(key);
  if (!file) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const body = await readFile(file);
  res.writeHead(200, { "Content-Type": types[extname(file)] ?? "text/plain" });
  res.end(body);
}).listen(8080, () => console.log(`http://localhost:8080 (servindo ${root})`));