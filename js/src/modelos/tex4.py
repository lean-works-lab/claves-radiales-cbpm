import re
s=open('../era/tex.py').read();i=s.index("def logo(");exec(s[:i]);
def put(bg,im,cx,cy): bg.paste(im,(int(cx-im.width/2),int(cy-im.height/2)),im)
def save(im,n): im.save(O+n+'.png')
def normal(h,s):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*s;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*s;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return Image.fromarray(((n*.5+.5)*255).astype('uint8'))
def ruido(w,h,cx,cy,sd=0):
    g=np.random.default_rng(sd).random((cy+1,cx+1));g[-1]=g[0];g[:,-1]=g[:,0];return np.asarray(Image.fromarray((g*255).astype('uint8')).resize((w,h),Image.BICUBIC))/255.
def lab(n,w,h,bg,L,borde=None,r=0):
    im=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(im)
    if borde:d.rounded_rectangle([8,8,w-9,h-9],r,outline=borde,width=5)
    for t,fo,sz,c,x,y,*k in L: put(im,txt(t,fo,sz,c+(255,),k[0] if k else 0),x*w,y*h)
    save(im,n);return im
RO=(196,30,28);NE=(24,24,26);BL=(236,236,234)
# TurboJet
lab('tj1',512,320,(236,235,231),[('AKRON','b.ttf',92,NE,.5,.27),('TurboJet','b.ttf',66,RO,.5,.58,.15),('1720','w.ttf',46,NE,.5,.83)],NE,14)
lab('tj2',900,180,(182,20,18),[('AKRON','b.ttf',84,BL,.23,.52,.15),('TurboJet','b.ttf',76,BL,.72,.52,.15)])
# NAFFCO baja expansión
lab('nf',512,256,(240,240,237),[('NAFFCO','b.ttf',72,RO,.42,.20),('FOAM NOZZLE','w.ttf',27,NE,.34,.42),('NF-500LXB','b.ttf',44,NE,.34,.62),('500 L/min  7 bar','n.ttf',25,NE,.34,.83)],(120,120,120),6)
lab('nfg',760,300,(240,240,238),[('NAFFCO','b.ttf',150,RO,.5,.36),('HIGH EXPANSION FOAM GENERATOR','w.ttf',24,NE,.5,.66),('NF-HEFG-100P','b.ttf',38,NE,.5,.83)],(150,150,150),8)
# Eductor
im=lab('ed1',640,560,(238,239,240),[('95 GPM','b.ttf',118,RO,.40,.40),('EDUCTOR','b.ttf',44,RO,.30,.60),('200 PSI','b.ttf',50,(24,74,150),.72,.60),('EN LÍNEA','w.ttf',34,(24,74,150),.72,.74),('SERIE 125','w.ttf',34,NE,.30,.74),('TASK FORCE TIPS','b.ttf',40,(24,74,150),.5,.14),('LEER EL MANUAL ANTES DE USAR','n.ttf',22,NE,.5,.90)],(150,154,160),30)
lab('ed2',1024,190,(238,239,240),[('95 GPM','b.ttf',96,RO,.25,.33),('200 PSI EDUCTOR','b.ttf',46,RO,.25,.78),('95 GPM','b.ttf',96,RO,.75,.33),('200 PSI EDUCTOR','b.ttf',46,RO,.75,.78)])
P=['OFF','1/4%','1/2%','1%','3%','6%'];im=Image.new('RGB',(1536,200),(24,24,26))
for i,t in enumerate(P): put(im,txt(t,'w.ttf',74,(232,233,234,255)),128+i*256,100)
save(im,'ed3')
# Rescue 42
im=Image.new('RGB',(200,1600),(194,14,11));b=txt('RESCUE 42','w.ttf',150,(20,16,16,255),.15).rotate(-90,expand=1,resample=Image.BICUBIC);put(im,b,100,800);save(im,'r42')
# AWG M4
lab('m4',900,420,(186,16,14),[('MEDIA EXPANSIÓN','b.ttf',72,BL,.5,.28),('AWG  M4','w.ttf',100,BL,.5,.60),('400 L/min    3 a 5 bar','n.ttf',46,BL,.5,.86)])
def reloj(n,mx,un,zona=None):
    S=512;im=Image.new('RGB',(S,S),(240,240,236));d=ImageDraw.Draw(im);d.ellipse([6,6,S-7,S-7],outline=(30,30,30),width=5)
    if zona:d.arc([60,60,S-60,S-60],135+270*zona[0]/mx,135+270*zona[1]/mx,fill=(48,150,78),width=20)
    for i in range(mx*5+1):
        a=math.radians(135+270*i/(mx*5));k=205 if i%5 else 180;d.line([(256+math.cos(a)*k,256+math.sin(a)*k),(256+math.cos(a)*226,256+math.sin(a)*226)],fill=(20,20,20),width=3 if i%5 else 7)
        if i%5==0 and (mx<=10 or (i//5)%4==0):put(im,txt(str(i//5),'w.ttf',40,(20,20,20,255)),256+math.cos(a)*142,256+math.sin(a)*142)
    put(im,txt(un,'w.ttf',34,(20,20,20,255)),256,352);a=math.radians(135);u=np.array([math.cos(a),math.sin(a)]);w=np.array([-u[1],u[0]]);c=np.array([256,256])
    d.polygon([tuple(c+u*190),tuple(c+w*9-u*40),tuple(c-w*9-u*40)],fill=(200,24,20));d.ellipse([238,238,274,274],fill=(24,24,24));save(im,n)
reloj('rel10',10,'bar',(3.5,7));reloj('rel6',10,'bar')
# FireDos
lab('fd',700,170,(168,11,10),[('FireDos','b.ttf',120,BL,.5,.5,.15)])
lab('fd2',512,320,(214,215,216),[('FireDos','b.ttf',84,RO,.5,.2,.15),('FD200/3-PP-S','b.ttf',54,NE,.5,.5),('DOSIFICADOR 3 %','w.ttf',34,NE,.5,.72),('CON MOTOR DE AGUA','w.ttf',28,NE,.5,.87)],(110,110,110),6)
lab('bid',512,400,(238,238,234),[('CONCENTRADO','b.ttf',52,NE,.5,.22),('DE ESPUMA','b.ttf',66,NE,.5,.42),('3 %','b.ttf',130,RO,.5,.74)],RO,10)
# telas de la chaqueta
n=512;yy,xx=np.mgrid[0:n,0:n].astype(float)
def tela(nom,col,c,amp,extra=None,rip=0,rs=6):
    q=np.where(((xx//c+yy//c)%2==0),np.sin((xx%c+.5)/c*np.pi),np.sin((yy%c+.5)/c*np.pi))
    if rip:q=q+.9*((xx%rip<c)|(yy%rip<c))
    if extra is not None:q=q+extra
    A=np.array(col,float)*(1-amp+amp*1.3*np.clip(q,0,2.2)/1.4)[...,None]*(0.985+.03*ruido(n,n,6,6,5))[...,None]+np.random.default_rng(1).normal(0,rs,(n,n,1));Image.fromarray(np.clip(A,0,255).astype('uint8')).save(O+nom+'.png');save(normal(q,.55),nom+'_n')
diag=np.sin((xx+yy)*2*np.pi/8)*.5
tela('nomex',(190,146,78),4,.22,rip=64);tela('barr',(222,225,226),4,.07,rs=3);tela('forro',(52,54,60),4,.25,diag*.5);tela('cuero',(40,40,42),4,.05,None)
h=ruido(n,n,64,64,2)*.7+ruido(n,n,128,128,3)*.5;save(normal(h*2.2,.8),'cuero_n')
# acolchado térmico: rombos cosidos
L=128;d1=np.abs(((xx+yy)%L)-L/2)/(L/2);d2=np.abs(((xx-yy)%L)-L/2)/(L/2);z=np.minimum(1-d1,1-d2);z=np.sqrt(np.clip(z,0,1));fi=np.random.default_rng(3).normal(0,1,(n,n));A=np.array([150,152,158.])*(.62+.42*z)[...,None]*(1+.05*np.sin(xx*2*np.pi/6)*np.sin(yy*2*np.pi/6))[...,None]+fi[...,None]*7
cos=((1-d1<.035)&((yy%14)<9))|((1-d2<.035)&((yy%14)<9));A[cos]=(208,210,214);Image.fromarray(np.clip(A,0,255).astype('uint8')).save(O+'acol.png');save(normal(z*30+fi*.25,.45),'acol_n')
# cinta reflectante de tres franjas
im=Image.new('RGB',(256,192),(212,232,40));d=ImageDraw.Draw(im);d.rectangle([0,52,256,140],fill=(196,199,202));A=np.asarray(im).astype(float)
q=np.zeros((192,256));y2,x2=np.mgrid[0:192,0:256];hx=np.minimum(np.abs(((x2+y2)%12)-6),np.abs(((x2-y2)%12)-6));pl=(y2>52)&(y2<140);A[pl]*=(.88+.03*hx[pl])[:,None]
for y in(6,48,144,186):
    m=(np.abs(y2-y)<1.6)&((x2%16)<11);A[m]=(120,130,30) if y in(6,186) else (150,152,156);q[m]=2
Image.fromarray(np.clip(A,0,255).astype('uint8')).save(O+'cinta3.png');save(normal(q+hx*.05*pl,.6),'cinta3_n')
im=Image.new('RGB',(256,96),(188,191,194));A=np.asarray(im).astype(float);y2,x2=np.mgrid[0:96,0:256];hx=np.minimum(np.abs(((x2+y2)%12)-6),np.abs(((x2-y2)%12)-6));A*=(.90+.03*hx)[...,None];Image.fromarray(np.clip(A,0,255).astype('uint8')).save(O+'refl.png')
# Schuberth
lab('sch',620,128,(26,26,28),[('SCHUBERTH','w.ttf',62,BL,.5,.5)])
# suela
print('ok')
A=np.array([208,158,52.])*(.80+.2*np.asarray(Image.open(O+'cord.png').convert('L').resize((256,256))).astype(float)/90.)[...,None];Image.fromarray(np.clip(A,0,255).astype('uint8')).save(O+'tir.png')
def banda(n,L,w=2048,h=150,sz=78):
    im=Image.new('RGB',(w,h),(214,13,11));d=ImageDraw.Draw(im);k=len(L)
    for i,t in enumerate(L):
        x=(i+.5)*w/k;put(im,txt(t,'b.ttf',sz,(240,240,236,255)),x,h*.52)
        for j in range(4):d.rectangle([i*w/k+j*w/k/4-2,h-22 if j else h-44,i*w/k+j*w/k/4+2,h],fill=(240,240,236))
    save(im,n)
banda('tj3',['30','60','95','125 GPM']*2);banda('tj4',['CHORRO','','NIEBLA','']*2,sz=66)
