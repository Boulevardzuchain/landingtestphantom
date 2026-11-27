from pathlib import Path
import re
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parents[1]
html=(p/'index.html').read_text()
html=re.sub(r'<script src="(?:docs|app|showcase)\.js" defer></script>','',html)
html=html.replace('<link rel="stylesheet" href="styles.css">','')
html=re.sub(r'<link (?:rel="preconnect"|href="https://fonts.googleapis.com/css2)[^>]*>','',html)
css=(p/'styles.css').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-gpu'])
    for width,height in [(320,720),(375,812),(390,844),(430,932),(768,1024),(1280,900)]:
        page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(html,wait_until='domcontentloaded')
        page.evaluate('''() => {const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}''')
        page.add_style_tag(content=css)
        for script in ('docs.js','app.js','showcase.js'):page.add_script_tag(content=(p/script).read_text())
        page.evaluate("go('create',false)")
        actual=page.evaluate('document.documentElement.scrollWidth'),page.evaluate('document.documentElement.clientWidth')
        print('size',width,height,'scroll/client',actual)
        assert actual[0]<=actual[1]+1, f'overflow {width}'
        if width in (320,390,768):page.screenshot(path=f'/tmp/phantomspace-v14-create-{width}.png',animations='disabled')
        # Simulated Phantom injected wallet connecting on user click (test only)
        page.evaluate('''() => {window.phantom={solana:{isPhantom:true,connect:async()=>({publicKey:{toString:()=>"11111111111111111111111111111111"}}),on:()=>{},disconnect:()=>{}}};window.fetch=async()=>({ok:true,json:async()=>({result:{value:3210000000}})})}''')
        page.evaluate('createStep=4;highestCreateStep=4;render("create")')
        page.locator('[data-action="wallet-connect"]').click()
        page.wait_for_function('walletState.address.length>0',timeout=5000)
        page.wait_for_function('walletState.devnetBalance!==null',timeout=5000)
        assert page.locator('.launch-wallet-connected').count()==1
        assert page.locator('#headerLiquidityCta').inner_text().strip().startswith('1111')
        page.locator('[data-action="wallet-disconnect"]').click()
        assert page.evaluate('walletState.address')==''
        # docs search
        page.evaluate("go('faq',false)")
        assert page.locator('#docs').get_attribute('class').find('hidden')<0
        page.locator('#docsSearch').fill('supply')
        assert page.locator('#docsNavigation').inner_text().strip()
        assert not errors,errors
        page.close()
    # save and restore draft separately
    page=browser.new_page()
    page.set_content(html)
    page.evaluate('''() => {const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}''')
    page.add_style_tag(content=css)
    for script in ('docs.js','app.js','showcase.js'):page.add_script_tag(content=(p/script).read_text())
    page.evaluate("go('create',false)")
    page.locator('#tokenName').fill('Saved Draft')
    page.locator('#tokenSymbol').fill('SDRF')
    assert 'Saved Draft' in page.evaluate("localStorage.getItem('phantomspace_unfinished_v14')")
    print('autosave verified')
    browser.close()
