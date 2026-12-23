# Remove marca d'água (texto branco semitransparente e ícone) de um trecho de vídeo:
# o texto fica parado enquanto o público se mexe -> pixels "clareados" de forma persistente viram máscara, e são reconstruídos.
import subprocess, sys, numpy as np, cv2
src, t0, dur, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
W, H = 720, 1280
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(dur), '-i', src, '-vf', f'scale={W}:{H},fps=30',
                      '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
n = len(fr)
mn = fr.min(axis=3).astype(np.float32)
boost = np.stack([m - cv2.GaussianBlur(m, (0, 0), 6) for m in mn])  # brilho local fino (letras)
win = 24
# regiões fixas das marcas (ícone + @TURFEONLINE em cima; @TURFE ONLINE no meio)
R = [(500, 320, 700, 440), (220, 895, 490, 965)]
reg = np.zeros((H, W), bool)
for x0, y0, x1, y1 in R: reg[y0:y1, x0:x1] = True
sat = np.stack([(f.max(2).astype(np.int16) - f.min(2)) for f in fr])
masks = []
for i in range(n):
    a, b = max(0, i - win), min(n, i + win)
    p1 = (boost[a:b] > 5).mean(0)
    # ícone colorido do Instagram (rosa/roxo saturado e parado)
    p2 = ((sat[a:b] > 70) & (fr[a:b, :, :, 2] > fr[a:b, :, :, 1] + 40)).mean(0)
    m = (((p1 > 0.6) | (p2 > 0.6)) & reg).astype(np.uint8)
    masks.append(cv2.dilate(m, np.ones((5, 5), np.uint8)))
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                      '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for f, m in zip(fr, masks):
    p.stdin.write(cv2.inpaint(np.ascontiguousarray(f), m * 255, 4, cv2.INPAINT_TELEA).tobytes())
p.stdin.close(); p.wait()
cv2.imwrite(out[:-4] + '_mask.png', masks[n // 2] * 255)
print(out, n)
