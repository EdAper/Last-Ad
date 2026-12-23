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
def marine(t):
 h=.06*abs(cos(t))
 for i in [-1,1]:
  y=i*.28*sin(t);z=.15+max(0,cos(t)*i)*.23
  rod((i*.18,0,.78+h),(i*.22,y,z),.16,navy)
  cube((i*.23,y+.05,z),(.34,.5,.29),dark,.09)
  cube((i*.23,y,z+.14),(.36,.34,.1),blue,.04)
  cube((i*.45,.15,.91+h),(.31,.74,.35),blue,.145)
  ball((i*.45,.42,1.01+h),(.175,.2,.16),dark)
 cube((0,.04,.86+h),(.81,.59,.8),blue,.16)
 cube((0,-.04,.63+h),(.86,.59,.16),dark,.04)
 cube((0,-.30,.92+h),(.68,.31,.64),dark,.10)
 cube((0,-.39,.94+h),(.58,.26,.51),navy,.07)
 cube((0,-.52,1.06+h),(.54,.05,.16),lightblue,.02)
 cube((0,-.53,.91+h),(.22,.05,.11),gold,.02)
 cube((0,.04,1.48+h),(.94,.87,.65),dark,.22)
 cube((0,.06,1.73+h),(1.13,1.05,.76),blue,.32)
 cube((0,.04,1.57+h),(1.17,1.1,.17),navy,.08)
 for i in [-1,1]:
  band=cube((i*.15,.06,1.735+h),(.09,1.058,.77),white,0); mask=cube((0,.06,1.73+h),(1.14,1.06,.77),white,.32);mask.hide_render=True;op=band.modifiers.new('trim','BOOLEAN');op.operation='INTERSECT';op.object=mask
  cube((i*.54,0,1.45+h),(.19,.4,.38),navy,.09)
 cube((.57,.63,1.19+h),(.26,.85,.33),dark,.05)
 cube((.57,.59,1.35+h),(.21,.48,.10),'566582',.03)
 rod((.57,1,1.19+h),(.57,1.52,1.19+h),.085,dark)
 rod((.57,1.32,1.19+h),(.57,1.61,1.19+h),.122,'293b60')
 rod((.57,1.29,1.19+h),(.57,1.38,1.19+h),.125,gold)
def brute(t,boss):
 red='9a2ae8' if boss else 'eb293d';shade='551087' if boss else 'a01537';black='350d30';armor='251a4a' if boss else shade
 h=.075*abs(cos(t))
 cube((0,0,1.1+h),(1.3,.86,1.06),red,.3)
 cube((0,0,.63+h),(.98,.79,.37),armor,.14)
 for i in [-1,1]:
  y=i*.38*sin(t);z=.19+max(0,cos(t)*i)*.24
  rod((i*.29,0,.72+h),(i*.34,y,z),.205,armor)
  cube((i*.32,y-.08,z),(.48,.64,.39),shade,.13)
  ball((.72*i,0,1.32+h),(.4,.46,.42),red)
  rod((.72*i,0,1.33+h),(.9*i,-.31-y,.82+h-y*.33),.3,red)
  cube((.89*i,-.24-y,1+h-y*.33),(.58,.54,.35),armor,.1)
  cube((.9*i,-.36-y,.79+h-y*.33),(.61,.67,.56),red,.16)
  if boss:
   cube((.82*i,.01,1.49+h),(.82,.97,.6),armor,.2)
   cube((.82*i,.01,1.34+h),(.85,.99,.12),gold,.05)
   for j in range(3):rod(((.7+.18*j)*i,-.12,1.7+h),((.85+.23*j)*i,-.12,2.16+h-.1*j),.14,white,0)
   cube((.89*i,-.24-y,1.09+h-y*.33),(.65,.59,.16),gold,.05)
 cube((0,-.18,1.73+h),(1.36,1.17,1.12),red,.31)
 cube((0,-.685,1.67+h),(1.09,.25,.52),black,.12)
 cube((0,-.77,1.34+h),(.64,.09,.19),black,.065)
 for i in [-1,1]:
  cube((i*.265,-.818,1.68+h),(.33,.08,.155),'ffdb21!',.045,(0,-i*.32,0))
  cube((i*.32,-.805,1.89+h),(.69,.18,.23),shade,.073,(0,-i*.34,0))
  rod((i*.225,-.84,1.24+h),(i*.212,-.86,1.44+h),.072,white,.01)
  horn=gold if boss else 'fff0bf'
  rod((i*.43,-.21,2.04+h),(i*.73,-.2,2.33+h),.21,horn,.134)
  rod((i*.73,-.2,2.33+h),(i*(.84 if boss else .76),-.13,2.63+h+.23*boss),.137,horn,0)
 if boss:
  for i in [-1,0,1]:rod((i*.18,-.22,2.23+h),(i*.24,-.19,2.65-abs(i)*.16+h),.15,gold,0)
  cube((0,-.78,2.09+h),(.245,.11,.245),gold,.025,(0,.785,0))
for kind in range(3):
 for frame in range(8):
  for o in list(b.data.objects):
   if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
  t=frame*pi/4
  if kind:brute(t,kind==2)
  else:marine(t)
  mid=[1.04,1.26,1.4][kind];cam.location=(0,-12,mid+[8,5,5][kind]);look(cam,(0,0,mid))
  cam.data.ortho_scale=[2.62,3.1,3.5][kind]
  s.render.resolution_x=s.render.resolution_y=[144,160,320][kind];s.render.filepath=os.path.abspath('art/render/%d%d.png'%(kind,frame))
  b.ops.render.render(write_still=True)
