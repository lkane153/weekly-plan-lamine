"""Week 1 BAT figures, animated: left = getting into the set-up, right = the movement."""
import sys, json
sys.path.insert(0, '/home/claude/scripts'); sys.path.insert(0, '/home/claude/weekly-plan-lamine/tools')
from figs import pose, poly, figure, mark, line, add, v, GROUND, INK, BACK, HL, PROP, floor, draw
from lib2 import lie, cap
from animfig import morph, fade, setup, loop
OUT = {}
def ring(c, r): return f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="{r}" fill="none" stroke="{HL}" stroke-width="1.5"/>'
def ribs(j): return ((j['hip'][0] + j['neck'][0]) / 2 - 2, j['hip'][1] - 5)
def flat(hx, two=False, **k):
    d = dict(hip=(hx, GROUND - 8), thigh=90, shin=90, foot=180, ua=90, fa=90)
    if two: d.update(thigh2=90, shin2=90, foot2=180)
    d.update(k); return lie(**d)
def hook(hx, y=GROUND - 10, **k):  # lying, knees bent, feet flat on the floor
    d = dict(hip=(hx, y), thigh=160, shin=20, foot=110, ua=90, fa=90); d.update(k); return lie(**d)
def breathe(j, base=7):  # rib ring grows on the inhale, shrinks on the exhale
    return [ring(ribs(j), base), ring(ribs(j), base + 4), ring(ribs(j), base)]
def panel(body, props='', text=''): return floor() + props + body + cap(text, 75)

# day 1 · supine breathing, calves on a chair
def chair(j):
    k, a = j['knee'], j['ankle']; y = a[1] + 4; x0, x1 = k[0] - 2, a[0] + 10
    return (f'<rect x="{x0:.0f}" y="{y:.0f}" width="{x1-x0:.0f}" height="5" rx="2" fill="#D3D1C7"/>' + line((x0 + 3, y + 5), (x0 + 3, GROUND), PROP, 2) +
            line((x1 - 3, y + 5), (x1 - 3, GROUND), PROP, 2) + line((x1 - 2, y), (x1 + 4, y - 30), PROP, 2))
def cushion(j): return f'<circle cx="{j["knee"][0]:.1f}" cy="{j["knee"][1]:.1f}" r="4" fill="#F5C4B3"/>'
F = lie(hip=(70, GROUND - 8), thigh=180, shin=90, ua=80, fa=100)
N = flat(70)
S = panel(setup(N, F, cushion(N), cushion(F)), chair(F), 'lie back, calves on the chair, hands on ribs')
M = panel(morph([draw(F) + r for r in breathe(F)], [0, .45, 1], 6), chair(F) + cushion(F), 'inhale into the side ribs, long exhale')
OUT['bat:supine'] = figure(S, M, 'supine breathing')

# day 2 · knee lift rotation (top view roll as a cross-fade)
def top(arm_lead_angle=0):
    s = f'<circle cx="30" cy="62" r="9" fill="#fff" stroke="{INK}" stroke-width="3"/>' + poly([(40, 62), (84, 62)], INK)
    s += poly([(84, 62), (90, 86), (114, 88)], INK) + poly([(84, 62), (92, 84), (116, 84)], BACK)
    s += poly([(44, 62), (50, 92)], BACK) + poly([(44, 62), (56, 90)], HL)
    return s + f'<path d="M60 30 A34 34 0 0 1 66 92" fill="none" stroke="{HL}" stroke-width="1.5" stroke-dasharray="3 3"/>'
F = lie(hip=(84, GROUND - 8), thigh=180, shin=90, ua=180, fa=180)
N = flat(84)
S = panel(setup(N, F), '', 'knees up to 90°, arms up to the ceiling')
M = floor() + fade([draw(F), top()], [0, .3, .5, .8, 1], 7, [[1, 1, 0, 0, 1], [0, 0, 1, 1, 0]]) + cap('arm leads, body rolls as one', 75)
OUT['bat:kneerot'] = figure(S, M, 'knee lift rotation')
# day 2 · single-leg flexion rotation
def rolled():
    s = f'<circle cx="30" cy="62" r="9" fill="#fff" stroke="{INK}" stroke-width="3"/>' + poly([(40, 62), (84, 62)], INK)
    s += poly([(84, 62), (110, 64), (134, 66)], INK) + poly([(84, 62), (100, 84), (112, 66)], HL)
    s += poly([(44, 62), (40, 36), (24, 30)], BACK) + poly([(44, 62), (46, 90)], BACK)
    return s + f'<path d="M64 26 A30 30 0 0 1 70 96" fill="none" stroke="{HL}" stroke-width="1.5" stroke-dasharray="3 3"/>'
F = lie(hip=(84, GROUND - 8), thigh=90, shin=90, thigh2=150, shin2=30, ua=180, fa=180, hl=('leg2',))
N = flat(84, two=True, ua=180, fa=180, hl=('leg2',))
S = panel(setup(N, F, ring(N['ankle2'], 0), ring(F['ankle2'], 6)), '', 'heel just above the other knee')
M = floor() + fade([draw(F) + ring(F['ankle2'], 6), rolled()], [0, .3, .5, .8, 1], 7, [[1, 1, 0, 0, 1], [0, 0, 1, 1, 0]]) + cap('relax and roll over as one', 75)
OUT['bat:legrot'] = figure(S, M, 'single-leg flexion rotation')

# day 3 · feet on the wall at 90/90, towel under the hips, ball between the knees
def wallx(j): return j['ankle'][0] + 6
def towel(j): return f'<rect x="{j["hip"][0]-12:.0f}" y="{GROUND-6:.0f}" width="22" height="6" rx="2" fill="#B4B2A9"/>'
def ball(j): return f'<circle cx="{j["knee"][0]:.1f}" cy="{j["knee"][1]:.1f}" r="5" fill="#B5D4F4"/>'
F = lie(hip=(70, GROUND - 10), thigh=180, shin=90, ua=140, fa=60)
N = hook(66, ua=140, fa=60)
W = line((wallx(F), 62), (wallx(F), GROUND), PROP, 4)
S = panel(setup(N, F, ball(N), ball(F)), W + towel(F), 'feet on the wall, hips and knees 90°')
M = panel(morph([draw(F) + ball(F) + r for r in breathe(F, 8)], [0, .3, 1], 7), W + towel(F), 'long soft exhale, pelvic floor lifts')
OUT['bat:pelvlift'] = figure(S, M, 'pelvic lift breathing')
F2 = lie(hip=(70, GROUND - 10), thigh=180, shin=90, ua=170, fa=300)
nose = lambda j, o: f'<circle cx="{j["neck"][0]-12:.1f}" cy="{j["neck"][1]-8:.1f}" r="5" fill="none" stroke="{HL}" stroke-width="1.5" opacity="{o}"/>'
M = panel(morph([draw(F) + ball(F) + ring(ribs(F), 8) + nose(F, 0), draw(F2) + ball(F2) + ring(ribs(F2), 8) + nose(F2, 1), draw(F2) + ball(F2) + ring(ribs(F2), 12) + nose(F2, 1), draw(F2) + ball(F2) + ring(ribs(F2), 12) + nose(F2, 1), draw(F) + ball(F) + ring(ribs(F), 8) + nose(F, 0)],
                  [0, .25, .45, .75, 1], 8), W + towel(F), 'empty, pinch nose, false inhale 3 s')
OUT['bat:recoil'] = figure(panel(setup(N, F, ball(N), ball(F)), W + towel(F), 'same set-up on the wall'), M, 'elastic recoil')

# day 4 · one leg up at 90/90, tissue gripped under the toes
def tissue(j, k='toe'): return f'<ellipse cx="{j[k][0]:.1f}" cy="{j[k][1]:.1f}" rx="4" ry="3" fill="#fff" stroke="{BACK}" stroke-width="1"/>'
REST = dict(thigh2=135, shin2=45, foot2=90)
def air(foot, **k): d = dict(hip=(78, GROUND - 8), thigh=180, shin=90, foot=foot, ua=80, fa=100, hl=('leg',)); d.update(REST); d.update(k); return lie(**d)
N4 = lie(hip=(78, GROUND - 8), thigh=90, shin=90, foot=180, ua=80, fa=100, hl=('leg',), thigh2=135, shin2=45, foot2=90)
def S4(F, txt='lift one leg to 90/90, grip the tissue'): return panel(setup(N4, F, tissue(N4), tissue(F)), '', txt)
j1, j2 = air(205), air(130)
OUT['bat:ankleflex'] = figure(S4(j1), panel(loop([j1, j2, j1], [0, .5, 1], 4, tissue), '', 'toes back, then point, slow'), 'ankle flexion and extension')
orb = [air(a) for a in (150, 175, 205, 175, 150)]
OUT['bat:anklecirc'] = figure(S4(air(180)), panel(loop(orb, [0, .25, .5, .75, 1], 3, tissue), '', 'apple-size circles, 10 each way'), 'ankle circles')
jf, je = air(215, thigh=215, shin=110), air(160, thigh=145, shin=125)
OUT['bat:cycle1'] = figure(S4(jf), panel(loop([jf, je, jf], [0, .5, 1], 4, tissue), '', 'ankle, knee, hip bend and extend together'), 'single-leg cycling')
ja = lie(hip=(78, GROUND - 8), thigh=215, shin=110, foot=215, thigh2=145, shin2=125, foot2=160, ua=80, fa=100, hl=('leg', 'leg2'))
jb = lie(hip=(78, GROUND - 8), thigh=145, shin=125, foot=160, thigh2=215, shin2=110, foot2=215, ua=80, fa=100, hl=('leg', 'leg2'))
N4b = lie(hip=(78, GROUND - 8), thigh=90, shin=90, foot=180, thigh2=90, shin2=90, foot2=180, ua=80, fa=100, hl=('leg', 'leg2'))
tt = lambda j: tissue(j) + tissue(j, 'toe2')
OUT['bat:cycle2'] = figure(panel(setup(N4b, ja, tt(N4b), tt(ja)), '', 'both legs up, tissue under each foot'), panel(loop([ja, jb, ja], [0, .5, 1], 4, tt), '', 'one bends as the other extends'), 'alternating cycling')

# day 5 · unwind lift
def tripod(j): return ''.join(f'<circle cx="{j["ankle"][0] + 3:.1f}" cy="{y:.1f}" r="2.2" fill="{HL}"/>' for y in (j['ankle'][1], (j['ankle'][1] + j['toe'][1]) / 2, j['toe'][1]))
j1 = lie(hip=(64, GROUND - 10), thigh=135, shin=182, foot=180, ua=80, fa=100, hl=('leg',))
j2 = lie(hip=(64, GROUND - 10), thigh=158, shin=182, foot=180, ua=80, fa=100, hl=('leg',))
N5 = hook(60, ua=80, fa=100, hl=('leg',))
W5 = line((wallx(j1), 40), (wallx(j1), GROUND), PROP, 4)
OUT['bat:unwind'] = figure(panel(setup(N5, j1, tripod(N5), tripod(j1)), W5 + towel(j1), 'close to the wall, feet flat on it'),
                           panel(loop([j1, j1, j2, j2, j1], [0, .2, .5, .8, 1], 8, tripod), W5 + towel(j1), 'tripods even, slide higher when easy'), 'lower-body unwind lift')

# day 6 · pelvic axis isolation: knee rolls in and out from the hip (arrow flips)
def toeball(j): return f'<circle cx="{j["toe"][0] + 1:.1f}" cy="{(j["ankle"][1] + j["toe"][1]) / 2 + 3:.1f}" r="2.6" fill="{HL}"/>'
F = lie(hip=(70, GROUND - 10), thigh=180, shin=90, foot=180, ua=80, fa=100, hl=('leg',))
N6 = hook(66, ua=80, fa=100, hl=('leg',))
W6 = line((wallx(F), 62), (wallx(F), GROUND), PROP, 4)
kx, ky = F['knee']
arcA = f'<path d="M{kx - 9:.1f},{ky + 3:.1f} A 9 4 0 0 0 {kx + 9:.1f},{ky + 3:.1f}" fill="none" stroke="{HL}" stroke-width="1.5"/><path d="M{kx + 9:.1f},{ky + 3:.1f} l-4,-1 m4,1 l-1,-4" stroke="{HL}" stroke-width="1.5" fill="none"/>'
arcB = f'<path d="M{kx + 9:.1f},{ky + 3:.1f} A 9 4 0 0 1 {kx - 9:.1f},{ky + 3:.1f}" fill="none" stroke="{HL}" stroke-width="1.5"/><path d="M{kx - 9:.1f},{ky + 3:.1f} l4,-1 m-4,1 l1,-4" stroke="{HL}" stroke-width="1.5" fill="none"/>'
Fin = lie(hip=(70, GROUND - 10), thigh=176, shin=88, foot=176, ua=80, fa=100, hl=('leg',))
M = floor() + W6 + loop([F, Fin, F], [0, .5, 1], 3, toeball) + fade([arcA, arcB], [0, .45, .5, .95, 1], 3, [[1, 1, 0, 0, 1], [0, 0, 1, 1, 0]]) + cap('roll in and out from the hip, 20 each', 75)
OUT['bat:pelvaxis'] = figure(panel(setup(N6, F, toeball(N6), toeball(F)), W6, 'feet on the wall, only big-toe balls touch'), M, 'pelvic axis isolation')

json.dump(OUT, open('/tmp/batfig/w1.json', 'w'))
open('/tmp/batfig/w1.html', 'w').write('<html><body style="width:420px;background:#fff">' + ''.join(f'<div style="font:10px sans-serif">{k}</div>' + v for k, v in OUT.items()) + '</body></html>')
print(len(OUT))
