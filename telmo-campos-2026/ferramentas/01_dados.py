"""Extrai a base de 33 viagens do briefing e cria data/viagens.json + data/destinos.json.
Uso: python3 ferramentas/01_dados.py <briefing.txt> <municipios.csv>"""
import csv,json,re,sys,pathlib
R=pathlib.Path(__file__).parent.parent
# Isaías pediu "Haras" com H em 29/12/2026; substitui a grafia "Aras" do briefing. URLs não mudam.
txt=re.sub(r'\bAras\b','Haras',open(sys.argv[1],encoding='utf-8').read())
base=json.JSONDecoder().raw_decode(txt[txt.index('[',txt.index('BASE DE DADOS DAS 33')):])[0]
json.dump(base,open(R/'data/viagens.json','w'),ensure_ascii=False,indent=1)
mun={(r['nome'],r['codigo_uf']):r for r in csv.DictReader(open(sys.argv[2],encoding='utf-8-sig'))}
UF=dict(CE='23',RR='14',PI='22',SP='35',BA='29',AM='13',PE='26',TO='17')
# Distritos: pontos aproximados (não são a porteira do hipódromo)
DIST=dict(sitios=("Sítios Novos",-3.7499,-38.9528),catuana=("Catuana",-3.6848,-38.9128),juatama=("Juatama",-5.09,-39.04))
d={}
f=mun[("Fortaleza","23")]
d['fortaleza']=dict(nome="Fortaleza",municipio="Fortaleza",uf="CE",ibge=f['codigo_ibge'],lat=float(f['latitude']),lon=float(f['longitude']),ponto="sede municipal")
for t in base:
    k=t['route_key']
    if k in d: continue
    m=mun[(t['municipio'],UF[t['uf']])]
    e=dict(nome=t['municipio'],municipio=t['municipio'],uf=t['uf'],ibge=m['codigo_ibge'],lat=float(m['latitude']),lon=float(m['longitude']),ponto="sede municipal")
    if k in DIST:
        n,la,lo=DIST[k]; e.update(nome=n,lat=la,lon=lo,ponto="distrito, posição aproximada")
    d[k]=e
ROT={'fortaleza': 'd', 'aquiraz': 'b', 'monsenhor': 'b', 'iguatu': 'e', 'sitios': 'b', 'catuana': 'd', 'normandia': 'b', 'ribeiro': 'c', 'sorocaba': 'b', 'varzea': 'b', 'juatama': 'e', 'uatuma': 'b', 'custodia': 'e', 'senador': 'e', 'sao_goncalo': 'c', 'fatima': 'b', 'tamboril': 'c', 'baixa_grande': 'b', 'pesqueira': 'b', 'quixelo': 'd'}  # lado do rótulo: e/d/c(acima)/b(abaixo)
for k in d:d[k]['rotulo']=ROT[k]
json.dump(d,open(R/'data/destinos.json','w'),ensure_ascii=False,indent=1)
print(len(base),len(d))
