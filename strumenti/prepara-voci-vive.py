"""Durum Machine · prepara le voci registrate dal vivo.

Prende le registrazioni originali, le taglia dove la voce respira, le porta in re e allo stesso volume.
Uso:  python3 strumenti/prepara-voci-vive.py CARTELLA   (file scaricati e chiamati con il numero di Freesound, più cairo.mp3)
Serve: numpy, ffmpeg con rubberband.

62876  Benboncan, CC BY 4.0      https://freesound.org/people/Benboncan/sounds/62876/
687473 Slimane27, CC0            https://freesound.org/people/Slimane27/sounds/687473/
546641 seatabay, CC0             https://freesound.org/people/seatabay/sounds/546641/
126098 xserra, CC BY 4.0         https://freesound.org/people/xserra/sounds/126098/
cairo  disco del 1909            https://archive.org/details/78_sahil-guefoun-i_cheikh-youssef-el-menialawi-caire_gbia0299355a
zampogna   disco del 1917        https://archive.org/details/MicheleLentineEAntonioPaparielloPasseggiataZampognaraColumbiaE3759
stornelli  disco del 1919        https://archive.org/details/OlympiaBalducciAndEvangelistaBerniCanani-StornelliToscani
taksim     disco del 1920 circa  https://archive.org/details/ElHagIbrahimTaksimVictor67175
Si preparano solo le voci di cui c'è il file.
"""
import os, subprocess, sys
import numpy as np
SR = 44100
QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voci')
# nome: (file, da, a, semitoni, filtri). Gli estremi si spostano da soli sul punto più quieto lì vicino.
TAGLI = {
    'festa.a': ('62876', 0, 3.7, 0, 'highpass=f=200'),
    'algeria.a': ('687473', 0, 6.1, 0, 'highpass=f=250'),
    'turca.a': ('546641', 0, 4.5, 1, 'highpass=f=150'),
    'turca.b': ('546641', 4.5, 9.14, 1, 'highpass=f=150'),
    'ankara.a': ('126098', 40.5, 45.6, 3, 'highpass=f=90'),
    'ankara.b': ('126098', 45.6, 50.6, 3, 'highpass=f=90'),
    'cairo.a': ('cairo', 192, 197, -.2, 'highpass=f=180,lowpass=f=5200,afftdn=nf=-28'),
    'cairo.b': ('cairo', 197, 202, -.2, 'highpass=f=180,lowpass=f=5200,afftdn=nf=-28'),
    'zampognaro.a': ('zampogna', 20, 27, 3.4, 'highpass=f=120,lowpass=f=5200,afftdn=nf=-28'),
    'zampognaro.b': ('zampogna', 27, 34, 3.4, 'highpass=f=120,lowpass=f=5200,afftdn=nf=-28'),
    'stornelli.a': ('stornelli', 40, 48, -6, 'highpass=f=120,lowpass=f=5200,afftdn=nf=-28'),
    'stornelli.b': ('stornelli', 48, 56, -6, 'highpass=f=120,lowpass=f=5200,afftdn=nf=-28'),
    'taksim.a': ('taksim', 10, 18, 4.6, 'highpass=f=120,lowpass=f=5200,afftdn=nf=-28'),
    'taksim.b': ('taksim', 18, 26, 4.6, 'highpass=f=120,lowpass=f=5200,afftdn=nf=-28'),
}
for nome, (f, da, a, st, filtri) in TAGLI.items():
    if not os.path.exists(os.path.join(sys.argv[1], f + '.mp3')): continue
    af = filtri + (f',rubberband=pitch={2 ** (st / 12):.6f}:formant=preserved' if st else '')
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(sys.argv[1], f + '.mp3'), '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, '<f4').astype(float)
    m = int(.06 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(m) / m, 'same'))
    def quieto(t, largo=.45):
        i, j = max(0, int((t - largo) * SR)), min(len(x), int((t + largo) * SR)); return i + int(e[i:j].argmin()) if j - i > m else int(t * SR)
    i = 0 if da == 0 else quieto(da); j = len(x) if a >= len(x) / SR - .3 else quieto(a)
    y = x[i:j].copy()
    c = np.where(abs(y) > abs(y).max() * .04)[0]; y = y[max(0, c[0] - 900):c[-1] + 3000]
    y = np.tanh(y / abs(y).max() * 1.6); k = int(.2 * SR); g = np.sqrt(np.convolve(y ** 2, np.ones(k) / k, 'same').max())
    y *= min(.22 / g, .9 / abs(y).max())
    n = min(int(.03 * SR), len(y) // 8); y[:n] *= np.linspace(0, 1, n); n = int(.25 * SR); y[-n:] *= np.linspace(1, 0, n) ** 1.5
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', os.path.join(QUI, nome + '.mp3')], input=y.astype('<f4').tobytes(), check=True)
    print(f'{nome:12s} da {i / SR:6.2f} a {j / SR:6.2f}, {len(y) / SR:.2f}s, picco {abs(y).max():.2f}')
