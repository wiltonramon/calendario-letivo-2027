// Gera o PDF pelo Node.js, sem instalar nada:
//   node gerar-pdf.js public/dados/letivo-2027.json [saida.pdf]
"use strict";
const fs = require("fs");
const path = require("path");
const { lerTexto, montar, linhasDeMeses, nomeArquivo } = require("./public/calendario.js");
const { gerar } = require("./public/pdf.js");
const PDFLib = require("./public/lib/pdf-lib.min.js");
const fontkit = require("./public/lib/fontkit.umd.min.js");

const [entrada, saida] = process.argv.slice(2);
if (!entrada) {
  console.error("Uso: node gerar-pdf.js public/dados/letivo-2027.json [saida.pdf]");
  process.exit(1);
}
(async () => {
  const cal = montar(lerTexto(fs.readFileSync(entrada, "utf8")));
  const bytes = await gerar(cal, {
    PDFLib, fontkit, linhasDeMeses,
    carregar: async (arq) => new Uint8Array(fs.readFileSync(path.join(__dirname, "public", arq))),
  });
  const destino = saida || path.join(__dirname, "pdf", nomeArquivo(cal.arquivo) + ".pdf");
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, bytes);
  console.log("PDF criado: " + path.relative(process.cwd(), destino));
})().catch((e) => {
  console.error("Não foi possível gerar o PDF:\n" + e.message);
  process.exit(1);
});
