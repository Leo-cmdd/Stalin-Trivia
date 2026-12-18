import numpy as np, wave, functools
SR=44100; BPM=120; B=60/BPM; S16=B/4; DUR=33.0; SW=0.16  # swing: odd 16ths late by SW*S16
N=int(SR*DUR); rng=np.random.default_rng(3)
bus={k:np.zeros((N,2)) for k in ['drums','bass','gtr','keys','horns','fx']}
send=np.zeros((N,2))
def put(name,sig,t,pan=0.,g=1.,rev=0.):
    i=int(round(t*SR));
    if i>=N or i<0: return
    s=sig[:N-i]*g; l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    bus[name][i:i+len(s),0]+=s*l*1.414; bus[name][i:i+len(s),1]+=s*r*1.414
    if rev: send[i:i+len(s),0]+=s*l*rev; send[i:i+len(s),1]+=s*r*rev
def T(d): return np.arange(int(d*SR))/SR
def hz(n): return 440*2**((n-69)/12)
def svf(x,fc,q=0.7,mode='lp'):
    fc=np.broadcast_to(np.asarray(fc,float),x.shape); f=2*np.sin(np.pi*np.clip(fc,20,SR/6)/SR); d=1/q
    lp=bp=0.; out=np.empty_like(x)
    for i in range(len(x)):
        hp=x[i]-lp-d*bp; bp+=f[i]*hp; lp+=f[i]*bp
        out[i]=lp if mode=='lp' else (bp if mode=='bp' else hp)
    return out
def fftfilt(x,lo,hi):
    X=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/SR); X[(fr<lo)|(fr>hi)]=0; return np.fft.irfft(X,len(x))
def saw(f,t): return 2*((f*t)%1)-1
# ---------------- drums (precomputed)
t=T(.5); KICK=np.tanh(2.2*np.sin(2*np.pi*np.cumsum(48+110*np.exp(-t*32))/SR)*np.exp(-t*6.5))+fftfilt(rng.standard_normal(len(t)),1500,6000)*np.exp(-t*400)*.5
t=T(.35); SN=np.sin(2*np.pi*np.cumsum(180+60*np.exp(-t*40))/SR)*np.exp(-t*25)*.8+fftfilt(rng.standard_normal(len(t)),1200,9000)*np.exp(-t*13)*.9
t=T(.07); HAT=fftfilt(rng.standard_normal(len(t)),7000,16000)*np.exp(-t*60)
t=T(.45); OHAT=fftfilt(rng.standard_normal(len(t)),6500,16000)*np.exp(-t*7)
t=T(.12); SHK=fftfilt(rng.standard_normal(len(t)),5000,12000)*(np.minimum(1,t/.02))*np.exp(-t*35)
t=T(.25); CLP=sum(np.where(t>=d,np.exp(-(t-d)*(110 if d<.02 else 16)),0) for d in (0,.01,.02,.025))*fftfilt(rng.standard_normal(len(t)),900,5000)*.6
t=T(2.8); CRASH=fftfilt(rng.standard_normal(len(t)),3500,15000)*np.exp(-t*1.9)*.55
t=T(.9); TAMB=fftfilt(rng.standard_normal(len(t)),6000,14000)*np.exp(-t*18)*.6
def tom(f):
    t=T(.35); return np.sin(2*np.pi*np.cumsum(f*(1+.6*np.exp(-t*25)))/SR)*np.exp(-t*9)
TOMS=[tom(f) for f in (210,165,130,100)]
def qt(bar,q): return bar*4*B+q*S16+(SW*S16 if q%2 else 0)
def drums(bar,style='full'):
    for q in range(16):
        t=qt(bar,q)
        if style=='light':
            if q in (0,10): put('drums',KICK,t,0,.9)
            if q in (4,12): put('drums',SN,t,0,.55,.15)
            if q%2==0: put('drums',HAT,t,.3,.35)
            continue
        if style=='four':  # breakdown / build: four on the floor + claps
            if q%4==0: put('drums',KICK,t,0,1)
            if q in (4,12): put('drums',CLP,t,.1,1,.2)
            if q%4==2: put('drums',OHAT,t,.3,.35)
            continue
        if q%4==0 or (q==15 and bar%2): put('drums',KICK,t,0,1 if q%4==0 else .5)  # disco four-on-the-floor
        if q in (4,12): put('drums',SN,t,-.05,.95,.18); put('drums',CLP,t,.15,.45,.2)
        if q in (6,9,15): put('drums',SN,t,-.05,.13)
        if q%4==2: put('drums',OHAT,t,.3,.42)  # disco open hat on the off-beat
        else: put('drums',HAT,t,.3,.55 if q%4==2 else (.3 if q%2 else .42))
        put('drums',SHK,t,-.45,.18 if q%2 else .1)
        if q in (4,12): put('drums',TAMB,t+S16/2,-.6,.25,.1)
def fill(t0,n=8):
    for i in range(n): put('drums',TOMS[min(3,i*4//n)],t0+i*S16,(i/n-.5)*.8,.9,.15)
# ---------------- bass
@functools.lru_cache(None)
def bassnote(n,d,pop):
    t=T(d+.04); f=hz(n); x=.6*saw(f,t)+.4*np.sign(np.sin(2*np.pi*f*t))
    cut=(3200 if pop else 1500)*np.exp(-t*(9 if pop else 14))+180
    y=svf(x,cut,2.2 if pop else 1.4)+.5*np.sin(2*np.pi*f*t)
    env=np.minimum(1,t/.003)*np.clip((d+.04-t)/.04,0,1)*np.exp(-t*1.2)
    return np.tanh(1.5*y*env)
BASS=[[(0,2,40,0),(3,1,52,1),(4,1,40,0),(6,1,43,0),(7,1,45,0),(8,2,40,0),(10,1,50,1),(11,1,52,1),(12,1,40,0),(14,1,38,0),(15,1,39,0)],
      [(0,2,45,0),(3,1,57,1),(4,1,45,0),(6,1,48,0),(7,1,49,0),(8,2,45,0),(10,1,55,1),(11,1,57,1),(12,1,43,0),(13,1,45,0),(14,2,47,0)]]
def bass(bar,frm=0):
    for q,l,n,p in BASS[bar%2]:
        if q>=frm: put('bass',bassnote(n,round(l*S16*.85,4),p),qt(bar,q),0,.62)
# ---------------- wah guitar (chicken scratch)
@functools.lru_cache(None)
def scratch(chord,mute,wahup):
    d=.09 if mute else .22; t=T(d+.05); x=np.zeros(len(t))
    for n in chord:
        f=hz(n)
        for k in range(1,14):
            if f*k>9000: break
            x+=np.sin(2*np.pi*f*k*t+k*.7)/k*np.exp(-t*(6+k*k*(4 if mute else 1.2)))
    if mute: x=x*.4+fftfilt(rng.standard_normal(len(t)),1500,5000)*np.exp(-t*50)*.5
    wah=(500+1800*(t/(d+.05))) if wahup else (2300-1700*(t/(d+.05)))
    y=svf(x,wah,4.0,'bp'); return y*np.clip((d+.05-t)/.04,0,1)*np.minimum(1,t/.002)
GCH=[(64,67,71,74),(61,64,67,71)]
def gtr(bar):
    ch=GCH[bar%2]
    for q in range(16):
        acc=q in (2,6,10,13); put('gtr',scratch(ch,not acc,q%2==0),qt(bar,q),-.55,.55 if acc else .28,.08)
# ---------------- rhodes
@functools.lru_cache(None)
def ep(n,d):
    f=hz(n); t=T(d+.3); s=np.sin(2*np.pi*f*t+.8*np.exp(-t*5)*np.sin(2*np.pi*f*t))*np.exp(-t*1.6)+.2*np.sin(2*np.pi*f*7*t)*np.exp(-t*25)
    s*=1+.25*np.sin(2*np.pi*5*t); return s*np.clip((d+.3-t)/.25,0,1)*np.minimum(1,t/.003)
CH=[(52,62,66,67,71),(49,59,61,66,67)]   # Em9 voicing / A13
def keys(bar,g=.2):
    for q,l in [(0,3),(6,2),(10,2),(14,2)]:
        for i,n in enumerate(CH[bar%2]): put('keys',ep(n+12,round(l*S16*.9,4)),qt(bar,q),.45 if i%2 else -.2,g,.22)
# ---------------- horns
@functools.lru_cache(None)
def horn(n,d,bend):
    t=T(d+.1); f=hz(n)*2**((bend*np.exp(-t*20))/12)*(1+.005*np.sin(2*np.pi*5.5*t)*np.clip((t-.2)/.2,0,1))
    ph=np.cumsum(f)/SR; x=(2*(ph%1)-1)+(2*((ph*1.004)%1)-1)
    cut=600+3800*np.minimum(1,t/.05)*np.exp(-t*1.5)
    y=svf(x,cut,1.1); env=np.minimum(1,t/.02)*np.clip((d+.1-t)/.08,0,1)
    return np.tanh(y*env*.9)
def hit(t,notes,d=.2,g=.16,bend=-2):
    for i,n in enumerate(notes): put('horns',horn(n,round(d,4),bend),t,(i/(len(notes)-1 or 1)-.5)*.7,g,.25)
RIFF=[[(0,1,64),(1,1,67),(2,1,69),(3,1,70),(4,2,71),(7,1,74),(8,1,71),(10,2,69),(12,1,67),(13,3,64)],
      [(0,1,64),(1,1,67),(2,1,69),(3,1,70),(4,2,71),(7,1,74),(8,2,76),(11,1,74),(12,4,76)]]
def riff(bar,g=.13):
    for q,l,n in RIFF[bar%2]:
        for o,p in ((0,.25),(-12,-.25),(7,0) if False else (0,.25)):
            pass
        put('horns',horn(n,round(l*S16*.9,4),-1),qt(bar,q),.3,g,.22); put('horns',horn(n-12,round(l*S16*.9,4),-1),qt(bar,q),-.3,g*.8,.22)
def riser(t0,d):
    t=T(d); x=fftfilt(rng.standard_normal(len(t)),300,14000); y=svf(x,300+8000*(t/d)**2,3,'bp')*(t/d)**2
    put('fx',y,t0,0,.5,.3)
# ================= arrangement v4 (bars of 2 s) - continuous groove, no gaps
# 0-2 stage reveal: groove already rolling
put('drums',CRASH,0.0,.2,.7,.3); drums(0); bass(0); gtr(0); riser(0.5,1.5)
# 2-4 band close-ups: full band + keys
put('drums',CRASH,2.0,.2,.8,.3); hit(2.0,[52,64,71,76],.3,.14,-3)
drums(1); bass(1); gtr(1); keys(1,.15)
# 4-8 Leo dances: horn hook
put('drums',CRASH,4.0,.2,1,.3); hit(4.0,[52,64,71,76,79],.4,.17,-3)
for b in (2,3): drums(b); bass(b); gtr(b); keys(b); riff(b)
# 8-10 phone up: groove keeps going, riser + snare build into the montage
drums(4,'four'); bass(4); gtr(4); keys(4,.14); riser(8.6,1.4)
for i in range(8): put('drums',SN,9.0+i*.125,0,.25+.6*i/8,.1)
# 10-27 montage: full band, stabs on every other bar
for b in range(5,14):
    put('drums',CRASH,b*2.0,.2,1 if b in (5,8,10,13) else .45,.25)
    if b in (5,13): hit(b*2.0,[52,64,71,76,79],.4,.17,-3)
    drums(b); bass(b); gtr(b); keys(b,.17); riff(b,.12 if b%4 in (1,2) else .0)
    if b%4 in (3,0): hit(qt(b,0),[64,71,76],.15,.12); hit(qt(b,6),[66,73,78],.15,.1); hit(qt(b,10),[64,71,76],.15,.1)
fill(27.0,8)
# 28-31 end card: big groove, horn hook, final hit at 31.0
put('drums',CRASH,28.0,.2,1,.3); hit(28.0,[52,64,71,76,79],.4,.17,-3)
drums(14); bass(14); gtr(14); keys(14,.17); riff(14,.12)
for tq in (30.0,30.25,30.5): hit(tq,[67,71,76],.1,.13)
drums(15,'four')
put('drums',KICK,31.0,0,1.2); put('drums',CRASH,31.0,0,1.2,.4)
put('bass',bassnote(40,1.9,0),31.0,0,.7)
for n in CH[0]: put('keys',ep(n+12,1.8),31.0,0,.2,.3)
hit(31.0,[52,64,71,76,79,83],1.6,.15,-3)
# ================= mix
def ir(d=1.6):
    t=T(d); n=rng.standard_normal((len(t),2))*np.exp(-t*3.2)[:,None]
    n[:,0]=fftfilt(n[:,0],200,7000); n[:,1]=fftfilt(n[:,1],200,7000); return n*.06
def conv(x,h):
    L=len(x)+len(h); F=1<<(L-1).bit_length(); return np.fft.irfft(np.fft.rfft(x,F)*np.fft.rfft(h,F),F)[:len(x)]
h=ir(); rev=np.stack([conv(send[:,0],h[:,0]),conv(send[:,1],h[:,1])],1)
# kick sidechain pump on keys/gtr/horns
env=np.zeros(N)
for b in range(17):
    for q in range(0,16,4):
        i=int(qt(b,q)*SR); tt=T(.25); env[i:i+len(tt)]=np.maximum(env[i:i+len(tt)],np.exp(-tt*14)[:N-i])
duck=1-.35*env
mix=bus['drums']*1.0+bus['bass']*1.1+(bus['gtr']*.42+bus['keys']*.9+bus['horns']*2.4)*duck[:,None]+bus['fx']+rev*.6
np.save('music.npy',mix)
for k,v in list(bus.items())+[('rev',rev)]: print(k, round(float(np.sqrt((v[int(14*SR):int(22*SR)]**2).mean())),3))
print('peak',np.abs(mix).max())
