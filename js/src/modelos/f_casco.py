# Casco F130 rehecho: copa, ala, borde de goma, remaches, soporte HF1, visor VF1 y nuquera de cuero
for p in range(1,11):borra(p)
caf=m_('caf');ss=m_('ss');go=mat('x_go',(.105,.105,.11),.62);ne=mat('x_ne',(.055,.055,.058),.36,0,cc=.25);tubo=mat('x_gt',(.12,.12,.128),.42,0,cc=.15)
rem=mat('x_rem',(.60,.575,.525),.5);pl=mat('x_plt',(.73,.74,.75),.45,.15,cc=.1);filo=mat('x_filo',(.80,.82,.83),.25)
cu=TX_('cuero',.36,.35,'cuero_n')
PASO=.017
TOP=6.3
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
def plan(t):   # radio de la copa vista desde arriba (0 = frente)
    c,s=abs(math.cos(t)),abs(math.sin(t));return ((c/6.65)**2.15+(s/5.3)**2.15)**(-1/2.15)
def ang(t): t=abs((t+math.pi)%(2*math.pi)-math.pi);return t
def yb(t): return -1.62-2.35*sst(math.radians(20),math.radians(64),ang(t))+.35*sst(math.radians(110),math.radians(170),ang(t))
def vuelo(t):
    a=ang(t);return 1.95-.85*sst(math.radians(15),math.radians(85),a)+.55*sst(math.radians(100),math.radians(165),a)
def radio(t,y):
    if y>=.45:
        q=min(1,(y-.45)/(TOP-.45));return plan(t)*max(0,1-q**2.3)**(1/2.3)
    e=yb(t);s=min(1,max(0,(.45-y)/(.45-e)));return plan(t)+vuelo(t)*(.10*s+.90*s**2.0)
def pt(t,y,o=0): r=radio(t,y)+o;return V(r*math.cos(t),y,r*math.sin(t))
N=144;TH=[2*math.pi*k/N for k in range(N)]
R_=[]
for i in range(30):
    a=math.pi/2*(1-i/29)**1.0;y=.45+(TOP-.45)*max(0,math.sin(a))**1.0
    if i==0:y=TOP-1e-5
    R_.append([pt(t,y) for t in TH])
for i in range(1,17):R_.append([pt(t,.45+(yb(t)-.45)*i/16) for t in TH])
for i in range(16,-1,-1):R_.append([pt(t,.45+(yb(t)-.45)*i/16,-.17) for t in TH])
for i in range(28,-1,-1):
    a=math.pi/2*(1-i/29);y=.45+(TOP-.45)*math.sin(a);R_.append([pt(t,y)*V(.975,1,.97)-V(0,.16,0) for t in TH])
loft(1,R_,caf,True,False,(1,1),None,50)
# 2 lámina reflectante, abierta atrás para dejar pasar el remache
def lamina(p,t0,t1,y0,y1,m,o=.035,n=150,k=6):
    A=[[pt(t0+(t1-t0)*i/n,y0+(y1-y0)*j/k,o) for j in range(k+1)]+[pt(t0+(t1-t0)*i/n,y1-(y1-y0)*j/k,-.02) for j in range(k+1)] for i in range(n+1)]
    loft(p,A,m,True,True,(1,1),None,40)
lamina(2,-math.pi+.30,math.pi-.30,.42,1.72,pl)
# 3 borde de goma y tres remaches
A=[]
for t in TH+[0]:
    e=pt(t,yb(t));n=V(math.cos(t),0,math.sin(t));s=pt(t,yb(t)+.35)-e;u=nz(s);w=nz(np.cross(np.cross(u,n),u));w=w if w.dot(n)>0 else -w
    A.append([e+u*b+w*a for a,b in((.0,-.30),(.13,-.27),(.19,-.16),(.20,.20),(.17,.33),(.08,.38),(.0,.34),(-.24,.34),(-.33,.24),(-.33,-.14),(-.25,-.27),(-.1,-.30))])
loft(3,A,go,True,False,(1,1),None,50)
def normal_(t,y):
    a=pt(t+.02,y)-pt(t-.02,y);b=pt(t,y+.05)-pt(t,y-.05);n=nz(np.cross(a,b));return n if n.dot(pt(t,y)*V(1,.2,1))>0 else -n
def remache(t,y):
    n=normal_(t,y);c=pt(t,y)-n*.05
    lathe(3,[(.62,0),(.66,.07),(.64,.15),(.54,.235),(.36,.29),(.25,.30),(.20,.30)][:6]+[(.215,.30)],rem,c,tuple(n),48)
    ext(3,circ(.20,6),.03,ne,(),.004,c+n*.303,basis(n)[0],basis(n)[1])
remache(math.radians(86),2.95);remache(-math.radians(86),2.95);remache(math.pi,1.05)
# 10 soporte HF1: fleje plano a la altura del canto del ala, articulaciones a media copa y tubo de goma atrás
TB=math.radians(88);YF=-1.62
def fleje(t):
    a=ang(t);y=YF+.10*sst(.3,1.5,a);return pt(t,max(y,yb(t)),.42-.06*sst(.5,1.4,a))*V(1,0,1)+V(0,y,0)
C=[fleje(-TB+2*TB*i/110) for i in range(111)]
cinta(10,C,V(0,1,0),.98,.26,ne)
fu=lambda c:nz(c*V(1,0,1))
cinta(10,[c+fu(c)*.10+V(0,.34,0) for c in C[3:-3]],V(0,1,0),.18,.16,go)
cinta(10,[pt(t,max(c[1]-.52,yb(t)+.1),.19) for t,c in((-TB+2*TB*i/110,C[i]) for i in range(111)) if .36<t<.86],V(0,1,0),.34,.2,ne)
cinta(10,[pt(t,max(c[1]-.52,yb(t)+.1),.19) for t,c in((-TB+2*TB*i/110,C[i]) for i in range(111)) if -.86<t<-.36],V(0,1,0),.34,.2,ne)
def tras(k):  # k 0..1 de una articulación a la otra por atrás
    t=TB+(2*math.pi-2*TB)*k;h=max(0,math.sin(math.pi*k))**.8;y=YF+.10+1.32*h;return pt(t,y,.46)
tube(10,[tras(.17+.66*i/22) for i in range(23)],.42,tubo,4,20)
PV=tras(0)
for a,b in((0,1),(1,-1)):
    k=lambda q:a+b*q
    tube(10,[tras(k(q)) for q in(.145,.155,.17,.20,.23,.26,.275)],lambda u:.56-.13*sst(.55,1,u),go,5,20)
    P=[tras(k(q))-fu(tras(k(q)))*(.02 if q<.05 else .10) for q in(0,.04,.07,.11,.155)]
    cinta(10,cr(P,8),V(0,1,0),.80,.22,ne);cinta(10,[q+fu(q)*.10 for q in cr(P,8)[3:22]],V(0,1,0),.46,.10,ne)
    q=tras(k(.112));n=fu(q);lathe(10,[(.001,.0),(.19,0),(.19,.10),(.14,.15),(.001,.16)],ss,q+n*.02,tuple(n),20)
    q=tras(k(0));n=V(0,0,1 if q[2]>0 else -1);X=V(-1,0,0)
    lathe(10,[(.98,-.16),(.98,.22),(.90,.30),(.001,.30)],ne,q,tuple(n),48)
    ext(10,rr(2.3,1.02,.5,8,cx=.62),.36,ne,(),.10,q+n*.42,tuple(X),(0,1,0) ,4)
    ext(10,rr(1.5,.46,.22,6,cx=.45),.08,go,(),.03,q+n*.61,tuple(X),(0,1,0),3)
# 9 visor VF1: marco articulado, faja negra, perillas estriadas y pantalla transparente. Se modela abajo y se gira a la posición levantada
GIRO=27;SL=math.radians(18);Mk=marca()
X0=PV[0]+.95;AX=8.6;BZ=abs(PV[2])+.72;Y0=PV[1]+.90;SUB=AX*math.tan(SL)*.96;dd=V(math.cos(SL-math.radians(101)),math.sin(SL-math.radians(101)),0)
def marco(f): c=math.cos(f);s=math.sin(f);return V(X0+AX*abs(c)**.96*(1 if c>0 else -1),0,BZ*abs(s)**.93*np.sign(s))+V(0,Y0+SUB*abs(c)**.96,0)
def largo(f):
    c=max(0,math.cos(f));e=max(0,1-(abs(f)/math.radians(82))**7);return 1.55+.55*e+8.2*c**.95
FF=[math.radians(-82+164*i/120) for i in range(121)]
nf=lambda f:nz(np.cross(marco(f+.01)-marco(f-.01),dd))*(-1)
def nfo(f): n=nf(f);return n if n.dot(marco(f)*V(1,0,1)-V(X0,0,0))>0 else -n
A=[]
for f in FF:
    m=marco(f);n=nfo(f);l=largo(f);A.append([m+dd*(l*j/18)+n*.03 for j in range(19)]+[m+dd*(l*(18-j)/18)-n*.03 for j in range(19)])
loft(9,A,m_('gl'),True,True,(1,1),None,50)
b=[a[18] for a in A];b=[A[0][k] for k in range(4,18,3)]+b+[A[-1][k] for k in range(16,3,-3)]
tube(9,b,.042,filo,1,8,smooth=False)
tube(9,[marco(math.radians(-87+174*i/60))-dd*.05 for i in range(61)],.23,go,2,14)
cinta(9,[marco(f)+dd*.66+nfo(f)*.07 for f in [math.radians(-86+172*i/110) for i in range(111)]],-dd,1.22,.09,ne)
for g in(-52,-20,20,52):
    f=math.radians(g);n=nfo(f);lathe(9,[(.001,.0),(.19,0),(.19,.10),(.13,.17),(.001,.18)],go,marco(f)+dd*.62+n*.10,tuple(n),20)
for g in(-73,73):
    f=math.radians(g);n=nfo(f);c=marco(f)+dd*1.02+n*.09;u,v,w=basis(tuple(n));pf=[(.35,0),(.35,.20),(.80,.22),(.92,.27),(.92,.60),(.84,.68),(.60,.68),(.42,.46),(.001,.44)]
    rs=[[c+w*h+(u*math.cos(a)+v*math.sin(a))*r*(1+(.02*math.copysign(1,math.sin(a*54+.4)) if .8<r else 0)) for a in np.linspace(0,2*math.pi,216,endpoint=False)] for r,h in pf]
    loft(9,rs,ne,True,True,(1,1),None,35);lathe(9,[(.24,.40),(.24,.52),(.19,.56),(.001,.56)],ss,c,tuple(n),20);ext(9,circ(.10,6),.02,ne,(),.003,c+n*.565,u,v)
for g in(-38,-31,-24,-17,-10,10,17,24,31,38):
    f=math.radians(g);n=nfo(f);tu=basis(tuple(n));c=marco(f)+dd*(2.7+.25*math.cos(f*2))+n*.045
    tube(9,[c+(tu[0]*math.cos(a)+tu[1]*math.sin(a))*.115 for a in np.linspace(0,2*math.pi,14,endpoint=False)],.022,filo,1,6,closed=True)
for sg in(1,-1):   # bieleta que une la articulación con el marco
    z=sg*(abs(PV[2])+.50);c=V(PV[0],PV[1],z)
    ext(9,suave([(-.62,0),(-.35,-.55),(.35,-.62),(1.3,-.72),(2.1,-.70),(2.35,-.1),(2.0,.42),(1.0,.46),(-.2,.55)],6),.22,ne,(),.07,c,(math.cos(SL),math.sin(SL),0),(-math.sin(SL),math.cos(SL),0),3)
    lathe(9,[(.24,0),(.24,.09),(.17,.16),(.001,.18)],ne,c+V(1.05*math.cos(SL),1.05*math.sin(SL)-.12,sg*.11),(0,0,sg),24)
grupo(Mk,Matrix.Translation(Vector((PV[0],PV[1],0)))@Matrix.Rotation(math.radians(GIRO),4,'Z')@Matrix.Translation(Vector((-PV[0],-PV[1],0))))
# 7 nuquera de cuero, larga y con caída
T0,T1=math.radians(84),math.radians(276);nu,nv=96,40;fr=np.random.default_rng(8).uniform(0,6.28,8)
def cuero(u,v):
    t=T0+(T1-T0)*u;e=pt(t,yb(t)+.25,-.30);q=nz(e*V(1,0,1));bor=min(u,1-u);lg=7.4*(sst(-.045,.27,bor))**.85*(.90+.10*math.sin(math.pi*u))
    k=v*lg;on=v**1.3*(.34*math.sin(u*17+fr[0])+.22*math.sin(u*29+fr[1]+v*1.5)+.16*math.sin(u*9+fr[2]-v*2));z=.10*v*(math.sin(u*41+v*5+fr[3]))
    return e+V(0,-k,0)+q*(.10+2.1*v**1.25*(.55+.45*math.sin(math.pi*u))+on+z)
F=[[cuero(j/nu,i/nv) for j in range(nu+1)] for i in range(nv+1)]
K=[[F[i][j]-nz(F[i][j]*V(1,0,1))*.15 for j in range(nu+1)] for i in range(nv+1)]
A=[[F[i][j] for i in range(nv+1)]+[K[i][j] for i in range(nv,-1,-1)] for j in range(nu+1)]
o=loft(7,A,cu,True,True,(1,1),None,60);uvplana(o,'t_cuero',lambda v,n:(math.atan2(v[2],-v[0])*3.6,v[1]*.52))

gam=mat('x_gam',(.35,.35,.345),.95)   # revés de gamuza gris
o=loft(7,[[q-fu(q)*.012 for q in f] for f in K],gam,False,False,(1,1),None,60)
g_=o.data.polygons[len(o.data.polygons)//2]
if np.dot(g_.normal,fu(np.array(g_.center)))>0:o.data.flip_normals()
# ---------- interior ----------
mc=mat('x_mc',(.062,.063,.070),.40,0,cc=.15);gm=mat('x_gm',(.13,.13,.135),.6);sud=mat('t_sud',(1,1,1),.92,0,'gamuza','cuero_n',.5)
mar=mat('t_marino',(1,1,1),.9,0,'marino','forro_n',.6);web=TX_('webk',.75,0,'web_n');RED=mat('n_red',(1,1,1),.75,0,'red',alpha=True)
rad=math.radians
SI=lambda t,y,o: pt(t,y,o)*(V(.975,1,.97) if y>.45 else V(1-.025*max(0,min(1,(y+.6)/1.05)),1,1-.03*max(0,min(1,(y+.6)/1.05))))
def panel(p,t0,t1,f0,f1,o,th,m,n=24,k=8,S=SI):
    A=[]
    for i in range(n+1):
        t=t0+(t1-t0)*i/n;a,b=f0(t),f1(t);A.append([S(t,a+(b-a)*j/k,o) for j in range(k+1)]+[S(t,b-(b-a)*j/k,o-th) for j in range(k+1)])
    q=loft(p,A,m,True,True,(1,1),None,35);fixn(q);return q
# 4 red portante: armazón plástico atornillado, malla negra y los dos soportes perforados que regulan la altura
yr=lambda t:-1.0-1.75*sst(rad(35),rad(105),ang(t))
panel(4,rad(60),rad(300),lambda t:yr(t)-.42*min(1,.35+(ang(t)-rad(60))*3),lambda t:yr(t)+.42*min(1,.35+(ang(t)-rad(60))*3),-.30,.12,mc,120,4)
for g in(86,-86):
    g=rad(g);panel(4,g-rad(10),g+rad(10),lambda t:yr(t),lambda t:3.62-14*(t-g)**2,-.28,.12,mc,14,20)
at=lambda t:t%(2*math.pi)
panel(4,rad(136),rad(224),lambda t:.35,lambda t:1.75-.5*sst(rad(20),rad(44),abs(at(t)-math.pi)),-.28,.12,mc,40,6)
for a,b in((136,152),(168,192),(208,224)): panel(4,rad(a),rad(b),lambda t:yr(t),lambda t:.6,-.29,.12,mc,10,14)
for t,y in((rad(86),2.95),(-rad(86),2.95),(math.pi,1.05)):
    n=-normal_(t,y);c=SI(t,y,-.42)
    lathe(4,[(.56,-.05),(.56,.05),(.50,.08),(.30,.08)],mat('x_ara',(.50,.50,.48),.45,.6),c,tuple(n),36);lathe(4,[(.40,.05),(.40,.26),(.35,.31),(.22,.31),(.22,.2),(.001,.2)],mc,c,tuple(n),6,auto=20);lathe(4,[(.20,.18),(.20,.40),(.15,.44),(.001,.44)],rem,c,tuple(n),24)
for g in(72,-72,112,-112,146,-146,196,164):
    t=rad(g);q=SI(t,yr(t)-.12,-.42);n=-fu(q);lathe(4,[(.21,0),(.21,.05),(.15,.09),(.09,.09),(.09,.03),(.001,.03)],ss,q,tuple(n),20)
RT=4.55
def red(t,h): # h 0 abajo, 1 en la cúspide
    b=.05+1.15*sst(rad(118),rad(150),ang(t));y=b+(RT-b)*math.sin(h*math.pi/2);q=min(1,max(0,y/RT));r=plan(t)*.765*max(0,1-q**2.2)**(1/2.2)
    r*=1+(.013*math.sin(5*t+1)+.009*math.sin(9*t+2))*(1-h);return V(r*math.cos(t)+.05,y,r*math.sin(t))
NT=96;HH=[1-(1-i/26)**1.0 for i in range(27)]
def uvred(v,n):
    r=math.hypot(v[0],v[2]);s=4.6*math.atan2(r,max(.01,v[1]+.4));a=math.atan2(v[2],v[0]);return(s*math.cos(a)*.5,s*math.sin(a)*.5)
for inv in(0,1):
    R=[[red(2*math.pi*k/NT*(-1 if inv else 1),min(h,.9995)) for k in range(NT)] for h in HH];uvplana(loft(4,R,RED,True,False,(1,1),None,80),'n_red',uvred)
tube(4,[red(2*math.pi*k/72,0) for k in range(72)],.10,gm,1,8,closed=True)
for g in(38,-38): tube(4,[red(rad(g)*(1-.75*(i/14)**2),.01+.93*i/14)*1.004 for i in range(15)],.045,gm,2,6)
bt=lambda t:V(4.15*math.cos(t),1.20,3.35*math.sin(t))
BC=[bt(rad(136+88*i/40)) for i in range(41)];cinta(4,BC,V(0,1,0),1.02,.24,gm);cinta(4,[q+V(0,.42,0)-fu(q)*.06 for q in BC],V(0,1,0),.16,.22,gm)
for sg in(1,-1):
    q0=bt(rad(180-sg*36))+V(0,-.1,0);q1=SI(rad(180-sg*52),-.75,-.52);X=nz(q1-q0);L=np.linalg.norm(q1-q0)+.5;n=nz(np.cross(np.cross(X,-fu((q0+q1)/2)),X));Y=np.cross(n,X)
    H=[circ(.085,12,x,y) for x in(-L/2+.42,-L/2+.72,-L/2+1.02,-L/2+1.32) for y in(-.2,.2)]
    ext(4,rr(L,.92,.3,6),.12,mc,H,.03,q0+X*(L/2-.2),tuple(X),tuple(Y));lathe(4,[(.24,0),(.24,.06),(.16,.14),(.001,.16)],mc,q0+X*(L-.62)+n*.06,tuple(n),24)
    box(4,(.34,1.3,.34),gm,q0,tuple(X),tuple(Y),.05)
for g in(48,-48,104,-104):
    t=rad(g);a=red(t,.0);u=fu(a);cinta(4,cr([a+u*.75+V(0,-.35,0),a+u*.55+V(0,.2,0),a+u*.05+V(0,.42,0),a-u*.10+V(0,.25,0)],5),np.cross(u,V(0,1,0)),.36,.08,mc)
# 5 aro de cabeza: banda de sudor de cuero y correa plástica ranurada en la nuca
ea=lambda t,o=0:V((5.02+o)*math.cos(t)+.1,0,(4.12+o)*math.sin(t))
def Sb(t,y,o):
    q=ea(t,o);return q*V(1-.018*(y+.8),0,1-.018*(y+.8))+V(0,y-.55*sst(rad(75),rad(125),ang(t)),0)
E1=rad(126);en=lambda t:sst(0,rad(11),E1-abs(t))**.5
hs=lambda t:.92+.20*math.cos(t)**2+.06*math.sin(6*abs(t)+.4)
o=panel(5,-E1,E1,lambda t:-.75-hs(t)*(.45+.55*en(t))*1.05,lambda t:-.75+hs(t)*(.45+.55*en(t)),0,.20,sud,130,8,Sb);uvplana(o,'t_sud',lambda v,n:(math.atan2(v[2],v[0])*2.2,v[1]*.45))
panel(5,-rad(122),rad(122),lambda t:-1.15,lambda t:-.35,.16,.12,mc,110,3,Sb)
def nu_(t,dy=0,o=0):
    a=ang(t);return ea(t,o)*V(1-.05*sst(rad(120),rad(170),a),0,1)+V(0,-1.30-1.85*sst(rad(112),rad(160),a)+dy,0)
TS=[rad(114+132*i/70) for i in range(71)]
nrm=[nz(np.cross(nu_(t+.02)-nu_(t-.02),V(0,1,0))) for t in TS]
for dy in(-.36,.36): cinta(5,[nu_(t,dy) for t in TS],V(0,1,0),.27,.17,mc)
for g in(116,122,131,140,149,158,202,211,220,229,238,244):
    cinta(5,[nu_(rad(g-1.4+2.8*i/4)) for i in range(5)],V(0,1,0),.86,.15,mc)
cinta(5,[nu_(t,0,.10) for t in TS[24:47]],V(0,1,0),1.34,.16,mc)
for g in(160,163,166,169,191,194,197,200):
    q=nu_(rad(g),0,.0);u=fu(q);box(5,(.09,.62,.07),mc,q-u*.02,tuple(np.cross(V(0,1,0),u)),(0,1,0),.02)
for sg in(1,-1): # refuerzos exteriores
    cinta(5,[nu_(math.pi+sg*rad(16+24*i/10),.05,.42+.10*math.sin(i/10*math.pi)) for i in range(11)],V(0,1,0),1.0,.12,mc,taper=lambda k:1-.35*max(0,2*k-1)**3)
# 6 perilla de tres aspas
AX6=nz(V(-1,-.22,0));P6=nu_(math.pi,0,.16);u6,v6,_=basis(tuple(AX6))
lathe(6,[(.90,0),(1.0,.05),(1.0,.42),(.94,.48),(.60,.48)],gm,P6,tuple(AX6),240,auto=30,lob=lambda a:1+.022*math.copysign(1,math.sin(a*30+.3)))
lathe(6,[(.90,.46),(.90,.60),(.80,.70),(.45,.78),(.001,.80)],mc,P6,tuple(AX6),48)
for k in range(3):
    a=math.pi/2+k*2*math.pi/3;d=u6*math.cos(a)+v6*math.sin(a);ext(6,[(.0,-.2),(.86,-.2),(.92,-.05),(.80,.42),(.62,.56),(.0,.62)],.34,mc,(),.05,P6+AX6*.78,tuple(d),tuple(AX6),3)
lathe(6,[(.30,.7),(.28,1.36),(.20,1.42),(.001,1.42)],mc,P6,tuple(AX6),24)
# 8 correa de mentón y nuca: almohadillas de tela en Y, cinta tejida y broche
def almo(P,w,tp=None,off=0):
    C=resample(cr(P,16),.075)[0];sg=1 if P[0][2]>0 else -1;T=tan(C);W=np.array([nz(np.cross(V(.12,.1,sg),t_)) for t_ in T]);cinta(8,C,W,w,.14,mar,None,.10,.30,off=off,taper=tp);cinta(8,C,W,w,.14,mar,None,-.0,.30,off=off,taper=tp) if 0 else None
    for s_ in(1,-1): tube(8,[C[i]+W[i]*s_*w/2*(tp(i/(len(C)-1)) if tp else 1) for i in list(range(0,int(len(C)*.8),5))+list(range(int(len(C)*.8),len(C)-1))],.055,web,1,8,smooth=False)
for sg in(1,-1):
    A0=V(-4.75,-4.0,sg*2.15);F0=SI(sg*rad(66),-1.6,-.66);J=V(2.0,-6.3,sg*4.0)
    almo([A0,V(-3.7,-4.45,sg*3.45),V(-1.3,-5.25,sg*4.2),V(.6,-5.95,sg*4.15),J,V(2.35,-7.05,sg*3.75)],2.0,lambda k:(.60+.40*sst(.05,.75,k))*max(.05,1-max(0,(k-.86)/.14)**2.2)**.5)
    almo([F0,V(2.35,-3.4,sg*4.45),V(2.15,-5.0,sg*4.3),V(2.2,-6.9,sg*3.85)],1.55,lambda k:max(.05,1-max(0,(k-.88)/.12)**2.2)**.5,.03)
    def tira(P,w=.80):
        C=cr(P,10);cinta(8,C,np.array([nz(np.cross(V(.12,.1,sg),t_)) for t_ in tan(C)]),w,.09,web)
    R0=SI(rad(180-sg*10),-2.35,-.55);tira([A0+V(1.1,-.38,sg*1.1),A0+V(.35,-.05,sg*.35),A0+V(-.35,.35,-sg*.35),R0],.72)
    q=A0+V(-.12,.12,-sg*.12);X=nz(V(-.5,.35,-sg*.55));n=nz(np.cross(X,V(0,1,0))*sg*-1);n=n if n[0]<0 else -n;Y=np.cross(n,X)
    for d in(-.02,.34): ext(8,rr(.42,1.12,.1,4),.12,mc,[rr(.18,.80,.05,3)],.03,q+X*d+n*(.12+.1*(d>.1)),tuple(X),tuple(Y))
F0=SI(rad(66),-1.6,-.66);md=[F0+V(0,.1,.2),V(2.38,-3.4,4.83),V(2.18,-5.0,4.68),V(2.28,-6.9,4.17),V(2.6,-8.0,3.1),V(3.05,-8.65,1.6)]
C=cr(md+[V(3.2,-8.85,0)]+[q*V(1,1,-1) for q in md[::-1]],12)
cinta(8,C,np.array([nz(np.cross(q-V(-.5,-4,0),t_)) for q,t_ in zip(C,tan(C))]),.86,.09,web)
X8=nz(V(2.6,-8.0,3.1)-V(2.25,-6.9,4.05));c8=V(2.42,-7.5,3.62);n8=nz(np.cross(X8,np.cross(V(.4,-.35,1),X8)));Y8=np.cross(n8,X8)
box(8,(.95,1.12,.34),mc,c8+n8*.10,tuple(X8),tuple(Y8),.08);box(8,(.62,.78,.24),mc,c8+X8*.78+n8*.10,tuple(X8),tuple(Y8),.07);box(8,(.40,.30,.10),gm,c8+n8*.29,tuple(X8),tuple(Y8),.03)
for d in(-.58,-.76): box(8,(.10,1.12,.30),mc,c8+X8*d+n8*.1,tuple(X8),tuple(Y8),.03)
