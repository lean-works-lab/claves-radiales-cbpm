import bpy, bmesh, numpy as np, math, os
from mathutils import Vector, Matrix
TX=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tx')
bpy.ops.wm.read_factory_settings(use_empty=True)
col=bpy.context.scene.collection
V=lambda *a:np.array(a,float)
nz=lambda v:v/max(1e-9,np.linalg.norm(v))
PZ={}   # número de pieza -> objetos
MATS={}
def img(n,data=False):
    i=bpy.data.images.load(f'{TX}/{n}.png',check_existing=True); i.colorspace_settings.name='Non-Color' if data else 'sRGB'; return i
def mat(n,c=(1,1,1),r=.5,m=0,tex=None,nor=None,ns=1,cc=0,em=None,alpha=False):
    if n in MATS: return MATS[n]
    M=bpy.data.materials.new(n); M.use_nodes=True; nt=M.node_tree; b=nt.nodes.get('Principled BSDF') or nt.nodes.new('ShaderNodeBsdfPrincipled')
    c=tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)
    b.inputs['Base Color'].default_value=c+(1,); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if cc: b.inputs['Coat Weight'].default_value=cc; b.inputs['Coat Roughness'].default_value=.12
    if em: b.inputs['Emission Color'].default_value=em+(1,); b.inputs['Emission Strength'].default_value=1
    if tex:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=img(tex); nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
        if alpha: nt.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
    if nor:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=img(nor,True); q=nt.nodes.new('ShaderNodeNormalMap'); q.inputs['Strength'].default_value=ns; nt.links.new(t.outputs['Color'],q.inputs['Color']); nt.links.new(q.outputs['Normal'],b.inputs['Normal'])
    MATS[n]=M; return M
def add(p,ob,m,sm=True,auto=40):
    ob.data.materials.clear(); ob.data.materials.append(m)
    for f in ob.data.polygons: f.use_smooth=sm
    if ob.name not in col.objects: col.objects.link(ob)
    if sm: ob.data.set_sharp_from_angle(angle=math.radians(auto))
    PZ.setdefault(p,[]).append(ob); return ob
def mesh(p,vs,fs,uv,m,auto=40):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float,v)) for v in vs],[],fs); 
    if uv is not None:
        l=me.uv_layers.new(name='UVMap'); k=0
        for f in me.polygons:
            for li in f.loop_indices: l.data[li].uv=uv[k]; k+=1
    me.validate(); me.update(); o=bpy.data.objects.new('o',me); return add(p,o,m,True,auto)
def loft(p,rings,m,closed=True,caps=True,uvs=(1,1),vlen=None,auto=40):
    """rings: lista de anillos con igual cantidad de puntos"""
    R=[np.asarray(r,float) for r in rings];n=len(R[0]);vs=np.concatenate(R);fs=[];uv=[]
    if vlen is None: vlen=[i/(len(R)-1) for i in range(len(R))]
    k=n if closed else n-1
    for i in range(len(R)-1):
        for j in range(k):
            a,b=i*n+j,i*n+(j+1)%n; fs.append((a,b,b+n,a+n)); u0,u1=j/k*uvs[0],(j+1)/k*uvs[0];v0,v1=vlen[i]*uvs[1],vlen[i+1]*uvs[1]; uv+=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]
    if caps and closed:
        fs.append(tuple(range(n))[::-1]); uv+=[(0,0)]*n; q=(len(R)-1)*n; fs.append(tuple(range(q,q+n))); uv+=[(0,0)]*n
    o=mesh(p,vs,fs,uv,m,auto); fixn(o); return o
def fixn(o):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
def basis(ax):
    w=nz(np.asarray(ax,float));u=nz(np.cross(w,V(0,1,0) if abs(w[1])<.9 else V(0,0,-1)));return u,np.cross(w,u),w
def lathe(p,prof,m,c=(0,0,0),ax=(0,1,0),seg=32,uvs=(1,1),auto=40,rot=0,lob=None):
    u,v,w=basis(ax);c=np.asarray(c,float);rs=[]
    if ax==(0,1,0): u,v=V(1,0,0),V(0,0,-1)
    for r,h in prof:
        rs.append([c+w*h+(u*math.cos(a+rot)+v*math.sin(a+rot))*r*(lob(a) if lob else 1) for a in np.linspace(0,2*math.pi,seg,endpoint=False)])
    L=np.concatenate([[0],np.cumsum([math.dist(prof[i],prof[i-1]) for i in range(1,len(prof))])]);return loft(p,rs,m,True,prof[0][0]>.001 or prof[-1][0]>.001,uvs,L/L[-1],auto)
def cr(P,n=14,closed=False):
    P=[np.asarray(q,float) for q in P];N=len(P);o=[]
    G=(lambda i:P[i%N]) if closed else (lambda i:P[max(0,min(N-1,i))] if 0<=i<N else (2*P[0]-P[1] if i<0 else 2*P[-1]-P[-2]))
    for i in range(N if closed else N-1):
        a,b,c,d=G(i-1),G(i),G(i+1),G(i+2)
        for k in range(n):
            t=k/n;o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed:o.append(P[-1])
    return np.array(o)
def tan(C,closed=False):
    if closed: return np.array([nz(C[(i+1)%len(C)]-C[i-1]) for i in range(len(C))])
    return np.array([nz(C[min(i+1,len(C)-1)]-C[max(i-1,0)]) for i in range(len(C))])
def tube(p,P,r,m,n=12,seg=10,uvs=1,smooth=True,rib=None,closed=False):
    C=cr(P,n,closed) if smooth else np.asarray(P,float);T=tan(C,closed);u=nz(np.cross(T[0],V(.13,.31,.94)));rs=[]
    CL=np.vstack([C,C[:1]]) if closed else C;L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(CL,axis=0),axis=1))])
    for i in range(len(C)):
        u=nz(u-T[i]*u.dot(T[i]));w=np.cross(T[i],u);q=r(i/(len(C)-1)) if callable(r) else r
        rs.append([C[i]+(u*math.cos(a)+w*math.sin(a))*q for a in np.linspace(0,2*math.pi,seg,endpoint=False)])
    if closed: rs.append(rs[0]); 
    return loft(p,rs,m,True,not closed,(1,L[-1]*uvs),L/L[-1],60)
def resample(C,step):
    C=np.asarray(C);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]);n=max(2,int(L[-1]/step)+1);s=np.linspace(0,L[-1],n);return np.stack([np.interp(s,L,C[:,k]) for k in range(3)],1),s
RS=np.random.default_rng(7)
def cinta(p,C,W,w,t,m,vs=None,puff=0,tile=1.0,mface=None,off=0,taper=None,closed=False,quilt=0,ribete=False,arr=1.0):
    """Cinta o almohadilla. Sección cerrada con cantos redondos; las acolchadas llevan arrugas y ribete cosido."""
    C=np.asarray(C,float)
    if puff:
        C2,_=resample(C,.075);L0=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]);s2=np.linspace(0,L0[-1],len(C2))
        if np.ndim(W)>1: W=np.stack([np.interp(s2,L0,np.asarray(W)[:,k]) for k in range(3)],1)
        C=C2
    T=tan(C,closed);n=len(C);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]);mt=17 if puff else 9
    ple=[(RS.uniform(0,L[-1]),RS.uniform(-.35,.35),RS.uniform(.016,.045)*arr,RS.uniform(.07,.16),RS.uniform(-1,1),RS.uniform(.4,1.1)) for _ in range(int(L[-1]*1.5))] if puff else []
    top=[];bot=[];OR=[]
    for i in range(n):
        wi=np.asarray(W[i] if np.ndim(W)>1 else W,float);wi=nz(wi-T[i]*wi.dot(T[i]));N=np.cross(T[i],wi);k=i/(n-1);ww=w*(taper(k) if taper else 1)
        if puff: ww*=1+.018*math.sin(L[i]*3.1+w)+.012*math.sin(L[i]*7.3)
        fin=min(k,1-k)*L[-1];e=math.sqrt(1-(1-min(1,fin/.32))**2) if puff and not closed else 1;a=[];b=[]
        for j in range(mt):
            x=math.sin((j/(mt-1)*2-1)*math.pi/2)
            if puff:
                h=(t/2+puff*(.12+.88*e))*max(0,1-abs(x)**3.4)**.62;q=0
                for s0,sl,am,an,xc,ax in ple: q-=am*math.exp(-((L[i]-s0-sl*x)/an)**2-((x-xc)/ax)**2)
                h+=q*max(0,1-abs(x)**6);hb=t*.4*max(0,1-abs(x)**4)**.6
            else: h=t/2*(1-abs(x)**8)**.5;hb=h
            a.append(C[i]+wi*x*ww/2+N*(h+off));b.append(C[i]+wi*x*ww/2-N*(hb-off))
        top.append(a);bot.append(b);OR.append((C[i]-wi*ww/2+N*off,C[i]+wi*ww/2+N*off,N,wi))
    def cara(S,flip,mm,full):
        vsx=np.concatenate(S);fs=[];uv=[];X=[(math.sin((j/(mt-1)*2-1)*math.pi/2)+1)/2 for j in range(mt)]
        for i in range(n-1):
            for j in range(mt-1):
                q=[i*mt+j,i*mt+j+1,(i+1)*mt+j+1,(i+1)*mt+j];l0,l1=(L[i]/L[-1],L[i+1]/L[-1]) if full else (L[i]*tile,L[i+1]*tile);sx=1 if full or not puff else w*tile
                t4=[(X[j]*sx,1-l0),(X[j+1]*sx,1-l0),(X[j+1]*sx,1-l1),(X[j]*sx,1-l1)]
                if not flip:q=q[::-1];t4=t4[::-1]
                fs.append(tuple(q));uv+=t4
        return mesh(p,vsx,fs,uv,mm,85)
    if puff:
        cara(top,True,mface or m,bool(mface));cara(bot,False,m,False)
        if ribete:  # cinta de borde cosida por todo el contorno
            P=[o[0] for o in OR]+[o[1] for o in OR][::-1];tube(p,P[::2],.062,WKM(),2,8,2.2,closed=True)
        for i in(0,-1):
            q=list(top[i])+list(bot[i])[-2:0:-1];mesh(p,q,[tuple(range(len(q)))[::(1 if i else -1)]],[(0,0)]*len(q),m)
    else:
        cara(top,True,mface or m,bool(mface));cara(bot,False,m,False)
        for i in(0,-1): # extremos
            q=list(top[i])+list(bot[i])[::-1];mesh(p,q,[tuple(range(len(q)))[::(1 if i else -1)]],[(0,0)]*len(q),m)
def WKM(): return MATS['t_webk']
def place(o,c=(0,0,0),X=(1,0,0),Y=(0,1,0),s=1):
    X=nz(np.asarray(X,float));Y=np.asarray(Y,float);Y=nz(Y-X*X.dot(Y));Z=np.cross(X,Y);M=Matrix([[X[k]*s,Y[k]*s,Z[k]*s,c[k]] for k in range(3)]+[[0,0,0,1]]);o.data.transform(M);return o
def ext(p,out,t,m,holes=(),bev=.04,c=(0,0,0),X=(1,0,0),Y=(0,1,0),seg=2,s=1,uvbox=None,auto=35):
    """Placa: contorno 2D con perforaciones, espesor y canto redondeado"""
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=max(0,t/2-bev);cu.bevel_depth=bev;cu.bevel_resolution=seg;cu.offset=-bev
    for q in [out,*holes]:
        sp=cu.splines.new('POLY');sp.points.add(len(q)-1);sp.use_cyclic_u=True
        for i,a in enumerate(q):sp.points[i].co=(a[0],a[1],0,1)
    o=bpy.data.objects.new('t',cu);col.objects.link(o);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o)
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0008);bmesh.ops.dissolve_limit(bm,angle_limit=.004,verts=bm.verts,edges=bm.edges);bmesh.ops.triangulate(bm,faces=bm.faces);l=bm.loops.layers.uv.verify()
    bx=uvbox or (0,0,1,1)
    for f in bm.faces:
        for lp in f.loops:lp[l].uv=((lp.vert.co.x-bx[0])/(bx[2]-bx[0]),(lp.vert.co.y-bx[1])/(bx[3]-bx[1]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();ob=bpy.data.objects.new('o',me);place(ob,c,X,Y,s);return add(p,ob,m,True,auto)
def rr(w,h,r,n=6,cx=0,cy=0):
    o=[]
    for sx,sy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for k in range(n+1):
            a=math.radians(a0+90*k/n);o.append((cx+sx*(w/2-r)+r*math.cos(a),cy+sy*(h/2-r)+r*math.sin(a)))
    return o
def circ(r,n=24,cx=0,cy=0,sy=1): return [(cx+r*math.cos(a),cy+r*sy*math.sin(a)) for a in np.linspace(0,2*math.pi,n,endpoint=False)]
def suave(P,n=8): return [tuple(q[:2]) for q in cr([(*a,0) for a in P],n,True)]
def box(p,s,m,c=(0,0,0),X=(1,0,0),Y=(0,1,0),b=.05): return ext(p,rr(s[0],s[1],min(b*1.6,min(s[:2])*.45),4),s[2],m,(),b,c,X,Y)
def quad(p,w,h,m,c,X=(1,0,0),Y=(0,1,0)):
    o=mesh(p,[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],m);return place(o,c,X,Y)
def grupo(o0,M):  # aplica una matriz a los objetos creados después de la marca
    for p,L in PZ.items():
        for o in L[o0.get(p,0):]: o.data.transform(M)
def marca(): return {p:len(L) for p,L in PZ.items()}

def tornillo(p,c,ax,r=.13,m=None,osc=None):
    lathe(p,[(r*1.25,0),(r*1.25,.03),(r,.035),(r*.98,r*.45),(r*.75,r*.72),(r*.5,r*.78),(r*.46,r*.5),(.001,r*.5)],m,c,ax,24,auto=32)
def partir(o,mx):
    """Divide las aristas largas para que la sombra por vértice tenga detalle"""
    bm=bmesh.new();bm.from_mesh(o.data)
    for _ in range(5):
        E=[e for e in bm.edges if e.calc_length()>mx]
        if not E:break
        bmesh.ops.subdivide_edges(bm,edges=E,cuts=1,use_grid_fill=False);bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
    bm.to_mesh(o.data);bm.free()
