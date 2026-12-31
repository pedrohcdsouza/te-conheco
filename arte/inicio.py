import sys; from lib import *
reset(); world('#2a2868',.10)
wall=mat('wa','#2b2a63',.75,bump=.25,scale=9,var=.25); wall2=mat('w2','#1b1a3d',.6,bump=.1,scale=20)
floor=mat('flo','#2a2350',.16,bump=.05,scale=7,var=.35,coat=.6); stone=mat('st','#6f63ac',.55,bump=.25,scale=14,var=.25)
gold=mat('gd','#e0a35a',.22,1); black=mat('bk','#15101c',.6); skin=mat('sk','#b9714f',.5,sss=.2); skin2=mat('s2','#8a4d33',.5,sss=.2)
velv=mat('ve','#7a63cf',.9,bump=.15,scale=60,var=.15); amber=mat('am','#b3164a',.85,bump=.3,scale=70); cream=mat('cr','#23367f',.85,bump=.3,scale=70)
hair1=mat('h1','#2a1512',.5,bump=.6,scale=40); hair2=mat('h2','#15101c',.8,bump=1,scale=60); leaf=mat('lf','#4f8f7a',.4); pot=mat('po','#b4552f',.6)
bulb=mat('bu','#ffb454',1,emit=22)
def tube(pts,r,m,close=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; sp=c.splines.new('POLY'); sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts): p.co=(*map(float,q),1)
    sp.use_cyclic_u=close; c.materials.append(m); o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); return o
def ball(loc,r,m,seg=16): return lathe([(r*math.sin(a),-r*math.cos(a)) for a in np.linspace(0.001,math.pi-.001,10)],m,seg,loc=loc)
# parede com a fechadura
R,ZC,NK,BS=1.06,2.42,.52,.95
def key(d=0):
    r,n,b=R+d,NK+d,BS+d*1.15; a0=math.asin(n/r); zn=ZC-r*math.cos(a0)
    side=[(b+(n-b)*(1-(1-t)**1.25),zn*t) for t in np.linspace(0,1,24)][:-1]
    cir=[(r*math.sin(a),ZC-r*math.cos(a)) for a in np.linspace(a0,2*math.pi-a0,90)]
    return side+cir+[(-x,z) for x,z in side[::-1]]
K=key(); n=len(K); C0=1.5
def out(x,z):
    dx,dz=x,z-C0; t=min(5/abs(dx) if abs(dx)>1e-6 else 1e9,(8-C0)/dz if dz>1e-6 else (C0/-dz if dz<-1e-6 else 1e9)); return (dx*t,max(0,C0+dz*t))
O=[out(*p) for p in K]; v=[(x,y,z) for y in(0,.38) for x,z in K]+[(x,y,z) for y in(0,.38) for x,z in O]; f=[]
for i in range(n-1): f+=[(i,i+1,2*n+i+1,2*n+i),(i,n+i,n+i+1,i+1),(n+i,3*n+i,3*n+i+1,n+i+1)]
obj('wall',v,f,wall,False)
def plate(d0,d1,y0,y1,m):
    A,B=key(d0),key(d1); v=[(x,y,z) for y in(y0,y1) for P in(A,B) for x,z in P]; f=[]
    for i in range(n-1): f+=[(i,n+i,n+i+1,i+1),(n+i,3*n+i,3*n+i+1,n+i+1),(i,i+1,2*n+i+1,2*n+i)]
    bevel(obj('pl',v,f,m,False),.006)
plate(0,.17,-.05,0,gold); plate(.045,.125,-.062,-.04,wall2)
for d,r in((0,.022),(.17,.026)): tube([(x,-.05,z) for x,z in key(d)],r,gold)
S=key(.085); L=np.r_[0,np.cumsum([math.dist(S[i],S[i+1]) for i in range(n-1)])]
for s in np.arange(.1,L[-1],.135): ball((np.interp(s,L,[p[0] for p in S]),-.065,np.interp(s,L,[p[1] for p in S])),.017,gold,10)
# molduras da parede
for sg in(-1,1):
    for d in(0,.07): tube([(sg*(1.42+d),-.01,.35+d),(sg*(1.42+d),-.01,4.6-d),(sg*(2.6-d),-.01,4.6-d),(sg*(2.6-d),-.01,.35+d)],.014,wall2 if d else gold,True)
    box(min(sg*1.12,sg*5),max(sg*1.12,sg*5),-.05,0,0,.2,wall2,.015)
for z,r in((4.95,.05),(5.08,.03)): tube([(-4,-.02,z),(4,-.02,z)],r,wall2)
# piso em espinha
for i in range(-14,14):
    for j in range(-26,1):
        x,y=i*.36,j*.36; box(x+.004,x+.356,y+.004,y+.356,-.05,random.uniform(-.004,0),floor,.004)
# degraus e varanda
for i,(a,b) in enumerate(((.02,.36),(.36,.7),(.7,1.04))): box(-1.6,1.6,a,3.6,-.02+i*.25,.25*(i+1),stone,.018)
B=.75
tube([(-3,3.45,B+.92),(3,3.45,B+.92)],.035,gold); tube([(-3,3.45,B+.12),(3,3.45,B+.12)],.018,gold)
for i in range(-12,13): tube([(i*.2,3.45,B+.1),(i*.2,3.45,B+.92)],.009,gold)
# poltronas
def rb(P,c,h,r):
    q=np.abs(P-np.array(c))-np.array(h)+r; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
CX,CY=.5,1.95; ST=B+.42
def chair(x,yaw):
    sdf(lambda P:smin(rb(P,(0,-.3,.36),(.36,.09,.36),.09),rb(P,(-.35,.03,.28),(.085,.36,.27),.08),rb(P,(.35,.03,.28),(.085,.36,.27),.08),rb(P,(0,.05,.26),(.3,.34,.15),.07),k=.035),(-.5,-.46,-.05),(.5,.46,.8),.018,velv,loc=(x,CY,B+.08),rot=(0,0,yaw))
    for a in(-.27,.27):
        for b in(-.27,.27): lathe([(.018,0),(.03,.14)],gold,12,loc=(x+a,CY+b,B))
chair(-CX,-.12); chair(CX,.12)
# casal, de costas, de maos dadas
def person(x,m,sk,hr,tilt,yaw,sg,long=False,s=1.08):
    z=ST; y=CY-.0
    def f(P):
        return smin(ell(P,(0,0,.25),(.2,.14,.34)),cap(P,(-.17,0,.44),(.17,0,.44),.075),cap(P,(0,0,.5),(tilt*.3,0,.68),.05),cap(P,(-sg*.21,0,.42),(-sg*.27,.12,.16),.058),cap(P,(sg*.2,0,.42),(sg*.27,.03,.2),.056),k=.06)
    sdf(f,(-.45,-.3,-.12),(.45,.35,.8),.016,m,loc=(x,y,z),scale=(s,)*3)
    # antebraco ate o centro
    e=np.array((x+sg*.27*s,y+.03*s,z+.2*s)); h=np.array((sg*-.02,CY-.02,ST+.17))
    lo=np.minimum(e,h)-.1; hi=np.maximum(e,h)+.1
    sdf(lambda P:cap(P,e,h,.052,.036),lo,hi,.012,m); ball(tuple(h),.05,sk)
    hx,hz=x+tilt*.36*s,z+.8*s
    sdf(lambda P:smin(ell(P,(0,0,0),(.088,.105,.12)),ell(P,(0,.105,-.012),(.018,.028,.024)),ell(P,(.09,0,-.01),(.014,.025,.032)),ell(P,(-.09,0,-.01),(.014,.025,.032)),k=.02),(-.15,-.16,-.16),(.15,.18,.16),.01,sk,loc=(hx,y,hz),rot=(0,tilt,yaw),scale=(s,)*3)
    if long: g=lambda P:smin(ell(P,(0,-.025,.03),(.104,.118,.115)),ell(P,(0,-.07,-.12),(.1,.07,.17)),k=.05)
    else: g=lambda P:smin(ell(P,(0,-.02,.045),(.108,.118,.105)),*[ell(P,(.085*math.cos(a)*math.sin(b),-.02+.09*math.sin(a)*math.sin(b),.055+.085*math.cos(b)),(.04,.04,.04)) for a in np.arange(0,6.2,.8) for b in(.5,1.1)],k=.012)
    sdf(g,(-.18,-.22,-.34),(.18,.17,.22),.011,hr,loc=(hx,y,hz),rot=(-.08,tilt,yaw),scale=(s,)*3)
person(-CX,amber,skin,hair1,.12,-.75,1,True); person(CX,cream,skin2,hair2,-.10,.75,-1)
# cidade
def city():
    V=[];F=[];W=[];G=[]; r=random.Random(11)
    def q(V,F,x0,x1,y,z0,z1): b=len(V); V+=[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)]; F.append((b,b+1,b+2,b+3))
    for lay,(y,hm) in enumerate(((26,3.4),(36,6),(48,9.5))):
        x=-13-lay*4
        while x<13+lay*4:
            w=r.uniform(1.3,2.8); h=hm*r.uniform(.45,1.05)+B; q(V,F,x,x+w,y+r.random(),-12,h)
            for i in range(int(w/.34)):
                for j in range(int((h+3)/.42)):
                    if r.random()<.36: X=x+.1+i*.34; Z=h-.35-j*.42; q(W,G,X,X+.15,y-.1,Z,Z+.22)
            x+=w+r.uniform(0,.3)
    return V,F,W,G
V,F,W,G=city(); obj('pred',V,F,mat('pr','#2a2468',1,emit=.16),False); k=len(G)
for p,(c,e) in enumerate((('#ffb454',9),('#ff8a4a',7),('#cdbcff',4))):
    fs=[g for i,g in enumerate(G) if (i*7919%10)//4==p]; 
    if fs: idx=[a for g in fs for a in g]; obj('jan',[W[a] for a in idx],[tuple(range(4*i,4*i+4)) for i in range(len(fs))],mat('j%d'%p,c,1,emit=e),False)
sky=bpy.data.materials.new('sky'); sky.use_nodes=True; N=sky.node_tree.nodes; LK=sky.node_tree.links; N.clear()
tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); cr=N.new('ShaderNodeValToRGB'); em=N.new('ShaderNodeEmission'); ou=N.new('ShaderNodeOutputMaterial')
LK.new(tc.outputs['Generated'],sx.inputs[0]); LK.new(sx.outputs['Z'],cr.inputs[0]); LK.new(cr.outputs[0],em.inputs[0]); LK.new(em.outputs[0],ou.inputs[0]); em.inputs[1].default_value=1.0
e=cr.color_ramp.elements; e[0].position=.40; e[0].color=hexc('#ff9a4f'); e[1].position=.86; e[1].color=hexc('#26235f')
for p,c in((.47,'#e0708a'),(.56,'#8a68cf'),(.68,'#4a3f9e')): z=e.new(p); z.color=hexc(c)
obj('ceu',[(-60,60,-20),(60,60,-20),(60,60,30),(-60,60,30)],[(0,1,2,3)],sky,False)
ball((2.7,55,11.1),1.0,mat('lua','#fff0d8',1,emit=5),32)
# varal de luzes
for x0,x1,y0,y1,z0,z1,sag in((-1.9,1.9,1.2,2.6,3.75,3.45,.42),(-1.9,1.9,3.0,1.6,3.5,4.0,.5)):
    P=[(x0+(x1-x0)*t,y0+(y1-y0)*t,z0+(z1-z0)*t-sag*4*t*(1-t)) for t in np.linspace(0,1,40)]; tube(P,.006,black)
    for i in range(2,40,4): x,y,z=P[i]; ball((x,y,z-.055),.034,bulb,14)
# plantas
def plant(x,y,z,s,seed):
    r=random.Random(seed); lathe([(0,0),(.13,0),(.17,.26),(.185,.28),(.185,.32),(.15,.32),(.14,.28),(0,.27)],pot,32,loc=(x,y,z),scale=(s,)*3)
    for i in range(26):
        a=r.uniform(0,6.28); l=r.uniform(.45,.85)*s; el=r.uniform(.75,1.4); V=[];F=[]
        for k in range(9):
            t=k/8; d=l*t*math.cos(el)*(1+.5*t); h=l*t*math.sin(el)-l*.35*t*t*t; w=.055*s*math.sin(math.pi*min(1,t*.95+.04))
            for q in(-1,0,1): V.append((x+d*math.cos(a)-q*w*math.sin(a),y+d*math.sin(a)+q*w*math.cos(a),z+.28*s+h+(.02*s if q else 0)))
        for k in range(8):
            for q in(0,1): F.append((3*k+q,3*k+q+1,3*k+q+4,3*k+q+3))
        obj('fo',V,F,leaf)
plant(-1.27,-.42,0,1.15,1); plant(1.3,-.36,0,.95,5)
# chave grande no chao
def chave(x,y,a,s):
    c,sn=math.cos(a),math.sin(a); T=lambda u,v,z=.05:(x+s*(u*c-v*sn),y+s*(u*sn+v*c),s*z)
    for dx,dy in((0,.105),(-.09,-.05),(.09,-.05)): tube([T(dx+.085*math.cos(t),dy+.085*math.sin(t)+.62) for t in np.linspace(0,6.1,36)],.022*s,gold,True)
    tube([T(0,.52),T(0,-.35)],.028*s,gold); 
    for v in(.47,.42,-.3): tube([T(0,v-.012),T(0,v+.012)],.045*s,gold)
    for v,l in((-.12,.13),(-.19,.09),(-.26,.14)): tube([T(0,v),T(l,v)],.024*s,gold)
chave(.12,-1.75,-.95,.95)
# luz
def L_(*a,**k): o=light(*a,**k); o.visible_camera=False; return o
def aim(o,at): o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler(); return o
aim(L_('AREA',(.3,5.5,5.2),1500,'#ff9a45',1.0),(0,-2.2,0))
aim(L_('AREA',(-1.7,1.0,3.6),60,'#ffb454',.6),(0,2,1.8))
aim(L_('AREA',(1.8,1.0,3.4),45,'#ff8a6a',.6),(0,2,1.8))
aim(L_('AREA',(-2.6,-5,4.2),150,'#7a6cff',2.2),(0,0,2)); aim(L_('AREA',(2.4,-4.5,1.6),45,'#b39cff',1.6),(0,0,1))
aim(L_('AREA',(0,-2.2,5.4),95,'#ffb980',.7),(0,0,2.6)); aim(L_('AREA',(-1.2,-2.6,.9),16,'#ffa860',.5),(-1.2,0,.5)); aim(L_('AREA',(1.2,-2.6,.9),16,'#ffa860',.5),(1.2,0,.5))
fog((-4.5,-7.5,-.01),(4.5,3.4,6.5),.011,'#e6dcff',.45)
cam=camera((0,-8.1,2.05),(0,0,2.0),40,844,1828); cam.data.clip_end=200
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=9.2; cam.data.dof.aperture_fstop=.45; cam.data.dof.aperture_blades=0
render(sys.argv[1],int(sys.argv[2]),int(sys.argv[3]))
