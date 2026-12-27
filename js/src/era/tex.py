import numpy as np, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
O='tx/'; rng=np.random.default_rng(4); random.seed(4)
src='../../../fonts/archivo.woff2'
ax={a.axisTag:(a.minValue,a.maxValue) for a in TTFont(src)['fvar'].axes};print(ax)
def mk(n,wg,wd):
    f=TTFont(src); loc={}
    if 'wght' in ax: loc['wght']=min(max(wg,ax['wght'][0]),ax['wght'][1])
    if 'wdth' in ax: loc['wdth']=min(max(wd,ax['wdth'][0]),ax['wdth'][1])
    f=inst(f,loc); f.flavor=None; f.save(n)
mk('w.ttf',800,125); mk('b.ttf',900,100); mk('n.ttf',600,100)
F=lambda n,s:ImageFont.truetype(n,s)
def txt(s,font,size,col,sk=0,sp=0):
    f=F(font,size); w=int(sum(f.getlength(c)+sp for c in s))+size; im=Image.new('RGBA',(w+size,int(size*1.5)),col[:3]+(0,)); d=ImageDraw.Draw(im); x=size//2
    for c in s: d.text((x,size*.15),c,font=f,fill=col); x+=f.getlength(c)+sp
    if sk: im=im.transform(im.size,Image.AFFINE,(1,sk,-sk*size*.8,0,1,0),Image.BICUBIC)
    return im.crop(im.getbbox())
def logo(h,col):  # signo Scott: dos escuadras trabadas, inclinadas
    k=4;H=h*k;W=int(H*1.35);im=Image.new('RGBA',(W+H,H),col[:3]+(0,));d=ImageDraw.Draw(im);t=.27*H
    d.polygon([(0,0),(W,0),(W,t),(t,t),(t,H*.72),(0,H*.72)],fill=col); d.polygon([(W,H),(W*.24,H),(W*.24,H-t),(W-t,H-t),(W-t,H*.28+0*t),(W,H*.28)],fill=col)
    im2=Image.new('RGBA',(W+H,H),col[:3]+(0,));im2.paste(im,(0,0));im2=im2.transform(im2.size,Image.AFFINE,(1,.28,-.28*H,0,1,0),Image.BICUBIC)
    im2=im2.crop(im2.getbbox());return im2.resize((im2.width//k,im2.height//k),Image.LANCZOS)
def scott(h,col,cl=None):
    a=logo(h,cl or col);b=txt('SCOTT','w.ttf',int(h*1.32),col,.2,h*.04);b=b.resize((int(b.width*h/b.height*.98),h),Image.LANCZOS)
    im=Image.new('RGBA',(a.width+b.width+int(h*.3),h),col[:3]+(0,));im.paste(a,(0,0));im.paste(b,(a.width+int(h*.3),0));return im
def m3(h,col):
    a=txt('3M','b.ttf',h*2,col,0,-h*.1);return a.resize((int(h*1.75),h),Image.LANCZOS)
def put(bg,im,cx,cy): bg.paste(im,(int(cx-im.width/2),int(cy-im.height/2)),im)
def save(im,n,q=86): im.save(O+n+'.png')
def normal(h,s): 
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*s;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*s;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    return Image.fromarray(((n*.5+.5)*255).astype('uint8'))
# ---- cilindro 5.5: fibra a la vista, franja roja, etiqueta crema
W,H=2048,1536
im=Image.new('RGB',(W,H),(150,151,148));lay=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(lay)
for i in range(5200):
    x=random.uniform(-200,W+200);L=random.uniform(120,620);y=random.uniform(-100,H);s=random.choice([-1,1])*random.uniform(.16,.34);c=random.choice([(236,237,233),(205,206,203),(88,90,88),(58,60,60)]);a=random.randint(16,58)
    d.line([(x,y),(x+s*L,y+L)],fill=c+(a,),width=random.choice([1,2,2,3,4]))
    if x<200:d.line([(x+W,y),(x+W+s*L,y+L)],fill=c+(a,),width=2)
im.paste(lay,(0,0),lay)
lay=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(lay)
# vueltas circunferenciales en la parte recta y fibra más oscura en los domos
for y in range(0,H):
    v=y/H; 
    if .15<v<.86: d.line([(0,y),(W,y)],fill=(random.choice([(230,231,228),(175,176,174),(120,121,120)]))+(random.randint(0,46),))
im.paste(lay,(0,0),lay)
A=np.asarray(im).astype(float);v=np.arange(H)/H;dome=np.clip((.15-v)/.15,0,1)+np.clip((v-.85)/.15,0,1);streak=rng.random((H//48+1,W//5+1));streak=np.asarray(Image.fromarray((streak*255).astype('uint8')).resize((W,H),Image.BICUBIC))/255.
A=A*(1-dome[:,None,None]*(.25+.5*(streak[:,:,None]>.5)*1))*(.9+.2*streak[:,:,None]);im=Image.fromarray(np.clip(A,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))
d=ImageDraw.Draw(im)
Y=lambda v:int(v*H)
d.rectangle([0,Y(.165),W,Y(.245)],fill=(196,28,36));d.rectangle([0,Y(.245),W,Y(.405)],fill=(236,229,196));d.rectangle([0,Y(.405),W,Y(.418)],fill=(196,28,36))
for k in range(5):
    cx=W*(k+.5)/5;put(im,txt('5.5','b.ttf',74,(255,255,255,255),.12),cx+W/10,Y(.205))
for k in range(4):
    cx=W*(k+.5)/4;put(im,m3(78,(205,24,32,255)),cx,Y(.297));put(im,scott(38,(28,28,30,255),(205,24,32,255)),cx,Y(.37))
# etiqueta de datos (texto ilegible a propósito, solo la forma)
def menudo(im,x,y,w,n,lh,c,al=1):
    d=ImageDraw.Draw(im)
    for i in range(n):
        xx=x
        while xx<x+w*(1 if i%6!=5 else .5):
            l=random.randint(int(lh*.8),int(lh*3));d.rectangle([xx,y+i*lh,min(xx+l,x+w),y+i*lh+max(1,lh*.42)],fill=c);xx+=l+lh*.6
for k in range(2):
    x=int(W*(.11+k*.5));d.rectangle([x,Y(.565),x+430,Y(.70)],fill=(233,229,212));put(im,txt('5500 PSI','b.ttf',44,(28,28,30,255)),x+130,Y(.587)); menudo(im,x+16,Y(.622),390,9,12,(70,70,70))
save(im,'cil')
# ---- telas
n=256;yy,xx=np.mgrid[0:n,0:n];c=8
warp=((xx//c+yy//c)%2==0);h=np.where(warp,np.sin((xx%c+.5)/c*np.pi),np.sin((yy%c+.5)/c*np.pi));save(normal(h+rng.random((n,n))*.12,1.0),'cord_n')
# cinta: acanalado en diagonal corta, como tejido de arnés
p=16;h=np.abs(np.sin((yy+np.abs((xx%32)-16)*.7)*np.pi/p))**.6*np.where(np.abs((xx%32)-16)<15,1,.4);save(normal(h+rng.random((n,n))*.1,1.6),'web_n')
def tejido(im,amp=16):
    A=np.asarray(im.convert('RGB')).astype(int);h,w=A.shape[:2];y,x=np.mgrid[0:h,0:w];t=np.where((x//3+y//3)%2==0,1,-1)*amp*.35+rng.normal(0,amp*.45,(h,w));return Image.fromarray(np.clip(A+t[:,:,None],0,255).astype('uint8'))
cord=tejido(Image.new('RGB',(128,128),(50,50,52)),10);save(cord,'cord')
save(tejido(Image.new('RGB',(128,128),(44,44,47)),14),'webk')
# cinta gris azulada con bordes rojos y cadena reflectante al centro
im=Image.new('RGB',(128,128),(52,57,68));d=ImageDraw.Draw(im)
for x0,x1,c in[(0,7,(44,47,56)),(14,27,(186,38,44)),(100,113,(186,38,44)),(50,78,(38,41,48))]: d.rectangle([x0,0,x1,128],fill=c)
im=tejido(im,20);d=ImageDraw.Draw(im)
for y in range(0,128,16): d.rounded_rectangle([54,y+2,74,y+13],3,fill=(222,224,226)); d.line([(64,y+3),(64,y+12)],fill=(150,152,156),width=2)
save(im,'webr')
# ---- almohadillas: 3M | SCOTT y franja reflectante naranja por el borde interior
def pad(lado):
    im=tejido(Image.new('RGB',(384,1152),(52,52,54)),12);d=ImageDraw.Draw(im);x0=292 if lado=='i' else 16
    lay=Image.new('RGB',im.size);ld=ImageDraw.Draw(lay);ld.rectangle([x0,60,x0+76,1100],fill=(236,66,38));m=Image.new('L',im.size,0);ImageDraw.Draw(m).rectangle([x0,60,x0+76,1100],fill=255)
    im.paste(lay,(0,0),m);d=ImageDraw.Draw(im)
    for y in range(60,1100,9): d.line([(x0,y),(x0+76,y+4)],fill=(246,92,62),width=1)
    d.rectangle([x0-3,57,x0+79,1103],outline=(24,24,27),width=3)
    cx=150 if lado=='i' else 234;g=(226,227,229,255)
    a=m3(150,g).rotate(-90,expand=1,resample=Image.BICUBIC);put(im,a,cx,250);d.line([(cx-85,440),(cx+85,440)],fill=g,width=4);put(im,scott(66,g).rotate(-90,expand=1,resample=Image.BICUBIC),cx,770)
    for x in(6,377): 
        for y in range(4,1152,14): d.line([(x,y),(x,y+8)],fill=(92,93,98),width=2)
    return im
save(pad('i'),'pad_i');save(pad('d'),'pad_d')
# ---- distintivo con la X
im=tejido(Image.new('RGB',(512,512),(46,46,48)),12);d=ImageDraw.Draw(im)
def cruz(w,c): 
    for a in((0,0,512,512),(512,0,0,512)): pass
    P=lambda q:d.polygon(q,fill=c)
    P([(20-w,20),(130+w,20),(256+w*.4,190-w),(382-w,20),(492+w,20),(360+w,256),(492+w,492),(382-w,492),(256,322+w),(130+w,492),(20-w,492),(152-w,256)])
cruz(8,(225,226,228));cruz(-6,(226,52,34));d.ellipse([140,140,372,372],fill=(40,41,45));put(im,logo(120,(226,227,229,255)),256,246)
put(im,txt('AIR-PAK','w.ttf',44,(235,235,236,255),.15),256,440);save(im.resize((384,384),Image.LANCZOS),'badge')
# ---- dial del medidor remoto (se lee desde arriba, por eso va girado en la pieza)
S=1024;im=Image.new('RGB',(S,S),(18,18,19));d=ImageDraw.Draw(im);cx,cy,R0,R1=512,900,250,830;a0,a1=-124,-56
d.pieslice([cx-R1,cy-R1,cx+R1,cy+R1],a0,a1,fill=(236,238,226));d.pieslice([cx-R1,cy-R1,cx+R1,cy+R1],a0,a0+68*.33,fill=(214,45,38));d.pieslice([cx-R1,cy-R1,cx+R1,cy+R1],a1-68*.2,a1,fill=(50,150,84));d.pieslice([cx-R1+95,cy-R1+95,cx+R1-95,cy+R1-95],a0,a1,fill=(236,238,226))
for k in range(12):
    a=math.radians(a0+68*k/11);r=R1-(120 if k%2==0 else 95);d.line([(cx+R1*math.cos(a),cy+R1*math.sin(a)),(cx+r*math.cos(a),cy+r*math.sin(a))],fill=(20,20,20),width=9)
for t in(10,20,30,40):
    a=math.radians(a0+68*t/55);i=txt(str(t),'b.ttf',66,(20,20,20,255)).rotate(-(math.degrees(a)+90),expand=1,resample=Image.BICUBIC);put(im,i,cx+(R1-165)*math.cos(a),cy+(R1-165)*math.sin(a))
for s,y in(('5500 PSI',520),('AIR SUPPLY',575),('PSI × 100',630)): put(im,txt(s,'b.ttf',40,(20,20,20,255)),cx,y)
a=math.radians(a0+68*.86);p=(cx+(R1-70)*math.cos(a),cy+(R1-70)*math.sin(a));q=(math.sin(a)*13,-math.cos(a)*13);d.polygon([(cx+q[0],cy-150+q[1]),(cx-q[0],cy-150-q[1]),p],fill=(12,12,12))
im=im.crop((40,60,984,1004-60));print('dial',im.size);save(im.resize((512,480),Image.LANCZOS).rotate(180),'dial')
# ---- frente del regulador, etiqueta del reductor, etiquetas del bastidor, medidor del cilindro
im=Image.new('RGB',(256,256),(222,50,30));put(im,logo(78,(240,240,240,255)),128,116);put(im,txt('CBRN','w.ttf',22,(240,240,240,255),0,3),128,200);save(im,'reg')
im=Image.new('RGB',(512,112),(16,16,17));put(im,scott(38,(238,238,238,255),(214,40,36,255)),176,56);put(im,txt('5.5','b.ttf',72,(238,238,238,255),.12),430,56);save(im,'red')
im=Image.new('RGB',(512,640),(30,30,32));d=ImageDraw.Draw(im);w=(224,225,226)
d.rounded_rectangle([20,16,240,92],8,fill=w);put(im,txt('NIOSH','b.ttf',36,(20,20,20,255),.12),130,40);menudo(im,40,66,180,2,10,(80,80,80))
put(im,txt('PAK-ALERT 30 SEC','w.ttf',18,w+(255,)),132,130);put(im,txt('WARNING','b.ttf',30,w+(255,)),132,166);menudo(im,24,192,216,30,14,(150,151,154))
d.rectangle([268,16,494,300],outline=(150,150,152),width=2);put(im,txt('NIOSH','b.ttf',30,w+(255,),.12),381,42);menudo(im,280,72,200,16,14,(150,151,154));menudo(im,268,320,226,21,14,(140,141,144));save(im,'niosh')
im=Image.new('RGB',(256,96),(232,233,228));d=ImageDraw.Draw(im)
for k in range(17): d.line([(20+k*13.5,10),(20+k*13.5,40 if k%4==0 else 26)],fill=(20,20,20),width=3)
d.rectangle([20,46,90,60],fill=(210,45,38));d.rectangle([180,46,236,60],fill=(50,150,84));put(im,txt('PSI × 1000','b.ttf',22,(20,20,20,255)),128,78);d.polygon([(204,6),(212,6),(208,62)],fill=(200,30,30));save(im,'gau')
# ---- malla del arnés de cabeza (con transparencia)
S=128;im=Image.new('RGBA',(S*2,S*2),(0,0,0,0));k=32
A=np.zeros((256,256,4),'uint8');yy,xx=np.mgrid[0:256,0:256];r=((xx+(yy//32%2)*16)%32-15.5)**2/1.0+((yy%32)-15.5)**2;hole=r<98
A[...,:3]=np.array([206,168,92]);A[...,:3]=np.clip(A[...,:3]+rng.normal(0,14,(256,256,1)),0,255);A[...,3]=np.where(hole,0,255);Image.fromarray(A).save(O+'net.png')
im=tejido(Image.new('RGB',(64,64),(204,164,86)),22);save(im,'kev')
im=Image.new('RGB',(192,384),(236,236,234));d=ImageDraw.Draw(im);d.polygon([(0,0),(192,0),(192,70),(96,120),(0,70)],fill=(214,48,36));d.polygon([(0,384),(192,384),(192,330),(96,290),(0,330)],fill=(214,48,36));put(im,txt('DRL','b.ttf',92,(26,26,28,255)).rotate(-90,expand=1),96,205);save(im,'drl')
s=Image.new('RGB',(1800,1100),(90,120,160));x=0
for n,w in(('cil',700),('pad_i',150),('pad_d',150),('badge',260),('dial',300),('webr',128)):
    a=Image.open(O+n+'.png').convert('RGB');a=a.resize((w,a.height*w//a.width));s.paste(a,(x,0));x+=w+10
x=0
for n in('reg','red','niosh','gau','net','cord','web_n','cord_n'):
    a=Image.open(O+n+'.png').convert('RGB');a.thumbnail((256,420));s.paste(a,(x,620));x+=a.width+10
s.save('T.png')
