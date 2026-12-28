"use strict";

const SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// "18 à 22" -> [18, 22]; "05" -> [5, 5]
function intervalo(dias) {
  const n = dias.match(/\d+/g).map(Number);
  return [n[0], n[n.length - 1]];
}

function montarMes(m) {
  const cartao = criar("section", "mes");
  cartao.append(criar("h2", "", m.nome));
  if (m.resumo) cartao.append(criar("p", "resumo", m.resumo));

  const grade = criar("div", "grade");
  SEMANA.forEach((d) => {
    const c = criar("span", "semana", d[0]);
    c.title = d;
    grade.append(c);
  });

  const cor = {};
  for (const [tipo, dias] of Object.entries(m.dias)) dias.forEach((d) => (cor[d] = tipo));

  const hoje = new Date();
  const inicio = new Date(m.ano, m.mes - 1, 1).getDay();
  // Janeiro de 2028 mostra somente as duas primeiras semanas, como no original.
  const total = m.ano === 2028 ? 8 : new Date(m.ano, m.mes, 0).getDate();
  const celulas = {};
  const itens = [];

  for (let i = 0; i < inicio; i++) grade.append(criar("span", "dia"));
  for (let d = 1; d <= total; d++) {
    const temEvento = m.eventos.some(([dias]) => {
      const [a, b] = intervalo(dias);
      return d >= a && d <= b;
    });
    const c = criar(temEvento ? "button" : "span", "dia " + (cor[d] || ""), d);
    if (cor[d]) c.title = CATEGORIAS[cor[d]];
    if (hoje.getFullYear() === m.ano && hoje.getMonth() === m.mes - 1 && hoje.getDate() === d) {
      c.classList.add("hoje");
      c.setAttribute("aria-current", "date");
    }
    if (temEvento) {
      c.type = "button";
      c.setAttribute("aria-label", `${d} de ${m.nome}${cor[d] ? ", " + CATEGORIAS[cor[d]] : ""}: ver eventos`);
      c.addEventListener("click", () => {
        const jaMarcado = c.classList.contains("marcado");
        limpar();
        if (jaMarcado) return;
        c.classList.add("marcado");
        itens.forEach((it) => it.li.classList.toggle("marcado", d >= it.a && d <= it.b));
      });
    }
    celulas[d] = c;
    grade.append(c);
  }
  while ((grade.children.length) % 7) grade.append(criar("span", "dia"));
  cartao.append(grade);

  const lista = criar("ul", "eventos");
  m.eventos.forEach(([dias, texto]) => {
    const [a, b] = intervalo(dias);
    const li = criar("li");
    li.append(criar("b", "", dias), document.createTextNode(" - " + texto));
    li.addEventListener("click", () => {
      const jaMarcado = li.classList.contains("marcado");
      limpar();
      if (jaMarcado) return;
      li.classList.add("marcado");
      for (let d = a; d <= b; d++) if (celulas[d]) celulas[d].classList.add("marcado");
    });
    itens.push({ li, a, b });
    lista.append(li);
  });
  cartao.append(lista);
  return cartao;
}

function limpar() {
  document.querySelectorAll(".marcado").forEach((e) => e.classList.remove("marcado"));
}

const legenda = document.getElementById("legenda");
for (const [tipo, nome] of Object.entries(CATEGORIAS)) {
  const li = criar("li");
  li.append(criar("i", tipo), document.createTextNode(nome));
  legenda.append(li);
}

const area = document.getElementById("meses");
const ultimos = criar("div", "ultimos"); // dezembro e janeiro de 2028 na mesma coluna
MESES.forEach((m, i) => (i < 11 ? area : ultimos).append(montarMes(m)));
area.append(ultimos);

document.getElementById("imprimir").addEventListener("click", () => window.print());
window.addEventListener("beforeprint", limpar);
