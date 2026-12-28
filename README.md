# Sistema de calendário

Gera calendários a partir de um único arquivo de dados: a página da internet e o PDF em A4 saem do mesmo arquivo. O calendário padrão é o Calendário Letivo 2027 de Jaguaruana (CE).

Feito em HTML, CSS e JavaScript. As bibliotecas do PDF ([pdf-lib](https://github.com/Hopding/pdf-lib) e fontkit) já estão na pasta `public/lib`, então não é preciso instalar nada com `npm install`.

## Como usar

- **Página do calendário** (`/`): mostra o calendário, com os botões Baixar PDF e Imprimir.
- **Gerador** (`/gerador`): abre qualquer arquivo de dados, permite editar, salvar e gerar o PDF.
- **Outro calendário da pasta `dados`**: `/?dados=modelo-2028`.

No computador, com o Node.js 18 ou mais novo:

    npm start                                        abre em http://localhost:3000
    npm run pdf -- public/dados/letivo-2027.json     cria o PDF na pasta pdf

## O arquivo de dados

Fica em `public/dados`. Para criar outro calendário, copie `modelo-2028.json`, mude o nome e edite. As datas usam o formato dd/mm/aaaa.

### Eventos e feriados

```json
"eventos": [
  { "data": "21/04/2027", "texto": "Tiradentes", "categoria": "feriado" },
  { "data": "01/04/2027", "ate": "07/04/2027", "texto": "Semana do Autismo" },
  { "data": "24/06/2027", "ate": "23/07/2027", "categoria": "ferias" }
]
```

| Campo | Para que serve |
| --- | --- |
| `data` | Dia do evento, ou o primeiro dia |
| `ate` | Último dia, quando dura mais de um (opcional) |
| `texto` | O que aparece na lista do mês. Sem texto, só pinta os dias |
| `categoria` | Pinta os dias com a cor da categoria. Sem categoria, só aparece na lista |

A lista de cada mês é ordenada pela data. Se dois eventos pintam o mesmo dia, vale o que estiver mais abaixo no arquivo.

### Demais campos

| Campo | Para que serve |
| --- | --- |
| `titulo`, `subtitulo`, `rodape` | Textos do topo e do pé |
| `arquivo` | Nome do PDF gerado |
| `cabecalho` | Textos ao lado do logotipo (`esquerda`, `direita`), `logo` para a página (SVG, PNG ou JPG) e `logoPdf` para o PDF (PDF, PNG ou JPG) |
| `periodo` | Primeiro e último dia do calendário |
| `categorias` | Nome e cor de cada categoria. A legenda mostra só as usadas |
| `preenchimento` | Pinta dias da semana dentro de um intervalo, como os dias letivos de segunda a sexta. Os eventos têm prioridade |
| `contar` | Categorias somadas no topo de cada mês, como os dias letivos |

Só `titulo` e `periodo` são obrigatórios. Se houver data inválida ou categoria inexistente, o sistema mostra qual evento corrigir.

O PDF usa uma folha A4 com margens de 1 cm. Se houver eventos demais para uma folha, ele continua nas seguintes.

## Trocar o calendário da página inicial

Coloque o novo arquivo em `public/dados` e mude o nome em `PADRAO`, no começo de `public/app.js`. Ajuste também o título e a descrição em `public/index.html`, que aparecem nos buscadores.

## Publicar

O repositório está ligado ao Cloudflare Workers: cada envio para a branch `main` publica a página. Pelo computador, use `npx wrangler deploy`.

## Sobre o conteúdo

O Calendário Letivo 2027 é uma reprodução do calendário da Secretaria de Educação de Jaguaruana, com ajustes em abril de 2027 (final do 1º bimestre no dia 16) e em janeiro de 2028 (dias da semana e recuperação final de 03 a 07). Em caso de dúvida, consulte a Secretaria.

A licença deste repositório vale para o código. O brasão e a identidade visual pertencem ao município. As licenças das bibliotecas e das fontes estão nas pastas `lib` e `fontes`.
