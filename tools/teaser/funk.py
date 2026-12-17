import numpy as np, wave
SR=44100; BPM=120; B=60/BPM; S16=B/4; DUR=30.0
N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(7)
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*SR); 
    if i>=N: return
    s=sig[:N-i]*g; L[i:i+len(s)]+=s*np.sqrt(.5-pan/2)*1.414/1.414; R[i:i+len(s)]+=s*np.sqrt(.5+pan/2)
def hz(n): return 440*2**((n-69)/12)
def tt(d): return np.arange(int(d*SR))/SR
# ---------- drums
def kick(g=1):
    t=tt(.45); f=45+90*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    s=np.sin(ph)*np.exp(-t*7)+.4*np.exp(-t*300)*rng.standard_normal(len(t))*.3
    return np.tanh(s*1.8)*g
def snare(g=1):
    t=tt(.3); n=rng.standard_normal(len(t)); n=np.diff(n,prepend=0)*.6+n*.4
    return (n*np.exp(-t*16)*.55+np.sin(2*np.pi*185*t)*np.exp(-t*30)*.6)*g
def clap(g=1):
    t=tt(.25); n=rng.standard_normal(len(t)); n=np.diff(n,prepend=0)
    env=np.zeros(len(t))
    for d in (0,.009,.018): env+=np.where(t>=d,np.exp(-(t-d)*90),0)
    env+=np.where(t>.024,np.exp(-(t-.024)*14),0)*.6
    return n*env*.35*g
def hat(g=1,op=False):
    t=tt(.4 if op else .06); n=rng.standard_normal(len(t)); n=np.diff(np.diff(n,prepend=0),prepend=0)*.13
    return n*np.exp(-t*(9 if op else 70))*g
def crash(g=1):
    t=tt(2.5); n=rng.standard_normal(len(t)); n=np.diff(n,prepend=0)
    return n*np.exp(-t*2.2)*.10*g
def tom(f,g=1):
    t=tt(.3); ff=f*(1+.5*np.exp(-t*30)); return np.sin(2*np.pi*np.cumsum(ff)/SR)*np.exp(-t*10)*g*.8
# ---------- tonal (additive)
def pluck(f,d,bright=1.0,decay=3.0,hk=18,g=1,saw=True):
    t=tt(d+.05); s=np.zeros(len(t))
    for k in range(1,hk+1):
        if f*k>12000: break
        a=(1/k if saw else (1/k if k%2 else 0))
        if a==0: continue
        s+=a*np.sin(2*np.pi*f*k*t+k)*np.exp(-t*(decay+bright*k*k*0.9))
    rel=np.clip((d+.05-t)/.05,0,1); return s*rel*np.minimum(1,t/.003)*g
def bassnote(n,d,pop=False):
    f=hz(n); return pluck(f,d,bright=6 if pop else 14,decay=2.5,hk=24,g=.9 if pop else .8)+.5*np.sin(2*np.pi*f*tt(d+.05))*np.exp(-tt(d+.05)*2)*np.clip((d+.05-tt(d+.05))/.05,0,1)
def ep(n,d,g=1):  # electric piano tine
    f=hz(n); t=tt(d+.25)
    s=np.sin(2*np.pi*f*t+ .9*np.exp(-t*6)*np.sin(2*np.pi*f*t))*np.exp(-t*2.2)+.25*np.sin(2*np.pi*f*7*t)*np.exp(-t*20)
    rel=np.clip((d+.25-t)/.2,0,1); return s*rel*np.minimum(1,t/.002)*g
def horn(n,d,g=1,vib=True,bend=0.0):
    t=tt(d+.08); f0=hz(n)
    f=f0*(1+(.006*np.sin(2*np.pi*5.5*t)*np.clip((t-.15)/.2,0,1) if vib else 0))*(2**((bend*np.exp(-t*18))/12))
    ph=2*np.pi*np.cumsum(f)/SR; s=np.zeros(len(t))
    att=np.minimum(1,t/.025); bri=np.minimum(1,t/.06)
    for k in range(1,16):
        if f0*k>9000: break
        s+=np.sin(k*ph)*(1/k**1.15)*(bri if k>3 else 1)
    rel=np.clip((d+.08-t)/.08,0,1); return np.tanh(s*1.3)*att*rel*g
# ---------- arrangement
def bar_t(b): return b*4*B
END=27.0
def drums(b, full=True, breakdown=False):
    t0=bar_t(b)
    for q in range(16):
        t=t0+q*S16
        if t>=END: return
        if breakdown:
            if q%4==0: add(kick(.9),t)
            if q in (4,12): add(clap(1.2),t,.1)
            if q%2==1: add(hat(.5),t,.4)
            continue
        if q in (0,6,10) or (q==15 and b%2==1): add(kick(1 if q in (0,10) else .8),t)
        if q in (4,12): add(snare(1),t,-.05); full and add(clap(.7),t,.15)
        if q in (7,9,14) and full: add(snare(.18),t,-.05)
        if q%2==0: add(hat(.55 if q%4 else .35),t,.35)
        else: add(hat(.3),t,.35)
        if q==14 and full: add(hat(.4,op=True),t,.35)
BASS=[ # (16th, len16, midi, pop) per 2-bar phrase: Em | A
 [(0,2,40,0),(3,1,52,1),(4,1,40,0),(6,1,43,0),(7,1,45,0),(8,2,40,0),(10,1,50,1),(11,1,52,1),(12,1,40,0),(14,1,38,0),(15,1,39,0)],
 [(0,2,45,0),(3,1,57,1),(4,1,45,0),(6,1,48,0),(7,1,49,0),(8,2,45,0),(10,1,55,1),(11,1,57,1),(12,1,43,0),(13,1,45,0),(14,2,47,0)]]
def bass(b,start16=0):
    for q,l,n,p in BASS[b%2]:
        if q<start16: continue
        t=bar_t(b)+q*S16
        if t<END: add(bassnote(n,l*S16*.9,p),t,0,1.0)
CH=[[64,67,71,74,78],[61,67,71,73,78]]  # Em9 (E G B D F#) / A13 (C# G B ... )
STAB=[(1,1),(3,1),(6,2),(10,1),(11,1),(14,2)]
def keys(b,g=.22):
    for q,l in STAB:
        t=bar_t(b)+q*S16
        if t>=END: return
        for n in CH[b%2]: add(ep(n,l*S16*.8,g),t,-.4)
SAX_PICK=[(8,1,71),(9,1,74),(10,1,76),(11,1,74),(12,4,76)]  # bar1 beats 3-4: B D E D E~
RIFF=[ # 2-bar sax riff (E minor pentatonic)
 [(0,2,76),(2,1,79),(3,1,76),(4,2,74),(6,1,71),(8,3,74),(11,1,76),(12,2,79),(14,2,81)],
 [(0,3,83),(3,1,81),(4,2,79),(6,2,76),(8,1,74),(9,1,76),(10,2,79),(12,4,76)]]
def sax(b,notes,g=.22):
    for q,l,n in notes:
        t=bar_t(b)+q*S16
        if t<END: add(horn(n,l*S16*.92,g,bend=-1.5 if l>=2 else 0),t,.25)
def hornhit(t,chord,d=.22,g=.12):
    for n in chord: add(horn(n,d,g,vib=False,bend=-2),t,(n%5-2)*.15)
# bar0 (0-2s): drums alone, with a tom fill on beat 4; bass from beat 3
drums(0,full=False)
for i,f in enumerate([180,150,120,95]): add(tom(f,.9),bar_t(0)+3*B+i*S16,(i-1.5)*.3)
bass(0,start16=8)
# bar1 (2-4): + keys; sax pickup on beats 3-4
drums(1,full=False); bass(1); keys(1); sax(1,SAX_PICK,.24)
# bars2-3 (4-8): DROP
add(crash(1.2),4.0); hornhit(4.0,[64,71,76,79],.35,.14)
for b in (2,3): drums(b); bass(b); keys(b)
sax(2,RIFF[0],.15); sax(3,RIFF[1],.15)
# bar4 (8-10): breakdown + riser + snare roll
drums(4,breakdown=True); bass(4); keys(4,.10)
t=tt(2.0); riser=rng.standard_normal(len(t)); riser=np.diff(riser,prepend=0)*(t/2)**2*.15
add(riser,8.0)
for i in range(16): add(snare(.2+.6*i/16),9.0+i*S16/2*2/2*1 if False else 9.0+i*(1.0/16),-.05)
# bars5-11 (10-24): montage, full band + sax
add(crash(1.3),10.0); hornhit(10.0,[64,71,76,79],.3,.14)
for b in range(5,12):
    drums(b); bass(b); keys(b); sax(b,RIFF[(b-5)%2],.17)
    if b in (7,9,11): add(crash(.6),bar_t(b))
for tt_ in (17.0,21.0): hornhit(tt_,[66,73,78],.15,.08)
# bars12-13 (24-27): finale, hits, ring out
add(crash(1.2),24.0); hornhit(24.0,[64,71,76,79],.3,.14)
drums(12); bass(12); keys(12); sax(12,RIFF[0],.17)
drums(13); bass(13); keys(13)
for i,tt_ in enumerate([26.0,26.25,26.5]): hornhit(tt_,[71,74,79],.12,.10)
# final hit at 27.0 rings out
add(kick(1.2),27.0); add(crash(1.5),27.0)
for n in [40,52]: add(bassnote(n,1.8),27.0,0,.8)
for n in [64,67,71,74,78,83]: add(ep(n,1.6,.16),27.0,-.3)
for n in [64,71,76,79,83]: add(horn(n,1.4,.11,bend=-2),27.0,(n%5-2)*.15)
# master
mix=np.stack([L,R],1)
mix=mix/np.max(np.abs(mix))*1.6; mix=np.tanh(mix)*.92
fade=np.clip((DUR-np.arange(N)/SR)/1.0,0,1); mix*=fade[:,None]
w=wave.open('funk.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print('ok')
