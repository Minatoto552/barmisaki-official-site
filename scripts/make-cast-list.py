# Cast list photos: a 3:4 crop of each cast's first photo, placed so faces come out the same size.
# PC and phone get separate crops (the phone one is tighter, since its cards are small). Crop and resize only;
# the originals in public/cast are not touched. Never enlarged beyond the source pixels.
#   py -3 scripts/make-cast-list.py
import json, os, re
from PIL import Image

faces = json.load(open('scripts/cast-list-faces.json', encoding='utf-8'))
photos = open('app/cast/cast-photos.ts', encoding='utf-8').read()
full = {}
for card, src in re.findall(r'\{ card: "([^"]+)", full: "([^"]+)" \}', photos):
    slug = re.sub(r'(-card)?\.(webp|jpg|png)$', '', os.path.basename(card))
    full.setdefault(slug, src)

# (suffix, output width, face width as share of the crop, eye height in the crop)
variants = [('pc', 600, .34, .36), ('sp', 480, .42, .38)]
os.makedirs('public/cast-list', exist_ok=True)
for slug, value in faces.items():
    if slug.startswith('_'):
        continue
    ex, ey, fw = value
    im = Image.open('public' + full[slug]).convert('RGB')
    W, H = im.size
    for suffix, out_w, share, eye in variants:
        cw = fw * W / share
        cw = max(cw, min(out_w, W, H * 3 / 4))      # don't crop smaller than the output (no enlarging)
        cw = min(cw, W, H * 3 / 4)
        ch = cw * 4 / 3
        x0 = min(max(ex * W - cw / 2, 0), W - cw)
        y0 = min(max(ey * H - eye * ch, 0), H - ch)
        crop = im.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch)))
        w = min(out_w, crop.width)
        crop.resize((w, round(w * 4 / 3)), Image.LANCZOS).save(f'public/cast-list/{slug}-{suffix}.webp', 'WEBP', quality=86, method=6)
    print(slug, W, H, round(cw))
