# music.npy (from funk4.py) -> track4.wav, 32.2 s, no voice-over
import numpy as np, wave
SR=44100; L=32.2
mix=np.load('music.npy'); N=int(L*SR); mix=mix[:N]
out=mix/np.percentile(np.abs(mix),99.9)*.85
out=np.tanh(out*1.3)*.95
t=np.arange(N)/SR; out*=np.clip(t/0.02,0,1)[:,None]*np.clip((L-t)/1.0,0,1)[:,None]
w=wave.open('track4.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
m=out.mean(1); print(' '.join(f'{np.sqrt((m[i*SR:(i+1)*SR]**2).mean()):.2f}' for i in range(32)))
