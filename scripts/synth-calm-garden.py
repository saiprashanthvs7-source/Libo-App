# Synthesises assets/sounds/ambience/calm-garden.m4a (run from the repo root; needs numpy + ffmpeg).
import numpy as np, wave, subprocess
SR=32000; rng=np.random.default_rng(11)
L=36; N=L*SR; t=np.arange(N)/SR
def note(f): return 440*2**((f-69)/12)
# pad: 4 chords x 9 s, slow swell, detuned sines + 2nd/3rd harmonics, gentle
chords=[[48,55,64,71,74],[45,52,60,67,71],[41,48,57,64,69],[43,50,59,62,67]]
pad=np.zeros(N)
seg=9*SR
for k,ch in enumerate(chords):
    st=k*seg; n=seg+4*SR; tt=np.arange(n)/SR
    e=np.minimum(1,tt/3.0)*np.clip((n/SR-tt)/4.0,0,1)
    for m in ch:
        f=note(m)
        for d in (-0.12,0,0.12):
            v=(np.sin(2*np.pi*(f+d)*tt+rng.uniform(0,6))+0.25*np.sin(2*np.pi*2*(f+d)*tt)+0.08*np.sin(2*np.pi*3*f*tt))
            idx=(st+np.arange(n))%N
            np.add.at(pad,idx,v*e*0.06)
# slow breathing swell on pad
pad*=0.8+0.2*np.sin(2*np.pi*t/12)
# soft bell/kalimba notes from C major pentatonic, sparse
bell=np.zeros(N)
scale=[72,74,76,79,81,84,86]
times=np.sort(rng.uniform(0.5,L-0.5,22))
for tm in times:
    m=scale[rng.integers(len(scale))]; f=note(m)
    n=int(3.5*SR); tt=np.arange(n)/SR
    v=(np.sin(2*np.pi*f*tt)+0.35*np.sin(2*np.pi*f*2.01*tt)*np.exp(-tt*3)+0.12*np.sin(2*np.pi*f*3.98*tt)*np.exp(-tt*6))
    v*=np.exp(-tt/1.1)*np.minimum(1,tt/0.006)*rng.uniform(0.35,0.7)
    idx=(int(tm*SR)+np.arange(n))%N
    np.add.at(bell,idx,v*0.18)
# simple reverb: a few feedback-free echoes, circular so the loop stays seamless
def verb(x):
    y=x.copy()
    for d,g in ((0.113,0.35),(0.197,0.28),(0.311,0.22),(0.467,0.16),(0.71,0.1),(1.03,0.07)):
        y+=np.roll(x,int(d*SR))*g
    return y
mix=verb(pad*0.9+bell)
# soft air
air=np.cumsum(rng.standard_normal(N)); air-=np.convolve(air,np.ones(4000)/4000,'same'); air/=np.std(air)
mix+=air*0.006
# lowpass gently
k=np.exp(-np.arange(24)/6.0); k/=k.sum()
mix=np.convolve(np.concatenate([mix[-24:],mix]),k,'valid')[:N]
mix/=np.max(np.abs(mix))+1e-9; mix*=0.7
with wave.open('calm-garden.wav','wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','calm-garden.wav','-c:a','aac','-b:a','96k','assets/sounds/ambience/calm-garden.m4a'],check=True)
print('ok')
