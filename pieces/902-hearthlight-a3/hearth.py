"""Hearthlight A3. Run in Blender 5.3 from this folder, see README."""
from pathlib import Path
import sys
source=Path(__file__).with_name('scene.py').read_text(encoding='utf-8-sig')
exec(compile(source.split("if mode=='preview':")[0],'scene.py','exec'))
from mathutils import Matrix
from mathutils.geometry import interpolate_bezier
import numpy as np
s.frame_end=450
s.render.image_settings.color_mode='RGB';s.render.image_settings.compression=12
for a in brush+ktail:a.hide_render=True;a.hide_viewport=True
def named(n,i):return D.objects[n+('.%03d'%i if i else '')]
toe=named('Toe',8);toe.location=(.239,-.271,.146);toe.scale=(.133,.20,.146);toe.rotation_euler.z=.29
named('Toe',7).location.x=-.025;named('Toe',6).location.x=-.187
paw2=named('Resting forepaw',1);arm=named('Resting foreleg',1)
def ease(f,a,b):return S((f-a)/(b-a))
def step(a,b):return ease(fr,a,b)
def track(knots,f=None):
 if f==None:f=fr
 for a,b in zip(knots,knots[1:]):
  if f<=b[0]:
   u=ease(f,a[0],b[0])
   return [x*(1-u)+y*u for x,y in zip(a[1:],b[1:])]
 return list(knots[-1][1:])
def pulse(center,w):return math.exp(-((fr-center)/w)**2)
def place(ob,xyz,rot=None):
 ob.location=xyz;key(ob,'location')
 if rot is not None:ob.rotation_euler=rot;key(ob,'rotation_euler')
def lids(ee,ll,z):
 for j,(e,l) in enumerate(zip(ee,ll)):
  v=z[j] if isinstance(z,tuple) else z
  e.scale=(max(.001,min(v*4,1)),max(.001,min(v*6,1)),max(.001,v))
  l.scale=(max(.001,1-S(v*4)),)*3
  key(e,'scale');key(l,'scale')
def spline(points,m):
 P=list(map(V,points));dense=[]
 for j in range(len(P)-1):
  a,b,c,d=P[max(j-1,0)],P[j],P[j+1],P[min(j+2,len(P)-1)]
  dense+=interpolate_bezier(b,b+(c-a)/6,c-(d-b)/6,c,16)[:-1]
 return sample(np.array(dense+[P[-1]]),m)
def length(x):return np.linalg.norm(np.diff(x,axis=0),axis=1).sum()
def sample(points,m):
 u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(points,axis=0),axis=1))]
 return np.array([np.interp(np.linspace(0,u[-1],m),u,x) for x in points.T]).T
def unit(d):return d/np.maximum(np.linalg.norm(d,axis=-1,keepdims=True),1e-9)
def arc(origin,d,L):return np.vstack([origin,origin+np.cumsum(unit(d),axis=0)*L/len(d)])
def blend(a,b,w):return a+(b-a)*w
def shift(p):return np.diff(p,axis=0)
# Bend the plume using a delayed angle wave. It never telescopes.
dogcurve=spline([(1.52,.14,0),(1.86,-.52,0),(1.69,-1.34,0),(1.23,-2.053,0),(.58,-2.372,0),(-.105,-2.4,0),(-.403,-2.32,0)],81)
theta=np.unwrap(np.arctan2(-shift(dogcurve)[:,1],shift(dogcurve)[:,0]))
dogL=length(dogcurve)
def plume():
 t=np.linspace(0,1,80)
 w=np.clip(((fr-213)/75-.18*t)/.82,0,1);w=w*w*(3-2*w)
 angle=blend(-.152+.236*t+.035*math.sin(fr*.07)*t,theta,w)+.043*t**2*pulse(292,9)-.102*step(254,278)*(1-step(300,325))
 return arc(dogcurve[0],np.stack([np.cos(angle),-np.sin(angle),np.zeros(80)],axis=1),dogL)
# Tip contact path parametrized from the outside of the toe, over its crown and down.
over=spline([(-.375,-1.658,.19),(-.311,-1.586,.26),(-.36,-1.557,.305),(-.488,-1.574,.337),(-.617,-1.616,.286),(-.655,-1.652,.163),(-.613,-1.704,.093)],50)
def curl(start,q,extra):
 turn=over[:1+int(q*49)].tolist()
 if q*49<49:
  i=int(q*49)
  if q*49-i>.00001:turn.append(blend(over[i],over[i+1],q*49-i))
 # Release the contact point as the thicker section rolls forward.
 for idx,p in enumerate(turn):
  k=S(q/.145)*max(0,1-idx/15)**2
  p[0]+=.083*k;p[1]+=.008*k
 # Extra length rests in the broad curved base behind the kitten.
 u=1-q
 return spline([start,(.265+extra*.63,-1.855,.234),(.162+extra,-2.009,.117),(-.082+extra*.33,-2.03,.08),(-.234,-1.982,.082),(-.26-.035*S(q/.22),-1.825,.107)]+turn,81)
catL=length(curl((.26,-1.655,.37),1,.01))
def ring(start):
 q=step(354,377)
 lo=-.06;hi=.86
 for _ in range(12):
  x=(lo+hi)/2;dest=curl(start,q,x)
  if length(dest)<catL:lo=x
  else:hi=x
 if fr>=326:return dest
 # A lively question mark, then a low sweep onto the rug.
 c=step(158,219)
 up=spline([(0,0,0),(.12,-.06,.32),(.25,-.02,.555),(.48,.08,.675),(.67,.09,.58),(.71,.045,.405)],81)
 low=spline([(0,0,0),(.28,-.18,-.012),(.59,-.14,-.145),(.76,.07,-.194),(.61,.341,-.202),(.378,.292,-.2)],81)
 d=blend(unit(shift(up)),unit(shift(low)),c)
 d[:,1]+=np.linspace(0,.3,80)*sin(fr*.12)*(1-c)
 a=arc(start,d,catL)
 if fr<231:return a
 b=spline([start,(.54,-1.88,.252),(.84,-1.93,.168),(.98,-1.712,.205),(.80,-1.49,.375),(.527,-1.6,.493)],81)
 a=arc(start,blend(unit(shift(a)),unit(shift(b)),step(234,281)),catL)
 # Rotate the hanging tip around the flank as Pip turns to the paw.
 w=step(272,326);w+=.066*sin(tau*w)
 d=blend(unit(shift(a)),unit(shift(dest)),w)
 d[:,2]+=.53*4*w*(1-w)*np.linspace(.12,1,80)
 a=arc(start,d,catL)
 # Project the underside onto the rug, conserving the length of every link.
 for j in range(1,len(a)):
  d=a[j]-a[j-1];dz=max(d[2],.075-a[j-1,2])
  d[:2]=d[:2]*sqrt(max(0,(catL/80)**2-dz*dz))/max(1e-10,np.linalg.norm(d[:2]))
  a[j]=a[j-1]+np.r_[d[:2],dz]
 return a
tails={}
def tube(P,tabby):
 # Parallel transported cross sections, the same 81 rings for every absolute shape key.
 P=P.copy();t=np.linspace(0,1,len(P))
 if tabby:r=(.073-.028*t*t)*np.sqrt(np.maximum(.00001,1-np.maximum(0,1-(1-t)*catL/.053)**2))
 else:
  r=(.155+.08*np.sin(pi*t)-.086*t**6)*np.sqrt(np.maximum(.00001,1-np.maximum(0,1-(1-t)*dogL/.18)**2))
  P[:,2]=r+.21*np.exp(-11*t)
 normals=unit(np.gradient(P,axis=0));side=V((0,1,0)) if tabby else V((0,0,1))
 sides=[]
 for n in normals:
  a=V(n);side=(side-a*side.dot(a)).normalized();sides.append(tuple(side))
 T=np.array(sides);U=np.cross(normals,T)
 N=20;th=np.arange(N)*tau/N
 pts=P[:,None,:]+r[:,None,None]*(np.cos(th)[None,:,None]*T[:,None,:]+np.sin(th)[None,:,None]*U[:,None,:])
 coords=pts.reshape(-1,3)
 if tabby not in tails:
  faces=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(len(t)-1) for j in range(N)]
  M=mesh('Rings',coords.tolist(),faces,brown if tabby else warm);M.materials.append(cream if tabby else butter)
  for i,f in enumerate(M.polygons):
   a=t[i//N+1];f.material_index=int((int(8.8*a)%2==1 or a>.9) if tabby else a>.818)
  o=obj('Striped tail' if tabby else 'Golden brush',M,(0,0,0));tails[tabby]=o
  k=o.shape_key_add(name='Basis');M.shape_keys.use_relative=False
 else:
  o=tails[tabby];M=o.data
  if save:
   k=o.shape_key_add(name='F%03d'%fr,from_mix=False);k.data.foreach_set('co',np.asarray(coords,dtype='f').ravel());k.interpolation='KEY_LINEAR'
  else:M.shape_keys.key_blocks[0].data.foreach_set('co',np.asarray(coords,dtype='f').ravel());M.update()
 if save:
  M.shape_keys.eval_time=k.frame
  key(M.shape_keys,'eval_time')
 return float(coords[:,2].min())

def path(f):
 # Ease through the approach, hesitate, and pivot in several short steps.
 x=1.947-.767*ease(f,7,67)-.563*ease(f,81,139)-.287*ease(f,143,165)-.3*ease(f,167,214)
 y=-1.04-.035*ease(f,5,136)-.215*ease(f,166,209)
 return V((x,y,0)), -.045-.05*ease(f,89,139)-.945*ease(f,148,214)
def rot(a):return Matrix.Rotation(a,3,'Z')
def animate(f):
 global fr
 fr=f;t=(f-1)/30
 for j,a in enumerate(flames):
  a.scale.z=.25+.27*(1-abs(a.location.x)/1.32)+.11*sin(t*6+j*1.1)+.067*sin(10*t+j*4)
  a.rotation_euler.y=.22*sin(t*4+j*31);key(a,'rotation_euler','scale')
 fire.energy=650+47*sin(5*t)+23*sin(8*t+2);key(fire,'energy')
 breathing=sin(tau*t*.35)
 body.scale.z=.708+.017*breathing;body.location.z=body.scale.z;key(body,'location','scale')
 # The retriever pauses, looks down, breathes out, then wakes to the kitten's touch.
 h=track([(1,-1.21,-.484,1.016,.014,.045,.42),(94,-1.21,-.484,1.016,.014,.045,.42),
 (116,-1.175,-.47,1.137,-.052,-.03,.572),(138,-1.14,-.49,1.095,.07,.07,.735),
 (165,-1.11,-.49,1.069,.137,.055,.732),(189,-1.13,-.482,1.198,-.013,.035,.637),
 (221,-1.124,-.485,1.143,.065,.032,.664),(235,-1.117,-.49,1.131,.078,.04,.632),
 (272,-1.14,-.496,1.092,.081,.046,.565),(325,-1.14,-.496,1.092,.081,.046,.565),
 (345,-1.16,-.494,1.146,.146,.056,.512),(385,-1.145,-.49,1.185,.21,.083,.449),
 (392,-1.145,-.49,1.185,.21,.083,.449),(410,-1.138,-.49,1.246,.139,-.071,.498),
 (434,-1.145,-.51,1.141,.063,-.078,.55),(450,-1.15,-.51,1.138,.064,-.082,.55)])
 h[2]+=.008*breathing;place(head,h[:3],h[3:])
 awake=step(95,111)-step(173,196)+step(330,340)-step(410,431)
 awake*=(1-.96*pulse(147,2.6))*(1-.23*pulse(138,10)-.19*pulse(410,9))
 lids(eyes,eyelids,(awake,awake*(1-.35*pulse(107,9))))
 for i in range(2):
  eyes[i].location.z=.046-.026*pulse(155,35)-.052*pulse(376,29)-.018*pulse(410,12);key(eyes[i],'location')
  ears[i].rotation_euler.x=.16*pulse(115+3*i,9)-.057*pulse(126+3*i,8)+.12*pulse(337,5)-.095*pulse(410,10)
  key(ears[i],'rotation_euler')
  brow=named('Brow',i);brow.location.z=.243+.047*awake
  brow.rotation_euler.y=(2*i-1)*(.17+.21*awake);key(brow,'location','rotation_euler')
 a=step(340,353);ready=step(266,326)
 place(paw2,(-.805-.085*ready+.162*a,-1.07-.151*a,0))
 place(arm,(-.855-.0425*ready+.081*a,-.615-.0755*a,.22),(0,0,.10-.092*ready+.146*a))
 center,angle=path(fr);R=rot(angle)
 speed=(path(fr-4)[0]-path(fr+4)[0]).length
 stride=min(1,speed*6);fold=step(177,224)
 bz=.534-.227*fold+.013*stride*sin(tau*fr/9)+.006*sin(4*t)
 center.y+=.017*stride*sin(tau*fr/18)
 place(cat,center,(0,0,angle))
 place(torso,(0,0,bz));place(hips,(.25,0,bz-.006));place(bib,(-.248,0,bz+.025))
 w=step(153,216)
 kh=center+R@V((-.392,-.066,bz+.219))
 sniff=pulse(70,9)+.4*pulse(81,5)
 kh.z+=-.10*sniff+.046*pulse(133,10)+.052*pulse(166,9)
 end=track([(178,-.063,-1.127,.752),(207,-.163,-1.066,.596),(224,-.188,-1.071,.562),
 (269,-.175,-1.044,.539),(309,-.179,-1.1,.557),(338,-.168,-1.055,.573),(355,-.168,-1.055,.573),
 (375,-.172,-1.05,.565),(389,-.161,-1.107,.579),(410,-.101,-1.107,.595),(438,-.151,-1.112,.566)])
 kh=kh.lerp(V(end),w);kh.z+=w*.004*sin(4*t)
 kaim=track([(1,.07,-.085,-1.17),(68,.24,-.16,-1.04),(82,.094,-.163,-1.126),(138,-.095,.03,-1.03),
 (165,-.19,.05,-1.05),(192,-.06,-.082,-.79),(218,-.11,-.29,-.44),(268,-.02,-.20,-.33),
 (294,.045,-.131,.065),(312,.225,-.11,-.41),(338,.264,-.053,-.435),(356,.264,-.053,-.435),
 (375,.135,-.07,-.428),(389,-.18,-.032,-.85),(410,-.47,-.041,-1.082),(438,-.19,-.20,-.49)])
 kaim[2]+=.045*stride*sin(3*t)-angle;place(kitty,R.transposed()@(kh-center),kaim)
 kv=(1-step(179,202)+step(279,294)-step(418,434))*(1-pulse(76,2.3))*(1-.99*pulse(307,2.2))*(1-.18*pulse(375,10))
 lids(ke,kl,kv)
 for i in range(2):
  ka[i].rotation_euler.y=(2*i-1)*(.08+.24*pulse(68,14)+.2*pulse(165,8)+.11*fold+.12*pulse(336+i*4,3)-.16*pulse(406,9));key(ka[i],'rotation_euler')
 feet=[];error=0
 for i,(foot,upper,lower) in enumerate(legs):
  sign=-1 if i<2 else 1;side=2*(i%2)-1
  phase=[0,9,4,13][i]
  start=((fr-phase-1)//18)*18+phase+1;u=(fr-start)/7
  def anchor(g):
   p,a=path(g)
   return p+rot(a)@V((.268*sign-.033,side*.147,0))
  past=anchor(start-5.5);future=anchor(start+12.5)
  fp=past.lerp(future,S(u));fp.z=min(.093,(future-past).length*.42)*sin(pi*min(1,u))**2
  local=R.transposed()@(fp-center)
  place(foot,local,(0,0,-1.08))
  A=V((.268*sign,.137*side,bz-.054));C=local+V((0,0,.083));delta=C-A
  bend=V((sign*delta.z,side*.088,-sign*delta.x));bend=(bend-delta.normalized()*bend.dot(delta.normalized())).normalized()
  K=(A+C)*.5+bend*sqrt(max(0,.26**2-delta.length_squared/4))
  for o,p,q in [(upper,A,K),(lower,K,C)]:
   o.location=(p+q)*.5;o.scale.z=(q-p).length/2+.052;turn(o,q-p);key(o,'location','rotation_euler','scale')
   error=max(error,abs((q-p).length-.26))
  feet.append(list(fp))
 start=np.array(center+R@V((.43,.012,bz+.061)))
 P=ring(start);Q=plume()
 floor=min(tube(P,True),tube(Q,False))
 # The selected toe is an ellipsoid rotated in the floor plane.
 toeCenter=paw2.location+toe.location
 def signed(v):
  d=rot(-.29)@(V(v)-toeCenter)
  return d.length*(1-1/max(1e-7,sqrt(sum((d[j]/toe.scale[j])**2 for j in range(3)))))
 gap=min(signed(p)-(.073-.028*(i/80)**2)*sqrt(max(.00001,1-max(0,1-(1-i/80)*catL/.053)**2)) for i,p in enumerate(P))
 if fr<=150:
  shot=1;look((.17,-10.48,3.06),(.30,-.37,.914),55+4*step(1,150))
 elif fr<=330:
  shot=2;look((.092,-6.96,3.31),(-.233,-1.174,.623),49.5-4*step(177,279))
 elif fr<=384:
  shot=3;look((-.465,-4.074,1.378),(-.432,-1.60,.28),68)
 else:
  shot=4;look((0,-5.435,1.998),(-.734,-.97,.707),46.3+1.15*step(397,450))
 cam.data.dof.aperture_fstop=[.65,1.05,2.1,1.32][shot-1]
 key(cam,'location','rotation_euler');key(cam.data,'lens');key(cam.data.dof,'focus_distance','aperture_fstop')
 return dict(frame=fr,shot=shot,feet=feet,limb=error,neck=(head.location-neck.location).length,kitneck=(kitty.location-bib.location).length,
  floor=floor,catLen=float(abs(length(P)/catL-1)),dogLen=float(abs(length(Q)/dogL-1)),tip=P[-1].tolist(),paw=list(paw2.location),
  gap=gap,fire=fire.energy,eyes=abs((eyes[0].location-eyes[1].location).length-.66)+abs((ke[0].location-ke[1].location).length-.292),
  dog=list(head.location),kitten=list(kh),root=list(dog.location),rug=list(D.objects['Velvet'].location),cam=list(cam.location),lens=cam.data.lens)

if mode=='test':
 for f in map(int,args[3:]):
  animate(f);B.context.view_layer.update();still('work/look%03d'%f)
else:
 save=mode=='bake'
 log=[animate(f) for f in range(1,451)]
 Path('evidence/rig.json' if save else 'work/check.json').write_text(json.dumps(log))
 if save:
  for f,n in zip([1,151,331,385],['I   Arrival','II   Shelter','III   One toe','IV   Together']):s.timeline_markers.new(n,frame=f)
  s.frame_set(1);s.render.filepath='//work/g'
  B.ops.wm.save_as_mainfile(filepath=str(root/'Hearthlight-A3.blend'),compress=True)

