import json, sys
sys.path.insert(0, '/home/claude/food')
from sr import per100, FOOD
from spec import F, RECIPES
out = []
def vals(per, g):
    return {k: (int(round(per[k] * g / 100)) if k == 'k' else round(per[k] * g / 100, 1)) for k in ('k', 'p', 'c', 'f', 'sf', 'fb')}
for (i, code, g, en, fr, ue, uf, grp, tags, ex) in F:
    v = vals(per100(code), g); t = dict(tags)
    if 'fv' in t: t['fv'] = g
    out.append(dict(id=i, en=en, fr=fr, ue=ue, uf=uf, g=g, grp=grp, t=t, x=ex, src='USDA SR28 ' + code, **v))
for i, (rec, g, en, fr, ue, uf, tags, ex) in RECIPES.items():
    tot = sum(rec.values()); per = {k: 0 for k in ('k', 'p', 'c', 'f', 'sf', 'fb')}
    for code, w in rec.items():
        if code == 'w': continue
        p = per100(code)
        for k in per: per[k] += p[k] * w / tot
    t = dict(tags)
    if 'fv' in t: t['fv'] = round(g * t['fv'])
    out.append(dict(id=i, en=en, fr=fr, ue=ue, uf=uf, g=g, grp='dish', hide=1, t=t, x=ex, src='Recipe estimate (au-senegal.com proportions), USDA SR28 ingredients', **vals(per, g)))
assert len(set(o['id'] for o in out)) == len(out)
js = 'window.FOODS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('/home/claude/food/foods.js', 'w').write(js)
print(len(out), len(js))
for o in out:
    if o['id'] in ('lardons', 'coconutmilk', 'butterbeans', 'quinoa', 'thieb', 'yassa', 'mafe', 'egg', 'sugar', 'water'): print(o['id'], o['k'], o['p'], o['c'], o['f'], o['sf'], o['fb'], o['t'])

# ---------- category portions: averages of the member foods, at the category portion size ----------
byid = {o['id']: o for o in out}
def avg(ids, grams=None):
    r = {k: 0 for k in ('k', 'p', 'c', 'f', 'sf', 'fb')}
    for i in ids:
        o = byid[i]; sc = (grams / o['g']) if grams else 1
        for k in r: r[k] += o[k] * sc / len(ids)
    return {k: (int(round(v)) if k == 'k' else round(v, 1)) for k, v in r.items()}
CATS = [
 ('veg', avg(['spinach','kale','cabbage','carrot','tomato','onion','okra','eggplant','greenbeans','pepper','salad','mixedveg','broccoli','cauliflower','mushrooms','cucumber','peas','squash','sweetcorn','banana','orange','mango','apple','papaya','watermelon','pineapple','berries','grapes','pear'], 80), {'fv': 80}),
 ('wg', avg(['brownrice','millet','quinoa','wwpasta','bulgur'], 150), {'wg': 50}),
 ('starch', avg(['whiterice','pasta','couscous','potato','sweetpotato','yam','plantain'], 150), {}),
 ('lean', avg(['chicken','whitefish','tilapia','tuna','shrimp','turkey','egg'], 100), {}),
 ('ofish', avg(['sardines','mackerel','salmon','herring'], 100), {'fish': 1}),
 ('red', avg(['beef','mince','lamb','goat','pork'], 100), {'red': 1}),
 ('plant', avg(['butterbeans','beans','niebe','chickpeas','lentils'], 150), {'leg': 1}),
 ('nuts', avg(['peanuts','cashews','almonds'], 30), {'leg': 1}),
 ('dairy', avg(['milk','milk2','yogurt','greekyog','cheese']), {}),
 ('poil', avg(['oliveoil','vegoil','peanutoil'], 14), {}),
 ('sfat', avg(['butter','ghee','coconutoil','palmoil'], 14), {}),
 ('proc', avg(['lardons','sausage','ham','hotdog','cornedbeef']), {'proc': 1}),
 ('sug', avg(['soda','juice','energy']), {'sug': 1}),
 ('upf', avg(['chips','biscuits','croissant','pizza','fries','noodles','chocolate']), {'upf': 1}),
 ('alc', avg(['beer','wine']), {'alc': 1}),
]
cats = [dict(id=i, t=t, **v) for i, v, t in CATS]
open('/home/claude/food/foods.js', 'a').write('window.CATS = ' + json.dumps(cats, separators=(',', ':')) + ';\n')
for c in cats: print(c)
