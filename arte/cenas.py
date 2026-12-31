# Uma cena por dinâmica, na mesma varanda. Uso: python3 cenas.py NOME saida.png amostras porcentagem
import sys; from lib import *
NOME=sys.argv[1]
CEUS={ # horizonte -> alto
 'termometro':('#ffd070','#ff8a3a','#f0504a','#a03a7c','#3b2468'), 'euvoce':('#ff9ac0','#d873d8','#9a5fe0','#5b3fb4','#2a2268'),
 'lorota':('#8fb8e8','#5c8fd0','#3f68b0','#2a4480','#182650'), 'cabeca':('#58c8a8','#2c8f8a','#1f6078','#1c3a62','#101e40'),
 'sintonia':('#8f7ae0','#5c4ab8','#3a3090','#221f66','#121238'), 'picante':('#ff8a7a','#ff4f7c','#d02a72','#7a1c62','#2e1040'),
 'luz':('#d02838','#94142c','#5c0c22','#340818','#16040c')}
CEU=CEUS[NOME]; QUENTE={'termometro':('#ff8a35',1900),'euvoce':('#ff9a70',1400),'lorota':('#9fc4ff',900),'cabeca':('#8ff0cc',900),'sintonia':('#ffb060',1300),'picante':('#ff5a6a',1700),'luz':('#ff1f2a',750)}[NOME]
JANELAS={'termometro':.16,'euvoce':.36,'lorota':.26,'cabeca':.2,'sintonia':.34,'picante':.3,'luz':.018}[NOME]
reset(); world('#2a2868',.10)
wall=mat('wa','#2b2a63',.75,bump=.25,scale=9,var=.25); wall2=mat('w2','#1b1a3d',.6,bump=.1,scale=20)
floor=mat('flo','#2a2350',.16,bump=.05,scale=7,var=.35,coat=.6); stone=mat('st','#6f63ac',.55,bump=.25,scale=14,var=.25)
gold=mat('gd','#e0a35a',.22,1); black=mat('bk','#15101c',.6); skin=mat('sk','#b9714f',.5,sss=.2); skin2=mat('s2','#8a4d33',.5,sss=.2)
velv=mat('ve','#7a63cf',.9,bump=.15,scale=60,var=.15); amber=mat('am','#b3164a',.85,bump=.3,scale=70); cream=mat('cr','#23367f',.85,bump=.3,scale=70)
hair1=mat('h1','#2a1512',.5,bump=.6,scale=40); hair2=mat('h2','#15101c',.8,bump=1,scale=60); leaf=mat('lf','#4f8f7a',.4); pot=mat('po','#b4552f',.6)
bulb=mat('bu',{'luz':'#ff2a20','picante':'#ff7a70','lorota':'#ffe0a8'}.get(NOME,'#ffb454'),1,emit=22 if NOME!='luz' else 9)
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
POSE={'termometro':(.05,-.35,-.05,.35),'euvoce':(.02,-1.35,-.02,1.35),'lorota':(-.14,.85,-.2,1.2),'cabeca':(.2,-.2,-.05,.25),'sintonia':(.42,-.45,-.42,.45),'picante':(.4,-1.3,-.4,1.3)}
if NOME!='luz':
    a1,a2,b1,b2=POSE[NOME]; person(-CX,amber,skin,hair1,a1,a2,1,True); person(CX,cream,skin2,hair2,b1,b2,-1)
else: # as poltronas vazias, com as roupas deixadas para trás
    for x,m,w,y in((-CX+.13,mat('pano1','#d01030',.8,bump=.4,scale=25),.17,-.12),(CX-.13,mat('pano2','#2a3f96',.8,bump=.4,scale=25),.2,.12)):
        def pano(P,w=w): 
            o=.012*np.sin(P[...,0]*46)+.02*np.sin(P[...,0]*17+P[...,2]*6); Q=P.copy(); Q[...,1]=Q[...,1]+o
            return smin(rb(Q,(0,-.42,.42),(w,.02,.33),.02),rb(Q,(0,-.30,.755),(w,.14,.022),.02),rb(Q,(.02,-.19,.6),(w*.9,.02,.15),.02),k=.05)
        sdf(pano,(-.34,-.54,.0),(.34,-.08,.86),.013,m,loc=(x,CY,B+.08),rot=(0,0,y))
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
                    if r.random()<JANELAS: X=x+.1+i*.34; Z=h-.35-j*.42; q(W,G,X,X+.15,y-.1,Z,Z+.22)
            x+=w+r.uniform(0,.3)
    return V,F,W,G
V,F,W,G=city(); obj('pred',V,F,mat('pr',{'termometro':'#5a2350','picante':'#4a1440','luz':'#12060c','lorota':'#1c2f5a','cabeca':'#12304a'}.get(NOME,'#2a2468'),1,emit=.16),False); k=len(G)
for p,(c,e) in enumerate((('#ffb454',9),('#ff8a4a',7),('#cdbcff',4))):
    fs=[g for i,g in enumerate(G) if (i*7919%10)//4==p]; 
    if fs: idx=[a for g in fs for a in g]; obj('jan',[W[a] for a in idx],[tuple(range(4*i,4*i+4)) for i in range(len(fs))],mat('j%d'%p,c,1,emit=e),False)
sky=bpy.data.materials.new('sky'); sky.use_nodes=True; N=sky.node_tree.nodes; LK=sky.node_tree.links; N.clear()
tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); cr=N.new('ShaderNodeValToRGB'); em=N.new('ShaderNodeEmission'); ou=N.new('ShaderNodeOutputMaterial')
LK.new(tc.outputs['Generated'],sx.inputs[0]); LK.new(sx.outputs['Z'],cr.inputs[0]); LK.new(cr.outputs[0],em.inputs[0]); LK.new(em.outputs[0],ou.inputs[0]); em.inputs[1].default_value=1.0
e=cr.color_ramp.elements; e[0].position=.40; e[0].color=hexc(CEU[0]); e[1].position=.86; e[1].color=hexc(CEU[4])
for p,c in((.47,CEU[1]),(.56,CEU[2]),(.68,CEU[3])): z=e.new(p); z.color=hexc(c)
obj('ceu',[(-60,60,-20),(60,60,-20),(60,60,30),(-60,60,30)],[(0,1,2,3)],sky,False)
if NOME=='termometro': ball((0,58,7.2),4.3,mat('sol','#ffb23a',1,emit=7),48)
elif NOME=='cabeca': ball((-2.2,57,10.2),1.9,mat('lua','#e8fff4',1,emit=3.2,var=.18,scale=1.1),40)
elif NOME=='lorota':
    ball((2.4,57,10.6),1.5,mat('lua','#eaf3ff',1,emit=5),40); ball((3.1,55.2,10.9),1.42,mat('sombra',CEU[2],1,emit=1),40)
elif NOME=='luz': ball((2.7,55,11.1),1.0,mat('lua','#ff3a30',1,emit=1.6),32)
elif NOME!='sintonia': ball((2.7,55,11.1),1.0,mat('lua','#fff0d8',1,emit=5),32)
rr=random.Random(5)
if NOME in('cabeca','sintonia','lorota'):
    st=mat('estrela','#ffffff',1,emit=9)
    for _ in range(90): ball((rr.uniform(-9,9),59,rr.uniform(8,16)),rr.uniform(.02,.055),st,6)
if NOME=='cabeca': # aurora
    for k,(cor,z0,amp) in enumerate((('#4dffb0',9.2,1.5),('#38d8d8',11.2,1.1))):
        m=bpy.data.materials.new('au'); m.use_nodes=True; N2=m.node_tree.nodes; L2=m.node_tree.links; N2.clear()
        tc2=N2.new('ShaderNodeTexCoord'); sp2=N2.new('ShaderNodeSeparateXYZ'); rp=N2.new('ShaderNodeValToRGB'); em2=N2.new('ShaderNodeEmission'); tr=N2.new('ShaderNodeBsdfTransparent'); mx=N2.new('ShaderNodeMixShader'); o2=N2.new('ShaderNodeOutputMaterial')
        em2.inputs[0].default_value=hexc(cor); em2.inputs[1].default_value=1.5; rp.color_ramp.elements[0].position=0; rp.color_ramp.elements[0].color=(0,0,0,1); rp.color_ramp.elements[1].position=1; rp.color_ramp.elements[1].color=(0,0,0,1); q=rp.color_ramp.elements.new(.22); q.color=(.75,.75,.75,1)
        L2.new(tc2.outputs['Generated'],sp2.inputs[0]); L2.new(sp2.outputs['Z'],rp.inputs[0]); L2.new(rp.outputs[0],mx.inputs[0]); L2.new(tr.outputs[0],mx.inputs[1]); L2.new(em2.outputs[0],mx.inputs[2]); L2.new(mx.outputs[0],o2.inputs[0])
        V2=[];F2=[]
        for i in range(90):
            x=-10+20*i/89; zz=z0+amp*.45*math.sin(x*.7+k*2)+.25*math.sin(x*2.1)
            V2+=[(x,56-k+1.2*math.sin(x*.9+k),zz),(x,56-k+1.2*math.sin(x*.9+k),zz+3.0+.5*math.sin(x*3))]
        for i in range(89): F2.append((2*i,2*i+2,2*i+3,2*i+1))
        obj('au',V2,F2,m)
if NOME=='sintonia': # fogos
    for (cx,cz,R0,cor,sem) in ((-2.0,10.6,2.3,'#ffc050',1),(2.3,11.4,1.9,'#ff6aa0',2),(.4,8.3,1.3,'#8fd0ff',3)):
        r3=random.Random(sem); fm=mat('fogo%d'%sem,cor,1,emit=16)
        for i in range(46):
            a=r3.uniform(0,6.28); el=math.acos(r3.uniform(-1,1)); u=(math.sin(el)*math.cos(a),math.cos(el)*.3,math.sin(el)*math.sin(a)); l0=R0*r3.uniform(.35,.6); l1=R0*r3.uniform(.85,1.05)
            tube([(cx+u[0]*l,54+u[1]*l,cz+u[2]*l-.09*l*l/R0) for l in np.linspace(l0,l1,7)],.034,fm); ball((cx+u[0]*l1,54+u[1]*l1,cz+u[2]*l1-.09*l1*l1/R0),.055,fm,6)
if NOME=='lorota': # chuva fina
    ch=mat('chuva','#cfe4ff',.3,emit=.55)
    for _ in range(170):
        x,y,z=rr.uniform(-1.6,1.6),rr.uniform(3.7,8),rr.uniform(1,5); tube([(x,y,z),(x+.03,y,z+rr.uniform(.12,.26))],.0035,ch)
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
aim(L_('AREA',(.3,5.5,5.2),QUENTE[1],QUENTE[0],1.0),(0,-2.2,0))
aim(L_('AREA',(-1.7,1.0,3.6),60,'#ffb454',.6),(0,2,1.8))
aim(L_('AREA',(1.8,1.0,3.4),45,'#ff8a6a',.6),(0,2,1.8))
aim(L_('AREA',(-2.6,-5,4.2),150,'#7a6cff',2.2),(0,0,2)); aim(L_('AREA',(2.4,-4.5,1.6),45,'#b39cff',1.6),(0,0,1))
aim(L_('AREA',(0,-2.2,5.4),95,'#ffb980',.7),(0,0,2.6)); aim(L_('AREA',(-1.2,-2.6,.9),16,'#ffa860',.5),(-1.2,0,.5)); aim(L_('AREA',(1.2,-2.6,.9),16,'#ffa860',.5),(1.2,0,.5))
if NOME in('picante','luz'):
    wx=mat('cera','#fff0dc',.5,sss=.4); fl=mat('chama','#ff9a3c',1,emit=30)
    for x,y,z,h in((-.86,.18,0,.2),(.84,.2,0,.15),(-.8,.52,.25,.14),(.78,.5,.25,.2),(-1.05,1.2,.75,.24),(1.05,1.25,.75,.18),(0,2.2,.75,.3)):
        z+=.25 if y<1 else 0; lathe([(0,0),(.045,0),(.045,h),(.03,h-.01),(0,h-.012)],wx,20,loc=(x,y,z)); lathe([(.001,0),(.013,.02),(.009,.05),(.001,.085)],fl,12,loc=(x,y,z+h)); light('POINT',(x,y,z+h+.07),2.2,'#ff9a4a',.03)
if NOME=='luz':
    for o_ in bpy.data.objects:
        if o_.type=='LIGHT' and o_.data.type=='AREA' and o_.data.color[2]>.5: o_.data.energy*=.16
fog((-4.5,-7.5,-.01),(4.5,3.4,6.5),.024 if NOME=='lorota' else .011,CEU[1] if NOME in('picante','luz','cabeca') else '#e6dcff',.45)
cam=camera((0,-8.1,2.05),(0,0,2.0),40,844,1828); cam.data.clip_end=200
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=9.2; cam.data.dof.aperture_fstop={'sintonia':1.5,'cabeca':.8,'lorota':.7}.get(NOME,.45); cam.data.dof.aperture_blades=0
q=bpy.context.scene.render; q.use_border=q.use_crop_to_border=True; q.border_min_x,q.border_max_x=0,1; q.border_min_y,q.border_max_y=1-1220/1828,1-500/1828
render(sys.argv[2],int(sys.argv[3]),int(sys.argv[4]))
