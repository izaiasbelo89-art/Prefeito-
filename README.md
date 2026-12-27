# Prefeito-

## Vídeo de divulgação: Design no Prado

Vertical 1080x1920, 30 fps, 31,5 s, feito em Remotion.

```bash
npm install
npm run studio   # pré-visualizar e editar
npm run stills   # imagens de início, meio e fim de cada cena em stills/
npm run video    # gera out/design-no-prado.mp4 (com motion blur; precisa de ffmpeg)
```

- **Contatos, cores e tempo das legendas:** `src/config.ts`
- **Arquivos opcionais em `public/`:** `flyer.png` (cenas 1 e 2, proporção 9:16), `narracao.mp3`, `musica.mp3`.
  Os áudios entram sozinhos. Se trocar a narração, ajuste `src/tempo.ts` (cenas) e os tempos das legendas em `src/config.ts`.
- **Logo:** `scripts/trace_logo.py` recorta e vetoriza a imagem original.
