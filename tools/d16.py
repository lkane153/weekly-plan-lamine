import sys, json
sys.path.insert(0, '/home/claude/scripts')
from figs import figure, P, stand, HL, INK, line, PROP, GROUND, mark, add, v, L, poly, floor
from lib2 import cap, arc, lie, fvp
OUT = {}
def fv2(cx=75, hipy=70, la=(0, 0), ra=(0, 0), ll=(0, 0), rl=(0, 0), hl=(), rlk=1.0):
    hip = (cx, hipy); neck = add(hip, v(180, 1), L['torso']); head = add(neck, v(180, 1), L['head'] + 3)
    shR, shL = (neck[0] - 9, neck[1] + 4), (neck[0] + 9, neck[1] + 4); hR, hL = (cx - 6, hipy), (cx + 6, hipy)
    def limb(o, a, l1, l2): m = add(o, v(a[0], l1)); e = add(m, v(a[1], l2)); return [o, m, e]
    legR, legL = limb(hR, rl, L['thigh'] * rlk, L['shin']), limb(hL, ll, L['thigh'], L['shin'])
    armR, armL = limb(shR, ra, L['ua'], L['fa']), limb(shL, la, L['ua'], L['fa'])
    s = poly([shR, shL], INK) + poly([hR, hL], INK) + poly([hip, neck], INK)
    s += f'<circle cx="{head[0]:.1f}" cy="{head[1]:.1f}" r="{L["head"]}" fill="none" stroke="{INK}" stroke-width="3"/>'
    for nm, pts in (('rl', legR), ('ll', legL), ('ra', armR), ('la', armL)): s += poly(pts, HL if nm in hl else INK)
    return floor() + s, dict(shR=shR, elbowR=armR[1])
OUT_ = {}
# 1 side-lying 90/90 seen from above, on a mat
j = lie(hip=(92, 66), thigh=0, shin=90, ua=0, fa=-90, ground=False)
mat = lambda j: f'<rect x="12" y="44" width="126" height="56" rx="4" fill="#EEF3F8"/>' + f'<rect x="{j["head"][0]-10:.0f}" y="{j["head"][1]-6:.0f}" width="16" height="12" rx="3" fill="#B4B2A9"/>' + f'<circle cx="{j["knee"][0]:.1f}" cy="{j["knee"][1]:.1f}" r="4" fill="#B5D4F4"/>'
rib = lambda j: mark((j['neck'][0] + 14, j['neck'][1] + 2), 8)
OUT['bat:side9090'] = figure(P(j, mat, rib) + cap('from above: hips, knees, arms at 90°', 75), P(j, mat, lambda j: rib(j) + mark((j['neck'][0] + 4, j['neck'][1] - 5), 5)) + cap('exhale low ribs, inhale to the armpit', 75), 'side-lying 90/90 breathing')
# 2 rib expansion cross, front view, wall at screen left
s1, a = fv2(cx=80, hipy=GROUND - L['thigh'] - L['shin'], ra=(-90, 180), la=(90, 90), hl=('ra',))
s2, _ = fv2(cx=80, hipy=GROUND - L['thigh'] - L['shin'], ra=(-90, 180), la=(90, 90), rl=(170, 0), rlk=0.35, hl=('ra', 'rl'))
W = line((a['elbowR'][0] - 3, 12), (a['elbowR'][0] - 3, GROUND), PROP, 4)
OUT['bat:ribcross'] = figure(W + s1 + cap('forearm on the wall, push away', 75), W + s2 + cap('wall-side knee up to 90°, hold', 75), 'rib expansion cross')
# 3 diamond-elbow wall plank
s3, _ = fv2(cx=75, hipy=GROUND - L['thigh'] - L['shin'], ra=(-125, 130), la=(125, -130), hl=('ra', 'la'))
lean = stand(torso=18, thigh=-18, shin=-18, foot=72, ua=110, fa=172, hl=('arm',))
Wp = lambda j: line((j['elbow'][0] + 4, 12), (j['elbow'][0] + 4, GROUND), PROP, 4)
OUT['bat:diamondplank'] = figure(s3 + cap('hands in a diamond, elbows ~120°', 75), P(lean, Wp) + cap('lean in, push the wall away', 75), 'diamond-elbow wall plank')
json.dump(OUT, open('/tmp/batfig/d16.json', 'w'))
open('/tmp/batfig/d16.html', 'w').write('<html><body style="width:420px;background:#fff">' + ''.join(OUT.values()) + '</body></html>')
