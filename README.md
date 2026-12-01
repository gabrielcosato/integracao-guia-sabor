# 🍽️ Guia Sabor Local

SPA de guia de restaurantes e bares (HTML, CSS e JavaScript puro), criada como trabalho final de **Integração Contínua**. O foco é o processo de CI/CD, não a complexidade da aplicação.

- **Aplicação publicada:** https://gabrielcosato.github.io/integracao-guia-restaurantes/
- **Monitoramento:** aba *Actions* → workflow "Monitoramento"

## A aplicação
Busca por nome/bairro/tipo, filtro por categoria e preço, ordenação, favoritos (salvos no `localStorage`) e espaços reservados para anúncios (monetização prevista, não implementada). Os dados vêm de `src/data/restaurants.json` (sem backend).

```
src/
  index.html, css/styles.css
  js/main.js          # DOM e eventos
  js/lib/filters.js   # lógica pura (testada)
  data/restaurants.json
tests/                # testes automatizados (node:test)
scripts/build.mjs     # gera dist/
.github/workflows/    # ci.yml, security.yml, monitor.yml
```

## Como rodar
```bash
npm install
npm start          # http://localhost:8080
npm run lint
npm test
npm run test:coverage
npm run build      # gera dist/
```

## Estratégia de branches (GitHub Flow)
- `main`: sempre estável e publicada. Protegida: só recebe merge via Pull Request com CI verde.
- `feat/*`, `fix/*`, `ci/*`, `docs/*`: branches curtas criadas a partir da `main`, uma por funcionalidade/mudança.
- Commits no padrão *Conventional Commits* (`feat:`, `fix:`, `ci:`, `docs:`, `test:`).
- Versionamento por tags semânticas (`v0.1.0`, `v1.0.0`).

## Pipeline de CI/CD (`.github/workflows/ci.yml`)
```
Commit/PR → npm ci → Lint → Testes+Cobertura → npm audit → Build → Artefato → Deploy (Pages)
```
| Etapa | Ferramenta | Falha interrompe? |
|---|---|---|
| Dependências | `npm ci` (lockfile) | sim |
| Qualidade | ESLint | sim |
| Testes | `node:test` | sim |
| Cobertura | cobertura nativa do Node, limites 80% linhas/funções, 70% branches | sim |
| Vulnerabilidades | `npm audit --audit-level=high` | sim |
| Build | `scripts/build.mjs` | sim |
| Deploy | GitHub Pages (somente `push` na `main`) | — |

O job `deploy` depende (`needs`) de `build`, que depende de `quality` e `security`: uma versão inválida nunca é publicada.

## Segurança (`.github/workflows/security.yml`)
| Requisito | Ferramenta | Justificativa |
|---|---|---|
| SAST | CodeQL | Nativo do GitHub, gratuito, bom suporte a JavaScript |
| Secret scanning | Gitleaks (histórico completo) | Detecta credenciais em commits antigos também |
| Análise de dependências | `npm audit` + Dependency Review (PRs) | Sem serviço externo; bloqueia dependência vulnerável nova |
| Cadeia de suprimentos | Dependabot (npm e Actions), `npm ci` com lockfile, `permissions` mínimas nos workflows | Atualizações automáticas e builds reproduzíveis |
| Secrets | Nenhum secret no código; deploy usa OIDC/`GITHUB_TOKEN` | Sem credenciais de longa duração |

## Build e artefato
- **Como:** `npm run build` executa `scripts/build.mjs`, que copia `src/` para `dist/` e cria `dist/build-info.json` (commit, data e nº do run).
- **Artefato:** pasta `dist/` (HTML, CSS, JS, JSON de dados e `build-info.json`).
- **Quando:** job `build`, só após lint, testes e segurança passarem.
- **Uso:** enviado como artefato `site-dist` (baixável na aba Actions) e como artefato do Pages, que o job `deploy` publica.

## Monitoramento (`.github/workflows/monitor.yml`)
```
GitHub Actions (cron 30 min) → URL pública → Health check → Sucesso/Falha
```
- Executa a cada 30 minutos, manualmente (`workflow_dispatch`) e após cada deploy.
- Faz `curl` na URL pública, exige **HTTP 200** e que a página contenha o texto "Guia Sabor Local".
- Até 3 tentativas com 10 s de intervalo; se todas falham, o job falha (✗ no histórico) e abre uma **Issue** `incident` (sem duplicar).
- Resultado visível no histórico do Actions e no *summary* de cada execução.
- **CI/CD** valida se uma nova versão pode ser entregue; **monitoramento** verifica se a versão publicada continua no ar.

## Configuração inicial
1. Settings → Pages → Source: **GitHub Actions**.
2. Settings → Branches: proteger `main` exigindo PR e os checks `Qualidade e testes` e `Segurança (dependências)`.
3. (Opcional) Variável de repositório `APP_URL` com a URL pública, se diferente do padrão.
