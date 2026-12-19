import bpy as b,sys,time
s=b.context.scene
pr=b.context.preferences.addons['cycles'].preferences
pr.compute_device_type='OPTIX';pr.refresh_devices()
for d in pr.devices:
 d.use=d.type=='OPTIX'
 print(d.type,d.name,d.use,flush=True)
s.cycles.device='GPU';s.render.use_persistent_data=False
print(s.cycles.samples,s.cycles.denoiser,s.render.resolution_x,flush=True)
arg=sys.argv[sys.argv.index('--')+1:]
for n in sorted(range(int(arg[0]),int(arg[1])+1),key=lambda n:n!=375):
 s.frame_set(n)
 s.render.filepath='//work/'+arg[2]+f'{n:04d}.png'
 t=time.time()
 b.ops.render.render(write_still=True)
 print(n,time.time()-t,flush=True)


