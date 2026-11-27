from pathlib import Path
import re
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parents[1]
html=(P/'index.html').read_text()
html=re.sub(r'<script src="(?:docs|app|showcase|product)\.js" defer></script>','',html)
html=html.replace('<link rel="stylesheet" href="styles.css">','')
html=re.sub(r'<link (?:rel="preconnect"|href="https://fonts.googleapis.com/css2)[^>]*>','',html)
css=(P/'styles.css').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 for width,height in [(390,844),(320,700),(1440,900)]:
  pg=b.new_page(viewport={'width':width,'height':height})
  pg.set_content(html)
  pg.evaluate('''() => {const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}''')
  pg.add_style_tag(content=css)
  for x in ('docs.js','app.js','showcase.js','product.js'):pg.add_script_tag(content=(P/x).read_text())
  pg.evaluate('''() => {saved.tokens.push({id:'demo-123',name:'Nebula Token',symbol:'NEBULA',supply:'1000000000',decimals:'9',icon:'',authorities:{freeze:true,mint:true,update:false},createdAt:new Date().toISOString()});save();go('portfolio',false)}''')
  pg.locator('.token-tile [data-action="pool-for-token"]').click()
  pg.locator('#creationAction').click()
  assert pg.locator('#poolPlannerForm').count()==1
  box=pg.locator('#modalOverlay .modal-box').bounding_box()
  assert box['x']>=-1 and box['x']+box['width']<=width+1,('modal overflow',width,box)
  assert box['y']>=-1 and box['y']+box['height']<=height+1,('modal height overflow',width,box)
  if width==390:pg.screenshot(path='/mnt/data/phantomspace-v16-mobile-liquidity.png',animations='disabled')
  pg.locator('#poolPlannerForm [data-action="close-modal"]').click()
  pg.locator('.token-tile [data-action="delete-token"]').click()
  box=pg.locator('#modalOverlay .modal-box').bounding_box()
  assert box['x']>=-1 and box['x']+box['width']<=width+1
  if width==390:pg.screenshot(path='/mnt/data/phantomspace-v16-mobile-delete.png',animations='disabled')
  print('modal bounds pass',width)
  if width==1440:
   pg.locator('#modalContent [data-action="close-modal"]').click()
   pg.evaluate("go('home',false)")
   pg.screenshot(path='/mnt/data/phantomspace-v16-top-hero.png',animations='disabled')
   pg.locator('#toolset').screenshot(path='/mnt/data/phantomspace-v16-bento-preview.png',animations='disabled')
  pg.close()
 b.close()
