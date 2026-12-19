"""Hearthlight, original miniature in D major. All sources synthesized at 48 kHz."""
from pathlib import Path
import numpy as np, wave
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000
rng=np.random.default_rng(902)
t=np.arange(SR*15)/SR
out=np.zeros((len(t),2))
def place(a,x,p=0):
 i=round(a*SR);L=min(len(x),len(t)-i)
 out[i:i+L]+=x[:L,None]*np.sqrt([.5-p*.5,.5+p*.5])
def key(a,m,v,chime=False):
 f=440*2**((m-69)/12)
 u=t[:SR*4]
 z=2*np.pi*f*u
 tone=0
 for j,(k,g) in enumerate([(1,.84),(2.003,.34),(3.002,.124),(4.014,.064),(6.012,.035)] if not chime else [(1,1),(2.76,.22),(5.41,.06),(8.93,.04)]):
  tone+=g*(.72*np.sin(z*k)+.28*np.sin(z*k*1.0016))*np.exp(-u*(1.34+f*.0006+j*.85))
 place(a,tone*v*(1-np.exp(-u/(.004 if chime else .012))),min(.5,(m-60)/40))
for a,bass,voicing in [(.08,38,[54,57,64]),(1.92,35,[54,57,62]),(3.82,31,[50,59,64]),(5.5,38,[54,57,64]),(7.21,35,[54,57,62]),(8.94,31,[50,59,64]),(10.05,33,[52,55,62]),(13.56,38,[54,57,64,69])]:
 key(a,bass,.22)
 for j,n in enumerate(voicing):key(a+.13+j*.121,n,.104)
for a,n,g in [(.43,69,.22),(1.05,74,.23),(1.52,76,.17),(2.13,78,.22),(3.32,73,.145),(3.99,71,.22),(4.7,69,.174),(5.1,76,.15),(5.56,74,.21),(6.49,69,.175),(7.36,78,.22),(8.07,76,.16),(8.52,74,.182),(9.12,71,.183),(9.72,74,.133),(10.27,73,.15),(12.89,69,.12),(13.64,74,.223)]:
 key(a,n,g)
for a,n in [(2.18,90),(5.56,86),(7.4,90),(12.47,81),(13.68,86),(13.83,93)]:key(a,n,.048,True)
def noise(a,b,n):
 return sosfilt(butter(2,[a,b],fs=SR,btype='bandpass',output='sos'),rng.normal(size=n))
for side in [-1,1]:
 place(0,noise(64,560,len(t))*.036,side)
 # short pops and embers
 for i in range(117):
  u=t[:3600]
  place(rng.uniform(0,14.84),noise(830,5900,len(u))*np.exp(-u*rng.uniform(70,295))*rng.uniform(.003,.038),side*.79)
 # early reflections and diffuse tail
 u=t[:SR*2]
 h=noise(100,4300,len(u))*np.exp(-4.3*u)*(1-np.exp(-44*u))
 h[:1200]=0
 out[:,int(side>0)]+=fftconvolve(out.mean(axis=1),h/np.linalg.norm(h))[:len(t)]*.197
purr=(.57+.43*np.sin(2*np.pi*.83*t))*(.32+.68*np.sin(np.pi*25*t)**4)
place(0,(noise(70,335,len(t))*.06+.009*np.sin(2*np.pi*101*t))*purr*np.clip(t-6.4,0,1),.16)
out*=np.minimum(1,t/.08)[:,None]*np.clip((15-t)/1,0,1)[:,None]
out*=.68/np.max(abs(out))
Path('work').mkdir(exist_ok=True)
with wave.open('work/score.wav','wb') as f:
 f.setparams((2,2,SR,0,'NONE','NONE'))
 f.writeframes((out*32767).astype('<i2').tobytes())
