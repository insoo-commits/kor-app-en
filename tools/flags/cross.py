# v1.52.0 RYU 2026-12-01: hero badge = the chosen language's country flag crossed with the Korean flag.
# Writes img/flag/x-<lang>.svg (100x100). Run: python3 tools/flags/cross.py
import math, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "img", "flag")
def star(cx, cy, R, r=None, n=5, rot=-90):
    r = r or R*0.382; p = []
    for i in range(2*n):
        a = math.radians(rot + i*180/n); rr = R if i % 2 == 0 else r
        p.append(f"{cx+rr*math.cos(a):.2f},{cy+rr*math.sin(a):.2f}")
    return " ".join(p)
# rectangular flags, 150 x 100
def kr():
    R = 25
    s = '<rect width="150" height="100" fill="#fff"/>'
    s += f'<g transform="translate(75 50) rotate(33.69)"><circle r="{R}" fill="#0047A0"/><path d="M{-R} 0 A{R} {R} 0 0 1 {R} 0 A{R/2} {R/2} 0 0 0 0 0 A{R/2} {R/2} 0 0 1 {-R} 0Z" fill="#CD2E3A"/></g>'
    def tri(ang, pat):
        L, T, G, d0 = 25, 4.2, 2.1, 37; g = ''
        for i, solid in enumerate(pat):
            d = d0 + i*(T+G)
            if solid: g += f'<rect x="{-L/2}" y="{-d-T}" width="{L}" height="{T}"/>'
            else:
                w = (L-2.1)/2
                g += f'<rect x="{-L/2}" y="{-d-T}" width="{w}" height="{T}"/><rect x="{L/2-w}" y="{-d-T}" width="{w}" height="{T}"/>'
        return f'<g transform="translate(75 50) rotate({ang})">{g}</g>'
    a = 56.31
    return s + '<g fill="#111">' + tri(-a, [1,1,1]) + tri(a, [0,1,0]) + tri(180-a, [0,0,0]) + tri(180+a, [1,0,1]) + '</g>'
F = {"kr": kr()}
F["zh"] = '<rect width="150" height="100" fill="#EE1C25"/>' + f'<polygon points="{star(25,25,15)}" fill="#FFFF00"/>' + "".join(
    f'<polygon points="{star(x,y,5,rot=math.degrees(math.atan2(25-y,25-x)))}" fill="#FFFF00"/>' for x, y in [(50,10),(60,20),(60,35),(50,45)])
F["vi"] = '<rect width="150" height="100" fill="#DA251D"/>' + f'<polygon points="{star(75,52,30)}" fill="#FFCD00"/>'
F["my"] = '<rect width="150" height="100" fill="#34B233"/><rect width="150" height="33.4" fill="#FECB00"/><rect y="66.6" width="150" height="33.4" fill="#EA2839"/>' + f'<polygon points="{star(75,56,38)}" fill="#fff"/>'
uz = '<rect width="150" height="100" fill="#fff"/><rect width="150" height="33" fill="#0099B5"/><rect y="67" width="150" height="33" fill="#1EB53A"/><rect y="33" width="150" height="2.2" fill="#CE1126"/><rect y="64.8" width="150" height="2.2" fill="#CE1126"/>'
uz += '<circle cx="20" cy="16.5" r="10" fill="#fff"/><circle cx="24" cy="16.5" r="8.6" fill="#0099B5"/>'
for y, n in [(8,3),(16.5,4),(25,5)]:
    for i in range(n): uz += f'<polygon points="{star(66-i*7.5,y,2.8)}" fill="#fff"/>'
F["uz"] = uz
F["lo"] = '<rect width="150" height="100" fill="#002868"/><rect width="150" height="25" fill="#CE1126"/><rect y="75" width="150" height="25" fill="#CE1126"/><circle cx="75" cy="50" r="20" fill="#fff"/>'
F["bn"] = '<rect width="150" height="100" fill="#006A4E"/><circle cx="67" cy="50" r="27" fill="#F42A41"/>'
# Mongolia (v1.86.0): red-blue-red with a simplified gold Soyombo on the left stripe
G = "#FFD900"
soy = (f'<path d="M25 9 Q29 14 25 19 Q21 14 25 9Z M20 14 Q22 17 21 20 Q18 18 20 14Z M30 14 Q32 18 29 20 Q28 17 30 14Z" fill="{G}"/>'
       f'<circle cx="25" cy="26" r="4.5" fill="{G}"/><path d="M18.5 31 A6.5 6.5 0 0 0 31.5 31 A6.5 4.5 0 0 1 18.5 31Z" fill="{G}"/>'
       f'<polygon points="19,39 31,39 25,45" fill="{G}"/><rect x="19" y="47" width="12" height="3" fill="{G}"/>'
       f'<circle cx="25" cy="58" r="6" fill="{G}"/><path d="M25 52 A3 3 0 0 1 25 58 A3 3 0 0 0 25 64 A6 6 0 0 1 25 52Z" fill="#DA2032"/>'
       f'<rect x="19" y="66" width="12" height="3" fill="{G}"/><polygon points="19,77 31,77 25,71" fill="{G}"/>'
       f'<rect x="12" y="39" width="3.5" height="38" fill="{G}"/><rect x="34.5" y="39" width="3.5" height="38" fill="{G}"/>')
F["mn"] = '<rect width="150" height="100" fill="#DA2032"/><rect x="50" width="50" height="100" fill="#015197"/>' + soy
# India (v1.108.0): saffron-white-green with the navy Ashoka Chakra (24 spokes)
chakra = '<circle cx="75" cy="50" r="13" fill="none" stroke="#000080" stroke-width="2.2"/><circle cx="75" cy="50" r="2.4" fill="#000080"/>' + "".join(
    f'<line x1="75" y1="50" x2="{75+13*math.cos(math.radians(i*15)):.2f}" y2="{50+13*math.sin(math.radians(i*15)):.2f}" stroke="#000080" stroke-width=".8"/>' for i in range(24))
F["hi"] = '<rect width="150" height="100" fill="#fff"/><rect width="150" height="33.4" fill="#FF9933"/><rect y="66.6" width="150" height="33.4" fill="#138808"/>' + chakra
# English: several countries -> a blue flag with a white globe
F["en"] = '<rect width="150" height="100" fill="#1D4F91"/><g fill="none" stroke="#fff" stroke-width="3.2"><circle cx="75" cy="50" r="30"/><ellipse cx="75" cy="50" rx="13" ry="30"/><path d="M45 50H105M49 35H101M49 65H101M75 20V80"/></g>'
# Nepal: pennant (non-rectangular), drawn inside the 150x100 box from the pole side
moon = f'<path d="M14 40 A11 11 0 0 0 36 40 A11 7 0 0 1 14 40Z" fill="#fff"/><polygon points="{star(25,45,6,3.2,8)}" fill="#fff"/>'
sun = f'<polygon points="{star(25,74,10,5.6,12)}" fill="#fff"/>'
F["ne"] = '<path d="M2 2 L62 42 H24 L62 98 H2Z" fill="#003893"/><path d="M6 9 L50 39 H15 L52 94 H6Z" fill="#DC143C"/>' + moon + sun
WAVE = "M0 0 Q37.5 -9 75 0 T150 0 V100 Q112.5 109 75 100 T0 100Z"
def flag(code, x, y, ang, w, mirror, cid):
    s = w/150
    body = F[code]
    clip = f'<clipPath id="{cid}"><path d="{WAVE}"/></clipPath>' if code != "ne" else ""
    inner = f'<g clip-path="url(#{cid})">{body}</g>' if clip else body
    sh = f'<path d="{WAVE}" fill="rgba(0,0,0,.18)" transform="translate(4 5)"/>' if code != "ne" else ""
    edge = f'<path d="{WAVE}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>' if code != "ne" else ""
    gloss = '<path d="M0 0 Q37.5 -9 75 0 T150 0 V30 Q75 14 0 38Z" fill="rgba(255,255,255,.18)"/>' if code != "ne" else ""
    m = " scale(-1 1) translate(-150 0)" if mirror and code != "ne" else (" scale(-1 1) translate(-64 0)" if mirror else "")
    return clip, f'<g transform="translate({x} {y}) rotate({ang}) scale({s}){m}">{sh}{inner}{gloss}{edge}</g>'
def cross(code):
    # two poles crossing near the bottom; Korea flies to the left, the other country to the right
    cl1, k = flag("kr", 48, 22, -13, 43, True, "wk")
    cl2, o = flag(code, 52, 22, 13, 43, False, "wo")
    k = k.replace(f'translate(48 22) rotate(-13) scale({43/150})', f'translate(48 22) rotate(-13) scale({43/150}) translate(-150 0)')
    poles = ('<g stroke-linecap="round"><path d="M66 84 L47 19" stroke="#7A5230" stroke-width="3"/><path d="M34 84 L53 19" stroke="#7A5230" stroke-width="3"/></g>'
             '<circle cx="47" cy="18" r="3" fill="#E3B341"/><circle cx="53" cy="18" r="3" fill="#E3B341"/>')
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' + cl1 + cl2 + '</defs>'
            + poles + k + o + '</svg>')
for c in ["zh", "vi", "my", "uz", "lo", "bn", "en", "ne", "mn", "hi"]:
    open(os.path.join(OUT, f"x-{c}.svg"), "w").write(cross(c))
os.makedirs("/tmp/claude-0/s", exist_ok=True)
for c, v in F.items():
    open(os.path.join("/tmp/claude-0/s", f"r-{c}.svg"), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -10 160 120">{v}</svg>')
