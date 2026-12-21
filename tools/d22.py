"""Day 22 tripod rebalancing: left = rear view, books under the missing half of each heel; right = triple flexion and extension on the books."""
import sys, json, math
sys.path.insert(0, '/home/claude/scripts'); sys.path.insert(0, '/home/claude/weekly-plan-lamine/tools')
from figs import figure, floor, draw, stand, GROUND, INK, HL, PROP
from lib2 import cap
from animfig import morph, fade
G = GROUND
def rot(p, c, a):
    a = math.radians(a); x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a))
def leg(cx, ang, lift, col):
    """rear view: heel 16 wide x 11 high; ang tilts about the grounded corner; lift raises the level heel onto a book"""
    piv = (cx + (8 if ang > 0 else -8), G) if ang else (cx, G - lift)
    pts = [(cx - 8, G - lift), (cx + 8, G - lift), (cx + 6, G - lift - 11), (cx - 6, G - lift - 11)]
    pts = [rot(p, piv, ang) for p in pts]
    top = ((pts[2][0] + pts[3][0]) / 2, (pts[2][1] + pts[3][1]) / 2); dx, dy = top[0] - (pts[0][0] + pts[1][0]) / 2, top[1] - (pts[0][1] + pts[1][1]) / 2
    n = math.hypot(dx, dy); knee = (top[0] + dx / n * 52, top[1] + dy / n * 52)
    poly = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    return (f'<polygon points="{poly}" fill="none" stroke="{col}" stroke-width="2.4" stroke-linejoin="round"/>'
            f'<line x1="{top[0]:.1f}" y1="{top[1]:.1f}" x2="{knee[0]:.1f}" y2="{knee[1]:.1f}" stroke="{col}" stroke-width="3" stroke-linecap="round"/>')
LX, RX = 50, 100
# viewer looks from behind: the person's left foot is on the left. Left heel leans in (outer = left edge lifts), right heel leans out (inner = left edge lifts)
before = leg(LX, 10, 0, HL) + leg(RX, 10, 0, HL)
def onboard(cx):
    a = math.degrees(math.atan2(6, 20)); bc = (cx, G - 5.5)
    pts = [rot(p, bc, a) for p in [(cx - 8, bc[1]), (cx + 8, bc[1]), (cx + 6, bc[1] - 11), (cx - 6, bc[1] - 11)]]
    top = rot((cx, bc[1] - 11), bc, a); knee = (top[0], top[1] - 52)
    poly = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    return (f'<polygon points="{poly}" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"/>'
            f'<line x1="{top[0]:.1f}" y1="{top[1]:.1f}" x2="{knee[0]:.1f}" y2="{knee[1]:.1f}" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
after = onboard(LX) + onboard(RX)
book = lambda x: f'<circle cx="{x + 1:.1f}" cy="{G - 3}" r="3" fill="#5F5E5A"/><line x1="{x - 2:.1f}" y1="{G - 7.5}" x2="{x + 20:.1f}" y2="{G - 1}" stroke="{PROP}" stroke-width="3" stroke-linecap="round"/>'
books = book(LX - 10) + book(RX - 10)
lab = f'<text x="{LX}" y="{G + 8}" text-anchor="middle" font-size="7" fill="{INK}">L · outer</text><text x="{RX}" y="{G + 8}" text-anchor="middle" font-size="7" fill="{INK}">R · inner</text>'
kt = [0, .3, .45, .6, .9, 1]
A = floor() + morph([before, before, before, after, after, before], kt, 7) + fade([books], kt, 7, [[0, 0, 1, 1, 1, 0]]) + lab + cap('from behind: bar under the lifted edge', 75)
H = ('leg',)
up = stand(thigh=0, shin=0, foot=90, ua=5, fa=5, hl=H); soft = stand(thigh=6, shin=-6, foot=90, ua=5, fa=5, hl=H)
curl = stand(torso=35, thigh=8, shin=-8, foot=90, ua=20, fa=10, hl=H); fold = stand(torso=65, thigh=65, shin=-30, foot=90, ua=15, fa=5, hl=H)
sb = f'<rect x="58" y="{G - 2}" width="30" height="3" rx="1" fill="{PROP}"/>'
B = floor() + sb + morph([draw(j) for j in (soft, curl, fold, fold, soft, up, soft)], [0, .18, .38, .5, .72, .86, 1], 7) + cap('sink, push the floor away', 75)
OUT = {'bat:tripod': figure(A, B, 'tripod rebalancing on books')}
json.dump(OUT, open('/tmp/batfig/d22.json', 'w'))
open('/tmp/batfig/d22.html', 'w').write('<html><body style="width:420px;background:#fff">' + OUT['bat:tripod'] + '</body></html>')
