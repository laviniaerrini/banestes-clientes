# Painel de Clientes

Sistema web para consulta e cadastro de clientes bancários, com suas contas e agências.
Os dados são lidos **em tempo real** de uma planilha do Google, no formato CSV.

**🔗 Acesse online:** https://banestes-clientes-seven.vercel.app

## Funcionalidades

- **Lista de clientes** com os dados mais importantes de cada um (nome, CPF/CNPJ, agência e renda anual).
- **Busca** por nome, nome social, CPF ou CNPJ, ignorando acentos e maiúsculas, com o trecho encontrado grifado.
- **Filtros** por tipo de pessoa (física ou jurídica), estado civil e agência.
- **Paginação** com no máximo 10 clientes por página.
- Busca, filtros e página ficam salvos no endereço (URL): ao abrir um cliente e voltar, a lista continua como estava.
- **Ficha do cliente** com todas as informações, todas as contas bancárias (desenhadas como cartões, com o uso do limite de crédito) e os dados da agência.
- **Cadastro de cliente** com validação (React Hook Form + Zod), máscara de CPF/CNPJ, verificação dos dígitos verificadores e pré-visualização ao vivo. O cliente fica salvo apenas na memória, com id gerado no front-end, e aparece na lista até a página ser recarregada.
- Botão para **ler a planilha novamente** sem recarregar a página.

## Tecnologias

| Tecnologia | Para quê |
|---|---|
| [Vite](https://vite.dev) | Ferramenta de build e servidor de desenvolvimento |
| [React](https://react.dev) | Construção da interface com componentes |
| [TypeScript](https://www.typescriptlang.org) | Tipagem estática dos dados |
| [React Router](https://reactrouter.com) | Navegação entre páginas (SPA) |
| [Papa Parse](https://www.papaparse.com) | Leitura (parsing) do CSV |
| [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) | Formulário e validação |
| CSS Modules | Estilos isolados por componente |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org) 20.19 ou mais recente.

```bash
npm install      # instala as dependências
npm run dev      # roda em http://localhost:5173
npm run build    # verifica os tipos e gera a versão de produção em dist/
npm run lint     # verifica a qualidade do código (oxlint)
```

## Organização do código

```
src/
├── types/      Interfaces Cliente, Conta e Agencia
├── services/   Busca as abas da planilha (fetch + Response.text) e faz o parsing do CSV
├── utils/      Conversão e normalização dos dados, formatação, validações e esquema do formulário
├── context/    Context que guarda os dados e os disponibiliza para todas as telas
├── hooks/      useDados: atalho para acessar o Context
├── components/ Peças reutilizáveis da interface (layout, paginação, cartão de conta...)
└── pages/      Telas: lista, detalhes, cadastro e página não encontrada
```

O fluxo dos dados é: **planilha → `services` (fetch e parsing) → `utils` (conversão e tratamento) → `context` → `pages` → `components`**.

## Tratamento dos dados

Os dados da planilha chegam como texto e podem conter problemas, ou mudar a qualquer momento.
As decisões tomadas foram:

| Situação | Decisão |
|---|---|
| Todos os valores chegam como texto | Conversão para o tipo correto de cada campo (número, data, etc.) |
| CPF/CNPJ sem os zeros à esquerda (a planilha os tratou como número) | Os zeros são recuperados: até 11 dígitos é CPF, de 12 a 14 é CNPJ |
| Colunas extras vazias na planilha | Ignoradas: só os campos das interfaces são lidos |
| RG vazio ou "ISENTO" e nome social vazio | Tratados como "não informado" (campos opcionais) |
| Cliente ligado a uma agência que não existe | O cliente é exibido normalmente, com o aviso "Agência não encontrada" |
| Conta cujo dono não existe | Não é exibida para nenhum cliente |
| Datas no formato `AAAA-MM-DD` | Criadas no fuso local, evitando que apareçam um dia antes |
| Variações de escrita (`"casado"`, `"viuvo"`, `"Poupança"`) | Corrigidas para o valor esperado |
| Linha com valor impossível de entender ou id repetido | A linha é descartada e um aviso aparece no console |

Para sempre ler a versão mais recente da planilha, as requisições usam `cache: "no-store"`.

## Acessibilidade e responsividade

- HTML semântico (`header`, `nav`, `main`, `section`, `fieldset`, listas e listas de definição).
- Todos os campos têm rótulo; erros são ligados aos campos com `aria-invalid` e `aria-describedby`.
- Mensagens dinâmicas (contagem da busca, carregamento, erros) são anunciadas por leitores de tela.
- Navegação completa pelo teclado, com contorno de foco visível e link "Pular para o conteúdo".
- Ao trocar de página, o foco vai para o novo conteúdo.
- Contraste de cores verificado com a ferramenta axe, sem nenhuma violação.
- Respeita a preferência do sistema por menos animações.
- Layout adaptado para celular, tablet e computador.
