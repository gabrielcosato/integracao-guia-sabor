# 🍽️ Guia Sabor Local

[![CI/CD](https://github.com/gabrielcosato/integracao-guia-sabor/actions/workflows/ci.yml/badge.svg)](https://github.com/gabrielcosato/integracao-guia-sabor/actions/workflows/ci.yml)
[![Segurança](https://github.com/gabrielcosato/integracao-guia-sabor/actions/workflows/security.yml/badge.svg)](https://github.com/gabrielcosato/integracao-guia-sabor/actions/workflows/security.yml)
[![Monitoramento](https://github.com/gabrielcosato/integracao-guia-sabor/actions/workflows/monitor.yml/badge.svg)](https://github.com/gabrielcosato/integracao-guia-sabor/actions/workflows/monitor.yml)

| | |
|---|---|
| **Aplicação publicada** | https://gabrielcosato.github.io/integracao-guia-sabor/ |
| **Repositório** | https://github.com/gabrielcosato/integracao-guia-sabor |
| **Vídeo de apresentação** | _(inserir o link)_ |
| **Disciplina** | Integração Contínua (trabalho final) |
| **Autor** | Gabriel Cosato |

---

## 1. Sobre o projeto

O **Guia Sabor Local** é uma Single Page Application (SPA) de guia de restaurantes e bares, criada como trabalho final da disciplina de Integração Contínua.

O objetivo não é a complexidade da aplicação, e sim a **qualidade do processo** que a cerca: versionamento com branches e Pull Requests, pipeline de CI/CD no GitHub Actions, testes, lint, análise estática, segurança da cadeia de suprimentos, build com artefato, deploy automatizado e monitoramento da aplicação publicada.

## 2. Serviço proposto

Um guia para o usuário encontrar onde comer na cidade, filtrando por tipo de cozinha, bairro e faixa de preço, e guardando seus lugares favoritos.

**Potencial de monetização (previsto, não implementado):** a interface já reserva dois espaços para anúncios e conteúdo patrocinado (topo e rodapé da listagem), como em um guia real mantido por publicidade de estabelecimentos.

## 3. Funcionalidades

- Busca por nome, bairro ou categoria (ignora acentos e maiúsculas).
- Filtro por categoria e por preço máximo (`$`, `$$`, `$$$`).
- Ordenação por melhor avaliação, nome (A–Z) ou menor preço.
- Favoritos, salvos no `localStorage` do navegador, com filtro "Só favoritos".
- Contador de resultados, mensagem de lista vazia e mensagem de erro caso os dados não carreguem.
- Espaços reservados para anúncios.

## 4. Tecnologias utilizadas

| Área | Tecnologia |
|---|---|
| Front-end | HTML5, CSS3 e JavaScript puro (módulos ES), sem frameworks |
| Dados | Arquivo JSON estático (`src/data/restaurants.json`), sem backend |
| Testes | `node:test` (executor nativo do Node.js) com cobertura nativa |
| Lint | ESLint |
| Análise estática / SAST | CodeQL e SonarQube Cloud |
| Segurança | `npm audit`, Dependency Review, Dependabot, Gitleaks |
| CI/CD | GitHub Actions |
| Hospedagem | GitHub Pages |
| Monitoramento | GitHub Actions com execução agendada |

## 5. Arquitetura da aplicação

A aplicação roda inteira no navegador. Os dados são carregados com `fetch` de um JSON estático e toda a filtragem acontece no cliente.

```
src/
├── index.html               # página única
├── css/styles.css           # estilos
├── data/restaurants.json    # fonte de dados (mock)
└── js/
    ├── main.js              # interface: DOM, eventos e favoritos
    └── lib/filters.js       # lógica pura (filtrar, ordenar, favoritar), testada
tests/filters.test.js        # testes automatizados da lógica
scripts/build.mjs            # gera o artefato dist/
scripts/serve.mjs            # servidor local de desenvolvimento
.github/workflows/           # ci.yml, security.yml, monitor.yml
```

A lógica de negócio foi isolada em `lib/filters.js`, sem depender do DOM, o que permite testá-la de forma simples e determinística.

### Como executar localmente

Requer Node.js 22 ou superior.

```bash
npm install
npm start            # http://localhost:8080
npm run lint
npm test
npm run test:coverage
npm run build        # gera dist/
```

> A página precisa ser servida por HTTP (`npm start`), pois usa módulos ES e `fetch`. Abri-la direto pelo arquivo (`file://`) não funciona.

## 6. Estratégia de branches e versionamento

Foi adotado o **GitHub Flow**, por ser simples e adequado a um projeto individual com deploy contínuo:

- **`main`**: sempre estável e publicada. É protegida por *ruleset* (ver seção 10): ninguém grava direto nela.
- **Branches curtas** criadas a partir da `main`, uma por mudança, com prefixo que indica o tipo: `feat/`, `fix/`, `ci/`, `docs/`.
- **Pull Request** para cada branch, com o pipeline rodando; o merge só é liberado com os checks obrigatórios verdes.
- **Commits** no padrão *Conventional Commits* (`feat:`, `fix:`, `ci:`, `test:`, `docs:`, `chore:`).
- **Versionamento semântico** por tags (`v1.0.0`).
- Branches do Dependabot (`dependabot/...`) geram PRs automáticos de atualização de dependências.

Branches usadas no desenvolvimento: `feat/spa`, `feat/testes-lint-build`, `ci/pipeline`, `ci/seguranca`, `fix/demo-falha`, `ci/monitoramento`, `docs/readme-final`, entre outras.

**Regras de proteção da `main`** (*Settings → Rules → Rulesets*):

- exigir Pull Request antes do merge;
- exigir os checks **Qualidade e testes** e **Segurança (dependências)**;
- bloquear *force push* e exclusão da branch.

## 7. Pipeline CI/CD

Arquivo: [`.github/workflows/ci.yml`](.github/workflows/ci.yml). Dispara em **push** e **Pull Request** para a `main`.

```mermaid
flowchart LR
    A[Commit / PR] --> B[Dependências<br/>npm ci]
    B --> C[Qualidade<br/>ESLint]
    C --> D[Testes +<br/>cobertura]
    B --> E[Segurança<br/>npm audit]
    D --> F[Build<br/>dist/]
    E --> F
    F --> G[Artefato]
    G --> H[Deploy<br/>GitHub Pages]
    H --> I[Aplicação<br/>publicada]
    I -.-> J[Monitoramento<br/>agendado]
```

| Job | O que faz | Interrompe o pipeline? |
|---|---|---|
| `quality` | `npm ci`, ESLint, testes com cobertura mínima | Sim |
| `security` | `npm ci` e `npm audit --audit-level=high` | Sim |
| `build` | Gera `dist/` e publica o artefato (`needs: quality, security`) | Sim |
| `deploy` | Publica no GitHub Pages (`needs: build`), somente em push na `main` | — |

Como o `build` depende de `quality` e `security`, e o `deploy` depende do `build`, **uma versão inválida nunca é publicada**. Em Pull Requests o deploy é pulado (*skipped*) de propósito.

O pipeline usa `concurrency` (cancela execuções antigas da mesma branch) e `permissions` mínimas.

## 8. Testes automatizados

- **Ferramenta:** `node:test`, executor nativo do Node.js, sem dependência extra.
- **Arquivo:** `tests/filters.test.js`, com 8 testes sobre a lógica de `lib/filters.js`: normalização de texto, filtros (busca, categoria, preço, favoritos), ordenação sem mutar a lista original, categorias únicas, rótulo de preço e alternância de favoritos.
- **Cobertura:** medida pelo recurso nativo do Node (`--experimental-test-coverage`), restrita a `src/js/lib/`. Limites mínimos que **fazem o pipeline falhar**: 80% de linhas, 80% de funções e 70% de ramos. Resultado atual: 100% de linhas e funções e 94% de ramos.
- **Escopo:** o `main.js` (ligação com o DOM) não tem testes automatizados; a lógica de negócio que ele usa está toda em `lib/filters.js`.

```bash
npm test               # executa os testes
npm run test:coverage  # testes + verificação dos limites de cobertura
```

## 9. Qualidade de código

| Mecanismo | Ferramenta | Onde roda |
|---|---|---|
| Lint | ESLint (`eqeqeq`, `no-var`, `prefer-const` e regras recomendadas) | Job `quality` |
| Análise estática | CodeQL | Workflow de segurança |
| Análise estática contínua | SonarQube Cloud (análise automática) | A cada merge na `main` |
| Critério automatizado de qualidade | Cobertura mínima + falha do lint | Job `quality` |

**SonarQube Cloud:** foi usado como painel complementar, em modo de análise automática (não é uma etapa do pipeline). Ele apontou problemas que foram corrigidos:

- caminho de arquivo montado a partir da URL no `scripts/serve.mjs` (*path traversal*): corrigido com uma lista de arquivos permitidos;
- Promise sem `await` na inicialização do `main.js`: corrigida;
- `npm ci` sem `--ignore-scripts` nos workflows: corrigido;
- Action de terceiros (`gitleaks-action`) referenciada por tag: fixada pelo hash do commit.

Após as correções, o painel mostra **Quality Gate aprovado**, 0 issues, nota A em segurança e 0% de duplicação.

## 10. Segurança

Workflow: [`.github/workflows/security.yml`](.github/workflows/security.yml) e etapas do `ci.yml`.

| Requisito | Ferramenta | Justificativa |
|---|---|---|
| SAST | **CodeQL** | Nativo do GitHub, gratuito para repositórios públicos, com bom suporte a JavaScript |
| Secret scanning | **Gitleaks** (histórico completo, `fetch-depth: 0`) | Detecta credenciais também em commits antigos |
| Análise de dependências / vulnerabilidades | **`npm audit`** (falha em severidade alta ou crítica) | Sem serviço externo, roda em todo PR |
| Dependências novas em PR | **Dependency Review** | Bloqueia PR que introduza dependência vulnerável |
| Cadeia de suprimentos | **Dependabot** (npm e GitHub Actions), `npm ci` com `package-lock.json`, `--ignore-scripts`, Actions de terceiros fixadas por hash | Atualizações automáticas, builds reproduzíveis e sem execução de scripts de pacotes |
| Secrets e variáveis | `GITHUB_TOKEN` automático e OIDC (`id-token`) no deploy; variável opcional `APP_URL` | Nenhuma credencial de longa duração |
| Ausência de credenciais no código | Gitleaks + `.gitignore` (`.env`) | Nenhum secret versionado |
| Permissões mínimas | `permissions: contents: read` nos workflows; escrita só onde necessário | Reduz o impacto de um workflow comprometido |
| Proteção da `main` | Ruleset: PR obrigatório, checks obrigatórios, sem force push | Impede publicar sem validação |

## 11. Build e artefatos

- **Como o build é feito:** `npm run build` executa `scripts/build.mjs`, que apaga `dist/`, copia `src/` para `dist/` e gera `dist/build-info.json` com o commit, a data e o número da execução (rastreabilidade).
- **Arquivos do artefato:** `index.html`, `css/styles.css`, `js/main.js`, `js/lib/filters.js`, `data/restaurants.json` e `build-info.json`.
- **Em que etapa é produzido:** job `build`, só depois de `quality` e `security` passarem.
- **Como é usado na publicação:** o job `build` envia `dist/` como artefato `site-dist` (baixável na aba *Actions*) e, em push na `main`, também como artefato do GitHub Pages. O job `deploy` publica exatamente esse artefato, sem reconstruir nada.

## 12. Deploy

- **Hospedagem:** GitHub Pages, com *Source: GitHub Actions*.
- **Automação:** o deploy faz parte do pipeline (job `deploy`, ação `actions/deploy-pages`) e roda a cada push na `main` após o `build`.
- **Ambiente:** `github-pages`, com a URL publicada exibida no resumo da execução.
- **URL:** https://gabrielcosato.github.io/integracao-guia-sabor/

## 13. Monitoramento e observabilidade

Workflow: [`.github/workflows/monitor.yml`](.github/workflows/monitor.yml).

```
GitHub Actions → Aplicação publicada → Health Check → Sucesso / Falha
```

- **Quando executa:** a cada 30 minutos (`cron`), manualmente (`workflow_dispatch`) e após cada execução do CI/CD na `main` (`workflow_run`).
- **O que verifica:** faz `curl` na URL pública, exige **HTTP 200** e que o HTML contenha o texto esperado ("Guia Sabor Local"), garantindo que a página está no ar e com o conteúdo certo, não apenas respondendo.
- **Novas tentativas:** até 3 tentativas, com 10 segundos de intervalo, para evitar falso alarme por instabilidade momentânea.
- **Como identifica disponível ou indisponível:** se alguma tentativa retorna 200 com o conteúdo esperado, o job termina com sucesso (✓) e registra "✅ Aplicação DISPONÍVEL" no resumo. Se as 3 falham, o job falha (✗), registra "❌ Aplicação INDISPONÍVEL" com o último código HTTP e **abre automaticamente uma Issue** com o rótulo `incident` (sem duplicar se já houver uma aberta).
- **Histórico:** cada verificação fica registrada no histórico do GitHub Actions.

**Duas responsabilidades distintas:** o **CI/CD** verifica se uma nova versão pode ser validada e entregue; o **monitoramento** verifica se a versão já publicada continua disponível.

## 14. Docker (opcional)

Não implementado nesta entrega. O requisito é opcional e o foco foi concluir com qualidade o pipeline obrigatório, o que já inclui testes, segurança, build, deploy e monitoramento.

## 15. Evidências

> Os prints ficam em `docs/evidencias/`. Substitua cada legenda pela imagem correspondente.

| # | Evidência | Arquivo |
|---|---|---|
| 1 | Aplicação publicada e funcionando | ![app](docs/evidencias/01-aplicacao-publicada.png) |
| 2 | Pipeline completo verde (Qualidade → Segurança → Build → Deploy) | ![pipeline](docs/evidencias/02-pipeline-verde.png) |
| 3 | Falha proposital no lint (`eqeqeq`) interrompendo o pipeline; Build e Deploy não executados | ![falha](docs/evidencias/03-falha-lint.png) |
| 4 | Pull Request com todos os checks aprovados | ![pr](docs/evidencias/04-pr-checks.png) |
| 5 | Push direto na `main` recusado pelo ruleset (`GH013`) | ![ruleset](docs/evidencias/05-push-bloqueado.png) |
| 6 | Cobertura de testes no log do job `quality` | ![cobertura](docs/evidencias/06-cobertura.png) |
| 7 | Artefato `site-dist` na execução | ![artefato](docs/evidencias/07-artefato.png) |
| 8 | CodeQL e Gitleaks aprovados | ![seguranca](docs/evidencias/08-codeql-gitleaks.png) |
| 9 | PRs do Dependabot e atualização barrada por incompatibilidade (`ERESOLVE`) | ![dependabot](docs/evidencias/09-dependabot.png) |
| 10 | SonarQube Cloud: alertas encontrados (antes) | ![sonar antes](docs/evidencias/10-sonar-antes.png) |
| 11 | SonarQube Cloud: Quality Gate aprovado (depois) | ![sonar depois](docs/evidencias/11-sonar-depois.png) |
| 12 | Monitoramento: execução com sucesso ("DISPONÍVEL") | ![monitor ok](docs/evidencias/12-monitor-sucesso.png) |
| 13 | Monitoramento: falha provocada e Issue `incident` aberta | ![monitor falha](docs/evidencias/13-monitor-falha.png) |

**Histórico:** o histórico de commits, branches e Pull Requests do repositório documenta a evolução do projeto, e a tag `v1.0.0` marca a primeira versão publicada.

---

## Configuração inicial do repositório

1. *Settings → Pages → Source:* **GitHub Actions**.
2. *Settings → Rules → Rulesets:* proteger a `main` (PR obrigatório e os checks `Qualidade e testes` e `Segurança (dependências)`).
3. *Settings → Advanced Security:* ativar **Dependency graph** e **Dependabot alerts** (necessário para o Dependency Review).
4. (Opcional) Variável de repositório `APP_URL`, se a URL pública for diferente da padrão.
