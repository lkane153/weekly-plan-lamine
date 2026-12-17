import sys, json, math
sys.path.insert(0, '/home/claude/scripts')
from figs import figure, P, stand, HL, INK, BACK, PROP, GROUND, L, v, add, line, floor, wall, mark
from lib2 import cap
OUT = {}
CX, HY = 75, GROUND - L['thigh'] - L['shin']
NECK = (CX, HY - L['torso']); HEAD = (CX, NECK[1] - L['head'] - 3)
SHR, SHL = (CX - 9, NECK[1] + 4), (CX + 9, NECK[1] + 4)
def arm(sh, a):
    e = add(sh, v(a[0], L['ua'])); h = add(e, v(a[1], L['fa'])); return [sh, e, h]
def d(pts): return 'M' + ' L'.join('%.1f %.1f' % p for p in pts)
def tick(h, ang, ln=9): return [h, add(h, v(ang, ln))]
def anim(attr, vals, dur, kt):
    return f'<animate attributeName="{attr}" dur="{dur}s" repeatCount="indefinite" keyTimes="{kt}" values="{";".join(vals)}" calcMode="spline" keySplines="{";".join(["0.45 0 0.55 1"] * (len(vals) - 1))}"/>'
def front(frames, dur, extra=''):
    """frames: list of (t, ra, la, rt, lt) with ra/la=(upper,fore) angles from down (+ toward screen right), rt/lt = thumb tick angle or None"""
    kt = ';'.join('%.3f' % f[0] for f in frames)
    s = floor() + f'<rect x="14" y="8" width="122" height="{GROUND-8}" rx="3" fill="#EEF0F2"/>' + floor()
    legs = [[(CX - 6, HY), (CX - 6, GROUND - 25), (CX - 6, GROUND)], [(CX + 6, HY), (CX + 6, GROUND - 25), (CX + 6, GROUND)]]
    for lg in legs: s += f'<path d="{d(lg)}" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
    s += f'<path d="{d([(CX-6,HY),(CX+6,HY)])}" stroke="{INK}" stroke-width="3"/><path d="{d([(CX,HY),NECK])}" stroke="{INK}" stroke-width="3"/>'
    s += f'<path d="{d([SHR,SHL])}" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
    s += f'<circle cx="{HEAD[0]}" cy="{HEAD[1]}" r="{L["head"]}" fill="#EEF0F2" stroke="{INK}" stroke-width="3"/>'
    for side, sh, ai, ti in (('r', SHR, 1, 3), ('l', SHL, 2, 4)):
        A = [d(arm(sh, f[ai])) for f in frames]
        s += f'<path d="{A[0]}" fill="none" stroke="{HL}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{anim("d", A, dur, kt)}</path>'
        T = [d(tick(arm(sh, f[ai])[2], f[ti] if f[ti] is not None else f[ai][1])) for f in frames]
        op = ['1' if f[ti] is not None else '0' for f in frames]
        s += f'<path d="{T[0]}" fill="none" stroke="{HL}" stroke-width="2" stroke-linecap="round">{anim("d", T, dur, kt)}{anim("opacity", op, dur, kt)}</path>'
    return s + extra
from figs import pose
def side_setup(text, dur=7):
    WX = 66
    def J(lean, hx):
        return pose(hip=(hx, 70), torso=-lean, thigh=lean, shin=lean, foot=90 + lean, ua=lean + 30, fa=lean + 120)
    import math
    A = 86; hl = A - 50 * math.sin(math.radians(12))
    fr = [(0, J(0, A)), (0.25, J(0, A)), (0.55, J(12, hl)), (0.85, J(12, hl)), (1, J(0, A))]
    kt = ';'.join('%.2f' % f[0] for f in fr)
    out = floor() + wall(WX - 4, 16)
    def path(keys, col):
        V = [d([f[1][k] for k in keys]) for f in fr]
        return f'<path d="{V[0]}" fill="none" stroke="{col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{anim("d", V, dur, kt)}</path>'
    BK = [d([add(f[1]['hip'], (-6, 2)), add(f[1]['neck'], (-6, -2))]) for f in fr]
    out += f'<path d="{BK[0]}" stroke="#D3D1C7" stroke-width="11" stroke-linecap="round" opacity="0.6">{anim("d", BK, dur, kt)}</path>'
    out += path(['hip', 'knee', 'ankle', 'toe'], INK) + path(['hip', 'neck'], INK) + path(['sh', 'elbow', 'hand'], INK)
    cx = [f'{f[1]["head"][0]:.1f}' for f in fr]; cy = [f'{f[1]["head"][1]:.1f}' for f in fr]
    out += f'<circle r="{L["head"]}" cx="{cx[0]}" cy="{cy[0]}" fill="#fff" stroke="{INK}" stroke-width="3">{anim("cx", cx, dur, kt)}{anim("cy", cy, dur, kt)}</circle>'
    ax = fr[0][1]['ankle'][0]
    out += f'<path d="M{WX-2} {GROUND+5} H{ax:.0f}" stroke="{HL}" stroke-width="1.5"/><text x="{(WX+ax)/2:.0f}" y="{GROUND+5}" font-size="7" fill="{HL}" text-anchor="middle" dy="-2">1 foot</text>'
    hp = fr[2][1]['hip']
    out += f'<circle cx="{WX-2}" cy="{hp[1]-6:.0f}" r="6" fill="none" stroke="{HL}" stroke-width="1.5" opacity="0">{anim("opacity", ["0","0","1","1","0"], dur, kt)}</circle>'
    return out + cap(text, 75)
DOWN_R, DOWN_L = (-8, -4), (8, 4)
OUTR, OUTL = (-90, -90), (90, 90)
REACHR, REACHL = (-94, -96), (94, 96)
# 1 ear-line reach: arms open wide at shoulder height, thumbs up, reach out on the inhale
f1 = [(0, DOWN_R, DOWN_L, None, None), (0.2, OUTR, OUTL, 180, 180), (0.4, REACHR, REACHL, 180, 180), (0.55, OUTR, OUTL, 180, 180), (0.7, REACHR, REACHL, 180, 180), (0.85, OUTR, OUTL, 180, 180), (1, DOWN_R, DOWN_L, None, None)]
OUT['bat:earline'] = figure(side_setup('feet together, heels 1 foot out, lean back'), front(f1, 7) + cap('arms wide, palms forward: inhale, reach', 75), 'wall-back parallel arm reach')
# 2 rotation focus: arms open, one arm turns out while the other turns in, then swap
f2 = [(0, DOWN_R, DOWN_L, None, None), (0.15, OUTR, OUTL, 180, 180), (0.35, REACHR, REACHL, 130, 0), (0.5, OUTR, OUTL, 180, 180), (0.7, REACHR, REACHL, 0, 230), (0.85, OUTR, OUTL, 180, 180), (1, DOWN_R, DOWN_L, None, None)]
OUT['bat:armrot'] = figure(side_setup('same set-up: low back on the wall'), front(f2, 8) + cap('one arm turns out, the other in', 75), 'arm reach, rotation focus')
# 3 draw the bow: push one arm out, draw the other elbow sideways, open the hands, then the other side
CROSS_R, CROSS_L = (-35, 95), (35, -95)
PUSH_L, DRAW_R = (90, 90), (-100, 55)      # push with the left arm (screen right), draw the right elbow out sideways
PUSH_R, DRAW_L = (-90, -90), (100, -55)
OPEN_R, OPEN_L = (-88, -92), (88, 92)
f3 = [(0, DOWN_R, DOWN_L, None, None), (0.08, CROSS_R, CROSS_L, None, None), (0.2, DRAW_R, PUSH_L, None, 180), (0.3, DRAW_R, PUSH_L, None, 180),
      (0.38, OPEN_R, OPEN_L, 180, 180), (0.46, DOWN_R, DOWN_L, None, None),
      (0.54, CROSS_R, CROSS_L, None, None), (0.66, PUSH_R, DRAW_L, 180, None), (0.76, PUSH_R, DRAW_L, 180, None),
      (0.84, OPEN_R, OPEN_L, 180, 180), (0.92, DOWN_R, DOWN_L, None, None), (1, DOWN_R, DOWN_L, None, None)]
OUT['bat:drawbow'] = figure(side_setup('set-up: low back stays on the wall'), front(f3, 12) + cap('cross, push, draw the elbow, open, sweep', 75), 'draw the bow')
json.dump(OUT, open('/tmp/batfig/d18.json', 'w'))
open('/tmp/batfig/d18.html', 'w').write('<html><body style="width:420px;background:#fff">' + ''.join(OUT.values()) + '</body></html>')
