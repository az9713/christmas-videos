"""Check the standalone page from disk in Chrome with networking disabled."""
from pathlib import Path
import json,hashlib
from playwright.sync_api import sync_playwright
page=Path('Hearthlight-A3.html').resolve()
with sync_playwright() as s:
 b=s.chromium.launch(channel='chrome',headless=True)
 ctx=b.new_context(offline=True,viewport={'width':1366,'height':980})
 p=ctx.new_page()
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.goto(page.as_uri())
 p.wait_for_function("screenReady=>document.querySelector('video').readyState>=2")
 js=lambda exp:p.evaluate("()=>{const v=document.querySelector('video');return "+exp+"}")
 assert js('v.duration===15 && v.muted && v.videoWidth===1280')
 assert js('[...document.images].every(e=>e.naturalWidth>0) && document.images.length===4')
 p.wait_for_function('()=>document.getElementsByTagName("video")[0].readyState===4')
 p.wait_for_timeout(1250)
 p.screenshot(path='evidence/player.jpg')
 p.click('button[data-start="330"]')
 p.wait_for_function("()=>document.querySelector('video').currentTime>11.15")
 p.click('#slow')
 assert js("v.playbackRate===.5")
 p.click('#prev')
 p.wait_for_function("()=>!document.querySelector('video').seeking")
 t=js('v.currentTime')
 p.click('#next')
 p.wait_for_function("()=>!document.querySelector('video').seeking")
 assert abs(js('v.currentTime')-t-1/30)<.001
 p.click('#slow');p.click('#loop')
 p.wait_for_function("()=>document.querySelector('video').currentTime>14.8")
 p.wait_for_function("()=>document.querySelector('video').currentTime<12")
 assert js("v.currentTime>=11 && !v.paused")
 p.click('button[data-start="150"]')
 assert js("v.currentTime>=5 && v.currentTime<6")
 p.set_viewport_size({'width':390,'height':750})
 assert js('document.body.scrollWidth<=390')
 assert not errors,errors
 b.close()
 report=dict(sha256=hashlib.sha256(page.read_bytes()).hexdigest(),offline=True,size=[1280,720],duration=15,mobileWidth=390,tests=['embedded video','four shots','half speed','single frames','ending loop','chapter seek','mobile overflow'])
 print(report)
 Path('evidence/player.json').write_text(json.dumps(report,indent=2))



