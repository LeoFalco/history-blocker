"""Gera icons/icon-{16,32,48,128}.png: relógio de histórico cortado por uma barra."""
from PIL import Image, ImageDraw

S = 1024
RED, WHITE = (217, 56, 56, 255), (255, 255, 255, 255)
img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.rounded_rectangle([40, 40, S - 40, S - 40], radius=220, fill=RED)

c, r, w = S // 2, 290, 70
d.ellipse([c - r, c - r, c + r, c + r], outline=WHITE, width=w)  # mostrador
d.line([c, c, c, c - 200], fill=WHITE, width=w)                    # ponteiro das horas
d.line([c, c, c + 190, c], fill=WHITE, width=w)               # ponteiro dos minutos
d.ellipse([c - w // 2, c - w // 2, c + w // 2, c + w // 2], fill=WHITE)

# barra diagonal com contorno vermelho para separar do relógio
a, b = (c - 360, c - 360), (c + 360, c + 360)
d.line([a, b], fill=RED, width=w + 50)
d.line([a, b], fill=WHITE, width=w)
for x, y in (a, b):
    d.ellipse([x - w // 2, y - w // 2, x + w // 2, y + w // 2], fill=WHITE)

for size in (16, 32, 48, 128):
    img.resize((size, size), Image.LANCZOS).save(f'icons/icon-{size}.png')
img.resize((512, 512), Image.LANCZOS).save('icons/icon-512.png')
