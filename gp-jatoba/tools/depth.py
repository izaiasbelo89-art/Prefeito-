# Mapa de profundidade (Depth Anything V2 small, ONNX) para as fotos
import sys, numpy as np, onnxruntime as ort
from PIL import Image
M = '/root/.cache/huggingface/hub/models--onnx-community--depth-anything-v2-small/snapshots/4472b7362082ad9968fee890ca0f1e5aca36b93d/onnx/model.onnx'
s = ort.InferenceSession(M, providers=['CPUExecutionProvider'])
inp = s.get_inputs()[0].name
for src, out in zip(sys.argv[1::2], sys.argv[2::2]):
    im = Image.open(src).convert('RGB'); W, H = im.size
    w, h = 518 * 2, int(round(518 * 2 * H / W / 14)) * 14
    x = np.asarray(im.resize((w, h), Image.BICUBIC)).astype(np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    d = s.run(None, {inp: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
    d = (d - d.min()) / (d.max() - d.min())
    Image.fromarray((d * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).save(out)
    print(out, d.shape)
