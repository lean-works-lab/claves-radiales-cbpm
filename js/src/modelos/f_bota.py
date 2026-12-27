PASO=.03
sm=lambda t:(lambda q:q*q*(3-2*q))(max(0,min(1,t)))
pk=m_('pk');c3=TX_('cinta3',.4,0,'cinta3_n')
B1=bvh(1)
eje=lambda y:3.75+max(0,(6.5-y))*.30
borra(10)
parche(10,B1,lambda u,v:((lambda a,y:((3.75+9*math.cos(a),y,8*math.sin(a)),(-9*math.cos(a),0,-8*math.sin(a))))(2*math.pi*u,11.45+2.0*v)),96,8,c3,lambda u,v:.05+.03*math.sin(math.pi*v)**.4,(17,1),True)
# refuerzo acanalado en la canilla y puntera de caucho
def can(u,v):
    a=(u-.5)*1.45;y=5.9+5.0*v;return (3.6+9*math.cos(a),y+2.2*math.cos(a),8*math.sin(a)),(-math.cos(a),-.24,-math.sin(a)*8/9)
parche(1,B1,can,30,96,pk,lambda u,v:.012+.17*sm(1.15*(1-((u*2-1)**4+(v*2-1)**6)))*(.45+.55*abs(math.sin(v*11*math.pi))**.6))
def pun(u,v):
    a=(u-.5)*2.9;return (10.4+7*math.cos(a),1.7+1.35*v,5*math.sin(a)),(-7*math.cos(a),0,-5*math.sin(a))
parche(1,B1,pun,64,26,pk,lambda u,v:.012+.15*sm(min(v,1-v)*9)*sm(min(u,1-u)*6)*(.5+.5*abs(math.sin(v*5*math.pi))**.5))
def tal(u,v):
    a=math.pi+(u-.5)*2.3;return (3.6+7*math.cos(a),1.7+1.5*v,5*math.sin(a)),(-7*math.cos(a),0,-5*math.sin(a))
parche(1,B1,tal,44,26,pk,lambda u,v:.012+.15*sm(min(v,1-v)*9)*sm(min(u,1-u)*6)*(.5+.5*abs(math.sin(v*5*math.pi))**.5))
w=mat('t_tir',(1,1,1),.62,0,'tir','cord_n',.6);cambia(9,'x_ti',w)
for o in PZ[9]:uvplana(o,'t_tir',lambda v,n:(v[0]*1.2,v[1]*1.2))
a=TX_('acol',.85,0,'acol_n')
for o in PZ[7]:
    for k in range(len(o.data.materials)):o.data.materials[k]=a
    uvplana(o,'t_acol',lambda v,n:(math.atan2(v[2],v[0]-3.7)*.62 if v[1]>6 else v[0]*.2,v[1]*.2))
b=TX_('barr',.42,.1,'barr_n')
for o in PZ[6]:
    for k in range(len(o.data.materials)):o.data.materials[k]=b
    uvplana(o,'t_barr',lambda v,n:(v[0]*.5,v[1]*.5))
