Crie um Reels animado de curiosidade/gatilho. Argumentos: $ARGUMENTS (empresa e, opcionalmente, tema).

1. Siga o CLAUDE.md: leia perfil, arquivo da empresa e histórico.
2. Se não houver tema, escolha um da lista "Ideias de vídeos de curiosidade" da empresa que ainda não foi usado.
3. Escreva o roteiro em `clientes/castro-representacoes/roteiros/AAAA-MM-DD-<slug>.md` com:
   gancho (0–3s), problema, explicação (2–4 cenas), virada/solução, CTA, legenda, hashtags.
4. Crie o vídeo em `clientes/castro-representacoes/videos/<slug>.html` usando o
   vídeo `videos/parede-estourou.html` como modelo (mesmo esquema de cenas e `renderAt`).
5. Renderize com `node ferramentas/render-video.js` e confira alguns quadros.
6. Registre no `calendario/historico.md`.
