"""Run two full Chrome passes and capture playhead and frame callback logs."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,hashlib
movie=Path('Story-902-A3.mp4')
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
doc=Path('work/screen.html')
doc.write_text('<body style="margin:0;background:black"><video playsinline preload="auto" src="../'+movie.name+'" style="width:100%"></video>')
log=dict(sha256=hashlib.sha256(movie.read_bytes()).hexdigest(),passes=[])
with sync_playwright() as s:
 b=s.chromium.launch(channel='chrome',headless=True,args=['--autoplay-policy=no-user-gesture-required'])
 log['version']=b.version
 page=b.new_page(viewport={'width':1280,'height':720})
 page.goto(f'http://127.0.0.1:{server.server_port}/work/screen.html')
 for mute in [True,False]:
  result=page.evaluate("""async muted=>{
  const v=document.querySelector('video')
  v.muted=muted; v.currentTime=0; v.volume=1
  let cues=[],t0=performance.now(),probe;
  if(!muted){
    const ctx=new AudioContext(),source=ctx.createMediaElementSource(v),an=ctx.createAnalyser();
    source.connect(an);an.connect(ctx.destination);await ctx.resume()
    const a=new Float32Array(an.fftSize)
    probe=()=>{an.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))}
  }
  let before=v.getVideoPlaybackQuality(),ticks=0
  const done=new Promise((resolve,reject)=>{
   v.onended=resolve;v.onerror=()=>reject(v.error.message);
   setTimeout(()=>reject('Playback timeout'),25000)
  })
  function frame(ts,md){
   if(!v.ended){cues.push([md.mediaTime,md.presentedFrames,probe?probe():0]);ticks=v.requestVideoFrameCallback(frame)}
  }
  ticks=v.requestVideoFrameCallback(frame)
  await v.play();await done;v.cancelVideoFrameCallback(ticks)
  const q=v.getVideoPlaybackQuality()
  return {muted:v.muted,elapsed:(performance.now()-t0)/1000,ended:v.ended,time:v.currentTime,size:[v.videoWidth,v.videoHeight],
          dropped:q.droppedVideoFrames-before.droppedVideoFrames,presented:q.totalVideoFrames-before.totalVideoFrames,
          callbacks:cues,audioPeak:Math.max(...cues.map(c=>c[2]))}
 }""",mute)
  log['passes'].append(result)
  print({k:v for k,v in result.items() if k!='callbacks'},flush=True)
  Path('evidence/playback.json').write_text(json.dumps(log,indent=1))
  assert result['ended'] and result['time']==15 and (mute or result['audioPeak']>0)
  page.screenshot(path='evidence/end'+str(int(mute))+'.png')
 b.close()
server.shutdown()
Path('evidence/playback.json').write_text(json.dumps(log,indent=1))
