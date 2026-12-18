"""Synthesise an original trap-style beat + sound effects for the video.

usage: python3 tools/audio.py <story_dir>   (reads build/sound.json, writes build/audio.wav)
Everything is generated from scratch with numpy (no samples).
"""
import json, os, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
STORY = sys.argv[1]
cue = json.load(open(os.path.join(STORY, 'build', 'sound.json')))
TOTAL = cue['total']
N = int((TOTAL + 0.6) * SR)
rng = np.random.default_rng(7)

music = np.zeros(N)
sfx = np.zeros(N)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def add(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf) or i + len(sig) <= 0:
        return
    j = min(len(buf), i + len(sig))
    buf[max(i, 0):j] += gain * sig[max(0, -i):j - i]


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'highpass', fs=SR, output='sos'), x)


def noise(dur):
    return rng.uniform(-1, 1, int(dur * SR))


def note(n):  # midi -> Hz
    return 440 * 2 ** ((n - 69) / 12)

# ---------------- instruments ----------------

def kick():
    t = t_(0.4)
    f = 45 + 110 * np.exp(-t * 35)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(2.2 * np.sin(ph) * np.exp(-t * 9))


def clap():
    s = np.zeros(int(0.25 * SR))
    for k, d in enumerate([0, 0.011, 0.022]):
        n = bp(noise(0.2), 900, 2600) * np.exp(-t_(0.2) * (40 if k < 2 else 16))
        add(s, n, d)
    return s * 1.6


def hat(open_=False):
    d = 0.18 if open_ else 0.045
    return hp(noise(d), 7000) * np.exp(-t_(d) * (18 if open_ else 90))


def bass808(freq, dur=0.55):
    t = t_(dur)
    f = freq * (1 + 0.6 * np.exp(-t * 40))
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, t * 200) * np.exp(-t * 2.4)
    return np.tanh(1.8 * np.sin(ph)) * env


def pad(freqs, dur):
    t = t_(dur)
    s = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ph = (t * f * (1 + det / 100 * 3)) % 1
            s += 2 * ph - 1
    s = lp(s / (len(freqs) * 3), 1100)
    env = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.2)
    return s * env


def pluck(freq, dur=0.35):
    t = t_(dur)
    s = np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2 * t) + 0.15 * np.sin(2 * np.pi * freq * 3 * t)
    return s * np.exp(-t * 9) * np.minimum(1, t * 400)

# ---------------- music ----------------
BPM = 140
STEP = 60 / BPM / 4
BAR = STEP * 16
chords = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]  # Am F Dm E
roots = [33, 29, 26, 28]
melody = [69, None, 76, None, 72, None, 71, None, 69, None, 76, None, 77, None, 76, 74]
music_end = TOTAL - 0.2
nbars = int(np.ceil(music_end / BAR))
duck = np.ones(N)
for b in range(nbars):
    t0 = b * BAR
    ci = b % 4
    add(music, pad([note(n) for n in chords[ci]], BAR + 0.15), t0, 0.22)
    for st in ([0, 7, 10] if b % 2 == 0 else [0, 3, 10, 13]):
        add(music, kick(), t0 + st * STEP, 0.85)
        add(music, bass808(note(roots[ci] + 12) if st != 13 else note(roots[ci] + 19)), t0 + st * STEP, 0.55)
        i = int((t0 + st * STEP) * SR)
        L = int(0.22 * SR)
        if i < N:
            seg = duck[i:i + L]
            seg *= 1 - 0.55 * np.exp(-np.arange(len(seg)) / SR * 14)
    add(music, clap(), t0 + 8 * STEP, 0.5)
    for st in range(0, 16, 2):
        add(music, hat(open_=(st == 14 and b % 2)), t0 + st * STEP, 0.22)
    if b % 4 == 3:  # hi-hat roll
        for k in range(12):
            add(music, hat(), t0 + 12 * STEP + k * STEP / 3, 0.15 + 0.01 * k)
    if b >= 2:
        for st, n in enumerate(melody):
            if n is not None:
                add(music, pluck(note(n + (0 if b % 8 < 4 else -2 if ci == 1 else 0))), t0 + st * STEP, 0.09)
music *= duck
# end: fade out last 0.6 s
fe = int((TOTAL - 0.6) * SR)
music[fe:] *= np.linspace(1, 0, N - fe) ** 2

# ---------------- sound effects ----------------

def whoosh(d=0.45, up=False):
    n = noise(d)
    lo = lp(n, 600)
    hi = bp(n, 1500, 6000)
    t = t_(d)
    k = t / d if up else 1 - t / d
    s = lo * (1 - k) + hi * k
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return s * env * 1.6


def impact():
    t = t_(0.9)
    f = 32 + 60 * np.exp(-t * 12)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5)
    crack = lp(noise(0.9), 3000) * np.exp(-t * 30)
    return np.tanh(1.6 * boom + 0.6 * crack)


def blip():
    t = t_(0.08)
    f = 900 + 600 * t / 0.08
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)


def tick():
    return bp(noise(0.02), 2500, 6000) * np.exp(-t_(0.02) * 200)


def beep():
    t = t_(0.11)
    return np.sign(np.sin(2 * np.pi * 1200 * t)) * 0.4 * np.minimum(1, (0.11 - t) * 100)


def knock():
    t = t_(0.15)
    return (np.sin(2 * np.pi * 180 * t) * np.exp(-t * 40) + lp(noise(0.15), 1500) * np.exp(-t * 60))


def thud():
    t = t_(0.25)
    return lp(noise(0.25), 400) * np.exp(-t * 20) * 2.5


def metal(base=523):
    t = t_(0.6)
    s = sum(np.sin(2 * np.pi * base * r * t) * a for r, a in [(1, 1), (2.27, .6), (3.36, .4), (4.9, .3)])
    return s * np.exp(-t * 7) * 0.5 + bp(noise(0.6), 3000, 8000) * np.exp(-t * 50)


def moto(d):
    t = t_(d)
    f = 70 + 70 * np.clip(t / 1.2, 0, 1) + 6 * np.sin(2 * np.pi * 7 * t)
    ph = (np.cumsum(f) / SR) % 1
    s = lp(2 * ph - 1, 900) + 0.3 * lp(noise(d), 700)
    env = np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3)
    return np.tanh(2 * s) * env


def siren(d):
    t = t_(d)
    f = 800 + 220 * np.sin(2 * np.pi * 1.4 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)


def water(d=1.4):
    t = t_(d)
    return bp(noise(d), 1500, 9000) * np.minimum(1, t / 0.15) * np.clip((d - t) / 0.6, 0, 1)


def rumble(d=2.0):
    t = t_(d)
    return lp(noise(d), 250) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * np.sin(np.pi * t / d) * 3


def cash():
    t = t_(0.6)
    return (np.sin(2 * np.pi * 2093 * t) + np.sin(2 * np.pi * 2637 * t) * (t > 0.08)) * np.exp(-t * 6) * 0.5 + metal(1200)[:len(t)] * 0.4


def zoom():
    t = t_(0.7)
    f = 900 * np.exp(-t * 3)
    ph = (np.cumsum(f) / SR) % 1
    return lp(2 * ph - 1, 3000) * np.exp(-t * 3) * 0.8


for e in cue['events']:
    ty, at, d = e['type'], e['t'], e.get('dur', 0) or 0
    if ty == 'hit':
        add(sfx, impact(), at, 0.9); add(sfx, whoosh(0.35, up=False), at, 0.4)
    elif ty in ('whoosh', 'whoosh_s'):
        add(sfx, whoosh(0.42), at - 0.15, 0.45)
    elif ty == 'impact':
        add(sfx, impact(), at, 0.75)
    elif ty in ('pop', 'blip'):
        add(sfx, blip(), at, 0.28 if ty == 'blip' else 0.4)
    elif ty == 'tickrun':
        for k in range(int((d or 1) / 0.07)):
            add(sfx, tick(), at + k * 0.07, 0.35)
    elif ty == 'beep':
        add(sfx, beep(), at, 0.25); add(sfx, beep(), at + 0.16, 0.25)
    elif ty == 'lock':
        add(sfx, metal(700), at + 0.2, 0.6); add(sfx, knock(), at + 0.2, 0.8)
    elif ty == 'splash':
        add(sfx, water(), at, 0.35)
    elif ty == 'roll':
        add(sfx, rumble(2.2), at - 0.2, 0.5)
    elif ty == 'cash':
        add(sfx, cash(), at + 0.1, 0.55)
    elif ty == 'build':
        for k in range(5):
            add(sfx, knock(), at + k * 0.2, 0.6)
    elif ty == 'dig':
        for k in range(4):
            add(sfx, thud(), at + k * 0.3, 0.6)
    elif ty == 'air':
        add(sfx, lp(noise(1.6), 2500) * np.sin(np.pi * t_(1.6) / 1.6), at, 0.25)
    elif ty == 'moto':
        add(sfx, moto(min(d, 6)), at, 0.45)
    elif ty == 'steps':
        for k in range(int(d / 0.3)):
            add(sfx, thud(), at + k * 0.3, 0.35)
    elif ty == 'crack':
        add(sfx, lp(noise(0.4), 2500) * np.exp(-t_(0.4) * 10), at - 0.1, 0.7); add(sfx, thud(), at, 0.8)
    elif ty == 'zoom':
        add(sfx, zoom(), at - 0.05, 0.7)
    elif ty == 'siren':
        add(sfx, siren(d), at, 0.18)
    elif ty == 'clank':
        add(sfx, metal(440), at, 0.8)
    elif ty == 'plane':
        add(sfx, whoosh(1.5, up=True), at, 0.5)
    elif ty == 'tap':
        add(sfx, blip(), at, 0.6); add(sfx, metal(1500), at + 0.1, 0.3)

# ---------------- voiceover (ElevenLabs clips, one per scene) ----------------
import subprocess
voice = np.zeros(N)
for sc in cue['scenes']:
    if not sc.get('vo'):
        continue
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(STORY, sc['vo']), '-af', 'atempo=%g' % cue.get('vo_speed', 1), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
    v = hp(v, 80)
    add(voice, v / max(1e-9, np.max(np.abs(v))) * 0.9, sc['start'] + cue.get('vo_off', 0.12))
has_voice = np.any(voice)
if has_voice:
    env = lp(np.abs(voice), 6, order=1)
    env = np.clip(env / (np.percentile(env[env > 1e-3], 60) + 1e-9), 0, 1)
    music *= 1 - 0.75 * env         # duck music under the voice
    sfx *= 1 - 0.35 * env           # and soften effects a bit
MUSIC = float(os.environ.get('MUSIC_GAIN', '0.28'))  # was 0.5 before 18.12.2026 (too loud)
mix = (MUSIC * music + 0.45 * sfx + 1.0 * voice) if has_voice else (0.55 * music + 0.75 * sfx)
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
mix /= max(1e-9, np.max(np.abs(mix))) / 0.95
st = np.stack([mix, mix], axis=1)
wavfile.write(os.path.join(STORY, 'build', 'audio.wav'), SR, (st * 32767).astype(np.int16))
print('audio seconds', len(mix) / SR)
