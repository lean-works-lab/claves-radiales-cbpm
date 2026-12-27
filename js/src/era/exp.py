exec(open('era.py').read())
import time
t=time.time()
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
if '--ao' in sys.argv:
    sc.render.engine='CYCLES';sc.cycles.samples=20;sc.world=bpy.data.worlds.new('w');sc.world.light_settings.distance=1.6
    obs=[o for o in sc.objects]
    for o in obs:
        a=o.data.color_attributes.new('Color','BYTE_COLOR','CORNER');o.data.color_attributes.active_color=a
    for o in obs:
        for q in obs:q.hide_render=q is not o;q.select_set(q is o)
        bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        n=len(o.data.loops);b=np.empty(n*4,'f');at=o.data.color_attributes['Color'];at.data.foreach_get('color',b);vi=np.empty(n,'i');o.data.loops.foreach_get('vertex_index',vi);g=b.reshape(-1,4)[:,0];nv=len(o.data.vertices)
        P=np.empty(nv*3,'f');o.data.vertices.foreach_get('co',P);_,q=np.unique(np.round(P.reshape(-1,3),3),axis=0,return_inverse=True);q=q.ravel();ac=np.bincount(q[vi],g);ct=np.bincount(q[vi]);m=(ac/np.maximum(ct,1))[q]
        m=np.clip(m*1.15,0,1)**.7*.55+.45;o.data.color_attributes.remove(at);at=o.data.color_attributes.new('Color','BYTE_COLOR','POINT');c=np.ones((nv,4),'f');c[:,:3]=m[:,None];at.data.foreach_set('color',c.ravel());o.data.color_attributes.active_color=at
    print('ao',time.time()-t)
for o in sc.objects:o.hide_render=False;o.select_set(True)
bpy.ops.export_scene.gltf(filepath='era_raw.glb',export_format='GLB',export_yup=False,export_image_format='WEBP',export_image_quality=76,export_vertex_color='ACTIVE' if '--ao' in sys.argv else 'NONE',export_apply=False,export_tangents=False)
print('ok',time.time()-t)
