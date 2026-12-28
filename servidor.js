// Abre o sistema no computador: node servidor.js e acesse http://localhost:3000
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "public"), PORTA = process.env.PORT || 3000;
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg" };
http.createServer((req, res) => {
  let arq;
  try { arq = path.join(RAIZ, decodeURIComponent(req.url.split("?")[0])); } catch { res.writeHead(400).end(); return; }
  if (arq !== RAIZ && !arq.startsWith(RAIZ + path.sep)) { res.writeHead(403).end(); return; }
  if (arq.endsWith(path.sep)) arq += "index.html";
  else if (!path.extname(arq)) arq += ".html";
  fs.readFile(arq, (erro, dados) => {
    if (erro) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Arquivo não encontrado"); return; }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(arq)] || "application/octet-stream", "Cache-Control": "no-store" }).end(dados);
  });
}).listen(PORTA, "127.0.0.1", () => console.log(`Calendário: http://localhost:${PORTA}\nGerador:    http://localhost:${PORTA}/gerador`));
