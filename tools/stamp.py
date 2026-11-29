"""Stamp a content version onto every module and stylesheet URL in index.html.

Browsers can keep an old copy of one file next to new copies of the others after an update (an old pieces.js with a
new main.js stops the loader at "Cutting the paper"). The page's import map points every ./src and ./lib module at
`file.js?v=<hash>`, and the stylesheet and entry script carry the same `?v=`, so any change to the code changes every
URL and the browser fetches a consistent set. Run it before each deploy:  python3 tools/stamp.py
"""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = sorted([f'src/{f}' for f in os.listdir(os.path.join(ROOT, 'src')) if f.endswith('.js')] +
               [f'lib/{f}' for f in os.listdir(os.path.join(ROOT, 'lib')) if f.endswith('.js')])
h = hashlib.sha1()
for f in files + ['style.css']:
    with open(os.path.join(ROOT, f), 'rb') as fh: h.update(f.encode() + b'\0' + fh.read())
v = h.hexdigest()[:10]

imports = {
    'three': 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js',
    'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/',
}
for f in files: imports[f'./{f}'] = f'./{f}?v={v}'

p = os.path.join(ROOT, 'index.html')
s = open(p, encoding='utf-8').read()
s, n1 = re.subn(r'<script type="importmap">.*?</script>', lambda m: '<script type="importmap">' + json.dumps({'imports': imports}, ensure_ascii=False) + '</script>', s, flags=re.S)
s, n2 = re.subn(r'href="\./style\.css(\?v=[0-9a-f]+)?"', f'href="./style.css?v={v}"', s)
s, n3 = re.subn(r'src="\./src/main\.js(\?v=[0-9a-f]+)?"', f'src="./src/main.js?v={v}"', s)
if not (n1 and n2 and n3): sys.exit(f'stamp: could not find the import map ({n1}), stylesheet ({n2}) or entry script ({n3})')
open(p, 'w', encoding='utf-8').write(s)
print(f'stamped v={v} on {len(files)} modules')
