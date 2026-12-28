// Dados do calendário. Para corrigir uma data, edite só este arquivo.
// "dias" define a cor de cada dia; "eventos" é a lista exibida abaixo do mês.
// Depois de editar, gere um novo PDF pelo botão "Imprimir" e substitua o
// arquivo CALENDARIO_LETIVO_2027.pdf, usado pelo botão "Baixar PDF".

const CATEGORIAS = {
  letivo: "Dias letivos",
  feriado: "Feriado",
  jornada: "Jornada pedagógica 2027",
  recesso: "Recesso",
  inicio: "Início do ano letivo",
  ferias: "Férias escolares",
  bimestre: "Final de bimestre",
  recuperacao: "Recuperação final",
};

const MESES = [
  {
    ano: 2027, mes: 1, nome: "Janeiro", resumo: "00 dias letivos",
    dias: {
      feriado: [1],
      jornada: [18, 19, 20, 21, 22, 25, 26, 27, 28, 29],
    },
    eventos: [
      ["01", "Confraternização Universal"],
      ["18", "Abertura da Jornada Pedagógica"],
      ["18 à 22", "Jornada Pedagógica"],
      ["25 à 29", "Jornada nas Escolas"],
    ],
  },
  {
    ano: 2027, mes: 2, nome: "Fevereiro", resumo: "17 dias letivos",
    dias: {
      inicio: [1],
      recesso: [8],
      feriado: [9, 10],
      letivo: [2, 3, 4, 5, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26],
    },
    eventos: [
      ["01", "Início do ano letivo 2027"],
      ["05", "Carnaval nas escolas"],
      ["08", "Recesso"],
      ["09", "Carnaval"],
      ["10", "Quarta-feira de Cinzas"],
      ["22 à 25", "Diagnóstico de leitura - anos iniciais/anos finais"],
      ["26", "I Avaliação diagnóstica - 2º, 5º e 9º anos"],
    ],
  },
  {
    ano: 2027, mes: 3, nome: "Março", resumo: "20 dias letivos",
    dias: {
      feriado: [19, 25, 26],
      letivo: [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 22, 23, 24, 29, 30, 31],
    },
    eventos: [
      ["01 à 12", "I Avalie/CE"],
      ["18", "I Mobiliza SPAECE - Anos iniciais: Sarau Literário / Encantos da matemática"],
      ["18", "I Mobiliza SPAECE - Anos finais: Semana da LP e MT"],
      ["12", "Seletiva dos Jogos Escolares"],
      ["19", "Dia de São José"],
      ["25", "Data Magna do Ceará"],
      ["26", "Sexta-feira da Paixão"],
    ],
  },
  {
    ano: 2027, mes: 4, nome: "Abril", resumo: "21 dias letivos",
    dias: {
      bimestre: [16],
      feriado: [21],
      letivo: [1, 2, 5, 6, 7, 8, 9, 12, 13, 14, 15, 19, 20, 22, 23, 26, 27, 28, 29, 30],
    },
    eventos: [
      ["01 à 07", "Semana do Autismo"],
      ["05 à 09", "Avaliações do 1º bimestre"],
      ["12 à 16", "Recuperação paralela"],
      ["16", "Término do 1º bimestre"],
      ["16", "Entrega de resultados 1º bimestre"],
      ["21", "Tiradentes"],
      ["19", "Congresso Técnico da Copa de Base"],
      ["30", "Lançamento Agrinho 2027"],
    ],
  },
  {
    ano: 2027, mes: 5, nome: "Maio", resumo: "19 dias letivos",
    dias: {
      feriado: [1, 27],
      recesso: [28],
      letivo: [3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 17, 18, 19, 20, 21, 24, 25, 26, 31],
    },
    eventos: [
      ["01", "Dia do Trabalho"],
      ["07", "Dia da Família na Escola"],
      ["10 à 14", "II Diagnóstico da Educação Infantil"],
      ["10 à 14", "II Diagnóstico de leitura - anos iniciais / anos finais"],
      ["13", "Abertura da Copa de Base"],
      ["14 à 21", "Copa de Base - Competições Individuais"],
      ["21 à 26", "Copa de Base - Competições Coletivas"],
      ["27", "Corpus Christi"],
      ["28", "Recesso"],
      ["31", "Avaliações do 2º bimestre"],
    ],
  },
  {
    ano: 2027, mes: 6, nome: "Junho", resumo: "17 dias letivos",
    dias: {
      ferias: [24, 25, 26, 27, 28, 29, 30],
      letivo: [1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 21, 22, 23],
    },
    eventos: [
      ["01 à 04", "Avaliações do 2º bimestre"],
      ["07 à 10", "Recuperação paralela"],
      ["07 à 15", "II Mobiliza SPAECE (I Simuladão SPAECE)"],
      ["15 à 22", "Arraiá nas escolas"],
      ["24", "Início das Férias Escolares"],
    ],
  },
  {
    ano: 2027, mes: 7, nome: "Julho", resumo: "04 dia letivo",
    dias: {
      ferias: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
      feriado: [26],
      letivo: [27, 28, 29, 30],
    },
    eventos: [
      ["23", "Término das Férias Escolares"],
      ["26", "Feriado - Dia de Senhora Sant'Ana"],
    ],
  },
  {
    ano: 2027, mes: 8, nome: "Agosto", resumo: "22 dias letivos",
    dias: {
      bimestre: [3],
      letivo: [2, 4, 5, 6, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20, 23, 24, 25, 26, 27, 30, 31],
    },
    eventos: [
      ["03", "Término do 2º bimestre"],
      ["09 à 13", "III Diagnóstico de leitura-anos iniciais/anos finais"],
      ["09 à 13", "III Diagnóstico da Educação Infantil"],
      ["11", "Dia do Estudante"],
      ["20", "III Mobiliza SPAECE"],
      ["20 à 27", "Intercol - Competições individuais"],
      ["30", "Intercol - Competições coletivas (campo)"],
    ],
  },
  {
    ano: 2027, mes: 9, nome: "Setembro", resumo: "23 dias letivos",
    dias: {
      feriado: [11],
      letivo: [1, 2, 3, 4, 6, 7, 8, 9, 10, 13, 14, 15, 16, 17, 20, 21, 22, 23, 24, 27, 28, 29, 30],
    },
    eventos: [
      ["04", "Abertura dos Jogos Intercolegiais 2027"],
      ["06", "Intercol - Noite cultural / Desfile Cívico Educação Infantil"],
      ["07", "Desfile Cívico do município"],
      ["11", "Feriado Municipal - Aniversário Jaguaruana"],
      ["20 à 24", "Avaliações 3º bimestre"],
      ["27 à 30", "Recuperação paralela"],
    ],
  },
  {
    ano: 2027, mes: 10, nome: "Outubro", resumo: "17 dias letivos",
    dias: {
      feriado: [4, 11, 12, 29],
      bimestre: [14],
      letivo: [1, 5, 6, 7, 8, 13, 15, 18, 19, 20, 21, 22, 25, 26, 27, 28],
    },
    eventos: [
      ["01", "Culminância Agrinho"],
      ["04", "Feriado municipal - Dia de São Francisco"],
      ["11", "Antecipação do Dia dos Professores"],
      ["12", "Feriado - Dia de Nossa Senhora Aparecida"],
      ["14", "Término do 3º bimestre"],
      ["16 à 22", "XII Semana do bebê"],
      ["18", "IV Mobiliza SPAECE - II Simuladão"],
      ["22", "VI Feira de Ciências da Educação Infantil"],
      ["29", "Feriado - Dia do Servidor Público"],
    ],
  },
  {
    ano: 2027, mes: 11, nome: "Novembro", resumo: "20 dias letivos",
    dias: {
      feriado: [2, 15, 20, 27],
      letivo: [1, 3, 4, 5, 8, 9, 10, 11, 12, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30],
    },
    eventos: [
      ["02", "Dia de finados"],
      ["03 à 12", "V Mobiliza SPAECE - Aulões"],
      ["15", "Feriado - Proclamação da República"],
      ["20", "Feriado - Dia da Consciência Negra"],
      ["27", "Feriado - Dia de Nossa Senhora das Graças"],
      ["22 à 30", "Avaliações Externas 2027 (Datas prováveis)"],
    ],
  },
  {
    ano: 2027, mes: 12, nome: "Dezembro", resumo: "20 dias letivos",
    dias: {
      feriado: [25],
      recesso: [24, 31],
      bimestre: [29],
      recuperacao: [30],
      letivo: [1, 2, 3, 6, 7, 8, 9, 10, 13, 14, 15, 16, 17, 20, 21, 22, 23, 27, 28],
    },
    eventos: [
      ["01 à 03", "Avaliações Externas 2027 (Datas prováveis)"],
      ["10", "Feira JEPP"],
      ["13 à 16", "Avaliações do 4º bimestre"],
      ["24", "Recesso Natalino"],
      ["25", "Feriado - Natal"],
      ["29", "Término do 4º bimestre"],
      ["30", "Recuperação final"],
      ["31", "Recesso de Ano Novo"],
    ],
  },
  {
    ano: 2028, mes: 1, nome: "Janeiro 2028", resumo: "",
    dias: {
      feriado: [1],
      recuperacao: [3, 4, 5, 6, 7],
    },
    eventos: [
      ["03 a 07", "Recuperação Final"],
    ],
  },
];
