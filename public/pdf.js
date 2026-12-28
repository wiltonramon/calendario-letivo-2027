// Desenha o calendário em PDF (A4 em pé, margens de 1 cm) com a biblioteca pdf-lib.
// O mesmo código roda no navegador e no Node.js; só muda a função que carrega os arquivos.
(function (raiz) {
  "use strict";

  const A4 = [595.28, 841.89], MARGEM = 28.35, VAO = 19;
  const COR = { escuro: "#465559", semana: "#7F9C9B", fundo: "#D3DDE0", linha: "#2B2B2B", texto: "#1C1C1C", marca: "#2F6B6B", fio: "#9DB9B8" };

  // carregar(caminho) devolve os bytes de um arquivo da pasta public.
  async function gerar(cal, { PDFLib, fontkit, linhasDeMeses, carregar }) {
    const { PDFDocument, rgb } = PDFLib;
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    doc.setTitle(cal.titulo, { showInWindowTitleBar: true });
    doc.setLanguage("pt-BR");
    doc.setCreator("Sistema de calendário");

    const fonte = {};
    for (const [k, arq] of Object.entries({ A: "CalendarioTitulo-Regular", AB: "CalendarioTitulo-Bold", C: "CalendarioTexto-Regular", CB: "CalendarioTexto-Bold" }))
      fonte[k] = await doc.embedFont(await carregar(`fontes/${arq}.ttf`), { subset: false });

    const tinta = {};
    const cor = (hex) => (tinta[hex] ||= rgb(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)));
    const largura = (t, f, s) => fonte[f].widthOfTextAtSize(t, s);

    // Coordenadas com origem no canto superior esquerdo.
    let pagina;
    const ret = (x, y, w, h, fundo, borda) => pagina.drawRectangle({
      x, y: A4[1] - y - h, width: w, height: h, color: cor(fundo),
      ...(borda ? { borderColor: cor(borda), borderWidth: 0.45 } : {}),
    });
    const txt = (t, x, y, f, s, c = COR.texto, al = "e", max) => {
      if (!t) return;
      if (max) s = Math.min(s, (s * max) / largura(t, f, s));
      const w = al === "e" ? 0 : largura(t, f, s);
      pagina.drawText(t, { x: x - (al === "c" ? w / 2 : al === "d" ? w : 0), y: A4[1] - y, size: s, font: fonte[f], color: cor(c) });
    };
    // Linha de base que centraliza o texto numa faixa de altura h.
    const base = (y, h, s) => y + h / 2 + s * 0.355;

    const util = A4[0] - 2 * MARGEM, W = (util - 2 * VAO) / 3, passo = W + VAO;

    // Quebra o texto; excesso pequeno é resolvido reduzindo a letra, sem nova linha.
    function quebrar(t, s) {
      const max = W - 4;
      if (largura(t, "C", s) * 0.87 <= max) return [t];
      const out = [];
      let atual = "";
      for (const p of t.split(" ")) {
        const teste = atual ? atual + " " + p : p;
        if (atual && largura(teste, "C", s) > max) { out.push(atual); atual = p; } else atual = teste;
      }
      out.push(atual);
      return out;
    }

    const linhas = linhasDeMeses(cal.meses);
    const colLegenda = Math.min(4, cal.categorias.length) || 1;
    const linhasLegenda = Math.ceil(cal.categorias.length / colLegenda);

    function medir(escala) {
      const s = 7.7 * escala;
      return linhas.map((linha) => linha.map((pilha) => pilha.map((m) => {
        const notas = m.eventos.flatMap((e) => quebrar(`${e.dias} - ${e.texto}`, s));
        return { m, notas, n: 2 + (m.resumo ? 1 : 0) + m.semanas.length + notas.length };
      }))).map((l) => ({ l, n: Math.max(...l.map((p) => p.reduce((a, x) => a + x.n, 0))) }));
    }

    const topo = MARGEM + (cal.cabecalho.logoPdf || cal.cabecalho.logo ? 36 : 32);
    const alturaRodape = cal.rodape ? 9 : 0;
    const livre = A4[1] - MARGEM - topo - alturaRodape;
    const extra = linhasLegenda ? linhasLegenda + 0.6 : 0;
    const altura = (blocos) => livre - 4 * (blocos.length - 1);

    // Procura o maior tamanho que cabe em uma folha; se ficar pequeno demais, divide em folhas.
    let escala = 1.3, blocos, H;
    for (; escala >= 0.86; escala -= 0.02) {
      blocos = medir(escala);
      const soma = blocos.reduce((a, b) => a + b.n, 0) + extra;
      H = altura(blocos) / soma;
      if (H >= 10.1 * escala) break;
    }
    let folhas;
    if (escala >= 0.86) folhas = [blocos];
    else {
      escala = 1; H = 10.6; blocos = medir(escala); folhas = [[]];
      let usado = 0;
      for (const b of blocos) {
        const h = b.n * H + 4;
        if (usado && usado + h > livre - extra * H) { folhas.push([]); usado = 0; }
        folhas[folhas.length - 1].push(b); usado += h;
      }
    }
    H = Math.min(H, 14.5 * escala);
    const F = { mes: 8.4 * escala, resumo: 6.8 * escala, semana: 6.4 * escala, dia: 7.2 * escala, nota: 7.7 * escala };

    const logo = await carregarLogo(doc, cal.cabecalho, carregar);

    function cabecalho() {
      const c = cal.cabecalho, y = MARGEM;
      let x = MARGEM;
      const esq = (c.esquerda || []).map((t) => t.toUpperCase());
      if (esq.length) {
        const w = Math.max(...esq.map((t) => largura(t, "AB", 4.9)));
        esq.forEach((t, i) => txt(t, x + w, y + 17 + (i - (esq.length - 1) / 2) * 6.2, "AB", 4.9, COR.marca, "d"));
        x += w + 6;
        if (logo) pagina.drawLine({ start: { x, y: A4[1] - y - 7 }, end: { x, y: A4[1] - y - 23 }, thickness: 0.5, color: cor(COR.fio) });
        x += 6;
      }
      if (logo) {
        const h = 30, w = (logo.width / logo.height) * h;
        const o = { x, y: A4[1] - y - h, width: w, height: h };
        logo.pdf ? pagina.drawPage(logo.obj, o) : pagina.drawImage(logo.obj, o);
        x += w + 4;
      }
      const dir = c.direita || [];
      if (dir.length > 1) txt(dir[0].toUpperCase(), x, y + 9, "A", 3.4, COR.marca);
      if (dir.length) txt(dir[dir.length - 1], x, y + 20, "CB", 12, COR.marca);
      const fimMarca = dir.length ? x + largura(dir[dir.length - 1], "CB", 12) : x;
      const max = 2 * (A4[0] / 2 - Math.max(fimMarca + 8, MARGEM));
      txt(cal.titulo.toUpperCase(), A4[0] / 2, y + 12, "AB", 13.2, COR.texto, "c", max);
      txt(cal.subtitulo, A4[0] / 2, y + 26, "AB", 7.4, COR.texto, "c", max);
    }

    function mes(x, y, { m, notas }, fim) {
      ret(x, y, W, fim - y, COR.fundo);
      ret(x, y, W, H, COR.escuro);
      txt(m.nome, x + W / 2, base(y, H, F.mes), "AB", F.mes, "#FFFFFF", "c"); y += H;
      if (m.resumo) { txt(m.resumo.toUpperCase(), x + W / 2, base(y, H, F.resumo), "AB", F.resumo, COR.texto, "c"); y += H; }
      ret(x, y, W, H, COR.semana);
      const cw = W / 7;
      [..."DSTQQSS"].forEach((d, i) => txt(d, x + (i + 0.5) * cw, base(y, H, F.semana), "AB", F.semana, "#FFFFFF", "c")); y += H;
      for (const semana of m.semanas) {
        semana.forEach((c, i) => {
          ret(x + i * cw, y, cw, H, (c && cal.cores[c.categoria]) || "#FFFFFF", COR.linha);
          if (c) txt(String(c.dia), x + (i + 0.5) * cw, base(y, H, F.dia), "A", F.dia, COR.texto, "c");
        });
        y += H;
      }
      for (const n of notas) { txt(n, x + 2, base(y, H, F.nota), "C", F.nota, COR.texto, "e", W - 4); y += H; }
      return y;
    }

    folhas.forEach((folha, i) => {
      pagina = doc.addPage(A4);
      cabecalho();
      let y = topo;
      folha.forEach(({ l, n }) => {
        l.forEach((pilha, c) => {
          let yy = y;
          pilha.forEach((item, k) => {
            const fim = k === pilha.length - 1 ? y + n * H : yy + item.n * H;
            mes(MARGEM + c * passo, yy, item, fim);
            yy += item.n * H;
          });
        });
        y += n * H + 4;
      });
      if (i === folhas.length - 1) {
        const cl = util / colLegenda;
        y += 0.2 * H;
        cal.categorias.forEach((c, k) => {
          const x = MARGEM + (k % colLegenda) * cl, yy = y + Math.floor(k / colLegenda) * H;
          ret(x, yy + 1.4, 18, H - 2.8, c.cor, COR.linha);
          txt(c.nome, x + 22, base(yy, H, F.nota), "C", F.nota, COR.texto, "e", cl - 26);
        });
      }
      txt(cal.rodape, A4[0] / 2, A4[1] - MARGEM - 1.5, "C", 6, "#4B5659", "c", util);
    });
    return doc.save();
  }

  async function carregarLogo(doc, c, carregar) {
    const caminho = c.logoPdf || c.logo;
    if (!caminho) return null;
    if (/\.svg$/i.test(caminho)) throw new Error('Para o PDF, informe em "logoPdf" uma versão do logotipo em .pdf, .png ou .jpg.');
    const bytes = await carregar(caminho);
    if (/\.pdf$/i.test(caminho)) {
      const [obj] = await doc.embedPdf(bytes);
      return { obj, pdf: true, width: obj.width, height: obj.height };
    }
    const obj = /\.png$/i.test(caminho) ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    return { obj, width: obj.width, height: obj.height };
  }

  const api = { gerar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.CalendarioPdf = api;
})(typeof self !== "undefined" ? self : this);
