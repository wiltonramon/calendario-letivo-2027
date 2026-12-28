"use strict";

// Calendário mostrado na página inicial. Outro arquivo da pasta "dados" pode ser
// aberto pelo endereço, por exemplo: /?dados=modelo-2028
const PADRAO = "letivo-2027";

const { lerTexto, montar, linhasDeMeses, nomeArquivo } = Calendario;
const $ = (id) => document.getElementById(id);
const SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
let atual = null;

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function limparMarcas() {
  document.querySelectorAll(".marcado").forEach((e) => e.classList.remove("marcado"));
}

function cartaoMes(m, cal) {
  const cartao = criar("section", "mes");
  cartao.append(criar("h2", "", m.nome));
  if (m.resumo) cartao.append(criar("p", "resumo", m.resumo));

  const grade = criar("div", "grade");
  SEMANA.forEach((d) => {
    const c = criar("span", "semana", d[0]);
    c.title = d;
    grade.append(c);
  });

  const nomes = Object.fromEntries(cal.categorias.map((c) => [c.id, c.nome]));
  const agora = new Date();
  const hoje = Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()) / 86400000;
  const celulas = new Map(), itens = [];

  m.semanas.flat().forEach((d) => {
    if (!d) { grade.append(criar("span", "dia")); return; }
    const temEvento = m.eventos.some((e) => d.n >= e.a && d.n <= e.b);
    const c = criar(temEvento ? "button" : "span", "dia", d.dia);
    if (d.categoria) {
      c.style.backgroundColor = cal.cores[d.categoria];
      c.title = nomes[d.categoria];
    }
    if (d.n === hoje) { c.classList.add("hoje"); c.setAttribute("aria-current", "date"); }
    if (temEvento) {
      c.type = "button";
      c.setAttribute("aria-label", `${d.dia} de ${m.nome}${d.categoria ? ", " + nomes[d.categoria] : ""}: ver eventos`);
      c.addEventListener("click", () => {
        const jaMarcado = c.classList.contains("marcado");
        limparMarcas();
        if (jaMarcado) return;
        c.classList.add("marcado");
        itens.forEach(({ li, e }) => li.classList.toggle("marcado", d.n >= e.a && d.n <= e.b));
      });
    }
    celulas.set(d.n, c);
    grade.append(c);
  });
  cartao.append(grade);

  const lista = criar("ul", "eventos");
  m.eventos.forEach((e) => {
    const li = criar("li", "", `${e.dias} - ${e.texto}`);
    li.addEventListener("click", () => {
      const jaMarcado = li.classList.contains("marcado");
      limparMarcas();
      if (jaMarcado) return;
      li.classList.add("marcado");
      for (let n = e.a; n <= e.b; n++) celulas.get(n)?.classList.add("marcado");
    });
    itens.push({ li, e });
    lista.append(li);
  });
  cartao.append(lista);
  return cartao;
}

function mostrar(cal) {
  atual = cal;
  document.title = cal.titulo;
  $("titulo").textContent = cal.titulo;
  $("subtitulo").textContent = cal.subtitulo;
  $("rodape").textContent = cal.rodape;

  const c = cal.cabecalho, marca = $("marca");
  marca.replaceChildren();
  if (c.esquerda?.length) {
    const el = criar("span", "secretaria");
    c.esquerda.forEach((t, i) => { if (i) el.append(criar("br")); el.append(t); });
    marca.append(el);
  }
  const logo = c.logo || (/\.(png|jpe?g)$/i.test(c.logoPdf || "") ? c.logoPdf : null);
  if (logo) {
    const img = criar("img");
    img.src = logo;
    img.alt = "";
    marca.append(img);
  }
  if (c.direita?.length) {
    const el = criar("span", "prefeitura", c.direita.length > 1 ? c.direita[0] : "");
    el.append(criar("strong", "", c.direita[c.direita.length - 1]));
    marca.append(el);
  }

  $("legenda").replaceChildren(...cal.categorias.map((k) => {
    const li = criar("li"), cor = criar("i");
    cor.style.backgroundColor = k.cor;
    li.append(cor, k.nome);
    return li;
  }));

  $("meses").replaceChildren(...linhasDeMeses(cal.meses).flat().map((pilha) => {
    if (pilha.length === 1) return cartaoMes(pilha[0], cal);
    const coluna = criar("div", "ultimos");
    coluna.append(...pilha.map((m) => cartaoMes(m, cal)));
    return coluna;
  }));
  $("baixar").disabled = $("imprimir").disabled = false;
}

function abrirTexto(texto) {
  try {
    mostrar(montar(lerTexto(texto)));
    $("aviso").textContent = "";
    return true;
  } catch (e) {
    $("aviso").textContent = e.message;
    return false;
  }
}

// ---- PDF: as bibliotecas só são baixadas quando alguém pede o arquivo ----
const scripts = {};
function carregarScript(src) {
  return (scripts[src] ||= new Promise((ok, falha) => {
    const s = criar("script");
    s.src = src;
    s.onload = ok;
    s.onerror = () => { delete scripts[src]; falha(new Error("Não foi possível carregar " + src)); };
    document.head.append(s);
  }));
}
async function carregarBytes(caminho) {
  const r = await fetch(caminho);
  if (!r.ok) throw new Error("Arquivo não encontrado: " + caminho);
  return new Uint8Array(await r.arrayBuffer());
}
async function criarPdf() {
  await Promise.all([carregarScript("lib/pdf-lib.min.js"), carregarScript("lib/fontkit.umd.min.js")]);
  const bytes = await CalendarioPdf.gerar(atual, { PDFLib, fontkit, linhasDeMeses, carregar: carregarBytes });
  return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
}
function baixarUrl(url, nome) {
  const a = criar("a");
  a.href = url;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
async function comPdf(botao, acao, aoFalhar) {
  const rotulo = botao.textContent;
  botao.disabled = true;
  botao.textContent = "Gerando…";
  try {
    acao(await criarPdf());
    $("aviso").textContent = "";
  } catch (e) {
    aoFalhar?.();
    $("aviso").textContent = "Não foi possível gerar o PDF. " + e.message;
  } finally {
    botao.disabled = false;
    botao.textContent = rotulo;
  }
}
$("baixar").addEventListener("click", (ev) =>
  comPdf(ev.currentTarget, (url) => baixarUrl(url, nomeArquivo(atual.arquivo) + ".pdf")));
$("imprimir").addEventListener("click", (ev) => {
  // A aba é aberta já no clique para o navegador não bloqueá-la.
  const aba = window.open("", "_blank");
  comPdf(ev.currentTarget, (url) => {
    if (aba) aba.location = url;
    else baixarUrl(url, nomeArquivo(atual.arquivo) + ".pdf");
  }, () => aba?.close());
});

// ---- Início ----
async function iniciar() {
  const pedido = new URLSearchParams(location.search).get("dados");
  const nome = /^[\w-]+$/.test(pedido || "") ? pedido : PADRAO;
  try {
    const r = await fetch(`dados/${nome}.json`, { cache: "no-cache" });
    if (!r.ok) throw new Error(`Calendário "${nome}" não encontrado.`);
    const texto = await r.text();
    if ($("editor")) $("editor").value = texto;
    abrirTexto(texto);
  } catch (e) {
    $("aviso").textContent = e.message;
  }
}

if ($("gerador")) {
  $("arquivo").addEventListener("change", async (ev) => {
    const arq = ev.target.files[0];
    if (!arq) return;
    $("editor").value = await arq.text();
    abrirTexto($("editor").value);
    ev.target.value = ""; // permite reabrir o mesmo arquivo depois de editá-lo
  });
  $("aplicar").addEventListener("click", () => {
    if (!abrirTexto($("editor").value)) $("aviso").scrollIntoView({ block: "center" });
  });
  $("salvar").addEventListener("click", () => {
    if (!abrirTexto($("editor").value)) { $("aviso").scrollIntoView({ block: "center" }); return; }
    baixarUrl(URL.createObjectURL(new Blob([$("editor").value], { type: "application/json" })), nomeArquivo(atual.arquivo) + ".json");
  });
}
iniciar();
