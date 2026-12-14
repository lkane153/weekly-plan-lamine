import sys, json
sys.path.insert(0, '/home/claude/scripts')
from figs import figure, P, stand, HL
from lib2 import cap, arc
OUT = {}
def flick(j):
    x, y = j['hand']
    return ''.join(f'<line x1="{x+4+3*i:.1f}" y1="{y-6+6*i:.1f}" x2="{x+10+5*i:.1f}" y2="{y-9+8*i:.1f}" stroke="{HL}" stroke-width="1.3"/>' for i in range(3))
def rot(j):
    return arc(j['hand'], 9, 0, 300)
up = stand(ua=80, fa=90, hl=('arm',))
OUT['bat:fflick'] = figure(P(up) + cap('curl a fingertip under the thumb', 75), P(up, flick) + cap('flick it out, 8 per finger', 75), 'finger flicks')
OUT['bat:wristrot'] = figure(P(up, rot) + cap('fingers long, rotate the full range', 75), P(stand(ua=60, fa=70, hl=('arm',)), rot) + cap('let elbow and shoulder follow', 75), 'wrist pronation and supination')
fe = stand(ua=10, fa=100, hl=('arm',))
def grip(j):
    x, y = j['hand']; return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.5" fill="none" stroke="{HL}" stroke-width="1.4"/>'
OUT['bat:fixelbow'] = figure(P(fe, grip, rot) + cap('elbow fixed at 90°, hand just below it', 75), P(fe, flick) + cap('curl in + turn in, open + turn out', 75), 'fixed-elbow wrist rotation')
json.dump(OUT, open('/tmp/batfig/d15.json', 'w'))
open('/tmp/batfig/d15.html', 'w').write('<html><body style="width:420px;background:#fff">' + ''.join(OUT.values()) + '</body></html>')
