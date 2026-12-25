"""
D盘本地一键打包工具：
修改 UnityProject/Assets/Resources/Configs/*.json 或 Art/*.png 后运行本脚本，
即可直接刷新 D:\AGY\Bai-game\灵玉开山_v2像素试玩版.html 中的内嵌配置与像素图，全程零写入 C 盘。
"""
import os, io, re, json, base64, subprocess
from PIL import Image

WS = r"d:\AGY\Bai-game"
RES_ROOT = os.path.join(WS, "UnityProject", "Assets", "Resources")
HTML_PATH = os.path.join(WS, "灵玉开山_v2像素试玩版.html")

def encode_pixel_png(rel_path, native_size=64, is_bg=False):
    full = os.path.join(RES_ROOT, rel_path + ".png")
    im = Image.open(full)
    buf = io.BytesIO()
    if is_bg:
        im = im.convert("RGB").resize((640, 360), Image.Resampling.NEAREST)
    else:
        im = im.convert("RGBA").resize((native_size, native_size), Image.Resampling.NEAREST)
    im.save(buf, format="PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")

def main():
    configs = {}
    for name in ("balance", "stones", "materials", "arms", "tech_tree", "bank_and_orders"):
        with open(os.path.join(RES_ROOT, "Configs", f"{name}.json"), "r", encoding="utf-8") as f:
            configs[name] = json.load(f)

    with open(os.path.join(RES_ROOT, "Art", "asset_manifest.json"), "r", encoding="utf-8") as f:
        manifest = json.load(f)

    assets = {}
    for cat, sz, bg in (("stones", 64, False), ("jades", 64, False), ("materials", 64, False), ("arms", 72, False), ("ui", 72, False), ("backgrounds", 640, True)):
        for p in manifest.get(cat, []):
            assets[p] = encode_pixel_png(p, sz, bg)

    html = open(HTML_PATH, "r", encoding="utf-8").read()
    html = re.sub(r"const CFG = \{.*?\};", lambda _: f"const CFG = {json.dumps(configs, ensure_ascii=False)};", html, count=1)
    html = re.sub(r"const ASSETS = \{.*?\};", lambda _: f"const ASSETS = {json.dumps(assets, ensure_ascii=False)};", html, count=1)

    open(HTML_PATH, "w", encoding="utf-8").write(html)

    # Syntax verify on D drive and remove temp file immediately
    js = re.search(r"<script>([\s\S]*?)</script>", html).group(1)
    tmp = os.path.join(WS, "tools", "_tmp_check.js")
    open(tmp, "w", encoding="utf-8").write(js)
    r = subprocess.run(["node", "--check", tmp], capture_output=True, text=True)
    os.remove(tmp)
    assert r.returncode == 0, f"JS syntax error: {r.stderr}"
    print(f"Rebuilt {HTML_PATH} ({os.path.getsize(HTML_PATH)/1048576:.2f} MB) | JS PASS")

if __name__ == "__main__":
    main()
