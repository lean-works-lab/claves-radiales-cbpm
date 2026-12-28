# texturas del interior del casco: malla calada y tela azul marino
from PIL import Image
import numpy as np
n=256;ss=4;N=n*ss;y,x=np.mgrid[0:N,0:N]/N
c=8;r=8 # celdas ovaladas en filas alternadas
d=np.full((N,N),9.)
for k in(0,1):
    u=(x*c+k*.5)%1-.5;v=(y*r/2*1.0+k*.5)%1-.5;d=np.minimum(d,np.sqrt((u/.32)**2+(v/.32)**2))
a=(d>1).astype(float);h=np.sin((x*c*7+y*r*3)*2*np.pi)*np.sin(y*r*8*2*np.pi)
im=lambda q:np.asarray(Image.fromarray((np.clip(q,0,1)*255).astype('uint8')).resize((n,n),Image.LANCZOS))
g=im(.16+.09*h);Image.fromarray(np.dstack([g,g,np.clip(g*1.06,0,255).astype('uint8'),im(a)])).save('tx/red.png')
f=np.asarray(Image.open('tx/forro.png').convert('L')).astype(float);f=f/f.mean();Image.fromarray(np.clip(f[...,None]*np.array([70,72,84.]),0,255).astype('uint8')).save('tx/marino.png')
k=np.asarray(Image.open('tx/cuero.png').convert('L')).astype(float);rn=np.asarray(Image.fromarray((np.random.default_rng(4).random((32,32))*255).astype('uint8')).resize(k.shape[::-1],Image.BICUBIC))/255.
Image.fromarray(np.clip((k/k.mean()*(60+10*(rn-.5)))[...,None]*np.array([1,.985,.97]),0,255).astype('uint8')).save('tx/gamuza.png')
