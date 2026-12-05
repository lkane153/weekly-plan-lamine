"""BAT course drill figures (same stick-figure style as the exercise library)."""
import sys, json
sys.path.insert(0, '/home/claude/scripts')
from figs import pose, poly, figure, P, mark, line, add, v, GROUND, INK, BACK, HL, PROP
from lib2 import lie, prone, cap, arc

OUT = {}
def chair(j):
    k, a = j['knee'], j['ankle']; y = a[1] + 4; x0, x1 = k[0] - 2, a[0] + 10
    return (f'<rect x="{x0:.0f}" y="{y:.0f}" width="{x1-x0:.0f}" height="5" rx="2" fill="#D3D1C7"/>' + line((x0 + 3, y + 5), (x0 + 3, GROUND), PROP, 2) +
            line((x1 - 3, y + 5), (x1 - 3, GROUND), PROP, 2) + line((x1 - 2, y), (x1 + 4, y - 30), PROP, 2))
def cushion(j): return f'<circle cx="{j["knee"][0]:.1f}" cy="{j["knee"][1]:.1f}" r="4" fill="#F5C4B3"/>'

# 1 supine breathing, calves on a chair, cushion between knees, hands on the side ribs
j = lie(hip=(70, GROUND - 8), thigh=180, shin=90, ua=80, fa=100)
OUT['bat:supine'] = figure(P(j, lambda j: chair(j) + cushion(j), lambda j: mark(((j['hip'][0] + j['neck'][0]) / 2 - 2, j['hip'][1] - 5), 8)) + cap('calves on a chair, hands on side ribs', 75), label='supine breathing')

# 2 knee lift + arms up -> whole body rolls to one side, led by the opposite arm (seen from above)
j1 = lie(hip=(84, GROUND - 8), thigh=180, shin=90, ua=180, fa=180)
def roll(lead):
    s = f'<circle cx="30" cy="62" r="9" fill="#fff" stroke="{INK}" stroke-width="3"/>' + poly([(40, 62), (84, 62)], INK)
    s += poly([(84, 62), (90, 86), (114, 88)], INK) + poly([(84, 62), (92, 84), (116, 84)], BACK)
    s += poly([(44, 62), (50, 92)], BACK) + poly([(44, 62), (56, 90)], HL)
    s += f'<path d="M60 30 A34 34 0 0 1 66 92" fill="none" stroke="{HL}" stroke-width="1.5" stroke-dasharray="3 3"/>'
    return s + cap('arm leads, body follows as one', 75)
OUT['bat:kneerot'] = figure(P(j1) + cap('knees up, arms up', 75), roll(True), 'knee lift rotation')

# 3 single-leg flexion rotation: one heel above the other knee (triangle) -> relax and roll over as one unit
j1 = lie(hip=(84, GROUND - 8), thigh=90, shin=90, thigh2=150, shin2=30, ua=180, fa=180, hl=('leg2',))
def rolled():
    s = f'<circle cx="30" cy="62" r="9" fill="#fff" stroke="{INK}" stroke-width="3"/>' + poly([(40, 62), (84, 62)], INK)
    s += poly([(84, 62), (110, 64), (134, 66)], INK) + poly([(84, 62), (100, 84), (112, 66)], HL)
    s += poly([(44, 62), (40, 36), (24, 30)], BACK) + poly([(44, 62), (46, 90)], BACK)
    s += f'<path d="M64 26 A30 30 0 0 1 70 96" fill="none" stroke="{HL}" stroke-width="1.5" stroke-dasharray="3 3"/>'
    return s + cap('relax and roll over as one', 75)
OUT['bat:legrot'] = figure(P(j1, marks=lambda j: mark(j['ankle2'], 6)) + cap('heel above the other knee', 75), rolled(), 'single-leg flexion rotation')
json.dump(OUT, open('/tmp/batfig/figs.json', 'w'))
html = '<html><body style="width:420px;background:#fff">' + ''.join(f'<div>{k}</div>' + v for k, v in OUT.items()) + '</body></html>'
open('/tmp/batfig/p.html', 'w').write(html); print(len(OUT))

# ---- day 3: chest-pelvis alignment (feet on the wall at 90/90, towel under the hips, ball between the knees)
def wall(j):
    x = j['ankle'][0] + 6
    return line((x, 62), (x, GROUND), PROP, 4)
def towel(j): return f'<rect x="{j["hip"][0]-12:.0f}" y="{GROUND-6:.0f}" width="22" height="6" rx="2" fill="#B4B2A9"/>'
def ball(j): return f'<circle cx="{j["knee"][0]:.1f}" cy="{j["knee"][1]:.1f}" r="5" fill="#B5D4F4"/>'
j = lie(hip=(70, GROUND - 10), thigh=180, shin=90, ua=140, fa=60)
OUT['bat:pelvlift'] = figure(P(j, lambda j: wall(j) + towel(j) + ball(j), lambda j: mark(((j['hip'][0] * 2 + j['neck'][0]) / 3, j['hip'][1] - 6), 8)) + cap('feet on the wall, long soft exhale', 75), label='pelvic lift breathing')
j = lie(hip=(70, GROUND - 10), thigh=180, shin=90, ua=170, fa=300)
OUT['bat:recoil'] = figure(P(j, lambda j: wall(j) + towel(j) + ball(j), lambda j: mark(((j['hip'][0] * 2 + j['neck'][0]) / 3, j['hip'][1] - 6), 8) + mark((j['neck'][0] - 12, j['neck'][1] - 8), 5)) + cap('empty, pinch nose, false inhale 3 s', 75), label='elastic recoil')
json.dump(OUT, open('/tmp/batfig/figs.json', 'w'))
html = '<html><body style="width:420px;background:#fff">' + ''.join(f'<div>{k}</div>' + v for k, v in OUT.items()) + '</body></html>'
open('/tmp/batfig/p.html', 'w').write(html)

# ---- day 4: lower-body fascia sliding (on the back, one leg at 90/90 in the air, tissue gripped under the toes)
def tissue(j, k='toe'): return f'<ellipse cx="{j[k][0]:.1f}" cy="{j[k][1]:.1f}" rx="4" ry="3" fill="#fff" stroke="{BACK}" stroke-width="1"/>'
REST = dict(thigh2=135, shin2=45, foot2=90)
def air(foot, **k): d = dict(hip=(78, GROUND - 8), thigh=180, shin=90, foot=foot, ua=80, fa=100, hl=('leg',)); d.update(REST); d.update(k); return lie(**d)
j1, j2 = air(205), air(130)
OUT['bat:ankleflex'] = figure(P(j1, lambda j: tissue(j)) + cap('grip the tissue, toes back', 75), P(j2, lambda j: tissue(j)) + cap('point, slow, feel the calf slide', 75), 'ankle flexion and extension')
j = air(180)
circ = lambda j: tissue(j) + f'<circle cx="{j["ankle"][0] + 2:.1f}" cy="{j["ankle"][1] - 8:.1f}" r="11" fill="none" stroke="{HL}" stroke-width="1.5" stroke-dasharray="3 3"/>'
OUT['bat:anklecirc'] = figure(P(j, circ) + cap('apple-size circles, 10 each way', 75), label='ankle circles')
jf = air(215, thigh=215, shin=110)
je = air(160, thigh=145, shin=125)
OUT['bat:cycle1'] = figure(P(jf, lambda j: tissue(j)) + cap('ankle, knee, hip bend together', 75), P(je, lambda j: tissue(j)) + cap('all three extend together', 75), 'single-leg cycling')
ja = lie(hip=(78, GROUND - 8), thigh=215, shin=110, foot=215, thigh2=145, shin2=125, foot2=160, ua=80, fa=100, hl=('leg', 'leg2'))
jb = lie(hip=(78, GROUND - 8), thigh=145, shin=125, foot=160, thigh2=215, shin2=110, foot2=215, ua=80, fa=100, hl=('leg', 'leg2'))
OUT['bat:cycle2'] = figure(P(ja, lambda j: tissue(j) + tissue(j, 'toe2')) + cap('one bends as the other extends', 75), P(jb, lambda j: tissue(j) + tissue(j, 'toe2')) + cap('swap, smooth circles', 75), 'alternating cycling')
# ---- day 5: lower-body unwind lift (on the back close to the wall, feet together flat on the wall, knees together)
def tripod(j): return ''.join(f'<circle cx="{j["ankle"][0] + 3:.1f}" cy="{y:.1f}" r="2.2" fill="{HL}"/>' for y in (j['ankle'][1], (j['ankle'][1] + j['toe'][1]) / 2, j['toe'][1]))
def groin(j): return mark((j['hip'][0] + 4, j['hip'][1] - 8), 6)
j1 = lie(hip=(64, GROUND - 10), thigh=135, shin=182, foot=180, ua=80, fa=100, hl=('leg',))
j2 = lie(hip=(64, GROUND - 10), thigh=158, shin=182, foot=180, ua=80, fa=100, hl=('leg',))
OUT['bat:unwind'] = figure(P(j1, lambda j: wall(j) + towel(j) + tripod(j), groin) + cap('both tripods even, groin soft', 75), P(j2, lambda j: wall(j) + towel(j) + tripod(j), groin) + cap('when easy, slide a little higher', 75), 'lower-body unwind lift')
# ---- day 6: pelvic axis isolation (feet on the wall at 90/90, only the big-toe balls touch, legs rotate in and out from the hip)
def toeball(j): return f'<circle cx="{j["toe"][0] + 1:.1f}" cy="{(j["ankle"][1] + j["toe"][1]) / 2 + 3:.1f}" r="2.6" fill="{HL}"/>'
def rot(j): kx, ky = j['knee']; return f'<path d="M{kx - 9:.1f},{ky + 3:.1f} A 9 4 0 0 0 {kx + 9:.1f},{ky + 3:.1f}" fill="none" stroke="{HL}" stroke-width="1.5"/><path d="M{kx + 9:.1f},{ky + 3:.1f} l-4,-1 m4,1 l-1,-4" stroke="{HL}" stroke-width="1.5" fill="none"/>'
j = lie(hip=(70, GROUND - 10), thigh=180, shin=90, foot=180, ua=80, fa=100, hl=('leg',))
OUT['bat:pelvaxis'] = figure(P(j, lambda j: wall(j) + toeball(j) + rot(j), lambda j: mark((j['hip'][0], j['hip'][1] - 4), 7)) + cap('one leg: roll in and out from the hip', 75), P(j, lambda j: wall(j) + toeball(j) + rot(j), lambda j: mark((j['hip'][0], j['hip'][1] - 4), 7)) + cap('then both legs together', 75), 'pelvic axis isolation')
# ---- extra (not BAT): ankle and arch strength, 3 banded drills
def band(a, b): return line(a, b, '#8A6D5B', 3)
def bigtoe(j, k='toe'): return f'<circle cx="{j[k][0]:.1f}" cy="{j[k][1] - 1:.1f}" r="2.6" fill="{HL}"/>'
def sit(**k): d = dict(hip=(62, GROUND - 34), torso=0, thigh=90, shin=0, foot=90, ua=10, fa=60, ground=False); d.update(k); return pose(**d)
from figs import poly, v, add, L as FL
def cross(j, foot):  # working ankle crossed over the other knee (figure-4), drawn on top
    hip, k1 = j['hip'], j['knee']
    k2 = (hip[0] + 13, hip[1] - 11); a2 = (k1[0] + 3, k1[1] - 5); t2 = add(a2, v(foot, FL['foot']))
    j['toe2'] = t2
    return poly([hip, k2, a2, t2], HL)
from figs import bench, pose, stand
seat = lambda j: bench(40, GROUND - 34, 36)
ja = sit(); jb = sit()
def tp(foot, extra=lambda j: ''):
    return lambda j: cross(j, foot) + band(j['toe2'], (j['toe'][0] + 2, GROUND)) + extra(j)
OUT['ext:tibpost'] = figure(P(ja, seat, tp(70)) + cap('ankle over the other knee', 75), P(jb, seat, tp(150, lambda j: bigtoe(j, 'toe2'))) + cap('raise up and in, slow down', 75), 'banded posterior tibialis raise')
j1 = stand(thigh=0, shin=0, foot=90, ua=10, fa=10, hl=('leg',)); j2 = stand(thigh=0, shin=0, foot=30, ua=10, fa=10, hl=('leg',))
def capR(*lines): return '<text x="54" y="40" font-size="8.5" text-anchor="end" fill="#888780">' + ''.join(f'<tspan x="54" dy="{0 if i == 0 else 11}">{l}</tspan>' for i, l in enumerate(lines)) + '</text>'
heelup = lambda j: f'<path d="M{j["ankle"][0] - 6:.1f},{GROUND - 2:.1f} v-9 m-3,3 l3,-3 l3,3" fill="none" stroke="{HL}" stroke-width="1.3"/>'
floorband = lambda j: f'<line x1="{j["ankle"][0] - 12:.1f}" y1="{GROUND - 1.5:.1f}" x2="{j["toe"][0] + 4:.1f}" y2="{GROUND - 1.5:.1f}" stroke="#B5483F" stroke-width="3.5" stroke-linecap="round"/>'
OUT['ext:calfiso'] = figure(P(j1, floorband, bigtoe) + capR('band stretched', 'on the floor,', 'big toes pin it'), P(j2, floorband, lambda j: bigtoe(j) + heelup(j)) + capR('heels up,', 'stay up,', 'band stays taut'), 'calf isometric with big-toe pressure')
footband = lambda j: f'<rect x="{(j["ankle"][0] + j["toe"][0]) / 2 - 3.5:.1f}" y="{(j["ankle"][1] + j["toe"][1]) / 2 - 2.5:.1f}" width="7" height="5" rx="1" fill="#B5483F"/>'
k1 = stand(torso=12, thigh=30, shin=-25, foot=90, ua=65, fa=75, hl=('leg',)); k2 = stand(torso=12, thigh=30, shin=-25, foot=15, ua=65, fa=75, hl=('leg',))
box = lambda j: f'<rect x="{j["hand"][0] + 1:.1f}" y="{j["hand"][1] - 4:.1f}" width="16" height="{GROUND - j["hand"][1] + 4:.1f}" rx="2" fill="#D3D1C7"/>'
OUT['ext:bkcalf'] = figure(P(k1, lambda j: box(j) + footband(j)) + cap('hands on a box or wall, knees bent', 75), P(k2, lambda j: box(j) + footband(j), lambda j: bigtoe(j) + heelup(j)) + cap('up onto the toes, then slowly down', 75), 'bent-knee calf raise, band round the feet')
json.dump(OUT, open('/tmp/batfig/figs.json', 'w'))
html = '<html><body style="width:420px;background:#fff">' + ''.join(f'<div>{k}</div>' + v for k, v in OUT.items()) + '</body></html>'
open('/tmp/batfig/p.html', 'w').write(html)
