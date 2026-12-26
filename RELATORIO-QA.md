# Relatório de Auditoria QA Pré-Upload — Lab. Virtual de Estrutura da Matéria (FCT Unesp)

**Data da auditoria:** 26/12/2026  
**Escopo:** 10 páginas principais na raiz + 9 jogos (`jogo.html`) + 9 simuladores (`index.html` / `thomson.html`) + motores compartilhados (`dados.js`, `arena-combate.js`, `motor-minigame.js`, `mapa-quantico.js`, `sistema-audio.js`, `rodape-global.js`, `linha-do-tempo/`).

---

## Status Geral
**✅ Aprovado com ressalvas (pronto para upload após limpeza das pastas de backup)**

- **Zero links quebrados (404)** entre páginas principais, `dados.js`, `mapa-quantico.js`, `historia-dados.js`, `sistema-audio.js`, imagens (`logo_atomo.png`, `logo-fct-claro.png`, `logo-fct-escuro.png`) e os 18 arquivos de `simulações e jogos/`.
- **Zero referências de produção** apontando para `_prototipos_e_backups\prototipos\` ou `_backup_pre_etapa3\`.
- **Zero `console.log()`** residuais em todo o código de produção.
- **Ressalva operacional:** a validação foi realizada por auditoria estática completa de código, caminhos, sintaxe, tokens de tema e regras responsivas (o ambiente local não permitiu execução de navegador headless). Recomenda-se uma última abertura rápida com **Ctrl + F5** no navegador para confirmar visualmente os 5 jogos com simulador antes do upload definitivo.

---

## 1. Correções Automáticas Aplicadas (Bugs Objetivos e Seguros)

| Arquivo | Correção aplicada | Motivo |
| --- | --- | --- |
| `dados.js` | Preenchido o campo `jogo` para `interferometro-michelson`, `cubo-de-leslie`, `gota-de-oleo-millikan` e `geiger-muller-radiacao` apontando para seus respectivos `simulações e jogos/<pasta>/jogo.html`. | Os 4 campos estavam vazios (`""`), fazendo `experimentos.html` exibir **"Em breve"** onde os jogos já existem e já estavam conectados em `mapa-quantico.js`. |
| `simulações e jogos/cubo-de-leslie/jogo.html` | Adicionados `<script src="../../rodape-global.js"></script>` e `<script src="../../sistema-audio.js"></script>` antes de `</body>`. | Eram os únicos 4 jogos sem rodapé global e sem trilha sonora/SFX, destoando dos outros 5 jogos e dos 9 simuladores. |
| `simulações e jogos/geiger-muller-radiacao/jogo.html` | Adicionados `rodape-global.js` e `sistema-audio.js`. | Mesmo motivo acima (padronização de áudio e rodapé institucional). |
| `simulações e jogos/gota-de-oleo-millikan/jogo.html` | Adicionados `rodape-global.js` e `sistema-audio.js`. | Mesmo motivo acima. |
| `simulações e jogos/michelson/jogo.html` | Adicionados `rodape-global.js` e `sistema-audio.js`. | Mesmo motivo acima. |
| 7 arquivos `jogo.html` (`thomson`, `filtro-wien`, `carga especifica do eletron`, `cubo-de-leslie`, `geiger-muller-radiacao`, `gota-de-oleo-millikan`, `michelson`) | Adicionado `window.addEventListener('storage', ...)` para `lab-tema`. | Padroniza a sincronia ao vivo do tema claro/escuro entre abas abertas em todos os 9 jogos (igual a `planck` e `stefan-boltzmann`). |

---

## 2. Tabela de Testes por Página, Simulador e Jogo

### 2.1 Páginas Principais (Raiz)

| Página | Links / Assets | Console / Sintaxe | Tema (`lab-tema`) | Layout / Observações |
| --- | --- | --- | --- | --- |
| `index.html` | OK (`logo_atomo.png`, `dados.js`, `linha-do-tempo/`, áudio) | OK | OK (`getItem`/`setItem`) | OK — todos os 9 cards sincronizados com `dados.js`. |
| `experimentos.html` | OK (todos os 9 IDs + 9 simuladores + 9 jogos ativos) | OK | OK + sync entre abas | OK — corrigidos os 4 botões que exibiam "Em breve". |
| `mapa-mundos.html` | OK (`mapa-quantico.js` + 9 mundos + Boss Final) | OK | OK | OK — todos os `jogoUrl` e `simuladorUrl` válidos. |
| `historia.html` | OK (`historia-dados.js`, `historia-quiz-dados.js`, 9 links `experimentos.html?id=`) | OK | OK + sync entre abas | OK. |
| `analise-dados.html` | OK (`bancada-relatorio.js`, áudio, rodapé) | OK | OK | OK. |
| `formulario-lab.html` | OK (redireciona para `analise-dados.html#formulas`) | OK | N/A (redirect) | OK — arquivo utilitário de redirecionamento legado. |
| `loja-prof-foton.html` | OK | OK | OK + sync entre abas | OK — texto "Em breve" refere-se apenas a visual futuro de Schrödinger. |
| `mural-insignias.html` | OK (`certificado-png.js`, `sistema-insignias.js`) | OK | OK + sync entre abas | OK — tag "Em breve" refere-se apenas à raridade `futuro`. |
| `validar-certificado.html` | OK (`validador-certificado.js`) | OK | OK | OK. |
| `boss-catastrofe.html` | OK (`boss-catastrofe-dados.js`, `rodape-global.js`) | OK | OK | Protegido (não alterado); gancho futuro de áudio preservado. |

### 2.2 Os 9 Jogos (`simulações e jogos/*/jogo.html`)

| Jogo (`cfg.id`) | Links / Scripts / Imagens | Console / Sintaxe | Tema (`lab-tema`) | Layout V2 / Experimento / Tela Cheia |
| --- | --- | --- | --- | --- |
| `thomson/jogo.html` (`thomson`) | OK (`arena-combate` → `motor-minigame`, áudio, rodapé) | OK | OK + sync | OK — canvas estático `960×520` (`275px`/`340px`), grade `2×2` em previsão, `Ajudas` na esquerda. |
| `filtro-wien/jogo.html` (`filtro-wien`) | OK | OK | OK + sync | OK — canvas estático `960×520` (`275px`/`340px`), grade `2×2` em previsão, `Ajudas` na esquerda. |
| `planck/jogo.html` (`planck`) | OK | OK | OK + sync | OK — colapso corrigido (`width: 100%`, `210–285px`, piso JS `180px`), filtros `4×2`, `Ajudas` na esquerda. |
| `carga especifica do eletron/jogo.html` (`carga-especifica`) | OK | OK | OK + sync | OK — colapso corrigido (`width: 100%`, `235–325px`, piso JS `210px`), sliders `2` colunas, `Ajudas` na esquerda. |
| `stefan-boltzmann/jogo.html` (`stefan-boltzmann`) | OK | OK | OK + sync | OK — `width: 100%` (`210–305px`), `.rodape` estático em fullscreen, controles `2` colunas, `Ajudas` na esquerda. |
| `cubo-de-leslie/jogo.html` (`cubo-de-leslie`) | OK *(corrigido: áudio + rodapé)* | OK | OK + sync | OK — 9 missões quiz, HUD V2 global, fullscreen com aviso Prof. Fóton. |
| `geiger-muller-radiacao/jogo.html` (`geiger-muller-radiacao`) | OK *(corrigido: áudio + rodapé)* | OK | OK + sync | OK — 9 missões quiz, HUD V2 global, fullscreen com aviso Prof. Fóton. |
| `gota-de-oleo-millikan/jogo.html` (`gota-de-oleo-millikan`) | OK *(corrigido: áudio + rodapé)* | OK | OK + sync | OK — 9 missões quiz, HUD V2 global, fullscreen com aviso Prof. Fóton. |
| `michelson/jogo.html` (`michelson`) | OK *(corrigido: áudio + rodapé)* | OK | OK + sync | OK — 9 missões quiz, HUD V2 global, fullscreen com aviso Prof. Fóton. |

### 2.3 Os 9 Simuladores (`simulações e jogos/*/index.html` e `thomson.html`)

| Simulador | Links / Assets | Console / Sintaxe | Tema (`lab-tema`) | Observações |
| --- | --- | --- | --- | --- |
| `thomson/thomson.html` | OK | OK | OK + sync | OK. |
| `filtro-wien/index.html` | OK | OK | OK + sync | OK. |
| `carga especifica do eletron/index.html` | OK | OK | OK + sync | OK. |
| `planck/index.html` | OK | OK | OK + sync | OK. |
| `stefan-boltzmann/index.html` | OK | OK | OK + sync | OK. |
| `cubo-de-leslie/index.html` *(colega)* | OK | OK | OK + sync | Intocado conforme regra. |
| `geiger-muller-radiacao/index.html` *(colega)* | OK | OK | OK + sync | Intocado conforme regra. |
| `gota-de-oleo-millikan/index.html` *(colega)* | OK | OK | OK + sync | Intocado conforme regra. |
| `michelson/index.html` *(colega)* | OK | OK | OK + sync | Intocado conforme regra. |

### 2.4 Assets de Áudio (`sistema-audio.js` × `Musicas/`)
Todas as **9 faixas** declaradas em `CATALOGO_AUDIO` existem com grafia idêntica na pasta `Musicas/` (incluindo o espaço duplo em `Fases dos jogos -  8bitDungeonBoss.mp3`, codificado corretamente via `encodeURIComponent`).

---

## 3. Checklist Final para o Momento do Upload

1. **Não subir para o servidor** as pastas locais de segurança `_backup_pre_etapa3/` e `_prototipos_e_backups/` nem os arquivos internos `README-MANUTENCAO.md` e `RELATORIO-QA.md` (mantidos localmente apenas para seu histórico/backup).
2. **`boss-catastrofe.html`** permaneceu intocado (arquivo protegido); quando quiser escolher e conectar a trilha dedicada do chefe final, basta adicionar `<script src="sistema-audio.js"></script>` e o atributo `data-audio-cena`.
3. **Pós-deploy**: validar rapidamente que o servidor web preserva URLs UTF-8 com espaços e acentos (`simulações e jogos/`, `carga especifica do eletron/`).
