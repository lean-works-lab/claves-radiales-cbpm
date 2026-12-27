def curva(o):
    me=o.data;n=len(me.vertices);P=np.empty(n*3,'f');me.vertices.foreach_get('co',P);P=P.reshape(-1,3);t=np.clip((P[:,1]-.6)/5.3,0,.9995);k=(1-t**2.4)**(1/2.4)/np.sqrt(1-t*t);k=np.minimum(k,3.2);P[:,0]*=k;P[:,2]*=1+(k-1)*.92;me.vertices.foreach_set('co',P.ravel());me.update()
for p in(1,2,3,4,10):
    for o in PZ[p]:curva(o)
cu=TX_('cuero',.62,0,'cuero_n')
cambia(7,'x_cuf',cu)
for o in PZ[7]:uvplana(o,'t_cuero',lambda v,n:(math.atan2(v[2],v[0])*1.6,v[1]*.28))
rf=TX_('refl',.36,.2,None,.3);cambia(2,'x_rff',rf)
for o in PZ[2]:uvplana(o,'t_refl',lambda v,n:(math.atan2(v[2],-v[0])*4.5,v[1]*.55))
