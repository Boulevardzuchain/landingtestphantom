"""Browser smoke tests for phantomspace v16. Offline; wallet/network interactions are not executed."""
from pathlib import Path
import re
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text()
html=re.sub(r'<script src="(?:docs|app|showcase|product)\.js" defer></script>','',html)
html=html.replace('<link rel="stylesheet" href="styles.css">','')
html=re.sub(r'<link (?:rel="preconnect"|href="https://fonts.googleapis.com/css2)[^>]*>','',html)
css=(ROOT/'styles.css').read_text()
store='''() => {const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}'''

def load(page):
    page.set_content(html,wait_until='domcontentloaded')
    page.evaluate(store)
    page.add_style_tag(content=css)
    for x in ('docs.js','app.js','showcase.js','product.js'):
        page.add_script_tag(content=(ROOT/x).read_text())

with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
    errors=[]
    page=browser.new_page(viewport={'width':1440,'height':1050},accept_downloads=True)
    page.on('pageerror',lambda e:errors.append('pageerror: '+str(e)))
    page.on('console',lambda m:errors.append('console: '+m.text) if m.type=='error' else None)
    load(page)
    assert page.locator('.v16-bento-card').count()==6
    assert page.locator('[data-journey]').count()==4
    page.locator('[data-journey="3"]').click()
    assert 'Plan liquidity' in page.locator('#journeyHeading').inner_text() or 'Plan liquidity' in page.locator('#journeyText').inner_text()
    page.screenshot(path='/mnt/data/phantomspace-v16-home-preview.png',animations='disabled')
    page.locator('#toolset').screenshot(path='/mnt/data/phantomspace-v16-bento-preview.png',animations='disabled')
    page.evaluate("go('overview',false)")
    assert page.locator('.v16-dashboard-hero').count()==1
    assert page.locator('.v16-onboarding').count()==1
    page.screenshot(path='/mnt/data/phantomspace-v16-dashboard-preview.png',animations='disabled')
    page.locator('[data-action="dismiss-onboarding"]').click()
    assert page.locator('.v16-onboarding').count()==0
    page.evaluate("go('create',false)")
    page.locator('#tokenName').fill('PrismLaunch')
    page.locator('#tokenSymbol').fill('PRISM')
    for i in range(5):
        page.locator('[data-action="wizard-next"]').click()
    assert 'Step 6 of 6' in page.locator('.launch-progress-head').inner_text()
    page.locator('[data-action="launch-token"]').click()
    assert not page.locator('#creationModal').evaluate('(el)=>el.classList.contains("hidden")')
    page.locator('#creationAction').click()
    assert page.locator('.token-tile').count()==1
    # import/export, pinning, sorting, list view
    assert page.locator('.v16-portfolio-summary').count()==1
    page.locator('[data-action="pin-token"]').first.click()
    assert page.locator('.v16-pin[aria-pressed="true"]').count()==1
    page.locator('[data-action="portfolio-filter"][data-filter="pinned"]').click()
    assert page.locator('.token-tile').count()==1
    page.locator('[data-action="portfolio-layout"][data-layout="list"]').click()
    assert page.locator('.v16-list-row').count()==1
    page.locator('[data-action="portfolio-layout"][data-layout="cards"]').click()
    page.locator('[data-action="portfolio-filter"][data-filter="all"]').click()
    with page.expect_download() as download_info:
        page.locator('[data-action="export-all-projects"]').click()
    assert download_info.value.suggested_filename.endswith('.json')
    page.screenshot(path='/mnt/data/phantomspace-v16-portfolio-preview.png',animations='disabled')
    page.locator('[data-action="token-details"]').click()
    assert 'Not minted' in page.locator('#modalContent').inner_text()
    page.locator('#modalContent [data-action="close-modal"]').click()
    # liquidity modal -> planner -> calculate -> persist
    page.locator('.token-tile [data-action="pool-for-token"]').click()
    assert not page.locator('#creationModal').evaluate('(el)=>el.classList.contains("hidden")')
    page.locator('#creationAction').click()
    assert page.locator('#poolPlannerForm').count()==1
    page.locator('#poolTokens').fill('100000000')
    page.locator('#poolAsset').fill('10')
    assert '0.0000001' in page.locator('#poolEstimate').inner_text()
    page.screenshot(path='/mnt/data/phantomspace-v16-liquidity-preview.png',animations='disabled')
    page.locator('#poolPlannerForm button[type="submit"]').click()
    assert page.evaluate('saved.liquidity.length')==1
    assert page.locator('.token-tile').count()==1
    # modal deletion: both options, no duplicate default Got it
    page.locator('[data-action="delete-token"]').click()
    assert page.locator('#modalContent [data-action="confirm-delete"]').count()==1
    assert page.locator('#modalContent [data-action="close-modal"]').count()==1
    assert 'hidden' in page.locator('#modalOverlay .modal-actions').get_attribute('class')
    page.screenshot(path='/mnt/data/phantomspace-v16-delete-preview.png',animations='disabled')
    page.locator('#modalContent [data-action="close-modal"]').click()
    assert page.evaluate('saved.tokens.length')==1
    # Import JSON as a second project
    project={'schema':'phantomspace-project-v1','project':{'name':'Test Orbit','symbol':'ORBIT','supply':'1000000000','decimals':'9','authorities':{'freeze':True,'mint':True,'update':False}}}
    page.locator('#portfolioImportFile').set_input_files({'name':'orbit.json','mimeType':'application/json','buffer':json.dumps(project).encode()})
    page.wait_for_function('saved.tokens.length===2',timeout=3000)
    assert page.locator('.token-tile').count()==2
    page.locator('[data-action="delete-token"]').first.click()
    page.locator('#modalContent [data-action="confirm-delete"]').click()
    assert page.evaluate('saved.tokens.length')==1
    page.locator('[data-action="delete-token"]').first.click()
    page.locator('#modalContent [data-action="confirm-delete"]').click()
    assert page.evaluate('saved.tokens.length')==0
    assert page.evaluate('saved.liquidity.length')==0
    page.evaluate("go('faq',false)")
    assert page.locator('#docsNavigation .docs-nav-link').count()>=20
    page.locator('#docsSearch').fill('wallet')
    assert page.locator('.docs-nav-link').count()>0
    assert not errors,errors
    print('workflow tests passed; JS errors:',errors)
    page.close()
    for width,height in [(320,720),(375,812),(390,844),(430,932),(768,1024),(1280,900)]:
        m=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1,is_mobile=width<=430,has_touch=width<=430)
        m.on('pageerror',lambda e:errors.append('mobile '+str(e)))
        load(m)
        for view in ('home','overview','create','portfolio','faq'):
            m.evaluate('(view)=>go(view,false)',view)
            if view=='home' and width==390:
                m.screenshot(path='/mnt/data/phantomspace-v16-mobile-home.png',animations='disabled')
            if view=='create' and width==390:
                m.screenshot(path='/mnt/data/phantomspace-v16-mobile-studio.png',animations='disabled')
            scroll=m.evaluate('document.documentElement.scrollWidth')
            client=m.evaluate('document.documentElement.clientWidth')
            assert scroll<=client+1,(width,view,scroll,client)
        m.close()
        print('responsive',width,'passed')
    assert not errors,errors
    browser.close()
    print('v16 QA complete')
