for p in list(PZ):borra(p)
rg=np.random.default_rng(11)
def hoja(p,x0,x1,y0,y1,z,m,esc,esp,sd,alto=None,dorso=None,pico=.09):
    """muestra de tela con borde en zigzag, caída y pliegues suaves"""
    g=np.random.default_rng(sd);f=g.uniform(0,6.28,8);nx=72;ny=96;F=[];K=[];w=x1-x0;h=y1-y0
    def zz(s): return pico*(abs((s*2.6)%1-.5)*4-1)
    for i in range(ny+1):
        a=[];b=[];v=i/ny
        for j in range(nx+1):
            u=j/nx;x=x0+w*u;y=y0+h*v
            if j in(0,nx):x+=zz(v*h)*(1 if j else -1)
            if i in(0,ny):y+=zz(u*w)*(1 if i else -1)
            c=.13*math.sin(u*5+f[0]+v*2)*(1-.55*v)+.08*math.sin(u*11+f[1]-v*3)*(1-v)**.7+.10*math.sin(v*4+f[2])+.05*math.sin(u*7+v*9+f[3])
            e=(1-v)**2*.30*math.cos(u*math.pi*2+f[4]);d=c+e+max(0,v-.80)**1.6*max(0,u-.70)**1.2*-9
            q=alto(x,y) if alto else 0;a.append((x,y,z+d+esp/2+q));b.append((x,y,z+d-esp/2-q*.4))
        F.append(a);K.append(b)
    n=nx+1
    for S,s in((F,1),(K,-1)):
        vs=np.concatenate(S);fs=[];uv=[]
        for i in range(ny):
            for j in range(nx):
                q=[i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j][::s];fs.append(tuple(q));uv+=[(vs[k][0]*esc,vs[k][1]*esc) for k in q]
        mesh(p,vs,fs,uv,m if s>0 else (dorso or m),75)
    R=[(0,j) for j in range(n)]+[(i,nx) for i in range(1,ny+1)]+[(ny,j) for j in range(nx-1,-1,-1)]+[(i,0) for i in range(ny-1,0,-1)]
    vs=[];fs=[];uv=[]
    for i,j in R:vs+=[F[i][j],K[i][j]]
    N=len(R)
    for k in range(N):
        a=2*k;b=2*((k+1)%N);fs.append((a,a+1,b+1,b));uv+=[(k*.02,0),(k*.02,.02),(k*.02+.02,.02),(k*.02+.02,0)]
    o=mesh(p,vs,fs,uv,dorso or m,30);fixn(o);return F
nx_=TX_('nomex',.82,0,'nomex_n');ba=TX_('barr',.40,.15,'barr_n');ac=TX_('acol',.86,0,'acol_n');fo=TX_('forro',.8,0,'forro_n')
L=.2;ro=lambda x,y:.13*max(0,min(1-abs(((x+y)*L*4)%1-.5)*2,1-abs(((x-y)*L*4)%1-.5)*2))**.5
F=hoja(1,-7.4,1.4,0,12.4,2.5,nx_,.24,.10,1)
hoja(3,-6.0,3.2,0,13.2,.95,ba,.3,.07,2)
hoja(4,-4.4,5.1,0,14.0,-.75,ac,.2,.16,3,ro)
hoja(5,-2.6,7.2,0,14.7,-2.3,fo,.35,.09,4)
A=np.array(F);c3=TX_('cinta3',.38,0,'cinta3_n')
i0,i1=int(96*3.9/12.4),int(96*7.0/12.4);vs=[];fs=[];uv=[];G=A[i0:i1+1];n=G.shape[1];M=len(G)
for i in range(M):
    for j in range(n):vs.append(G[i,j]+V(0,0,.06))
for i in range(M-1):
    for j in range(n-1):q=[i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j];fs.append(tuple(q));uv+=[(vs[k][0]*.24,(k//n)/(M-1)) for k in q]
mesh(2,vs,fs,uv,c3,75)
for i in(0,M-1):
    v2=[];f2=[]
    for j in range(n):v2+=[G[i,j]+V(0,0,.06),G[i,j]-V(0,0,.01)]
    for j in range(n-1):f2.append((2*j,2*j+1,2*j+3,2*j+2))
    mesh(2,v2,f2,[(.5,.03)]*len(f2)*4,c3,75)
