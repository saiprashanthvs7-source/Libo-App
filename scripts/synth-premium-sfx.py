"""Soft, premium-feeling UI sounds for the whole app (run from the repo root).

Ranked by how often they play: type-tick (every typed line), success-chime (4 screens),
tick (counting and checklists, 3 screens), heart-pop (3 screens), then paw-unlock,
soft-bell (end of Me time) and glow-1..8 (one rising bell per lit minute).
All are warm, rounded and quiet: sine-based tones with soft attacks and a small room."""
import numpy as np, wave, os
SR = 44100
OUT = 'assets/sounds/sfx'

def save(name, x, peak=0.6):
    x = np.asarray(x, dtype=np.float64)
    # gentle fade at the very end so nothing clicks
    n = min(len(x), int(0.03 * SR)); x[-n:] *= np.linspace(1, 0, n)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((x * 32767).astype('<i2').tobytes())

def room(x, mix=0.28):
    """A small soft room: a handful of decaying echoes, then a light lowpass."""
    y = x.copy()
    for d, g in ((0.023, .5), (0.041, .42), (0.067, .34), (0.097, .27), (0.131, .2), (0.173, .14), (0.229, .1), (0.31, .06)):
        k = int(d * SR); y[k:] += x[:-k] * g * mix * 2
    k = np.exp(-np.arange(12) / 3.0); k /= k.sum()
    return np.convolve(y, k, 'same')

def bell(f, dur=1.6, bright=1.0):
    t = np.arange(int(dur * SR)) / SR
    att = np.minimum(1, t / 0.004)
    # warm fundamental, a soft octave, and two inharmonic glassy partials that die fast
    x = (np.sin(2*np.pi*f*t) * np.exp(-t/0.9)
         + 0.35*np.sin(2*np.pi*2*f*t) * np.exp(-t/0.45)
         + 0.18*bright*np.sin(2*np.pi*2.76*f*t) * np.exp(-t/0.18)
         + 0.08*bright*np.sin(2*np.pi*5.4*f*t) * np.exp(-t/0.06))
    return x * att

note = lambda m: 440 * 2 ** ((m - 69) / 12)
scale = [72, 74, 76, 79, 81, 84, 86, 88]   # C major pentatonic, rising
for i, m in enumerate(scale):
    save(f'glow-{i+1}', room(np.concatenate([bell(note(m), 1.4, 0.8), np.zeros(int(0.35*SR))])), 0.42)

t = np.arange(int(3.2 * SR)) / SR
chord = sum(bell(note(m), 3.2, 0.6) * a for m, a in ((67, .8), (72, 1.0), (76, .7), (84, .35)))
shimmer = sum(np.sin(2*np.pi*note(m)*t) * np.exp(-t/1.6) * np.minimum(1, t/0.25) * 0.05 for m in (88, 91))
save('success-chime', room(chord + shimmer, 0.35), 0.55)

# tick: a quiet wooden tock (counting, checklist rows)
tt = np.arange(int(0.12 * SR)) / SR
tock = (np.sin(2*np.pi*620*tt) * np.exp(-tt/0.014) + 0.35*np.sin(2*np.pi*1240*tt) * np.exp(-tt/0.006))
save('tick', room(tock, 0.15), 0.32)

# type-tick: a soft felt key, barely there, for typed text
tt = np.arange(int(0.06 * SR)) / SR
rng = np.random.default_rng(3)
felt = np.sin(2*np.pi*1800*tt) * np.exp(-tt/0.004) * 0.5 + rng.standard_normal(len(tt)) * np.exp(-tt/0.002) * 0.25
k = np.exp(-np.arange(20) / 5.0); k /= k.sum()
save('type-tick', np.convolve(felt, k, 'same'), 0.22)

# heart-pop: a round bubble with a quick downward glide and a tiny bell on top
tt = np.arange(int(0.35 * SR)) / SR
f = 900 * np.exp(-tt * 9) + 420
pop = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt/0.07) * np.minimum(1, tt/0.003)
pop += 0.25 * bell(note(88), 0.35, 0.4)[:len(tt)]
save('heart-pop', room(pop, 0.2), 0.45)

# paw-unlock: a quick rising sparkle into a warm bell chord
parts = []
for i, m in enumerate((79, 84, 88, 91)):
    x = np.zeros(int(1.9 * SR)); b = bell(note(m), 1.9 - i * 0.07, 0.9) * (0.5 + i * 0.12)
    st = int(i * 0.07 * SR); x[st:st + len(b)] += b[:len(x) - st]; parts.append(x)
lift = sum(parts) + sum(bell(note(m), 1.9, 0.5) * 0.6 for m in (60, 67, 72))
save('paw-unlock', room(lift, 0.35), 0.6)

# soft-bell: end of Me time, a singing-bowl bell that blooms slowly
tt = np.arange(int(4.5 * SR)) / SR
bowl = sum(a * np.sin(2*np.pi*fq*tt + 0.3*np.sin(2*np.pi*0.9*tt)) * np.exp(-tt/d)
           for fq, a, d in ((note(69), 1, 2.2), (note(69) * 2.71, .35, 1.2), (note(69) * 5.1, .12, .5)))
bowl *= np.minimum(1, tt / 0.02)
save('soft-bell', room(bowl, 0.3), 0.5)
print('ok')
