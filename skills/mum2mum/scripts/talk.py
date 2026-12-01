"""Start a Mum2Mum talking head: python talk.py <folder> <cut clip> [words.json]"""
import json, shutil, subprocess, sys
from pathlib import Path

if len(sys.argv) < 3: sys.exit(__doc__)
out, clip, words = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]) if len(sys.argv) > 3 else None
skill = Path(__file__).parent.parent
if not clip.is_file(): sys.exit(f'no clip: {clip}')
W = json.loads(words.read_text(encoding='utf8')) if words else []
W = [w if isinstance(w, list) else [w.get('s', w.get('start')), w.get('e', w.get('end')), w.get('w') or w.get('word') or w.get('text')] for w in W]
if any(len(w) != 3 or w[0] is None or w[1] is None or not w[2] for w in W): sys.exit('words.json must be [[start, end, "word"], ...]')
vid = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(clip)]))
if vid > 100: sys.exit(f'{vid:.0f} s is too long: cut it first (raw-footage-cut), or split it')  # shortcut: every frame is kept in memory, switch to WebCodecs for longer clips
dur = round(vid + 3, 2)
subprocess.run([sys.executable, str(skill / 'scripts' / 'new.py'), str(out), str(dur)], check=True)
(out / 'frames').mkdir()
# fill 9:16 (a phone's rotation flag is applied by ffmpeg)
subprocess.run(['ffmpeg', '-v', 'error', '-i', str(clip), '-vf', 'fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920', '-q:v', '4', str(out / 'frames' / '%05d.jpg')], check=True)
n = len(list((out / 'frames').glob('*.jpg')))
assert abs(n / 30 - vid) < .2, (n, vid)
has_audio = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', str(clip)]).strip()
if has_audio: subprocess.run(['ffmpeg', '-v', 'error', '-i', str(clip), '-vn', '-ac', '1', '-ar', '44100', '-af', 'highpass=f=80,loudnorm=I=-16:TP=-2', '-ar', '44100', str(out / 'audio' / 'voice.wav')], check=True)
(out / 'footage.json').write_text(json.dumps({'frames': n}))
(out / 'words.json').write_text(json.dumps(W, ensure_ascii=False), encoding='utf8')
shutil.copy(skill / 'assets' / 'talk' / 'talk.js', out)
film = (skill / 'assets' / 'talk' / 'film.js').read_text(encoding='utf8').replace('__DUR__', f'{dur:g}').replace('__VID__', f'{vid:.3f}')
(out / 'film.js').write_text(film, encoding='utf8', newline='\n')
page = out / 'index.html'
page.write_text(page.read_text(encoding='utf8').replace('<script src="film.js">', '<script src="talk.js"></script>\n<script src="film.js">'), encoding='utf8', newline='\n')
print(f'{n} frames, {vid:.2f} s, {len(W)} words, voice: {bool(has_audio)}. Next: look at a frame, set FOOT.face in film.js, python make_audio.py')
