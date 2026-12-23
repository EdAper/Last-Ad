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
  if kind==0:
   band=cube((i*.15,.06,1.735+h),(.09,1.058,.77),white,0); mask=cube((0,.06,1.73+h),(1.14,1.06,.77),white,.32);mask.hide_render=True;op=band.modifiers.new('trim','BOOLEAN');op.operation='INTERSECT';op.object=mask
  cube((i*.54,0,1.45+h),(.19,.4,.38),navy,.09)
 cube((.57,.63,1.19+h),(.26,.85,.33),dark,.05)
 cube((.57,.59,1.35+h),(.21,.48,.10),'566582',.03)
 rod((.57,1,1.19+h),(.57,1.52,1.19+h),.085,dark)
 rod((.57,1.32,1.19+h),(.57,1.61,1.19+h),.122,'293b60')
 rod((.57,1.29,1.19+h),(.57,1.38,1.19+h),.125,gold)
 cube((0,.493,1.438+h),(.835,.19,.345),dark,.117)
 for j in [-1,1]:
  cube((j*.185,.59,1.438+h),(.103,.045,.163),'7ffaff!',.036)
 cube((0,.566,1.13+h),(.345,.09,.15),gold,.033)
 if kind:
  points=badge[kind-1]
  slab(points,.018,'fffad1!',(0,0,2.123+h),.35)
  for side in [-1,1]:
   slab(points,.018,'fffad1!',(0,.06+side*.527,1.829+h),.222,pi/2)
def slab(points,depth,col,pos,scale=1,angle=0):
 vs=[(x*scale,y*scale,z) for z in [-depth/2,depth/2] for x,y in points]
 n=len(points);fs=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]
 mesh=b.data.meshes.new('badge');mesh.from_pydata(vs,[],fs);mesh.update()
 o=b.data.objects.new('badge',mesh);s.collection.objects.link(o);o.location=pos;o.rotation_euler[0]=angle
 o.data.materials.append(mat(col))
 return o
star=[(sin(i*pi/5)*(.48 if i%2 else 1),cos(i*pi/5)*(.48 if i%2 else 1)) for i in range(10)]
badge=[star,[(.06,1),(-.77,-.1),(-.12,-.1),(-.41,-1),(.78,.22),(.15,.22),(.6,1)],[(0,.56),(.34,.86),(.68,.86),(.97,.56),(.97,.16),(.8,-.14),(0,-.94),(-.8,-.14),(-.97,.16),(-.97,.56),(-.68,.86),(-.34,.86)]]
def eyes(x,y,z,r):
 for j in [-1,1]:
  ball((j*x,y,z),(r,r*.65,r*1.1),'130e21')
  ball((j*x+.037,y+r*.57,z+.045),(r*.29,)*3,'fffaff!')
def feet(t,col,sole,wide=.205):
 for j in [-1,1]:
  y=j*.29*sin(t);z=.13+max(0,cos(t)*j)*.2
  rod((j*wide,0,.68),(j*wide,y,z),.134,col)
  cube((j*wide,y+.035,z),(.316,.47,.25),sole,.115)
def blaster(h,x=.6):
 cube((x,.43,.95+h),(.28,.62,.3),dark,.07)
 rod((x,.69,.95+h),(x,1.45,.95+h),.099,'38466a')
 rod((x,1.23,.95+h),(x,1.38,.95+h),.125,gold)
def pup(t):
 h=.08*abs(cos(t))
 fur,mask,band=[('f1b46b','472937','ee2547'),('5a5061','1c1933','47ddff'),('e56a1a','9b4113','27cc73')][kind-4]
 fox=kind==6
 feet(t,fur,white if fox else mask)
 ball((0,0,.79+h),(.439,.419,.558),fur)
 ball((0,.258,.78+h),(.324,.187,.427),'fff0c8')
 for j in [-1,1]:
  ball((j*.434,.19,.83+h),(.159,.239,.186),fur)
  ball((j*.432,.337,.82+h),(.148,.13,.147),white if fox else mask)
 ball((0,0,1.086+h),(.545,.51,.22),band)
 ball((0,.513,1.047+h),(.118,.07,.129),gold)
 slab([(-.4,.2),(.3,.6),(.97,.33),(.4,-.1),(.96,-.62),(.12,-.46)],.055,band,(0,-.415,1+h),.49,pi/2)
 cube((0,0,1.632+h),(1.366,1.154,1.11),fur,.439)
 for j in [-1,1]:
  if fox:
   slab([(-.24,0),(0,.55),(.24,0)],.25,fur,(j*.445,.088,1.941+h),1,pi/2)
   slab([(-.14,0),(0,.365),(.14,0)],.05,'ff997b',(j*.445,.223,2.013+h),1,pi/2)
  else:
   e=ball((j*.593,.054,1.851+h),(.23,.31,.341),mask);e.rotation_euler[1]=-j*.53
   cube((j*.288,.575,1.835+h),(.195,.055,.067),mask,.03,(0,-j*.26,0))
  ball((j*.289,.534,1.656+h),(.196,.112,.204),white if fox else mask)
 eyes(.289,.617,1.661+h,.126)
 ball((0,.588,1.29+h),(.112,.092,.154),'fa4470')
 for j in [-1,1]:ball((j*.122,.637,1.443+h),(.183,.153,.166),'fff1de' if fox else mask)
 ball((0,.785,1.53+h),(.117,.076,.082),dark)
 for j in range(11):
  a=j*.43;ball((cos(a)*.15,-.4-.02*j,.614+h+sin(a)*.135),(.095,)*3,fur if j<8 else 'ffe4b8')
 blaster(h,.62)
def bot(t):
 h=.063*abs(cos(t))
 shell,trim={7:('ddeaff','00fdff!'),8:('ff4b25','ffdc11!'),12:('9624ff','ff43c5!')}[kind]
 feet(t,dark,shell)
 cube((0,0,.84+h),(.84,.657,.81),dark,.17)
 for j in [-1,1]:
  cube((0,j*.312,.84+h),(.674,.24,.575),shell,.111)
  for col,r,depth in [(dark,.232,.435),(trim,.155,.45)]:rod((0,j*.36,.89+h),(0,j*depth,.89+h),r,col)
  cube((j*.557,0,1+h),(.356,.58,.44),shell,.102)
  cube((j*.573,.1,.77+h),(.31,.475,.272),dark,.073)
  cube((j*.571,.05,1.627+h),(.25,.54,.58),dark,.093)
  cube((j*.68,.04,1.627+h),(.12,.367,.344),trim,.052)
 cube((0,0,1.638+h),(1.22,.986,.875),shell,.239)
 cube((0,.397,1.615+h),(1.072,.31,.566),'101432',.144)
 for j in [-1,1]:cube((j*.214,.556,1.628+h),(.136,.064,.254),trim,.062)
 cube((0,-.47,1.664+h),(.758,.1,.304),dark,.061)
 for j in [-1,0,1]:cube((j*.194,-.525,1.664+h),(.108,.032,.161),trim,.023)
 rod((0,0,2+h),(.09,0,2.29+h),.045,dark)
 ball((.09,0,2.31+h),(.114,)*3,trim)
 blaster(h)
def pizza(t):
 h=.053*abs(cos(t))
 feet(t,'ca2529','842434')
 for j in [-1,1]:
  ball((j*.493,.09,1+h),(.171,.263,.193),'f94332')
  ball((j*.513,.271,.955+h),(.152,.176,.164),white)
  pts=[(-.8,.8),(.8,.8),(.108,-.85),(-.108,-.85)]
  slab(pts,.29,'cd4b13',(0,.115*j,1.256+h),1,pi/2)
  slab(pts,.052,'ffbe0b',(0,.266*j,1.262+h),.93,pi/2)
  for x,z,r in [(-.503,1.76,.14),(.073,1.864,.143),(.448,1.631,.154),(-.258,1.125,.124),(.105,.853,.12),(-.102,.648,.08)]+([(-.192,1.528,.154),(.171,1.271,.133)] if j<0 else []):
   rod((x,.29*j,z+h),(x,.325*j,z+h),r,'ed2021')
   for k in [-1,1]:ball((x+.04*k,.329*j,z+.023*k+h),(.022,.012,.021),'ff9970')
 cube((0,0,2.036+h),(1.724,.766,.363),'ef7914',.177)
 for j in range(5):ball((.331*(j-2),.05,2.133+h),(.19,.26,.11),'f99a26')
 ball((0,.293,1.45+h),(.389,.196,.353),'c34814')
 ball((0,.381,1.451+h),(.347,.188,.307),'ffbd87')
 eyes(.138,.541,1.495+h,.078)
 ball((0,.566,1.316+h),(.089,.027,.047),'600e21')
 blaster(h,.62)
def penguin(t):
 h=.077*abs(cos(t));black='121437'
 for j in [-1,1]:
  y=j*.25*sin(t);z=.12+max(0,cos(t)*j)*.2
  ball((j*.245,y+.086,z),(.216,.351,.124),'ff8200')
  ball((j*.463,0,.866+h),(.216,.27,.456),black)
 ball((0,0,.888+h),(.537,.498,.768),black)
 ball((0,.241,.877+h),(.458,.348,.644),white)
 ball((0,0,1.713+h),(.639,.58,.609),black)
 for j in [-1,1]:ball((j*.19,.316,1.643+h),(.31,.315,.398),white)
 eyes(.218,.604,1.702+h,.094)
 ball((0,.664,1.525+h),(.177,.19,.083),'ff9410')
 ball((0,.622,1.457+h),(.152,.158,.062),'fc5b0a')
 ball((0,0,1.248+h),(.581,.51,.159),'f41b43')
 cube((-.257,-.474,.987+h),(.245,.101,.622),'f41b43',.045,(0,.31,0))
 cube((-.327,-.475,.774+h),(.252,.11,.087),white,.025,(0,.31,0))
 for j in [-1,1]:
  ball((j*.601,0,1.764+h),(.122,.262,.246),gold)
  ball((j*.656,0,1.764+h),(.091,.202,.187),dark)
  ball((j*.726,0,1.764+h),(.046,.116,.112),'13eaff!')
 for i in range(15):
  a=(i-7)*.168
  ball((sin(a)*.645,0,1.727+h+.607*cos(a)),(.093,.112,.061),gold)
 x=.685;z=.908+h
 rod((x,-.311,z),(x,.596,z),.328,'263365')
 for j in range(6):
  a=t+j*pi/3;dx=.154*cos(a);dz=.154*sin(a)
  rod((x+dx,.503,z+dz),(x+dx,1.576,z+dz),.085,'526181')
  rod((x+dx,1.566,z+dz),(x+dx,1.59,z+dz),.057,'0e1030')
 for y,col,r in [(-.22,gold,.34),(.37,gold,.347),(.605,dark,.29),(1.3,dark,.292),(1.395,gold,.283)]:
  rod((x,y,z),(x,y+.109,z),r,col)
def chest():
 for z,d,col,r in [(.7,(2.53,1.667,1.253),'193c99',.176),(1.607,(2.577,1.747,.65),'2160de',.23),(1.25,(2.6,1.754,.19),dark,.06),(1.15,(2.63,1.774,.105),gold,.05),(.145,(2.575,1.766,.211),gold,.062)]:
  cube((0,0,z),d,col,r)
 for i in [-1,1]:
  cube((.897*i,0,1.02),(.311,1.806,1.907),'ffb418',.134)
  cube((.897*i,0,1.25),(.32,1.82,.124),dark,.035)
  cube((1.31*i,0,.79),(.19,.72,.33),dark,.089)
  for z in [.335,.957,1.546]:ball((.899*i,.906,z),(.069,.032,.069),'ffe484')
 cube((0,0,1.979),(.967,.279,.317),dark,.108)
 cube((0,.871,1.061),(.915,.24,.903),dark,.186)
 cube((0,.967,1.061),(.817,.197,.817),'ffb316',.156)
 cube((0,1.059,1.061),(.628,.083,.628),'582167',.09)
 slab(star,.08,'ffff73!',(0,1.117,1.069),.293,-pi/2)
for frame in [-1]+list(range(8)):
 for kind in range(13):
  if os.getenv("ONLY") and kind!=int(os.getenv("ONLY")):continue
  if frame>=0 and kind in [0,11]:continue
  for o in list(b.data.objects):
   if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
  blue,lightblue,navy=[('0966e5','259aff','123484'),('18b446','87fe56','05653c'),('ffa00b','fff351','c04919'),('ff3a8c','ff97ca','9a1957')][min(3,kind)]
  t=frame*pi/4
  if kind<=3:marine(t)
  elif kind<=6:pup(t)
  elif kind<=8 or kind==12:bot(t)
  elif kind==9:pizza(t)
  elif kind==10:penguin(t)
  else:chest()
  mid=1.12
  preview=frame<0
  cam.location=((5.6 if kind!=11 else -5.6),12,mid+3.9) if preview else (0,-12,mid+8)
  look(cam,(0,0,mid))
  cam.data.ortho_scale=3.34 if kind==11 else 2.85 if preview else 2.74
  s.render.resolution_x=s.render.resolution_y=384 if preview else 144
  s.cycles.samples=26 if preview else 15
  s.render.filepath=os.path.abspath('art/looks/%02d-%d.png'%(kind,frame+1))
  b.ops.render.render(write_still=True)
