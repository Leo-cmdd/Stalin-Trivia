import numpy as np, wave
SR=44100
mix=np.load('music.npy'); N=len(mix)
def rd(f):
    w=wave.open(f); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32767
    if w.getnchannels()==2: a=a.reshape(-1,2).mean(1)
    assert w.getframerate()==SR; return a
vo=np.zeros(N)
for f,t in [('vo1-f.wav',.25),('vo2-t.wav',5.72),('vo3-t.wav',10.15),('vo4-t.wav',26.2)]:
    a=rd(f); a=a/np.abs(a).max(); i=int(t*SR); vo[i:i+len(a)]+=a[:N-i]
# slapback echo on VO
ech=np.zeros(N); d=int(.18*SR); ech[d:]=vo[:-d]*.22; d2=int(.36*SR); ech[d2:]+=vo[:-d2]*.08
vom=vo+ech
# ducking envelope from VO
k=int(.03*SR); e=np.convolve(np.abs(vo),np.ones(k)/k,'same'); e=np.clip(e*6,0,1)
sm=np.zeros(N); a=0
att=1-np.exp(-1/(.01*SR)); rel=1-np.exp(-1/(.25*SR))
for i in range(0,N,64):
    x=e[i]; a+= (x-a)*(1-(1-(att if x>a else rel))**64); sm[i:i+64]=a
music=mix/np.percentile(np.abs(mix),99.9)*.8
out=music*(1-.55*sm)[:,None]+vom[:,None]*.75
out=np.tanh(out*1.25)*.95
fade=np.clip((N/SR-np.arange(N)/SR)/1.2,0,1); out*=fade[:,None]
w=wave.open('track.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
m=out.mean(1); print(' '.join(f'{np.sqrt((m[i*SR:(i+1)*SR]**2).mean()):.2f}' for i in range(32)))
