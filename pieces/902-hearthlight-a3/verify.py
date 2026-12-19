"""Read the actual baked scene and test junctions in evaluated world space.
Every pair must share an interior point. Radii are analytic ellipsoid radii.
The small erosion accounts for tessellation. Distances are dimensionless."""
import bpy as b,json
from mathutils import Vector as V
from pathlib import Path
D=b.data.objects
def ob(name,i=0):return D[name+('.%03d'%i if i else '')]
def paw(name,i=0):return next(o for o in ob(name,i).children if o.name.startswith('Paw'))
edges=[]
def chain(*items):
 items=[D[o] if isinstance(o,str) else o for o in items]
 edges.extend(zip(items,items[1:]))
chain('Golden crown','Nape','Chest','Breathing ribcage','Tucked haunch','Hock',paw('Hind toes'))
for j in [0,1]:
 chain(paw('Resting forepaw',j),ob('Resting foreleg',j),'Chest')
 chain(ob('Ear',j),'Golden crown')
chain('Round cheeks','Ruff','Kitten ribcage','Kitten hips')
for i in range(4):chain(paw('Kitten paw',i),ob('Lower limb',i),ob('Upper limb',i),'Ruff' if i<2 else 'Kitten hips')
for o in list(D):
 if o.name.startswith('Toe'):chain(o,next(k for k in o.parent.children if k.name.startswith('Paw')))
for name in ['Floppy ear','Pivot ear']:
 for i in range(2):print(ob(name,i).name,[o.name for o in ob(name,i).children])
print(len(edges),'paired junctions',flush=True)
bounds={}
def depth(a,c):
 # Find a common interior point on the center segment, or along a principal axis.
 ma=a.matrix_world;mb=c.matrix_world;A=ma.translation;B=mb.translation
 u=ma.inverted();v=mb.inverted()
 da=(u@B).length;db=(v@A).length
 r=da*db/max(1e-8,da+db)
 if r>.936:
  for m in [ma,mb]:
   for x in (-.9,-.8,-.7,-.6,.6,.7,.8,.9):
    z=m@V((0,0,x));r=min(r,max((u@z).length,(v@z).length))
 return 1-r
rig=json.loads(Path("evidence/rig.json").read_text())
errors=[]
for n in range(1,451):
 b.context.scene.frame_set(n)
 g=b.context.evaluated_depsgraph_get()
 row=rig[n-1]
 res=[]
 for label,target in [('Biscuit | head','dog'),('Pip | head','kitten'),('Resting forepaw.001','paw'),('Rug level','cam')]:
  res.append((D[label].matrix_world.translation-V(row[target])).length)
 for j in range(4):res.append((ob('Kitten paw',j).matrix_world.translation-V(row['feet'][j])).length)
 for label,host in [('Golden brush','Tucked haunch'),('Striped tail','Kitten hips')]:
  o=D[label]
  sk=o.data.shape_keys
  assert len(sk.key_blocks)==450 and abs(sk.eval_time-sk.key_blocks[n-1].frame)<.001
  verts=o.evaluated_get(g).data.vertices
  origin=sum((verts[j].co for j in range(20)),V())/20
  bounds.setdefault(label+' root',[]).append(1-(D[host].matrix_world.inverted()@origin).length)
  if label=='Striped tail':
   tip=sum((verts[1600+j].co for j in range(20)),V())/20
   res.append((tip-V(row['tip'])).length)
 res.append(abs(row['lens']-b.context.scene.camera.data.lens))
 errors.append(max(res))
 for a,c in edges:
  bounds.setdefault(a.name+' to '+c.name,[]).append(depth(a,c))
 for pivot,host in [('Pivot ear','Round cheeks'),('Floppy ear','Golden crown')]:
  for j in [0,1]:
   pa=ob(pivot,j)
   bounds.setdefault(pa.name+' anchor',[]).append(1-(D[host].matrix_world.inverted()@pa.matrix_world.translation).length)
Path('evidence/overlap.json').write_text(json.dumps(bounds))
print(sorted((min(v),k) for k,v in bounds.items())[:10])

Path('evidence/bake.json').write_text(json.dumps(errors))
print("max error",max(errors),len(bounds))
