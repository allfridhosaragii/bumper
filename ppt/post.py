"""Tambahkan transisi slide + animasi PowerPoint ASLI (bukan GIF) ke PPT hasil build.js,
lalu gabungkan media kembar.

python3 post.py out/raw.pptx out/HASIL.pptx

Spesifikasi animasi tiap objek ada di out/anim.json (ditulis build.js), dikunci lewat nama objek "a<k>".
Semua gerak dibuat dengan efek bawaan PowerPoint (animRot / animScale / anim keyframe / animEffect),
sehingga digambar oleh mesin animasi PowerPoint mengikuti refresh rate layar (60 Hz, 120 Hz, dst).
"""
import hashlib
import json
import math
import os
import re
import shutil
import sys
import tempfile
import zipfile

SRC, DST = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
META = json.load(open(os.path.join(HERE, "out", "anim.json"), encoding="utf-8"))

MC = "http://schemas.openxmlformats.org/markup-compatibility/2006"
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
P159 = "http://schemas.microsoft.com/office/powerpoint/2015/09/main"


def transition(kind, dur):
    """Transisi kalem: morph (dalam satu lagu), fade halus, atau fade lewat hitam. "none" = langsung ganti."""
    if kind == "none":
        return ""
    if kind == "morph":
        return (f'<mc:AlternateContent xmlns:mc="{MC}"><mc:Choice xmlns:p14="{P14}" xmlns:p159="{P159}" Requires="p159">'
                f'<p:transition spd="slow" p14:dur="{dur}"><p159:morph option="byObject"/></p:transition></mc:Choice>'
                f'<mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')
    inner = '<p:fade thruBlk="1"/>' if kind == "black" else "<p:fade/>"
    return (f'<mc:AlternateContent xmlns:mc="{MC}"><mc:Choice xmlns:p14="{P14}" Requires="p14">'
            f'<p:transition spd="slow" p14:dur="{dur}">{inner}</p:transition></mc:Choice>'
            f'<mc:Fallback><p:transition spd="slow">{inner}</p:transition></mc:Fallback></mc:AlternateContent>')


def ease_keys(seq, n_per=6):
    """seq = [(frac, value), ...] -> keyframe lebih rapat dgn easing cosinus antar titik (gerak lembut)."""
    out = []
    for i in range(len(seq) - 1):
        (f0, v0), (f1, v1) = seq[i], seq[i + 1]
        for k in range(n_per):
            u = k / n_per
            e = 0.5 - 0.5 * math.cos(math.pi * u)
            out.append((f0 + (f1 - f0) * u, v0 + (v1 - v0) * e))
    out.append(seq[-1])
    return out


def renumber(x):
    """id cTn berurutan sesuai urutan dokumen (induk selalu lebih kecil dari anaknya)."""
    c = iter(range(1, 10 ** 6))
    return re.sub(r'<p:cTn id="\d+"', lambda m: f'<p:cTn id="{next(c)}"', x)


class Timing:
    def __init__(self):
        self.id = 4
        self.nodes = []
        self.bld = {}

    def nid(self):
        self.id += 1
        return self.id

    @staticmethod
    def tgt(sp, para=None):
        if para is None:
            return f'<p:tgtEl><p:spTgt spid="{sp}"/></p:tgtEl>'
        return f'<p:tgtEl><p:spTgt spid="{sp}"><p:txEl><p:pRg st="{para}" end="{para}"/></p:txEl></p:spTgt></p:tgtEl>'

    def set_vis(self, tg, dur=1):
        return (f'<p:set><p:cBhvr><p:cTn id="{self.nid()}" dur="{dur}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
                f'{tg}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
                f'<p:to><p:strVal val="visible"/></p:to></p:set>')

    def efade(self, tg, dur, mode="in", delay=0, filt="fade"):
        dl = f'<p:stCondLst><p:cond delay="{int(delay)}"/></p:stCondLst>' if delay else ""
        return (f'<p:animEffect transition="{mode}" filter="{filt}"><p:cBhvr><p:cTn id="{self.nid()}" dur="{int(dur)}">{dl}</p:cTn>'
                f'{tg}</p:cBhvr></p:animEffect>')

    def anim(self, tg, attr, dur, tavs, extra="", delay=0):
        tl = "".join(f'<p:tav tm="{int(tm)}"><p:val><p:strVal val="{v}"/></p:val></p:tav>' for tm, v in tavs)
        dl = f'<p:stCondLst><p:cond delay="{int(delay)}"/></p:stCondLst>' if delay else ""
        return (f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="{self.nid()}" dur="{int(dur)}" fill="hold"{extra}>{dl}</p:cTn>'
                f'{tg}<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst>{tl}</p:tavLst></p:anim>')

    def rot(self, tg, by, dur, delay=0, ease=True):
        e = ' accel="50000" decel="50000"' if ease else ""
        dl = f'<p:stCondLst><p:cond delay="{int(delay)}"/></p:stCondLst>' if delay else ""
        return (f'<p:animRot by="{int(by * 60000)}"><p:cBhvr><p:cTn id="{self.nid()}" dur="{int(dur)}" fill="hold"{e}>{dl}</p:cTn>'
                f'{tg}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>')

    def set_hidden(self, tg, dur, delay=0):
        dl = f'<p:stCondLst><p:cond delay="{int(delay)}"/></p:stCondLst>' if delay else '<p:stCondLst><p:cond delay="0"/></p:stCondLst>'
        return (f'<p:set><p:cBhvr><p:cTn id="{self.nid()}" dur="{max(1, int(dur))}" fill="remove">{dl}</p:cTn>'
                f'{tg}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
                f'<p:to><p:strVal val="hidden"/></p:to></p:set>')

    def hold(self, tg, dur):
        """penjaga panjang siklus (tidak mengubah apa pun)"""
        return self.set_vis(tg, max(1, int(dur)))

    def effect(self, cls, preset, sub, delay, body, loop=False, rev=False, iterate=None):
        attrs = f'presetID="{preset}" presetClass="{cls}" presetSubtype="{sub}"'
        if loop:
            attrs += ' repeatCount="indefinite"'
        if rev:
            attrs += ' autoRev="1"'
        it = ""
        if iterate:
            it = f'<p:iterate type="{iterate[0]}"><p:tmPct val="{int(iterate[1])}"/></p:iterate>'
        self.nodes.append((int(delay), f'<p:par><p:cTn id="{self.nid()}" {attrs} fill="hold" grpId="0" nodeType="withEffect">'
                                       f'<p:stCondLst><p:cond delay="{int(delay)}"/></p:stCondLst>{it}<p:childTnLst>{body}</p:childTnLst></p:cTn></p:par>'))

    # ---------------- masuk ----------------
    def entrance_body(self, tg, k, t, o):
        v = self.set_vis(tg)
        dy = o.get("dy", 0.05)
        if k == "appear":
            return v
        if k == "fade":
            return v + self.efade(tg, t)
        if k == "rise":  # muncul pelan sambil naik
            return v + self.efade(tg, t) + self.anim(tg, "ppt_y", t, [(0, f"#ppt_y+{dy}"), (100000, "#ppt_y")], ' decel="100000"')
        if k == "sink":  # turun pelan
            return v + self.efade(tg, t) + self.anim(tg, "ppt_y", t, [(0, f"#ppt_y-{dy}"), (100000, "#ppt_y")], ' decel="100000"')
        if k == "slideL":
            return v + self.efade(tg, t) + self.anim(tg, "ppt_x", t, [(0, f"#ppt_x-{dy}"), (100000, "#ppt_x")], ' decel="100000"')
        if k == "slideR":
            return v + self.efade(tg, t) + self.anim(tg, "ppt_x", t, [(0, f"#ppt_x+{dy}"), (100000, "#ppt_x")], ' decel="100000"')
        if k == "zoom":  # dari sedikit lebih kecil, lembut
            s0 = o.get("s0", 0.9)
            return (v + self.efade(tg, t) + self.anim(tg, "ppt_w", t, [(0, f"#ppt_w*{s0}"), (100000, "#ppt_w")], ' decel="100000"') +
                    self.anim(tg, "ppt_h", t, [(0, f"#ppt_h*{s0}"), (100000, "#ppt_h")], ' decel="100000"'))
        if k == "settle":  # dari sedikit lebih besar lalu mengendap
            return (v + self.efade(tg, t) + self.anim(tg, "ppt_w", t, [(0, "#ppt_w*1.08"), (100000, "#ppt_w")], ' decel="100000"') +
                    self.anim(tg, "ppt_h", t, [(0, "#ppt_h*1.08"), (100000, "#ppt_h")], ' decel="100000"'))
        if k == "wipe":
            return v + self.efade(tg, t, filt=f'wipe({o.get("dir", "left")})')
        if k == "softwipe":
            return v + self.efade(tg, int(t * 0.6)) + self.efade(tg, t, filt=f'wipe({o.get("dir", "left")})')
        if k == "pop":
            ks = [(0, "0"), (60000, "#{a}*1.08"), (82000, "#{a}*0.97"), (100000, "#{a}")]
            return (v + self.efade(tg, int(t * 0.5)) + self.anim(tg, "ppt_w", t, [(tm, x.format(a="ppt_w")) for tm, x in ks]) +
                    self.anim(tg, "ppt_h", t, [(tm, x.format(a="ppt_h")) for tm, x in ks]))
        if k == "grow":  # tumbuh dari bawah (pohon, karakter)
            return (v + self.efade(tg, int(t * 0.5)) + self.anim(tg, "ppt_h", t, [(0, "#ppt_h*0.2"), (70000, "#ppt_h*1.04"), (100000, "#ppt_h")], ' decel="60000"') +
                    self.anim(tg, "ppt_y", t, [(0, "#ppt_y+#ppt_h*0.4"), (70000, "#ppt_y-#ppt_h*0.02"), (100000, "#ppt_y")], ' decel="60000"'))
        if k == "drop":
            return (v + self.efade(tg, int(t * 0.4)) +
                    self.anim(tg, "ppt_y", t, [(0, "#ppt_y-0.12"), (65000, "#ppt_y+0.008"), (85000, "#ppt_y-0.003"), (100000, "#ppt_y")], ' decel="40000"'))
        if k == "unfold":  # membuka ke samping (dipakai utk pita/kartu)
            return v + self.efade(tg, int(t * 0.5)) + self.anim(tg, "ppt_w", t, [(0, "#ppt_w*0.02"), (100000, "#ppt_w")], ' decel="100000"')
        raise ValueError(k)

    def entrance(self, sp, o):
        k = o.get("k", "fade")
        if k == "none":
            return 0
        d, t = int(o.get("d", 0)), int(o.get("t", 700))
        self.effect("entr", 10, 0, d, self.entrance_body(self.tgt(sp), k, t, o))
        return d + t

    # ---------------- teks bertahap ----------------
    def text_build(self, sp, o):
        mode, k = o.get("mode", "para"), o.get("k", "rise")
        d, t, stg = int(o.get("d", 0)), int(o.get("t", 700)), int(o.get("stagger", 180))
        if mode in ("word", "letter"):
            tg = self.tgt(sp)
            self.effect("entr", 10, 0, d, self.entrance_body(tg, k, t, o),
                        iterate=("wd" if mode == "word" else "lt", o.get("pct", 12000 if mode == "word" else 2500)))
            self.bld[sp] = "whole"
            return
        n = int(o.get("n", 1))
        order = list(range(n))
        if o.get("order") == "center":
            mid = (n - 1) / 2
            order = sorted(order, key=lambda i: abs(i - mid))
        for rank, i in enumerate(order):
            ko = dict(o)
            if k == "alt":  # baris bergantian dari kiri / kanan
                kk = "slideL" if i % 2 == 0 else "slideR"
                ko["dy"] = o.get("dy", 0.025)
            else:
                kk = k
            self.effect("entr", 10, 0, d + rank * stg, self.entrance_body(self.tgt(sp, i), kk, t, ko))
        self.bld[sp] = "p"

    # ---------------- gerak berulang ----------------
    def loop(self, sp, L, start):
        tg = self.tgt(sp)
        typ = L["type"]
        st = start + int(L.get("ph", 0))
        if typ == "swing":  # ayun bolak-balik ±a derajat
            a, p = float(L["a"]), float(L["p"])
            body = self.rot(tg, a, p / 2)
            self.effect("emph", 8, 0, st, body, loop=True, rev=True)
            # geser fase awal supaya simetris: putar -a/2 sekali di awal
            self.effect("emph", 8, 0, max(0, st - 1), self.rot(tg, -a / 2, 1, ease=False))
        elif typ == "spin":
            self.effect("emph", 8, 0, st, self.rot(tg, 360 * (1 if L.get("cw", True) else -1), L["p"], ease=False), loop=True)
        elif typ == "rotseq":  # urutan putaran [[mulai, durasi, derajat], ...] dalam satu siklus p
            p = float(L["p"])
            body = "".join(self.rot(tg, by, du, delay=s0) for s0, du, by in L["segs"]) + self.hold(tg, p)
            self.effect("emph", 8, 0, st, body, loop=True)
        elif typ == "breathe":  # skala naik-turun halus
            s, p = float(L.get("s", 1.05)), float(L["p"])
            body = (f'<p:animScale><p:cBhvr><p:cTn id="{self.nid()}" dur="{int(p / 2)}" fill="hold" accel="50000" decel="50000"/>{tg}</p:cBhvr>'
                    f'<p:by x="{int(s * 100000)}" y="{int(L.get("sy", s) * 100000)}"/></p:animScale>')
            self.effect("emph", 6, 0, st, body, loop=True, rev=True)
        elif typ == "kf":  # keyframe bebas: attr x|y (tambah, satuan lebar/tinggi slide) atau w|h (kali)
            attr = {"x": "ppt_x", "y": "ppt_y", "w": "ppt_w", "h": "ppt_h"}[L["attr"]]
            p = float(L["p"])
            keys = ease_keys(L["keys"], L.get("n", 6)) if L.get("ease", True) else L["keys"]
            if L["attr"] in ("x", "y"):
                tav = [(f * 100000, f"#{attr}+{v:.5f}" if v >= 0 else f"#{attr}-{-v:.5f}") for f, v in keys]
            else:
                tav = [(f * 100000, f"#{attr}*{max(v, 0):.4f}") for f, v in keys]
            self.effect("emph", 6, 0, st, self.anim(tg, attr, p, tav), loop=True)
        elif typ == "pulse":  # redup-terang (lampu berkelip)
            p = float(L["p"])
            self.effect("emph", 9, 0, st, self.efade(tg, p / 2, mode="out"), loop=True, rev=True)
        elif typ == "blink":  # tersembunyi hampir sepanjang siklus, tampil sekejap (kelopak mata)
            p, b = float(L["p"]), float(L.get("b", 150))
            body = self.set_hidden(tg, p - b) + self.anim(tg, "ppt_x", p, [(0, "#ppt_x"), (100000, "#ppt_x")])
            self.effect("emph", 6, 0, st, body, loop=True)
        elif typ == "drift":  # gerak lurus terus-menerus lalu ulang (salju, awan) — tanpa easing
            attr = {"x": "ppt_x", "y": "ppt_y"}[L["attr"]]
            v = float(L["by"])
            self.effect("emph", 6, 0, st, self.anim(tg, attr, L["p"], [(0, f"#{attr}"), (100000, f"#{attr}+{v}" if v >= 0 else f"#{attr}-{-v}")]), loop=True)
        else:
            raise ValueError(typ)

    def xml(self):
        if not self.nodes:
            return ""
        self.nodes.sort(key=lambda x: x[0])
        bld = "".join((f'<p:bldP spid="{s}" grpId="0" build="p"/>' if m == "p" else f'<p:bldP spid="{s}" grpId="0" animBg="1"/>') for s, m in self.bld.items())
        return renumber('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
                '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
                '<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
                '<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                + "".join(n for _, n in self.nodes) +
                '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
                '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
                '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
                '</p:childTnLst></p:cTn></p:par></p:tnLst>'
                + (f'<p:bldLst>{bld}</p:bldLst>' if bld else "") + '</p:timing>')


SHAPE_RE = re.compile(r'<p:(sp|pic)>.*?</p:\1>', re.S)
CNV_RE = re.compile(r'<p:cNvPr id="(\d+)" name="([^"]*)"')


def process_slide(xml, meta):
    tm = Timing()
    specs = meta["objs"]
    names = {}
    for m in SHAPE_RE.finditer(xml):
        c = CNV_RE.search(m.group(0))
        if not c:
            continue
        sp, key = c.group(1), c.group(2)
        o = specs.get(key)
        if o is None:
            continue
        names[key] = o.get("name") or f"Dekor {sp}"
        end = 0
        if "in" in o:
            end = tm.entrance(sp, o["in"])
        if "text" in o:
            tm.text_build(sp, o["text"])
        if o.get("loops"):
            start = int(o.get("ls", end))
            for L in o["loops"]:
                tm.loop(sp, L, start)
    used = set()
    def rename(c):
        nm = names.get(c.group(2), c.group(2))
        if nm in used:
            raise SystemExit(f"nama ganda di slide: {nm}")
        used.add(nm)
        nm = nm.replace("&", "&amp;").replace('"', "&quot;")
        return f'<p:cNvPr id="{c.group(1)}" name="{nm}"'
    xml = CNV_RE.sub(rename, xml)
    extra = transition(meta["tr"], meta.get("dur", 1200)) + tm.xml()
    return xml.replace("</p:sld>", extra + "</p:sld>", 1)


def main():
    tmp = tempfile.mkdtemp()
    with zipfile.ZipFile(SRC) as z:
        z.extractall(tmp)
    sdir = os.path.join(tmp, "ppt", "slides")
    nums = sorted(int(re.findall(r"\d+", f)[0]) for f in os.listdir(sdir) if f.endswith(".xml"))
    for n in nums:
        p = os.path.join(sdir, f"slide{n}.xml")
        xml = open(p, encoding="utf-8").read()
        open(p, "w", encoding="utf-8").write(process_slide(xml, META[str(n)]))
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
                x = open(os.path.join(root, f), encoding="utf-8").read()
                if any(k in x for k in remap):
                    raise SystemExit("media kembar dirujuk di luar slide: " + f)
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
                ct = zipfile.ZIP_STORED if f.endswith((".png", ".jpg")) else zipfile.ZIP_DEFLATED
                z.write(full, arc, compress_type=ct)
    shutil.rmtree(tmp)
    print("media unik:", len(seen), "dibuang:", len(remap), "->", DST, os.path.getsize(DST) // 1024 // 1024, "MB")


main()
