"""Quita el fondo de las fotos de productos (rembg, modelo isnet-general-use).
Uso: python -I quitar-fondo.py <carpeta-originales> <salida> isnet-general-use <mapa.json> [slugs...]
mapa.json: [{"slug": "...", "photo": "archivo original"}] (ver prisma/data/catalogo.ts).
Luego: node scripts/fotos/recortar.mjs <salida> public/products"""
import json, sys, os
from rembg import remove, new_session
from PIL import Image
src, out, model = sys.argv[1], sys.argv[2], sys.argv[3]
only = sys.argv[5:]
os.makedirs(out, exist_ok=True)
s = new_session(model)
for it in json.load(open(sys.argv[4])):
    if only and it['slug'] not in only: continue
    im = Image.open(os.path.join(src, it['photo'])).convert('RGB')
    im.thumbnail((1200,1200))
    r = remove(im, session=s, post_process_mask=True)
    r.save(os.path.join(out, it['slug'] + '.png'))
    print(it['slug'], flush=True)
