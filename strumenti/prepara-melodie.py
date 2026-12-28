"""Durum Machine · prepara guembri, oud e ney.

Guembri e oud: una nota per file, presa da note vere e portata sull'altezza giusta. Le frasi stanno in js/orchestra.js.
Ney: due frasi intere. Le melodie sono scritte qui, il suono viene da note vere, soffio compreso, legate tra loro.
La scala è la stessa per tutti e tre: re, mi calante (a metà tra mi bemolle e mi), fa, sol, la, si bemolle, do.

Uso:  python3 strumenti/prepara-melodie.py CARTELLA   (file scaricati e chiamati con il numero di Freesound)
Serve: numpy, scipy, pyworld, ffmpeg.

403969 thomprim, CC0                               https://freesound.org/people/thomprim/sounds/403969/
115399 xserra, suona Hamza Zeytinoglu, CC BY 4.0   https://freesound.org/people/xserra/sounds/115399/
172684 hammondman, CC0                             https://freesound.org/people/hammondman/sounds/172684/
440817 avnonsen, CC0                               https://freesound.org/people/avnonsen/sounds/440817/
"""
import os, subprocess, sys
import numpy as np
import pyworld as pw
from scipy.ndimage import gaussian_filter1d, median_filter
from scipy.signal import butter, sosfilt
SR, RE = 44100, 146.832                         # le altezze sono in semitoni dal re sotto il do centrale
CARTELLA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
memoria = {}


def leggi(f):
    if f not in memoria:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(sys.argv[1], f + '.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
        memoria[f] = np.frombuffer(r.stdout, '<f4').astype(float)
    return memoria[f]


def altezza(x, lo, hi):
    f0, t = pw.harvest(x, SR, f0_floor=lo, f0_ceil=hi)
    return 12 * np.log2(np.maximum(f0, 1) / RE), f0 > 0, t


def filtro(x, tipo, f): return sosfilt(butter(2, f, tipo, fs=SR, output='sos'), x)


def scrivi(nome, x, forza, finestra, kb):
    """Stesso volume percepito per tutte le note, senza superare il picco."""
    m = int(finestra * SR); g = np.sqrt(np.convolve(x ** 2, np.ones(m) / m, 'same').max())
    x = x * min(forza / g, .92 / abs(x).max())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', os.path.join(CARTELLA, nome + '.mp3')], input=x.astype('<f4').tobytes(), check=True)
    return x


# nota: (file, da, a, altezza voluta, coda a -60 dB in secondi)
G, O, H = '403969', '115399', '172684'
NOTE = {
    'guembri.re': (G, 73.33, 74.60, -12, 1.5), 'guembri.fa': (G, 73.33, 74.60, -9, 1.4), 'guembri.sol': (G, 66.70, 67.84, -7, 1.3),
    'guembri.la': (G, 66.70, 67.84, -5, 1.2), 'guembri.do': (G, 66.70, 67.84, -2, 1.1), 'guembri.alta': (G, 7.90, 8.45, 7, .8),
    'oud.basso': (H, 0, 1.6, 0, 1.6), 'oud.la': (O, 37.88, 38.24, 7, .9), 'oud.sib': (O, 51.05, 51.62, 8, 1.), 'oud.do': (O, 39.05, 39.60, 10, 1.),
    'oud.re': (O, 53.66, 54.75, 12, 1.4), 'oud.mi': (O, 27.48, 28.40, 13.5, 1.1), 'oud.fa': (O, 52.83, 53.13, 15, .9), 'oud.sol': (O, 52.83, 53.13, 17, .8),
}


def nota(f, da, a, voluta, coda):
    x = leggi(f)[max(0, int((da - .05) * SR)):int(a * SR)].copy()
    e = np.sqrt(np.convolve(x ** 2, np.ones(200) / 200, 'same')); primo = int(.12 * SR); picco = e[:primo * 2].max()
    i = max(0, np.argmax(e > picco * .35) - 260); x = x[i:]                  # l'attacco del plettro, senza la nota di prima
    s, ok, t = altezza(x, 40 if voluta < 0 else 90, 200 if voluta < 0 else 700); ok &= (t > .06) & (t < .5)
    vera = np.median(s[ok]); k = 2 ** ((voluta - vera) / 12)
    y = np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
    n = len(y); y *= np.exp(-6.9 * np.arange(n) / (coda * SR)); y[:90] *= np.linspace(0, 1, 90); q = int(.12 * SR); y[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 2
    return y, vera


# Le note tenute del ney: (da, a) nel file 440817
FIATI = [(10.24, 11.66), (11.98, 13.92), (14.02, 14.80), (15.74, 16.12), (17.09, 17.35)]


def allunga(x, p, serve):
    """Se la nota vera è corta si ripete il suo centro. Il punto di giunta si cerca dove le due onde coincidono."""
    c = int(.09 * SR); L = len(x); su = np.sin(np.linspace(0, np.pi / 2, c)) ** 2; ox, op = x, p
    while len(x) < serve:
        coda = x[-c:]; a = int(.12 * L); prove = [np.dot(coda, ox[i:i + c]) for i in range(a, a + 400)]; i = a + int(np.argmax(prove))
        x = np.concatenate([x[:-c], coda * (1 - su) + ox[i:i + c] * su, ox[i + c:]]); p = np.concatenate([p[:-c], p[-c:] * (1 - su) + op[i:i + c] * su, op[i + c:]])
    return x, p


def fiato():
    x = leggi('440817'); s, ok, t = altezza(x, 180, 1000); r = []
    for da, a in FIATI:
        k = (t >= da) & (t <= a) & ok; m = np.median(s[k]); p = np.interp(np.arange(int(da * SR), int(a * SR)) / SR, t[k], median_filter(s[k], 5))
        y = x[int(da * SR):int(a * SR)]; e = gaussian_filter1d(np.abs(y), 1500); r.append((m, y / np.maximum(e, e.max() * .25) * .2, p))
    return r


def ney(note, seme):
    """note: (altezza, durata). Ogni nota legge un soffio vero alla velocità che serve; tra una nota e l'altra le due letture si incrociano."""
    rng = np.random.default_rng(seme); soffi = fiato(); inc = int(.045 * SR)
    fine = int(sum(d for _, d in note) * SR) + SR // 2; y = np.zeros(fine); q0 = 0; prima = None
    for j, (alt, dur) in enumerate(note):
        n = int(dur * SR) + inc; m, x, p = min(soffi, key=lambda z: abs(z[0] - alt) + (2.5 if len(z[1]) < .6 * SR and dur > .5 else 0))
        t = np.arange(n) / SR; voluta = np.full(n, float(alt))
        if prima is not None: voluta += np.clip(prima - alt, -3, 3) * np.exp(-t / .016)        # si scivola nella nota
        else: voluta -= .8 * np.exp(-t / .05)                                                 # il primo soffio sale
        lunga = np.clip((t - .35) / .5, 0, 1); vib = np.sin(2 * np.pi * np.cumsum(4.7 + .5 * np.sin(t * 2.1)) / SR)
        voluta += .16 * lunga * vib + gaussian_filter1d(rng.standard_normal(n), 3000) * 3
        u = rng.uniform(.02, .2) * len(x); x, p = allunga(x, p, u + n * 1.7 + SR * .1); pos = np.zeros(n)
        for i in range(0, n, 64):
            passo = 2 ** ((voluta[i] - p[int(u)]) / 12); c = min(64, n - i); pos[i:i + c] = u + passo * np.arange(c); u += passo * 64
        z = np.interp(pos, np.arange(len(x)), x) * (1 + .12 * lunga * vib)
        z[:inc] *= np.sin(np.linspace(0, np.pi / 2, inc)); z[-inc:] *= np.cos(np.linspace(0, np.pi / 2, inc))
        y[q0:q0 + n] += z * (1 + .015 * np.clip(alt - 15, -6, 6)); q0 += n - inc; prima = alt
    y = y[:q0 + inc]; t = np.arange(len(y)) / SR; T = t[-1]
    y *= np.minimum(1, t / .07) ** .7 * np.minimum(1, (T - t) / .7) ** 1.2 * (.82 + .18 * np.sin(np.pi * t / T))
    return filtro(y, 'highpass', 180)


B = .2885                                        # mezzo battito a 104
FRASI = {
    # scende dal la al re, e si ferma
    'ney.a': [(19, 4 * B), (20, .13), (19, .15), (17, .36), (19, .2), (17, .15), (15, .52), (13.5, .3), (15, .14), (13.5, .15), (12, 5 * B)],
    # parte dal re, sale al sol, passa dal do e torna
    'ney.b': [(12, .42), (15, .3), (17, 3 * B), (19, .14), (17, .15), (15, .42), (17, .3), (15, .15), (13.5, .55), (10, .32), (12, 4.6 * B)],
}

if __name__ == '__main__':
    def controlla(nome, x, voluta):
        s, ok, t = altezza(x, 40 if voluta < 0 else 90, 200 if voluta < 0 else 700); ok &= (t > .06) & (t < .4)
        print(f'{nome:13s} {len(x) / SR:.2f}s picco {abs(x).max():.2f} voluta {voluta:+.1f} misurata {np.median(s[ok]):+.2f}')
    for nome, v in NOTE.items():
        y, vera = nota(*v); y = filtro(y, 'highpass', 55 if v[3] < 0 else 90)
        if nome.startswith('guembri'): y = np.tanh(y / abs(y).max() * 1.8)                    # un po' di armoniche, per la cassa del telefono
        controlla(nome, scrivi('suoni/' + nome, y, .3 if v[3] < 0 else .24, .12, 80), v[3])
    # la mano sulla pelle: un colpo senza corda
    y = leggi(G)[int(11.58 * SR):int(11.76 * SR)].copy(); y *= np.exp(-6.9 * np.arange(len(y)) / (.16 * SR)); y[:60] *= np.linspace(0, 1, 60); scrivi('suoni/guembri.pelle', y, .16, .05, 80)
    for i, (nome, f) in enumerate(FRASI.items()):
        x = scrivi('voci/' + nome, ney(f, 5 + i), .2, .2, 80); s, ok, t = altezza(x, 180, 1000); q = 0; r = []
        for a, d in f: k = ok & (t > q + d * .35) & (t < q + d * .95); r.append(f'{a:g}:{np.median(s[k]):.2f}' if k.any() else f'{a:g}:?'); q += d
        print(nome, f'{len(x) / SR:.2f}s picco {abs(x).max():.2f}', ' '.join(r))
