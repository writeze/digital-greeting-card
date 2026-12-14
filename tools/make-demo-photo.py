# 生成演示用的「合照」：像素风雪夜，两个极简纸偶人物和 Clawd 站在一起。
# 只是占位图，换成你自己的照片时，把 assets/demo/photo.jpg 换掉即可（3:4 竖图，1200×1600 左右）。
# 用法：python3 tools/make-demo-photo.py
import math, random, os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..')
man = Image.open(os.path.join(ROOT, 'assets/characters/boy.webp')).convert('RGBA')
girl = Image.open(os.path.join(ROOT, 'assets/characters/girl/stand.webp')).convert('RGBA')

random.seed(7)
W, H, U = 1200, 1600, 20
P = Image.new('RGB', (W, H)); d = ImageDraw.Draw(P)
top, bot = (29, 38, 92), (82, 96, 160)
for y in range(0, H, U):
    t = min(1, y / 1100); d.rectangle([0, y, W, y + U], fill=tuple(round(top[i] + (bot[i] - top[i]) * t) for i in range(3)))

def cell(x, y, col, s=U): d.rectangle([x, y, x + s - 1, y + s - 1], fill=col)

# 月亮：一个像素圆，右上角暗一点
mx, my = 930, 180
for j in range(-4, 5):
    for i in range(-4, 5):
        if i * i + j * j <= 17: cell(mx + i * U, my + j * U, (240, 214, 150) if (i - 2) ** 2 + (j + 1) ** 2 <= 12 else (255, 240, 196))

# 远处的楼，窗户随机亮着
x = 0
while x < W:
    bw = random.choice([4, 5, 6, 7]) * U; bh = random.choice([10, 13, 16, 19, 22]) * U; y0 = 1180 - bh
    d.rectangle([x, y0, x + bw - U // 2, 1180], fill=(44, 54, 110))
    for wy in range(y0 + U, 1160, U * 2):
        for wx in range(x + U // 2, x + bw - U, U * 2):
            if random.random() < 0.42: d.rectangle([wx, wy, wx + U - 2, wy + U - 4], fill=random.choice([(255, 214, 120), (255, 236, 170), (255, 190, 110)]))
    x += bw

# 雪地
for x in range(0, W, U):
    yy = 1180 + round(math.sin(x / 170) * 1.4 + math.sin(x / 63) * 0.7) * U
    d.rectangle([x, yy, x + U, H], fill=(232, 240, 250)); d.rectangle([x, yy, x + U, yy + U - 1], fill=(255, 255, 255))

# 雪花
for i in range(160):
    x = random.randrange(0, W, U); y = random.randrange(0, 1500, U); s = U if random.random() < 0.75 else U * 2
    d.rectangle([x, y, x + s // 2, y + s // 2], fill=(255, 255, 255))

# 两个人并排，脚底在同一条线上；女生比男生矮一点（帽子算在内约 0.93）
MH = 1000; s = MH / man.size[1]; M = man.resize((round(man.size[0] * s), MH), Image.LANCZOS)
GH = round(MH * 0.93); s = GH / girl.size[1]; G = girl.resize((round(girl.size[0] * s), GH), Image.LANCZOS)
foot = 1420
P.paste(G, (300, foot - GH), G); P.paste(M, (300 + G.size[0] - 40, foot - MH), M)

# Clawd：18 列 × 5 行，每格高是宽的两倍，两只手举起来。站在最前面，大约到人的膝盖
u, v, ox = 17, 34, 40; oy = 1470 - 5 * v; C = (217, 119, 87); INK = (43, 38, 34)
def px(c, r, cw=1, rh=1, col=C): d.rectangle([ox + c * u, oy + r * v, ox + (c + cw) * u - 1, oy + (r + rh) * v - 1], fill=col)
px(3, 0, 12, 4); px(1, 0); px(2, 1); px(15, 1); px(16, 0)
for c in (4, 6, 11, 13): px(c, 4)
for c in (5, 12): px(c, 1, 1, 1, INK)

# 两人头顶中间一颗像素爱心
hx, hy, hu = 560, 250, 18
for j, row in enumerate(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']):
    for i, k in enumerate(row):
        if k == '#': cell(hx + i * hu, hy + j * hu, (255, 143, 159) if j < 2 and i < 3 else (232, 69, 92), hu)

out = os.path.join(ROOT, 'assets/demo/photo.jpg'); P.save(out, quality=90); print('wrote', out)
