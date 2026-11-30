"""Split the Figma MAIN_Website_Desktop SVG export into responsive layers."""
import copy, json, re, os, sys
from lxml import etree

SRC = sys.argv[2] if len(sys.argv) > 2 else 'MAIN_Website_Desktop.svg'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets'
SVG = 'http://www.w3.org/2000/svg'
XL = 'http://www.w3.org/1999/xlink'
NS = {'s': SVG}

tree = etree.parse(SRC)
root = tree.getroot()
defs = root.find(f'{{{SVG}}}defs')
top = root.find(f'{{{SVG}}}g')
T = list(top)
H = list(T[513])
tops = json.load(open(os.path.join(os.path.dirname(__file__), 'top.json')))  # [i, tag, n, x, y, w, h, attr]

ids = {e.get('id'): e for e in root.iter() if isinstance(e.tag, str) and e.get('id')}
REF = re.compile(r'url\(#([^)]+)\)|href="#([^"]+)"')


def refs_of(el):
    s = etree.tostring(el).decode()
    return {a or b for a, b in REF.findall(s)}


def closure(elements):
    need, stack = set(), []
    for e in elements:
        stack += list(refs_of(e))
    while stack:
        i = stack.pop()
        if i in need or i not in ids:
            continue
        need.add(i)
        stack += list(refs_of(ids[i]))
    return need


def write(name, elements, viewbox, extra=None, par=None, style=None):
    """elements: list of lxml elements (copied, in order)."""
    out = etree.Element(f'{{{SVG}}}svg', nsmap={None: SVG, 'xlink': XL})
    x, y, w, h = viewbox
    out.set('viewBox', f'{x} {y} {w} {h}')
    out.set('width', str(w)); out.set('height', str(h))
    out.set('fill', 'none')
    if par:
        out.set('preserveAspectRatio', par)
    if style:
        st = etree.SubElement(out, f'{{{SVG}}}style'); st.text = style
    els = [copy.deepcopy(e) for e in elements]
    if extra:
        els = extra(els) or els
    present = set()
    for e in els:
        for d in e.iter():
            if isinstance(d.tag, str) and d.get('id'):
                present.add(d.get('id'))
    need = closure(els) - present
    d = etree.SubElement(out, f'{{{SVG}}}defs')
    # keep defs in original document order
    for e in root.iter():
        if isinstance(e.tag, str) and e.get('id') in need:
            d.append(copy.deepcopy(e)); need.discard(e.get('id'))
    for e in els:
        out.append(e)
    p = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    etree.ElementTree(out).write(p, xml_declaration=False, encoding='utf-8')
    print(f'{name:28s} {os.path.getsize(p)/1024:8.0f} KB')


def rng(a, b):
    return list(range(a, b + 1))


# ---------------- hero layers ----------------
HERO_VB = (0, 0, 1440, 1849)
person = rng(2189, 2245) + rng(2310, 2318)
robot = rng(2246, 2309)
logo = rng(1987, 2001) + rng(2106, 2176)
apply_ = rng(2002, 2013) + rng(2093, 2104)
date = rng(2058, 2074)
used = set(person + robot + logo + apply_ + date)
bg = [i for i in range(len(H)) if i not in used]

write('hero/bg.svg', [H[i] for i in bg], HERO_VB, par='xMidYMid slice')
write('hero/logo.svg', [H[i] for i in logo], (400, 120, 640, 300))
write('hero/date.svg', [H[i] for i in date], (30, 385, 90, 315))
write('hero/person.svg', [H[i] for i in person], (-90, 760, 770, 1089))
write('hero/robot.svg', [H[i] for i in robot], (590, 520, 850, 1329))


def apply_extra(els):
    # letters of the top "APPLY NOW" get a gentle wave
    letters = els[-8:]
    for k, e in enumerate(letters):
        e.set('class', f'l l{k}')
    return els


APPLY_CSS = ('.l{animation:wave 2.8s cubic-bezier(.45,0,.55,1) infinite;transform-box:fill-box;transform-origin:center}'
             + ''.join(f'.l{k}{{animation-delay:{k*0.09:.2f}s}}' for k in range(8))
             + '@keyframes wave{0%,40%,100%{transform:translateY(0)}20%{transform:translateY(-3px)}}'
             + '@media (prefers-reduced-motion:reduce){.l{animation:none}}')
write('hero/apply.svg', [H[i] for i in apply_], (560, 430, 320, 100), extra=apply_extra, style=APPLY_CSS)

write('hero/fog.svg', [T[514]], (0, 1270, 1440, 633), par='none')
write('nav.svg', [T[515]], (0, 0, 1440, 105))
write('nav-logo.svg', [T[515]], (1352, 18, 62, 74))

# ---------------- rest of the page ----------------
FAQ_PILLS = set(rng(676, 708))


def drop_pills(els):
    # els[...] contains a copy of T[1]; remove FAQ pill elements from it
    for e in els:
        if e.get('clip-path') == 'url(#clip1_1025_305)':
            kids = list(e)
            for i in sorted(FAQ_PILLS, reverse=True):
                e.remove(kids[i])
    return els


def ticker(els):
    # stats sign: scroll the masked text left to right
    for e in els:
        for g in e.iter(f'{{{SVG}}}g'):
            if g.get('mask') == 'url(#mask9_1025_305)':
                inner = list(g)
                band = etree.SubElement(g, f'{{{SVG}}}g')
                clip_id = 'tickclip'
                cp = etree.SubElement(g, f'{{{SVG}}}clipPath', id=clip_id)
                etree.SubElement(cp, f'{{{SVG}}}rect', x='360', y='5040', width='670', height='130')
                for k in range(3):
                    copy_g = etree.SubElement(band, f'{{{SVG}}}g', transform=f'translate({k*686} 0)')
                    cg = etree.SubElement(copy_g, f'{{{SVG}}}g', **{'clip-path': f'url(#{clip_id})'})
                    for n in inner:
                        if etree.QName(n).localname != 'mask':
                            cg.append(copy.deepcopy(n))
                for n in inner:
                    if etree.QName(n).localname != 'mask':
                        g.remove(n)
                anim = etree.SubElement(band, f'{{{SVG}}}animateTransform', attributeName='transform', type='translate',
                                        values='-686 0;0 0', dur='16s', repeatCount='indefinite')
                return els
    return els


def drop_circles(els):
    for e in els:
        for c in list(e.iter(f'{{{SVG}}}circle')):
            if c.get('fill') == '#989898' and c.get('cy') == '9946':
                c.getparent().remove(c)
    return els


def section(y0, y1):
    keep = []
    for i, e in enumerate(T):
        if i in (513, 515):
            continue
        b = tops[i]
        x, y, w, h = b[3], b[4], b[5], b[6]
        if w == 0 and h == 0:
            keep.append(e); continue  # masks etc.
        if y + h >= y0 and y <= y1:
            keep.append(e)
    return keep


R1 = (0, 1849, 1440, 7700 - 1849)
R2 = (0, 9000, 1440, 10849 - 9000)
write('page-1.svg', section(R1[1], 7700), R1, extra=lambda els: ticker(drop_pills(els)))
write('page-2.svg', section(R2[1], 10849), R2, extra=drop_circles)
