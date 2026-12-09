#!/usr/bin/env python3
"""Check one translated batch against its English source.
Usage: python3 tools/check_i18n.py <lang> <NN>     e.g.  python3 tools/check_i18n.py ms 03
Prints OK, or one line per problem (id: what is wrong)."""
import json, os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAG = re.compile(r"<[^>]+>")
PH = re.compile(r"\{\d+\}")
ENT = re.compile(r"&[a-z]+;|&#\d+;")
HAN = re.compile(r"[一-鿿]")

def problems(lang, en, out):
    bad = []
    for k in en:
        if k not in out:
            bad.append(f"{k}: missing")
    for k in out:
        if k not in en:
            bad.append(f"{k}: not in the source (remove it)")
    for k, s in en.items():
        t = out.get(k)
        if t is None:
            continue
        if not isinstance(t, str) or not t.strip():
            bad.append(f"{k}: empty"); continue
        if Counter(PH.findall(s)) != Counter(PH.findall(t)):
            bad.append(f"{k}: placeholders differ: source {sorted(PH.findall(s))} translation {sorted(PH.findall(t))}")
        if Counter(TAG.findall(s)) != Counter(TAG.findall(t)):
            bad.append(f"{k}: HTML tags differ: source {TAG.findall(s)} translation {TAG.findall(t)}")
        if Counter(ENT.findall(s)) != Counter(ENT.findall(t)):
            bad.append(f"{k}: entities differ (&amp; &lt; &gt; ...): source {ENT.findall(s)} translation {ENT.findall(t)}")
        plain = PH.sub("", TAG.sub("", t))
        if re.search(r"\d", plain) and not re.search(r"\d", PH.sub("", TAG.sub("", s))):
            bad.append(f"{k}: the translation contains a digit; numbers must stay as {{0}} placeholders")
        if lang.startswith("zh"):
            src_words = re.findall(r"[A-Za-z]{4,}", PH.sub("", TAG.sub("", s)))
            if src_words and not HAN.search(t) and len(src_words) > 1 and not re.fullmatch(r"https?://\S+", s.strip()) and re.sub(r"\s", "", t.replace("：", ":")) != re.sub(r"\s", "", s):
                bad.append(f"{k}: no Chinese in the translation (only allowed for names, products and titles)")
        if lang == "ms" and HAN.search(t) and not HAN.search(s):
            bad.append(f"{k}: Chinese characters in a Malay translation")
    return bad

def main():
    lang, nn = sys.argv[1], sys.argv[2].zfill(2)
    en = json.load(open(os.path.join(ROOT, "i18n", "en", nn + ".json"), encoding="utf-8"))
    path = os.path.join(ROOT, "i18n", lang, nn + ".json")
    try:
        out = json.load(open(path, encoding="utf-8"))
    except FileNotFoundError:
        print("missing file", path); sys.exit(1)
    except json.JSONDecodeError as e:
        print("not valid JSON:", e); sys.exit(1)
    bad = problems(lang, en, out)
    if bad:
        print(f"{len(bad)} problems")
        print("\n".join(bad[:200]))
        sys.exit(1)
    print(f"OK {len(out)} strings")

if __name__ == "__main__":
    main()
