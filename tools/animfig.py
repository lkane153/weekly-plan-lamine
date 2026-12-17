"""Morph between keyframe SVG fragments (identical element structure) with SMIL animations."""
import sys, xml.etree.ElementTree as ET
sys.path.insert(0, '/home/claude/scripts')
from figs import draw, floor, BACK
SPL = '0.45 0 0.55 1'
def anim(attr, vals, dur, kt):
    return ET.Element('animate', {'attributeName': attr, 'dur': f'{dur}s', 'repeatCount': 'indefinite', 'keyTimes': ';'.join('%.3f' % k for k in kt),
                                  'values': ';'.join(vals), 'calcMode': 'spline', 'keySplines': ';'.join([SPL] * (len(vals) - 1))})
def morph(frames, kt, dur):
    trees = [ET.fromstring('<g>' + f + '</g>') for f in frames]
    els = [list(t.iter()) for t in trees]
    n = len(els[0]); assert all(len(e) == n for e in els), [len(e) for e in els]
    for i, el in enumerate(els[0]):
        assert all(e[i].tag == el.tag for e in els)
        for a in list(el.attrib):
            vals = [e[i].get(a) for e in els]
            if len(set(vals)) > 1: el.append(anim(a, vals, dur, kt))
    s = ET.tostring(trees[0], encoding='unicode')
    return s[3:-4]  # strip <g> </g>
def fade(frames, kt, dur, show):
    """show: per-frame opacity lists, one per frame group; groups drawn on top of each other"""
    out = ''
    for g, ops in zip(frames, show):
        a = ET.tostring(anim('opacity', [str(o) for o in ops], dur, kt), encoding='unicode')
        out += f'<g opacity="{ops[0]}">{g}{a}</g>'
    return out
SET_KT = [0, 0.12, 0.5, 0.88, 1]
def setup(neutral, final, extra_n='', extra_f='', dur=6):
    """side-view set-up loop: neutral -> final -> hold -> back"""
    return morph([draw(neutral) + extra_n, draw(neutral) + extra_n, draw(final) + extra_f, draw(final) + extra_f, draw(neutral) + extra_n], SET_KT, dur)
def loop(js, kt, dur, extra=lambda j: ''):
    return morph([draw(j) + extra(j) for j in js], kt, dur)
