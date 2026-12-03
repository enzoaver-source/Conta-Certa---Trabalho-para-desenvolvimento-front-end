# Conta Certa

Site responsivo com três calculadoras feitas em HTML, CSS e JavaScript puro:

- IMC (Índice de Massa Corporal);
- TMB (Taxa Metabólica Basal);
- salário líquido mensal, com INSS e IRRF de 2026.

O projeto não usa bibliotecas, frameworks, cadastro ou servidor. Todos os cálculos acontecem no próprio navegador.

## Como executar

Você pode abrir o arquivo `index.html` diretamente no navegador. Se preferir usar um servidor local, abra a pasta no VS Code, instale a extensão **Live Server** e clique em **Go Live**.

## Funcionalidades

- cálculo e classificação do IMC para adultos;
- faixa de peso de referência conforme a altura;
- TMB pela equação de Mifflin–St Jeor;
- INSS progressivo por faixa;
- IRRF com deduções legais, desconto simplificado e redutor de 2026;
- memória de cálculo do salário líquido;
- aceitação de valores com ponto ou vírgula;
- mensagens de validação nos formulários;
- botões para calcular e limpar;
- layout adaptado para computador e celular;
- navegação por teclado e resultados com `aria-live`.

## Fórmulas utilizadas

### IMC

```text
IMC = peso (kg) / altura² (m)
```

Classificação adulta: abaixo de 18,5 (abaixo do peso); de 18,5 a 24,9 (peso adequado); de 25 a 29,9 (sobrepeso); de 30 a 34,9 (obesidade grau I); de 35 a 39,9 (obesidade grau II); e 40 ou mais (obesidade grau III).

### TMB

Equação de Mifflin–St Jeor:

```text
Masculino: 10 × peso + 6,25 × altura − 5 × idade + 5
Feminino:  10 × peso + 6,25 × altura − 5 × idade − 161
```

O resultado é uma estimativa em kcal/dia para o organismo em repouso.

### Salário líquido

```text
Salário líquido = bruto − INSS − IRRF − outros descontos
```

O INSS é calculado progressivamente com as faixas vigentes desde janeiro de 2026. Para o IRRF, o código compara as deduções legais (INSS e dependentes) com o desconto simplificado mensal de R$ 607,20 e usa a opção mais vantajosa. Depois, aplica o redutor criado para os rendimentos de até R$ 7.350,00.

A simulação considera um trabalhador CLT com um único vínculo. Benefícios, pensão, sindicato, múltiplos vínculos, férias, 13º salário e outras regras de folha podem alterar o valor real.

## Estrutura de arquivos

```text
conta-certa/
├── assets/
│   └── favicon.svg
├── css/
│   └── styles.css
├── js/
│   ├── calculations.js
│   └── script.js
├── tests/
│   └── calculations.test.js
├── index.html
├── package.json
└── README.md
```

`calculations.js` contém apenas a lógica matemática. `script.js` cuida dos formulários, validações e resultados mostrados na tela. Essa separação deixa o projeto mais fácil de entender e testar.

## Testes

Com o Node.js instalado, execute na pasta do projeto:

```bash
npm test
```

Os testes conferem exemplos de IMC e TMB, todas as faixas progressivas do INSS, o teto previdenciário e cenários de salário com o redutor do IRRF.

## Publicação no GitHub

1. Entre no GitHub e crie um repositório chamado `conta-certa`.
2. Selecione a visibilidade **Public**.
3. Na pasta deste projeto, execute os comandos abaixo e troque `SEU-USUARIO` pelo seu usuário:

```bash
git init
git add .
git commit -m "Adiciona projeto Conta Certa"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/conta-certa.git
git push -u origin main
```

Para publicar o site, abra **Settings → Pages**, escolha **Deploy from a branch**, selecione a branch `main` e a pasta `/ (root)`. Depois de alguns minutos, o endereço será parecido com:

```text
https://SEU-USUARIO.github.io/conta-certa/
```

Antes de entregar, abra o link do repositório em uma janela anônima. Se ele abrir sem pedir login, o repositório está público. O link que deve ser enviado ao professor é o do repositório; o link do GitHub Pages pode ser enviado como complemento.

## Fontes

- [Organização Mundial da Saúde — classificação do IMC](https://apps.who.int/nutrition/landscape/help.aspx?helpid=420&menu=0)
- [Artigo original da equação de Mifflin–St Jeor](https://pubmed.ncbi.nlm.nih.gov/2305711/)
- [INSS — tabela de contribuição mensal de 2026](https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal)
- [Receita Federal — tabela mensal do IRRF de 2026](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026)
- [Receita Federal — exemplos do redutor da Lei nº 15.270/2025](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/exemplos-de-aplicacao-da-lei-15-270-2025)

## Antes da entrega

- confira os três cálculos no navegador;
- personalize o nome do autor ou da turma, se a instituição exigir;
- envie todos os arquivos para o repositório;
- confirme que o repositório está como **Public**;
- teste o link em uma janela anônima;
- envie o link do repositório dentro do prazo.
