import base64
import io
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = os.path.join(ROOT, 'mockups')

GROUPS = [
    ('sprites', 440, 86, ['hero', 'heroHappy', 'heroSad', 'heroEat', 'heroProfile', 'heroWise', 'heroTeacher', 'heroSneaky',
                          'heroEnvy', 'heroShare', 'heroLastBite']),
    ('sprites', 200, 86, ['heroAvatar']),
    ('sprites', 280, 84, ['eel', 'crab', 'ray', 'barr', 'shark']),
    ('sprites', 420, 86, ['boss1', 'boss2', 'boss3', 'boss4', 'boss5']),
    ('food', 160, 84, ['worm', 'clown', 'wrasse', 'butterfly', 'angel', 'cardinal', 'damsel', 'mandarin', 'lionfish',
                       'goby', 'shrimp', 'jelly', 'octo', 'octoInk', 'ink', 'chicken', 'tuna', 'squid', 'gull', 'hermit']),
    ('foes', 170, 84, ['moray', 'diver', 'hook']),
    ('decor', 170, 84, ['coral', 'anemone', 'chest', 'pearl', 'house', 'hammock', 'lantern', 'garland']),
]

BEGIN = '// ===================== Персонажи: простые наброски SVG ====================='
END = '/*ART-END*/'


def uri(path, side, q):
    im = Image.open(path).convert('RGBA')
    im.thumbnail((side, side), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


def build():
    rows, total = [], 0
    for folder, side, q, keys in GROUPS:
        for k in keys:
            u = uri(os.path.join(M, folder, k + '.png'), side, q)
            total += len(u)
            rows.append("  %s: '%s'," % (k, u))
    bg = Image.open(os.path.join(M, 'decor', 'bg-reef.png')).convert('RGB')
    bg.thumbnail((1400, 1400), Image.LANCZOS)
    buf = io.BytesIO()
    bg.save(buf, 'WEBP', quality=76, method=6)
    bg_uri = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
    total += len(bg_uri)

    block = ('/*ART-BEGIN*/\nconst ART = {\n' + '\n'.join(rows) + '\n};\n' +
             "const BG_REEF = '%s';\n" % bg_uri + END)

    path = os.path.join(ROOT, 'index.html')
    html = open(path, encoding='utf-8').read()
    start = html.index('/*ART-BEGIN*/') if '/*ART-BEGIN*/' in html else html.index(BEGIN)
    end = html.index(END, html.index('const ART = {')) + len(END)
    html = html[:start] + block + html[end:]
    open(path, 'w', encoding='utf-8', newline='').write(html)
    print('картинок:', len(rows) + 1, '| блок:', round(total / 1024 / 1024, 2), 'МБ')


if __name__ == '__main__':
    build()
