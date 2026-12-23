# Corta um trecho e apaga marcas d'água fixas (zonas dadas) e legendas amarelas queimadas.
# uso: clipclean.py src t0 dur out "x0,y0,x1,y1;..." [amarelo:y0,y1]
import subprocess, sys, os, numpy as np, cv2
src, t0, dur, out, zs = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
yb = [int(v) for v in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
W, H = 720, 1280
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(dur), '-i', src, '-vf', f'scale={W}:{H},fps=30',
                      '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); n = len(fr)
reg = np.zeros((H, W), bool)
for z in zs.split(';'):
    x0, y0, x1, y1 = map(int, z.split(',')); reg[y0:y1, x0:x1] = True
mn = fr.min(axis=3).astype(np.float32)
boost = np.stack([m - cv2.GaussianBlur(m, (0, 0), 6) for m in mn])
sat = np.stack([(f.max(2).astype(np.int16) - f.min(2)) for f in fr])
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                      '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
win = 24
for i in range(n):
    a, b = max(0, i - win), min(n, i + win)
    P1, PM = float(os.environ.get('P1', '5')), float(os.environ.get('PM', '0'))
    p1 = ((boost[a:b] > P1) & (mn[a:b] > PM)).mean(0)
    p2 = ((sat[a:b] > 70) & (fr[a:b, :, :, 2] > fr[a:b, :, :, 1] + 40)).mean(0)
    f = fr[i]
    TB, TM = float(os.environ.get("TB", "18")), float(os.environ.get("TM", "135"))
    now = ((boost[i] > TB) & (mn[i] > TM)) if os.environ.get("NOW", "1") == "1" else False
    m = ((p1 > 0.6) | (p2 > 0.6) | now) & reg
    if yb:
        B, G, R = [f[:, :, k].astype(np.int16) for k in range(3)]
        yel = (R > 105) & (G > 85) & (B < 0.6 * G) & (R - B > 55)
        band = np.zeros_like(yel); band[yb[0]:yb[1]] = True
        yel = yel & band
        yel = cv2.morphologyEx(yel.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
        m = m | yel
    for r in filter(None, os.environ.get('FIXED', '').split(';')):
        x0, y0, x1, y1 = map(int, r.split(',')); m[y0:y1, x0:x1] = True
    m = cv2.dilate(m.astype(np.uint8), np.ones((7, 7), np.uint8))
    p.stdin.write(cv2.inpaint(np.ascontiguousarray(f), m * 255, 5, cv2.INPAINT_TELEA).tobytes())
p.stdin.close(); p.wait(); print(out, n)
