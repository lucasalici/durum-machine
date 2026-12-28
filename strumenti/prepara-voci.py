"""Durum Machine · prepara le voci di Sperimenta.

Le voci sono di cantanti professionisti: note lunghe dal dataset VocalSet (Wilkins, Seetharaman, Wahl, Pardo, 2018), CC BY 4.0,
https://zenodo.org/records/10200775. Le melodie sono scritte qui sotto, in re, nelle scale di ogni sponda: il vocoder WORLD
sposta l'intonazione e lascia il timbro del cantante.

Uso:  python3 strumenti/prepara-voci.py CARTELLA      (file chiamati come f3_long_forte_a.wav)
Serve: numpy, scipy, pyworld, ffmpeg.
"""
import os, subprocess, sys
import numpy as np, pyworld as pw
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfilt

SR, RE, PASSO = 44100, 293.66, .005
QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voci')
rng = np.random.default_rng(3)
memoria = {}


def note(nome):
    """Le note ferme di una registrazione: altezza, timbro, piccole imperfezioni."""
    if nome in memoria: return memoria[nome]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(sys.argv[1], nome + '.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, '<f4').astype(float)
    f0, t = pw.harvest(x, SR, f0_floor=65, f0_ceil=1000); f0 = pw.stonemask(x, f0, t, SR)
    sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR)
    st = np.where(f0 > 0, 12 * np.log2(np.maximum(f0, 1) / RE), np.nan)
    out, i = [], 0
    while i < len(st):
        if np.isnan(st[i]): i += 1; continue
        j = i
        while j + 1 < len(st) and not np.isnan(st[j + 1]) and abs(st[j + 1] - np.median(st[i:j + 1][-60:])) < 1.3: j += 1
        if j - i > 140:
            a, b = i + 35, j - 35; m = np.median(st[a:b]); e = sp[a:b].mean(1, keepdims=True)
            out.append((m, np.log(sp[a:b] / e), ap[a:b], st[a:b] - m))
        i = j + 1
    memoria[nome] = out
    return out


def canta(chi, melodia, tecnica='forte', vibrato=.35, attacco=.06, ruvido=0., formanti=1.):
    """melodia: (semitoni dal re, secondi, vocale, nuova sillaba?). Le note legate scivolano una nell'altra."""
    n = int(sum(m[1] for m in melodia) / PASSO)
    alt, sil, voc = np.zeros(n), np.ones(n), np.empty(n, object)
    i = 0; v = 'a'
    for k, m in enumerate(melodia):
        j = min(n, i + int(m[1] / PASSO)) if k < len(melodia) - 1 else n
        v = m[2] if len(m) > 2 and m[2] else v
        alt[i:j] = m[0]; voc[i:j] = v
        q = np.arange(j - i) * PASSO
        if m[1] > .45: alt[i:j] += vibrato * np.clip((q - .22) / .35, 0, 1) * np.sin(2 * np.pi * 5.6 * q)
        if k == 0: alt[i:j] -= 1.8 * np.exp(-q / .045)
        if k and len(m) > 3 and m[3]: sil[i:j] *= 1 - .75 * np.exp(-q / .03); sil[max(0, i - 8):i] *= np.linspace(1, .3, min(8, i))
        i = j
    alt = gaussian_filter1d(alt, 3.2)
    media = np.median(alt); LSP, AP, dev = np.zeros((n, 1025)), np.zeros((n, 1025)), np.zeros(n)
    pesi = {u: gaussian_filter1d((voc == u).astype(float), 7) for u in set(voc)}
    for u, p in pesi.items():
        nome = f'{chi}_long_{tecnica if u == "a" else "straight"}_{u}'
        m, l, a, d = min(note(nome), key=lambda s: abs(s[0] - media))
        g = np.arange(n) % (2 * len(l) - 2); g = np.where(g < len(l), g, 2 * len(l) - 2 - g)     # avanti e indietro sulla nota vera
        LSP += p[:, None] * l[g]; AP += p[:, None] * a[g]; dev += p * d[g]
    if formanti != 1:
        q = np.clip(np.arange(1025) / formanti, 0, 1024); a = q.astype(int); b = np.minimum(a + 1, 1024); LSP = LSP[:, a] * (1 - (q - a)) + LSP[:, b] * (q - a)
    f = RE * 2 ** ((alt + dev * .7 + gaussian_filter1d(rng.standard_normal(n), 6) * .12) / 12)
    if ruvido: f *= 1 + ruvido * rng.standard_normal(n)
    q = np.arange(n) * PASSO; fine = q[-1]
    forza = np.minimum(1, q / attacco) * np.minimum(1, (fine - q) / .28) * sil * (1 + .10 * np.clip(alt - media, -5, 5) / 2)
    y = pw.synthesize(f, np.ascontiguousarray(np.exp(LSP) * (np.maximum(forza, 1e-4) ** 2)[:, None]), np.ascontiguousarray(np.clip(AP, 0, 1)), SR, PASSO * 1000)
    return y / abs(y).max()


def coro(*voci):
    y = np.zeros(max(len(v) + int(r * SR) for v, g, r in voci))
    for v, g, r in voci: a = int(r * SR); y[a:a + len(v)] += v * g
    return y


B = .29                                                      # mezzo battito a 104
T = lambda k, l: [(x[0] + k,) + tuple(x[1:]) for x in l]     # trasporta

VOCI = {
    # Levante: scala hijaz, un lamento che scende dalla quinta
    'levante.a': lambda: canta('f3', T(0, [(7, 3.4 * B, 'a'), (8, .13), (7, .15), (5, .15), (4, .3), (5, .13), (4, .13), (1, .45), (4, .15), (1, .15), (0, 5 * B, 'a')])),
    'levante.b': lambda: canta('f3', T(0, [(7, .5, 'e'), (8, .35), (10, .5, 'a'), (12, 3 * B), (10, .14), (8, .14), (10, .14), (8, .14), (7, .5), (5, .14), (4, .14), (1, .3), (0, 3 * B)])),
    # Andalusia: cadenza che scende per gradi fino al re, con i melismi
    'andalusia.a': lambda: canta('m4', [(5, 3 * B, 'a'), (7, .12), (5, .12), (3, .4), (5, .1), (3, .1), (1, .4), (3, .1), (1, .1), (4, .12), (1, .12), (0, 4.5 * B)], ruvido=.006, vibrato=.28),
    'andalusia.b': lambda: canta('m4', [(0, .35, 'e'), (3, .3, 'a'), (5, .5), (7, 2 * B), (8, .12), (7, .12), (5, .12), (7, .12), (5, .4), (3, .25), (1, .5), (3, .1), (1, .1), (0, 3.4 * B)], ruvido=.006, vibrato=.28),
    # Campania: quarta aumentata, voce aperta e sillabe staccate
    'campania.a': lambda: canta('f8', [(7, 2 * B, 'e'), (7, B, 'a', 1), (9, B), (7, B), (6, B), (4, 2 * B, 'e', 1), (6, .16), (4, .16), (2, B, 'a'), (0, 4 * B, 'a', 1)], vibrato=.2),
    'campania.b': lambda: canta('f8', [(4, B, 'a'), (6, B), (7, 2 * B, 'e', 1), (9, .16), (7, .16), (6, 1.5 * B, 'a'), (4, B, 'e', 1), (2, B), (4, .15), (2, .15), (0, 4 * B, 'a')], vibrato=.2),
    # Sardegna: quattro voci maschili, il basso tiene, le altre lo riempiono
    'sardegna.a': lambda: coro(*[(canta(c, [(n, 2 * B, 'o'), (n, B, 'o', 1), (n, B, 'o', 1), (n + s, 2 * B, 'e', 1), (n, B, 'o', 1), (n, 4 * B, 'o', 1)], 'straight', .06, ruvido=ru, formanti=fo), g, .01 * i)
                                for i, (c, n, s, g, ru, fo) in enumerate([('m8', -12, 0, 1.2, .012, .9), ('m6', -5, 0, .8, .012, .95), ('m3', 0, 0, .7, .004, 1), ('m10', 4, 1, .6, .004, 1)])]),
    'sardegna.b': lambda: coro(*[(canta(c, [(n, 3 * B, 'o'), (n + s, 3 * B, 'e', 1), (n, B, 'o', 1), (n, B, 'o', 1), (n, 4 * B, 'o', 1)], 'straight', .06, ruvido=ru, formanti=fo), g, .01 * i)
                                for i, (c, n, s, g, ru, fo) in enumerate([('m8', -12, 0, 1.2, .012, .9), ('m6', -5, 2, .8, .012, .95), ('m3', 0, 2, .7, .004, 1), ('m10', 4, 1, .6, .004, 1)])]),
    # Balcani: due donne a distanza di un tono, con il salto finale
    'balcani.a': lambda: coro((canta('f9', [(3, 2 * B, 'a'), (5, B, 'e', 1), (3, B), (2, 2 * B, 'a', 1), (3, .13), (2, .4), (2, 3.4 * B, 'o', 1), (12, .16, 'e')], vibrato=.08), 1, 0),
                              (canta('f2', [(0, 2 * B, 'a'), (0, B, 'e', 1), (0, B), (0, 2 * B, 'a', 1), (0, .53), (0, 3.4 * B, 'o', 1), (9, .16, 'e')], vibrato=.08), .9, .012)),
    'balcani.b': lambda: coro((canta('f9', [(2, B, 'e'), (3, B), (5, 2 * B, 'a', 1), (3, B, 'e', 1), (2, B), (0, B, 'a', 1), (2, 3.6 * B, 'a', 1), (12, .16, 'e')], vibrato=.08), 1, 0),
                              (canta('f2', [(0, 2 * B, 'e'), (0, 2 * B, 'a', 1), (0, 2 * B, 'e', 1), (-2, B, 'a', 1), (0, 3.6 * B, 'a', 1), (9, .16, 'e')], vibrato=.08), .9, .012)),
    # Maghreb: un gruppo che risponde, breve, in scala pentatonica
    'maghreb.a': lambda: coro(*[(canta(c, [(n, B, 'a'), (n, B, 'e', 1), (n + 3, B, 'a', 1), (n + 5, B), (n + 3, B, 'e', 1), (n, 2.4 * B, 'a', 1)], 'forte', .1), g, r)
                               for c, n, g, r in [('m2', 0, 1, 0), ('m11', 0, .9, .018), ('m1', -12, .6, .008), ('f1', 0, .5, .026)]]),
    'maghreb.b': lambda: coro(*[(canta(c, [(n + 5, B, 'e'), (n + 5, B, 'a', 1), (n + 3, B), (n, B, 'e', 1), (n - 2, B, 'a', 1), (n, 2.4 * B, 'a', 1)], 'forte', .1), g, r)
                               for c, n, g, r in [('m2', 0, 1, 0), ('m11', 0, .9, .018), ('m1', -12, .6, .008), ('f1', 0, .5, .026)]]),
}

if __name__ == '__main__':
    os.makedirs(QUI, exist_ok=True)
    for nome, fa in VOCI.items():
        x = sosfilt(butter(2, 90, 'highpass', fs=SR, output='sos'), fa())
        x = np.tanh(x / abs(x).max() * 1.3); m = int(.2 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(m) / m, 'same').max())
        x = x * min(.2 / e, .9 / abs(x).max()); x[-600:] *= np.linspace(1, 0, 600)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', os.path.join(QUI, nome + '.mp3')], input=x.astype('<f4').tobytes(), check=True)
        f0, t = pw.harvest(x, SR, f0_floor=65, f0_ceil=900); s = 12 * np.log2(np.maximum(f0, 1) / RE)
        print(f'{nome:14s} {len(x)/SR:.2f}s picco {abs(x).max():.2f} | ' + ' '.join('%+.0f' % v if f0[i] > 0 else '.' for i, v in list(enumerate(s))[20::45]))
