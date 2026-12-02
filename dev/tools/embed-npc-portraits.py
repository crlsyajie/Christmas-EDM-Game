"""Put the NPC dialogue portraits into index.html.

Reads assets/portraits/npc/<key>.webp (keys: dex, ning, oscar, junjun, ben, lola, cat, staff-a ... staff-d)
and rewrites the `const NPC_PORTRAITS={...};` line in index.html with them as base64 data URIs.
usage: python dev/tools/embed-npc-portraits.py
"""
import base64, pathlib, re

root = pathlib.Path(__file__).resolve().parents[2]
html = root / "index.html"
files = sorted((root / "assets/portraits/npc").glob("*.webp"))
entries = ",".join(f"'{f.stem}':'data:image/webp;base64,{base64.b64encode(f.read_bytes()).decode()}'" for f in files)
s = html.read_text(encoding="utf-8")
s, n = re.subn(r"const NPC_PORTRAITS=\{[^}]*\};", lambda m: "const NPC_PORTRAITS={" + entries + "};", s)
assert n == 1, "NPC_PORTRAITS line not found"
html.write_text(s, encoding="utf-8")
print("embedded:", [f.stem for f in files])
