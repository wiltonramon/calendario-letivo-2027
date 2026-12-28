# Calendário Letivo 2027

Página do Calendário Letivo 2027 de Jaguaruana (CE), feita em HTML, CSS e JavaScript, sem dependências. É publicada no Cloudflare Workers como site estático.

## Recursos

- Meses com dias letivos, feriados, recessos, férias, finais de bimestre e recuperação final identificados por cor.
- Toque em um dia para destacar os eventos dele, ou em um evento para destacar os dias.
- **Baixar PDF:** baixa o calendário pronto em A4.
- **Imprimir:** gera uma folha A4 a partir da própria página.
- Layout adaptado para computador e celular.

## Arquivos

| Arquivo | Função |
| --- | --- |
| `public/index.html` | Estrutura da página |
| `public/estilo.css` | Aparência na tela e na impressão |
| `public/dados.js` | Datas, cores e eventos |
| `public/app.js` | Montagem do calendário e interação |
| `public/brasao.svg` | Brasão do município |
| `public/CALENDARIO_LETIVO_2027.pdf` | PDF usado pelo botão Baixar PDF |
| `wrangler.jsonc` | Configuração do Cloudflare Workers |

## Publicar no Cloudflare Workers

1. No painel da Cloudflare, crie um Worker importando este repositório do GitHub.
2. Use o nome `calendario-letivo-2027`, igual ao `name` do `wrangler.jsonc`.
3. Deixe o comando de build vazio e use `npx wrangler deploy` como comando de deploy.

Depois disso, cada envio para a branch `main` publica a página novamente.

Para publicar pelo computador, com o Node.js instalado:

    npx wrangler login
    npx wrangler deploy

## Alterar datas

1. Edite `public/dados.js`.
2. Abra a página, clique em **Imprimir** e salve como PDF.
3. Substitua `public/CALENDARIO_LETIVO_2027.pdf` pelo novo arquivo.

## Sobre o conteúdo

Reprodução do calendário da Secretaria de Educação de Jaguaruana, com ajustes em abril de 2027 (final do 1º bimestre no dia 16) e em janeiro de 2028 (dias da semana e recuperação final de 03 a 07). Em caso de dúvida, consulte a Secretaria.

A licença deste repositório vale para o código. O brasão e a identidade visual pertencem ao município.
