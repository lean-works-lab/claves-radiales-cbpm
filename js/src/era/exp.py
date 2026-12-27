exec(open('era.py').read())
import time
t=t0=time.time()
def tris(o): return sum(len(f.vertices)-2 for f in o.data.polygons)
sc=bpy.context.scene
lo=1e9;tot={}
for p,L in sorted(PZ.items()):
    for o in bpy.context.selected_objects:o.select_set(False)
    for o in L:
        if not o.data.uv_layers:o.data.uv_layers.new(name='UVMap')
        o.data.uv_layers[0].name='UVMap';o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();j=bpy.context.view_layer.objects.active;j.name='p%02d'%p;j.data.name=j.name
    tot[p]=tris(j)
    co=np.array([v.co for v in j.data.vertices]);print(p,tot[p],co.min(0).round(2),co.max(0).round(2))
print('tris',sum(tot.values()))
for o in sc.objects: partir(o,.42 if o.name!='p01' else .8)
print('tris con detalle',sum(tris(o) for o in sc.objects))
if '--ao' in sys.argv:
    sc.render.engine='CYCLES';sc.cycles.samples=28;sc.world=bpy.data.worlds.new('w');obs=list(sc.objects)
    miny=min(v.co.y for o in obs for v in o.data.vertices)-.01
    me=bpy.data.meshes.new('piso');S=20;cx,cz=1.6,1.4;me.from_pydata([(cx-S,miny,cz+S),(cx+S,miny,cz+S),(cx+S,miny,cz-S),(cx-S,miny,cz-S)],[],[(0,1,2,3)]);l=me.uv_layers.new(name='UVMap');[setattr(l.data[k],'uv',q) for k,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    piso=bpy.data.objects.new('piso',me);sc.collection.objects.link(piso);vid=[m for m in bpy.data.materials if m.name=='gl']
    def hornea(o,dist,solo):
        sc.world.light_settings.distance=dist
        for q in obs+[piso]: q.hide_render=(q is not o) if solo else False;q.select_set(q is o)
        bpy.context.view_layer.objects.active=o;at=o.data.color_attributes.new('T','BYTE_COLOR','CORNER');o.data.color_attributes.active_color=at
        bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        n=len(o.data.loops);b=np.empty(n*4,'f');at=o.data.color_attributes['T'];at.data.foreach_get('color',b);vi=np.empty(n,'i');o.data.loops.foreach_get('vertex_index',vi);nv=len(o.data.vertices)
        P=np.empty(nv*3,'f');o.data.vertices.foreach_get('co',P);N=np.empty(n*3,'f');o.data.corner_normals.foreach_get('vector',N);ky=np.round(np.c_[P.reshape(-1,3)[vi],N.reshape(-1,3)*2],2);_,q=np.unique(ky,axis=0,return_inverse=True);q=q.ravel()
        m=np.bincount(q,b.reshape(-1,4)[:,0])/np.bincount(q);o.data.color_attributes.remove(at);return m[q]
    for o in obs:
        a=hornea(o,1.4,True);b=hornea(o,5.,False);at=o.data.color_attributes.new('Color','BYTE_COLOR','CORNER');c=np.ones((len(a),4),'f');c[:,0]=np.clip(a*1.08,0,1);c[:,1]=np.clip(b*1.05,0,1);c[:,2]=0
        at.data.foreach_set('color_srgb' if False else 'color',c.ravel());o.data.color_attributes.active_color=at
    # sombra del piso con las mismas luces del estudio
    im=bpy.data.images.new('sombra',768,768,float_buffer=True);mt=bpy.data.materials.new('piso');mt.use_nodes=True;t=mt.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;mt.node_tree.nodes.active=t;piso.data.materials.append(mt)
    def luz(p,sx,sy,e):
        L=bpy.data.lights.new('l','AREA');L.shape='RECTANGLE';L.size=sx;L.size_y=sy;L.energy=e;q=bpy.data.objects.new('l',L);sc.collection.objects.link(q);q.location=p;q.rotation_euler=(Vector((1,5,0))-Vector(p)).to_track_quat('-Z','Y').to_euler();return q
    LU=[luz((-16,24,16),14,10,9000),luz((20,16,6),5,16,3500),luz((2,30,-4),22,18,9000)];sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[1].default_value=.9;sc.cycles.samples=160
    def pinta(oc):
        for q in obs:q.hide_render=oc;q.select_set(False)
        piso.hide_render=False;piso.select_set(True);bpy.context.view_layer.objects.active=piso;sc.render.bake.use_pass_direct=True;sc.render.bake.use_pass_indirect=True;sc.render.bake.use_pass_color=False;bpy.ops.object.bake(type='DIFFUSE');a=np.empty(768*768*4,'f');im.pixels.foreach_get(a);return a.reshape(768,768,4)[...,:3].mean(2)
    con=pinta(False);sin=pinta(True);k=np.clip(1-con/np.maximum(sin,1e-4),0,1)[::-1]
    from PIL import Image,ImageFilter
    A=Image.fromarray((np.clip(k,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6));yy,xx=np.mgrid[0:768,0:768];bo=np.clip((1-np.maximum(abs(xx/383.5-1),abs(yy/383.5-1)))*6,0,1);A=Image.fromarray((np.asarray(A)*bo).astype('uint8'))
    z=Image.new('RGBA',(768,768),(20,18,16,0));z.putalpha(A);z.save('sombra.webp',quality=70,method=6);print('sombra',k.max(),miny)
    for q in LU+[piso]:bpy.data.objects.remove(q)
    print('ao',time.time()-t0)
for o in sc.objects:o.hide_render=False;o.select_set(True)
bpy.ops.export_scene.gltf(filepath='era_raw.glb',export_format='GLB',export_yup=False,export_image_format='WEBP',export_image_quality=80,export_vertex_color='ACTIVE' if '--ao' in sys.argv else 'NONE',export_apply=False,export_tangents=False)
print('ok',time.time()-t0)
