"""Durum Machine · prepara i suoni.

Parte dalle registrazioni della Versilian Community Sample Library (CC0, https://github.com/sgossner/VCSL)
e ne ricava i colpi di ogni strumento: intona, sovrappone, accorcia. Putipù, zambomba, cupa cupa, cuica,
marranzano e udu nascono per sintesi, qui sotto.

Uso:  python3 strumenti/prepara-suoni.py CARTELLA_VCSL
Serve: numpy, scipy, ffmpeg.
"""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, lfilter, sosfilt

SR = 44100
VCSL = sys.argv[1]
QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'suoni')
I, M = 'Idiophones/Struck Idiophones/', 'Membranophones/Struck Membranophones/'
rng = np.random.default_rng(7)
memoria = {}


def leggi(nome):
    if nome not in memoria:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(VCSL, nome + '.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                           capture_output=True, check=True)
        x = np.frombuffer(r.stdout, '<f4').astype(float)
        inizio = max(0, np.argmax(abs(x) > abs(x).max() * .06) - 30)      # via il silenzio prima del colpo
        x = x[inizio:]
        memoria[nome] = x / abs(x).max()
    return memoria[nome]


def filtro(x, tipo, f, ordine=2):
    return sosfilt(butter(ordine, f, tipo, fs=SR, output='sos'), x)


def c(nome, vol=1., st=0., dur=None, hp=None, lp=None, rit=0., da=0.):
    """Un campione: volume, semitoni, durata a -60 dB, filtri, ritardo, punto di partenza."""
    x = leggi(nome)[int(da * SR):]
    k = 2 ** (st / 12)
    x = np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
    if hp: x = filtro(x, 'highpass', hp)
    if lp: x = filtro(x, 'lowpass', lp)
    if da: x[:200] *= np.linspace(0, 1, 200)
    if dur:
        x = x[:int(dur * SR)]
        x = x * np.exp(-6.9 * np.arange(len(x)) / (dur * SR))
    x = x / max(abs(x).max(), 1e-9)
    return np.concatenate([np.zeros(int(rit * SR)), x * vol])


def somma(*strati):
    y = np.zeros(max(map(len, strati)))
    for s in strati: y[:len(s)] += s
    return y


def corde(x, quanto=.5):
    """Le corde tese sotto la pelle del bendir: ronzano finché la pelle si muove."""
    f = filtro(x, 'lowpass', 400)
    f = f / abs(f).max()
    ronzio = filtro(np.tanh(f * 14) * np.maximum(0, abs(f) - .03) ** .6 * (.55 + .45 * rng.standard_normal(len(f))), 'bandpass', [900, 5200])
    ronzio /= abs(ronzio).max()
    return x / abs(x).max() + ronzio * quanto


def scalda(x, d=2.2):
    """Un po' di armoniche: i bassi si sentono anche dalla cassa del telefono."""
    return np.tanh(x / abs(x).max() * d)


def risonanza(x, f, q):
    w = 2 * np.pi * f / SR; r = 1 - w / (2 * q)
    return lfilter([1 - r], [1, -2 * r * np.cos(w), r * r], x)


def frizione(f0, f1, dur, corpo, ruvido=.35):
    """Tamburo a frizione: la canna aggancia e lascia la pelle molte volte al secondo."""
    n = int(dur * SR); t = np.linspace(0, 1, n)
    f = f0 + (f1 - f0) * t ** .8
    f = f * (1 + .035 * np.interp(np.arange(n), np.arange(0, n + 400, 400), rng.standard_normal(n // 400 + 2)))
    fase = np.cumsum(f) / SR % 1
    x = (1 - 2 * fase) + ruvido * rng.standard_normal(n) * (1 - fase) ** 3
    y = sum(g * risonanza(x, ff, q) / 1 for ff, q, g in corpo)
    y = np.tanh(y / abs(y).max() * 2.2)
    env = np.minimum(1, t / .10) * np.minimum(1, (1 - t) / .28)
    return y * env


def lamella(vocali, dur, f0=73.4):
    """Marranzano: la lamella ferma su una nota, la bocca che cambia forma."""
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(1, 60): x += np.sin(2 * np.pi * f0 * k * t + k * k * .7) / k ** .45
    x *= np.exp(-3.2 * t / dur)
    a, b = vocali
    p = t / t[-1]
    y = np.zeros(n); blocco = 256; bp = [0, 0]
    y1 = y2 = 0.
    for i in range(n):                                  # formante mobile
        ff = a + (b - a) * p[i]; w = 2 * np.pi * ff / SR; r = 1 - w / 18
        v = (1 - r) * x[i] + 2 * r * np.cos(w) * y1 - r * r * y2
        y2, y1 = y1, v; y[i] = v
    y = y / abs(y).max() + .22 * x / abs(x).max()
    clic = np.zeros(n); clic[:300] = rng.standard_normal(300) * np.exp(-np.arange(300) / 60)
    return y + .25 * filtro(clic, 'highpass', 1500)


def otre(f0, f1, dur):
    """Udu: l'aria che si muove nella giara."""
    t = np.arange(int(dur * SR)) / SR
    f = f0 + (f1 - f0) * (1 - np.exp(-t / .07))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-5.5 * t / dur) * np.minimum(1, t / .004)


# scorciatoie
FL = M + 'Frame Drum/HDrumL_'; FS = M + 'Frame Drum/HDrumS_'; DB = M + 'Darbuka/Darbuka_'
T1 = I + 'Tambourine 1/Tamb1_'; T2 = I + 'Tambourine 2/Tamb2_'; T3 = I + 'Tambourine 3 - Legacy/tambourine_'
T4 = I + 'Tambourine 4 - Legacy/tamb2_rr'; T5 = I + 'Tambourine 5 - Legacy/tamb3_rr'
BD = M + 'Bass Drum 1/BDrumNew_hit_'; RS = M + 'Snare Drum, Rope Tension/'; TM = M + 'Tom 1/'
WB = I + 'Woodblock/wood_click'; CJ = I + 'Cajon/Cajon_hit'; CB = I + 'Cowbells/Cowbell'; CL = I + 'Claps/'
SL = I + 'Slapstick/slapstick_'; GU = I + 'Guiro/Legacy/guiro_'; HH = I + 'Hi-Hat Cymbal/HiHat_'


def ripeti(f, tempi):
    return somma(*[np.concatenate([np.zeros(int(t * SR)), f(k) * v]) for k, (t, v) in enumerate(tempi)])


SUONI = {
    # Tamburi a cornice
    'tammorra.colpo': lambda: scalda(somma(c(FL + 'Hit_v3_rr2_Sum', 1, 0, .55), c(T5 + '3', .38, -6, .3), c(T5 + '1', .22, -8, .3, rit=.018)), 1.6),
    'tammorra.muto': lambda: somma(c(FL + 'HitMuted_v3_rr1_Sum', 1, 2, .22), c(T5 + '5', .3, -6, .16)),
    'tammorra.sonagli': lambda: somma(c(T5 + '4', 1, -6, .24), c(T5 + '2', .5, -8, .2, rit=.014)),
    'tamburello.basso': lambda: scalda(somma(c(FS + 'Hit_v3_rr2_Sum', 1, 1, .38), c(FL + 'Hit_v3_rr1_Sum', .5, 5, .25), c(T5 + '3', .3, 0, .2)), 1.6),
    'tamburello.acuto': lambda: somma(c(FS + 'HitMuted_v3_rr1_Sum', 1, 4, .16), c(T4 + '1', .45, -1, .16)),
    'tamburello.sonagli': lambda: somma(c(T5 + '4', 1, 0, .15), c(T4 + '3', .3, 0, .12, rit=.008)),
    'pandereta.colpo': lambda: somma(c(FS + 'Hit_v3_rr1_Sum', 1, 6, .26), c(T2 + 'Hit_v2_rr2_Mid', .7, 0, .26)),
    'pandereta.sonagli': lambda: c(T4 + '2', 1, 2, .17),
    'pandero.mano': lambda: corde(scalda(c(FL + 'Hit_v3_rr1_Sum', 1, 5, .42)), .4),
    'pandero.mazza': lambda: corde(somma(c(FL + 'HitMuted_v3_rr2_Sum', 1, 8, .22), c(TM + 'TomH_rimS_v4_rr1_Mid', .5, 0, .1)), .45),
    'bendir.dum': lambda: corde(scalda(c(FL + 'Hit_v3_rr2_Sum', 1, -1, .75)), .55),
    'bendir.tak': lambda: corde(c(FL + 'HitMuted_v3_rr1_Sum', 1, 5, .3, hp=160), .55),
    'daf.dum': lambda: scalda(somma(c(FL + 'Hit_v3_rr1_Sum', 1, 2, .55), c(I + 'Sleigh Bells/Sleighbells_Hit_rr1_Mid', .22, -5, .45, rit=.012)), 1.6),
    'daf.anelli': lambda: somma(c(I + 'Sleigh Bells/Sleighbells_Hit_rr2_Mid', 1, -5, .4), c(FL + 'HitMuted_v3_rr2_Sum', .35, 7, .1)),
    'riqq.dum': lambda: somma(c(FS + 'Hit_v3_rr2_Sum', 1, 4, .3), c(T4 + '1', .14, 1, .2)),
    'riqq.tek': lambda: somma(c(FS + 'HitMuted_v3_rr2_Sum', 1, 9, .12, hp=300), c(T4 + '4', .32, 2, .12)),
    'riqq.piattini': lambda: somma(c(T4 + '1', 1, 2, .24), c(I + 'Finger Cymbals/Fing_Cymb', .12, 3, .25)),
    'tar.dum': lambda: scalda(c(FL + 'Hit_v3_rr1_Sum', 1, 0, .8), 1.8),
    'tar.tak': lambda: c(FL + 'HitMuted_v3_rr1_Sum', 1, 7, .2, hp=220),
    'def.dum': lambda: somma(c(FS + 'Hit_v3_rr1_Sum', 1, -2, .42), c(T1 + 'Hit_v2_rr1_Mid', .3, -2, .3)),
    'def.sonagli': lambda: c(T1 + 'Hit_v2_rr1_Mid', 1, -2, .3),
    'mazhar.dum': lambda: scalda(somma(c(FL + 'Hit_v3_rr2_Sum', 1, -4, .75), c(T5 + '1', .4, -11, .45), c(T5 + '6', .3, -12, .4, rit=.02)), 1.8),
    'mazhar.piatti': lambda: somma(c(T5 + '3', 1, -11, .38), c(T5 + '7', .6, -9, .35, rit=.016)),
    # Tamburi a calice
    'darbuka.dum': lambda: scalda(c(DB + '1_hit_vl2_rr1', 1, 0, .7), 1.7),
    'darbuka.tek': lambda: c(DB + '2_hit_vl2_rr1', 1, 0, .28),
    'darbuka.ka': lambda: c(DB + '3_hit_vl2_rr1', 1, 0, .2, hp=300),
    'toubeleki.dum': lambda: scalda(c(DB + '1_hit_vl2_rr2', 1, 4, .55), 1.8),
    'toubeleki.tek': lambda: somma(c(DB + '2_hit_vl2_rr2', 1, 3, .22), c(CB + '2_Muted_v2_rr1_Mid', .1, 6, .08)),
    'derbouka.dum': lambda: scalda(c(DB + '1_hit_vl2_rr2', 1, -4, .8, lp=2600), 2),
    'derbouka.tek': lambda: c(DB + '4_hit_vl2_rr2', 1, -2, .26, hp=260),
    'tarija.dum': lambda: c(DB + '1_hit_vl2_rr1', 1, 9, .28),
    'tarija.tek': lambda: c(DB + '2_hit_vl2_rr2', 1, 8, .13, hp=500),
    # Tamburi a due pelli
    'davul.dum': lambda: scalda(somma(c(BD + 'v7_rr1_Sum', 1, 3, .8), c(TM + 'Mallet/TomH_HitM_v4_rr1_Mid', .7, -4, .35)), 2.6),
    'davul.verga': lambda: somma(c(RS + 'Low/RopeSnare_low_ns_Main_vl3_rr1', .7, 9, .16, hp=250), c(TM + 'TomH_rimS_v4_rr2_Mid', 1, 3, .1, hp=600)),
    'tamboril.colpo': lambda: c(RS + 'Hi/RopeSnare_hi_sn_Main_vl4_rr2', 1, 5, .32, hp=130),
    'tamboril.bordo': lambda: c(RS + 'RopeSnare_sidestick_Main_vl2_rr1', 1, 2, .12, hp=250),
    'tbal.dum': lambda: scalda(somma(c(TM + 'Mallet/TomH_HitM_v4_rr2_Mid', 1, -3, .5), c(BD + 'v5_rr1_Sum', .5, 4, .4)), 2.2),
    'tbal.tak': lambda: c(TM + 'Stick/TomH_HitS_v4_rr1_Mid', 1, 9, .2, hp=220),
    'grancassa.colpo': lambda: scalda(c(BD + 'v7_rr2_Sum', 1, 0, 1.1), 2.8),
    'grancassa.piatti': lambda: c(I + 'Clash Cymbals 1/cymbal_crash1_short1', 1, 0, .7, hp=250),
    # Tamburi a frizione
    'putipu.su': lambda: frizione(78, 128, .27, [(210, 5, 1), (520, 6, .5), (1150, 7, .16)]),
    'putipu.giu': lambda: frizione(104, 66, .30, [(180, 5, 1), (430, 6, .5), (980, 7, .12)]),
    'zambomba.su': lambda: frizione(62, 98, .36, [(150, 5, 1), (360, 6, .55), (820, 7, .14)], .5),
    'zambomba.giu': lambda: frizione(84, 54, .42, [(130, 5, 1), (320, 6, .55), (740, 7, .1)], .5),
    'cupacupa.su': lambda: frizione(92, 150, .20, [(280, 5, 1), (700, 6, .5), (1500, 7, .2)], .6),
    'cupacupa.giu': lambda: frizione(120, 80, .22, [(240, 5, 1), (600, 6, .5), (1300, 7, .16)], .6),
    'cuica.acuta': lambda: frizione(300, 520, .17, [(480, 4, 1), (1100, 6, .5), (2300, 7, .2)], .15),
    'cuica.grave': lambda: frizione(330, 215, .22, [(340, 4, 1), (800, 6, .5), (1800, 7, .2)], .15),
    # Legno, osso, ferro
    'nacchere.colpo': lambda: somma(c(WB + '2_mp', 1, 2, .09, hp=700), c(SL + 'quiet_rr1', .5, 4, .06)),
    'nacchere.trillo': lambda: ripeti(lambda k: c(WB + '2_mp', 1, 2 + (k % 2) * 1.2, .07, hp=700), [(0, .6), (.036, .65), (.072, .7), (.108, .8), (.15, 1)]),
    'cucchiai.colpo': lambda: somma(c(I + 'Claves/Legacy/claves_mf_3', .7, -7, .08), c(WB + '_f_rr1', 1, 7, .08)),
    'cucchiai.doppio': lambda: ripeti(lambda k: somma(c(I + 'Claves/Legacy/claves_mf_3', .7, -7 + k, .07), c(WB + '_f_rr2', 1, 7 + k, .07)), [(0, .7), (.062, 1)]),
    'qraqeb.aperte': lambda: ripeti(lambda k: somma(c(CB + '2_Muted_v3_rr1_Mid', 1, 3 + k, .2, hp=700), c(HH + 'HitC_v4_rr1_Mid', .35, -4, .12)), [(0, 1), (.013, .7)]),
    'qraqeb.chiuse': lambda: somma(c(CB + '1_Muted_v3_rr1_Mid', 1, 5, .07, hp=900), c(HH + 'HitC_v3_rr1_Mid', .5, -3, .06)),
    'zill.aperti': lambda: c(I + 'Finger Cymbals/Fing_Cymb', 1, 0, 1.1),
    'zill.chiusi': lambda: somma(c(I + 'Finger Cymbals/Fing_Cymb', 1, .3, .1), c(HH + 'HitC_v3_rr2_Mid', .4, 2, .05)),
    'marranzano.basso': lambda: lamella((420, 980), .42),
    'marranzano.alto': lambda: lamella((1900, 900), .36),
    'palmas.claras': lambda: scalda(somma(c(CL + 'SoloClap_vl4', 1, 1, .14, hp=400), c(CL + 'SoloClap_vl3', .8, 3, .12, hp=400, rit=.009)), 4),
    'palmas.sordas': lambda: scalda(c(CL + 'SoloClap_vl2', 1, -5, .14, lp=2600), 3),
    'taconeo.tacco': lambda: somma(c(CJ + '1_fff_rr1', 1, 2, .14), c(SL + 'rr1', .35, -5, .06)),
    'taconeo.punta': lambda: somma(c(CJ + '1_f_rr2', 1, 7, .09, hp=300), c(SL + 'quiet_rr2', .4, 2, .05)),
    'triccheballacche.colpo': lambda: somma(c(SL + 'rr3', 1, -4, .09, lp=5000), c(WB + '_f_rr1', .5, 0, .08), c(T5 + '5', .5, -2, .16)),
    'scetavajasse.striscio': lambda: somma(c(GU + 'short', 1, 0, .4), c(T5 + '6', .25, -3, .28, rit=.03)),
    'scetavajasse.colpo': lambda: somma(c(GU + 'short5', 1, 3, .16), c(T5 + '7', .35, -2, .14)),
    'setaccio.scossa': lambda: c(I + 'Shaker, Small/Mid_ShakerDouble_Down_rr2', 1, -6, .3, hp=400),
    'setaccio.colpo': lambda: somma(c(FS + 'HitMuted_v3_rr1_Sum', 1, 0, .1, hp=200), c(I + 'Shaker, Small/Mid_ShakerDouble_Down_rr1', .5, -4, .16, hp=500)),
    'cajon.basso': lambda: scalda(c(CJ + '3_f_rr1', 1, 0, .4), 2.4),
    'cajon.alto': lambda: c(CJ + '1_f_rr1', 1, 0, .24),
    'udu.otre': lambda: scalda(somma(otre(82, 128, .5), c(DB + '5_hit_vl2_rr1', .12, -3, .08)), 1.6),
    'udu.fianco': lambda: somma(c(DB + '3_hit_vl2_rr2', 1, 5, .1, hp=400), c(I + 'Slit Drum/LogDrumHi_MedM_v3_rr1_Sum', .3, 17, .12)),
    # Fuori dagli schemi
    'naqqara.grave': lambda: scalda(c(M + 'Bongos/BongoL_Hit1_v3_rr2_Mid', 1, -7, .36), 1.6),
    'naqqara.acuta': lambda: somma(c(M + 'Bongos/BongoH_Hit1_v3_rr1_Mid', 1, -3, .24), c(TM + 'TomH_rimS_v4_rr1_Mid', .2, 0, .06)),
    'botte.fondo': lambda: scalda(somma(c(CJ + '3_f_rr2', 1, -2, .5), c(TM + 'Mallet/TomH_HitM_v4_rr1_Mid', .7, -6, .4), c(WB + '_ff', .25, -9, .12)), 2.4),
    'botte.falce': lambda: c(I + 'Anvil/Anvil_Hit2_v3_rr1_Mid', 1, -5, .4, hp=600),
    'campanacci.gravi': lambda: ripeti(lambda k: somma(c(CB + '2_Normal_v3_rr1_Mid', 1, -8 + k * 3, .35), c(CB + '1_Hit_v4_rr1_Mid', .7, -5 - k * 2, .4)), [(0, 1), (.028, .6)]),
    'campanacci.acuti': lambda: ripeti(lambda k: c(CB + '1_Normal_v3_rr1_Mid', 1, k * 2.4 - 1, .28), [(0, 1), (.022, .6), (.05, .4)]),
}


def livella(x):
    """Porta tutti i colpi a un volume simile, pesando meno i bassi (la cassa di un telefono li perde)."""
    x = x - x.mean()
    x = x / abs(x).max()
    p = filtro(x, 'highpass', 180, 1)
    m = int(.05 * SR); e = np.sqrt(np.convolve(p ** 2, np.ones(m) / m, 'same').max())
    g = min(.22 / max(e, 1e-6), 2.2)
    x = x * g
    if abs(x).max() > .9: x = np.tanh(x / abs(x).max() * min(abs(x).max() / .9, 1.8)); x = x / abs(x).max() * .9
    coda = int(.012 * SR); x[-coda:] *= np.linspace(1, 0, coda)
    return x


if __name__ == '__main__':
    os.makedirs(QUI, exist_ok=True)
    for f in os.listdir(QUI): os.remove(os.path.join(QUI, f))
    for nome, fa in SUONI.items():
        x = np.concatenate([livella(fa()), np.zeros(int(.03 * SR))]).astype('<f4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '3',
                        os.path.join(QUI, nome + '.mp3')], input=x.tobytes(), check=True)
        p = filtro(x, 'highpass', 180, 1); m = 2205
        print(f'{nome:26s} {len(x)/SR:.2f}s picco {abs(x).max():.2f} forza {np.sqrt(np.convolve(p**2, np.ones(m)/m, "same").max()):.3f}')
    print(len(SUONI), 'suoni')
