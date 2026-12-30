"""Recolore o relevo para a versão stories (verde de pista). Uso: python3 ferramentas/04_mapa_stories.py"""
import pathlib,numpy as np
from PIL import Image
R=pathlib.Path(__file__).parent.parent/'assets/mapa'
def ramp(v,xs,c):
    c=np.array(c,'f4');return np.stack([np.interp(v,xs,c[:,i]) for i in range(3)],-1)
for n in ['brasil','nordeste','ceara','metro']:
    a=np.asarray(Image.open(R/f'{n}.jpg')).astype('f4');l=a@np.array([.3,.59,.11],'f4')
    mar=np.clip((a[...,2]-a[...,0]+16)/22,0,1)[...,None]
    terra=ramp(l,[70,130,175,205,225,245],[(3,26,20),(8,52,38),(16,84,58),(28,118,78),(44,146,94),(110,190,130)])
    agua=ramp(l,[165,200,225],[(5,36,48),(10,58,68),(30,100,100)])
    Image.fromarray(np.clip(terra*(1-mar)+agua*mar,0,255).astype('u1')).save(R/f'stories-{n}.jpg',quality=84)
