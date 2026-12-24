# Yazım düzeltmesi: soru metni değişince kimliği de değişir; kanıtı yeni kimliğe taşır. Kullanım: python3 tools/duzelt.py bulgu.jsonl
import glob,json,re,sys,hashlib
KOK='content/'
def kim(l):
    a=[x.strip() for x in l.split('|')]; b=a[0].split()
    t,g=(b[2].split(':')+[None])[:2] if len(b)>2 else ('coktan',None)
    return hashlib.sha1((t+(g or '')+'|'+a[1]).encode()).hexdigest()[:8]
Y=[('köpekbalığı','köpek balığı'),('Köpekbalığı','Köpek balığı'),('köpekbalığıdır','köpek balığıdır'),('Devekuşu','Deve kuşu'),('Yerçekimi','Yer çekimi'),('göktaşının','gök taşının'),('gökcismi','gök cismi'),('gökbilimci','gök bilimci'),('Dikilitaş','Dikili taş'),('dikilitaşlar','dikili taşlar'),('Civa','Cıva'),('dahil','dâhil'),('bilimkurgu','bilim kurgu'),('Caz müziği hangi Amerikan kentinde doğdu diye kabul edilir?','Caz müziğinin hangi Amerikan kentinde doğduğu kabul edilir?')]
def yz(s):
    for a,b in Y: s=s.replace(a,b)
    return s
ac={}
for l in open(sys.argv[1]):
    o=json.loads(l); p=o['oneri']
    if re.search(r'Açıklama kalsın|[Ss]oruyu çıkar|Haritayı|harita koy',p): continue
    ac[o['id']]=re.sub(r' \(Soruda.*','',p)
at={'55940004x','7453b07e','1d7604ed','58ba7d34'}; es={}; bul=set()
for f in glob.glob(KOK+'sorular/*.txt'):
    out=[]
    for l in open(f).read().split('\n'):
        if l.count('|')<4: out.append(l); continue
        k=kim(l); bul.add(k)
        if k in at: continue
        a=l.split('|')
        if k in ac: a[4]=' '+ac[k]
        l2=yz('|'.join(a)); 
        if kim(l2)!=k: es[k]=kim(l2)
        out.append(l2)
    open(f,'w').write('\n'.join(out))
for f in glob.glob(KOK+'kanit/*.jsonl'):
    s=[]
    for l in open(f):
        if not l.strip(): continue
        o=json.loads(l); o['id']=es.get(o['id'],o['id']); o['c']=yz(o['c']) if isinstance(o['c'],str) else [yz(x) for x in o['c']]; s.append(json.dumps(o,ensure_ascii=False))
    open(f,'w').write('\n'.join(s)+'\n')
print('taşınan',len(es),'bulunamayan',[k for k in ac if k not in bul])
