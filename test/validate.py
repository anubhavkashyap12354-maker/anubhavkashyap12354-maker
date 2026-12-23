"""Offline XML and safety checks for the entire profile."""
import json
import re
from pathlib import Path
from xml.etree import ElementTree as ET

root = Path("assets/generated")
theme = json.loads(Path("config/theme.json").read_text(encoding="utf8"))
profile = json.loads(Path("config/profile.json").read_text(encoding="utf8"))
total = 0
for mobile in (False, True):
    projects = ("filesentinel", "people-ems", "paypilot", "reservoir")
    for kind in ("hero", "hero-static", "terminal", "towers", "summary", "repositories", "matrix", "city", "languages", "activity", "arsenal", "evolution", "achievements", "footer", *projects):
        if mobile and kind in projects:
            continue
        file = root / (kind + ("-mobile" if mobile else "") + ".svg")
        source = file.read_text(encoding="utf8")
        doc = ET.fromstring(source)
        size = file.stat().st_size
        total += size
        assert size < 250000
        assert doc.tag == "{http://www.w3.org/2000/svg}svg"
        assert doc.get("viewBox") == "0 0 " + doc.get("width") + " " + doc.get("height")
        assert set(re.findall(r"#[0-9a-fA-F]{6}", source)) <= set(theme.values())
        assert not re.search(r"<script|foreignObject|\son\w+=|@import|url\((?!#)|<!DOCTYPE|<!ENTITY", source, re.I)
        ids = {el.get('id'): el for el in doc.iter() if el.get('id')}
        assert len(ids) == sum(1 for el in doc.iter() if el.get('id'))
        for el in doc.iter():
            for attr, value in el.attrib.items():
                if attr.split('}')[-1] == 'href':
                    assert el.tag == '{http://www.w3.org/2000/svg}use'
                    assert re.fullmatch(r'#(?:r|day)\d+', value)
                    assert ids[value[1:]].tag.split('}')[-1] in ('text','rect')
        assert ("@keyframes" in source) == (kind in ("activity", "repositories", "terminal", "summary", "achievements", "hero", "towers", "matrix", "city", "languages", "arsenal", "evolution", "footer", *projects) and (kind not in ("matrix", "city") or "Calendar unavailable" not in source))
        if kind in projects:
            assert doc.get("viewBox") == "0 0 560 430"
        if kind == "hero":
            assert "prefers-reduced-motion:no-preference" in source
            assert all(s in source for s in ("BOOTING CORE", "LOADING MATRIX", "SYSTEM ONLINE"))
        if kind == "terminal":
            assert all(profile[k] in source for k in ("name","interests","focus","education"))
        elif kind.startswith("hero"):
            assert profile["title"] in source and profile["roles"] in source
            assert source.count('class="letter"') == len(profile["name"].replace(" ",""))
        print(file.name, size)
assert total < 1000000
print("Passed, total bytes", total)
