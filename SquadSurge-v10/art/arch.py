import bpy as b,math as m, mathutils as mu, os
from math import sin,cos,pi
s=b.context.scene
b.ops.object.select_all(action='SELECT'); b.ops.object.delete(use_global=False)
s.render.engine="CYCLES"; s.cycles.samples=36; s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.resolution_percentage=100
s.view_settings.view_transform='Standard'
s.world.color=(.65,.75,.96)
mats={}
def mat(hex):
 if hex in mats:return mats[hex]
 a=b.data.materials.new(hex); a.use_nodes=True; n=a.node_tree.nodes['Principled BSDF']
 c=tuple((int(hex[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
 n.inputs['Base Color'].default_value=c;n.inputs['Roughness'].default_value=.44
 if hex.endswith('!'):
  n.inputs['Emission Color'].default_value=c;n.inputs['Emission Strength'].default_value=.8
 mats[hex]=a; return a
def look(o,v):o.rotation_euler=(mu.Vector(v)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-12,7)); cam=b.context.object;s.camera=cam;cam.data.type='ORTHO'
def light(pos,col,power,size):
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=power;o.data.color=col;o.data.shape='DISK';o.data.size=size;look(o,(0,0,1))
light((-4,-5,8),(1,.91,.76),640,4);light((3,3,5),(.55,.86,1),720,3)
def cube(p,d,c,r=.05,a=(0,0,0)):
 b.ops.mesh.primitive_cube_add(size=1,location=p); o=b.context.object;o.dimensions=d
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.rotation_euler=a
 if r:
  mod=o.modifiers.new("edge","BEVEL");mod.width=r;mod.segments=4;mod.harden_normals=True
  o.modifiers.new("normal","WEIGHTED_NORMAL")
 o.data.materials.append(mat(c));return o
def ball(p,d,c):
 b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,radius=1,location=p)
 o=b.context.object;o.scale=d
 for po in o.data.polygons:po.use_smooth=True
 o.data.materials.append(mat(c));return o
def rod(p,q,r,c,r2=None):
 u,v=mu.Vector(p),mu.Vector(q);w=v-u
 b.ops.mesh.primitive_cone_add(vertices=16,radius1=r,radius2=r if r2==None else r2,depth=w.length,location=(u+v)*.5)
 o=b.context.object;o.rotation_euler=w.to_track_quat('Z','Y').to_euler();o.data.materials.append(mat(c));return o
dark='101a3d';blue='0966e5';lightblue='259aff';gold='ff9d09';white='f2ffff';navy='123484'
for i in range(8):
 for o in list(b.data.objects):
  if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
 h=.06*sin(pi*i/4)
 robe='059573';hood='00c88a';eye='faff63!'
 rod((0,0,.22),(0,0,1.2+h),.64,robe,.35)
 rod((0,0,.2),(0,0,.32),.66,gold,.64)
 cube((0,0,1.66+h),(1.76,1.36,1.62),hood,.58)
 cube((0,-.47,1.65+h),(1.58,.69,1.28),robe,.34)
 cube((0,-.57,1.64+h),(1.48,.66,1.22),dark,.32)
 cube((0,-.71,2.25+h),(.37,.21,.37),gold,.035,(0,pi/4,0))
 for j in [-1,1]:
  cube((j*.36,-.13,.16),(.46,.56,.32),dark,.1)
  cube((j*.33,-.91,1.74+h),(.37,.1,.18),eye,.05,(0,-j*.29,0))
  ball((j*.59,-.4,.97+h),(.25,.26,.25),robe)
  ball((j*.45,-.79,.98+h),(.22,.24,.22),dark)
  rod((0,-1.12,1+h),(j*.87,-1.1,1.28+h),.097,gold,.1)
  rod((j*.85,-1.1,1.28+h),(j*1.22,-1,1.03+h),.108,gold,.045)
  rod((j*1.22,-1,1.03+h),(0,-.81,.70+h),.02,white)
 rod((0,-.83,1+h),(0,-1.42,.87+h),.052,white)
 rod((0,-1.42,.87+h),(0,-1.64,.66+h),.154,'ff4a19',0)
 cam.location=(0,-12,5.7);look(cam,(0,0,1.27));cam.data.ortho_scale=3.05
 s.render.resolution_x=s.render.resolution_y=160;s.render.filepath=os.path.abspath('art/render/3%d.png'%i)
 b.ops.render.render(write_still=True)
