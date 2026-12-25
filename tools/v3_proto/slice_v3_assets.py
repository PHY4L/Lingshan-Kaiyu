r"""
将 d:\AGY\Bai-game\raw_art_backup 中的高品质原画精准去底、像素量化并切分，
加上精绘硬像素 5 阶切石设备与 X 光仪图标，统一输出至:
  d:\AGY\Bai-game\UnityProject\Assets\Resources\Art\v3\
全程只在 D 盘运行，零写入 C 盘。
"""
import os
from collections import deque
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

WS = r"d:\AGY\Bai-game"
RAW = os.path.join(WS, "raw_art_backup")
OUT = os.path.join(WS, "UnityProject", "Assets", "Resources", "Art", "v3")
os.makedirs(OUT, exist_ok=True)


def remove_white_bg_flood(im, thresh=236):
    """Flood-fill remove near-white background from outer border, clean fringe."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    visited = bytearray(w * h)
    q = deque()

    def is_bg(r, g, b):
        return r >= thresh and g >= thresh and b >= thresh and (max(r, g, b) - min(r, g, b)) <= 28

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if is_bg(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, a = px[x, y]
            if is_bg(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    r, g, b, a = px[nx, ny]
                    if is_bg(r, g, b):
                        visited[idx] = 1
                        q.append((nx, ny))

    # 1px fringe softening for white halos touching transparent pixels
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            if r > 210 and g > 210 and b > 210 and (max(r, g, b) - min(r, g, b)) <= 24:
                if any(px[nx, ny][3] == 0 for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                    px[x, y] = (0, 0, 0, 0)
    return im


def punch_interior_white_holes(im, thresh=238):
    """Remove enclosed pure-white holes (e.g. inside jade buckle ring or astrolabe armillary gaps)."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0 and r >= thresh and g >= thresh and b >= thresh and (max(r, g, b) - min(r, g, b)) <= 16:
                px[x, y] = (0, 0, 0, 0)
    # 1px interior fringe cleanup
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 0 and r > 212 and g > 212 and b > 212 and (max(r, g, b) - min(r, g, b)) <= 22:
                if any(px[nx, ny][3] == 0 for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                    px[x, y] = (0, 0, 0, 0)
    return im


def pixelate_icon(im, size=64, pad=3, colors=48, outline=True):
    """Trim to bounding box, pad square, downsample crisp pixel art, optional 1px dark outline."""
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    w, h = im.size
    inner = size - pad * 2
    scale = min(inner / max(1, w), inner / max(1, h))
    nw = max(8, int(round(w * scale)))
    nh = max(8, int(round(h * scale)))

    # Crisp pixel look: resize to 40px intermediate then nearest to target, or direct box+quantize
    small = im.resize((nw, nh), Image.Resampling.BILINEAR)
    # Alpha harden to crisp pixel edges
    spx = small.load()
    for y in range(nh):
        for x in range(nw):
            r, g, b, a = spx[x, y]
            if a < 115:
                spx[x, y] = (0, 0, 0, 0)
            else:
                spx[x, y] = (r, g, b, 255)

    # Color quantize RGB for authentic 32-bit pixel crispness while preserving alpha
    alpha = small.getchannel("A")
    rgb = small.convert("RGB").quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    small = Image.merge("RGBA", (*rgb.split(), alpha))

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ox = (size - nw) // 2
    oy = (size - nh) // 2
    canvas.paste(small, (ox, oy), small)

    if outline:
        cpx = canvas.load()
        out_pts = []
        for y in range(1, size - 1):
            for x in range(1, size - 1):
                if cpx[x, y][3] == 0:
                    if any(cpx[nx, ny][3] > 0 for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                        out_pts.append((x, y))
        for x, y in out_pts:
            cpx[x, y] = (20, 22, 30, 255)

    return canvas


def crop_grid(sheet, cols, rows, col, row, margin_frac=0.03):
    w, h = sheet.size
    cw, ch = w / cols, h / rows
    mx, my = cw * margin_frac, ch * margin_frac
    return sheet.crop((int(col * cw + mx), int(row * ch + my), int((col + 1) * cw - mx), int((row + 1) * ch - my)))


def tint_image(im, r_m=1.0, g_m=1.0, b_m=1.0, sat=1.0):
    alpha = im.getchannel("A")
    rgb = im.convert("RGB")
    if sat != 1.0:
        rgb = ImageEnhance.Color(rgb).enhance(sat)
    px = rgb.load()
    w, h = rgb.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            px[x, y] = (
                min(255, int(r * r_m)),
                min(255, int(g * g_m)),
                min(255, int(b * b_m)),
            )
    return Image.merge("RGBA", (*rgb.split(), alpha))


def draw_pixel_machine(kind):
    """Hand-crafted 32x32 -> 64x64 crisp pixel art for the 5 cutter tiers & X-ray scanner."""
    c = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    OL = (18, 20, 28, 255)

    if kind == "cutter_1":
        # Manual wooden-handle stone hand-saw + mini grinding wheel
        d.rectangle([3, 21, 11, 27], fill=(166, 102, 52, 255), outline=OL)
        d.rectangle([5, 23, 9, 25], fill=(120, 68, 32, 255))
        d.polygon([(11, 21), (28, 12), (29, 17), (12, 26)], fill=(195, 208, 224, 255), outline=OL)
        d.line([(12, 22), (27, 14)], fill=(238, 245, 255, 255))
        # Saw teeth
        for x in range(14, 28, 3):
            y = 24 - (x - 14) // 2
            d.point((x, y), fill=OL)
        # Small grinding stone disc upper-left
        d.ellipse([4, 4, 15, 15], fill=(130, 145, 162, 255), outline=OL)
        d.ellipse([7, 7, 12, 12], fill=(217, 155, 48, 255), outline=OL)
        d.point((8, 6), fill=(240, 248, 255, 255))

    elif kind == "cutter_2":
        # Cast-iron benchtop hydraulic rock saw
        d.rectangle([3, 22, 28, 28], fill=(72, 82, 98, 255), outline=OL)
        d.rectangle([5, 24, 26, 26], fill=(104, 116, 134, 255))
        d.rectangle([6, 11, 13, 22], fill=(92, 104, 122, 255), outline=OL)
        d.rectangle([10, 8, 25, 13], fill=(180, 118, 38, 255), outline=OL)
        # Circular blade
        d.ellipse([14, 12, 26, 24], fill=(210, 222, 236, 255), outline=OL)
        d.ellipse([18, 16, 22, 20], fill=(245, 158, 11, 255), outline=OL)
        d.line([(16, 15), (24, 21)], fill=(255, 255, 255, 255))

    elif kind == "cutter_3":
        # Diamond wire-saw with cyan coolant tank
        d.rectangle([3, 24, 28, 29], fill=(56, 70, 88, 255), outline=OL)
        d.rectangle([4, 7, 9, 24], fill=(78, 96, 118, 255), outline=OL)
        d.rectangle([22, 7, 27, 24], fill=(78, 96, 118, 255), outline=OL)
        d.rectangle([4, 4, 27, 8], fill=(110, 132, 156, 255), outline=OL)
        # Cyan coolant tank on right
        d.rectangle([23, 12, 28, 22], fill=(56, 189, 248, 255), outline=OL)
        d.rectangle([24, 14, 26, 17], fill=(186, 230, 253, 255))
        # Taut gleaming diamond wire
        d.line([(9, 15), (22, 15)], fill=(125, 211, 252, 255))
        d.line([(9, 16), (22, 16)], fill=(255, 255, 255, 255))
        d.rectangle([14, 13, 17, 18], fill=(52, 211, 153, 255), outline=OL)

    elif kind == "cutter_4":
        # Heavy multi-wire golden gantry cutter
        d.rectangle([2, 24, 29, 29], fill=(58, 48, 36, 255), outline=OL)
        d.rectangle([3, 5, 8, 24], fill=(196, 144, 42, 255), outline=OL)
        d.rectangle([23, 5, 28, 24], fill=(196, 144, 42, 255), outline=OL)
        d.rectangle([3, 3, 28, 8], fill=(245, 184, 52, 255), outline=OL)
        d.rectangle([7, 5, 24, 6], fill=(254, 240, 138, 255))
        # 3 parallel glowing golden wires
        for wy in (12, 16, 20):
            d.line([(8, wy), (23, wy)], fill=(251, 191, 36, 255))
            d.line([(10, wy), (21, wy)], fill=(255, 255, 220, 255))

    elif kind == "cutter_5":
        # High-pressure plasma / waterjet cutter emitter
        d.rectangle([7, 3, 24, 11], fill=(54, 40, 88, 255), outline=OL)
        d.rectangle([9, 5, 22, 9], fill=(124, 58, 237, 255))
        d.polygon([(10, 11), (21, 11), (18, 17), (13, 17)], fill=(168, 85, 247, 255), outline=OL)
        # Plasma beam downwards
        d.rectangle([14, 17, 17, 29], fill=(56, 189, 248, 255))
        d.line([(15, 17), (15, 29)], fill=(255, 255, 255, 255))
        d.line([(16, 17), (16, 29)], fill=(232, 121, 249, 255))
        # Side energy coils
        d.rectangle([4, 6, 7, 13], fill=(56, 189, 248, 255), outline=OL)
        d.rectangle([24, 6, 27, 13], fill=(56, 189, 248, 255), outline=OL)
        # Impact flare
        d.ellipse([11, 25, 20, 30], fill=(192, 132, 252, 200))
        d.ellipse([13, 26, 18, 29], fill=(255, 255, 255, 255))

    elif kind == "xray_scanner":
        # Quantum X-Ray scanner emitter
        d.rectangle([4, 4, 27, 12], fill=(38, 62, 86, 255), outline=OL)
        d.rectangle([6, 6, 25, 10], fill=(14, 116, 144, 255))
        d.ellipse([11, 8, 20, 16], fill=(56, 189, 248, 255), outline=OL)
        d.ellipse([13, 10, 18, 14], fill=(224, 242, 254, 255))
        # Cyan scan cone
        d.polygon([(13, 16), (18, 16), (27, 28), (4, 28)], fill=(34, 211, 238, 95))
        d.line([(6, 24), (25, 24)], fill=(103, 232, 249, 220))
        d.line([(8, 20), (23, 20)], fill=(165, 243, 252, 180))

    return c.resize((64, 64), Image.Resampling.NEAREST)


def main():
    saved = []

    # 1. Era 2 Space Station Pixel Backdrop (640x360 crisp quantized from prestige_ascension_altar_bg)
    bg_raw = Image.open(os.path.join(RAW, "prestige_ascension_altar_bg_1797495281560.jpg")).convert("RGB")
    # Downscale to 320x180 then nearest upscale to 640x360 for authentic crisp pixel texture!
    bg_pix = bg_raw.resize((320, 180), Image.Resampling.BILINEAR)
    bg_pix = ImageEnhance.Brightness(bg_pix).enhance(0.82)
    bg_pix = ImageEnhance.Contrast(bg_pix).enhance(1.12)
    bg_pix = bg_pix.quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).convert("RGB")
    bg_pix = bg_pix.resize((640, 360), Image.Resampling.NEAREST)
    p_bg = os.path.join(OUT, "bg_space_station.png")
    bg_pix.save(p_bg, optimize=True)
    saved.append(("bg_space_station", p_bg))

    # 2. 4 Finished Processing Craft Products (from jade_gemstones_icon_sheet 4x2)
    j_sheet = Image.open(os.path.join(RAW, "jade_gemstones_icon_sheet_1797495185548.jpg"))
    craft_map = [
        ("prod_tier1_buckle", 2, 0),   # 青玉祥云平安扣 (1阶粗磨)
        ("prod_tier2_bangle", 3, 0),   # 冰种翡翠晶簇雕饰 (2阶精抛)
        ("prod_tier3_carve",  0, 1),   # 金莲托座帝王绿摆件 (3阶大师精雕)
        ("prod_tier4_relic",  2, 1),   # 金色星环七彩星核圣器 (4阶真空精炼)
    ]
    for name, c, r in craft_map:
        cell = remove_white_bg_flood(crop_grid(j_sheet, 4, 2, c, r, 0.03), thresh=235)
        if name == "prod_tier1_buckle":
            cell = punch_interior_white_holes(cell, thresh=234)
        icon = pixelate_icon(cell, size=64, pad=3, colors=48, outline=True)
        fp = os.path.join(OUT, f"{name}.png")
        icon.save(fp, optimize=True)
        saved.append((name, fp))

    # 3. Dormant Ornament & Awakened Six-Gem Star Disk + Pedestal + Cutter-1 Dragon Blade (from neo_chinese_ui_prop_sheet 4x2)
    prop_sheet = Image.open(os.path.join(RAW, "neo_chinese_ui_prop_sheet_1797495285860.jpg"))
    # Row 1 Col 0 -> Dragon Jade Stone Cutter Knife (cutter_1!)
    knife_raw = remove_white_bg_flood(crop_grid(prop_sheet, 4, 2, 0, 1, 0.03), thresh=235)
    knife_px = pixelate_icon(knife_raw, size=64, pad=2, colors=48, outline=True)
    knife_px.save(os.path.join(OUT, "cutter_1.png"), optimize=True)
    saved.append(("cutter_1", os.path.join(OUT, "cutter_1.png")))

    # Row 1 Col 1 -> Awakened 造化六合星盘 (punch white interior gaps!)
    disk_raw = punch_interior_white_holes(remove_white_bg_flood(crop_grid(prop_sheet, 4, 2, 1, 1, 0.03), thresh=235), thresh=232)
    disk_awake = pixelate_icon(disk_raw, size=64, pad=2, colors=48, outline=True)
    disk_awake.save(os.path.join(OUT, "stardisk_awake.png"), optimize=True)
    saved.append(("stardisk_awake", os.path.join(OUT, "stardisk_awake.png")))

    # Dormant "平平无奇的装饰品": tarnished low-saturation bronze version of the astrolabe
    disk_dormant = tint_image(disk_raw, r_m=0.82, g_m=0.74, b_m=0.62, sat=0.22)
    disk_dormant_px = pixelate_icon(disk_dormant, size=64, pad=2, colors=32, outline=True)
    disk_dormant_px.save(os.path.join(OUT, "stardisk_dormant.png"), optimize=True)
    saved.append(("stardisk_dormant", os.path.join(OUT, "stardisk_dormant.png")))

    # Pedestal (Row 1, Col 2) -> entity workbench stone stand
    ped_raw = remove_white_bg_flood(crop_grid(prop_sheet, 4, 2, 2, 1, 0.03), thresh=235)
    ped_px = pixelate_icon(ped_raw, size=64, pad=2, colors=36, outline=True)
    ped_px.save(os.path.join(OUT, "station_pedestal.png"), optimize=True)
    saved.append(("station_pedestal", os.path.join(OUT, "station_pedestal.png")))

    # Mystic Violet Flame Brazier (Row 1, Col 3) -> Cosmic X-Ray / Quantum Analyzer icon!
    xray_raw = remove_white_bg_flood(crop_grid(prop_sheet, 4, 2, 3, 1, 0.03), thresh=235)
    xray_px = pixelate_icon(tint_image(xray_raw, 0.78, 1.08, 1.25, 1.2), size=64, pad=2, colors=48, outline=True)
    xray_px.save(os.path.join(OUT, "xray_scanner.png"), optimize=True)
    saved.append(("xray_scanner", os.path.join(OUT, "xray_scanner.png")))

    # 4. 6 Unique Primordial Gems (from elemental_medallions_sheet_v2 3x2)
    med_sheet = Image.open(os.path.join(RAW, "elemental_medallions_sheet_v2_1797495199449.jpg"))
    gem_map = [
        ("gem_space",   2, 1),  # 紫金星环奇点 -> 洞玄·宙空玉
        ("gem_time",    0, 0),  # 翠绿流光 -> 刹那·流光玉
        ("gem_power",   0, 1),  # 破界双剑 -> 碎星·破界玉
        ("gem_reality", 1, 1),  # 黄金山岳点金 -> 造化·点金玉
        ("gem_mind",    2, 0),  # 冰蓝灵波鉴心 -> 通灵·鉴心玉
        ("gem_soul",    1, 0),  # 赤阳鸿蒙灵焰 -> 归元·鸿蒙玉
    ]
    for name, c, r in gem_map:
        cell = remove_white_bg_flood(crop_grid(med_sheet, 3, 2, c, r, 0.03), thresh=235)
        icon = pixelate_icon(cell, size=64, pad=2, colors=48, outline=True)
        fp = os.path.join(OUT, f"{name}.png")
        icon.save(fp, optimize=True)
        saved.append((name, fp))

    # 5. T9 ~ T13 Dedicated Cosmic Stones (from mineral_ore_spritesheet_6tiers 3x2)
    ore_sheet = Image.open(os.path.join(RAW, "mineral_ore_spritesheet_6tiers_1797495176462.jpg"))
    cosmic_stone_specs = [
        ("stone_t9",  1, 1, (1.0, 1.0, 1.05, 1.15)),   # 深紫星尘暗物质岩
        ("stone_t10", 1, 0, (0.78, 1.08, 1.28, 1.35)), # 青蓝折跃空间晶矿
        ("stone_t11", 0, 1, (1.08, 1.05, 0.85, 1.15)), # 翡翠金光时光星核
        ("stone_t12", 2, 0, (1.28, 0.72, 0.78, 1.45)), # 绯红熔裂混沌母石
        ("stone_t13", 2, 1, (1.05, 1.00, 1.12, 1.20)), # 悬浮星环虚空灵魂奇点
    ]
    for name, c, r, (rm, gm, bm, sat) in cosmic_stone_specs:
        cell = remove_white_bg_flood(crop_grid(ore_sheet, 3, 2, c, r, 0.03), thresh=235)
        cell = tint_image(cell, rm, gm, bm, sat)
        icon = pixelate_icon(cell, size=64, pad=2, colors=48, outline=True)
        fp = os.path.join(OUT, f"{name}.png")
        icon.save(fp, optimize=True)
        saved.append((name, fp))

    # 6. Hand-crafted Cutter Machines 2..5 crisp pixel icons (cutter_1 & xray_scanner now use pro art above!)
    for m_name in ("cutter_2", "cutter_3", "cutter_4", "cutter_5"):
        m_icon = draw_pixel_machine(m_name)
        fp = os.path.join(OUT, f"{m_name}.png")
        m_icon.save(fp, optimize=True)
        saved.append((m_name, fp))

    # Build temporary contact sheet on D drive for visual QA
    icons = [(n, p) for (n, p) in saved if not n.startswith("bg_")]
    cols = 6
    rows = (len(icons) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * 76 + 12, rows * 76 + 12), (24, 30, 42, 255))
    for i, (n, p) in enumerate(icons):
        im = Image.open(p)
        cx = 6 + (i % cols) * 76 + 6
        cy = 6 + (i // cols) * 76 + 6
        sheet.paste(im, (cx, cy), im)
    contact_path = os.path.join(WS, "tools", "_tmp_v3_art_contact.png")
    sheet.save(contact_path)
    print(f"Generated {len(saved)} crisp v3 pixel assets in {OUT} | contact={contact_path}")


if __name__ == "__main__":
    main()
