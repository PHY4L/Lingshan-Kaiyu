r"""
《灵玉开山》v3 单文件像素试玩原型打包脚本（严格全落 D 盘，零写入 C 盘）
用法：python d:\AGY\Bai-game\tools\v3_proto\build_v3_html.py
产物：d:\AGY\Bai-game\灵玉开山_v3流水线试玩版.html
"""
import os
import io
import re
import json
import base64
import subprocess
from PIL import Image

WS = r"d:\AGY\Bai-game"
PROTO_DIR = os.path.join(WS, "tools", "v3_proto")
RES_ROOT = os.path.join(WS, "UnityProject", "Assets", "Resources")
OUT_HTML = os.path.join(WS, "灵玉开山_v3流水线试玩版.html")
OUT_PAGES_HTML = os.path.join(WS, "index.html")


def encode_pixel_png(rel_path, native_size=64, is_bg=False, smooth=False):
    full = os.path.join(RES_ROOT, rel_path + ".png")
    im = Image.open(full)
    buf = io.BytesIO()
    if is_bg:
        im = im.convert("RGB").resize((800, 450), Image.Resampling.LANCZOS if smooth else Image.Resampling.NEAREST)
    else:
        im = im.convert("RGBA")
        if im.size != (native_size, native_size):
            resamp = Image.Resampling.LANCZOS if smooth else Image.Resampling.NEAREST
            im = im.resize((native_size, native_size), resamp)
    im.save(buf, format="PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def main():
    with open(os.path.join(RES_ROOT, "Art", "asset_manifest.json"), "r", encoding="utf-8") as f:
        manifest = json.load(f)

    assets = {}
    # High-craft resolution preservation (96px stones & jades with LANCZOS instead of 64px NEAREST crush!)
    for cat, sz, bg, sm in (
        ("stones", 96, False, True),
        ("jades", 96, False, True),
        ("materials", 64, False, True),
        ("ui", 64, False, True),
        ("backgrounds", 800, True, False),
    ):
        for p in manifest.get(cat, []):
            assets[p] = encode_pixel_png(p, sz, bg, sm)

    # Bundle all v3/v5 dedicated pixel assets from Resources/Art/v3/*.png
    v3_dir = os.path.join(RES_ROOT, "Art", "v3")
    if os.path.isdir(v3_dir):
        for fn in sorted(os.listdir(v3_dir)):
            if not fn.lower().endswith(".png"):
                continue
            stem = os.path.splitext(fn)[0]
            rel = f"Art/v3/{stem}"
            is_bg = stem.startswith("bg_")
            is_hi = stem.startswith("mech_") or stem.startswith("prod_tier")
            assets[rel] = encode_pixel_png(rel, 800 if is_bg else (128 if is_hi else 64), is_bg=is_bg, smooth=is_hi)

    css = open(os.path.join(PROTO_DIR, "v3_ui.css"), "r", encoding="utf-8").read()
    js_data = open(os.path.join(PROTO_DIR, "v3_data.js"), "r", encoding="utf-8").read()
    js_engine = open(os.path.join(PROTO_DIR, "v3_engine.js"), "r", encoding="utf-8").read()
    js_ui = open(os.path.join(PROTO_DIR, "v3_ui.js"), "r", encoding="utf-8").read()

    # Validate EVERY single "Art/..." sprite reference in v3_data.js exists in bundled ASSETS!
    missing_sprites = set()
    for ref in re.findall(r'"(Art/[^"]+)"', js_data):
        if ref.startswith("Art/Stones/stone_t") and "_dmg" not in ref:
            if (ref + "_dmg0") not in assets:
                missing_sprites.add(ref + "_dmg0")
        elif ref not in assets:
            missing_sprites.add(ref)
    if missing_sprites:
        raise RuntimeError(f"Missing sprite assets referenced in v3_data.js: {sorted(missing_sprites)}")

    bundle_js = (
        f"const ASSETS = {json.dumps(assets, ensure_ascii=False)};\n\n"
        f"// === v3_data.js ===\n{js_data}\n\n"
        f"// === v3_engine.js ===\n{js_engine}\n\n"
        f"// === v3_ui.js ===\n{js_ui}\n"
    )

    # Syntax verify on D drive and remove temp file immediately
    tmp_js = os.path.join(WS, "tools", "_tmp_v3_check.js")
    with open(tmp_js, "w", encoding="utf-8") as f:
        f.write(bundle_js)
    try:
        r = subprocess.run(["node", "--check", tmp_js], capture_output=True, text=True)
        if r.returncode != 0:
            raise RuntimeError(f"Bundled JS syntax error:\n{r.stderr}")
    finally:
        if os.path.exists(tmp_js):
            os.remove(tmp_js)

    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>《灵玉开山》v5.0 — 2.5D 物理赌石工坊试玩版</title>
<link id="dynamic-favicon" rel="icon" href="" />
<style>
{css}
</style>
</head>
<body>
<div id="app"></div>
<div id="red-eye-overlay" aria-hidden="true"></div>
<div id="red-eye-banner" aria-hidden="true"></div>
<div id="boss-screen" aria-hidden="true"></div>
<script>
{bundle_js}
</script>
</body>
</html>
"""
    with open(OUT_HTML, "w", encoding="utf-8") as f:
        f.write(html)
    with open(OUT_PAGES_HTML, "w", encoding="utf-8") as f:
        f.write(html)

    size_mb = os.path.getsize(OUT_HTML) / 1048576.0
    print(f"Built {OUT_HTML} & {OUT_PAGES_HTML} ({size_mb:.2f} MB, {len(assets)} pixel assets) | JS SYNTAX PASS")


if __name__ == "__main__":
    main()
