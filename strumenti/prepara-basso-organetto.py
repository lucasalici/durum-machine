"""Durum Machine · prepara contrabbasso e organetto.

Una nota per file, portata sull'altezza giusta. Le frasi stanno in js/orchestra.js.

Uso:  python3 strumenti/prepara-basso-organetto.py CARTELLA_CONTRABBASSO CARTELLA_FISARMONICA
      (le cartelle dei due repository, scaricati per intero)
Serve: numpy, scipy, pyworld, ffmpeg.

Contrabbasso: D. Smolken, CC0       https://github.com/sfzinstruments/dsmolken.double-bass
Fisarmonica a bottoni Hohner, registrata da Jeff Stauffer, FreePats, CC0
                                    https://github.com/freepats/button-accordion-HN
"""
import os, subprocess, sys
import numpy as np
import pyworld as pw
SR = 44100
QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'suoni')
# nota: (file di partenza, altezza MIDI voluta)
BASSO = {'re': ('d2', 38), 'fa': ('f2', 41), 'sol': ('f2', 43), 'la': ('a2', 45), 'sib': ('a2', 46), 'do': ('a2', 48), 'alta': ('a2', 50)}
ORGANETTO = {'re': ('D5', 62), 'fa': ('E5', 65), 'sol': ('G5', 67), 'la': ('A5', 69), 'sib': ('A5', 70), 'do': ('C6', 72), 'alta': ('D6', 74)}


def leggi(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, '<f4').astype(float)
    return x[max(0, np.argmax(abs(x) > abs(x).max() * .05) - 100):]


def nota(x, midi, attesa, durata, coda, forza, nome):
    f0, _ = pw.harvest(x[:int(1.5 * SR)], SR, f0_floor=attesa / 1.5, f0_ceil=attesa * 1.5)
    vera = np.median(f0[f0 > 0]); voluta = 440 * 2 ** ((midi - 69) / 12); k = voluta / vera
    y = np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)[:int(durata * SR)]
    n = len(y); y = y * np.exp(-6.9 * np.arange(n) / (coda * SR)); y[:90] *= np.linspace(0, 1, 90)
    q = int(.12 * SR); y[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 2
    m = int(.1 * SR); g = np.sqrt(np.convolve(y ** 2, np.ones(m) / m, 'same').max()); y *= min(forza / g, .92 / abs(y).max())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', os.path.join(QUI, nome + '.mp3')], input=y.astype('<f4').tobytes(), check=True)
    print(f'{nome:18s} partenza {vera:6.1f} Hz, voluta {voluta:6.1f}, rapporto {k:.3f}')


for n, (f, midi) in BASSO.items():
    base = {'d2': 38, 'f2': 41, 'a2': 45}[f]                     # le note vere del file, da controllare nella stampa
    x = leggi(os.path.join(sys.argv[1], 'pizz', f'pizz_{f}_ma.wav'))
    nota(x, midi, 440 * 2 ** ((base - 69) / 12), 1.6, 1.8, .2, 'contrabbasso.' + n)
for n, (f, midi) in ORGANETTO.items():
    base = {'D5': 62, 'E5': 64, 'G5': 67, 'A5': 69, 'C6': 72, 'D6': 74}[f]
    x = leggi(os.path.join(sys.argv[2], f'Button Accordion HN {f}.flac'))
    nota(x, midi, 440 * 2 ** ((base - 69) / 12), 1.3, 3.5, .13, 'organetto.' + n)
