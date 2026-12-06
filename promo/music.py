"""Music of the cartoon, drawn from nothing: a swinging underwater tune for marimba, glockenspiel, soft pad, bass and shaker.
Original tune, no samples. Also the comedy noises (fx:) of the cartoon.
"""
import numpy as np

RATE = 44100
BPM, BEAT = 120, .5
SWING = .08                                           # the off-beat comes this much of a beat late


def mhz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def marimba(freq, dur=.55):
    t = np.arange(int(dur * RATE)) / RATE
    w = np.sin(6.2832 * freq * t) * np.exp(-t / .2) + .35 * np.sin(6.2832 * freq * 4 * t) * np.exp(-t / .035) + .12 * np.sin(6.2832 * freq * 10 * t) * np.exp(-t / .012)
    return (w * np.minimum(1, t / .002)).astype(np.float32)


def glock(freq, dur=1.1):
    t = np.arange(int(dur * RATE)) / RATE
    w = np.sin(6.2832 * freq * t) * np.exp(-t / .45) + .3 * np.sin(6.2832 * freq * 2.76 * t) * np.exp(-t / .12)
    return (w * np.minimum(1, t / .001)).astype(np.float32)


def pad(freqs, dur):
    t = np.arange(int(dur * RATE)) / RATE
    w = sum(np.sin(6.2832 * f * t + i) + .5 * np.sin(6.2832 * f * 2 * t + i * 2) for i, f in enumerate(freqs))
    env = np.minimum(1, t / .35) * np.minimum(1, (dur - t) / .45)
    return (w * env / len(freqs)).astype(np.float32)


def bass(freq, dur=.42):
    t = np.arange(int(dur * RATE)) / RATE
    w = np.sin(6.2832 * freq * t) + .4 * np.sin(6.2832 * freq * 2 * t) + .15 * np.sin(6.2832 * freq * 3 * t)
    return (w * np.minimum(1, t / .02) * np.minimum(1, (dur - t) / .08)).astype(np.float32)


def clap(rng):
    n = int(.11 * RATE)
    t = np.arange(n) / RATE
    x = rng.standard_normal(n).astype(np.float32)
    x = np.diff(x, prepend=0)
    env = np.exp(-t / .03) + .6 * np.exp(-np.maximum(0, t - .012) / .012) * (t > .012) + .5 * np.exp(-np.maximum(0, t - .024) / .012) * (t > .024)
    return x * env.astype(np.float32)


def shake(rng):
    n = int(.05 * RATE)
    x = np.diff(rng.standard_normal(n).astype(np.float32), prepend=0)
    return x * np.exp(-np.arange(n) / RATE / .012).astype(np.float32)


def woodblock(freq):
    t = np.arange(int(.09 * RATE)) / RATE
    return (np.sin(6.2832 * freq * t) * np.exp(-t / .018)).astype(np.float32)


def bubble(f0, dur=.07):
    t = np.arange(int(dur * RATE)) / RATE
    f = f0 * (1 + .9 * t / dur)
    return (np.sin(6.2832 * np.cumsum(f) / RATE) * np.minimum(1, t / .004) * np.minimum(1, (dur - t) / .015)).astype(np.float32)


CHORD = {'C': (60, 64, 67), 'Am': (57, 60, 64), 'F': (53, 57, 60), 'G': (55, 59, 62), 'Em': (52, 55, 59), 'G7': (55, 59, 65), 'Dm': (50, 53, 57)}
ROOT = {'C': 36, 'Am': 33, 'F': 29, 'G': 31, 'Em': 28, 'G7': 31, 'Dm': 26}

# bar: chord and the melody (beat, midi note)
A = [
    ('C', [(0, 72), (1, 76), (2, 79), (3, 76)]),
    ('Am', [(0, 69), (1, 72), (2, 76), (3, 72)]),
    ('F', [(0, 65), (1, 69), (2, 72), (3, 77)]),
    ('G', [(0, 74), (1, 71), (2, 67), (3, 71)]),
    ('C', [(0, 72), (1, 76), (2, 79), (3, 84)]),
    ('Am', [(0, 81), (1, 76), (2, 72), (3, 76)]),
    ('F', [(0, 77), (1, 72), (2, 69), (3, 72)]),
    ('G', [(0, 74), (1, 79), (2, 83), (3, 79)]),
]
B = [
    ('F', [(0, 81), (1, 77), (2, 72), (3, 77)]),
    ('G', [(0, 79), (1, 74), (2, 71), (3, 74)]),
    ('Em', [(0, 76), (1, 79), (2, 83), (3, 79)]),
    ('Am', [(0, 81), (1, 76), (2, 72), (3, 69)]),
    ('F', [(0, 77), (1, 81), (2, 84), (3, 81)]),
    ('G', [(0, 79), (1, 83), (2, 86), (3, 83)]),
    ('C', [(0, 84), (1, 79), (2, 76), (3, 72)]),
    ('G7', [(0, 74), (1, 79), (2, 83), (3, 86)]),
]
FORM = A + B + A


def music(total):
    n = int((total + 1) * RATE)
    left, right = np.zeros(n, np.float32), np.zeros(n, np.float32)
    rng = np.random.default_rng(11)

    def put(sound, at, gain, pan=0.0):
        i = int(at * RATE)
        if i >= n or i < 0:
            return
        s = sound[:n - i] * gain
        left[i:i + len(s)] += s * (1 - max(0.0, pan))
        right[i:i + len(s)] += s * (1 + min(0.0, pan))

    def when(bar_start, beat):                         # off-beats are swung
        whole = np.floor(beat)
        return bar_start + (beat + (SWING if abs(beat - whole - .5) < .01 else 0)) * BEAT

    # bubbles at the very start, the band comes in at once
    for k in range(9):
        put(bubble(500 + 90 * k), .1 + k * .16, .12, pan=-.3 + .07 * k)

    for b, (ch, tune) in enumerate(FORM):
        t0 = b * 2.0
        last = b == len(FORM) - 1
        put(pad([mhz(m) for m in CHORD[ch]], 2.1), t0, .05, pan=-.1)
        r = ROOT[ch]
        put(bass(mhz(r + 12)), t0, .2)
        if not last:
            put(bass(mhz(r + 19)), t0 + 2 * BEAT, .16)
        for beat, m in tune:
            at = when(t0, beat)
            put(marimba(mhz(m)), at, .25, pan=.2)
            if b >= 8:                                 # bells join later
                put(glock(mhz(m + 12)), at, .055, pan=.35)
        if b >= 4 and not last:
            for beat in (1, 3):
                put(clap(rng), t0 + beat * BEAT, .16, pan=.1)
        if b >= 2 and not last:
            for k in range(8):
                put(shake(rng), when(t0, k / 2), .06 if k % 2 else .035, pan=-.3)
        if b % 8 == 7:                                 # a run of bubbles before the next part
            for k in range(6):
                put(bubble(600 + 110 * k), t0 + 1.5 + k * .08, .1, pan=.2)
    # the last chord, held with bells
    t0 = (len(FORM) - 1) * 2.0
    for k, m in enumerate((72, 76, 79, 84, 88)):
        put(glock(mhz(m), 1.8), t0 + .5 + k * .07, .1)
    mix = np.stack([left, right])[:, :int(total * RATE)]
    return (mix / np.max(np.abs(mix))).astype(np.float32)


# ---------------------------------------------------------------- comedy noises
def glide(f0, f1, dur, shape=2.0, wave='sine', decay=None):
    t = np.arange(int(dur * RATE)) / RATE
    f = f0 + (f1 - f0) * (t / dur) ** shape
    ph = 6.2832 * np.cumsum(f) / RATE
    w = np.sin(ph) if wave == 'sine' else np.sign(np.sin(ph)) * .4 + np.sin(ph) * .6
    env = np.minimum(1, t / .004) * np.minimum(1, (dur - t) / .02)
    if decay:
        env = env * np.exp(-t / decay)
    return (w * env).astype(np.float32)


def noise_band(dur, f0, f1, seed=1, env_pow=1.0):
    rng = np.random.default_rng(seed)
    n = int(dur * RATE)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    t = np.arange(n) / RATE
    y1 = y2 = 0.0
    for i in range(n):                                 # a simple resonant filter that slides from f0 to f1
        w = 2 * np.sin(np.pi * (f0 + (f1 - f0) * t[i] / dur) / RATE)
        y1 += w * (x[i] - y2 - .9 * y1)
        y2 += w * y1
        out[i] = y1
    env = np.sin(np.pi * t / dur) ** env_pow
    return (out * env / np.max(np.abs(out) + 1e-6)).astype(np.float32)


def make_fx():
    fx = {}
    fx['whoosh'] = noise_band(.45, 500, 2600, 3) * .8
    fx['burst'] = noise_band(.5, 3400, 500, 4, .5) * .9
    fx['slideup'] = glide(380, 1500, .55, 1.3, 'square') * .3            # a slide whistle
    fx['slidedown'] = glide(1500, 300, .5, .8, 'square') * .3
    fx['bubbleup'] = np.concatenate([glide(300 + 170 * i, 700 + 170 * i, .06) * .7 for i in range(5)])
    fx['pop'] = np.concatenate([glide(900, 1400, .03), glide(1400, 500, .05, 1, decay=.03)]) * .8
    fx['chomp'] = np.concatenate([noise_band(.07, 2200, 1200, 10, .6) * .9, np.zeros(int(.08 * RATE), np.float32), noise_band(.07, 2000, 1000, 11, .6) * .9])
    fx['splash'] = noise_band(.36, 2600, 500, 7, .6) * .85
    fx['zoom'] = glide(300, 1000, .7, .8, 'square') * .22
    fx['sparkle'] = np.concatenate([glock(mhz(m), .5) for m in (84, 88, 91, 96)]) * .35
    return fx
