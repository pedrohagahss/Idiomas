#!/usr/bin/env python3
"""
Gera as VOZES do modo imersivo (uma voz neural por personagem), offline e sem custo, com Piper.
Roda FORA do app. Requisitos: `pip install piper-tts`, ffmpeg e node no PATH.

Modelos (vozes francesas Piper, .onnx + .onnx.json), baixados de
  https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-fr_FR-<voz>.tar.bz2
  vozes usadas: upmc-medium (jessica/pierre), siwis-medium, tom-medium, miro-high, tjiho-model1, tjiho-model3

Uso:  python tools/make_im_voices.py --models <pasta com as pastas vits-piper-fr_FR-*>
Saída: assets/audio/im/<QUEM>_<hash>.mp3  +  app/js/immersive_audio.js (arquivo GERADO).
Só sintetiza o que ainda não existe; apaga os MP3 que não são mais usados.
"""
import argparse, glob, json, os, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'audio', 'im')

# QUEM → (modelo, locutor, tom, duração, filtro extra do ffmpeg)
#   tom < 1 = voz mais grave; duração > 1 = fala mais lenta
VOICES = {
    'PEDRO':    ('upmc-medium', 1, 1.00, 1.00, ''),
    'LUMI':     ('upmc-medium', 0, 1.06, 0.96, 'chorus=0.6:0.9:28:0.35:0.25:2'),
    'CLAIRE':   ('siwis-medium', 0, 1.00, 1.00, ''),
    'DOUANIER': ('tjiho-model1', 0, 0.94, 1.00, ''),
    'AWA':      ('siwis-medium', 0, 0.93, 1.02, ''),
    'GRIOT':    ('miro-high', 0, 0.90, 1.12, ''),
    'MATHIEU':  ('tjiho-model1', 0, 1.00, 1.00, ''),
    'BUCHERON': ('tjiho-model3', 0, 0.92, 1.00, ''),
    'CANOT':    ('tom-medium', 0, 1.00, 0.95, ''),
    'NARR':     ('miro-high', 0, 1.00, 1.05, ''),
    'JOE':      ('tom-medium', 0, 1.03, 1.00, ''),
    'BAPTISTE': ('tjiho-model3', 0, 0.88, 1.02, ''),
    'DIABLE':   ('miro-high', 0, 0.70, 1.22, 'aecho=0.8:0.85:70|130:0.45|0.25'),
    'LISE':     ('siwis-medium', 0, 1.05, 0.98, ''),
    'HOMMES':   ('tjiho-model3', 0, 0.96, 1.00, 'chorus=0.5:0.9:50|60|40:0.4|0.32|0.3:0.25|0.4|0.3:2|2.3|1.3'),
    'MOT':      ('upmc-medium', 0, 1.00, 1.08, ''),
}

DUMP = r"""
import('./app/js/immersive_data.js').then(async (m) => {
  const env = await import('./app/js/environments_data.js');
  const out = [];
  const add = (who, text) => { if (text) out.push([who, text]); };
  for (const s of m.IM_STORIES) {
    add('NARR', s.end_fr);
    for (const c of s.scenes) {
      for (const b of c.beats) if (b.t !== 'sfx') add(b.w || 'NARR', b.fr);
      add('MOT', c.mot && c.mot.fr);
      const words = c.words || (env.environmentFor(m.IM_SETS[c.set].image) || { spots: [] }).spots;
      for (const w of words) { add('MOT', w.fr); add('MOT', w.ex); }
    }
  }
  console.log(JSON.stringify(out));
});
"""

def fnv(text):
    """FNV-1a 32 bits sobre as unidades UTF-16 — igual à função `voiceFile` de app/js/immersive.js."""
    h = 0x811c9dc5
    b = text.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xffffffff
    return f'{h:08x}'

def spoken(text):
    t = text.replace('«', ' ').replace('»', ' ').replace('…', '. ').replace('?!', ' ?').replace(' :', ',')
    if t.upper() == t: t = t.capitalize()
    return ' '.join(t.replace('NON', 'Non').split())

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--models', required=True)
    args = ap.parse_args()
    from piper import PiperVoice, SynthesisConfig
    lines = json.loads(subprocess.run(['node', '--input-type=module', '-e', DUMP], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    os.makedirs(OUT, exist_ok=True)
    cache, wanted, made = {}, set(), 0
    for who, text in lines:
        if who not in VOICES: sys.exit(f'sem voz para {who}')
        name = f'{who}_{fnv(who + "|" + text)}.mp3'
        if name in wanted: continue
        wanted.add(name)
        dest = os.path.join(OUT, name)
        if os.path.exists(dest) and os.path.getsize(dest) > 800: continue
        model, sid, pitch, length, extra = VOICES[who]
        if model not in cache:
            cache[model] = PiperVoice.load(glob.glob(os.path.join(args.models, f'vits-piper-fr_FR-{model}', '*.onnx'))[0])
        v = cache[model]
        cfg = SynthesisConfig(speaker_id=sid if v.config.num_speakers > 1 else None, length_scale=length)
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp: wav = tmp.name
        with wave.open(wav, 'wb') as w: v.synthesize_wav(spoken(text), w, syn_config=cfg)
        with wave.open(wav) as w: sr = w.getframerate()
        f = []
        if abs(pitch - 1) > 0.005: f += [f'asetrate={int(sr * pitch)}', f'aresample={sr}', f'atempo={1 / pitch:.4f}']
        if extra: f.append(extra)
        f += ['loudnorm=I=-17:TP=-1.5:LRA=11', 'apad=pad_dur=0.12']
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', ','.join(f), '-ac', '1', '-ar', '24000', '-b:a', '48k', dest], check=True)
        os.unlink(wav); made += 1
    for old in os.listdir(OUT):
        if old not in wanted: os.unlink(os.path.join(OUT, old))
    with open(os.path.join(ROOT, 'app', 'js', 'immersive_audio.js'), 'w', encoding='utf-8') as fh:
        fh.write('/** GERADO por tools/make_im_voices.py — não editar. MP3 em assets/audio/im/. */\n')
        fh.write('export const IM_AUDIO = new Set(' + json.dumps(sorted(n[:-4] for n in wanted)) + ');\n')
    print(f'{len(wanted)} falas, {made} novas')

if __name__ == '__main__':
    main()
