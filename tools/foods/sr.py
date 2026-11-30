import re, sys, json
D='/tmp/usda-sqlite/data/'
def rows(f):
    for line in open(D+f, encoding='latin-1'):
        yield [x.strip('~') for x in line.rstrip('\r\n').split('^')]
FOOD={r[0]: r[2] for r in rows('FOOD_DES.txt')}
NUT={}
for r in rows('NUT_DATA.txt'):
    if r[1] in ('203','204','205','208','291','606'):
        NUT.setdefault(r[0],{})[r[1]]=float(r[2])
def per100(code):
    n=NUT[code]; return dict(k=n.get('208',0),p=n.get('203',0),c=n.get('205',0),f=n.get('204',0),fb=n.get('291',0),sf=n.get('606',0))
if __name__=='__main__':
    pat=re.compile(sys.argv[1], re.I)
    for c,n in FOOD.items():
        if pat.search(n): 
            v=NUT.get(c,{}); print(c, n, '|', v.get('208'), v.get('203'), v.get('204'), v.get('606'))
