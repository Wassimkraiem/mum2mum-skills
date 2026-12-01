"""Start a Mum2Mum film: python new.py <folder> <seconds> [WIDTHxHEIGHT]"""
import re, shutil, sys
from pathlib import Path

if len(sys.argv) < 3: sys.exit(__doc__)
out, dur = Path(sys.argv[1]), float(sys.argv[2])
size = re.fullmatch(r'(\d+)x(\d+)', sys.argv[3] if len(sys.argv) > 3 else '1080x1920')
if not size or dur <= 0: sys.exit(__doc__)
w, h = map(int, size.groups())
if out.exists(): sys.exit(f'{out} already exists: pick another name')
shutil.copytree(Path(__file__).parent.parent / 'assets' / 'template', out)
(out / 'audio').mkdir(exist_ok=True)
values = {'__NAME__': out.name, '__DUR__': f'{dur:g}', '__W__': str(w), '__H__': str(h), '__RATIO__': f'{h / w * 100:.2f}', '__INV__': f'{w / h * 100:.2f}',
          '__SHOT__': 'jpeg' if h == 1920 else 'png', '__EXT__': 'jpg' if h == 1920 else 'png',
          '__SFX__': (Path(__file__).resolve().parent.parent / 'assets' / 'sfx').as_posix() + '/'}
for f in out.iterdir():
    if f.suffix in ('.js', '.html', '.json', '.py') and f.name != 'kit.js':
        s = f.read_text(encoding='utf8')
        for k, v in values.items(): s = s.replace(k, v)
        f.write_text(s, encoding='utf8', newline='\n')
print(f'{out}: {w}x{h}, {dur:g} s. Next: python make_audio.py, then write film.js')
