# Fechadura e portas em 3D, com fundo transparente. Uso: python3 pecas.py fechadura|lilas|vinho|verde|noite saida.png amostras
import sys; from lib import *
Q=sys.argv[1]; reset(); world('#5a50b0',.35)
gold=mat('gd','#e8a855',.24,1,bump=.04,scale=40); esmalte=mat('es','#231f5c',.35,coat=.8)
def tube(pts,r,m,close=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=5; sp=c.splines.new('POLY'); sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts): p.co=(*map(float,q),1)
    sp.use_cyclic_u=close; c.materials.append(m); o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); return o
def ball(loc,r,m,seg=20): return lathe([(r*math.sin(a),-r*math.cos(a)) for a in np.linspace(.001,math.pi-.001,12)],m,seg,loc=loc)
def key(d=0,R=1.0,ZC=2.3,NK=.40,BS=.78):
    r,n,b=R+d,NK+d,BS+d*1.15; a0=math.asin(n/r); zn=ZC-r*math.cos(a0); z0=-d
    side=[(b+(n-b)*(1-(1-t)**1.2),z0+(zn-z0)*t) for t in np.linspace(0,1,24)][:-1]
    cir=[(r*math.sin(a),ZC-r*math.cos(a)) for a in np.linspace(a0,2*math.pi-a0,110)]
    return side+cir+[(-x,z) for x,z in side[::-1]]
def chapa(P,y0,y1,m,bv=.02):
    n=len(P); v=[(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P]; o=obj('ch',v,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,False); return bevel(o,bv,3) if bv else o
def fechadura(luz):
    a=set(bpy.data.objects)
    chapa(key(.40),0,.12,gold,.05); chapa(key(.30),-.035,.05,esmalte,.015); chapa(key(.12),-.09,.05,gold,.03)
    for d,r in((.40,.045),(.29,.022),(.12,.035)): tube([(x,-.05,z) for x,z in key(d)],r,gold,True)
    S=key(.205); L=np.r_[0,np.cumsum([math.dist(S[i],S[i+1]) for i in range(len(S)-1)])]
    for s in np.arange(.12,L[-1],.235): ball((np.interp(s,L,[p[0] for p in S]),-.055,np.interp(s,L,[p[1] for p in S])),.036,gold,14)
    furo=chapa(key(0),-.13,-.10,luz,0); furo.is_holdout=True; return [o for o in bpy.data.objects if o not in a]
if Q=='fechadura':
    fechadura(mat('lz','#ffb454',1,emit=1.25)); W,H,cz,alt=600,760,1.46,4.75
else:
    cor={'lilas':'#7a5fe0','vinho':'#b0123f','verde':'#12807a','noite':'#4a0716'}[Q]
    tinta=mat('ti',cor,.32,bump=.16,scale=7,var=.22,coat=.5); fundo=mat('fu',cor,.5,bump=.2,scale=9,var=.3)
    arco=lambda d,b=0:[(1-d,b+d)]+[((1-d)*math.cos(a),2+(1-d)*math.sin(a)) for a in np.linspace(0,math.pi,70)]+[(-1+d,b+d)]
    chapa(arco(0),0,.16,gold,.03); chapa(arco(.055),-.05,.1,tinta,.02)
    alto=[p for p in arco(.2)]; 
    def painel(P):
        chapa(P,-.062,0,fundo,.004); tube([(x,-.06,z) for x,z in P],.034,tinta,True); tube([(x,-.075,z) for x,z in P],.012,gold,True)
    painel([(.78,1.92)]+[(.78*math.cos(a),2.02+.78*math.sin(a)) for a in np.linspace(0,math.pi,50)]+[(-.78,1.92)])
    for sg in(-1,1): painel([(sg*.78,.2),(sg*.78,.78),(sg*.09,.78),(sg*.09,.2)])
    for i in range(7): # leque no arco
        a=math.pi*(i+.5)/7; tube([(.2*math.cos(a),-.075,2.02+.2*math.sin(a)),(.7*math.cos(a),-.075,2.02+.7*math.sin(a))],.012,gold)
    tube([(.2*math.cos(a),-.08,2.02+.2*math.sin(a)) for a in np.linspace(0,math.pi,24)],.02,gold); ball((0,-.08,2.04),.06,gold)
    for o in fechadura(mat('lz','#ff5a3c' if Q=='noite' else '#ffc060',1,emit=1.6)):
        k=.235; o.location=(o.location[0]*k,o.location[1]*k-.07,o.location[2]*k+.95); o.scale=(k,)*3
    for z in(.55,1.75): box(-1.0,-.80,-.10,-.05,z-.05,z+.05,gold,.02); 
    W,H,cz,alt=520,780,1.5,3.06
def L_(*a,**k): o=light(*a,**k); o.visible_camera=False; return o
def aim(o,at): o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler(); return o
c0=(0,0,cz)
aim(L_('AREA',(-2.6,-3.2,cz+3),190,'#ffd9a8',1.6),c0); aim(L_('AREA',(3,-2.4,cz+.6),70,'#a898ff',1.4),c0); aim(L_('AREA',(-1.2,-4.5,cz-2.4),30,'#ff9a60',2.4),c0).visible_glossy=False
s=bpy.context.scene; s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
cam=camera((0,-9,cz),(0,0,cz),30,W,H); cam.data.type='ORTHO'; cam.data.ortho_scale=alt
render(sys.argv[2],int(sys.argv[3]))

# o furo da fechadura vira luz: âmbar nas comuns, brasa na da noite
import cv2
im=cv2.imread(sys.argv[2],-1).astype(np.float32)/255; a=im[...,3]
if a.min()<.5:
    n,rot=cv2.connectedComponents((a<.5).astype(np.uint8)); fora={rot[0,0],rot[0,-1],rot[-1,0],rot[-1,-1]}
    furo=np.isin(rot,[k for k in range(1,n) if k not in fora]).astype(np.float32); furo=cv2.GaussianBlur(cv2.dilate(furo,np.ones((3,3))),(0,0),.7)
    ys,xs=np.where(furo>.5); cy,cx=ys.min()+(ys.max()-ys.min())*.36,xs.mean(); R=(ys.max()-ys.min())*.72
    y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]; d=np.clip(np.hypot(x-cx,y-cy)/R,0,1)[...,None]
    A,B=((np.array([170,225,255]),np.array([48,140,250])) if Q!='noite' else (np.array([120,170,255]),np.array([28,40,225])))
    luz=(A*(1-d)+B*d)/255; f=furo[...,None]; cor=im[...,:3]*(a[...,None]>.02)
    halo=cv2.GaussianBlur(furo,(0,0),R*.10)[...,None]*(1-f)*.55*a[...,None]
    cor=1-(1-cor)*(1-halo*luz); cor=cor*(1-f)+luz*f; al=np.maximum(a,furo)[...,None]
    g=1+.10*(cor-.5); cor=np.clip((cor-.02)*1.12*g,0,1); cor=cor*(1-f)+luz*f
    cv2.imwrite(sys.argv[2],(np.concatenate([cor,al],2)*255).astype(np.uint8))
