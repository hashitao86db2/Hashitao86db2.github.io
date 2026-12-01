# 把 img/ 裡太大的照片縮小（檔名、格式都不變，網頁不用改）
# 規則：長邊超過 2000 像素、或檔案超過 1.5 MB 的照片 → 長邊縮到 2000 像素
#       副檔名是 .jpg 但其實是 iPhone HEIC 的照片 → 轉成真正的 JPG（Chrome 才打得開）
# 壓完沒有變小的就不動。已經處理過的照片再跑一次也不會再變差。
# 用法：在網站根目錄執行  python compress_images.py

import os, io
from PIL import Image, ImageOps
try:
    import pillow_heif; pillow_heif.register_heif_opener()
except ImportError:
    pass

ROOT = 'img'
SKIP_DIRS = {os.path.join('img', 'fast')}   # 首頁用的小圖已經壓過了
MAX_SIDE = 2000
MAX_BYTES = 1.5 * 1024 * 1024
JPG_QUALITY = 85

before = after = changed = 0
for dirpath, dirs, files in os.walk(ROOT):
    if any(dirpath == d or dirpath.startswith(d + os.sep) for d in SKIP_DIRS):
        continue
    for name in files:
        ext = os.path.splitext(name)[1].lower()
        if ext not in ('.jpg', '.jpeg', '.png'):
            continue
        path = os.path.join(dirpath, name)
        size = os.path.getsize(path)
        try:
            im = Image.open(path)
            fmt = im.format
            is_heic = fmt == 'HEIF'
            if not is_heic and max(im.size) <= MAX_SIDE and size <= MAX_BYTES:
                continue
            im = ImageOps.exif_transpose(im)
            if max(im.size) > MAX_SIDE:
                im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
            buf = io.BytesIO()
            if ext == '.png':
                im.save(buf, 'PNG', optimize=True)
            else:
                im.convert('RGB').save(buf, 'JPEG', quality=JPG_QUALITY, optimize=True, progressive=True)
        except Exception as e:
            print('跳過（讀不了）：', path, e)
            continue
        new = buf.getvalue()
        if not is_heic and len(new) >= size * 0.9:
            continue
        with open(path, 'wb') as f:
            f.write(new)
        before += size; after += len(new); changed += 1
        print(f'{size/1048576:6.1f} MB → {len(new)/1048576:5.1f} MB  {path}' + ('  (HEIC→JPG)' if is_heic else ''))

print(f'\n壓縮了 {changed} 張：{before/1048576:.0f} MB → {after/1048576:.0f} MB')
