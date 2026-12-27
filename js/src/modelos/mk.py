# python3 mk.py <id> [--ao]   arma un modelo a partir de src/<id>.glb más las mejoras de f_<id>.py
import sys,os,time,json;t0=time.time();ID=sys.argv[1]
exec(open('lib.py').read())
import re
B={ # materiales comunes: color, rugosidad, metal, capa brillante
 'ss':((.78,.79,.80),.27,1,0),'al':((.72,.73,.745),.40,1,0),'br':((.78,.58,.30),.30,1,0),'ru':((.075,.075,.078),.74,0,0),'pk':((.09,.09,.093),.46,0,0),'pd':((.10,.10,.103),.42,0,0),
 'gr':((.085,.085,.088),.62,0,0),'pr':((.76,.055,.045),.30,0,.6),'rd':((.76,.055,.045),.30,0,.6),'po':((.80,.07,.05),.26,.25,.5),'wh':((.90,.90,.88),.4,0,0),'wt':((.90,.90,.885),.38,0,.2),
 'tx':((.90,.90,.89),.5,0,0),'lb':((.90,.90,.88),.42,0,.2),'st':((.75,.08,.06),.4,0,0),'bu':((.05,.22,.58),.34,0,.4),'ye':((.95,.75,.06),.42,0,.2),'gd':((.62,.47,.20),.38,1,0),'ng':((.93,.36,.10),.45,0,0),'ho':((.05,.05,.05),.8,0,0),
 'kk':((.07,.07,.072),.6,0,0),'ga':((.50,.52,.535),.55,.8,0),'y':((.93,.66,.02),.40,0,.45)}
UM={}
try: UM=json.load(open('um.json')).get(ID,{})
except Exception: pass
try: B.update(json.loads(open('col.json').read()).get(ID,{}))
except FileNotFoundError: pass
def TX_(n,r=.4,cc=0,nor=None,m=0): return mat('t_'+n,(1,1,1),r,m,n,nor,.6,cc)
def m_(n):
    n=re.sub(r'\.\d+$','',n)
    if n in('gl','jg','hu'): return MATS.get(n) or mat(n,(.87,.91,.92),.05)
    if n in B:
        c,r,k,cc=B[n];return MATS.get('x_'+n) or mat('x_'+n,c,r,k,cc=cc)
    return MATS.get('x_'+n) or mat('x_'+n,ORI.get(n,(.5,.5,.5)),.6)
ORI={}
def carga(f):
    antes=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f)
    for o in [o for o in bpy.data.objects if o not in antes]:
        if o.type!='MESH': continue
        pn=int(re.match(r'p(\d+)',o.name)[1]);me=o.data;me.transform(Matrix.Rotation(-math.pi/2,4,'X')@o.matrix_world);o.parent=None;o.matrix_world=Matrix.Identity(4)
        for k,m in enumerate(me.materials):
            b=m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
            if b: c=b.inputs['Base Color'].default_value;ORI[re.sub(r'\.\d+$','',m.name)]=tuple((x*12.92 if x<.0031308 else 1.055*x**(1/2.4)-.055) for x in c[:3])
            me.materials[k]=MM(m.name)
        for c in list(o.users_collection): c.objects.unlink(o)
        col.objects.link(o);PZ.setdefault(pn,[]).append(o)
def MM(n): return m_(n)
def nom(m): return m.name
def quita(p,*ns,donde=None):
    """borra las caras con esos materiales (o todas si no se nombra ninguno), y si se pide, solo donde se cumple la condición"""
    for o in list(PZ.get(p,[])):
        bm=bmesh.new();bm.from_mesh(o.data);L=[f for f in bm.faces if (not ns or o.data.materials[f.material_index].name.split('.')[0] in ns) and (donde is None or donde(f.calc_center_median()))];bmesh.ops.delete(bm,geom=L,context='FACES');bm.to_mesh(o.data);bm.free()
        if not len(o.data.polygons): PZ[p].remove(o);bpy.data.objects.remove(o)
def cambia(p,a,nuevo):
    for o in PZ.get(p,[]):
        for k,m in enumerate(o.data.materials):
            if m.name.split('.')[0]==a:o.data.materials[k]=nuevo
def uvplana(o,mn,f):
    """coordenadas de textura calculadas desde la posición, para las caras de un material"""
    if not o.data.uv_layers:o.data.uv_layers.new(name='UVMap')
    l=o.data.uv_layers[0].data
    for q in o.data.polygons:
        if o.data.materials[q.material_index].name==mn:
            for li in q.loop_indices:
                v=o.data.vertices[o.data.loops[li].vertex_index].co;l[li].uv=f(v,q.normal)
def borra(p):
    for o in PZ.pop(p,[]): bpy.data.objects.remove(o)
def curvo(p,m,r,x0,x1,a0,a1,eje=(1,0,0),c=(0,0,0),n=24,flip=False,giro=0):
    """etiqueta que sigue un cilindro: ancho a lo largo del eje, alto en el ángulo"""
    u,v,w=basis(eje);c=np.asarray(c,float);vs=[];uv=[];fs=[]
    if tuple(eje)==(1,0,0): u,v=V(0,0,1),V(0,1,0)
    if tuple(eje)==(0,1,0): u,v=V(0,0,1),V(1,0,0)
    if tuple(eje)==(1,0,0) and math.sin(a1)<math.sin(a0)-1e-3: a0,a1=a1,a0
    for i in range(n+1):
        a=a0+(a1-a0)*i/n
        for x in(x0,x1): vs.append(c+w*x+(u*math.cos(a)+v*math.sin(a))*r)
    for i in range(n):
        q=[2*i,2*i+1,2*i+3,2*i+2];t=[(0,i/n),(1,i/n),(1,(i+1)/n),(0,(i+1)/n)]
        if giro: t=[(y,1-x if tuple(eje)==(1,0,0) else x) for x,y in t]
        if flip: t=[(1-x,1-y) for x,y in t]
        fs.append(tuple(q));uv+=t
    o=mesh(p,vs,fs,uv,m,80);fo=np.array(o.data.polygons[n//2].normal);ce=np.array(o.data.polygons[n//2].center)-c;ce=ce-w*ce.dot(w)
    if fo.dot(ce)<0: o.data.flip_normals()
    return o
def aro(p,prof,m,c=(0,0,0),ax=(1,0,0),seg=48,uvs=(1,1),lob=None):
    """anillo o tubo hueco: perfil cerrado, sin tapas"""
    u,v,w=basis(ax);c=np.asarray(c,float);prof=list(prof)+[prof[0]]
    return loft(p,[[c+w*h+(u*math.cos(a)+v*math.sin(a))*r*(lob(a) if lob else 1) for a in np.linspace(0,2*math.pi,seg,endpoint=False)] for r,h in prof],m,True,False,uvs,None,38)
def bvh(p,*ns):
    from mathutils.bvhtree import BVHTree
    vs=[];fs=[]
    for o in PZ[p]:
        k=len(vs);vs+=[tuple(v.co) for v in o.data.vertices];fs+=[tuple(i+k for i in f.vertices) for f in o.data.polygons if not ns or o.data.materials[f.material_index].name in ns]
    return BVHTree.FromPolygons(vs,fs)
def parche(p,B,f,nu,nv,m,alto,uvs=(1,1),cierra=False):
    """tira pegada a una superficie: f(u,v) da (origen, dirección) del rayo; alto puede ser función de (u,v)"""
    T=[];Bo=[]
    for i in range(nv+1):
        a=[];b=[]
        for j in range(nu+1):
            o,d=f(j/nu,i/nv);h=B.ray_cast(Vector(o),Vector(d).normalized())
            if h[0] is None: return print('sin superficie',p,i,j)
            d=V(*Vector(d).normalized());q=V(*h[0]);e=alto(j/nu,i/nv) if callable(alto) else alto;a.append(q-d*e);b.append(q+d*.03)
        T.append(a);Bo.append(b)
    n=nu+1;vs=np.concatenate(T+Bo);N=(nv+1)*n;fs=[];uv=[]
    for i in range(nv):
        for j in range(nu):
            q=[i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j];fs.append(tuple(q));uv+=[(j/nu*uvs[0],i/nv*uvs[1]),((j+1)/nu*uvs[0],i/nv*uvs[1]),((j+1)/nu*uvs[0],(i+1)/nv*uvs[1]),(j/nu*uvs[0],(i+1)/nv*uvs[1])]
    L=[(j,j+1) for j in range(nu)]+[(nv*n+j+1,nv*n+j) for j in range(nu)]
    if not cierra: L+=[((i+1)*n,i*n) for i in range(nv)]+[(i*n+nu,(i+1)*n+nu) for i in range(nv)]
    for a,b in L: fs.append((b,a,a+N,b+N));uv+=[(0,0),(.02,0),(.02,.02),(0,.02)]
    o=mesh(p,vs,fs,uv,m,42);fixn(o);return o
if os.path.exists(f'base/{ID}.glb') and not os.path.exists(f'base/{ID}.no'): carga(f'base/{ID}.glb')
if os.path.exists(f'f_{ID}.py'): exec(open(f'f_{ID}.py').read())
sc=bpy.context.scene
tris=lambda o:sum(len(f.vertices)-2 for f in o.data.polygons)
for p,L in sorted(PZ.items()):
    for o in bpy.context.selected_objects:o.select_set(False)
    for o in L:
        if not o.data.uv_layers:o.data.uv_layers.new(name='UVMap')
        o.data.uv_layers[0].name='UVMap';o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1: bpy.ops.object.join()
    j=bpy.context.view_layer.objects.active;j.name='p%02d'%p;j.data.name=j.name
A=np.concatenate([np.array([v.co for v in o.data.vertices]) for o in sc.objects]);lo,hi=A.min(0),A.max(0);D=float(np.linalg.norm(hi-lo));a0=sum(tris(o) for o in sc.objects)
for o in sc.objects: partir(o,D*globals().get('PASO',.022))
print(ID,'tris',a0,'->',sum(tris(o) for o in sc.objects),'caja',lo.round(1),hi.round(1))
if '--ao' in sys.argv:
    sc.render.engine='CYCLES';sc.cycles.samples=24;sc.world=bpy.data.worlds.new('w');obs=list(sc.objects);claros=[o for o in obs if any(m.name.split('.')[0] in('gl','jg','hu') for m in o.data.materials)]
    miny=float(lo[1])-D*.0006;S=D*.85;cx,cz=float((lo[0]+hi[0])/2),float((lo[2]+hi[2])/2);cz+=D*.03
    me=bpy.data.meshes.new('piso');me.from_pydata([(cx-S,miny,cz+S),(cx+S,miny,cz+S),(cx+S,miny,cz-S),(cx-S,miny,cz-S)],[],[(0,1,2,3)]);l=me.uv_layers.new(name='UVMap');[setattr(l.data[k],'uv',q) for k,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    piso=bpy.data.objects.new('piso',me);sc.collection.objects.link(piso)
    def hornea(o,dist,solo):
        sc.world.light_settings.distance=dist
        for q in obs+[piso]: q.hide_render=(q is not o) if solo else (q in claros and q is not o);q.select_set(q is o)
        bpy.context.view_layer.objects.active=o;at=o.data.color_attributes.new('T','BYTE_COLOR','CORNER');o.data.color_attributes.active_color=at;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        n=len(o.data.loops);b=np.empty(n*4,'f');at=o.data.color_attributes['T'];at.data.foreach_get('color',b);vi=np.empty(n,'i');o.data.loops.foreach_get('vertex_index',vi);nv=len(o.data.vertices)
        P=np.empty(nv*3,'f');o.data.vertices.foreach_get('co',P);N=np.empty(n*3,'f');o.data.corner_normals.foreach_get('vector',N);ky=np.round(np.c_[P.reshape(-1,3)[vi]*25/D,N.reshape(-1,3)*2],2);_,q=np.unique(ky,axis=0,return_inverse=True);q=q.ravel()
        m=np.bincount(q,b.reshape(-1,4)[:,0])/np.bincount(q);o.data.color_attributes.remove(at);return m[q]
    for o in obs:
        a=hornea(o,D*.06,True);b=hornea(o,D*.2,False);at=o.data.color_attributes.new('Color','BYTE_COLOR','CORNER');c=np.ones((len(a),4),'f');c[:,0]=np.clip(a*1.08,0,1);c[:,1]=np.clip(b*1.05,0,1);c[:,2]=0;at.data.foreach_set('color',c.ravel());o.data.color_attributes.active_color=at
    im=bpy.data.images.new('sombra',512,512,float_buffer=True);mt=bpy.data.materials.new('piso');mt.use_nodes=True;t=mt.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;mt.node_tree.nodes.active=t;piso.data.materials.append(mt);E=D/24
    def luz(p,sx,sy,e):
        L=bpy.data.lights.new('l','AREA');L.shape='RECTANGLE';L.size=sx*E;L.size_y=sy*E;L.energy=e*E*E;q=bpy.data.objects.new('l',L);sc.collection.objects.link(q);q.location=(cx+p[0]*E,miny+p[1]*E,cz+p[2]*E);q.rotation_euler=(Vector((cx,miny+5*E,cz))-q.location).to_track_quat('-Z','Y').to_euler();return q
    LU=[luz((-16,24,16),14,10,9000),luz((20,16,6),5,16,3500),luz((2,30,-4),22,18,9000)];sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[1].default_value=.9;sc.cycles.samples=130
    def pinta(oc):
        for q in obs:q.hide_render=oc;q.select_set(False)
        piso.hide_render=False;piso.select_set(True);bpy.context.view_layer.objects.active=piso;sc.render.bake.use_pass_direct=True;sc.render.bake.use_pass_indirect=True;sc.render.bake.use_pass_color=False;bpy.ops.object.bake(type='DIFFUSE');a=np.empty(512*512*4,'f');im.pixels.foreach_get(a);return a.reshape(512,512,4)[...,:3].mean(2)
    k=np.clip(1-pinta(False)/np.maximum(pinta(True),1e-4),0,1)[::-1]
    from PIL import Image,ImageFilter
    A=Image.fromarray((k*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6));yy,xx=np.mgrid[0:512,0:512];bo=np.clip((1-np.maximum(abs(xx/255.5-1),abs(yy/255.5-1)))*6,0,1);A=Image.fromarray((np.asarray(A)*bo).astype('uint8'))
    z=Image.new('RGBA',(512,512),(20,18,16,0));z.putalpha(A);z.save(f'out/{ID}-sombra.webp',quality=68,method=6)
    json.dump(dict(l=round(2*S,2),x=round(cx,2),z=round(cz,2)),open(f'out/{ID}.json','w'))
    for q in LU+[piso]:bpy.data.objects.remove(q)
for o in sc.objects:o.hide_render=False;o.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'out/{ID}_raw.glb',export_format='GLB',export_yup=False,export_image_format='WEBP',export_image_quality=82,export_vertex_color='ACTIVE' if '--ao' in sys.argv else 'NONE',export_apply=False,export_tangents=False)
print('ok',ID,round(time.time()-t0,1))
