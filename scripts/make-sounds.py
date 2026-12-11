"""
Genera los efectos de sonido de Bora! (originales, sin licencias de terceros).
Uso: python3 scripts/make-sounds.py  → escribe assets/sounds/*.wav
"""
import math, os, random, struct, wave

RATE = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')

def note(freq, dur, vol=0.5, decay=6.0, harmonics=((1, 1.0), (2, 0.25), (3, 0.08)), attack=0.004, vibrato=0.0):
    n = int(RATE * dur)
    out = []
    for i in range(n):
        t = i / RATE
        env = min(1.0, t / attack) * math.exp(-decay * t)
        f = freq * (1 + vibrato * math.sin(2 * math.pi * 6 * t))
        s = sum(a * math.sin(2 * math.pi * f * h * t) for h, a in harmonics)
        out.append(vol * env * s)
    return out

def sweep(f0, f1, dur, vol=0.4, decay=10.0):
    n = int(RATE * dur); out = []; phase = 0.0
    for i in range(n):
        t = i / RATE
        f = f0 + (f1 - f0) * (i / n)
        phase += 2 * math.pi * f / RATE
        out.append(vol * min(1.0, t / 0.003) * math.exp(-decay * t) * math.sin(phase))
    return out

def mix(*tracks):
    """tracks: (offset_seconds, samples)"""
    length = max(int(o * RATE) + len(s) for o, s in tracks)
    buf = [0.0] * length
    for o, s in tracks:
        start = int(o * RATE)
        for i, v in enumerate(s):
            buf[start + i] += v
    return buf

def write(name, samples, gain=0.9):
    peak = max(1e-9, max(abs(x) for x in samples))
    scale = gain / peak if peak > gain else 1.0
    # pequeño fade-out para evitar clics
    fade = int(RATE * 0.01)
    for i in range(fade):
        samples[-1 - i] *= i / fade
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x * scale)) * 32767)) for x in samples))

C5, D5, E5, G5, A5 = 523.25, 587.33, 659.25, 783.99, 880.0
C6, E6, G6, C7 = 1046.5, 1318.5, 1568.0, 2093.0
bell = ((1, 1.0), (2, 0.35), (3, 0.12), (4.2, 0.05))
soft = ((1, 1.0), (2, 0.1))

# toque de botón: clic suave y corto
write('tap.wav', note(1400, 0.05, vol=0.25, decay=70, harmonics=soft), gain=0.35)

# acierto: "ding-ding" ascendente
write('correct.wav', mix((0, note(G5, 0.25, 0.45, 9, bell)), (0.09, note(C6, 0.55, 0.5, 6, bell))))

# error: dos notas graves y suaves hacia abajo (sin regaño)
write('wrong.wav', mix((0, note(330, 0.18, 0.4, 14, soft)), (0.11, note(262, 0.32, 0.4, 10, soft))), gain=0.55)

# pareja encontrada: "pop" burbuja
write('pop.wav', sweep(500, 1300, 0.09, 0.5, 25), gain=0.5)

# racha de aciertos: arpegio brillante
write('combo.wav', mix(*[(i * 0.055, note(f, 0.35, 0.35, 9, bell)) for i, f in enumerate([C6, E6, G6, C7])]), gain=0.6)

# lección completada: mini fanfarria
fan = [(0.0, note(C5, 0.3, 0.4, 7, bell)), (0.12, note(E5, 0.3, 0.4, 7, bell)), (0.24, note(G5, 0.3, 0.4, 7, bell))]
chord = [(0.38, note(f, 1.3, 0.3, 2.6, bell, vibrato=0.003)) for f in (C6, E6, G6)]
sparkle = [(0.5 + i * 0.07, note(random.Random(i).choice([C7, G6 * 2, E6 * 2]), 0.25, 0.12, 12, soft)) for i in range(6)]
write('complete.wav', mix(*fan, *chord, *sparkle), gain=0.75)

# desbloqueo / subir de nivel: barrido + campana
write('unlock.wav', mix((0, sweep(300, 1200, 0.35, 0.25, 4)), (0.28, note(C6, 0.7, 0.4, 5, bell)), (0.36, note(G6, 0.7, 0.3, 5, bell))), gain=0.7)

# página/tarjeta nueva: "whoosh" muy suave
rng = random.Random(7)
noise = [rng.uniform(-1, 1) * math.sin(math.pi * i / int(RATE * 0.18)) ** 2 * 0.15 for i in range(int(RATE * 0.18))]
smooth = []; prev = 0.0
for x in noise:
    prev = prev * 0.85 + x * 0.15
    smooth.append(prev)
write('whoosh.wav', smooth, gain=0.25)

print('ok', sorted(os.listdir(OUT)))
