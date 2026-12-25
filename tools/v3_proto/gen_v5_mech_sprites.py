r"""
《灵玉开山》v5 高精 128x128 像素成品切图 & 12 款 2.5D 实体机器高精像素贴图生成脚本
严格落盘于 d:\AGY\Bai-game\UnityProject\Assets\Resources\Art\v3\
"""
import os
import math
from collections import deque
from PIL import Image, ImageDraw

WS = r"d:\AGY\Bai-game"
RAW_RELICS = os.path.join(WS, "raw_art_backup", "jade_relics_spritesheet_2x2_1798201844123.jpg")
V3_DIR = os.path.join(WS, "UnityProject", "Assets", "Resources", "Art", "v3")
os.makedirs(V3_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# 1. Re-slice museum-grade 2x2 jade relics at crisp 128x128 RGBA (zero crush!)
# ---------------------------------------------------------------------------
def is_magenta_bg(r, g, b):
    # Pure magenta key (#FF00FF) plus JPEG compression tolerance
    return (r > 180 and b > 170 and g < 115 and (r - g) > 85 and (b - g) > 75)


def slice_relics_128():
    if not os.path.isfile(RAW_RELICS):
        print("WARN: raw relics sheet not found:", RAW_RELICS)
        return
    sheet = Image.open(RAW_RELICS).convert("RGBA")
    W, H = sheet.size
    hw, hh = W // 2, H // 2
    quads = [
        ("prod_tier1_buckle", (0, 0, hw, hh)),
        ("prod_tier2_bangle", (hw, 0, W, hh)),
        ("prod_tier3_carve", (0, hh, hw, H)),
        ("prod_tier4_relic", (hw, hh, W, H)),
    ]
    for name, box in quads:
        crop = sheet.crop(box).convert("RGBA")
        cw, ch = crop.size
        px = crop.load()

        # Edge-connected flood-fill removal of magenta background
        vis = [[False] * cw for _ in range(ch)]
        q = deque()
        for x in range(cw):
            for y in (0, ch - 1):
                r, g, b, a = px[x, y]
                if is_magenta_bg(r, g, b):
                    vis[y][x] = True
                    q.append((x, y))
        for y in range(ch):
            for x in (0, cw - 1):
                if not vis[y][x]:
                    r, g, b, a = px[x, y]
                    if is_magenta_bg(r, g, b):
                        vis[y][x] = True
                        q.append((x, y))

        while q:
            cx, cy = q.popleft()
            px[cx, cy] = (0, 0, 0, 0)
            for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                if 0 <= nx < cw and 0 <= ny < ch and not vis[ny][nx]:
                    r, g, b, a = px[nx, ny]
                    if is_magenta_bg(r, g, b):
                        vis[ny][nx] = True
                        q.append((nx, ny))

        # Also clean interior bangle hole / armillary ring holes that are magenta
        for y in range(ch):
            for x in range(cw):
                r, g, b, a = px[x, y]
                if a > 0 and r > 205 and b > 195 and g < 85:
                    px[x, y] = (0, 0, 0, 0)

        # Anti-fringe magenta despill on 1px silhouette edge
        for y in range(1, ch - 1):
            for x in range(1, cw - 1):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                has_trans = (
                    px[x - 1, y][3] == 0 or px[x + 1, y][3] == 0 or
                    px[x, y - 1][3] == 0 or px[x, y + 1][3] == 0
                )
                if has_trans and r > g + 35 and b > g + 30:
                    # Clamp purple-pink fringe toward neutral dark outline
                    lum = int(g * 0.9)
                    px[x, y] = (min(r, lum + 18), g, min(b, lum + 18), a)

        bbox = crop.getbbox()
        if bbox:
            tight = crop.crop(bbox)
            tw, th = tight.size
            scale = min(116.0 / max(1, tw), 116.0 / max(1, th))
            nw = max(1, int(round(tw * scale)))
            nh = max(1, int(round(th * scale)))
            # Downsample high-res pixel art cleanly with LANCZOS then preserve crisp alpha
            resized = tight.resize((nw, nh), Image.Resampling.LANCZOS)
            out = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
            out.paste(resized, ((128 - nw) // 2, (128 - nh) // 2), resized)
        else:
            out = crop.resize((128, 128), Image.Resampling.LANCZOS)

        out.save(os.path.join(V3_DIR, name + ".png"), format="PNG", optimize=True)
    print("Sliced 4 high-res 128x128 jade relic PNGs.")


# ---------------------------------------------------------------------------
# 2. High-Detail 128x128 2.5D Pixel Art Machine Builder (Wood/Metal Shading,
#    Dithering, Bevels, Rivets, Glass Speculars, Distinct 11 Silhouettes!)
# ---------------------------------------------------------------------------
def hex_rgba(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def lerp_col(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
        int(c1[3] + (c2[3] - c1[3]) * t),
    )


def box_25d(im, x, y, w, h, d, top1, top2, side1, side2, hi, out="#110d0a", texture="metal", rivets=True):
    """Draw a richly shaded 2.5D industrial block with pixel gradient, bevels, texture & rivets."""
    px = im.load()
    W, H = im.size
    c_out = hex_rgba(out)
    c_t1, c_t2 = hex_rgba(top1), hex_rgba(top2)
    c_s1, c_s2 = hex_rgba(side1), hex_rgba(side2)
    c_hi = hex_rgba(hi)

    def put(ix, iy, col):
        if 0 <= ix < W and 0 <= iy < H:
            if col[3] == 255:
                px[ix, iy] = col
            else:
                bg = px[ix, iy]
                al = col[3] / 255.0
                px[ix, iy] = (
                    int(bg[0] * (1 - al) + col[0] * al),
                    int(bg[1] * (1 - al) + col[1] * al),
                    int(bg[2] * (1 - al) + col[2] * al),
                    max(bg[3], col[3]),
                )

    # Outline
    for iy in range(y - 1, y + h + d + 1):
        for ix in range(x - 1, x + w + 1):
            if ix == x - 1 or ix == x + w or iy == y - 1 or iy == y + h + d:
                put(ix, iy, c_out)

    # Top face with subtle directional gradient & wood/metal micro-texture
    for iy in range(y, y + h):
        ty = (iy - y) / max(1, h - 1)
        for ix in range(x, x + w):
            tx = (ix - x) / max(1, w - 1)
            base = lerp_col(c_t1, c_t2, ty * 0.72 + tx * 0.28)
            if texture == "wood":
                grain = ((iy % 4 == 0) or ((ix + iy * 3) % 17 == 0))
                if grain:
                    base = lerp_col(base, c_out, 0.16)
            elif texture == "metal":
                if (ix + iy) % 2 == 0 and ty > 0.65:
                    base = lerp_col(base, c_s1, 0.18)
                if iy == y + 2 and (ix - x) % 3 != 0:
                    base = lerp_col(base, c_hi, 0.22)
            put(ix, iy, base)

    # Crisp top-left specular bevel
    for ix in range(x, x + w):
        put(ix, y, c_hi)
    for iy in range(y, y + h):
        put(x, iy, lerp_col(c_hi, c_t1, 0.35))

    # Front seam & extruded side wall
    for ix in range(x, x + w):
        put(ix, y + h, c_out)
    for iy in range(y + h + 1, y + h + d):
        sy = (iy - (y + h)) / max(1, d - 1)
        for ix in range(x, x + w):
            sc = lerp_col(c_s1, c_s2, sy)
            if texture == "wood" and (ix % 8 == 0):
                sc = lerp_col(sc, c_out, 0.22)
            elif texture == "metal" and (ix - x) % 12 == 0:
                sc = lerp_col(sc, c_hi, 0.15)
            put(ix, iy, sc)

    # Industrial corner rivets
    if rivets and w >= 16 and h >= 10:
        r_hi = lerp_col(c_hi, (255, 255, 255, 255), 0.35)
        for rx in (x + 3, x + w - 5):
            for ry in (y + 3, y + h - 4):
                put(rx, ry, r_hi)
                put(rx + 1, ry + 1, c_out)
        if d >= 7:
            for rx in (x + 4, x + w - 6):
                put(rx, y + h + d // 2, r_hi)
                put(rx + 1, y + h + d // 2 + 1, c_out)


def draw_recessed_bed(im, x, y, w, h, inner="#181c24", rim="#475569", out="#090b0f"):
    dr = ImageDraw.Draw(im)
    dr.rectangle([x - 1, y - 1, x + w, y + h], fill=hex_rgba(out))
    dr.rectangle([x, y, x + w - 1, y + h - 1], fill=hex_rgba(inner))
    # Subtle dark bevel at top, bright catchlight at bottom rim
    dr.line([(x, y), (x + w - 1, y)], fill=hex_rgba("#05070a"))
    dr.line([(x, y + 1), (x + w - 1, y + 1)], fill=hex_rgba("#0c1017"))
    dr.line([(x, y + h - 1), (x + w - 1, y + h - 1)], fill=hex_rgba(rim))
    # Crosshair guide etched into bed
    cx, cy = x + w // 2, y + h // 2
    dr.line([(cx - 8, cy), (cx + 8, cy)], fill=hex_rgba(rim, 90))
    dr.line([(cx, cy - 6), (cx, cy + 6)], fill=hex_rgba(rim, 90))


def draw_gear_128(im, cx, cy, r, col1, col2, hi, out="#100c09"):
    dr = ImageDraw.Draw(im)
    c_out = hex_rgba(out)
    c1, c2, c_hi = hex_rgba(col1), hex_rgba(col2), hex_rgba(hi)
    # 8 gear teeth
    for i in range(8):
        a = i * math.pi / 4.0 + 0.2
        tx = int(round(cx + math.cos(a) * (r + 2)))
        ty = int(round(cy + math.sin(a) * (r + 2)))
        dr.rectangle([tx - 3, ty - 3, tx + 3, ty + 3], fill=c_out)
        dr.rectangle([tx - 2, ty - 2, tx + 2, ty + 2], fill=c1)
        dr.point((tx - 1, ty - 1), fill=c_hi)
    # Extruded wheel rim
    dr.ellipse([cx - r - 1, cy - r + 1, cx + r + 1, cy + r + 3], fill=c_out)
    dr.ellipse([cx - r, cy - r + 1, cx + r, cy + r + 2], fill=c2)
    dr.ellipse([cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1], fill=c_out)
    dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c1)
    dr.arc([cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1], 200, 340, fill=c_hi, width=2)
    # Center axle bolt
    ir = max(2, r // 3)
    dr.ellipse([cx - ir - 1, cy - ir - 1, cx + ir + 1, cy + ir + 1], fill=c_out)
    dr.ellipse([cx - ir, cy - ir, cx + ir, cy + ir], fill=c_hi)


def draw_cylinder_v(im, x, y, w, h, c_dark, c_mid, c_hi, out="#100d0a"):
    px = im.load()
    W, H = im.size
    cd, cm, ch, co = hex_rgba(c_dark), hex_rgba(c_mid), hex_rgba(c_hi), hex_rgba(out)
    for iy in range(y - 1, y + h + 1):
        for ix in range(x - 1, x + w + 1):
            if not (0 <= ix < W and 0 <= iy < H):
                continue
            if ix == x - 1 or ix == x + w or iy == y - 1 or iy == y + h:
                px[ix, iy] = co
                continue
            t = (ix - x) / max(1, w - 1)
            # Cylindrical specular highlight around 32% from left
            if t < 0.32:
                col = lerp_col(cd, ch, t / 0.32)
            elif t < 0.58:
                col = lerp_col(ch, cm, (t - 0.32) / 0.26)
            else:
                col = lerp_col(cm, cd, (t - 0.58) / 0.42)
            px[ix, iy] = col


def save_mech(name, im):
    im.save(os.path.join(V3_DIR, name + ".png"), format="PNG", optimize=True)


def build_all_machines():
    # ---- 1. mech_st1_grinder: Rosewood & Brass Grinding-Wheel Windowing Bench ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 14, 58, 98, 44, 16, "#784925", "#4c2b13", "#3a1f0c", "#211005", "#b57943", texture="wood")
    # Brass corner trim plates
    box_25d(im, 14, 58, 12, 10, 4, "#cfa049", "#946924", "#664514", "#3d270a", "#fce08b", rivets=False)
    box_25d(im, 100, 58, 12, 10, 4, "#cfa049", "#946924", "#664514", "#3d270a", "#fce08b", rivets=False)
    # Recessed dark slate stone vice bed
    draw_recessed_bed(im, 28, 66, 62, 28, "#1c2029", "#786246")
    # Heavy brass vice clamp jaws (left & right of center bed)
    box_25d(im, 22, 74, 10, 12, 5, "#d4a246", "#966920", "#634312", "#3b2608", "#fef08a", rivets=False)
    box_25d(im, 86, 74, 10, 12, 5, "#d4a246", "#966920", "#634312", "#3b2608", "#fef08a", rivets=False)
    # Right-rear heavy cast-iron & brass motor turret housing for grinding arm
    box_25d(im, 88, 32, 24, 24, 10, "#4e5666", "#313742", "#232830", "#14171c", "#8e9bb0")
    draw_gear_128(im, 100, 44, 8, "#d4a246", "#875c18", "#fef08a")
    # Overhead hooded grinding wheel guard poised over workbed
    box_25d(im, 54, 26, 38, 11, 5, "#9c632b", "#663c15", "#47270c", "#291405", "#de9f59")
    draw_gear_128(im, 60, 42, 10, "#94a3b8", "#475569", "#f8fafc")
    # Copper protective splash shroud on top half of wheel
    box_25d(im, 48, 28, 24, 10, 4, "#c97a32", "#874b16", "#592e0a", "#331804", "#fcd19c", rivets=False)
    save_mech("mech_st1_grinder", im)

    # ---- 2. mech_st1_xray: Quantum Titanium X-Ray Scanner Arch ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 12, 60, 104, 42, 16, "#243454", "#152138", "#0f182b", "#080d18", "#5b86c7")
    draw_recessed_bed(im, 28, 68, 72, 26, "#081426", "#22d3ee")
    # Twin titanium emitter arch pillars
    box_25d(im, 16, 26, 16, 36, 10, "#3d5785", "#243759", "#17253d", "#0c1526", "#8ec5fc")
    box_25d(im, 96, 26, 16, 36, 10, "#3d5785", "#243759", "#17253d", "#0c1526", "#8ec5fc")
    # Glowing cyan emitter coils along inner pillars
    dr = ImageDraw.Draw(im)
    for gy in range(34, 62, 6):
        dr.rectangle([30, gy, 34, gy + 3], fill=hex_rgba("#38bdf8"))
        dr.rectangle([94, gy, 98, gy + 3], fill=hex_rgba("#38bdf8"))
    # Overhead scanner bridge & glowing lens dome
    box_25d(im, 14, 14, 100, 15, 7, "#324973", "#1d2c4a", "#121d33", "#0a1120", "#93c5fd")
    draw_gear_128(im, 64, 21, 9, "#0ea5e9", "#0369a1", "#e0f2fe")
    save_mech("mech_st1_xray", im)

    # ---- 3. mech_st2_lv1: Lv.1 Riveted Oak Auto Bow-Saw Frame ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 12, 60, 104, 42, 16, "#855228", "#573214", "#40220b", "#241104", "#c78b50", texture="wood")
    draw_recessed_bed(im, 28, 68, 72, 26, "#1f1812", "#75593d")
    # Timber side gantry posts
    box_25d(im, 14, 24, 14, 40, 8, "#945c2f", "#613817", "#42240c", "#241205", "#d4985d", texture="wood")
    box_25d(im, 100, 24, 14, 40, 8, "#945c2f", "#613817", "#42240c", "#241205", "#d4985d", texture="wood")
    # Top oak crossbeam with iron brace plates
    box_25d(im, 12, 16, 104, 12, 6, "#824e25", "#542f12", "#3b1f09", "#211004", "#c28448", texture="wood")
    box_25d(im, 54, 15, 20, 14, 5, "#596070", "#383e4a", "#262b33", "#15181d", "#9aa4b8", rivets=True)
    # Right-side brass drive flywheel gear
    draw_gear_128(im, 108, 46, 11, "#d4a246", "#8c611b", "#fef08a")
    save_mech("mech_st2_lv1", im)

    # ---- 4. mech_st2_lv2: Lv.2 Twin-Hydraulic Circular Saw Cutter ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 10, 60, 108, 42, 16, "#545d6e", "#363d4a", "#262b36", "#15181f", "#93a0b8")
    draw_recessed_bed(im, 26, 68, 76, 26, "#141922", "#64748b")
    # Twin vertical brushed-bronze hydraulic cylinders on left & right!
    draw_cylinder_v(im, 16, 20, 16, 46, "#4f2e11", "#a3682e", "#f0b873")
    draw_cylinder_v(im, 96, 20, 16, 46, "#4f2e11", "#a3682e", "#f0b873")
    # Heavy top hydraulic pressure manifold beam
    box_25d(im, 12, 14, 104, 13, 6, "#667085", "#404857", "#2d3340", "#191c24", "#b2bfd6")
    # Center orange industrial circular saw guard hood
    box_25d(im, 44, 24, 40, 18, 6, "#e07a16", "#a14e0a", "#703305", "#421c02", "#fed7aa")
    draw_gear_128(im, 64, 44, 12, "#cbd5e1", "#64748b", "#ffffff")
    save_mech("mech_st2_lv2", im)

    # ---- 5. mech_st2_lv3: Lv.3 Cast-Iron Gantry Diamond Wire Saw ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 10, 60, 108, 42, 16, "#3e4554", "#272c38", "#1a1e26", "#0e1017", "#7c88a1")
    draw_recessed_bed(im, 24, 68, 80, 26, "#0f1724", "#38bdf8")
    # Heavy industrial cast-iron gantry towers
    box_25d(im, 12, 18, 18, 48, 8, "#485163", "#2e3542", "#1e232e", "#11141a", "#8e9bb5")
    box_25d(im, 98, 18, 18, 48, 8, "#485163", "#2e3542", "#1e232e", "#11141a", "#8e9bb5")
    # Gantry crown + copper coolant reservoir tank
    box_25d(im, 10, 10, 108, 14, 6, "#515b70", "#333a4a", "#222733", "#13161d", "#9eacc7")
    draw_cylinder_v(im, 48, 6, 32, 12, "#6b3812", "#c2742f", "#fcd19c")
    # Dual oversized golden-brass 8-tooth diamond wire pulley wheels
    draw_gear_128(im, 21, 44, 10, "#eab308", "#92400e", "#fef08a")
    draw_gear_128(im, 107, 44, 10, "#eab308", "#92400e", "#fef08a")
    save_mech("mech_st2_lv3", im)

    # ---- 6. mech_st2_lv4: Lv.4 Blue-Steel Multi-Wire Gang Cutter ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 8, 58, 112, 44, 16, "#3a5373", "#23344a", "#172436", "#0c131f", "#82a9d6")
    draw_recessed_bed(im, 22, 66, 84, 28, "#0b1422", "#fbbf24")
    # Reinforced double-truss blue-steel columns
    box_25d(im, 10, 16, 20, 48, 8, "#47678f", "#2b425e", "#1c2d42", "#101a29", "#9cc2ed")
    box_25d(im, 98, 16, 20, 48, 8, "#47678f", "#2b425e", "#1c2d42", "#101a29", "#9cc2ed")
    # Twin overhead synchronized gearboxes
    box_25d(im, 8, 8, 112, 15, 7, "#3f5d82", "#263b54", "#19283b", "#0e1724", "#a3c9f5")
    draw_gear_128(im, 42, 16, 9, "#f59e0b", "#92400e", "#fef08a")
    draw_gear_128(im, 86, 16, 9, "#f59e0b", "#92400e", "#fef08a")
    # Side hydraulic wire tensioner rails
    draw_cylinder_v(im, 24, 30, 8, 32, "#0e4d6b", "#38bdf8", "#e0f2fe")
    draw_cylinder_v(im, 96, 30, 8, 32, "#0e4d6b", "#38bdf8", "#e0f2fe")
    save_mech("mech_st2_lv4", im)

    # ---- 7. mech_st2_lv5: Lv.5 Sci-Fi Titanium Plasma Waterjet Chamber ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 8, 58, 112, 44, 16, "#25344f", "#152036", "#0e1526", "#070b14", "#6b93d1")
    draw_recessed_bed(im, 22, 66, 84, 28, "#070a18", "#c084fc")
    # Left Cyan & Right Violet Capacitor Energy Towers
    box_25d(im, 10, 18, 18, 46, 8, "#2e4163", "#1b2840", "#111a2b", "#090e1a", "#7dd3fc")
    box_25d(im, 100, 18, 18, 46, 8, "#39295e", "#22183b", "#160f29", "#0b0717", "#d8b4fe")
    draw_cylinder_v(im, 14, 24, 10, 32, "#0369a1", "#22d3ee", "#ecfeff")
    draw_cylinder_v(im, 104, 24, 10, 32, "#6b21a8", "#c084fc", "#faf5ff")
    # Curved sci-fi exo-canopy bridge with golden bearings
    box_25d(im, 16, 10, 96, 13, 6, "#38265c", "#21153b", "#150d26", "#0a0614", "#e879f9")
    draw_gear_128(im, 32, 22, 6, "#eab308", "#854d0e", "#fef08a")
    draw_gear_128(im, 96, 22, 6, "#eab308", "#854d0e", "#fef08a")
    # Translucent cyan blast glass shield gleam
    glass = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    gdr = ImageDraw.Draw(glass)
    gdr.rectangle([28, 24, 99, 64], fill=(56, 189, 248, 28), outline=(125, 211, 252, 95))
    gdr.line([(34, 28), (48, 56)], fill=(255, 255, 255, 55), width=3)
    im = Image.alpha_composite(im, glass)
    save_mech("mech_st2_lv5", im)

    # ---- 8. mech_st3_lv1: Lv.1 Wet Grinding Wheel Jade Polishing Bench ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 14, 58, 100, 44, 16, "#7a4e26", "#4f2e12", "#3b210b", "#211104", "#bd8348", texture="wood")
    # Recessed water trough basin
    draw_recessed_bed(im, 24, 66, 78, 26, "#102d36", "#38bdf8")
    # Vertical stone wet-grinding wheel mounted left-center
    draw_gear_128(im, 46, 56, 16, "#94a3b8", "#475569", "#f8fafc")
    # Hanging antique hammered-copper drip kettle on right bracket
    box_25d(im, 88, 24, 16, 40, 5, "#6b4320", "#422710", "#2e1a09", "#1a0e04", "#a8703d", texture="wood", rivets=False)
    draw_cylinder_v(im, 80, 26, 20, 20, "#6e3812", "#c77430", "#fde0ba")
    box_25d(im, 83, 22, 14, 5, 3, "#d49a48", "#8f5f1d", "#5e3c0e", "#362106", "#fef08a", rivets=False)
    save_mech("mech_st3_lv1", im)

    # ---- 9. mech_st3_lv2: Lv.2 Precision Horizontal Jade Bangle Lathe ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 10, 60, 108, 42, 16, "#455c63", "#2b3b40", "#1d292e", "#10171a", "#83a6b0")
    # Steel precision lathe ways
    draw_recessed_bed(im, 34, 68, 72, 24, "#161f24", "#94a3b8")
    # Left heavy headstock motor housing + chrome 3-jaw chuck spindle
    box_25d(im, 12, 34, 28, 44, 10, "#355366", "#203542", "#14222b", "#0b1318", "#75abc9")
    draw_gear_128(im, 42, 62, 10, "#cbd5e1", "#64748b", "#ffffff")
    # Right brass cross-slide carving carriage & handwheel
    box_25d(im, 84, 48, 24, 26, 8, "#c28632", "#855618", "#57370d", "#331f06", "#fde09b")
    draw_gear_128(im, 108, 62, 7, "#eab308", "#92400e", "#fef08a")
    save_mech("mech_st3_lv2", im)

    # ---- 10. mech_st3_lv3: Lv.3 Five-Axis CNC Jade Carving Gantry ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 10, 58, 108, 44, 16, "#314866", "#1d2d42", "#131f2e", "#0a111a", "#789fd1")
    draw_recessed_bed(im, 24, 66, 80, 28, "#0f1726", "#34d399")
    # Precision rotary indexing turntable in bed center
    draw_gear_128(im, 64, 80, 14, "#475569", "#1e293b", "#cbd5e1")
    # Twin CNC side pillars & overhead servo bridge
    box_25d(im, 12, 16, 16, 46, 8, "#3e5c82", "#263a54", "#182638", "#0e1724", "#91baed")
    box_25d(im, 100, 16, 16, 46, 8, "#3e5c82", "#263a54", "#182638", "#0e1724", "#91baed")
    box_25d(im, 10, 10, 108, 14, 6, "#466894", "#2b4261", "#1c2d42", "#101a29", "#a6ceff")
    # High-speed silver vertical CNC carving spindle carriage
    box_25d(im, 54, 18, 20, 22, 6, "#94a3b8", "#64748b", "#475569", "#1e293b", "#f8fafc")
    draw_cylinder_v(im, 60, 40, 8, 16, "#475569", "#cbd5e1", "#ffffff")
    save_mech("mech_st3_lv3", im)

    # ---- 11. mech_st3_lv4: Lv.4 Cosmic Vacuum Astrolabe Refining Chamber ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    box_25d(im, 10, 58, 108, 44, 16, "#2c1e4d", "#1a1130", "#110a21", "#080412", "#8b5cf6")
    draw_recessed_bed(im, 24, 66, 80, 28, "#0b071a", "#fbbf24")
    # Golden Astrolabe Levitation Base Ring
    dr = ImageDraw.Draw(im)
    dr.ellipse([38, 68, 90, 92], outline=hex_rgba("#fbbf24"), width=3)
    dr.ellipse([44, 71, 84, 89], outline=hex_rgba("#c084fc"), width=2)
    # 3 Golden-Violet Crystal Laser Emitter Pylons
    for px0, py0 in ((18, 30), (96, 30), (57, 14)):
        box_25d(im, px0, py0, 14, 24, 6, "#d4a246", "#8c611b", "#5c3d0d", "#332005", "#fef08a", rivets=False)
        dr.ellipse([px0 + 3, py0 + 4, px0 + 10, py0 + 11], fill=hex_rgba("#e879f9"), outline=hex_rgba("#ffffff"))
    # Translucent Crystal Vacuum Dome
    dome = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    ddr = ImageDraw.Draw(dome)
    ddr.pieslice([24, 22, 104, 102], 180, 360, fill=(139, 92, 246, 26), outline=(192, 132, 252, 120), width=2)
    ddr.arc([32, 30, 96, 94], 200, 255, fill=(255, 255, 255, 110), width=3)
    im = Image.alpha_composite(im, dome)
    save_mech("mech_st3_lv4", im)

    # ---- 12. mech_gantry_claw: Overhead 2.5D Brass/Steel Mechanical Grabber Claw ----
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    draw_cylinder_v(im, 54, 6, 20, 32, "#334155", "#94a3b8", "#f8fafc")
    box_25d(im, 42, 36, 44, 18, 8, "#d4a246", "#966920", "#634312", "#3b2608", "#fef08a")
    draw_gear_128(im, 64, 46, 9, "#64748b", "#334155", "#f1f5f9")
    # 3 Curved Articulated Grabber Prongs
    dr = ImageDraw.Draw(im)
    # Left prong
    dr.polygon([(46, 54), (30, 78), (44, 106), (52, 102), (42, 78), (54, 58)], fill=hex_rgba("#94a3b8"), outline=hex_rgba("#0f172a"))
    # Right prong
    dr.polygon([(82, 54), (98, 78), (84, 106), (76, 102), (86, 78), (74, 58)], fill=hex_rgba("#94a3b8"), outline=hex_rgba("#0f172a"))
    # Center back prong
    dr.polygon([(60, 56), (68, 56), (66, 94), (62, 94)], fill=hex_rgba("#64748b"), outline=hex_rgba("#0f172a"))
    # Golden rubberized grip tips
    dr.rectangle([42, 98, 52, 106], fill=hex_rgba("#fbbf24"), outline=hex_rgba("#140d06"))
    dr.rectangle([76, 98, 86, 106], fill=hex_rgba("#fbbf24"), outline=hex_rgba("#140d06"))
    save_mech("mech_gantry_claw", im)

    print("Generated 12 high-detail 128x128 2.5D machine & claw PNGs in", V3_DIR)


if __name__ == "__main__":
    slice_relics_128()
    build_all_machines()
