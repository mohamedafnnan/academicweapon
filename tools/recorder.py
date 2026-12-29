"""Original teaching model. Run with blender -b -t 2 -P tools/recorder.py -- DIR SIZE SAMPLES.
The board layout draws on figure 1 of TI SLAU384A. Housing and display are conceptual.
An orthographic camera keeps guides, live screen and moving layers in registration.
"""
import bpy as B, math, sys, json,random
from math import sin,cos,pi
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
out,size,samples=sys.argv[sys.argv.index('--')+1:][:3]
out=Path(out).absolute();out.mkdir(exist_ok=True,parents=True)
random.seed(68)
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene
s.render.engine='CYCLES';s.cycles.samples=int(samples);s.cycles.max_bounces=4
s.cycles.use_denoising=False
s.render.film_transparent=True;s.render.resolution_percentage=100
s.render.resolution_x=int(size);s.render.resolution_y=int(size)*2//3
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=B.data.worlds.new('Studio');s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.46,.47,.50,1)
B.ops.object.camera_add(location=(7.6,-16,15.5));cam=B.context.object
s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=8.55
def face(o):o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
face(cam)
def light(pos,power,size,col):
 B.ops.object.light_add(type='AREA',location=pos);l=B.context.object;l.data.energy=power;l.data.color=col;l.data.shape='DISK';l.data.size=size;face(l)
light((-5,-5,9),1020,6,(1,.96,.92))
light((4,2,7),470,4,(.84,.91,1))
light((-4,5,3),650,4,(1,.95,.83))
def mat(rgb,metal=0,rough=.45):
 m=B.data.materials.new(rgb);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF').inputs
 p['Base Color'].default_value=tuple((int(rgb[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 p['Metallic'].default_value=metal;p['Roughness'].default_value=rough
 return m
bone=mat('d4d0c4');stone=mat('a9a79d');cream=mat('f3efdf');abs=mat('242721');dark=mat('101513')
alu=mat('c4c6bb',.83,.34);nickel=mat('85867e',.8,.29);copper=mat('b67930',.62,.32);gold=mat('ffc852',.72,.30)
orange=mat('fa4918');vermilion=mat('bc2a11');faceplate=mat('363a35');glass=mat('031a1b',.08,.53)
board=mat('0c5042');green=mat('168267');chip=mat('151a1b');trace=mat('417e60',.26,.42)
parts=[[],[],[],[]];layer=0
def finish(o,m,b=0):
 parts[layer].append(o);o.data.materials.append(m)
 if b>0:
  bevel=o.modifiers.new('Machined edge','BEVEL');bevel.width=b;bevel.segments=4;bevel.harden_normals=True
  n=o.modifiers.new('Normals','WEIGHTED_NORMAL');n.keep_sharp=True
 return o
def box(x,y,z,a,b,c,m,r=0,rot=0):
 mesh=B.data.meshes.new('body')
 vs=[(u*a/2,v*b/2,w*c/2) for w in (-1,1) for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
 mesh.from_pydata(vs,[],[(3,2,1,0),(4,5,6,7)]+[(j,(j+1)%4,(j+1)%4+4,j+4) for j in range(4)])
 o=B.data.objects.new('body',mesh);s.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler.z=rot
 return finish(o,m,r)
def cyl(x,y,z,r,h,m,b=.008,axis=0,n=40):
 me=B.data.meshes.new('round');vs=[(r*cos(i*2*pi/n),r*sin(i*2*pi/n),w*h/2) for w in [-1,1] for i in range(n)]
 me.from_pydata(vs,[],[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)])
 o=B.data.objects.new('round',me);s.collection.objects.link(o);o.location=x,y,z;o.rotation_euler[axis]=pi/2 if axis else 0
 for p in me.polygons[2:]:p.use_smooth=True
 return finish(o,m,b)
font=B.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
def label(x,y,z,text,size=.11,m=cream):
 f=B.data.curves.new('legend','FONT');f.body=text;f.font=font;f.size=size;f.align_y='CENTER';f.align_x='CENTER'
 o=B.data.objects.new('legend',f);s.collection.objects.link(o);o.location=x,y,z;finish(o,m)
def fixing(x,y,z):
 cyl(x,y,z,.084,.022,nickel);cyl(x,y,z+.014,.072,.025,alu)
 for a in [.43,.43+pi/2]:box(x,y,z+.028,.091,.018,.006,dark,rot=a)
corners=[(x,y) for x in [-3.03,3.03] for y in [-1.44,1.44]]
# Deep-drawn lower shell with inside lip, supports and ventilation.
box(0,0,0,6.65,3.5,.5,bone,.21);box(0,0,.249,6.34,3.19,.041,stone,.019)
box(0,0,.274,6.17,3.03,.025,faceplate,.012)
for x,y in corners:
 cyl(x,y,.32,.16,.16,stone);cyl(x,y,.40,.105,.034,copper);cyl(x,y,.418,.053,.012,dark)
for j in range(25):box(-2.75+j*.138,-1.744,-.01,.063,.025,.22,dark,.012)
for j in range(2):
 x=1.47+j*.85
 box(x,-1.748,0,.63,.03,.167,abs,.014)
 for i in range(5):box(x+(i-2)*.10,-1.768,.021,.038,.019,.04,gold)
for i in range(12):box(0,(-1)**i*(.24+.096*i),.294,4.8,.047,.015,dark)
for x in [-2.64,2.64]:
 for y in [-1.2,1.2]:cyl(x,y,-.26,.27,.15,abs,.04)
layer=1
box(0,0,0,6.35,3.15,.082,board,.028)
for x,y in corners:
 cyl(x,y,.044,.125,.014,gold,0);cyl(x,y,.058,.075,.02,dark,0)
# Conductors, plated holes and discrete components.
for i in range(158):
 x=random.uniform(-2.8,2.3);y=random.uniform(-1.34,1.13);d=random.uniform(.14,.72)
 box(x+d*.5,y,.043,d,.013,.003,trace)
 box(x+d+.07,y+.07,.043,.2,.013,.003,trace,rot=pi/4)
 if i%2:cyl(x,y,.046,.023,.007,copper,0,n=12)
for x,y,w,n in [(-.47,.19,1.12,16),(1.68,.3,.69,10),(-2,.42,.63,8),(-1.66,-.86,.42,6),(.73,-.68,.47,6)]:
 box(x,y,.142,w,w,.16,chip,.028)
 cyl(x-w*.32,y+w*.32,.223,.031,.008,stone,0)
 for j in range(n):
  p=(j-(n-1)*.5)*w*.92/n
  for d in [-1,1]:
   box(x+p,y+d*w*.56,.086,.029,.185,.061,alu)
   box(x+d*w*.56,y+p,.086,.185,.029,.061,alu)
 label(x,y,.225,'ADC' if x==1.68 else 'DSP' if w>1 else 'U'+str(n),w*.195,stone)
for i in range(110):
 x=random.uniform(-2.84,2.78);y=random.uniform(-1.35,1.35)
 if any(math.hypot(x-a,y-b)<r for a,b,r in [(-.47,.19,1.05),(1.68,.3,.69),(-2,.42,.65),(-1.66,-.86,.54),(.73,-.68,.47)]):continue
 box(x,y,.083,.17,.084,.064,alu);box(x,y,.099,.11,.088,.069,chip if i%3 else copper)
for x in [-2.69,-2.32,2.31,2.68]:
 cyl(x,-1.10,.166,.145,.22,abs);cyl(x,-1.1,.286,.135,.028,alu)
 box(x,-1.1,.304,.19,.021,.006,nickel,rot=.32)
for i in range(18):
 x=-1.28+.139*i
 box(x,1.28,.123,.137,.25,.15,abs);box(x,1.28,.227,.052,.057,.127,gold)
for i in range(20):box(-1.26+i*.12,-1.46,.046,.077,.201,.011,gold)
box(2.8,.39,.202,.65,1.18,.321,alu,.05)
for i in range(3):box(3.129,.13+i*.26,.214,.017,.13,.104,dark)
label(-2.2,1.29,.047,'ECG   /   01',.155)
layer=2
# Black gasket, front panel, recessed screen, printed legends and rotary encoder.
box(0,0,-.231,6.48,3.33,.089,dark,.039)
box(0,0,-.006,6.66,3.51,.445,bone,.165)
box(0,-1.745,-.037,5.98,.029,.039,nickel,.009)
for x,y in corners:
 cyl(x,y,.215,.108,.012,abs,.005)
 cyl(x,y,.223,.058,.01,dark,.005)
box(-.83,0,.242,4.63,2.6,.135,abs,.064)
box(-.83,0,.309,4.41,2.39,.047,dark,.022)
box(-.83,0,.334,4.29,2.265,.022,glass,.011)
label(-2.28,1.48,.223,'ECG   /   01',.212,abs)
for i in range(28):box(-2.658+i*.132,-1.472,.222,.017,.13 if not i%5 else .062,.01,abs)
for i in range(9):
 for j in range(3):cyl(1.805+.128*i,1.02+j*.121,.22,.038,.019,abs,0,n=18)
X=2.31;Y=.107
for i in range(23):
 a=pi*(.2+i*1.6/22);d=.624
 box(X-d*sin(a),Y-d*cos(a),.22,.018,.12 if i%5==1 else .068,.008,dark,rot=-a)
cyl(X,Y,.236,.555,.053,abs,.015);cyl(X,Y,.327,.506,.158,nickel)
cyl(X,Y,.462,.491,.267,abs,.032)
for i in range(52):
 a=i*2*pi/52;cyl(X+.491*cos(a),Y+.491*sin(a),.45,.018,.225,faceplate,0,n=8)
cyl(X,Y,.604,.434,.047,faceplate,.02)
box(X-.156,Y+.214,.635,.044,.275,.011,cream,rot=.615)
label(X,-.545,.225,'GAIN',.143,abs)
for i,m in enumerate((orange,stone,stone)):
 x=1.89+i*.42;box(x,-1.056,.244,.389,.459,.058,abs,.027)
 box(x,-1.056,.302,.349,.42,.132,m,.059)
 if not i:cyl(x,-1.056,.371,.048,.01,cream,0)
 else:box(x,-1.056,.371,.133,.026,.008,abs)
 if i==2:box(x,-1.056,.371,.026,.133,.008,abs)
for i in range(12):box(3.328,-.99+i*.17,-.012,.02,.07,.153,abs,.009)
cyl(1.212,1.474,.23,.068,.026,orange)
label(.81,1.472,.228,'RUN',.136,abs)
for x in [-2.35,-1.79,-1.23]:
 cyl(x,-1.768,-.029,.123,.105,abs,.007).rotation_euler.x=pi/2
# connector rings on the front
for i,x in enumerate([-2.35,-1.79,-1.23]):
 for r,m,y in [(.121,nickel,-1.798),(.093,[orange,dark,cream][i],-1.823),(.059,dark,-1.845)]:
  o=cyl(x,y,-.029,r,.046,m,.005);o.rotation_euler.x=pi/2
layer=3
for x,y in corners:
 cyl(x,y,.275,.041,.46,nickel,.003)
 for j in range(8):cyl(x,y,.097+j*.034,.052,.011,alu,0)
 fixing(x,y,.508)
B.context.view_layer.update()
def uv(x,y,z):
 v=world_to_camera_view(s,cam,Vector((x,y,z)))
 return [round(v.x,7),round(1-v.y,7)]
coords=dict(screen=[uv(x,y,.346) for x,y in [(-2.956,1.109),(1.296,1.109),(-2.956,-1.109)]],guides=[uv(x,y,0) for x,y in corners],lift=uv(0,0,1)[1]-.5)
(out/'projection.json').write_text(json.dumps(coords))
for i in [2,1,0,3]:
 for j,objects in enumerate(parts):
  for o in objects:o.hide_render=i!=j
 s.render.filepath=str(out/f'layer{i}.png')
 B.ops.render.render(write_still=True)
