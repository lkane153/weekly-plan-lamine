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
