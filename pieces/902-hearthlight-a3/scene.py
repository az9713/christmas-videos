"""Hearthlight. Run with Blender -b --factory-startup -P hearth.py -- preview|build|render [width] [samples]."""
import bpy as B,math,sys,os,random,json,time
from math import pi,sin,cos,tau,sqrt
from mathutils import Vector as V
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['preview']
mode=args[0];width=int(args[1]) if len(args)>1 else 960; spp=int(args[2]) if len(args)>2 else 6
root=Path(__file__).resolve().parent
os.chdir(root);Path('work').mkdir(exist_ok=True);Path('evidence').mkdir(exist_ok=True)
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene;D=B.data;link=s.collection.objects.link
s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.max_bounces=3;s.cycles.diffuse_bounces=1;s.cycles.glossy_bounces=1;s.cycles.use_denoising=True;s.cycles.use_adaptive_sampling=False;s.cycles.use_animated_seed=False
s.cycles.denoiser='OPTIX'; s.render.use_persistent_data=False
pr=B.context.preferences.addons['cycles'].preferences
try:
 pr.compute_device_type='OPTIX';pr.refresh_devices()
 for dev in pr.devices:dev.use=dev.type=='OPTIX'
 if any(d.use for d in pr.devices):s.cycles.device='GPU'
 else:s.cycles.denoiser='OPENIMAGEDENOISE'
except:s.cycles.denoiser='OPENIMAGEDENOISE'
s.render.fps=30;s.frame_start=1;s.frame_end=300
s.render.resolution_x=width;s.render.resolution_y=width*9//16;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.compression=10
s.world=D.worlds.new('Winter dusk');s.world.color=(.12,.13,.21)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
random.seed(75)
def rgb(v):
 return tuple((int(v[i:i+2],16)/255)**2.2 for i in (0,2,4))
def mat(n,v,rough=.56,emit=0,nap=0,metal=0):
 m=D.materials.new(n);m.use_nodes=True;nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');m.diffuse_color=(*rgb(v),1)
 def val(key,x):bs.inputs[key].default_value=x
 val('Base Color',m.diffuse_color);val('Roughness',rough);val('Metallic',metal)
 if emit:val('Emission Color',m.diffuse_color);val('Emission Strength',emit);m.cycles.emission_sampling='NONE'
 if nap:
  val('Sheen Weight',.23);val('Sheen Roughness',.6)
  noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=nap;noise.inputs['Detail'].default_value=2
  bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.44;bump.inputs['Distance'].default_value=.013
  nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
 return m
honey=mat('Golden fleece','D88B3B',.81,nap=84);ear=mat('Toffee ear','A55624',.79,nap=64);warm=mat('Apricot','EDAA56',.7,nap=62)
butter=mat('Buttercream','FFDA93',.78,nap=61);white=mat('Vanilla','FFF0CB',.78,nap=54);cream=mat('Marzipan','FCE1B2',.78,nap=65)
brown=mat('Cinnamon','CE763F',.78,nap=48);pink=mat('Ear velvet','EA8E80',.8);nose=mat('Chocolate','291625',.32)
ink=mat('Lashes','241321',.7);rose=mat('Rose nose','B55354',.4);eye=mat('Eyes','221628',.16);glint=mat('Catchlight','FFF5D5',.25,1.9)
red=mat('Holly berry','A51D32',.66,nap=45);green=mat('Spruce','105447',.7);pine=mat('Evergreen','103B31');metal=mat('Old brass','F9B34F',.28,metal=.65)
rug=mat('Pomegranate rug','92213A',.96,nap=195);van=mat('Rug piping','ECA863',.85,nap=55)
timber=mat('Walnut wood','512527',.7);wall=mat('Paneling','222F45');coal=mat('Charcoal','261521')
amber=mat('Golden lamps','FFAC40',.3,5);wick=mat('Fire','FF641B',.3,3.5);hot=mat('Embers','FFBC43',.5,5)
def obj(n,data,p,par=None):
 o=D.objects.new(n,data);link(o);o.parent=par;o.location=p;return o
def empty(n,p=(0,0,0),par=None):return obj(n,None,p,par)
def mesh(n,vs,fs,ma):
 a=D.meshes.new(n);a.from_pydata(vs,[],fs);a.update();a.materials.append(ma)
 for f in a.polygons:f.use_smooth=True
 return a
cache={}
def ball(n,p,r,m,par=None,rot=(0,0,0),res=24):
 key=(res,m)
 if key not in cache:
  vs=[];fs=[];N=res;H=N//2
  for j in range(H+1):
   y=pi*(j/H-.5)
   for i in range(N):vs.append((cos(y)*cos(tau*i/N),cos(y)*sin(tau*i/N),sin(y)))
  for i in range(N):
   for j in range(H):
    a=j*N+i;b=j*N+(i+1)%N;fs.append((a,b,b+N,a+N))
  cache[key]=mesh(m.name,vs,fs,m)
 o=obj(n,cache[key],p,par);o.scale=(r,)*3 if isinstance(r,(int,float)) else r;o.rotation_euler=rot;return o
def box(n,p,dim,m,bevel=0,par=None):
 x,y,z=[a*.5 for a in dim]
 a=mesh(n,[(i*x,j*y,k*z) for i in (-1,1) for j in (-1,1) for k in (-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4)],m)
 for f in a.polygons:f.use_smooth=False
 o=obj(n,a,p,par)
 if bevel:
  q=o.modifiers.new('Rounded','BEVEL');q.width=bevel;q.segments=3
 return o
def strand(n,pts,w,m,par=None,round=True):
 a=D.curves.new(n,'CURVE');a.dimensions='3D';a.bevel_depth=w;a.bevel_resolution=2;a.resolution_u=6
 q=a.splines.new('BEZIER' if round else 'POLY')
 v=q.bezier_points if round else q.points;v.add(len(pts)-1)
 for i,p in enumerate(pts):
  v[i].co=p if round else (*p,1)
  if round:v[i].handle_left_type=v[i].handle_right_type='AUTO'
 a.materials.append(m);return obj(n,a,(0,0,0),par)
def fur(o,count,h,m):
 # Small swept triangular wool fibers rooted on the actual ellipsoid.
 vs=[];fs=[];r=o.scale.copy()
 for i in range(count):
  z=random.uniform(-1,1);ang=random.random()*tau;u=sqrt(1-z*z);a=V((u*cos(ang),u*sin(ang),z))
  side=V((-sin(ang),cos(ang),0));di=(a*.65+V((0,0,-.62))+side*random.uniform(-.29,.29)).normalized()
  w=random.uniform(.0014,.0038);a=V([a[j]*r[j] for j in range(3)])
  vs.extend([a-side*w,a+side*w,a+di*h*random.uniform(.4,1.1)]);fs.append((3*i,3*i+1,3*i+2))
 f=obj('Wool fibers',mesh('Velvet nap',vs,fs,m),(0,0,0),o);f.scale=tuple(1/l for l in r)
def turn(o,d):o.rotation_euler=V(d).to_track_quat('Z','Y').to_euler()
def light(n,pos,aim,col,power,size):
 a=D.lights.new(n,'AREA');a.energy=power;a.color=rgb(col);a.shape='DISK';a.size=size
 o=obj(n,a,pos);turn(o,V(pos)-V(aim));return a
def S(x):x=min(max(x,0),1);return x*x*(3-2*x)
def key(o,*attrs):
 if save:
  for a in attrs:o.keyframe_insert(data_path=a,frame=fr)
cam=obj('Rug level',D.cameras.new('Portrait'),(0,-10,4.75));s.camera=cam;cam.data.lens=55
cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.64
def look(pos,aim,lens):
 cam.location=pos;turn(cam,V(pos)-V(aim));cam.data.lens=lens;cam.data.dof.focus_distance=(V(pos)-V(aim)).length
light('Softbox',(-3.8,-4,5),(-.6,0,.7),'FFDCAD',450,4)
light('Snow fill',(3,-2,4),(0,0,0),'BDDBFF',220,4)
fire=light('Fireside',(0,1.75,2.5),(0,0,.5),'FF9037',650,2.5)
light('Edge',(-3,1.5,3),(-1,0,.6),'FFCB74',360,2)

def paw(n,p,r,h,m,par=None):
 o=empty(n,p,par)
 ball('Paw',(0,0,h),(r,r*1.15,h),m,o)
 for i in (-1,0,1):ball('Toe',(r*.52*i,-r*(.76-.13*abs(i)),h*.8),(r*.43,r*.57,h*.8),m,o)
 return o
dog=empty('Biscuit | retriever')
body=ball('Breathing ribcage',(.21,.36,.705),(1.58,.81,.71),honey,dog,res=48);fur(body,24000,.034,honey)
neck=ball('Nape',(-1.04,.05,.87),(.69,.7,.7),honey,dog)
ball('Chest',(-1.02,-.08,.58),(.73,.71,.58),butter,dog)
haunch=ball('Tucked haunch',(1.25,.23,.602),(.72,.73,.6),honey,dog)
ball('Hock',(1.35,-.145,.31),(.49,.43,.307),warm,dog)
paw('Hind toes',(1.06,-.298,0),.25,.139,butter,dog).rotation_euler.z=-.9
for i in [-1,1]:
 ball('Resting foreleg',(-1.23+i*.375,-.615,.22),(.29,.67,.22),warm,dog,(0,0,.1))
 paw('Resting forepaw',(-1.18+i*.375,-1.07,0),.291,.176,butter,dog)
head=empty('Biscuit | head',(-1.21,-.51,1.03),dog)
skull=ball('Golden crown',(0,0,0),(.74,.65,.698),warm,head,res=48);fur(skull,20500,.026,warm)
ball('Muzzle bridge',(0,-.51,-.123),(.337,.339,.31),warm,head)
ball('Chin',(0,-.65,-.425),(.35,.26,.15),butter,head)
eyes=[];eyelids=[];ears=[]
for i in [-1,1]:
 e=empty('Floppy ear',(i*.596,-.035,.25),head);ears.append(e)
 el=ball('Ear',(i*.142,-.087,-.305),(.293,.321,.586),ear,e,(.12,-i*.17,i*.11),32);fur(el,8500,.047,ear)
 for j in range(3):ball('Ear feather',(i*(.15+.071*j),-.136,-.65+.045*j),(.112,.146,.236),ear,e,(.24,-i*.29,.12))
 ball('Brow',(i*.322,-.531,.243),(.113,.048,.043),butter,head,(0,.16*i,0))
 cen=(i*.33,-.579,.046)
 e=empty('Looking down',cen,head);eyes.append(e)
 ball('Brown eye',(0,0,0),(.097,.068,.11),eye,e)
 ball('Spark',(.022,-.065,.026),.021,glint,e)
 eyelids.append(strand('Closed lid',[(i*.22,-.627,.062),(i*.33,-.591,.025),(i*.439,-.523,.065)],.017,ink,head))
 ball('Flews',(i*.164,-.710,-.298),(.258,.253,.205),butter,head,(0,-i*.22,0),36)
 strand('Smile',[(0,-.938,-.31),(i*.125,-.936,-.412),(i*.29,-.868,-.405),(i*.364,-.817,-.342)],.009,nose,head)
 for x,u in [(.17,-.307),(.234,-.265),(.256,-.34)]:ball('Freckle',(x*i,-.71-.253*sqrt(1-((x-.164)/.258)**2-((u+.298)/.205)**2),u),.014,ear,head)
ball('Nose',(0,-.943,-.173),(.202,.121,.131),nose,head,res=40)
for i in [-1,1]:ball('Nostril',(i*.089,-1.045,-.192),(.039,.021,.026),ink,head)
ball('Button shine',(-.025,-1.052,-.135),(.062,.009,.012),mat('Silk','A68474'),head)
# Tapered brush. An overlapping chain with a constant centerline step.
brush=[]
for i in range(41):
 u=i/40;r=.151+.057*sin(pi*u)-.092*u**8
 brush.append(ball('Golden plume',(0,0,0),(r,r,r),butter if i>=33 else warm,dog,res=20))
cat=empty('Pip | kitten')
torso=ball('Kitten ribcage',(0,0,0),(.506,.268,.274),cream,cat,res=36);fur(torso,7600,.021,cream)
hips=ball('Kitten hips',(0,0,0),(.302,.288,.297),cream,cat)
bib=ball('Ruff',(0,0,0),(.258,.26,.267),white,cat)
kitty=empty('Pip | head',par=cat)
khead=ball('Round cheeks',(0,0,0),(.383,.329,.341),cream,kitty,res=40);fur(khead,11200,.015,white)
def catEar(i):
 a=empty('Pivot ear',(i*.226,0,.166),kitty)
 for j in [0,1]:
  vs=[];fs=[]
  for l in range(12):
   t=l/11;R=(.156 if j==0 else .096)*(1-t)**.69+.007
   for m in range(20):
    vs.append((i*(.094*t+R*cos(m*tau/20)),(-.0001 if j==0 else -.078+.04*t)+R*.66*sin(m*tau/20),(.326 if j==0 else .26)*t+.009*j))
    if l:
     n=l*20+m;v=l*20+(m+1)%20;fs.append((n-20,v-20,v,n) if i>0 else (n,v,v-20,n-20))
  obj('Pinna',mesh('Ear',vs,fs,pink if j else brown),(0,0,0),a)
 return a
ke=[];kl=[];ka=[]
for i in [-1,1]:
 ka.append(catEar(i))
 e=empty('Pip | gaze',(i*.146,-.303,.028),kitty);ke.append(e)
 ball('Iris',(0,0,0),(.061,.048,.073),eye,e)
 ball('Spark',(-.01,-.045,.02),.015,glint,e)
 kl.append(strand('Sleeping',[(i*.082,-.327,.033),(i*.145,-.312,.009),(i*.202,-.283,.038)],.012,ink,kitty))
 ball('Muzzle',(i*.064,-.29,-.084),(.119,.087,.093),white,kitty)
 strand('Purr',[(0,-.378,-.08),(i*.036,-.371,-.111),(i*.081,-.373,-.104)],.006,ear,kitty)
 for j in range(3):strand('Whisker',[(i*.107,-.365,-.081-.023*j),(i*.258,-.385,-.063-.05*j),(i*(.43+.024*j),-.366,-.047-.077*j)],.0036,butter,kitty)
 for j in range(2):
  ball('Stripe',(i*.307,-.175,-.032-.054*j),(.066,.028,.016),brown,kitty,(0,-i*.22,i*.72))
for j in [-1,0,1]:
 strand('Tabby crown',[(j*.115,-.075,.33-.019*abs(j)),(j*.102,-.187,.279-.015*abs(j)),(j*.081,-.277,.174-.006*abs(j))],.021,brown,kitty)
ball('Little nose',(0,-.376,-.048),(.044,.032,.027),rose,kitty)
legs=[]
for i in range(4):
 foot=paw('Kitten paw',(0,0,0),.087,.064,white,cat);foot.rotation_euler.z=-1.08
 legs.append((foot,ball('Upper limb',(0,0,0),(.111,.111,1),cream,cat),ball('Lower limb',(0,0,0),(.081,.081,1),white,cat)))
ktail=[ball('Tabby tail',(0,0,0),.06+.019*sin(pi*i/24),brown if (i//4)%2 else cream,cat,res=16) for i in range(25)]

def actor_pose(t,neutral=False):
 global save
 close=S((t-3.47)/1.33);lookat=S((t-4.48)/.56)-S((t-6.28)/.91)
 if neutral:close=0;lookat=1
 breath=sin(tau*t*.35)
 body.scale.z=.708+.018*breath;body.location.z=body.scale.z
 head.location=(-1.21+.042*lookat,-.484,1.014+.009*breath+.109*lookat)
 head.rotation_euler=(.014+.085*lookat,.045+.09*lookat,.42+.24*lookat)
 key(body,'location','scale');key(head,'location','rotation_euler')
 for i,e in enumerate(ears):
  e.rotation_euler.x=.082*sin(t*10)*math.exp(-5*(t-4.94)**2)
  key(e,'rotation_euler')
 def lid(e,l,v):
  e.scale.z=max(.001,v);e.scale.y=max(.001,min(1,v*4));e.scale.x=max(.001,min(1,v*3))
  l.scale=(max(.001,1-S(v*3)),)*3;key(e,'scale');key(l,'scale')
 for i in range(2):
  lid(eyes[i],eyelids[i],S((lookat-.15)*1.28)*(1 if i else .82))
 def walk(u):return 2.95-2.49*S(u/7)
 u=(t-.18)*2.14
 cx=.5 if neutral else walk(u)
 if neutral:u=7
 bob=.015*sin(tau*2*u)*S(u)*S(7-u)
 bz=.537+bob-.23*close+.007*sin(4*t)
 torso.location=(cx,-.982,bz);hips.location=(cx+.25,-.982,bz-.006);bib.location=(cx-.248,-.982,bz+.025)
 for ob in (torso,hips,bib):key(ob,'location')
 sniff=S((t-2.65)/.5)-S((t-3.24)/.5)
 kitty.location=(cx-.393-.029*sniff,-1.037-.045*close,bz+.223-.082*close-.093*sniff)
 kitty.rotation_euler=(.07+.16*sniff-.09*close,-.055-.16*close,-1.17+1.05*close+.074*sin(4*t)*(1-close))
 key(kitty,'location','rotation_euler')
 for i,e in enumerate(ka):
  e.rotation_euler.y=(2*i-1)*(.1*sin(13*t)*math.exp(-4*(t-3.38)**2)-.12*close)
  key(e,'rotation_euler')
  lid(ke[i],kl[i],(1-S((t-3.96)/.56))*(1-math.exp(-185*(t-2.1)**2)) if not neutral else 1)
 feet=[];lengtherr=0;soles=[];minance=10
 for i,(foot,upper,lower) in enumerate(legs):
  sign=(-1 if i<2 else 1);side=(-1 if i%2==0 else 1)
  phase=[0,.5,.25,.75][i]
  start=math.floor(u-phase)+phase;v=u-start;f=S(v/.39)
  x=walk(start-.305)*(1-f)+walk(start+.695)*f+.268*sign-.033
  lift=0 if v>=.39 or start>=7.31 or start<-.69 else .097*sin(pi*v/.39)**2
  if neutral:x=cx+.268*sign-.033;lift=0
  foot.location=(x,-.982+side*.147,lift)
  key(foot,'location')
  A=V((cx+.268*sign,-.982+.137*side,bz-.054))
  C=foot.location+V((0,0,.083));delta=C-A;h=delta.length/2
  bend=V((sign*delta.z,side*.088,-sign*delta.x));bend=(bend-delta.normalized()*bend.dot(delta.normalized())).normalized()
  K=(A+C)*.5+bend*sqrt(max(0,.26**2-h*h))
  for o,a,b in [(upper,A,K),(lower,K,C)]:
   o.location=(a+b)*.5;o.scale.z=(b-a).length/2+.052;turn(o,b-a);key(o,'location','rotation_euler','scale')
   lengtherr=max(lengtherr,abs((b-a).length-.26))
  feet.append([*foot.location]);soles.append(lift)
 # Tabby tail drops behind the haunch, into a curl
 x,y,z=cx+.434,-.969,bz+.058
 for i,o in enumerate(ktail):
  a=i/24;ang=(1-close)*(1.38-a**4*2+.16*sin(t*5+a)) +close*(-.26-.17*sin(a*pi))
  yaw=.18+close*(.32+3.23*a)
  if i:x+=.034*cos(ang)*cos(yaw);y+=.034*cos(ang)*sin(yaw);z+=.034*sin(ang)
  o.location=(x,y,z);key(o,'location')
 # 40-link 2D arm with static vertical contour, fit in Colab
 x,y=1.52,.14;err=0;gap=10;lowest=2
 for i,o in enumerate(brush):
  a=(i-.5)/40;g=S(((t-5.55)/2.28-.16*a)/.84)
  direction=-.22+.28*a+(.925+.22+(2.525-.28)*a)*g
  if i:x+=3.05/40*cos(direction);y-=3.05/40*sin(direction)
  o.location=(x,y,o.scale.x+.24*math.exp(-i*.285))
  if i:
   q=o.location-brush[i-1].location;err=max(err,abs(math.hypot(q.x,q.y)-3.05/40))
  gap=min(gap,math.hypot(x-cx-.02,y+.95)-.75,math.hypot(x-cx+.51,y+1.05)-.68)
  lowest=min(lowest,o.location.z-o.scale.z)
  key(o,'location')
 return dict(limb=lengtherr,feet=feet,sole=min(soles),neck=(head.location-neck.location).length,kitneck=(kitty.location-bib.location).length,brush=err,gap=gap,floor=lowest,eyes=abs((eyes[0].location-eyes[1].location).length-.66)+abs((ke[0].location-ke[1].location).length-.292),tip=list(brush[-1].location),kitten=list(kitty.location),dog=list(head.location))

# Rug with concentric woven courses
box('Floor',(0,0,-.196),(30,30,.2),timber)
box('Velvet',(0,0,-.052),(11,7.5,.104),rug,.048)
for j in [0,1,2]:
 xy=[((3.75+j*.09)*cos(i*tau/100),-.24+(2.07+j*.085)*sin(i*tau/100),.003) for i in range(101)]
 strand('Braid',xy,.012 if j!=1 else .022,van if j!=1 else red)
for j in range(64):
 a=j*tau/64
 strand('Woven diamond',[(3.65*cos(a+i*.031),-.24+1.99*sin(a+i*.031),.002) if i else (3.56*cos(a),-.24+1.9*sin(a),.002) for i in [-1,0,1]],.012,van,None,False)
# neutral turntable references use this scene before adding Christmas props
save=False
def still(path):
 s.render.filepath=str(root/(path+'.png'));T=time.time();B.ops.render.render(write_still=True);print(path,'seconds',time.time()-T,flush=True)
if mode in ['refs','preview']:
 cam.data.dof.use_dof=False;actor_pose(0,True)
 for j in ([0,1,2,3] if mode=='refs' else [0]):
  a=[0,-.65,pi/2,pi][j]
  look((10*sin(a),-10*cos(a),1.46),(.26,-.23,.85),60)
  still(('work/neutral' if mode=='preview' else 'evidence/cast')+str(j))
 cam.data.dof.use_dof=True
if mode=='refs':sys.exit(0)
box('Wall',(0,4,2),(20,.2,9),wall)
for x in [-5,-4,-3,-2,-1,0,1,2,3,4,5]:box('Panel',(x,3.87,2),(.04,.07,8),timber)
box('Firebox',(0,3.1,1.63),(4.75,.6,3.6),coal)
brick=[mat('Fired brick',v,.82,nap=18) for v in ['763739','954938','692B2B','863F34']]
for j in range(10):
 for i in range(-4,5):
  x=.59*i+.295*(j%2)
  if abs(x)<1.55 and j<7:continue
  box('Firebrick',(x,2.55,.32*j+.12),(.57,.51,.302),random.choice(brick),.034)
box('Hearth',(0,2.19,.107),(5.9,1.05,.34),timber,.08)
for j in range(3):ball('Log',(0,2.16,.41+j*.093),(1.3,.16,.162),coal,None,(0,.12*(-1)**j,.16*(-1)**j))
box('Mantel',(0,2.23,2.19),(5.61,.6,.22),timber,.045)
for i in range(-19,20):
 x=i*.129
 z=2.09-.26*cos(x*2.55)
 ball('Mantel leaves',(x,1.99,z),(.25,.11,.118),pine if i%2 else green,None,(0,-.45*cos(x*2.55)+.2*(-1)**i,0))
 if i%2==0:ball('Golden fairy lights',(x,1.85,z-.083),.037,amber)
 if i%5==0:ball('Berry',(x,1.86,z+.007),.064,red)
for i in range(-9,10):
 box('Fender',(i*.166,1.93,.79),(.022,.05,1.085),timber,.01)
 ball('Fender finial',(i*.166,1.93,1.34),.032,metal,res=12)
for z in [.72,1.25]:box('Fender rail',(0,1.93,z),(3.22,.054,.054),timber,.008)
flames=[]
for j in range(19):
 x=random.uniform(-1.21,1.21)
 a=ball('Flame',(x,2.49-random.random()*.19,.6),(.29,.084,.5),hot if j%2 else wick)
 # individual flame deformation through scaling and tilt
 flames.append(a)
for m in [hot,wick]:
 mesh0=cache[(24,m)]
 for v in mesh0.vertices:
  z=v.co.z;v.co.x=v.co.x*(1-.36*z)+.41*z*z;v.co.y*=1-.65*z
# Evergreen boughs and wool gift boxes
for X in [-3.35,3.38]:
 for j in range(5):
  for i in range(14):
   a=i*tau/14+.14*j
   R=.78-j*.122
   ball('Fir branch',(X+R*cos(a),2.1+R*sin(a),.82+j*.57),(.68,.26,.2),pine if i%3 else green,None,(0,.62,a),16)
 for i in range(32):
  z=.46+2.59*random.random();a=-pi*random.random()
  R=1.47-.31*z
  ball('Tree light',(X+R*cos(a),2.1+R*sin(a),z),random.uniform(.025,.057),amber,res=12)
 for i in range(11):
  z=.46+2.59*random.random();a=-pi*random.random();R=1.46-.31*z
  ball('Bauble',(X+R*cos(a),2.1+R*sin(a),z),.126,red if i%2 else metal)
for x,y,z,m in [(-2.68,.69,.69,green),(-3.29,.31,.87,red),(2.69,1.16,.73,red),(3.37,.98,.92,green)]:
 box('Parcel',(x,y,z/2),(.67,.65,z),m,.024)
 box('Ribbon',(x,y,z/2),(.09,.67,z+.01),metal)
 box('Ribbon',(x,y,z/2),(.68,.09,z+.01),metal)
 for i in [-1,1]:ball('Bow',(x+.1*i,y,z+.055),(.14,.053,.057),metal,None,(0,-.42*i,0))
def pose(t):
 record=actor_pose(t)
 for i,a in enumerate(flames):
  a.scale.z=.25+.27*(1-abs(a.location.x)/1.32)+.11*sin(t*6+i*1.1)+.067*sin(10*t+i*4)
  a.rotation_euler.y=.22*sin(t*4+i*31)
  key(a,'rotation_euler','scale')
 fire.energy=650+47*sin(5*t)+23*sin(8*t+2);key(fire,'energy')
 u=S(t/9.95);late=S((t-7.14)/2.8)
 pos=(.52-.61*u,-10.95+.97*u,4.44-.23*u)
 aim=(.31-.42*u,-.18-.53*u,.815-.25*u)
 look(pos,aim,56+7.5*late);key(cam.data,'lens');key(cam,'rotation_euler','location');key(cam.data.dof,'focus_distance')
 record['camera']=list(cam.location);record['base']=list(neck.location);record['fire']=fire.energy
 return record
if mode=='preview':
 for f in [0,274,201,212,224]:
  print(pose(f/30),flush=True);still('work/test'+str(f))
else:
 save=True;log=[]
 for fr in range(1,301):log.append(pose((fr-1)/30))
 for n,row in enumerate(log,1):
  s.frame_set(n)
  pairs=[(brush[-1],row['tip']),(kitty,row['kitten']),(head,row['dog']),(cam,row['camera'])]+[(leg[0],pt) for leg,pt in zip(legs,row['feet'])]
  row['bake']=max((ob.location-V(pt)).length for ob,pt in pairs)
  row['rug']=list(D.objects['Velvet'].location)
  row['dogroot']=list(dog.location)
 Path('evidence/rig.json').write_text(json.dumps(log))
 s.frame_set(1);s.render.filepath='//work/f';s.render.use_file_extension=True
 B.ops.wm.save_as_mainfile(filepath=str(root/'Hearthlight.blend'),compress=True)
 if mode=='render':
  s.render.filepath=str(root/'work/f');B.ops.render.render(animation=True)

