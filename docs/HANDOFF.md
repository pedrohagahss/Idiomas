# HANDOFF — Estado do projeto (fonte da verdade do progresso)

**Última sessão:** 2026-12-08 · Claude — **v22: auto play no imersivo** (botão AUTO; `setAuto/autoArm` em `immersive.js`: avança quando o áudio da fala termina, 3,2 s na abertura do capítulo, 6 s na tela de palavras; gravar ou voltar pausa o temporizador; preferência salva em `imAuto`). — Antes: **v21 (correções do teste no celular):** (1) som ambiente alto demais → `ambient.js` passa cada faixa por um GainNode do Web Audio (`graph/setVol/vol`; o iOS ignora `audio.volume`), volumes do imersivo reduzidos a ~45% e `duckLevel` 0,025; (2) toque no imersivo → `immersive.tap()`: acha balão/palavra pelo retângulo na tela (elementos 3D têm `pointer-events: none`), terço esquerdo = voltar, resto = avançar; na tela de palavras e no fim o cenário não avança (só botões); cartões capturam o toque; ‹ no início do capítulo volta à última fala do anterior. — Antes: **v20 publicada: recorte avançado das camadas + foco/desfoque.** `tools/make_parallax.py`: (a) personagem recortado com **BiRefNet** (`--model birefnet-general-lite`, via rembg) em vez do isnet; (b) **contorno vetorial** (`vector_alpha`: traça o contorno, suaviza a curva e redesenha com antisserrilhado 4×; camadas recortadas saem em 1,5× — `--scale`); (c) planos do cenário encaixados nos traços (superpixels SLIC) só onde há degrau real de profundidade — superfície contínua tem corte suave e mantém os pixels reais por baixo; (d) atrás de personagens/objetos a imagem é reconstruída com **LaMa** (`--lama big-lama.pt`, precisa de `torch`; link no `--help`) com leve desfoque gaussiano crescente. Comando usado: `python tools/make_parallax.py --depth-model da2s.onnx --lama big-lama.pt --all` (~17 min em CPU; ~8 GB de RAM). Motor imersivo: `setFocus/focusFor` — quem fala fica nítido e os planos distantes desfocam (`filter: blur`, até 3,2 px; `fala.focus` força a profundidade); intro e palavras = tudo nítido. — Antes: **v19 publicada: modo imersivo com biblioteca de histórias, lenda « La Chasse-galerie », vozes por personagem e som ambiente.** (1) Ao entrar no imersivo abre a **biblioteca** (`showLibrary`): escolher história, continuar/recomeçar; posição salva por história em `imPos`. (2) **« La Chasse-galerie »** (lenda quebequense, 8 capítulos, 72 falas, começo-meio-fim + nota cultural no final) é a história-modelo: **copie o formato dela** em `IM_STORIES` para as próximas (uma lenda/história real por localidade). Campos novos (documentados no cabeçalho de `immersive_data.js`): `cam` [x,y,zoom] por cena/fala (enquadramento = quadro da HQ), `heads` por cena, `tone`, `snow`, `fx` (shake/flash/rouge), `prop` (clocher/yeux), `words`, balão `devil`, `end_fr/end_pt`, `amb` no cenário. (3) **Vozes**: `tools/make_im_voices.py` (Piper offline; modelos no GitHub Releases do sherpa-onnx — ver cabeçalho) gera `assets/audio/im/<QUEM>_<hash>.mp3` + `app/js/immersive_audio.js` (GERADO); cada personagem tem voz/tom próprios (tabela `VOICES`). **Ao mudar qualquer fala do imersivo, rodar o script de novo.** O serviço Edge-TTS usado no modo clássico é bloqueado no ambiente de nuvem. (4) **Som ambiente** no imersivo: `ambientEngine.setEnvironment(id, camadas)` com `duckLevel` (fundo continua baixo sob a voz), botão 🎧; fades do `ambient.js` corrigidos (um por faixa). Pendente: ouvir no aparelho real (as vozes não foram auditadas por ouvido humano), novas ilustrações. — Antes: **v18 publicada: dois modos na abertura + modo imersivo 3D.** Ao abrir, `showModeChooser()` (em `app/js/immersive.js`) oferece **Modo clássico** (tudo como era) e **Modo imersivo 3D (experimental)**; botão «🌀 Trocar modo» na capa. Imersivo = motor `immersive.js` + dados `immersive_data.js` (`IM_CAST`, `IM_SETS` com posição das cabeças por cenário, `IM_STORIES`): cena em CSS 3D real (perspective + translateZ por plano, girar com sensor/arrasto, laterais espelhadas), imagem primeiro, depois **balões de HQ um a um dentro do cenário** (tipos `say/shout/think/whisper/robot/caption/sfx`, rabicho apontando para quem fala), 1 frase curta por balão, tradução opcional, ouvir/gravar, e ao fim de cada cena as palavras do cenário flutuando + «MOT TROUVÉ». História inédita **« Le Signal »** (15 cenas, ~110 falas, Pedro + IA Lumi). Nova história = só dados em `IM_STORIES`. **Camadas refeitas**: `make_parallax.py` agora preenche atrás dos planos por **reflexão espelhada** da textura vizinha (sumiram halos-fantasma, franja clara e blocos); todas as 15 regeneradas. Limites: ilustrações originais inalteradas (sem gerador de imagem neste ambiente; semelhança com o Pedro real depende de novas artes); não testado em aparelho real. — Antes: **v17 publicada: cenários em planos 3D.** `tools/make_parallax.py` foi reescrito: usa mapa de profundidade (Depth Anything v2 small ONNX, baixado do GitHub Releases — ver cabeçalho do script) + rembg para fatiar cada ilustração em fundo + planos do cenário + personagem (4 camadas; 9 no estúdio com hologramas), cada plano com sobra reconstruída sob os da frente. `--all` regenera tudo e **reescreve `app/js/parallax_manifest.js` (arquivo gerado; camadas têm `z` 0–1)**. `parallax.js`: deslocamento/escala por `z`, `enableDrag`, `layerAt`, `onReady/onFrame`. Ambiente (`environment.js`): cartão inclina em 3D, arrastar para olhar em volta, pontos presos ao plano do objeto; posições de rótulos corrigidas em 7 cenários. Limites: reconstrução por inpainting simples (sem modelo generativo; huggingface bloqueado no ambiente de nuvem) e ilustrações originais inalteradas. — Antes: **v16 (correção): livros abriam vazios no celular** porque só `main.js` tinha `?v=`; os outros módulos ficavam em cache antigo e se misturavam com os novos. Agora `app/index.html` gera um **mapa de importação** que põe `?v=APP_VERSION` em TODOS os módulos — ao publicar, trocar `APP_VERSION` (e o `?v=` do `styles.css` e do `index.html` da raiz); **módulo novo em `app/js/` precisa entrar na lista `MODULES`**. Parallax/ambiente ficaram em try/catch para nunca impedir a cena. — Antes: **v15 publicada.** (1) Parallax segue o CELULAR (`deviceorientation`; balanço automático só como reserva quando não há sensor nem mouse; iOS pede permissão no 1º toque). (2) Parallax em todas as ilustrações usadas: `parallax_manifest.js` mapeia cada caminho (arquivos duplicados compartilham camadas); `make_parallax.py` descarta fragmentos soltos do recorte (`fg_max` no JSON de regiões). (3) **Ambientes interativos**: `app/js/environments_data.js` (dados: 15 cenários, 6–7 objetos com palavra + frase FR/PT e posição em px) + `app/js/environment.js` (motor: Explorer → toca os pontos e ouve; «Où est… ?» → achar o objeto pedido; estrelas e recorde em `progress.envs`). Abre sozinho ao avançar da 1ª cena de cada cenário ainda não visitado (pulável) e pelo botão 🧭 Explorar. Voz dos ambientes = Web Speech (frases sem MP3 em cache). Testes Playwright no scratchpad (não versionados). Pendente: teste em aparelho real (sensor/iOS). — Antes: **v14 publicada: hologramas em camadas próprias no parallax.** `tools/parallax_regions/<nome>.json` guarda os contornos (px da imagem original) de cada elemento extra; `make_parallax.py` recorta cada um em `<nome>_<camada>.webp` e os apaga da base (inpainting). O manifesto virou lista de N camadas (`kind` bg/fg/holo, `depth`, `float`, `front`) e o motor é genérico; hologramas pulsam e flutuam sozinhos. Cena 1: 7 camadas (5 de hologramas). Obs.: no celular, os painéis sobre a jaqueta ficam atrás da caixa de texto; os visíveis são os dois do alto. — Antes: **v13 publicada no GitHub Pages** (`main`; v9 guardada em `backup/v9-publicada`). **Teste de parallax 3D na imagem da cena 1** (`assets/img/p1_1.png`, usada por 13 cenas): `tools/make_parallax.py` (roda FORA do app; precisa de `rembg onnxruntime opencv-python-headless pillow numpy`) recorta o personagem com o modelo isnet-general-use e reconstrói o fundo por inpainting → `assets/img/layers/<nome>_fg.webp` + `<nome>_bg.jpg` (~150 KB cada). `app/js/parallax_manifest.js` (dados: imagem → camadas) e `app/js/parallax.js` (motor): camadas movem em sentidos opostos pela inclinação do celular (`deviceorientation`; no iOS pede permissão no 1º toque em `openWorkAt`), pelo mouse, ou num balanço automático lento; respeita `prefers-reduced-motion`; se uma camada falhar, volta à ilustração plana. O app tem só **14 imagens distintas para 308 cenas** — faltam 13 imagens para cobrir tudo (rodar o script em cada uma e registrar no manifesto). Anteriores nesta leva: v12 Défi (jogo de 7 rodadas), v11 redesenho da leitura, v10 correção de gravação. Testado em Chromium 390×844; **falta teste em celular real** (sensor de movimento só existe lá).
**Próxima tarefa:** Validar em aparelho real (Safari iOS e Chrome Android) o reconhecimento de fala e o modo "só transcrição"; publicar a v8 no GitHub Pages (merge do branch `claude/busy-fermi-wt121b` em `main`). Pendência conhecida: `tools/serve.mjs` tem caminho Windows fixo e não roda em Linux (use `python3 -m http.server 5173`).

## Como continuar (para o próximo modelo)
1. Leia `AGENTS.md` (regras) — contém as regras do usuário (PT-BR, opções numeradas, voz Piper).
2. Para testar o app web: execute `node tools/serve.mjs 5173` e acesse http://localhost:5173/app/ (ou via Cloudflare Tunnel ativo).
3. Validação de dados: execute `node tools/validate.mjs` `node tools/test_scoring.mjs`, `node tools/test_flashcards.mjs` e `node tools/test_games.mjs`

### Índice do texto-fonte (`content/fr/partie_01/_source/manual_original.md`, 303 linhas)
| Seção | Linhas |
|---|---|
| 1. Cadre pédagogique + payload exemplo | 5–43 |
| Chapitre 1 (✅ convertido) | 44–122 |
| Chapitre 2 — Routine / pronominaux / prendre (✅ convertido) | 123–186 |
| Chapitre 3 — Design 3D / SAGA / passé composé (✅ convertido) | 187–235 |
| Chapitre 4 — JT Seu Carro PE / ConsutIA / connecteurs (✅ convertido) | 236–275 |
| 6. Spécifications techniques (→ `module.json`) (✅ integrado) | 276–303 |

---

## Fase 1 — Arquitetura e registro ✅
- [x] T1.1 Estrutura de pastas + `AGENTS.md`
- [x] T1.2 `docs/ARQUITETURA.md` (schema, engine, fases)
- [x] T1.3 Manual original salvo intacto em `_source/manual_original.md`
- [x] T1.4 `module.json` (métricas, vocabulário, lista de capítulos)
- [x] T1.5 `chap_01.json` MODELO-OURO (3 painéis, breath groups, IPA revisado, quizzes, gramática, exercícios, vocabulário)
- [x] T1.6 `tools/validate.mjs` testado (0 erros)
- [x] T1.7 `docs/ERRATA.md` com correções pedagógicas do manual

## Fase 2 — Conversão de conteúdo ✅
- [x] T2.1 `chap_02.json` (vinhetas 2.1, 2.2; gramática: pronominais + prendre; exercício múltipla escolha com `options`) — ERRATA Cap. 2 aplicada
- [x] T2.2 `chap_03.json` (vinhetas 3.1, 3.2; marcos 2006–2016 em `context.bullets_fr`; gramática passé composé + tabela de particípios) — ERRATA Cap. 3 aplicada + exercício extra fill_in_the_blank
- [x] T2.3 `chap_04.json` (vinhetas 4.1, 4.2; conectores grâce à / afin de / en tant que como `grammar`; exercício múltipla escolha de conectores) — ERRATA Cap. 4 aplicada
- [x] T2.4 `node tools/validate.mjs` → 0 erros, 0 avisos

## Fase 3 — Engine web mínima (`app/`) ✅
- [x] T3.1 `app/index.html` + `styles.css` (layout HQ mobile-first, balão, painel IPA, toggle PT)
- [x] T3.2 `js/loader.js` (fetch `../content/fr/partie_01/module.json` e capítulos) + `js/main.js` (rota hash `#/chap_01/p1_1`, menu de capítulos)
- [x] T3.3 `js/comic.js` (renderiza cena/painel, SVG estilizado dinâmico com retícula BD, navegação ◀ ▶)
- [x] T3.4 `js/audio.js` (loop breath-group com `speechSynthesis` fr-FR, barra "Sua vez!" durante `pause_ms`, botões ▶ 🐢 🔁)
- [x] T3.5 `js/quiz.js` (fill_in_the_blank / multiple_choice com opções embaralhadas, feedback + `explanation_pt`; modais de `grammar` e `exercises`)
- [x] T3.6 Teste ao vivo: servidor leve `tools/serve.mjs` testado com retorno HTTP 200 em todas as rotas estáticas

## Fase 4 — Treino oral e gamificação ✅
- [x] T4.1 `js/speech.js`: MediaRecorder (gravar/ouvir a si mesmo) + SpeechRecognition fr-FR + score Levenshtein por palavra vs `pronunciation_accuracy_threshold`; fallback autoavaliação
- [x] T4.2 Exercício `audio_recording` (script completo em cada capítulo)
- [x] T4.3 `js/progress.js`: XP (+10 ouvir, +20 repetição aprovada, +15 quiz, +50 capítulo), streak diário; `localStorage` `hq_fr_progress_v1`; barra de progresso no topo
- [x] T4.4 Modais de vocabulário e exercícios práticos com reprodução de áudio palavra por palavra

## Fase 4.5 — Persistência e pronúncia v8 ✅
- [x] T4.5 `progress.js` v2 (retomada, cenas, backup) + correção do minigame sem `chapterId`
- [x] T4.6 `scoring.js` + `speech.js` (avaliação honesta, ao vivo, parada automática)
- [x] T4.7 Fluxo sem fala automática após acerto; "Próxima ▶"; pré-carregamento
- [x] T4.9 Flashcards Révision (fim de capítulo + revisão do dia, repetição espaçada)
- [x] T4.10 Link de progresso pelo WhatsApp (`#p=`), com fusão de progresso
- [x] T4.11 Correção de gravação/Minha voz + modos de gravação (v10)
- [x] T4.12 Redesenho de usabilidade v11 (barra de ações, balão, topo, capa)
- [x] T4.13 Défi: treino em formato de jogo (7 rodadas, pontos, combo, estrelas, recorde)
- [ ] T4.8 Teste em aparelho real (iOS Safari / Android Chrome)

## Fase 5 — Mídia (Ilustrações finais e áudio)
- [x] T5.0 Teste de parallax 3D na cena 1 (recorte + camadas + motor)
- [x] T5.0c Hologramas como camadas próprias na cena 1 (v14)
- [x] T5.0b Parallax em todas as ilustrações usadas (v15)
- [x] T5.0e Cenários em planos 3D por profundidade + ambiente arrastável (v17)
- [x] T5.0f Escolha de modo na abertura + modo imersivo 3D com balões de HQ e história « Le Signal »; camadas sem defeitos (v18)
- [x] T5.0g Imersivo: biblioteca de histórias, « La Chasse-galerie », vozes Piper por personagem, som ambiente (v19)
- [x] T5.0h Camadas: BiRefNet + contorno vetorial + LaMa; foco/desfoque por profundidade no imersivo (v20)
- [x] T5.0d Ambientes interativos em francês entre as cenas (v15)
- [ ] T5.1 Gerar ilustrações estilo HQ por painel a partir de `visual_description` (salvar em `assets/img/<panel_id>.png`)
- [ ] T5.2 (Opcional) Áudios fr-FR com Piper local (voz `fr_FR-siwis-medium`) em `assets/audio/<panel_id>_<n>.wav`

## Fase 7 — Outros idiomas (pedido do usuário, não iniciado)
- [ ] Usuário quer espanhol, alemão, italiano, russo e outros em paralelo. Exige: histórias traduzidas por idioma, áudios gerados (edge-tts não é acessível da sessão em nuvem), `lang` do reconhecedor e chave fonética por idioma em `scoring.js`.

## Fase 6 — Próximas partes do manual
- [ ] Criar `content/fr/partie_02/` com o mesmo schema e adicionar o caminho em `PARTS` no validador e no loader.

---
## Decisões registradas
- Sem frameworks pesados (React/Vue/Webpack desnecessários): Vanilla JS ES Modules puro.
- Servidor local sem dependências externas (`tools/serve.mjs`).
- IPA com notação de ligadura `‿` e pausas de respiração ativas `|` e `‖`.
