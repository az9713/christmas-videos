"""Bundle the reviewed MP4 and four stills into one portable file."""
from pathlib import Path
from base64 import b64encode
from io import BytesIO
from PIL import Image
def data(raw):return b64encode(raw).decode("ascii")
def image(n):
 buf=BytesIO()
 im=Image.open(f"evidence/frame{n:03}.png")
 im.thumbnail((320,180));im.save(buf,"JPEG",quality=91)
 return "data:image/jpeg;base64,"+data(buf.getvalue())
buttons=[]
for n,label,frame in [(0,'The pause',67),(150,'Shelter',267),(330,'One toe',375),(384,'Together',409)]:
 sec=n/30
 buttons.append(f'<button data-start="{n}"><img src="{image(frame)}" alt=""><span><small>{sec:04.1f} s</small>{label}</span></button>')
doc="""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Hearthlight · Screening room</title>
<style>
*{box-sizing:border-box}body{color:#fff1dc;background:radial-gradient(ellipse at top left,#35201e,transparent 70%),#151213;font:15px/1.45 system-ui;margin:0;min-height:100vh}main{max-width:min(1060px,119vh);margin:auto;padding:14px 20px 28px}
header,section,nav{display:flex;align-items:center;justify-content:space-between;gap:10px}header{padding:4px 0 14px}
h1{font:normal clamp(27px,4vw,42px) Georgia;margin:0}small{font:600 11px/1.5 system-ui;color:#efba85;text-transform:uppercase;letter-spacing:.13em;display:block}
video{display:block;width:100%;aspect-ratio:16/9;border-radius:9px;background:black}section{padding:14px 0;flex-wrap:wrap}
button{border:1px solid #503d39;background:#2b2222;color:inherit;border-radius:7px;font:500 14px system-ui;cursor:pointer;padding:9px 12px}button:hover,button[aria-pressed=true]{color:#ffdcaa;background:#472c27;border-color:#efba85}button:focus-visible{outline:2px solid #a5ddda}
output{font:14px ui-monospace,monospace;color:#efc69e;min-width:100px}
nav button{border-radius:8px;flex:1;text-align:left;overflow:hidden;padding:0}img{display:block;width:100%}span{display:block;padding:7px 12px 10px;font:18px Georgia}span small{margin-bottom:3px}
footer{color:#cbb1a6;font-size:13px;margin-top:14px}#meters{font:12px/1.6 system-ui;text-align:right;color:#d6bda6}
@media(max-width:660px){main{padding:12px}nav{display:grid;grid-template-columns:1fr 1fr}output{width:100%}section button{padding:8px;font-size:13px}#meters{font-size:11px}small{font-size:10px}}
</style>
<main><header><div><small>Christmas Animation Creative Atlas &nbsp; / &nbsp; 05 A</small><h1>Hearthlight</h1></div><div id="meters">Pip &amp; Biscuit<br>15 s &nbsp; · &nbsp; 30 fps &nbsp; · &nbsp; A3</div></header>
<video id="screen" muted controls playsinline preload="auto" src="data:video/mp4;base64,MOVIE"></video>
<section><output id="time">001 / 450</output><div><button id="prev" aria-label="Previous frame">−1 frame</button> <button id="next" aria-label="Next frame">+1 frame</button></div>
<div><button id="slow" aria-pressed="false">Half speed</button> <button id="loop" aria-pressed="false">Loop last 4 s</button></div></section>
<nav aria-label="Play from a shot">THUMBS</nav>
<footer>Watch once on mute. Turn on sound in the player for the original score. Use the arrow keys to step through the poses.</footer></main>
<script>
const id=s=>document.getElementById(s),v=id('screen'),buttons=[...document.querySelectorAll('nav button')];
let looping=false;
function paint(t){
 const n=Math.min(449,Math.floor(t*30+0.0001))
 id('time').value=String(n+1).padStart(3,'0')+' / 450'
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',n>=+b.dataset.start && n<+(buttons[i+1]?.dataset.start||450)))
}
function tick(){paint(v.currentTime);requestAnimationFrame(tick)}tick()
function toggle(b,s){b.setAttribute('aria-pressed',s)}
function repeat(s){looping=s;toggle(id('loop'),s)}
function start(n){v.currentTime=n/30;v.play()}
id('loop').onclick=()=>{repeat(!looping);if(looping)start(330)}
v.onended=()=>{if(looping)start(330)}
id('slow').onclick=()=>{v.playbackRate=v.playbackRate===1?.5:1;toggle(id('slow'),v.playbackRate===.5)}
buttons.forEach(b=>b.onclick=()=>{repeat(false);start(+b.dataset.start)})
function step(d){
 v.pause();repeat(false);
 let n=Math.min(449,Math.floor(v.currentTime*30+.0001))
 v.currentTime=(Math.max(0,Math.min(449,n+d))+.25)/30
}
id('prev').onclick=()=>step(-1)
id('next').onclick=()=>step(1)
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}},true)
</script></html>"""
Path("Hearthlight-A3.html").write_text(doc.replace('THUMBS',''.join(buttons)).replace('MOVIE',data(Path('Story-902-A3.mp4').read_bytes())),encoding='utf-8')

