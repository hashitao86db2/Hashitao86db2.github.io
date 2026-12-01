# 用法：把這個檔案放在網站根目錄（和 File.html 同一層），執行：
#   pip install pillow pillow-heif
#   python make_thumbs.py
# 會把 File.html 用到的每張照片，做成一張小縮圖放到 thumb/ 資料夾（原圖不會動）。
# 例：img/Ig/Z/abc.jpg  →  thumb/Ig/Z/abc.jpg.webp
# 之後新增照片，再執行一次即可（已經做過的會自動跳過）。

import os, re
from PIL import Image, ImageOps
try:
    import pillow_heif; pillow_heif.register_heif_opener()   # 讀得懂 iPhone 的 HEIC
except ImportError:
    print('提醒：沒裝 pillow-heif，HEIC 格式的照片會被跳過')

HTML = 'File.html'
WIDTH = 600       # 縮圖寬度（格子大約 200~300px 寬，600 在手機高解析螢幕也清楚）
QUALITY = 75

def thumb_path(src):
    # 'img/xxx/yyy.jpg' -> 'thumb/xxx/yyy.jpg.webp'
    p = src[len('img/'):] if src.startswith('img/') else src
    return 'thumb/' + p + '.webp'

text = open(HTML, encoding='utf-8').read()
srcs = sorted(set(re.findall(r"'(img/[^']+\.(?:jpe?g|png|webp))'", text, re.I)))

made = skipped = missing = 0
heic = []
before = after = 0
for src in srcs:
    if not os.path.exists(src):
        print('找不到：', src); missing += 1; continue
    out = thumb_path(src)
    if os.path.exists(out):
        skipped += 1; continue
    os.makedirs(os.path.dirname(out), exist_ok=True)
    try:
        im = Image.open(src)
        if im.format == 'HEIF':
            heic.append(src)
        im = ImageOps.exif_transpose(im).convert('RGB')   # 修正手機照片的旋轉方向
    except Exception as e:
        print('讀不了：', src, e); missing += 1; continue
    if im.width > WIDTH:
        im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
    im.save(out, 'WEBP', quality=QUALITY, method=6)
    before += os.path.getsize(src); after += os.path.getsize(out); made += 1

print(f'新做 {made} 張、跳過 {skipped} 張、找不到 {missing} 張')
if made:
    print(f'原圖共 {before/1048576:.0f} MB → 縮圖共 {after/1048576:.1f} MB')
if heic:
    print(f'\n注意：有 {len(heic)} 張副檔名是 .jpg 但其實是 iPhone 的 HEIC 格式，')
    print('Chrome / Android 打不開原圖（點開放大會破圖）。清單：')
    for h in heic: print('  ', h)
