import bpy, numpy as np, math, random
from mathutils import Vector
from skimage.measure import marching_cubes
random.seed(4); np.random.seed(4)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def hexc(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(name,col,rough=.6,metal=0,emit=0,bump=0,scale=20,var=0,sss=0,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links; b=n.get('Principled BSDF')
    c=hexc(col); b.inputs['Base Color'].default_value=c
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if coat: b.inputs['Coat Weight'].default_value=coat
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.05,.02,.01)
    if emit: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emit
    if bump or var:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=8
        co=n.new('ShaderNodeTexCoord'); l.new(co.outputs['Object'],t.inputs['Vector'])
        if bump:
            bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
            l.new(t.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs['Normal'],b.inputs['Normal'])
        if var:
            r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.65
            r.color_ramp.elements[0].color=tuple(x*(1-var) for x in c[:3])+(1,); r.color_ramp.elements[1].color=tuple(min(1,x*(1+var)) for x in c[:3])+(1,)
            l.new(t.outputs['Fac'],r.inputs['Fac']); l.new(r.outputs['Color'],b.inputs['Base Color'])
    return m
def obj(name,v,f,m=None,smooth=True,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1)):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,x)) for x in v],[],[tuple(map(int,x)) for x in f]); me.update()
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); o.location=loc;o.rotation_euler=rot;o.scale=scale
    return o
def inst(o,loc,rot=(0,0,0),s=1):
    c=bpy.data.objects.new(o.name,o.data); bpy.context.collection.objects.link(c); c.location=loc;c.rotation_euler=rot;c.scale=(s,s,s) if not hasattr(s,'__len__') else s; return c
def bevel(o,w=.01,s=2):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=s; b.limit_method='ANGLE'; return o
def box(x0,x1,y0,y1,z0,z1,m,bv=.01,**k):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=obj('box',v,f,m,False,**k); return bevel(o,bv) if bv else o
def lathe(prof,m,seg=32,fold=None,loc=(0,0,0),sx=1,sy=1,**k):
    v=[];f=[];n=len(prof)
    for i,(r,z) in enumerate(prof):
        for j in range(seg):
            a=2*math.pi*j/seg; rr=r*(1+(fold(a,z) if fold else 0)); v.append((rr*math.cos(a)*sx,rr*math.sin(a)*sy,z))
    for i in range(n-1):
        for j in range(seg): f.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    return obj('lathe',v,f,m,True,loc=loc,**k)
def prism(poly,z0,z1,m,bv=.01,**k):
    n=len(poly); v=[(x,y,z0) for x,y in poly]+[(x,y,z1) for x,y in poly]
    f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=obj('prism',v,f,m,False,**k); return bevel(o,bv,3) if bv else o
# --- SDF bodies
def cap(P,a,b,r0,r1=None):
    r1=r0 if r1 is None else r1; a=np.array(a,float);b=np.array(b,float); ba=b-a
    h=np.clip(((P-a)@ba)/(ba@ba),0,1); return np.linalg.norm(P-a-h[...,None]*ba,axis=-1)-(r0+(r1-r0)*h)
def ell(P,c,r):
    r=np.array(r,float); q=(P-np.array(c))/r; k=np.linalg.norm(q,axis=-1); return (k-1)*r.min()
def smin(*d,k=.05):
    o=d[0]
    for e in d[1:]:
        h=np.clip(.5+.5*(e-o)/k,0,1); o=e*(1-h)+o*h-k*h*(1-h)
    return o
def sdf(fn,lo,hi,res,m,**k):
    lo=np.array(lo,float);hi=np.array(hi,float); ax=[np.arange(lo[i],hi[i],res) for i in range(3)]
    P=np.stack(np.meshgrid(*ax,indexing='ij'),-1); v,f,_,_=marching_cubes(fn(P),0); return obj('sdf',v*res+lo,f[:,::-1],m,True,**k)
def light(kind,loc,e,col,size=.1,rot=None,sy=None):
    d=bpy.data.lights.new('l',kind); d.energy=e; d.color=hexc(col)[:3]
    if kind=='POINT': d.shadow_soft_size=size
    if kind=='SUN': d.angle=size
    if kind=='AREA':
        d.size=size
        if sy: d.shape='RECTANGLE'; d.size_y=sy
    o=bpy.data.objects.new('l',d); o.location=loc; bpy.context.collection.objects.link(o)
    if rot is not None: o.rotation_euler=rot
    return o
def camera(loc,at,vfov,w,h):
    c=bpy.data.cameras.new('c'); c.sensor_fit='VERTICAL'; c.angle=math.radians(vfov); o=bpy.data.objects.new('c',c); o.location=loc
    o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
    s=bpy.context.scene; s.camera=o; s.render.resolution_x=w; s.render.resolution_y=h; return o
def world(col,st):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=hexc(col); b.inputs[1].default_value=st
def fog(lo,hi,dens,col,an=.4):
    o=box(lo[0],hi[0],lo[1],hi[1],lo[2],hi[2],None,0); m=bpy.data.materials.new('fog'); m.use_nodes=True; n=m.node_tree.nodes; n.clear()
    v=n.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value=dens; v.inputs['Color'].default_value=hexc(col); v.inputs['Anisotropy'].default_value=an
    out=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(v.outputs[0],out.inputs['Volume']); o.data.materials.append(m)
def render(path,spp,pct=100):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.max_bounces=5; s.cycles.volume_bounces=0; s.cycles.transparent_max_bounces=12; s.cycles.sample_clamp_indirect=4; s.cycles.caustics_reflective=False
    s.render.resolution_percentage=pct; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    s.render.filepath=path; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
