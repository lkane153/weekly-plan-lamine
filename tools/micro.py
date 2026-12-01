import json, sys
sys.path.insert(0, '/home/claude/food')
from spec import F
D='/tmp/usda-sqlite/data/'
IDS={'328':'vd','418':'b12','435':'fol','301':'ca','304':'mg','306':'kk','303':'fe','309':'zn','401':'vc','320':'va','430':'vk','629':'epa','621':'dha','421':'chol'}
N={}
for line in open(D+'NUT_DATA.txt',encoding='latin-1'):
    r=[x.strip('~') for x in line.rstrip('\r\n').split('^')]
    if r[1] in IDS: N.setdefault(r[0],{})[IDS[r[1]]]=float(r[2])
code={i:(c,g) for (i,c,g,*_) in F}
def per(c,g):
    n=N.get(c,{}); o={k:n.get(k,0)*g/100 for k in set(IDS.values())}
    o['o3']=(o.pop('epa'))*1000+(o.pop('dha'))*1000  # g -> mg
    return o
def avg(ids,grams=None, codes=None):
    items=[(code[i][0], grams or code[i][1]) for i in ids if i in code and code[i][0].isdigit()] + [(c,g) for c,g in (codes or [])]
    keys=['vd','b12','fol','ca','mg','kk','fe','zn','vc','va','vk','o3','chol']
    s={k:0 for k in keys}
    for c,g in items:
        p=per(c,g)
        for k in keys: s[k]+=p[k]/len(items)
    return {k:round(v,1) for k,v in s.items()}, len(items)
C={
 'veg':avg(['spinach','kale','cabbage','carrot','tomato','onion','okra','eggplant','greenbeans','pepper','salad','mixedveg','broccoli','cauliflower','mushrooms','cucumber','peas','squash','sweetcorn','banana','orange','mango','apple','papaya','watermelon','pineapple','berries','grapes','pear'],80),
 'avo':avg([],None,[('09037',70)]),
 'wg':avg(['brownrice','millet','quinoa','wwpasta','bulgur'],150),
 'starch':avg(['whiterice','pasta','couscous','potato','sweetpotato','yam','plantain'],150),
 'lean':avg(['chicken','whitefish','tilapia','tuna','shrimp','turkey','egg'],100),
 'ofish':avg(['sardines','mackerel','salmon','herring'],100),
 'red':avg(['beef','mince','lamb','goat','pork'],100),
 'plant':avg(['butterbeans','beans','niebe','chickpeas','lentils'],150),
 'nuts':avg(['peanuts','cashews','almonds'],30),
 'dairy':avg(['milk','milk2','yogurt','greekyog','cheese']),
 'pp':avg([],None,[('14066',30),('14067',30)]),
 'poil':avg(['oliveoil','vegoil','peanutoil'],14),
 'sfat':avg(['butter','ghee','coconutoil','palmoil'],14),
}
out={k:v[0] for k,v in C.items()}
for k,v in C.items(): print(k,v[1],v[0])
open('/home/claude/food/micro.js','w').write('window.MICRO = '+json.dumps(out,separators=(',',':'))+'; // per category portion, USDA SR28 averages (tools/foods/micro.py)\n')
