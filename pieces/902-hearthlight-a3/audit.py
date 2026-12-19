"""Check all transforms and compare every delivered frame to its lossless source.
Run from the study folder. Use --preflight before encoding."""
import hashlib,json,subprocess,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
E=Path('evidence')
movie=Path('Story-902-A3.mp4')
def sha(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def write(path,d):Path(path).write_text(json.dumps(d,indent=1),encoding='utf8')
R=json.loads((E/'rig.json').read_text())
assert len(R)==450
def get(k):return np.array([r[k] for r in R],float)
def change(x):return np.linalg.norm(np.diff(x,axis=0,prepend=x[:1]),axis=-1)
C={}
def add(k,cat,n,lo,hi,x=None):
 v=get(k) if x is None else np.asarray(x)
 assert len(v)==450 and np.isfinite(v).all()
 C[k]=dict(category=cat,description=n,min=lo,max=hi,values=v.tolist())
 print(k, 'range', v.min(),v.max(),'violations',np.count_nonzero((v<lo)|(v>hi)))
def slide(p):
 plant=p[:,:,2]<=1e-7
 use=plant & np.roll(plant,1,axis=0);use[0]=False
 return np.max(np.where(use,change(p[:,:,:2]),0),axis=1)
def fits(q):return np.max(np.abs(q))<=1e-4
def testlength(x):return abs(np.asarray(x)-.26)
P=get('feet')
# Negative controls applied to copies, leaving the full measurements unchanged.
bad=P.copy();bad[260,2,0]+=.02
leg=np.full(450,.26);leg[265]+=.01
controls=dict(badSlideMeasured=max(slide(bad)),badLengthMeasured=max(testlength(leg)),
 slideDetected=not fits(slide(bad)),lengthDetected=not fits(testlength(leg)),
 pairedSamplesPerFoot=np.sum((P[1:,:,2]<=1e-7)&(P[:-1,:,2]<=1e-7),axis=0).tolist())
assert controls['slideDetected'] and controls['lengthDetected']
print(controls)
add('limb','anatomy','Worst of eight deviations from the 0.26 unit upper or lower leg length',0,1e-4)
add('neck','anatomy','Retriever skull pivot to nape anchor in scene units',0,.67)
add('kitneck','anatomy','Tabby skull pivot to chest anchor in scene units',0,.47)
add('slide','bodyMechanics','Largest xy shift between two planted paw samples. First sample has no predecessor.',0,.0001,slide(P))
add('sole','bodyMechanics','Lowest tabby paw sole above the top of the rug in scene units',-.001,.001,np.min(P[:,:,2],axis=1))
add('catLen','physics','Fractional length error over 80 links in the kitten tail',0,.01)
add('dogLen','physics','Fractional planar length error over 80 links in the retriever tail',0,.01)
add('gap','physics','Minimum signed radial distance from tip and shaft to oriented toe, allowing surface compression',-.025,4)
def window(k,first,last,x,hi,description):
 y=np.zeros(450);y[first-1:last]=x[first-1:last]
 add(k,'physics',description,0,hi,y)
window('wait',331,353,np.linalg.norm(get('tip')-get('tip')[330],axis=1),.0001,'F331-353 tip displacement while Biscuit moves the paw')
window('meet',353,354,abs(get('gap')),.005,'F353-354 absolute radial clearance at the first touch')
window('hold',377,450,abs(get('gap')),.01,'F377-450 absolute radial clearance for the finished curl')
print('paw displacement',np.linalg.norm(get('paw')[352]-get('paw')[339]))
prox=json.loads((E/'clearance.json').read_text())
add('separate','physics','Minimum pairwise sphere clearance on 81 evaluated rings per tail in scene units',0,10,prox['tails'])
add('floor','physics','Smallest tail lower surface height relative to the rug in scene units',-.025,1)
for k in ['rug','root']:
 add(k,'environment','Displacement of '+k+' from its first position in world units',0,0,np.linalg.norm(get(k)-get(k)[0],axis=1))
add('fire','environment','Fireside light power in watts within 650 plus or minus the two amplitudes',580,720)
cuts=[0,150,330,384];dc=change(get('cam'));dc[cuts]=0
add('step','continuity','Camera translation per frame in world units including zero at shot start',0,.02,dc)
add('bake','continuity','Max keyed versus scripted position error for heads, camera, paws, lens and striped tip',0,.0001,json.loads((E/'bake.json').read_text()))
add('eyes','characterConsistency','Sum of absolute changes in 0.66 and 0.292 local eye pivot baselines',0,.0001)
bounds=json.loads((E/'overlap.json').read_text())
assert len(bounds)==54
add('join','anatomy','Smallest normalized interior margin across 48 paired junctions, two tail bases and four ear anchors on evaluated scene',.05,1,np.min(list(bounds.values()),axis=0))
if '--preflight' in sys.argv:sys.exit(0)
digest=sha(movie)
write(E/'controls.json',dict(sha256=digest,**controls))
m=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',movie]))
write(E/'probe.json',m)
v,a=m['streams']
w,h=v['width'],v['height']
assert v['avg_frame_rate']=='30/1' and float(m['format']['duration'])==15 and int(v['nb_frames'])==450
assert int(a['sample_rate'])==48000 and int(a['channels'])==2
def decode(*args):return ['ffmpeg','-v','error','-i',movie,*args,'-']
samples=np.frombuffer(subprocess.check_output(decode('-vn','-f','f32le')),dtype='<f4').reshape(-1,2)[:720000]
def db(x):return 20*np.log10(np.maximum(1e-12,x))
audio=dict(sha256=digest,peakDB=float(db(abs(samples).max())),rmsDB=float(db(np.sqrt(np.mean(samples**2)))),per100msDB=db(np.sqrt(np.mean(samples.reshape(150,4800,2)**2,axis=(1,2)))).tolist())
write(E/'sound.json',audio)
print('sound',audio['peakDB'],audio['rmsDB'])
p=subprocess.Popen(decode('-an','-pix_fmt','rgb24','-f','rawvideo'),stdout=subprocess.PIPE)
frames=[0,67,115,149,150,165,206,267,303,329,330,340,352,363,375,383,384,392,409,449]
sheet=Image.new('RGB',(4*400,5*225))
dark=[]
tiles=[]
def tile(img,canvas,i,wide,across):
 high=wide*9//16
 thumb=img.resize((wide,high),Image.Resampling.LANCZOS)
 pen=ImageDraw.Draw(thumb);pen.rectangle((0,0,25,13),fill='#121419')
 pen.text((2,0),str(n),fill='#fff7da')
 canvas.paste(thumb,(wide*(i%across),high*(i//across)))
mae=[];diff=[];prev=None
for n in range(450):
 raw=p.stdout.read(w*h*3)
 img=Image.frombytes('RGB',(w,h),raw)
 x=np.asarray(img,dtype=np.int16)
 with Image.open('work/g%04d.png'%(n+1)) as src:
  mae.append(np.mean(abs(x-np.asarray(src.convert('RGB')))))
 diff.append(np.mean(abs(x-prev)) if n not in cuts else 0.)
 dark.append(np.mean((x[:,:,0]<8)&(x[:,:,1]<8)&(x[:,:,2]<8)))
 prev=x
 if n in frames:tile(img,sheet,frames.index(n),400,4)
 if n%50==0:tiles.append(Image.new('RGB',(5*208,10*117)))
 tile(img,tiles[-1],n%50,208,5)
 if n in frames:
  img.save(E/('frame%03d.png'%n),compress_level=2)
assert not p.stdout.read(1) and p.wait()==0
sheet.save(E/'sheet.jpg',quality=96)
for i,image in enumerate(tiles):image.save(E/f'step{i}.jpg',quality=92)
add('loss','continuity','Decoded versus lossless source mean absolute RGB byte error',0,6,mae)
add('delta','continuity','Decoded adjacent frame mean absolute RGB byte difference with zero at each shot start',0,8,diff)
add('black','characterConsistency','Share of all pixels darker than 8 on all three channels, guarding against the coat going black',0,.05,dark)
write(E/'measurements.json',dict(sha256=digest,channels=C))
write(E/'sources.json',dict(sha256=digest,hashes={str(path):sha(path) for path in ['hearth.py','scene.py','Hearthlight-A3.blend','driver.py','score.py','work/score.wav',*sorted(Path('work').glob('g????.png'))]}))

