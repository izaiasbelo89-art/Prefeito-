# Telmo Campos | 2026 em movimento

Vídeo vertical (1080 x 1920, 30 fps, 90 s) com as 33 viagens de 2026, sempre saindo de Fortaleza e voltando.

| Onde | O quê |
|---|---|
| `data/viagens.json` | base das 33 viagens, igual ao briefing: nome, datas, cidade, km, fontes, observações |
| `data/edicao.json` | nome na tela, **duração de cada evento**, textos, janelas de mídia, marcas e marcações de voz |
| `data/destinos.json`, `data/rotas.json`, `data/mapa.json` | coordenadas, traçado das estradas e limites |
| `src/composicao.js` | desenho das cenas |
| `index.html` | painel de revisão (player, edição por evento, notas de fonte) |
| `saida/` | MP4 renderizados |

## Comandos

```
node ferramentas/conferir.js            # confere somas, contagens, ordem e duração
node ferramentas/servidor.js 8080       # abre o painel em http://localhost:8080
node ferramentas/render.js              # MP4 com os espaços de mídia marcados
node ferramentas/render.js --limpa      # MP4 sem os espaços vazios
node ferramentas/render.js --stories    # versão de 31 s para stories (src/stories.js), sem fotos
node ferramentas/render.js --volta      # "Quase uma volta ao mundo", 22 s
```

Requer Node, Playwright com Chromium e ffmpeg. `01_dados.py`, `02_rotas.py` e `03_mapa.py` só são necessários para refazer a base e o mapa.

## Colocar material real

1. Copie o arquivo para `midia/` (JPG, PNG, WebP ou MP4).
2. Em `data/edicao.json`, preencha `arquivo` na janela certa. `foco` ([x, y] de 0 a 1) escolhe a parte preservada no recorte; `inicio` escolhe o segundo inicial de um vídeo.
3. Renderize de novo. A imagem é recortada sem distorção, e o MP4 sai sempre sem som.

Logos: `marcas.assinatura_dp` e `marcas.capistrano_qmc`. Sem arquivo, não aparecem.

## O que o mapa representa

- **Estradas:** caminho sugerido pelo OSRM sobre o OpenStreetMap entre as localidades. Não comprova por onde o Telmo passou. A distância do traçado fica a até 10% dos km de referência; o contador usa sempre os km do briefing.
- **Avião:** arco esquemático entre cidades, sem aeroportos nem conexões.
- **Pontos:** sedes municipais. Sítios Novos, Catuana e Juatama usam posição aproximada do distrito; os eventos de Camará usam a sede de Aquiraz.

## Créditos

Relevo: Terrain Tiles (Mapzen/AWS Open Data). Rotas: © colaboradores do OpenStreetMap (ODbL), via OSRM. Limites: Natural Earth e malha municipal do IBGE. Fonte tipográfica: Barlow (SIL OFL). Manter a linha de crédito visível no vídeo.
