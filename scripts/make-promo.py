"""Gera store/promo-440x280.png, a imagem pequena da Chrome Web Store."""
from PIL import Image, ImageDraw, ImageFont

img = Image.new('RGB', (440, 280), (24, 24, 27))
icon = Image.open('icons/icon-512.png').resize((120, 120), Image.LANCZOS)
img.paste(icon, (36, 80), icon)
d = ImageDraw.Draw(img)
bold = ImageFont.truetype('/System/Library/Fonts/SFNS.ttf', 30)
bold.set_variation_by_name('Bold')
small = ImageFont.truetype('/System/Library/Fonts/SFNS.ttf', 17)
d.text((178, 96), 'History', font=bold, fill=(236, 236, 238))
d.text((178, 130), 'Blocker', font=bold, fill=(236, 236, 238))
d.text((178, 174), 'Sites que não ficam\nno seu histórico', font=small, fill=(157, 157, 163), spacing=4)
img.save('store/promo-440x280.png')
