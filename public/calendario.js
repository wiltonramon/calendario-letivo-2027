// Lê o arquivo de dados, confere e calcula os meses. Usado pela página e pelo Node.js.
(function (raiz) {
  "use strict";

  const NOMES_MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho",
    "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
  const DIA_MS = 86400000;
  const dois = (n) => String(n).padStart(2, "0");

  // Aceita "31/12/2027" ou "2027-12-31". Devolve o número do dia (UTC) ou null.
  function lerData(valor) {
    const s = String(valor ?? "").trim();
    let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    let a, me, d;
    if (m) [d, me, a] = [+m[1], +m[2], +m[3]];
    else if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/))) [a, me, d] = [+m[1], +m[2], +m[3]];
    else return null;
    const t = new Date(Date.UTC(a, me - 1, d));
    if (t.getUTCMonth() !== me - 1 || t.getUTCDate() !== d) return null;
    return t.getTime() / DIA_MS;
  }
  const partes = (n) => {
    const t = new Date(n * DIA_MS);
    return { ano: t.getUTCFullYear(), mes: t.getUTCMonth() + 1, dia: t.getUTCDate(), semana: t.getUTCDay() };
  };
  const numero = (ano, mes, dia) => Date.UTC(ano, mes - 1, dia) / DIA_MS;

  // Texto JSON -> objeto, com a linha do erro quando o arquivo está mal escrito.
  function lerTexto(texto) {
    const limpo = texto.replace(/^\uFEFF/, "");
    try {
      return JSON.parse(limpo);
    } catch (e) {
      const pos = /position (\d+)/.exec(e.message);
      const linha = pos ? limpo.slice(0, +pos[1]).split("\n").length : null;
      throw new Error("O arquivo de dados tem um erro de escrita" + (linha ? ` perto da linha ${linha}` : "") +
        ". Confira vírgulas, aspas e chaves.");
    }
  }

  function montar(dados) {
    const erros = [];
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) throw new Error("O arquivo de dados está vazio ou em formato inválido.");
    if (!dados.titulo) erros.push('Falta o "titulo".');
    const ini = lerData(dados.periodo?.inicio), fim = lerData(dados.periodo?.fim);
    if (ini === null || fim === null) erros.push('"periodo" precisa de "inicio" e "fim" no formato dd/mm/aaaa.');
    else if (fim < ini) erros.push('No "periodo", o fim vem antes do início.');
    else if (fim - ini > 800) erros.push('O "periodo" pode ter no máximo 26 meses.');

    const categorias = dados.categorias || {};
    for (const [id, c] of Object.entries(categorias)) {
      if (!c.nome) erros.push(`Categoria "${id}": falta o "nome".`);
      if (!/^#[0-9a-f]{6}$/i.test(c.cor || "")) erros.push(`Categoria "${id}": a "cor" deve ser como "#E8504F".`);
    }
    const conhece = (id) => Object.prototype.hasOwnProperty.call(categorias, id);

    const padrao = (dados.preenchimento || []).map((p, i) => {
      const onde = `Preenchimento ${i + 1}`;
      const a = lerData(p.inicio), b = lerData(p.fim);
      const semana = (p.semana || ["seg", "ter", "qua", "qui", "sex"]).map((s) => DIAS_SEMANA.indexOf(s));
      if (a === null || b === null || b < a) erros.push(`${onde}: datas inválidas.`);
      if (semana.includes(-1)) erros.push(`${onde}: em "semana", use dom, seg, ter, qua, qui, sex, sab.`);
      if (!conhece(p.categoria)) erros.push(`${onde}: a categoria "${p.categoria}" não existe.`);
      return { a, b, semana, categoria: p.categoria };
    });

    const eventos = (dados.eventos || []).map((e, i) => {
      const onde = `Evento ${i + 1} (${e.texto || e.data || "sem texto"})`;
      const a = lerData(e.data), b = e.ate ? lerData(e.ate) : a;
      if (a === null) erros.push(`${onde}: a data "${e.data ?? ""}" é inválida.`);
      else if (b === null) erros.push(`${onde}: a data final "${e.ate}" é inválida.`);
      else if (b < a) erros.push(`${onde}: a data final vem antes da inicial.`);
      else if (ini !== null && fim !== null && (b < ini || a > fim)) erros.push(`${onde}: está fora do período do calendário.`);
      if (e.categoria && !conhece(e.categoria)) erros.push(`${onde}: a categoria "${e.categoria}" não existe.`);
      if (!e.texto && !e.categoria) erros.push(`${onde}: informe "texto", "categoria" ou os dois.`);
      return { a, b, texto: e.texto || "", categoria: e.categoria || null, ordem: i };
    });
    if (dados.contar) (dados.contar.categorias || []).forEach((c) => {
      if (!conhece(c)) erros.push(`"contar": a categoria "${c}" não existe.`);
    });
    if (erros.length) {
      const erro = new Error(erros.join("\n"));
      erro.lista = erros;
      throw erro;
    }

    // Cor de cada dia: primeiro o preenchimento, depois os eventos (o último da lista prevalece).
    const cor = new Map();
    padrao.forEach((p) => {
      for (let n = p.a; n <= p.b; n++) if (p.semana.includes(partes(n).semana)) cor.set(n, p.categoria);
    });
    eventos.forEach((e) => {
      if (e.categoria) for (let n = e.a; n <= e.b; n++) cor.set(n, e.categoria);
    });

    const listados = eventos.filter((e) => e.texto).sort((x, y) => x.a - y.a || x.ordem - y.ordem);
    const p0 = partes(ini), p1 = partes(fim), meses = [];
    let total = 0;
    for (let k = p0.ano * 12 + p0.mes - 1; k <= p1.ano * 12 + p1.mes - 1; k++) {
      const ano = Math.floor(k / 12), mes = (k % 12) + 1;
      const primeiro = numero(ano, mes, 1), ultimo = numero(ano, mes + 1, 1) - 1;
      // O mês inicial e o final mostram só as semanas que tocam o período.
      const de = Math.max(primeiro, ini - partes(ini).semana);
      const ate = Math.min(ultimo, fim + 6 - partes(fim).semana);
      const celulas = [], semanas = [];
      for (let i = 0; i < partes(de).semana; i++) celulas.push(null);
      let contagem = 0;
      const contaveis = dados.contar?.categorias || [];
      for (let n = de; n <= ate; n++) {
        const categoria = n >= ini && n <= fim ? cor.get(n) || null : null;
        if (contaveis.includes(categoria)) contagem++;
        celulas.push({ n, dia: partes(n).dia, categoria });
      }
      while (celulas.length % 7) celulas.push(null);
      for (let i = 0; i < celulas.length; i += 7) semanas.push(celulas.slice(i, i + 7));

      const lista = listados.filter((e) => e.a <= ultimo && e.b >= primeiro).map((e) => {
        const x = partes(e.a), y = partes(e.b);
        const mesmoMes = x.mes === y.mes && x.ano === y.ano;
        const dias = e.a === e.b ? dois(x.dia)
          : mesmoMes ? `${dois(x.dia)} a ${dois(y.dia)}`
          : `${dois(x.dia)}/${dois(x.mes)} a ${dois(y.dia)}/${dois(y.mes)}`;
        return { a: e.a, b: e.b, dias, texto: e.texto };
      });
      total += contagem;
      const mostra = dados.contar && (contagem > 0 || dados.contar.mostrarZero !== false) && !(ate < ultimo);
      meses.push({
        ano, mes, nome: NOMES_MESES[mes - 1] + (ano === p0.ano ? "" : " " + ano),
        contagem, resumo: mostra ? `${dois(contagem)} ${contagem === 1 ? dados.contar.singular : dados.contar.plural}` : "",
        semanas, eventos: lista,
      });
    }

    const usadas = new Set(cor.values());
    return {
      titulo: dados.titulo, subtitulo: dados.subtitulo || "", rodape: dados.rodape || "",
      cabecalho: dados.cabecalho || {}, arquivo: dados.arquivo || dados.titulo,
      total, meses,
      categorias: Object.entries(categorias).filter(([id]) => usadas.has(id)).map(([id, c]) => ({ id, nome: c.nome, cor: c.cor })),
      cores: Object.fromEntries(Object.entries(categorias).map(([id, c]) => [id, c.cor])),
    };
  }

  // Agrupa em colunas de três; um mês que sobra sozinho fica abaixo do último da coluna 3.
  function linhasDeMeses(meses) {
    const linhas = [];
    for (let i = 0; i < meses.length; i += 3) linhas.push(meses.slice(i, i + 3).map((m) => [m]));
    if (linhas.length > 1 && linhas[linhas.length - 1].length === 1) linhas[linhas.length - 2][2].push(linhas.pop()[0][0]);
    return linhas;
  }

  function nomeArquivo(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w-]+/g, "_").replace(/^_+|_+$/g, "") || "calendario";
  }

  const api = { lerTexto, montar, linhasDeMeses, nomeArquivo };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Calendario = api;
})(typeof self !== "undefined" ? self : this);
