"""Render Setu's narration with OmniVoice (k2-fsa, Apache-2.0, https://huggingface.co/k2-fsa/OmniVoice).

One storyteller: a woman telling the story in Hindi. Her voice is designed once from speaker attributes (no recording
of any real person), saved as audio/narration/narrator.wav, and then cloned for every line, the model's most stable
mode, so every scene is told by the same voice. Lines come straight from the story data (tools/lines.mjs).

Setup (once, ~2.5 GB model download):
    python3.12 -m venv .venv && .venv/bin/pip install torch==2.8.0 torchaudio==2.8.0 omnivoice soundfile
Run:
    .venv/bin/python tools/narrate.py                 # renders what is missing
    .venv/bin/python tools/narrate.py --force         # re-renders everything
    .venv/bin/python tools/narrate.py --only lanka-2  # one line
Writes audio/narration/{en,hi}/<key>.mp3 (mono, loudness-matched) and audio/narration/manifest.json (durations).
"""
import argparse, json, os, subprocess, sys, tempfile

import soundfile as sf
import torch
from omnivoice import OmniVoice

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio', 'narration')
VOICE = 'female, middle-aged, moderate pitch'
REF_TEXT = 'सुनो, मैं तुम्हें राम की कथा सुनाती हूँ, जैसी हज़ारों वर्षों से सुनाई जाती रही है।'
SR = 24000

ap = argparse.ArgumentParser()
ap.add_argument('--force', action='store_true'); ap.add_argument('--only', default=None); ap.add_argument('--lang', default='hi')
ap.add_argument('--steps', type=int, default=32); ap.add_argument('--speed', type=float, default=0.94)
args = ap.parse_args()

lines = json.loads(subprocess.check_output(['node', os.path.join('tools', 'lines.mjs')], cwd=ROOT))
if args.only: lines = [l for l in lines if l['key'] == args.only]
langs = args.lang.split(',')
os.makedirs(OUT, exist_ok=True)
for lang in langs: os.makedirs(os.path.join(OUT, lang), exist_ok=True)

device = 'mps' if torch.backends.mps.is_available() else 'cpu'
print(f'loading OmniVoice on {device}...', flush=True)
model = OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map=device, dtype=torch.float32)

def to_mp3(wav_path, mp3_path):
    # mono, loudness-matched to -18 LUFS (sits under the music the way a storyteller does), 64 kbps
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav_path, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2:LRA=9,apad=pad_dur=0.15',
                    '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '64k', mp3_path], check=True)
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', mp3_path]).decode())

ref = os.path.join(OUT, 'narrator.wav')
if not os.path.exists(ref) or (args.force and not args.only):
    print('designing the narrator:', VOICE, flush=True)
    audio = model.generate(text=REF_TEXT, instruct=VOICE, num_step=args.steps)
    sf.write(ref, audio[0], SR)

man_path = os.path.join(OUT, 'manifest.json')
manifest = json.load(open(man_path)) if os.path.exists(man_path) else {}
manifest.update({'model': 'OmniVoice (k2-fsa), Apache-2.0', 'voice': VOICE, 'sampleRate': SR})
for lang in langs:
    manifest.setdefault(lang, {})
    for l in lines:
        mp3 = os.path.join(OUT, lang, f"{l['key']}.mp3")
        if os.path.exists(mp3) and not args.force: continue
        print(f'{lang} {l["key"]}: {l[lang][:60]}', flush=True)
        audio = model.generate(text=l[lang], ref_audio=ref, ref_text=REF_TEXT, num_step=args.steps, speed=args.speed)
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp: wav = tmp.name
        sf.write(wav, audio[0], SR)
        manifest[lang][l['key']] = round(to_mp3(wav, mp3), 2)
        os.remove(wav)
        json.dump(manifest, open(man_path, 'w'), ensure_ascii=False, indent=1)   # saved as it goes
print('done:', {k: len(manifest.get(k, {})) for k in langs})
