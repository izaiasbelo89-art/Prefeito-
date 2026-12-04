# Chamada — IV Corrida de Cavalo da Amizade · Vila do Engenho 2026

Vídeo vertical 1080×1920, 30 fps, ~64 s, feito em [Remotion](https://remotion.dev).

## Estrutura
- `src/Main.tsx` — linha do tempo: fundos de drone, cenas, narração e trilha.
- `src/Scenes.tsx` — as 10 cenas (abertura, título, sexta, sábado, locução, animais passando, forró, mapa da rota, agradecimento, final).
- `src/theme.ts` — cores, fontes e `t()`, que converte tempo da narração em frame.
- `src/mapa.json` — rota real (OSRM / OpenStreetMap) de Itacoatiara até o local, pela AM-010 e Estrada do Engenho.
- `src/Capa.tsx` — capa (thumbnail) com a programação.

## Mídia (não versionada, vem da pasta do Drive)
- `public/bg/*.mp4` — recortes das gravações de drone (@dronenoprado, 2024).
- `public/horses/*.jpg` — fotos dos animais recortadas dos cards dos desafios.
- `public/art/` — fotos das bandas, do locutor, logo da IV Corrida e mapa (tiles © OpenStreetMap).
- `public/narracao.wav` — narração ("Padrão locutor"); `public/musica.wav` — trilha.

## Comandos
```
npm install
npm run studio   # pré-visualizar e ajustar
npm run render   # gera out/chamada-corrida-amizade-vila-do-engenho.mp4
npx remotion still Capa out/capa.png
```
