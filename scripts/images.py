"""Genera las versiones web de las imágenes (requiere Pillow). Uso: python scripts/images.py
1) Convierte a WebP los originales pesados que usa el sitio. 2) Crea variantes responsive en imagenes/r/."""
import os, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'imagenes'

# origen -> (destino, ancho máximo)
CONVERT = {
    '50 personas.png': ('urbanizaciones/campamento-50-personas.webp', 1536),
    '100 personas.png': ('urbanizaciones/campamento-100-personas.webp', 1536),
    '300 personas.png': ('urbanizaciones/campamento-300-personas.webp', 1536),
    'imagen 2.png': ('urbanizaciones/calle-habitacional.webp', 1536),
    'imagen 3.png': ('urbanizaciones/comedor-campamento.webp', 1536),
    'imagen 1.png': ('urbanizaciones/implantacion-nocturna.webp', 1536),
    'reserva-turismo-cordoba-alt.png': ('aplicaciones/turismo-sendero.webp', 1600),
}
# imágenes que se sirven con srcset
RESPONSIVE = [
    'modelos/standard-frente.webp', 'modelos/deluxe-frente.webp',
    'modelos/standard-galeria-frente.webp', 'modelos/deluxe-galeria-frente.webp',
    'modelos/sm-nave-industrial.jpg', 'modelos/sm-conjunto-industrial.jpg',
    'modelos/deluxe-real-frente.jpg', 'modelos/deluxe-real-taller.jpg',
    'modelos/estandar-real-1.jpg', 'modelos/estandar-real-3.jpg',
    'opt/vertical-civil.webp', 'opt/vertical-empresas.webp', 'opt/corporativo-equipo.webp',
    'opt/instalacion-grua-frente.webp', 'opt/instalacion-grua-lateral.webp', 'opt/instalacion-grua-traslado.webp',
    'opt/caso-turismo-cordoba.webp', 'opt/caso-vaca-muerta.webp', 'opt/caso-mineria-san-juan.webp',
    'aplicaciones/gastronomia-cafeteria-modular.webp', 'aplicaciones/deportes-cafeteria-padel.webp',
    'aplicaciones/gastronomia-salon.jpg',
    'urbanizaciones/campamento-50-personas.webp', 'urbanizaciones/campamento-100-personas.webp',
    'urbanizaciones/campamento-300-personas.webp', 'urbanizaciones/calle-habitacional.webp',
    'urbanizaciones/comedor-campamento.webp', 'urbanizaciones/implantacion-nocturna.webp',
    'aplicaciones/turismo-sendero.webp',
]
WIDTHS = (480, 800)

def save(im, path, width, q):
    path.parent.mkdir(parents=True, exist_ok=True)
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=q, method=6)

for src, (dst, w) in CONVERT.items():
    save(Image.open(ROOT / src).convert('RGB'), ROOT / dst, w, 80)
for rel in RESPONSIVE:
    im = Image.open(ROOT / rel).convert('RGB')
    for w in WIDTHS:
        if w < im.width:
            save(im, ROOT / 'r' / f"{rel.rsplit('.', 1)[0].replace('/', '-')}-{w}.webp", w, 74)

files = list((ROOT / 'r').glob('*.webp')) + list((ROOT / 'urbanizaciones').glob('*.webp'))
print(len(files), 'archivos,', sum(f.stat().st_size for f in files) // 1024, 'KB')
