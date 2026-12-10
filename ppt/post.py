"""Tambahkan transisi slide + animasi (masuk otomatis & gerak berulang) ke PPT hasil build.js,
lalu gabungkan media yang kembar supaya file tidak bengkak.

python3 post.py out/raw.pptx out/HASIL.pptx
"""
import hashlib
import json
import os
import re
import shutil
import sys
import tempfile
import zipfile

SRC, DST = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
TYPES = {s["n"]: s for s in json.load(open(os.path.join(HERE, "out", "slides.json")))}

THEATER = {36, 37, 38, 39, 40, 45, 46, 58, 59}  # drama/choir/pantomim: tirai panggung
MC = "http://schemas.openxmlformats.org/markup-compatibility/2006"
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
P15 = "http://schemas.microsoft.com/office/powerpoint/2012/main"


def alt(choice_ns, choice_xml, fallback="<p:fade/>", spd="slow"):
    ns = " ".join(f'xmlns:{k}="{v}"' for k, v in choice_ns.items())
    req = list(choice_ns)[-1]
    return (f'<mc:AlternateContent xmlns:mc="{MC}"><mc:Choice {ns} Requires="{req}">{choice_xml}</mc:Choice>'
            f'<mc:Fallback><p:transition spd="{spd}">{fallback}</p:transition></mc:Fallback></mc:AlternateContent>')


def transition(n):
    t = TYPES[n]["type"]
    if t == "cover":
        return '<p:transition spd="slow"><p:fade/></p:transition>'
    if t == "section":
        if n in THEATER:
            return alt({"p14": P14, "p15": P15}, '<p:transition spd="slow" p14:dur="2000"><p15:prstTrans prst="curtains"/></p:transition>')
        return alt({"p14": P14}, '<p:transition spd="slow" p14:dur="1600"><p14:doors dir="vert"/></p:transition>')
    if t == "song":
        return '<p:transition spd="slow"><p:push dir="u"/></p:transition>'
    if t in ("lyric", "interlude"):
        return '<p:transition spd="med"><p:fade/></p:transition>'
    if t == "verse":
        return alt({"p14": P14}, '<p:transition spd="slow" p14:dur="1400"><p14:pan dir="u"/></p:transition>')
    if t == "xmas":
        return alt({"p14": P14}, '<p:transition spd="slow" p14:dur="2000"><p14:glitter dir="l" pattern="hexagon"/></p:transition>')
    if t == "event":
        return alt({"p14": P14}, '<p:transition spd="slow" p14:dur="1600"><p14:ferris dir="l"/></p:transition>')
    return '<p:transition><p:fade/></p:transition>'


class Timing:
    def __init__(self):
        self.id = 4
        self.nodes = []
        self.bld = []

    def nid(self):
        self.id += 1
        return self.id

    def tgt(self, sp):
        return f'<p:tgtEl><p:spTgt spid="{sp}"/></p:tgtEl>'

    def set_vis(self, sp):
        return (f'<p:set><p:cBhvr><p:cTn id="{self.nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
                f'{self.tgt(sp)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
                f'<p:to><p:strVal val="visible"/></p:to></p:set>')

    def fade(self, sp, dur):
        return f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{self.nid()}" dur="{dur}"/>{self.tgt(sp)}</p:cBhvr></p:animEffect>'

    def wipe(self, sp, dur):
        return f'<p:animEffect transition="in" filter="wipe(left)"><p:cBhvr><p:cTn id="{self.nid()}" dur="{dur}"/>{self.tgt(sp)}</p:cBhvr></p:animEffect>'

    def anim(self, sp, attr, dur, tavs, extra=""):
        tl = "".join(f'<p:tav tm="{tm}"><p:val><p:strVal val="{v}"/></p:val></p:tav>' for tm, v in tavs)
        return (f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="{self.nid()}" dur="{dur}" fill="hold"{extra}/>'
                f'{self.tgt(sp)}<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst>{tl}</p:tavLst></p:anim>')

    def effect(self, sp, cls, preset, sub, delay, body, loop=False, rev=False):
        attrs = f'presetID="{preset}" presetClass="{cls}" presetSubtype="{sub}"'
        if loop:
            attrs += ' repeatCount="indefinite"'
        if rev:
            attrs += ' autoRev="1"'
        self.nodes.append(f'<p:par><p:cTn id="{self.nid()}" {attrs} fill="hold" grpId="0" nodeType="withEffect">'
                          f'<p:stCondLst><p:cond delay="{int(delay)}"/></p:stCondLst><p:childTnLst>{body}</p:childTnLst></p:cTn></p:par>')

    # ---------- efek masuk ----------
    def entrance(self, sp, kind, d, t):
        if kind == "none":
            return 0
        v = self.set_vis(sp)
        if kind == "fade":
            self.effect(sp, "entr", 10, 0, d, v + self.fade(sp, t))
        elif kind == "wipe":
            self.effect(sp, "entr", 22, 8, d, v + self.wipe(sp, t))
        elif kind in ("fadeUp", "rise"):
            off = "0.06" if kind == "fadeUp" else "0.14"
            self.effect(sp, "entr", 42, 0, d, v + self.fade(sp, t) +
                        self.anim(sp, "ppt_y", t, [(0, f"#ppt_y+{off}"), (100000, "#ppt_y")], ' decel="100000"'))
        elif kind == "drop":
            self.effect(sp, "entr", 26, 0, d, v + self.fade(sp, int(t * 0.4)) +
                        self.anim(sp, "ppt_y", t, [(0, "#ppt_y-0.22"), (62000, "#ppt_y+0.015"), (82000, "#ppt_y-0.006"), (100000, "#ppt_y")]))
        elif kind == "zoom":
            self.effect(sp, "entr", 53, 16, d, v + self.fade(sp, t) +
                        self.anim(sp, "ppt_w", t, [(0, "0"), (100000, "#ppt_w")], ' decel="100000"') +
                        self.anim(sp, "ppt_h", t, [(0, "0"), (100000, "#ppt_h")], ' decel="100000"'))
        elif kind == "pop":
            k = [(0, "0"), (58000, "#{a}*1.14"), (80000, "#{a}*0.95"), (100000, "#{a}")]
            self.effect(sp, "entr", 53, 16, d, v + self.fade(sp, int(t * 0.5)) +
                        self.anim(sp, "ppt_w", t, [(tm, x.format(a="ppt_w")) for tm, x in k]) +
                        self.anim(sp, "ppt_h", t, [(tm, x.format(a="ppt_h")) for tm, x in k]))
        else:
            raise ValueError(kind)
        return d + t

    # ---------- gerak berulang ----------
    def loop(self, sp, kind, start, p, a, o):
        half = max(200, int(p / 2))
        ease = ' accel="50000" decel="50000"'
        if kind == "swing":
            body = (f'<p:animRot by="{int(float(a) * 60000)}"><p:cBhvr><p:cTn id="{self.nid()}" dur="{half}" fill="hold"{ease}/>'
                    f'{self.tgt(sp)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>')
            self.effect(sp, "emph", 8, 0, start, body, loop=True, rev=True)
        elif kind == "spin":
            body = (f'<p:animRot by="21600000"><p:cBhvr><p:cTn id="{self.nid()}" dur="{int(p)}" fill="hold"/>'
                    f'{self.tgt(sp)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>')
            self.effect(sp, "emph", 8, 0, start, body, loop=True)
        elif kind == "breathe":
            body = (f'<p:animScale><p:cBhvr><p:cTn id="{self.nid()}" dur="{half}" fill="hold"{ease}/>{self.tgt(sp)}</p:cBhvr>'
                    f'<p:by x="104000" y="104000"/></p:animScale>')
            self.effect(sp, "emph", 6, 0, start, body, loop=True, rev=True)
        elif kind == "twinkle":
            body = (f'<p:animScale><p:cBhvr><p:cTn id="{self.nid()}" dur="{half}" fill="hold"{ease}/>{self.tgt(sp)}</p:cBhvr>'
                    f'<p:by x="45000" y="45000"/></p:animScale>'
                    f'<p:animRot by="2700000"><p:cBhvr><p:cTn id="{self.nid()}" dur="{half}" fill="hold"{ease}/>'
                    f'{self.tgt(sp)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>')
            self.effect(sp, "emph", 6, 0, start, body, loop=True, rev=True)
        elif kind in ("bob", "float", "walk", "fly"):
            if kind == "bob":
                path, dur, rev, ez = f"M 0 0 L 0 -{a} E", half, True, ease
            elif kind == "float":
                path, dur, rev, ez = f"M 0 0 L 0.012 -{a} E", half, True, ease
            elif kind == "walk":
                path, dur, rev, ez = f"M 0 0 L {a} 0 E", half, True, ease
            else:
                path, dur, rev, ez = f"M 0 0 L {o['dx']} {o.get('dy', 0)} E", int(p), False, "" if o.get("lin") else ' accel="30000" decel="30000"'
            body = (f'<p:animMotion origin="layout" path="{path}" pathEditMode="relative" ptsTypes="AA">'
                    f'<p:cBhvr><p:cTn id="{self.nid()}" dur="{dur}" fill="hold"{ez}/>{self.tgt(sp)}'
                    f'<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr>'
                    f'<p:rCtr x="0" y="0"/></p:animMotion>')
            self.effect(sp, "path", 0, 0, start, body, loop=True, rev=rev)
        else:
            raise ValueError(kind)

    def xml(self):
        if not self.nodes:
            return ""
        bld = "".join(f'<p:bldP spid="{s}" grpId="0" animBg="1"/>' for s in self.bld)
        return ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
                '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
                '<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
                '<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                + "".join(self.nodes) +
                '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
                '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
                '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
                '</p:childTnLst></p:cTn></p:par></p:tnLst>'
                + (f'<p:bldLst>{bld}</p:bldLst>' if bld else "") + '</p:timing>')


SHAPE_RE = re.compile(r'<p:(sp|pic)>.*?</p:\1>', re.S)
CNV_RE = re.compile(r'<p:cNvPr id="(\d+)" name="([^"]*)"')


def process_slide(xml, n):
    tm = Timing()
    for m in SHAPE_RE.finditer(xml):
        kind = m.group(1)
        c = CNV_RE.search(m.group(0))
        if not c:
            continue
        sp, name = c.group(1), c.group(2)
        if not name.startswith("fx|"):
            continue
        o = dict(kv.split("=", 1) for kv in name[3:].split(";"))
        d, t = int(float(o.get("d", 0))), int(float(o.get("t", 600)))
        end = tm.entrance(sp, o.get("in", "fade"), d, t)
        if "loop" in o:
            start = max(end, d) + int(float(o.get("wait", 0)))
            tm.loop(sp, o["loop"], start, float(o.get("p", 2000)), o.get("a", "0.01"), o)
        if kind == "sp" and o.get("in", "fade") != "none" and "<p:txBody>" in m.group(0):
            tm.bld.append(sp)
        # nama objek dibuat rapi utk panel Selection PowerPoint
    xml = CNV_RE.sub(lambda c: f'<p:cNvPr id="{c.group(1)}" name="{"Dekor " + c.group(1) if c.group(2).startswith(("fx|", "deco")) else c.group(2)}"', xml)
    extra = transition(n) + tm.xml()
    xml = xml.replace("</p:sld>", extra + "</p:sld>", 1)
    return xml


def main():
    tmp = tempfile.mkdtemp()
    with zipfile.ZipFile(SRC) as z:
        z.extractall(tmp)
    sdir = os.path.join(tmp, "ppt", "slides")
    nums = sorted(int(re.findall(r"\d+", f)[0]) for f in os.listdir(sdir) if f.endswith(".xml"))
    for n in nums:
        p = os.path.join(sdir, f"slide{n}.xml")
        xml = open(p, encoding="utf-8").read()
        assert "<p:timing" not in xml and "<p:transition" not in xml
        open(p, "w", encoding="utf-8").write(process_slide(xml, n))
    # gabungkan media kembar
    mdir = os.path.join(tmp, "ppt", "media")
    seen, remap = {}, {}
    for f in sorted(os.listdir(mdir)):
        h = hashlib.sha1(open(os.path.join(mdir, f), "rb").read()).hexdigest()
        if h in seen:
            remap[f] = seen[h]
            os.remove(os.path.join(mdir, f))
        else:
            seen[h] = f
    rdir = os.path.join(sdir, "_rels")
    for f in os.listdir(rdir):
        p = os.path.join(rdir, f)
        x = open(p, encoding="utf-8").read()
        x = re.sub(r'Target="\.\./media/([^"]+)"', lambda m: f'Target="../media/{remap.get(m.group(1), m.group(1))}"', x)
        open(p, "w", encoding="utf-8").write(x)
    for root, _, files in os.walk(tmp):
        for f in files:
            if f.endswith(".rels") and root != rdir:
                p = os.path.join(root, f)
                x = open(p, encoding="utf-8").read()
                if any(k in x for k in remap):
                    raise SystemExit("media kembar dirujuk di luar slide: " + p)
    # tulis ulang zip ([Content_Types].xml harus pertama)
    if os.path.exists(DST):
        os.remove(DST)
    with zipfile.ZipFile(DST, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(os.path.join(tmp, "[Content_Types].xml"), "[Content_Types].xml")
        for root, _, files in os.walk(tmp):
            for f in sorted(files):
                full = os.path.join(root, f)
                arc = os.path.relpath(full, tmp)
                if arc == "[Content_Types].xml":
                    continue
                ct = zipfile.ZIP_STORED if f.endswith((".gif", ".png", ".jpg")) else zipfile.ZIP_DEFLATED
                z.write(full, arc, compress_type=ct)
    shutil.rmtree(tmp)
    print("media unik:", len(seen), "dibuang:", len(remap), "->", DST, os.path.getsize(DST) // 1024 // 1024, "MB")


main()
