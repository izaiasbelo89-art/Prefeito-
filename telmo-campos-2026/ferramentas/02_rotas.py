"""Geometria rodoviária de referência (OSRM sobre OpenStreetMap). Serve ao DESENHO da linha;
os km do vídeo continuam vindo de data/viagens.json. Uso: python3 ferramentas/02_rotas.py"""
import json,urllib.request,pathlib,time
R=pathlib.Path(__file__).parent.parent
d=json.load(open(R/'data/destinos.json'));v=json.load(open(R/'data/viagens.json'))
modo={t['route_key']:t for t in v}; F=d['fortaleza']; out={}
def simp(p,e):  # Douglas-Peucker
    keep={0,len(p)-1};st=[(0,len(p)-1)]
    while st:
        a,b=st.pop();ax,ay=p[a];bx,by=p[b];dx,dy=bx-ax,by-ay;L=dx*dx+dy*dy or 1e-12;m=0;mi=0
        for i in range(a+1,b):
            t=max(0,min(1,((p[i][0]-ax)*dx+(p[i][1]-ay)*dy)/L));q=((p[i][0]-ax-t*dx)**2+(p[i][1]-ay-t*dy)**2)**.5
            if q>m:m,mi=q,i
        if m>e: keep.add(mi);st+=[(a,mi),(mi,b)]
    return [p[i] for i in sorted(keep)]
for k,t in modo.items():
    if 'avião' in t['modo']: continue
    e=d[k]
    u=f"https://router.project-osrm.org/route/v1/driving/{F['lon']},{F['lat']};{e['lon']},{e['lat']}?overview=full&geometries=geojson"
    r=json.load(urllib.request.urlopen(u,timeout=60))['routes'][0]
    km=r['distance']/1000;ref=t['km_ida_estimados']
    pts=[[round(a,5),round(b,5)] for a,b in simp(r['geometry']['coordinates'],.0008 if km<150 else .003)]
    out[k]=dict(km_osrm=round(km,1),km_referencia=ref,dif_pct=round((km/ref-1)*100,1),pontos=pts)
    print(k,round(km),ref,out[k]['dif_pct'],'%',len(pts)); time.sleep(1)
json.dump(out,open(R/'data/rotas.json','w'),separators=(',',':'))
