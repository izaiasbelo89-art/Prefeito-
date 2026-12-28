# Todos os textos, tempos e cores do filme ficam aqui.
CORES = dict(marfim='#F0E7D6', verde='#20392B', vermelho='#BA3B2E', grafite='#20231F')
DUR, FPS, W, H = 47.36, 30, 1080, 1920
# inicio de cada cena (s), medido na narracao aprovada
CORTES = dict(abertura=0, torcida=2.74, milha=6.27, data=7.52, local=9.24, distancia=10.88, ficha=12.86, premio=16.28,
              corrida=22.24, convite=26.42, encontro=30.82, nome=34.28, une=36.36, move=37.46, agenda=39.24, realizacao=43.86)
# filmagem: (cena, inicio no filme, fim no filme, inicio no video original)
FILMAGENS = [('abertura', .30, 1.52, 34.70), ('corrida', 22.30, 23.92, 35.95), ('corrida', 24.86, 26.38, 38.25)]
LEGENDAS = [
 (.16,2.62,'Vem aí a 3ª Penca Turfe Online'), (2.82,3.88,'Reúna sua torcida'), (3.92,6.24,'e venha fazer parte de uma das grandes festas'),
 (6.28,7.42,'do Quarto de Milha.'), (7.64,9.20,'Dias 8 e 9 de janeiro,'), (9.28,10.82,'no Jockey Club Cearense,'), (10.94,12.84,'na distância de 301 metros,'),
 (12.88,14.10,'para potros inéditos,'), (14.14,16.16,'com peso de 45 quilos.'), (16.40,18.48,'Cento e cinquenta mil reais de premiação'),
 (18.52,19.88,'para o proprietário campeão,'), (19.96,22.16,'ou proporcional ao número de confirmações.'), (22.34,23.36,'Muita velocidade,'), (23.44,24.20,'adrenalina,'),
 (24.28,24.92,'emoção'), (24.94,26.36,'e grandes disputas.'), (26.50,28.58,'Você é nosso convidado especial.'), (28.68,29.52,'Chame os amigos,'), (29.56,30.80,'mobilize sua torcida'),
 (30.86,32.16,'e venha prestigiar esse'), (32.20,34.24,'grande encontro do turfe nordestino.'), (34.34,36.30,'3ª Penca Turfe Online.'), (36.42,37.44,'O turfe nos une,'), (37.50,39.20,'a emoção nos movimenta.'),
 (39.32,40.92,'Dias 8 e 9 de janeiro,'), (41.02,43.80,'esperamos por você no Jockey Club Cearense.'), (43.94,44.70,'Realização:'), (44.76,47.20,'Turfe Online e Jockey Club Cearense.')]
