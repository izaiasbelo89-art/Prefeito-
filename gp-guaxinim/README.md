# Chamada — V GP Haras Guaxinim (motion design)

Vídeo vertical 1080×1920, 30 fps, 57 s, feito em [Remotion](https://remotion.dev).

## Estrutura
- `src/Main.tsx` — linha do tempo: fundo de drone, cenas, narração, trilha e efeitos.
- `src/Scenes.tsx` — as 11 cenas (abertura, datas, geração 2024, cards dos 9 animais, pedigrees, sexta, sábado, domingo, organização, agradecimento, final).
- `src/data.ts` — dados dos animais, linhagens e equipes (da programação oficial).
- `src/Logo.tsx` + `src/logo.json` — logo Haras Guaxinim vetorizado (animável).
- `tools/sfx.py` — gera os efeitos sonoros e a trilha rítmica provisória.

## Mídia (não versionada)
`public/bg`, `public/horses` e `public/narracao.wav` são recortes dos arquivos do Drive
(logos de outros eventos, anúncios e interface removidos por recorte).

## Comandos
```
npm install
npm run studio   # pré-visualizar e ajustar
npm run render   # gera out/chamada-v-gp-guaxinim.mp4
```
