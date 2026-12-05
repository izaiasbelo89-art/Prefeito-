# Vídeos institucionais com motion design

Gera vídeos verticais (1080×1920, 30 fps, para Reels, Stories, TikTok e WhatsApp) a partir de um roteiro em JSON.

## Como gerar um vídeo

```bash
npm install
npm run video -- video/roteiros/exemplo.json
```

O MP4 é salvo ao lado do roteiro (`video/roteiros/exemplo.mp4`).

## Como escrever um roteiro

Copie `video/roteiros/exemplo.json` e edite. Cada item de `cenas` é uma cena:

| tipo           | campos                                                         |
|----------------|----------------------------------------------------------------|
| `titulo`       | `foto`, `chamada` (selo amarelo), `titulo`, `texto`            |
| `numero`       | `numero`, `prefixo`, `sufixo`, `legenda`, `texto` (contador animado) |
| `lista`        | `foto` (fundo escurecido), `chamada`, `titulo`, `itens` (lista) |
| `encerramento` | `foto` (redonda), `nome`, `cargo`, `mensagem`, `instagram`, `logo` |

- `duracao`: segundos da cena (de 4 a 5,5 costuma funcionar bem).
- `\n` quebra a linha; `*palavra*` destaca a palavra na cor de destaque.
- `foto`: caminho relativo ao roteiro, por exemplo `"../fotos/sessao.jpg"`. Sem foto, aparece um fundo provisório.
- `cores`: paleta do vídeo. `musica`: caminho de um MP3 (entra com fade in e fade out).
