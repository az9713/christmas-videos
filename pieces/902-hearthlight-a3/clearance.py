"""Sphere envelopes on 81 mesh rings per tail. A conservative proximity diagnostic."""
from pathlib import Path
import bpy as b,numpy as np,json
def mesh(name):
 o=b.data.objects[name];k=o.data.shape_keys
 a=np.empty((450,1620*3),'f')
 for i in range(450):k.key_blocks[i].data.foreach_get('co',a[i])
 a=a.reshape(450,81,20,3)
 p=a.mean(axis=2)
 return p,np.linalg.norm(a-p[:,:,None,:],axis=-1).max(axis=-1)
p,r=mesh('Striped tail')
q,s=mesh('Golden brush')
gap=np.linalg.norm(p[:,:,None,:]-q[:,None,:,:],axis=-1)-r[:,:,None]-s[:,None,:]
d=gap.min(axis=(1,2))
v=np.linalg.norm(p[1:]-p[:-1],axis=-1).max(axis=-1)
print('closest',np.unravel_index(gap.argmin(),gap.shape),min(d),'max step',v.max(),v.argmax()+2)
print('check',[(j+1,round(float(d[j]),4),round(float(v[j-1]),4)) for j in range(220,390,5)])
Path('evidence/clearance.json').write_text(json.dumps(dict(tails=d.tolist(),step=[0]+v.tolist())))

