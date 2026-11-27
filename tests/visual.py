from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, shutil, mimetypes
root=Path(__file__).resolve().parents[1]
report=[]; behavior=[]
widths=[(320,568),(360,640),(375,667),(390,844),(414,896),(568,320),(699,800),(700,800),(701,800),(768,1024),(899,800),(900,800),(901,800),(1024,768),(1280,720),(1440,900),(1920,1080)]
check='''()=>{const width=document.documentElement.clientWidth;const nodes=[...document.querySelectorAll('h1,h2,h3,p,a,button,span,strong,b,.course-mark.future')].filter(e=>e.getClientRects().length&&getComputedStyle(e).position!=='absolute'&&e.textContent.trim());const rects=nodes.flatMap(e=>{const r=document.createRange();r.selectNodeContents(e);return [...r.getClientRects()].filter(x=>x.width&&x.height).map(x=>({e,x:x.x,y:x.y,r:x.right,b:x.bottom}))});const overlaps=[];for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const a=rects[i],b=rects[j];if(a.e===b.e||a.e.contains(b.e)||b.e.contains(a.e))continue;if(Math.min(a.r,b.r)-Math.max(a.x,b.x)>2&&Math.min(a.b,b.b)-Math.max(a.y,b.y)>2)overlaps.push([a.e.textContent,b.e.textContent]);}const bounds=[];for(const sel of ['.hero-grid','.course-content','.course-mark','.about-grid','.mast','.install-panel','.hero-foot','.footer'])for(const e of document.querySelectorAll(sel)){const p=e.getBoundingClientRect();for(const r of rects.filter(r=>e.contains(r.e)))if(r.x<p.x-2||r.r>p.right+2||r.y<p.y-3||r.b>p.bottom+3)bounds.push([sel,r.e.textContent]);}const svg=[...document.querySelectorAll('.course-mark svg')].map(e=>{const b=e.getBBox(),v=e.viewBox.baseVal;return b.x>=v.x&&b.y>=v.y&&b.x+b.width<=v.x+v.width&&b.y+b.height<=v.y+v.height});return {overflow:document.documentElement.scrollWidth-width,outside:rects.filter(r=>r.x < -1||r.r>width+1).map(r=>r.e.textContent),overlaps,bounds,svg};}'''
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 ctx=b.new_context(); page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 config={'url':''}
 html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text()+'</style>').replace('<script src="config.js" defer></script><script src="app.js" defer></script><script src="pwa.js" defer></script>','')
 def load():
  page.set_content(html)
  page.evaluate('window.BAZA_CONFIG='+json.dumps({'russianUrl':config['url']}))
  page.add_script_tag(content=(root/'app.js').read_text());page.add_script_tag(content=(root/'pwa.js').read_text())
 load();assert page.locator('#course-open').is_hidden();assert page.locator('[data-select]').count()==0
 page.locator('#theme').click();assert page.locator('html').get_attribute('data-theme')=='dark';page.locator('#theme').click();behavior.append('theme toggles (storage persistence not tested)')
 assert page.locator('.hero .primary').get_attribute('href')=='#courses';behavior.append('catalog link points to existing section')
 for url,visible in [('https://example.com/course/',True),('javascript:alert(1)',False),('http://example.com/',False),('https://user:password@example.com/',False),('',False)]:
  config['url']=url;load();assert page.locator('#course-open').is_visible()==visible
  if visible:assert page.locator('#course-open').get_attribute('href')==url
  behavior.append('configured link: '+('accepted' if visible else 'rejected/empty')+' '+url)
 for configured in [False,True]:
  config['url']='https://example.com/course/' if configured else '';load();page.locator('#pwa-install').click();assert page.locator('#pwa-help').is_visible()
  for w,h in widths:
   page.set_viewport_size({'width':w,'height':h})
   for scale in [100,200]:
    page.evaluate('(n)=>document.documentElement.style.fontSize=n+"%"',scale)
    for theme in ['light','dark']:
     if page.locator('html').get_attribute('data-theme')!=theme:page.locator('#theme').click()
     result=page.evaluate(check)
     report.append({'width':w,'height':h,'text_scale':scale,'theme':theme,'configured':configured,**result,'errors':list(errors)})
     if not configured and scale==100 and w in (320,390,1440):page.screenshot(path=str(root/'docs'/f'{w}-{theme}.png'),full_page=True,animations='disabled')
 ctx.close();b.close()
failed=[r for r in report if r['overflow']>1 or r['outside'] or r['overlaps'] or r['bounds'] or not all(r['svg']) or r['errors']]
(root/'docs'/'visual-audit.json').write_text(json.dumps({'states':report,'behavior':behavior,'failures':len(failed)},ensure_ascii=False,indent=2))
print('states',len(report),'failures',len(failed));print(json.dumps(failed[:8],ensure_ascii=False)[:8000]);assert not failed
