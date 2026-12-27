import sys;sys.path.insert(0,'.')
from lib import *
# ---- materiales (los nombres "gl" y "y" del visor se evitan salvo el vidrio)
AL=mat('x_al',(.80,.81,.82),.3,1);ALM=mat('x_alm',(.70,.71,.72),.42,1);NE=mat('x_ne',(.10,.10,.103),.52,.0,cc=.0);PL=mat('x_pl',(.085,.085,.088),.33,0);PM=mat('x_pm',(.115,.115,.118),.6)
GO=mat('x_go',(.10,.10,.102),.66);RJ=mat('x_rj',(.86,.16,.10),.38,cc=.3);BL=mat('x_bl',(.90,.90,.88),.35);LA=mat('x_la',(.80,.62,.30),.28,1);AC=mat('x_ac',(.74,.75,.77),.24,1)
CIL=mat('x_cil',r=.42,tex='cil',cc=1);CO=mat('t_cord',(.17,.175,.19),.9,tex='cord',nor='cord_n',ns=.7);WK=mat('t_webk',(.15,.16,.18),.82,tex='webk',nor='web_n',ns=.8);WR=mat('t_webr',(.3,.3,.3),.75,tex='webr',nor='webr_n',ns=.9)
PI=mat('t_padi',r=.82,tex='pad_i',nor='padi_n',ns=1);PD=mat('t_padd',r=.82,tex='pad_d',nor='padd_n',ns=1);BA=mat('t_badge',r=.8,tex='badge',nor='badge_n',ns=1);PIP=mat('t_pip',(.74,.12,.13),.7)
DI=mat('x_dial',r=.22,tex='dial',cc=1);RG=mat('x_reg',r=.35,tex='reg',cc=.6);RE=mat('x_red',r=.4,tex='red');NI=mat('x_nio',r=.5,tex='niosh');GA=mat('x_gau',r=.3,tex='gau',cc=1)
NET=mat('n_net',r=.9,tex='net',alpha=True);KE=mat('t_kev',r=.85,tex='kev',nor='web_n',ns=.6);GL=mat('gl',(.87,.91,.92),.04);VE=mat('e_ve',(.1,.8,.3),.3,em=(.05,.9,.25));NAR=mat('x_nar',(.93,.36,.10),.4);AM=mat('x_am',(.95,.75,.1),.4)
ZC=-2.35; R=1.78
# 1 cilindro ------------------------------------------------------------
def domo(y0,s,r0): # del cuello al cuerpo
    return [(max(r0,R*math.sin(a)),y0+s*(1.38*(1-math.cos(a)))) for a in np.linspace(math.asin(r0/R) if r0>.01 else 0.0,math.pi/2,12)]
sup=[(r,y) for r,y in domo(13.55,-1,.0)];inf=domo(3.1,1,.42);prof=sup+[(R,y) for y in np.linspace(12.1,4.55,8)]+inf[::-1]
L=[0]
for i in range(1,len(prof)):L.append(L[-1]+math.dist(prof[i],prof[i-1]))
lathe(1,prof,CIL,(0,0,ZC),seg=96,uvs=(1,-1),auto=80,rot=-math.pi/2)
lathe(1,[(.40,3.2),(.40,2.72),(.46,2.70),(.46,2.60),(.3,2.58)],AL,(0,0,ZC),seg=28)
# 2 válvula con manómetro ----------------------------------------------
rosca=lambda a,b,r0,n:[(r0-(.022 if k%2 else 0),a+(b-a)*k/(2*n)) for k in range(2*n+1)]
lathe(2,[(.36,2.60),(.40,2.585),(.43,2.55),(.43,2.44),(.40,2.42),(.40,2.36)],ALM,(0,0,ZC),seg=48,auto=50)
lathe(2,[(.40,2.40),(.47,2.36),(.505,2.28),(.51,1.55),(.53,1.46),(.60,1.38),(.625,1.32),(.63,.80),(.4,.78)],ALM,(0,0,ZC),seg=64,auto=70)
ext(2,rr(1.16,.66,.12,6),.86,ALM,(),.10,(0,1.95,ZC),(1,0,0),(0,1,0),4,auto=60)
for s in(-1,1): lathe(2,[(.36,.50),(.375,.56),(.375,.70),(.34,.75),(.30,.77),(.22,.78)],ALM,(0,1.95,ZC),(s,0,0),40,auto=50)
lathe(2,[(.235,.74)]+rosca(.78,1.26,.235,8)+[(.20,1.30),(.11,1.30),(.11,1.1),(.001,1.1)],LA,(0,1.95,ZC),(1,0,0),40,auto=30)
lathe(2,[(.60,.98),(.665,.965),(.70,.93),(.715,.86),(.715,.52),(.70,.44),(.66,.38),(.58,.345),(.3,.33),(.001,.33)],GO,(0,0,ZC),seg=96,lob=lambda a:1+.012*math.cos(12*a),auto=60)
for z in(-1,1): # ventana del manómetro, hundida y con marco
    X=(z,0,0);ext(2,rr(.98,.46,.10,6),.12,ALM,[rr(.76,.27,.05,5)],.035,(0,1.17,ZC+z*.65),X,(0,1,0),3);quad(2,.80,.30,GA,(0,1.17,ZC+z*.655),X);quad(2,.76,.27,GL,(0,1.17,ZC+z*.69),X)
# 3 perilla
lathe(3,[(.14,.76),(.17,.80),(.17,.95),(.34,.97),(.50,1.0),(.585,1.05),(.63,1.13),(.645,1.24),(.645,1.50),(.63,1.60),(.58,1.68),(.50,1.73),(.36,1.75),(.33,1.72),(.20,1.71)],GO,(0,1.95,ZC),(-1,0,0),112,lob=lambda a:1+.055*(abs(math.cos(4*a))**.6*2-1),auto=60)
lathe(3,[(.215,1.70),(.215,1.725),(.19,1.74),(.001,1.742)],AL,(0,1.95,ZC),(-1,0,0),32)
# 4 disco de ruptura
lathe(4,[(.19,.42),(.19,.47),(.165,.48),(.165,.60),(.14,.63),(.10,.635),(.09,.60),(.001,.60)],LA,(0,1.95,ZC),(0,0,-1),6,auto=20);lathe(4,[(.205,.415),(.205,.45),(.17,.455)],AC,(0,1.95,ZC),(0,0,-1),32)
# 5 correa del cilindro
A=np.linspace(math.radians(-55),math.radians(235),60);C=np.array([(math.cos(a)*(R+.05),8.55,ZC-math.sin(a)*(R+.05)) for a in A])
cinta(5,C,np.tile(V(0,1,0),(len(C),1)),.98,.07,WK,tile=.9)
bz=ZC-R-.16
ext(5,rr(.92,1.62,.16),.2,PL,[rr(.5,1.06,.06,3)],.05,(-.55,8.55,bz+.02),(-1,0,0));box(5,(.13,1.2,.16),PL,(-.55,8.55,bz-.04),(-1,0,0),b=.04)
for y in(7.75,9.35): lathe(5,[(.05,-.28),(.22,-.26),(.24,-.2),(.24,.2),(.22,.26),(.05,.28)],PL,(-2.12,y,ZC+.2),(0,1,0),20)
tube(5,[(-2.12,7.6,ZC+.2),(-2.12,9.5,ZC+.2)],.1,AC,2,12)
for s in(1,-1): box(5,(.12,1.5,1.5),PL,(s*2.02,8.55,-1.0),b=.04)
# 6 bastidor -------------------------------------------------------------
hw=[(.05,2.9),(.5,3.05),(1.6,3.05),(3.4,2.95),(4.6,2.55),(5.6,2.15),(6.6,1.95),(8.2,1.9),(9.6,1.9),(10.8,1.85),(11.7,1.6),(12.15,1.15)]
half=cr([(w,y,0) for y,w in hw],4)[:,:2];out=[tuple(q) for q in half]+[(-x,y) for x,y in half[::-1]]
H=[rr(2.3,2.5,.35,5,0,9.0),rr(1.5,.34,.15,4,0,11.0)]+[rr(.26,1.0,.12,4,s*2.45,3.1) for s in(-1,1)]+[rr(.26,.9,.12,4,s*1.45,y) for s in(-1,1) for y in(6.6,)]+[circ(.1,10,s*1.6,y) for s in(-1,1) for y in(8.0,10.0)]+[rr(.9,.26,.12,4,s*1.8,.75) for s in(-1,1)]
ext(6,out,.13,NE,H,.035,(0,0,0));
for s in(-1,1): # pestañas laterales dobladas hacia atrás
    q=cr([(w,y,0) for y,w in hw[1:-1]],4);a=[(s*x-s*.03,y,0) for x,y,_ in q];b=[(s*x+s*.02,y,-.42) for x,y,_ in q]
    r=[[V(*a[i]),V(*b[i]),V(*b[i])-V(s*.09,0,0),V(*a[i])-V(s*.09,0,0)] for i in range(len(a))];loft(6,r,NE,True,True,auto=30)
q=quad(6,2.7,3.0,NI,(0,5.35,.075))
for s in(-1,1): # jaula de varilla y pie
    tube(6,[(s*1.95,5.6,-.1),(s*2.05,5.5,-1.2),(s*2.1,5.0,-2.4),(s*2.12,4.2,-3.0),(s*2.12,2.4,-3.1),(s*2.12,.12,-3.12)],.11,NE,8,12)
    ext(6,suave([(2.95,0),(1.1,0),(1.35,.9),(1.75,2.2),(1.85,3.2),(2.12,3.42),(2.42,3.2),(2.6,1.6)],5),.12,NE,(),.03,(0,.09,0),(s,0,0),(0,0,-1))
    for x,y in((s*2.6,1.5),(s*2.35,4.6),(s*1.75,9.9),(s*1.75,7.6)): tornillo(6,(x,y,.06),(0,0,1),.115,NE if y in(9.9,7.6) else AC)
# 10 reductor de presión dual --------------------------------------------
P10=[(-.45,-.5),(.42,-.5),(.5,-.38),(.5,.12),(.28,.42),(-.45,.42)]
loft(10,[[V(x,2.45+b,-.62+a*-1) for a,b in P10] for x in(-1.75,-1.7,1.7,1.75)],AL,auto=20)
N=nz(V(0,.22,-.30));quad(10,2.5,.33,RE,(0,2.45+.27,-.62-.39)+N*.012,(-1,0,0),(0,.30,.22))
loft(10,[[V(x,1.72+b*.62,-.75+a*-1.05) for a,b in P10] for x in(-1.95,-1.9,1.55,1.6)],ALM,auto=20)
for s,y in((-1,2.42),(-1,1.72),(1,2.42)): lathe(10,[(.3,1.7),(.3,2.0),(.24,2.05),(.02,2.05)],AC,(0,y,-.75),(s,0,0),28);lathe(10,[(.12,2.05),(.12,2.075),(.02,2.075)],NE,(0,y,-.75),(s,0,0),6)
for x in(-1.55,1.55): tornillo(10,(x,2.86,-.62),(0,1,0),.075,NE)
for x in(-1.5,-.5,.5,1.25): tornillo(10,(x,1.98,-1.33+.05),(0,.55,-.45),.07,NE)
for x in(-1.2,1.2): lathe(10,[(.14,2.85),(.14,3.02),(.1,3.06),(.02,3.06)],AC,(x,0,-.62),(0,1,0),6)
# 11 acople CGA con volante
lathe(11,[(.25,.86),(.33,.88),(.33,1.18),(.44,1.20),(.52,1.24),(.545,1.31),(.545,1.78),(.52,1.86),(.44,1.91),(.26,1.94),(.24,2.02),(.21,2.24),(.17,2.27),(.13,2.27)],GO,(0,1.95,ZC),(1,0,0),120,lob=lambda a:1+.04*(1 if math.cos(12*a)>.1 else -.5),auto=40)
lathe(11,[(.24,.80),(.29,.82),(.29,.90),(.25,.92)],AC,(0,1.95,ZC),(1,0,0),40)
tube(11,[(2.2,1.95,ZC),(2.5,1.92,ZC+.05),(2.72,1.75,ZC+.45),(2.62,1.65,ZC+1.05),(2.2,1.66,-.95),(1.7,1.7,-.78)],.125,PM,10,14);lathe(11,[(.17,1.55),(.17,1.85),(.13,1.88)],AC,(0,1.7,-.78),(1,0,0),6)
# 12 RIC/UAC con tapa y cordón
D=nz(V(-.75,-.12,-.65));lathe(12,[(.16,-.25),(.16,.1),(.22,.12),(.22,.3)],AC,(-2.25,1.12,-1.15),tuple(D),20)
lathe(12,[(.30,.12),(.37,.2),(.37,.55),(.27,.92),(.24,.95),(.02,.95)],GO,(-2.25,1.12,-1.15),tuple(D),28);lathe(12,[(.15,.94),(.15,.975),(.02,.98)],BL,(-2.25,1.12,-1.15),tuple(D),20)
tube(12,[V(-2.25,1.12,-1.15)+D*.3,(-2.75,1.55,-1.7),(-2.55,1.62,-2.5),(-2.2,1.5,-2.95),(-2.02,1.45,-3.25)],.055,GO,8,8);lathe(12,[(.13,-.12),(.2,-.1),(.2,.1),(.13,.12)],GO,(-2.12,1.45,-3.11),(0,1,0),20)
tube(12,[(-1.6,1.45,-.8),(-1.9,1.2,-.95),(-2.2,1.12,-1.1)],.12,ALM,6,12)
# 25 módulos de sensores
for s,y in((-1,4.55),(1,5.0)):
    c=V(s*2.62,y,-1.15);n=nz(V(s*.35,.05,-1));lathe(25,[(.5,-.55),(.66,-.45),(.70,-.2),(.70,.08),(.62,.16),(.52,.17)],PL,c,tuple(n),72,auto=50);lathe(25,[(.52,.15),(.51,.19),(.48,.20),(.45,.17),(.43,.13),(.001,.13)],AL,c,tuple(n),72)
    for q in range(8):
        a=q*math.pi/4;u,v,w=basis(tuple(n));box(25,(.05,.24,.02),NE,c+n*.135+(u*math.cos(a)+v*math.sin(a))*.27,u*-math.sin(a)+v*math.cos(a),u*math.cos(a)+v*math.sin(a),b=.008)
    for a in(-.5,.5):
        u,v,w=basis(tuple(n));k=c+n*.12+(u*math.cos(a+math.pi/2)+v*math.sin(a+math.pi/2))*.6;lathe(25,[(.07,0),(.07,.06),(.04,.08),(.01,.08)],VE,k,tuple(n),12)
    box(25,(.7,1.1,.5),PL,(s*2.3,y-.1,-.42),b=.08);tube(25,[(s*2.5,y-.6,-.7),(s*2.6,y-1.2,-.6),(s*2.3,y-1.9,-.6)],.07,PM,8,8)
# 7 arnés de hombros -----------------------------------------------------
SP=[(.95,11.3,.12),(1.05,12.3,.12),(1.22,13.15,.55),(1.5,13.62,1.45),(1.85,13.2,2.5),(2.2,11.9,3.25),(2.45,10.2,3.6),(2.6,8.4,3.62),(2.68,6.9,3.35),(2.75,5.6,2.95)]
def tira(s): return cr([(s*x,y,z) for x,y,z in SP],16)
def anchoW(C,s):
    T=tan(C);w=[]
    for i in range(len(C)):
        k=i/len(C);x=V(1,0,-.28*s*min(1,k*1.8));w.append(nz(x-T[i]*x.dot(T[i])))
    return np.array(w)
def corte(C,W,a,b):
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]);s=np.arange(a,b,.17);f=lambda M:np.stack([np.interp(s,L,M[:,k]) for k in range(3)],1);return f(C),f(W)
for s in(1,-1):
    C=tira(s);W=anchoW(C,s);LT=np.linalg.norm(np.diff(C,axis=0),axis=1).sum()
    c,w=corte(C,W,0,LT-.5);cinta(7,c,w,1.15,.09,WK,tile=.9)
    c,w=corte(C,W,.9,LT-.35);cinta(7,c,w,1.5,.1,CO,puff=.05,tile=1.4)
    c,w=corte(C,W,2.7,8.25);cinta(7,c,w,1.95,.16,CO,puff=.17,tile=1.4,mface=PD if s>0 else PI)
    c,w=corte(C,W,LT-2.75,LT-1.0);cinta(7,c,w,1.72,.14,CO,puff=.17,arr=.6,tile=1.4,mface=BA)
    # hebilla de ajuste y cinta inferior con bordes rojos
    p0=C[-1];T=tan(C)[-1];w0=W[-1];n0=np.cross(T,w0)
    ext(7,suave([(-.62,.55),(.62,.55),(.72,.1),(.60,-.75),(-.60,-.75),(-.72,.1)],4),.16,PL,[rr(.92,.28,.06,3,0,.22),rr(.88,.30,.06,3,0,-.38)],.045,p0+T*.15,w0,-T)
    tube(7,[p0-T*.15-w0*.52+n0*.13,p0-T*.15+w0*.52+n0*.13],.05,AC,2,10)
    Q=cr([p0+T*.1,p0+T*.8-n0*.02,(s*2.95,3.7,2.0),(s*3.05,2.75,1.05),(s*3.0,2.3,.45)],10);Q,_=resample(Q,.16);W2=np.array([nz(V(1,0,-.5*s)) for _ in Q]);cinta(7,Q,W2,.92,.055,WR,tile=1.05)
    Q=cr([p0+T*.12+n0*.1,p0+T*.75+n0*.32,p0+T*1.5+n0*.45+V(s*.12,0,0),p0+T*2.25+V(s*.3,-.1,.1)],10);Q,_=resample(Q,.14);cinta(7,Q,np.tile(w0,(len(Q),1)),.92,.055,WR,tile=1.05)
Q,_=resample(cr([(-1.1,12.35,.2),(-.5,12.5,.34),(.5,12.5,.34),(1.1,12.35,.2)],8),.15);cinta(7,Q,V(0,1,-.2),.8,.09,WK,tile=.9)
# 8 bucle de arrastre
Q,_=resample(cr([(-.55,11.9,.16),(-.52,12.9,.0),(-.36,13.9,-.5),(0,14.3,-.85),(.36,13.9,-.5),(.52,12.9,.0),(.55,11.9,.16)],12),.12);cinta(8,Q,np.array([nz(V(.75*abs(x)/.55+.12,0,1)) if False else V(0,.35,1) for x in Q[:,0]]),.62,.07,WK,tile=.9)
cinta(8,Q[len(Q)//2+3:len(Q)//2+16],V(0,.35,1),.60,.10,WK,tile=.9,mface=mat('t_drl',r=.7,tex='drl'))
# 9 cinturón y almohadilla ----------------------------------------------
def cint(a,k=1): # a en grados, 0 = centro de la espalda
    r=math.radians(a);e=2/2.6;sx,cz=math.sin(r),math.cos(r);return V(4.15*k*np.sign(sx)*abs(sx)**e,0,2.95-2.62*k*np.sign(cz)*abs(cz)**e)
def alto(a): a=abs(a);return np.interp(a,[0,40,75,100,118],[3.35,3.05,2.3,1.75,1.25])
def cenY(a): return np.interp(abs(a),[0,40,75,118],[2.15,2.1,1.95,1.75])
AN=np.linspace(-116,116,70);out=[];inn=[]
G=np.linspace(-1,1,17)
def cara9(sg,f):
    S=[]
    for a in AN:
        c=cint(a);t=nz(cint(a+1)-cint(a-1));n=np.cross(t,V(0,1,0));n=n*(1 if n.dot(V(0,0,2.95)-c)>0 else -1);e=min(1,(116-abs(a))/7);S.append([c+V(0,cenY(a)+g*alto(a)/2*(.75+.25*e),0)+n*sg*(.05+f*(1-abs(g)**4)**.5*e*(1-.35*math.exp(-((g*alto(a)/2)/.09)**2 )*(abs(a)<62))) for g in G])
    return S
inn=cara9(1,.24);ou=cara9(-1,.12);n=len(G)
def piel(S,flip,m,tu,tv):
    vs=np.concatenate(S);fs=[];uv=[]
    for i in range(len(S)-1):
        for j in range(n-1):
            q=[i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j];t=[(i*tu,j*tv),(i*tu,(j+1)*tv),((i+1)*tu,(j+1)*tv),((i+1)*tu,j*tv)]
            if flip:q=q[::-1];t=t[::-1]
            fs.append(tuple(q));uv+=t
    return mesh(9,vs,fs,uv,m,70)
piel(inn,False,CO,.22,.24);piel(ou,True,CO,.22,.24)
for j in(0,-1):
    loft(9,[[inn[i][j],ou[i][j]] for i in range(len(AN))],CO,False,False);tube(9,[(inn[i][j]+ou[i][j])/2 for i in range(0,len(AN),2)],.05,WK,4,6)
for e in(0,-1): loft(9,[[inn[e][j],ou[e][j]] for j in range(n)],CO,False,False)
def sobre(a,g,off=.045): # punto en la cara interior
    c=cint(a);t=nz(cint(a+1)-cint(a-1));nn=np.cross(t,V(0,1,0));nn=nn*(1 if nn.dot(V(0,0,2.95)-c)>0 else -1);return c+V(0,cenY(a)+g*alto(a)/2,0)+nn*(.05+.24*(1-abs(g)**4)**.5+off)
for s in(-1,1): # vivos rojos de la zona lumbar
    tube(9,[sobre(s*a,g,.0) for a,g in((13,.93),(20,.6),(27,.2),(28,-.2),(23,-.6),(16,-.93))],.05,PIP,8,8);tube(9,[sobre(s*a,g,.0) for a,g in((30,.93),(37,.5),(48,.22),(62,.15),(74,.35),(80,.88))],.05,PIP,8,8)
def cb(a,k=1.03,y=None): c=cint(a,k);return c+V(0,cenY(a) if y is None else y,0)
for s in(-1,1): # cinta del costado, hebilla y cinta delantera
    Q=np.array([cint(s*a,1.075)+V(0,cenY(a),0) for a in np.linspace(48,112,34)]);cinta(9,Q,V(0,1,0),.95,.07,WK,tile=.9)
    a=106;c=cint(s*a,1.115)+V(0,cenY(a),0);t=nz(cint(s*(a+2))-cint(s*(a-2)));ext(9,suave([(-.7,.62),(.6,.70),(.95,.2),(.95,-.2),(.6,-.70),(-.7,-.62)],4),.17,PL,[rr(.3,.95,.06,3,-.25,0),rr(.3,.95,.06,3,.38,0)],.045,c,t,(0,1,0));tube(9,[c+V(0,-.55,0)+t*.05,c+V(0,.55,0)+t*.05],.06,AC,2,10)
F=[cint(110,1.1)+V(0,1.76,0),V(3.1,1.45,5.15),V(1.9,1.16,5.72),V(.7,1.02,5.92)]
for s in(-1,1):
    Q,_=resample(cr([q*V(s,1,1) for q in F],12),.16);cinta(9,Q,V(0,1,.12),.92,.06,WR,tile=1.05)
    Q,_=resample(cr([F[0]*V(s,1,1)+V(0,0,.12),V(s*3.55,1.25,5.35),V(s*3.3,.55,5.9),V(s*3.55,.12,6.6),V(s*3.95,.08,7.3)] if s<0 else [F[0]*V(s,1,1)+V(0,0,.12),V(s*3.75,1.15,5.2),V(s*3.95,.45,5.6),V(s*4.6,.10,5.9),V(s*5.4,.07,5.7)],12),.14);cinta(9,Q,np.array([nz(V(-.1*s,1-min(1,i/len(Q)*1.25),.9*min(1,i/len(Q)*1.6)+.1)) for i in range(len(Q))]),.92,.05,WR,tile=1.05)
ext(9,suave([(-.95,.5),(.5,.56),(.9,.42),(.9,-.42),(.5,-.56),(-.95,-.5)],4),.34,PL,(),.09,(.12,1.02,5.98),(1,0,0),(0,1,.12));ext(9,rr(.62,.62,.1),.1,AC,(),.03,(-.12,1.03,6.16),(1,0,0),(0,1,.12));ext(9,rr(.42,.42,.06),.08,PM,(),.03,(-.12,1.03,6.2),(1,0,0),(0,1,.12))
box(9,(.7,.72,.12),AC,(-.95,1.02,5.95),b=.04)
# 13 consola ---------------------------------------------------------------
m0=marca();o=[(-.42,1.75),(.42,1.75),(.62,1.45),(.68,.6),(.70,-.35),(.86,-1.0),(.98,-1.5),(.78,-1.84),(.4,-1.98),(0,-2.02),(-.4,-1.98),(-.78,-1.84),(-.98,-1.5),(-.86,-1.0),(-.70,-.35),(-.68,.6),(-.62,1.45)]
ou=suave(o,5);ext(13,ou,.92,PL,(),.22,seg=5,auto=60);ext(13,[(x*.86,y*.9+.02) for x,y in ou],1.06,PM,(),.12,(0,0,-.08),seg=3)
fan=lambda r0,r1,a,cy,n=16:[(r1*math.sin(t),cy-r1*math.cos(t)) for t in np.linspace(-a,a,n)]+[(r0*math.sin(t),cy-r0*math.cos(t)) for t in np.linspace(a,-a,5)]
cy=-.10;fi=fan(.44,1.66,.46,cy);fo=fan(.16,1.90,.56,cy+.06);mz=lambda k:[(fi[i][0]*(1-k)+fo[i][0]*k,fi[i][1]*(1-k)+fo[i][1]*k) for i in range(len(fi))]
loft(13,[[V(x,y,z) for x,y in mz(k)] for k,z in((0,.40),(0,.54),(.12,.575),(.8,.565),(1,.52),(1.04,.36))],PL,True,False,auto=50)
f=fan(.42,1.69,.475,cy)
def udial(x,y):
    dx,dy=x,cy-y;r=math.hypot(dx,dy)/1.66*445;t=math.atan2(dx,dy)*.57/.46;return ((256+r*math.sin(t))/512,1-(24+r*math.cos(t))/480)
mesh(13,[(x,y,.50) for x,y in f],[tuple(range(len(f)))],[udial(x,y) for x,y in f],DI);mesh(13,[(x,y,.55) for x,y in f],[tuple(range(len(f)))],[(0,0)]*len(f),GL)
for y in(.95,.75,.55,.35,.15):
    for x in(-1,1): box(13,(.05,.09,.5),PM,(x*.675,y-.35,0),b=.02)
ext(13,rr(.80,1.62,.30,7),.13,PL,[rr(.64,1.46,.22,6)],.035,(-.10,.72,.47),seg=3);lathe(13,[(.27,.40),(.30,.5),(.30,.54),(.24,.56)],PL,(-.24,1.08,0),(0,0,1),24);lathe(13,[(.21,.5),(.21,.63),(.16,.68),(.02,.69)],RJ,(-.24,1.08,0),(0,0,1),24)
ext(13,suave([(-.2,-.24),(.3,-.24),(.24,.24),(-.26,.24)],1),.04,PM,(),.01,(-.06,.36,.465));
for q in([(-.15,.18),(.21,.18),(.17,.10),(-.09,.10),(-.13,-.05),(-.21,-.05)],[(-.21,-.18),(.13,-.18),(.19,.06),(.11,.06),(.07,-.10),(-.17,-.10)]): ext(13,q,.03,RJ,(),.005,(-.06,.36,.49),seg=1)
lathe(13,[(.2,.64),(.2,.76),(.14,.79),(.02,.79)],AM,(0,.2,0),(-1,0,0),20);lathe(13,[(.24,.62),(.24,.74),(.18,.78),(.02,.79)],BL,(0,-.35,0),(1,0,0),20)
for x in(-.2,.2): lathe(13,[(.17,1.6),(.17,2.0),(.12,2.1),(.12,2.3)],PM if x<0 else AC,(x,0,-.05),(0,1,0),16)
CC=tira(-1);TT=tan(CC);p=CC[-1];n13=nz(V(-.18,.12,1));Yv=nz(V(.12,1,-.10));Xv=nz(np.cross(Yv,n13));Yv=np.cross(n13,Xv);c13=V(-2.72,4.25,3.72)
M=Matrix([[Xv[k],Yv[k],n13[k],c13[k]] for k in range(3)]+[[0,0,0,1]]);grupo(m0,M)
W=anchoW(CC,-1);Lc=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(CC,axis=0),axis=1))])
def junto(C,W,T,s0,s1,dx,h,nn=16):
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]);o=[]
    for s in np.linspace(s0,s1,nn):
        i=int(np.argmin(abs(L-s)));n=np.cross(W[i],T[i]);n=n*(1 if n[2]>0 or n[1]>.5 else -1);o.append(C[i]+W[i]*dx+n*(h(s) if callable(h) else h))
    return o
for dx,mm in((-.24,PM),(.24,AC)):
    e=c13+Xv*(dx*.83)+Yv*2.25-n13*.05;P=[(dx-1.0,3.6,-.6),(dx-1.15,6.5,-.35),(dx-1.15,10.2,-.3),(dx-1.15,12.2,-.12)]+junto(CC,W,TT,2.0,Lc[-1]-.75,dx,lambda s:float(np.interp(s,[2,2.6,3,8.2,8.55,Lc[-1]-2.9,Lc[-1]-2.6,Lc[-1]-1,Lc[-1]-.7],[.17,.17,.05,.05,.17,.17,.10,.10,.2])),26)+[e];tube(13,P,.105,mm,5,14,uvs=3) if mm is PM else (lambda Q:tube(13,Q,lambda k:.118 if round(k*(len(Q)-1))%2 else .09,mm,1,12,uvs=3,smooth=False))(resample(cr(P,8),.062)[0])
# 14 manguera de baja presión, 15 desconexión rápida
CD=tira(1);TD=tan(CD);WD=anchoW(CD,1);J=junto(CD,WD,TD,2.0,Lc[-1]-3.35,-.34,lambda s:float(np.interp(s,[2,2.6,3,8.25,8.7,9.2],[.2,.2,.05,.05,.24,.42])),24)
tube(14,[(1.3,2.9,-.6),(1.35,4.5,-.45),(1.2,8,-.35),(1.15,12.2,-.12)]+J+[J[-1]+V(-.01,-.45,.05)],.16,PM,5,18)
q0=J[-1]+V(-.01,-.4,.05);dq=nz(V(.05,-1,.02));e=q0
lathe(15,[(.19,-.1),(.24,0),(.24,.35),(.38,.38),(.38,.46),(.31,.48),(.31,.72)],PL,q0,tuple(dq),24);lathe(15,[(.34,.72),(.36,.75),(.36,1.12),(.34,1.15)],PM,q0,tuple(dq),40,lob=lambda a:1+.03*math.cos(20*a));lathe(15,[(.30,1.14),(.30,1.3),(.38,1.32),(.38,1.4),(.26,1.42),(.24,1.75),(.19,1.95)],PL,q0,tuple(dq),24)
box(15,(.34,1.5,.42),PL,q0+dq*.7+V(.0,0,.3),b=.08);lathe(15,[(.32,.70),(.32,.73)],AC,q0,tuple(dq),24)
q1=q0+dq*1.85
# ---- máscara AV-3000 HT con regulador E-Z Flo, en coordenadas propias; después se apoya en el mesón
m0=marca()
pts=[(0,2.5),(1.0,2.47),(1.85,2.12),(2.22,1.2),(2.18,.1),(1.85,-1.0),(1.3,-1.95),(.65,-2.5),(0,-2.65)]
ct=np.array(suave(pts+[(-x,y) for x,y in pts[-2:0:-1]],7));zf=lambda x,y:1.05-.235*x*x-.035*(y-.2)**2-.05*max(0,-y)
def aro(k,dz=0,ky=None): return [V(x*k,y*(ky or k),zf(x*k,y*(ky or k))+dz) for x,y in ct]
# 20 visor y marco
loft(20,[aro(k,-.02) for k in(.985,.85,.7,.55,.4,.25,.1,.001)],GL,True,False,auto=80)
loft(20,[aro(.93,.03),aro(.935,.13),aro(.96,.17),aro(1.03,.15),aro(1.055,.04),aro(1.055,-.24),aro(1.02,-.30),aro(.95,-.28),aro(.93,.03)],PL,True,False,auto=55)
for s in(-1,1): box(20,(.5,.42,.30),PL,(s*2.18,.75,zf(2.2,.75)+.02),(.45,0,-s),(0,1,0),b=.07);lathe(20,[(.08,0),(.08,.05),(.01,.06)],AC,(s*2.27,.75,zf(2.2,.75)+.2),(s*.9,0,.45),12)
box(20,(1.3,.26,.32),PL,(0,2.58,zf(0,2.6)+.02),b=.08)
# 21 sello facial: del marco hacia la cara, con labio
def an2(k,kx,ky,z,cy=0): return [V(x*kx,y*ky+cy,z*(1-.0*k)+.55*zf(x,y)*(1-k)) for x,y in ct]
loft(21,[aro(1.0,-.25),aro(1.03,-.40),an2(.4,1.02,1.0,-.75),an2(.8,1.0,.98,-1.35),an2(1,.95,.94,-1.75),an2(1,.93,.92,-1.88),an2(1,.89,.89,-1.97),an2(1,.83,.85,-1.96),an2(1,.785,.815,-1.86),an2(1,.77,.805,-1.70),an2(1,.785,.815,-1.56),an2(1,.85,.865,-1.46),an2(.8,.90,.90,-1.1),aro(.95,-.38)],GO,True,False,auto=70)
OR=[(1.25,2.35),(2.0,-.35),(1.05,-2.15)]
for s in(-1,1):
    for x,y in OR:
        d=nz(V(s*x,y,-1.1));c=V(s*x*1.0,y*.98,-1.2);u=nz(np.cross(d,V(0,0,1)));box(21,(.62,1.0,.13),GO,c+d*.35,u,d,b=.05);lathe(21,[(.12,.0),(.12,.12),(.05,.14)],AC,c+d*.45,tuple(np.cross(u,d)*(1 if np.cross(u,d)[2]>0 else -1)),14)
# 22 copa nasal
nc=[(0,1.0),(.34,.82),(.62,.2),(.98,-.42),(.95,-1.0),(.55,-1.32),(0,-1.42)];nct=np.array(suave(nc+[(-x,y) for x,y in nc[-2:0:-1]],5))
nr=lambda k,z,cy=0,ky=None:[V(x*k*1.2,((y+.2)*(ky or k)-.2+cy)*1.18-.42,z+.0) for x,y in nct]
loft(22,[nr(1.02,-1.55),nr(1.06,-1.3),nr(1.02,-.85),nr(.9,-.4),nr(.7,-.05,-.1),nr(.45,.12,-.22),nr(.2,.16,-.3),nr(.001,.16,-.3)],mat('x_cop',(.12,.12,.13),.55),True,False,auto=80)
for s in(-1,1):
    d=nz(V(s*.62,.25,.75));c=V(s*.60,-.16,.0);lathe(22,[(.31,-.12),(.33,.02),(.29,.07),(.25,.05)],PL,c,tuple(d),28);u,v,w=basis(tuple(d))
    for a in range(6): t=a*math.pi/3;box(22,(.05,.23,.03),BL if False else PM,c+d*.06+(u*math.cos(t)+v*math.sin(t))*.12,u*-math.sin(t)+v*math.cos(t),u*math.cos(t)+v*math.sin(t),b=.01)
    lathe(22,[(.24,.03),(.24,.045),(.01,.05)],GO,c,tuple(d),20)
# 23 emisores de voz
for s in(-1,1):
    d=nz(V(s*.8,-.18,.62));c=V(s*1.62,-1.12,zf(1.6,-1.1)-.02);lathe(23,[(.50,-.45),(.56,-.2),(.60,.05),(.60,.28),(.54,.36),(.44,.36),(.42,.28),(.02,.28)],PL,c,tuple(d),72,auto=45);u,v,w=basis(tuple(d))
    for k in(-2,-1,0,1,2): box(23,(.055,2*math.sqrt(.4**2-(k*.15)**2),.05),PM,c+d*.31+u*k*.15,u,v,b=.015)
    lathe(23,[(.61,.08),(.63,.1),(.63,.2),(.61,.22)],GO,c,tuple(d),108,lob=lambda a:1+.02*math.cos(18*a))
# 24 arnés de cabeza: gorro de malla y correas
rs=[];ru=lambda a,q:.055*math.sin(5*a+3*q)+.04*math.sin(9*a-5*q+1)+.03*math.sin(3*a+9*q)
for t in np.linspace(0,1,26):
    q=t*math.pi/2*.985;k=max(0,math.cos(q))**.72
    rs.append([V((1.80+ru(a,q))*k*math.cos(a),.50+(1.85+ru(a+1,q))*k*math.sin(a)*(1 if math.sin(a)>0 else .92)-.55*math.sin(q)**2,-1.72-1.9*math.sin(q)-.10*ru(a,q)*8*math.sin(q)) for a in np.linspace(math.radians(-38),math.radians(218),72)])
loft(24,rs,NET,False,False,(11,6.5),auto=88)
Q,_=resample(cr([r for r in rs[0]],2),.16);cinta(24,Q,V(0,0,1),.34,.05,KE,tile=1.4)
for s in(-1,1):
    for A0,B0,k in(((s*1.6,2.75,-1.75),(s*1.05,1.7,-3.3),0),((s*2.5,-.42,-1.8),(s*1.35,.1,-3.7),1),((s*1.4,-2.75,-1.8),(s*.95,-.75,-3.85),2)):
        A0=V(*A0);B0=V(*B0);md=(A0+B0)/2+V(s*.28,.18 if k==0 else -.1,-.1);Q,_=resample(cr([A0*.9+V(0,0,-.16),A0,md,B0],10),.13);W=np.array([nz(np.cross(tan(Q)[i],nz(Q[i]-V(0,.2,-1.9)))) for i in range(len(Q))]);cinta(24,Q,W,.4,.05,KE,tile=1.4)
        d=tan(Q)[4];w=W[4];ext(24,rr(.56,.42,.06),.08,AC,[rr(.40,.12,.03,2,0,.09),rr(.40,.12,.03,2,0,-.09)],.02,Q[4],w,d)
Q,_=resample(cr([(-1.0,-.72,-3.85),(-.5,-.62,-4.22),(.5,-.62,-4.22),(1.0,-.72,-3.85)],8),.13);cinta(24,Q,V(0,1,-.2),.42,.05,KE,tile=1.4)
Q,_=resample(cr([(-1.35,.1,-3.7),(-.7,.12,-4.25),(.7,.12,-4.25),(1.35,.1,-3.7)],8),.13);cinta(24,Q,V(0,1,-.05),.42,.05,KE,tile=1.4)
# 16 regulador, 17 purga, 18 interruptor, 19 HUD
cr0=V(0,-1.62,zf(0,-1.6)+.05);dr=nz(V(0,-.30,1));u=V(1,0,0);v=nz(np.cross(dr,u))
lathe(16,[(.86,-.14),(.96,-.12),(1.06,-.05),(1.13,.04),(1.165,.13),(1.17,.33),(1.155,.36),(1.125,.37),(1.12,.40),(1.125,.43),(1.165,.44),(1.18,.47),(1.175,.58),(1.15,.62),(1.0,.64)],PL,cr0,tuple(dr),96,auto=50)
lathe(16,[(1.17,.56),(1.13,.66),(.74,.955),(.70,.975),(.001,.975)],PL,cr0,tuple(dr),9,auto=12,rot=math.pi/2+math.pi/9)
box(16,(.80,.74,.62),PL,cr0+v*.80+dr*.72,u,v,b=.06);VI=mat('x_vib',r=.35,tex='vib',cc=.5)
q=cr0+v*.79+dr*1.036;o=mesh(16,[(-.36,-.27,0),(.36,-.27,0),(.36,.27,0),(-.36,.27,0)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],VI);place(o,q,u,v)
cd=cr0+dr*1.0-v*.12;lathe(16,[(.70,-.06),(.70,.02),(.675,.05),(.64,.055)],PL,cd,tuple(dr),72,auto=50);disc=circ(.6,72);o=mesh(16,[(x,y,.085) for x,y in disc],[tuple(range(72))],[(.5+x/1.24,.5+y/1.24) for x,y in disc],RG);place(o,cd,u,v)
lathe(16,[(.595,.082),(.61,.10),(.635,.10),(.655,.08),(.66,.03)],PL,cd,tuple(dr),72)
box(16,(.62,.55,.5),PL,cr0+u*1.12+dr*.3+v*.16,u,v,b=.1)
e0=cr0+u*1.62+dr*.3+v*.16;lathe(16,[(.22,-.3),(.24,-.2),(.24,.18),(.2,.22)],AC,e0,tuple(u),20)
lathe(16,[(.23,-.15),(.25,-.05),(.25,.5),(.21,.62)],PM,e0,tuple(nz(-v*1+dr*.12)),20)
lathe(17,[(.17,.20),(.25,.22),(.285,.26),(.295,.32),(.295,.70),(.285,.76),(.25,.795),(.18,.81),(.001,.812)],RJ,e0,tuple(u),120,lob=lambda a:1+.035*math.cos(12*a),auto=50);box(17,(.05,.34,.03),BL,e0+u*.81,dr,v,b=.01)
box(18,(.92,.44,.50),PL,cr0+v*1.34+dr*.66,u,nz(v-dr*.22),b=.10)
for k in(-1,0,1): box(18,(.70,.045,.04),PM,cr0+v*(1.34+k*.10)+dr*(.915+k*-.02),u,nz(v-dr*.22),b=.015)
# HUD: aleta curva arriba a la derecha con luces hacia el usuario
ah=np.linspace(math.radians(18),math.radians(74),16);r=[]
for a in ah:
    e=u*math.cos(a)+v*math.sin(a);r.append([cr0+e*1.13+dr*.10,cr0+e*1.50+dr*-.02,cr0+e*1.56+dr*.10,cr0+e*1.50+dr*.40,cr0+e*1.20+dr*.62,cr0+e*1.13+dr*.60])
loft(19,r,PL,True,True,auto=50)
for k,(a,c) in enumerate(((66,VE),(57,VE),(48,mat('e_am',(1,.75,.1),.3,em=(1,.6,.05))),(39,mat('e_ro',(1,.15,.1),.3,em=(1,.06,.03))))):
    a=math.radians(a);e=u*math.cos(a)+v*math.sin(a);t=-u*math.sin(a)+v*math.cos(a);box(19,(.13,.2,.05),c,cr0+e*1.34+dr*.012,-t,nz(e*1.0-dr*-.28),b=.015)
qh=e0-v*.6+dr*.07
Rx=lambda a:np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);Ry=lambda a:np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
B=Ry(math.radians(20))@Rx(math.radians(-14));pos=V(6.9,3.02,4.1);SC=.93
M=Matrix([[*(B[k]*SC),pos[k]] for k in range(3)]+[[0,0,0,1]]);grupo(m0,M)
qh=B@qh*SC+pos;dh=B@nz(-v+dr*.12)
tube(14,[q1-dq*.15,q1+dq*.5,q1+V(.15,-1.3,.5),(3.65,2.2,5.8),(4.6,.75,7.0),(6.25,.22,7.6),(7.95,.2,7.2),(8.7,.35,6.4),qh+dh*.75,qh],.16,PM,12,14)
