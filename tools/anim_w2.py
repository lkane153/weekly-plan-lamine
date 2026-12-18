"""Days 8, 15, 16 BAT figures, animated: left = getting into the set-up, right = the movement."""
import sys, json
sys.path.insert(0, '/home/claude/scripts'); sys.path.insert(0, '/home/claude/weekly-plan-lamine/tools')
from figs import pose, poly, figure, mark, line, add, v, L, GROUND, INK, BACK, HL, PROP, floor, draw, stand
from lib2 import lie, cap
from animfig import morph, fade
OUT = {}
def panel(body, props='', text=''): return floor() + props + body + cap(text, 75)
def ring(c, r, op=1): return f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="{r}" fill="none" stroke="{HL}" stroke-width="1.5" opacity="{op}"/>'
def seq(js, kt, dur, extra=lambda j, i: ''): return morph([draw(j) + extra(j, i) for i, j in enumerate(js)], kt, dur)

# ---- day 8 · triple flexion (side view)
H = ('leg',)
up = stand(thigh=0, shin=0, foot=90, ua=5, fa=5, hl=H)
toes = stand(thigh=0, shin=0, foot=30, ua=5, fa=5, hl=H)
soft = stand(thigh=6, shin=-6, foot=90, ua=5, fa=5, hl=H)
curl = stand(torso=35, thigh=8, shin=-8, foot=90, ua=20, fa=10, hl=H)
fold = stand(torso=65, thigh=65, shin=-30, foot=90, ua=15, fa=5, hl=H)
roll = stand(torso=-45, thigh=135, shin=30, foot=120, ua=125, fa=60, hl=H)
S8 = panel(seq([up, up, toes, toes, soft, soft, up], [0, .1, .3, .45, .65, .9, 1], 6), '', 'heels together, rise up, heels down soft')
OUT['bat:tflex'] = figure(S8, panel(seq([soft, curl, fold, fold, roll, roll, fold, soft], [0, .15, .35, .45, .6, .7, .85, 1], 8), '', 'curl, fold together, roll back'), 'triple flexion phase')
OUT['bat:tflexext'] = figure(S8, panel(seq([soft, curl, fold, fold, soft, up, soft], [0, .18, .38, .5, .72, .86, 1], 7), '', 'fold, push the floor, spine unrolls last'), 'triple flexion and extension')

# ---- day 15 · arm release (side view, arm forward)
A = ('arm',)
down = stand(ua=5, fa=5, hl=A)
fwd = stand(ua=80, fa=90, hl=A)
def flick(j, on):
    x, y = j['hand']
    return ''.join(f'<line x1="{x+4+3*i:.1f}" y1="{y-6+6*i:.1f}" x2="{x+10+5*i:.1f}" y2="{y-9+8*i:.1f}" stroke="{HL}" stroke-width="1.3" opacity="{on}"/>' for i in range(3))
S15 = panel(seq([down, down, fwd, fwd, down], [0, .15, .45, .85, 1], 5), '', 'stand relaxed, both arms forward')
fl = [0, 1, 0, 1, 0, 1, 0]
OUT['bat:fflick'] = figure(S15, panel(seq([fwd] * 7, [0, .15, .3, .45, .6, .75, 1], 3, lambda j, i: flick(j, fl[i])), '', 'curl under the thumb, flick out'), 'finger flicks')
def turn(j, a):  # thumb tick at the hand rotating around the forearm axis
    h = j['hand']; return f'<path d="M{h[0]:.1f} {h[1]:.1f} L{add(h, v(a, 9))[0]:.1f} {add(h, v(a, 9))[1]:.1f}" stroke="{HL}" stroke-width="2.2" stroke-linecap="round"/>'
ang = [180, 100, 0, 100, 180, 260, 180]
OUT['bat:wristrot'] = figure(S15, panel(seq([fwd] * 7, [0, .17, .33, .5, .67, .83, 1], 4, lambda j, i: turn(j, ang[i])), '', 'fingers long, turn in and out fully'), 'wrist pronation and supination')
tuck = stand(ua=8, fa=100, hl=A)
curlh = stand(ua=8, fa=110, hl=A)
def grip(j, r): h = j['hand']; return f'<circle cx="{h[0]:.1f}" cy="{h[1]:.1f}" r="{r}" fill="none" stroke="{HL}" stroke-width="1.5"/>'
S15b = panel(seq([down, down, tuck, tuck, down], [0, .15, .45, .85, 1], 5), '', 'elbows against your sides at 90°')
OUT['bat:fixelbow'] = figure(S15b, panel(seq([tuck, curlh, curlh, tuck, tuck], [0, .3, .45, .75, 1], 4, lambda j, i: grip(j, [1.5, 4, 4, 1.5, 1.5][i]) + turn(j, [60, 120, 120, 300, 60][i])), '', 'curl in + turn in, open + turn out'), 'fixed-elbow wrist rotation')

# ---- day 16 · rib re-opening
MAT = '<rect x="12" y="44" width="126" height="56" rx="4" fill="#EEF3F8"/>'
def mat(j): return f'<rect x="{j["head"][0]-10:.0f}" y="{j["head"][1]-6:.0f}" width="16" height="12" rx="3" fill="#B4B2A9"/><circle cx="{j["knee"][0]:.1f}" cy="{j["knee"][1]:.1f}" r="4" fill="#B5D4F4"/>'
flatL = lie(hip=(92, 66), thigh=90, shin=90, ua=90, fa=90, ground=False)
side = lie(hip=(92, 66), thigh=0, shin=90, ua=0, fa=-90, ground=False)
reach = lie(hip=(92, 66), thigh=0, shin=90, ua=-10, fa=-100, ground=False)
rc = lambda j: (j['neck'][0] + 14, j['neck'][1] + 2)
S16a = floor() + MAT + morph([draw(j) + mat(j) for j in (flatL, flatL, side, side, flatL)], [0, .15, .5, .85, 1], 6) + cap('from above: hips, knees, arm at 90°', 75)
M16a = floor() + MAT + morph([draw(side) + mat(side) + ring(rc(side), 6), draw(side) + mat(side) + ring(rc(side), 10), draw(reach) + mat(reach) + ring(rc(reach), 10), draw(side) + mat(side) + ring(rc(side), 6)], [0, .4, .7, 1], 7) + cap('exhale low ribs, inhale to the armpit', 75)
OUT['bat:side9090'] = figure(S16a, M16a, 'side-lying 90/90 breathing')
def fv2(cx=80, la=(0, 0), ra=(0, 0), ll=(0, 0), rl=(0, 0), hl=(), rlk=1.0):
    hipy = GROUND - L['thigh'] - L['shin']; hip = (cx, hipy); neck = add(hip, v(180, 1), L['torso']); head = add(neck, v(180, 1), L['head'] + 3)
    shR, shL = (neck[0] - 9, neck[1] + 4), (neck[0] + 9, neck[1] + 4); hR, hL = (cx - 6, hipy), (cx + 6, hipy)
    def limb(o, a, l1, l2): m = add(o, v(a[0], l1)); e = add(m, v(a[1], l2)); return [o, m, e]
    legR, legL = limb(hR, rl, L['thigh'] * rlk, L['shin']), limb(hL, ll, L['thigh'], L['shin'])
    armR, armL = limb(shR, ra, L['ua'], L['fa']), limb(shL, la, L['ua'], L['fa'])
    s = poly([shR, shL], INK) + poly([hR, hL], INK) + poly([hip, neck], INK)
    s += f'<circle cx="{head[0]:.1f}" cy="{head[1]:.1f}" r="{L["head"]}" fill="none" stroke="{INK}" stroke-width="3"/>'
    for nm, pts in (('rl', legR), ('ll', legL), ('ra', armR), ('la', armL)): s += poly(pts, HL if nm in hl else INK)
    return s, armR[1]
rest, el = fv2(ra=(-8, -4), la=(8, 4), hl=('ra', 'rl'))
onwall, el = fv2(ra=(-90, 180), la=(90, 90), hl=('ra', 'rl'))
kneeup, _ = fv2(ra=(-90, 180), la=(90, 90), rl=(170, 0), rlk=0.35, hl=('ra', 'rl'))
W = line((el[0] - 3, 12), (el[0] - 3, GROUND), PROP, 4)
OUT['bat:ribcross'] = figure(floor() + W + morph([rest, rest, onwall, onwall, rest], [0, .15, .5, .85, 1], 6) + cap('side-on, forearm and hand on the wall', 75),
                             floor() + W + morph([onwall, kneeup, kneeup, onwall, onwall], [0, .25, .7, .9, 1], 6) + cap('push away, wall-side knee up, hold', 75), 'rib expansion cross')
tall = stand(ua=150, fa=180, hl=A)
lean = stand(torso=18, thigh=-18, shin=-18, foot=72, ua=110, fa=172, hl=A)
push = stand(torso=15, thigh=-15, shin=-15, foot=75, ua=118, fa=170, hl=A)
Wp = line((lean['elbow'][0] + 4, 12), (lean['elbow'][0] + 4, GROUND), PROP, 4)
rk = lambda j: (j['neck'][0] - 4, j['neck'][1] + 8)
OUT['bat:diamondplank'] = figure(panel(seq([tall, tall, lean, lean, tall], [0, .15, .5, .85, 1], 6), Wp, 'diamond hands, lean onto forearms'),
                                 panel(seq([lean, push, push, lean], [0, .4, .7, 1], 6, lambda j, i: ring(rk(j), [6, 9, 9, 6][i])), Wp, 'push the wall away, breathe up'), 'diamond-elbow wall plank')
json.dump(OUT, open('/tmp/batfig/w2.json', 'w'))
open('/tmp/batfig/w2.html', 'w').write('<html><body style="width:420px;background:#fff">' + ''.join(f'<div style="font:10px sans-serif">{k}</div>' + v for k, v in OUT.items()) + '</body></html>')
print(len(OUT))
