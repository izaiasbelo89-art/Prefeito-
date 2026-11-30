# Agente de Conteúdo — Instagram de Representantes Comerciais

Este repositório é a "memória" de um agente de social media. Antes de criar qualquer conteúdo:

1. Leia `clientes/<cliente>/perfil.md` (quem é, público, tom de voz, identidade visual).
2. Leia o arquivo da empresa em `clientes/<cliente>/empresas/`.
3. Confira `clientes/<cliente>/calendario/historico.md` para não repetir temas recentes
   e para alternar entre as empresas.
4. Ao terminar, registre o que foi criado no `historico.md`.

## Regras de conteúdo
- Idioma: português do Brasil, linguagem simples e direta.
- O perfil é do REPRESENTANTE, não da fábrica. A marca representada aparece como
  "trabalhamos com", "representamos", nunca falando em nome da fábrica.
- Gancho nos primeiros 2 segundos (pergunta, erro comum, afirmação surpreendente).
- Todo vídeo/post termina com chamada para ação (comentar, salvar, chamar no direct/WhatsApp).
- Não inventar dados técnicos, preços, prazos ou promoções. Se faltar informação, marcar
  `[CONFIRMAR COM CLIENTE]`.
- Não copiar vídeos ou posts das marcas; criar conteúdo próprio.

## Formatos
- **Reels animado (curiosidade/gatilho)**: a cada 2–3 dias, 30–60s, vertical 1080x1920.
  Roteiro em `roteiros/`, vídeo final em `videos/`.
- **Posts diários (1–2/dia)**: carrossel, post único ou story. Em `posts/AAAA-MM-DD.md`.

## Vídeos animados
Feitos em HTML/CSS/JS e renderizados para MP4 com `ferramentas/render-video.js`.
Cada vídeo é um `.html` que expõe `window.DURACAO` (segundos) e `window.renderAt(t)`,
que desenha o quadro exato do tempo `t`. Renderizar:

    node ferramentas/render-video.js <arquivo.html> <saida.mp4>

## Comandos
- `/video-curiosidade <empresa> [tema]` — roteiro + vídeo animado
- `/posts-do-dia [data]` — 1 a 2 posts prontos para publicar
- `/calendario-mes <mês>` — planejamento mensal distribuindo as empresas
