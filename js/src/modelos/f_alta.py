PASO=.034
al=mat('inox',(.80,.81,.825),.21,1);neg=mat('x_ne',(.075,.077,.08),.42,.2);lona=mat('x_lona',(.68,.05,.05),.7,0,None,'cord_n',.3);rojo=mat('x_pr',(.74,.05,.05),.32,0,cc=.5);ama=mat('x_ama',(.80,.68,.36),.33,0,cc=.6)
cambia(9,'x_rd',al);quita(9,'x_wt');cambia(5,'x_al',rojo);cambia(8,'x_ss',neg);cambia(3,'gl',ama);cambia(1,'x_al',m_('br'))
for d in((0,1,0),(0,0,1)):
    box(8,(13.3 if d[1] else .5,.5 if d[1] else 13.3,.16),neg,(-.32,0,0),(0,1,0),(0,0,1),.05)
aro(9,[(6.93,-.12),(7.12,-.1),(7.16,.1),(7.12,.32),(6.93,.34)],neg,(0,0,0),(1,0,0),96)
rng=np.random.default_rng(5);f1=rng.uniform(0,6.28,9)
R_=[]
for i in range(27):
    t=i/26;x=5.15+2.75*t;rg=[]
    for k in range(168):
        a=2*math.pi*k/168;w=.05*sum(math.sin((7+3*j)*a+f1[j]+t*(2+j*.6))*math.cos(t*(3+j)+f1[-j-1]) for j in range(5))
        r=6.93+.10*min(1,t*8)*min(1,(1-t)*8+.4)+.16*math.sin(math.pi*t)+max(-.1,w)*math.sin(math.pi*min(1,t*1.1))
        rg.append((x,r*math.sin(a),r*math.cos(a)))
    R_.append(rg)
loft(9,R_,lona,True,False,(60,6),None,70)
for x in(5.2,5.45):aro(9,[(6.93,-.05),(7.12,-.04),(7.12,.04),(6.93,.05)],neg if x<5.3 else lona,(x,0,0),(1,0,0),96)
curvo(9,TX_('nfg',.32,.5),6.975,1.0,4.7,.50,.29-.02)
curvo(9,TX_('nfg',.32,.5),6.975,4.7,1.0,math.pi-.50,math.pi-.27)
