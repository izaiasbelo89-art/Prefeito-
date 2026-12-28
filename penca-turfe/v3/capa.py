# Capa 1080x1920 (tudo o que importa cabe no corte 3:4 do perfil). uso: capa.py saida.jpg
import sys
from filme import *
import fundo as fd,grafismo
def main(sai):
    x,y,w=430,665,1270;k=1080/w;M=np.array([[k,0,-x*k],[0,k,-y*k]],np.float32);o,m=fd.m.one('b',1106,36.87,M,True);m=np.clip(m,0,1)[...,None];hv=o.copy()
    g=(o@np.array([.114,.587,.299],np.float32))[...,None];o=g+(o-g)*.5;o=o*.34+AZB*.66;o=(o-80)*1.15+72;o=np.clip(o,0,255)
    t=20.
    def tras(c,t):
        for j in range(5): c.drawPath(grafismo.seta(-190+j*250,760,520),pt('#3F86FF',.30-.03*j));c.drawPath(grafismo.seta(-190+j*250,760,520),pt('#9CC2FF',.5,3))
    o=aplica(o,um(tras,0).astype(np.float32),0)
    lim=np.clip((1420-YY)/60,0,1);m=m*lim;b=(m[...,0]>.5).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(b);b=np.isin(l,[i for i in range(1,n) if s[i,4]>.2*s[1:,4].max()]).astype(np.uint8);b=cv2.morphologyEx(b,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)));b=(cv2.GaussianBlur(b.astype(np.float32),(0,0),4)>.5).astype(np.uint8)
    m=m*cv2.GaussianBlur(cv2.dilate(b,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.5)[...,None]
    e=cv2.GaussianBlur((cv2.dilate(b,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))-b).astype(np.float32),(0,0),1.1)[...,None];gl=cv2.GaussianBlur(b.astype(np.float32),(0,0),26)[...,None]
    def titulo(c,t):
        tx(c,'III PENCA',540,745,cabe('III PENCA',960),t,0,al='c');tx(c,'TURFE ONLINE',540,908,cabe('TURFE ONLINE',880),t,0,al='c')
    o=o*(1-.30*np.clip((1000-YY)/300,0,1));o=aplica(o,um(titulo,t).astype(np.float32))
    o=o+gl*np.array([120,60,20],np.float32)*(1-m)*.6;hv=np.clip((hv-100)*1.14+112,0,255);o=o*(1-m)+hv*m;o=o+e*np.array([255,240,215],np.float32)*.9
    o=o*(1-np.clip((YY-1230)/260,0,1)*.6)+AZB*.35*np.clip((YY-1230)/260,0,1)
    def frente(c,t):
        logo(c,540,325,320,t,0,brilho=False)
        tarja(c,96,1330,868,152,t,0,inc=.21);tx(c,'8 E 9 DE JANEIRO',540,1450,cabe('8 E 9 DE JANEIRO',740),t,0,al='c')
        tx(c,'JOCKEY CLUB CEARENSE',540,1580,cabe('JOCKEY CLUB CEARENSE',800),t,0,al='c');tx(c,'AQUIRAZ - CE',540,1660,70,t,0,al='c',f=SI,tr=20)
        for x,y,dx,dy in((44,150,1,1),(1036,150,-1,1),(44,1770,1,-1),(1036,1770,-1,-1)): c.drawPath(poli([(x+dx*80,y),(x,y),(x,y+dy*80)]),pt(BR,.75,4))
    o=aplica(o,um(frente,t).astype(np.float32));cv2.imwrite(sai,np.uint8(np.clip(o,0,255)),[1,95])
main(sys.argv[1])
