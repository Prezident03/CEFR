"""CEFR Companion lug'at bazasini yig'ish -> dict_data.js
Manbalar: uz-en-dictionary (MIT, PyPI) EN->UZ va UZ->EN; ilovadagi kurs lug'ati (TARJIMA);
CMU Pronouncing Dictionary (BSD) -> IPA; misollar — ilovadagi kitob matnlaridan (o'zbekcha tarjimasi bilan)."""
import os, glob, json, re, collections, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DB = os.environ.get("DICT_SRC", os.path.join(HERE, "src/uz_en_dictionary/database/"))
APP = os.path.join(HERE, "..", "..") + "/"

def read_lines(path):
    out = []
    for raw in open(path, "rb").read().split(b"\n"):
        try: s = raw.decode("utf-8")
        except UnicodeDecodeError: s = raw.decode("cp1252", "replace")
        out.append(s.strip())
    return out

LINE = re.compile(r'^\{?"(.+?)":\s*"(.*)"\s*,?\}?$')
def parse(folder):
    res = collections.OrderedDict()
    for f in sorted(glob.glob(DB + folder + "/*.json")):
        for ln in read_lines(f):
            m = LINE.match(ln)
            if not m: continue
            w, d = m.group(1).strip(), m.group(2).strip()
            w = w.replace("¬", "").strip()
            if not w or not d: continue
            res.setdefault(w, [])
            if d not in res[w]: res[w].append(d)
    return res

def fix_uz(s):
    s = s.replace("`", "'").replace("‘", "'").replace("’", "'").replace("\u0096", "–").replace("\u0093", "“").replace("\u0094", "”")
    s = s.replace("\\\"", '"')
    return re.sub(r"\s+", " ", s).strip()

POS = [("vt, vi", "fe'l"), ("vi, vt", "fe'l"), ("vt", "fe'l"), ("vi", "fe'l"), ("v", "fe'l"), ("n", "ot"), ("adj", "sifat"), ("a", "sifat"),
       ("adv", "ravish"), ("prep", "predlog"), ("pron", "olmosh"), ("conj", "bog'lovchi"), ("int", "undov"), ("num", "son"), ("modal v", "modal fe'l")]
POSRE = re.compile(r"^(vt, vi|vi, vt|modal v|adj|adv|prep|pron|conj|int|num|vt|vi|v|n|a)\.?(?=[\s\[(,;]|$)")
def split_def(d):
    d = fix_uz(d)
    pos = ""
    m = POSRE.match(d)
    if m:
        pos = dict(POS).get(m.group(1), "")
        d = d[m.end():].strip(" ,.")
    gram = []
    while True:
        m2 = re.match(r"^(\[[A-Za-z, ]+\]|\((?:pl|sing|past|pp|pt|comp|sup)[^)]*\))\s*", d)
        if not m2: break
        gram.append(m2.group(1)); d = d[m2.end():]
    senses = [x.strip(" ;") for x in re.split(r"\s*\d+\)\s*", d) if x.strip(" ;")]
    if not senses: senses = [d]
    return {"p": pos, "g": " ".join(gram), "s": senses}

# ---------- EN->UZ ----------
enuz = parse("en-uz")
print("en-uz headwords", len(enuz), file=sys.stderr)

# ---------- kurs lug'ati ----------
t = open(APP + "tarjima.js", encoding="utf-8").read()
TR = json.loads(t[t.index("{"):t.rindex("}") + 1])
course = {}
for lem, gl in TR["l"]:
    if lem and gl: course.setdefault(lem.lower(), gl)
forms = {}  # shakl -> lemma
for f, i in TR["w"].items():
    if i is not None and i < len(TR["l"]): forms[f] = TR["l"][i][0].lower()

# ---------- IPA (CMU) ----------
ARP = {"AA": "ɑː", "AE": "æ", "AH": "ʌ", "AO": "ɔː", "AW": "aʊ", "AY": "aɪ", "B": "b", "CH": "tʃ", "D": "d", "DH": "ð", "EH": "e", "ER": "ɜːr", "EY": "eɪ",
       "F": "f", "G": "ɡ", "HH": "h", "IH": "ɪ", "IY": "iː", "JH": "dʒ", "K": "k", "L": "l", "M": "m", "N": "n", "NG": "ŋ", "OW": "oʊ", "OY": "ɔɪ", "P": "p",
       "R": "r", "S": "s", "SH": "ʃ", "T": "t", "TH": "θ", "UH": "ʊ", "UW": "uː", "V": "v", "W": "w", "Y": "j", "Z": "z", "ZH": "ʒ"}
cmu = {}
for ln in open(os.environ.get("CMU_DICT", os.path.join(HERE, "src/cmudict/cmudict.dict")), encoding="utf-8", errors="replace"):
    p = ln.split("#")[0].split()
    if len(p) < 2: continue
    w = p[0]
    if "(" in w: continue
    ph = []
    for x in p[1:]:
        st = x[-1] if x[-1].isdigit() else ""
        base = x.rstrip("012")
        sym = ARP.get(base, "")
        if base == "AH" and st == "0": sym = "ə"
        if base == "ER" and st == "0": sym = "ər"
        if base == "IY" and st == "0": sym = "i"
        if base == "UW" and st == "0": sym = "u"
        if base == "IH" and st == "0" and False: sym = "ɪ"
        ph.append([sym, st != "", st == "1"])
    marks = set()
    for i, (sym, vow, prim) in enumerate(ph):
        if not prim: continue
        j = i
        while j > 0 and not ph[j - 1][1] and i - j < 2: j -= 1
        if i - j == 2:
            a, b = ph[j][0], ph[j + 1][0]
            if not (a == "s" or b in ("l", "r", "w", "j")): j += 1
        if sum(1 for x in ph if x[1]) > 1: marks.add(j)
    out = "".join(("ˈ" if k in marks else "") + x[0] for k, x in enumerate(ph))
    cmu[w] = out

# ---------- misollar ----------
corpus = json.load(open(os.path.join(HERE, "corpus.json")))
def skey(s): return re.sub(r"[^a-z]", "", s.lower())
sents = []
seen = set()
for txt in corpus:
    for s in re.split(r"(?<=[.!?])\s+(?=[A-Z\"'])", txt.replace("\n", " ")):
        s = s.strip()
        if not (35 <= len(s) <= 170): continue
        if "{" in s or "___" in s or "(" in s[:3] or re.search(r"\d\)\s", s): continue
        if not re.match(r"^[A-Z\"']", s) or not re.search(r"[.!?]$", s): continue
        k = skey(s)
        if k in seen: continue
        seen.add(k)
        sents.append((s, TR["s"].get(k)))
print("sentences", len(sents), "with uz", sum(1 for x in sents if x[1]), file=sys.stderr)
widx = collections.defaultdict(list)
for i, (s, uz) in enumerate(sents):
    for w in set(re.findall(r"[a-z]+(?:'[a-z]+)?", s.lower())):
        widx[w].append(i)
        lem = forms.get(w)
        if lem and lem != w: widx[lem].append(i)

def variants(w):
    v = {w}
    if len(w) > 3:
        v |= {w + "s", w + "es", w + "ed", w + "d", w + "ing", w + "er"}
        if w.endswith("e"): v |= {w[:-1] + "ing"}
        if w.endswith("y"): v |= {w[:-1] + "ies", w[:-1] + "ied"}
    return v

ex_used = collections.Counter()
def examples(w):
    if " " in w:
        cand = [i for i, (s, uz) in enumerate(sents) if (" " + w + " ") in (" " + s.lower() + " ")][:40]
    else:
        cand = []
        for v in variants(w): cand += widx.get(v, [])
    cand = sorted(set(cand), key=lambda i: (0 if sents[i][1] else 1, abs(len(sents[i][0]) - 80), ex_used[i]))
    out = cand[:2]
    for i in out: ex_used[i] += 1
    return out

# ---------- yig'ish ----------
entries = []
ex_keep = {}
def add_entry(w, defs, src):
    item = {"w": w}
    ipa = cmu.get(w.lower())
    if ipa: item["i"] = ipa
    item["d"] = defs
    if src: item["c"] = 1
    exs = examples(w.lower())
    if exs:
        item["x"] = []
        for i in exs:
            if i not in ex_keep: ex_keep[i] = len(ex_keep)
            item["x"].append(ex_keep[i])
    entries.append(item)

for w, ds in enuz.items():
    if not re.match(r"^[A-Za-z][A-Za-z' .-]*$", w): continue
    defs = [split_def(d) for d in ds]
    extra = course.get(w.lower())
    if extra:
        flat = " ".join(" ".join(x["s"]) for x in defs).lower()
        if extra.lower().split(";")[0].strip() not in flat:
            defs.append({"p": "", "g": "", "s": [extra], "k": 1})
    add_entry(w, defs, False)
have = {e["w"].lower() for e in entries}
for lem, gl in course.items():
    if lem in have or not re.match(r"^[a-z][a-z'-]+$", lem) or len(lem) < 2: continue
    add_entry(lem, [{"p": "", "g": "", "s": [gl], "k": 1}], True)
entries.sort(key=lambda e: e["w"].lower())
print("entries", len(entries), "with ipa", sum(1 for e in entries if "i" in e), "with ex", sum(1 for e in entries if "x" in e), file=sys.stderr)

# so'z shakllari -> asosiy so'z (qidiruv uchun)
hw = {e["w"].lower() for e in entries}
fmap = {f: l for f, l in forms.items() if f != l and l in hw and f not in hw}

# ---------- UZ->EN ----------
uzen = parse("uz-en")
uz_list = []
for w, ds in uzen.items():
    w2 = fix_uz(w)
    d = fix_uz(" ".join(ds))
    if len(w2) < 1 or len(d) < 2: continue
    uz_list.append([w2, d[:400]])
uz_list.sort(key=lambda x: x[0].lower())
print("uz-en", len(uz_list), file=sys.stderr)

ex_arr = [None] * len(ex_keep)
for i, j in ex_keep.items(): ex_arr[j] = [sents[i][0], sents[i][1] or ""]

# ixcham shakl: [w, ipa, [[pos, gram, [senses], course?]...], [ex idx]]
E = []
for e in entries:
    E.append([e["w"], e.get("i", ""), [[d["p"], d["g"], d["s"]] + ([1] if d.get("k") else []) for d in e["d"]], e.get("x", [])] + ([1] if e.get("c") else []))
data = {"v": 1, "e": E, "x": ex_arr, "u": uz_list, "f": fmap}
js = "/* CEFR Companion lug'ati. Manbalar: uz-en-dictionary (MIT), CMU Pronouncing Dictionary (BSD), kurs matnlari. */\nwindow.CEFR_DICT=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(APP + "dict_data.js", "w", encoding="utf-8").write(js)
print("size", len(js.encode()) // 1024, "KB", file=sys.stderr)
