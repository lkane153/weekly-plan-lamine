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
