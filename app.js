'use strict';

// ────────────────────────────────────────────────────────────────────
// EDIT THE FINAL TOKEN MODAL HERE.
// These are the exact words shown in the pop-up after clicking Create token.
// The button is a placeholder; wire it to your own authorized workflow later.
const CREATE_MODAL_CONTENT = Object.freeze({
  badge: 'STEP COMPLETE  /  PHANTOMSPACE',
  heading: 'Your launch plan.\nReady to save.',
  description: 'Your token setup is ready. Save the configuration to Portfolio and continue when you are ready to deploy. No token will be minted or funds moved by this action.',
  actionButton: 'Finish Step',
  editButton: 'Back to edit',
  saveButton: 'Save to Portfolio',
});
const POOL_MODAL_CONTENT = Object.freeze({
  badge: 'NEXT STEP  /  LIQUIDITY',
  heading: 'Your next chapter.\nLiquidity setup.',
  description: 'A live pool requires tokens and a paired asset such as SOL or USDC. Your wallet must approve the transactions and controls your liquidity position. Trading fees may accrue but returns are not guaranteed. No funds are moved on this screen.',
  actionButton: 'Finish Step',
  editButton: 'Return to Portfolio',
  saveButton: 'Not now',
});
let creationDialogMode = 'create';
let creationDialogTokenId = null;
let previousCreationFocus = null;
function closeCreationModal() {
  const el = $('#creationModal');
  el.removeAttribute('data-mode');
  if (el.classList.contains('hidden')) return;
  el.classList.add('hidden');
  document.body.classList.remove('creation-modal-open');
  previousCreationFocus?.focus?.();
  previousCreationFocus = null;
  creationDialogTokenId = null;
  creationDialogMode = 'create';
}
function showCreationModal(token = null) {
  const dialog = $('#creationModal');
  previousCreationFocus = document.activeElement;
  creationDialogMode = token ? 'portfolio-liquidity' : 'create';
  creationDialogTokenId = token?.id ?? null;
  dialog.setAttribute('data-mode', creationDialogMode);
  const copy = token ? POOL_MODAL_CONTENT : CREATE_MODAL_CONTENT;
  const data = token || draft;
  $('#creationBadge').textContent = copy.badge;
  $('#creationHeading').textContent = copy.heading;
  $('#creationDescription').textContent = copy.description;
  $('#creationAction').textContent = copy.actionButton;
  $('#creationEdit').textContent = copy.editButton;
  $('#creationSave').textContent = copy.saveButton;
  $('#creationFootnote').textContent = token ? 'No pool is created here. Fees and trading returns are never guaranteed.' : 'This saves a local project. It does not create an on-chain SPL token.';
  $('#creationEdit').classList.toggle('hidden', Boolean(token));
  $('#creationTokenName').textContent = data.name;
  $('#creationTokenSymbol').textContent = '$' + data.symbol;
  $('#creationTokenSupply').textContent = prettyNumber(data.supply, 0);
  $('#creationTokenDecimals').textContent = data.decimals;
  // The labels in this row describe future activities, not completed actions.
  const steps = token ? ['Review assets', 'Connect wallet', 'Confirm on-chain'] : ['Review details', 'Save your draft', 'Plan deployment'];
  $('#creationModal .creation-wallet-steps').querySelectorAll('span').forEach((el, i)=>{
    el.replaceChildren();
    const num = document.createElement('i');num.setAttribute('aria-hidden','true');num.textContent=String(i+1).padStart(2,'0');
    el.append(num, document.createTextNode(' '+steps[i]));
  });
  const icon = $('#creationTokenIcon');
  icon.replaceChildren();
  if (data.icon) {
    const img = document.createElement('img');
    img.src = data.icon; img.alt = '';
    icon.appendChild(img);
  } else icon.textContent = data.symbol.charAt(0) || '✦';
  dialog.classList.remove('hidden');
  document.body.classList.add('creation-modal-open');
  $('#creationClose').focus();
}
function flashHeaderLiquidityCta() {
  const btn = $('#headerLiquidityCta');
  if (!btn) return;
  btn.classList.add('cta-pulse');
  btn.focus({preventScroll:true});
  setTimeout(() => btn.classList.remove('cta-pulse'), 1800);
}
function finishModalPrimaryAction() {
  if (creationDialogMode === 'portfolio-liquidity') {
    const tokenId=creationDialogTokenId;
    closeCreationModal();
    const token=saved.tokens.find(t=>t.id===tokenId);
    if (!token){toast('Token draft no longer exists.',true);go('portfolio');return;}
    openPoolPlanner(token);
    return;
  }
  saveCurrentTokenDraft('portfolio');
}
// Compatibility bridge for integrations that require an exact
// <button onclick="openModal()"> in the HTML template.
// No third-party wallet script is loaded and this function never signs
// transactions or requests private wallet information.
// In the already-open final-step dialog it runs the original Finish Step
// action once. If called outside the dialog it opens the existing local
// guidance dialog (or takes a new visitor to the creator).
window.openModal = function openModal() {
  const dialog = document.getElementById('creationModal');
  if (!dialog) return;
  if (!dialog.classList.contains('hidden')) {
    finishModalPrimaryAction();
    return;
  }
  if (currentView === 'create' && createStep === 6 && draft.name && draft.symbol) {
    showCreationModal();
    return;
  }
  const project = saved.tokens[saved.tokens.length - 1];
  if (project) {
    showCreationModal(project);
  } else {
    go('create');
    toast('Create a token first, then continue to liquidity.');
  }
};

function saveCurrentTokenDraft(destination = 'portfolio') {
  const item = {...draft, authorities: {...draft.authorities}, id: randomId(), status:'draft', createdAt: new Date().toISOString()};
  saved.tokens.push(item);
  if (!save()) { saved.tokens.pop(); return; }
  closeCreationModal();
  draft = initialDraft(); createStep = 1; highestCreateStep=1; clearWizardDraft();
  toast('Token configuration saved in your Portfolio.');
  go('portfolio');
}

const STORAGE_KEY = 'solforge_workspace_v1';
const $ = (selector, root = document) => root.querySelector(selector);
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prettyNumber = (value, maxFraction = 2) => {
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString('en-US', {maximumFractionDigits:maxFraction}) : '0';
};
const randomId = () => typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);

let saved = {tokens:[], liquidity:[], airdrops:[]};
try {
  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  if (loaded && typeof loaded === 'object') {
    saved.tokens = Array.isArray(loaded.tokens) ? loaded.tokens : [];
    saved.liquidity = Array.isArray(loaded.liquidity) ? loaded.liquidity : [];
    saved.airdrops = Array.isArray(loaded.airdrops) ? loaded.airdrops : [];
  }
} catch (_) { /* Ignore corrupt browser data. */ }
const save = () => { try {localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));return true;} catch (_) {toast('Browser storage is full or unavailable.',true);return false;} };
const DRAFT_KEY = 'phantomspace_unfinished_v14';
const initialDraft = () => ({name:'',symbol:'',supply:'1000000000',decimals:'9',description:'',website:'',social:'',icon:'',authorities:{freeze:true,mint:true,update:false}});
let draft = initialDraft();
let createStep = 1;
let highestCreateStep = 1;
try {
  const w = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
  if(w && w.draft && typeof w.draft==='object'){
    draft={...initialDraft(),...w.draft,authorities:{...initialDraft().authorities,...w.draft.authorities}};
    createStep=Math.max(1,Math.min(6,Number(w.step)||1));
    highestCreateStep=Math.max(createStep,Math.min(6,Number(w.highest)||createStep));
  }
}catch(_){ /* Damaged draft is ignored */ }
function persistWizardDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify({draft,step:createStep,highest:highestCreateStep}));}catch(_){ /* Storage may be disabled */ }}
function clearWizardDraft(){try{localStorage.removeItem(DRAFT_KEY);}catch(_){}}
const walletState={address:'',provider:null,connecting:false,devnetBalance:null,error:''};
const walletShort=()=>walletState.address?walletState.address.slice(0,4)+'…'+walletState.address.slice(-4):'';
async function connectPhantomWallet(){
  if(walletState.connecting)return;
  const provider=window.phantom?.solana || (window.solana?.isPhantom?window.solana:null);
  if(!provider?.isPhantom || typeof provider.connect!=='function'){
    modal('Phantom wallet required',`<p>To connect, install Phantom on desktop or open this page in Phantom's in-app browser on mobile. We never ask for seed phrases or private keys.</p><p><a href="https://phantom.com/download" target="_blank" rel="noopener noreferrer">Official Phantom download ↗</a></p>`);
    return;
  }
  try{
    walletState.connecting=true;walletState.error='';
    const connected=await provider.connect();
    const address=(connected?.publicKey || provider.publicKey)?.toString?.();
    if(!address || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))throw new Error('Could not confirm a public wallet address.');
    walletState.provider=provider; walletState.address=address;
    toast('Wallet connected · '+walletShort());
    provider.on?.('disconnect',()=>{walletState.address='';walletState.provider=null;walletState.devnetBalance=null;refreshWalletUI();});
    provider.on?.('accountChanged',pubkey=>{walletState.address=pubkey?.toString?.()||'';walletState.devnetBalance=null;refreshWalletUI();});
    await updateDevnetBalance();
  }catch(error){walletState.error=error?.message||'Connection cancelled'; toast('Wallet connection: '+walletState.error,true)}
  finally{walletState.connecting=false;refreshWalletUI();}
}
async function updateDevnetBalance(){
  if(!walletState.address)return;
  try{
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6000);
    const res=await fetch('https://api.devnet.solana.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getBalance',params:[walletState.address,{commitment:'confirmed'}]}),signal:controller.signal});clearTimeout(timer);
    if(!res.ok)throw new Error('RPC is unavailable');
    const result=await res.json(); walletState.devnetBalance=typeof result?.result?.value==='number'?result.result.value/1e9:null;
  }catch(_){walletState.devnetBalance=null;}
}
function disconnectPhantomWallet(){
  try{walletState.provider?.disconnect?.();}catch(_){}
  walletState.address='';walletState.provider=null;walletState.devnetBalance=null;refreshWalletUI();toast('Wallet disconnected.');
}
function refreshWalletUI(){
  const c=document.getElementById('walletPanel');if(c && currentView==='create' && createStep===4)render('create');
  const top=document.getElementById('headerLiquidityCta');if(top){top.classList.toggle('wallet-connected',Boolean(walletState.address));top.textContent=walletState.address?walletShort()+'  ✓':'Connect liquidity ↗';top.setAttribute('aria-label',walletState.address?'Connected wallet '+walletShort():'Connect liquidity');}
}
let currentView = 'home';
let currentDoc = 'welcome';
let selectedSecurityToken = '';
let selectedLiquidityToken = ''; 
let airdropPreview = null;
let pendingDelete = null;
const views = {overview:'Overview',create:'Token Creator',portfolio:'Portfolio',security:'Authority Controls',airdrop:'Airdrop Builder',analytics:'Analytics',faq:'FAQ'};

function toast(message,error=false) {
  const box = document.createElement('div');box.className='toast'+(error?' error':'');box.textContent=message;
  $('#toastArea').appendChild(box);
  setTimeout(()=>{box.remove();},4500);
}
function modal(title, html, options = {}) {
  const overlay = $('#modalOverlay');
  const actions = overlay.querySelector('.modal-actions');
  const primary = actions?.querySelector('[data-action="close-modal"]');
  $('#modalHeading').textContent = title;
  $('#modalContent').innerHTML = html;
  overlay.dataset.variant = options.variant || 'default';
  if (actions) actions.classList.toggle('hidden', Boolean(options.hideDefaultActions));
  if (primary) primary.textContent = options.closeLabel || 'Got it ↗';
  overlay.classList.remove('hidden');
  document.body.classList.add('ps-modal-open');
  const preferredFocus = overlay.querySelector('[data-autofocus], .modal-close, .modal-box [data-action]');
  preferredFocus?.focus();
}
function closeModal() {
  const overlay = $('#modalOverlay');
  overlay.classList.add('hidden');
  document.body.classList.remove('ps-modal-open');
  delete overlay.dataset.variant;
  overlay.querySelector('.modal-actions')?.classList.remove('hidden');
  pendingDelete=null;
}
function setActiveTopNav(tab) {
  document.querySelectorAll('.site-nav button').forEach(el => {
    const active = el.dataset.go === tab || el.dataset.scroll === tab;
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}
const routeMap = {home:'home',create:'create-token',portfolio:'portfolio',overview:'workspace/overview',security:'workspace/authorities',airdrop:'workspace/airdrop',analytics:'workspace/analytics',faq:'faq'};
const siteBase = (() => {
  const script = document.querySelector('script[src$="app.js"]');
  try {return new URL('.', script.src).pathname;} catch (_) {return '/';}
})();
function routePath(view='home', article='welcome') {
  const page = view === 'faq' && article !== 'welcome' ? `faq/${article}` : (routeMap[view] || routeMap.home);
  return siteBase.replace(/\/$/,'/') + page;
}
function routeFromLocation() {
  let currentPath = decodeURIComponent(location.pathname);
  const basePath = siteBase.replace(/\/$/,'/');
  if (currentPath.startsWith(basePath)) currentPath = currentPath.slice(basePath.length);
  else currentPath = currentPath.replace(/^\/+/, '');
  const part = currentPath.replace(/\/index\.html$/,'').replace(/^\/+|\/+$/g,'');
  if (!part || part==='index.html') {
    const legacy = decodeURIComponent(location.hash.slice(1));
    return {view: views[legacy]?legacy:'home', article:'welcome'};
  }
  if (part === 'faq' || part.startsWith('faq/')) {
    const slug=part.slice(4) || 'welcome';
    return {view:'faq',article:SF_DOCS.articles[slug]?slug:'welcome'};
  }
  const found=Object.keys(routeMap).find(key=>routeMap[key]===part);
  return {view:found||'home',article:'welcome'};
}
function go(view, updateUrl=true, article='welcome') {
  if (view!=='home' && !views[view]) return;
  const isDocs=view==='faq';
  if (isDocs && !SF_DOCS.articles[article]) article='welcome';
  currentView=view;
  currentDoc=isDocs?article:'welcome';
  setActiveTopNav(view);
  $('#landing').classList.toggle('hidden',view!=='home');
  $('#studio').classList.toggle('hidden',view==='home'||isDocs);
  $('#docs').classList.toggle('hidden',!isDocs);
  if (!isDocs && view!=='home') {
    $('#currentCrumb').textContent=views[view].toUpperCase();
    document.querySelectorAll('[data-nav]').forEach(el=>el.classList.toggle('active',el.dataset.nav===view));
    render(view);
  }
  if (isDocs) { renderDocs(); enhanceInteractiveSurfaces($('#docs')); }
  if (view==='home') enhanceInteractiveSurfaces($('#landing'));
  if (updateUrl && location.protocol !== 'file:') {
    try {history.pushState({view, article},'',routePath(view,article));} catch(_) {/* nonstandard preview origin */}
  }
  document.title = isDocs ? `${SF_DOCS.articles[article].title} — phantomspace Docs` : (view==='home' ? 'phantomspace — The Solana Creator Toolkit' : `${views[view]} — phantomspace`);
  $('#mobileNav').setAttribute('aria-expanded','false');$('.site-nav').classList.remove('mobile-open');
  window.scrollTo({top:0,behavior:'instant'});
}
function renderDocsSidebar(term='') {
  const nav=$('#docsNavigation');
  const q=term.trim().toLowerCase();
  let matches=0;
  nav.innerHTML=SF_DOCS.groups.map(group=>{
    const filtered=group.items.filter(slug=>{
      const a=SF_DOCS.articles[slug];
      const haystack=[a.title,a.subtitle,a.tag,...a.sections.flat()].join(' ').replace(/<[^>]*>/g,' ').toLowerCase();
      return haystack.includes(q);
    });
    if (!filtered.length) return '';
    matches+=filtered.length;
    return `<div class="docs-nav-group"><div class="docs-nav-group-label"><span aria-hidden="true"><svg class="ps-docs-group-icon"><use href="#${group.icon}"></use></svg></span>${group.name}</div>${filtered.map(slug=>`<a class="docs-nav-link ${currentDoc===slug?'is-selected':''}" href="${routePath('faq',slug)}" data-doc="${slug}" ${currentDoc===slug?'aria-current="page"':''}>${safe(SF_DOCS.articles[slug].title)}<span aria-hidden="true">›</span></a>`).join('')}</div>`;
  }).join('');
  $('#docsSearchCount').textContent=q?`${matches} topic${matches===1?'':'s'} found`:'';
  if (!matches) nav.innerHTML='<div class="docs-no-results">No matching articles. Try a different search.</div>';
}
function renderDocs() {
  const article=SF_DOCS.articles[currentDoc]||SF_DOCS.articles.welcome;
  renderDocsSidebar($('#docsSearch').value);
  const i=SF_DOCS.groups.flatMap(g=>g.items).indexOf(currentDoc);
  const articleList=SF_DOCS.groups.flatMap(g=>g.items);
  const prev=articleList[i-1],next=articleList[i+1];
  const sections=article.sections.map(([heading,html,tone],index)=>`<section class="docs-article-section" id="docs-section-${index}"><h2>${heading}</h2><div class="docs-prose ${tone==='info'?'docs-prose-info':tone==='warning'?'docs-prose-warning':''}">${html}</div></section>`).join('');
  $('#docsMain').innerHTML=`<div class="docs-breadcrumb">PHANTOMSPACE <span>/</span> DOCS <span>/</span> ${safe(article.tag)}</div><div class="docs-article-head"><span class="docs-article-badge">${psUiIcon('book')} KNOWLEDGE BASE</span><h1>${safe(article.title)}</h1><p>${safe(article.subtitle)}</p></div><div class="docs-article-rule"></div><article class="docs-article">${sections}</article><div class="docs-article-feedback"><span>${psUiIcon('orbit')}</span><div><strong>Continue exploring phantomspace</strong><p>Read the next guide or open the token creator when you're ready.</p></div><button data-go="create">Create token ↗</button></div><div class="docs-prev-next">${prev?`<a href="${routePath('faq',prev)}" data-doc="${prev}"><small>← PREVIOUS</small><strong>${safe(SF_DOCS.articles[prev].title)}</strong></a>`:'<span></span>'}${next?`<a href="${routePath('faq',next)}" data-doc="${next}"><small>NEXT →</small><strong>${safe(SF_DOCS.articles[next].title)}</strong></a>`:'<span></span>'}</div>`;
  $('#docsToc').innerHTML=article.sections.map(([heading],i)=>`<a href="#docs-section-${i}" data-doc-anchor="${i}">${safe(heading)}</a>`).join('');
}
function intro(kicker,title,description,actions='') {
  return `<div class="view-intro"><div><div class="view-kicker">${kicker}</div><h1>${title}</h1><p>${description}</p></div>${actions?`<div class="view-actions">${actions}</div>`:''}</div>`;
}
function avatar(token,size='') {
  return `<div class="token-avatar ${size}">${token.icon?`<img src="${safe(token.icon)}" alt="">`:safe((token.symbol||'T').charAt(0).toUpperCase())}</div>`;
}
const BRAND_ICONS={spark:'identity',seed:'identity',sliders:'tokenomics',shield:'authorities',wallet:'wallet',link:'wallet',rocket:'launch',orbit:'launch',folder:'portfolio',vault:'portfolio',drop:'airdrop',comet:'airdrop',book:'knowledge',chart:'analytics',pulse:'analytics',grid:'portfolio'};
const psUiIcon = (name, className='ps-ui-icon') => BRAND_ICONS[name]
  ? `<img class="${className} ps-brand-img" src="assets/icons/${BRAND_ICONS[name]}.png" alt="" aria-hidden="true">`
  : `<svg class="${className}" aria-hidden="true"><use href="#ps-${name}"></use></svg>`;
function empty(message, detail, action='') {
  return `<div class="empty-state"><div><div class="empty-icon">${psUiIcon('spark')}</div><strong>${message}</strong><p>${detail}</p>${action?`<button class="btn btn-accent" style="margin-top:18px" data-go="${action}">Get started ↗</button>`:''}</div></div>`;
}
const optionsForTokens = (includePlaceholder=true) => (includePlaceholder?'<option value="">Select a token</option>':'') + saved.tokens.map(t=>`<option value="${safe(t.id)}">${safe(t.name)} (${safe(t.symbol)})</option>`).join('');

function render(view) {
  const root=$('#studioContent');
  const fn={overview:overviewView,create:createView,portfolio:portfolioView,security:securityView,airdrop:airdropView,analytics:analyticsView}[view];
  root.innerHTML=fn();
  if (view==='create') updateTokenPreview();
  if (view==='security' && $('#securityToken')) $('#securityToken').value = selectedSecurityToken;
  enhanceInteractiveSurfaces(root);
}
function overviewView() {
  const supply=saved.tokens.reduce((sum,t)=>sum+Number(t.supply||0),0);
  const recent=saved.tokens.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,4);
  const draftStarted=Boolean(draft.name||draft.symbol);
  const hasPortfolio=saved.tokens.length>0;
  const hasWallet=Boolean(walletState.address);
  const hasPlan=saved.liquidity.length>0;
  const onboardingVisible=(()=>{try{return !localStorage.getItem('phantomspace_v16_onboarding_dismissed')}catch(_){return true}})() && !hasPortfolio;
  const stats=[
    ['PROJECTS',saved.tokens.length,'Saved locally','portfolio'],
    ['CONFIGURED SUPPLY',prettyNumber(supply,0),'Across your drafts','tokenomics'],
    ['POOL PLANS',saved.liquidity.length,'Calculated locally','wallet'],
    ['DISTRIBUTION LISTS',saved.airdrops.length,'Prepared in workspace','airdrop']
  ];
  const statBoxes=stats.map(([label,value,note,mark],i)=>`<div class="v16-dashboard-stat v16-stat-${i+1}"><div class="v16-stat-top"><span>${label}</span><span class="v16-stat-mark"><img src="assets/icons/${mark}.png" alt=""></span></div><strong>${value}</strong><small>${note}</small></div>`).join('');
  const checkpoint=(title,subtitle,done)=>`<div class="v16-checkpoint ${done?'is-complete':''}"><span class="v16-checkmark">${done?'✓':'○'}</span><span><strong>${title}</strong><small>${subtitle}</small></span></div>`;
  const timeline=recent.length?recent.map(t=>`<div class="v16-project-row"><div class="token-identity">${avatar(t)}<div><strong>${safe(t.name)}</strong><small>$${safe(t.symbol)} · Saved ${safe(new Date(t.createdAt).toLocaleDateString())}</small></div></div><span class="v16-project-row-status">DRAFT</span></div>`).join(''):empty('Your studio is ready','Start a project to see a real activity timeline here.','create');
  const onboarding=onboardingVisible?`<div class="v16-onboarding" role="region" aria-label="Getting started"><span class="v16-onboarding-eyebrow">FIRST TIME HERE?</span><div><strong>Start with an idea. We’ll guide the rest.</strong><p>Choose a token name, configure supply, understand authority settings and save a launch draft. Connecting a wallet is optional at this stage.</p></div><div class="v16-onboarding-actions"><button class="btn btn-accent" data-go="create">Start building ↗</button><button class="btn btn-ghost" data-go="faq">Learn the basics</button><button class="v16-text-btn" data-action="dismiss-onboarding">Dismiss</button></div></div>`:'';
  return intro('PHANTOMSPACE / CONTROL CENTER','Launch control.','A clearer view of your projects, wallet state and next actions.',`<button class="btn btn-accent" data-go="create">${psUiIcon('spark')} ${draftStarted?'Continue your token':'Create new token'} ↗</button>`)+
  `<section class="v16-dashboard-hero"><div class="v16-dashboard-hero-content"><span class="v16-overline">YOUR CREATOR WORKSPACE</span><h2>Build with intent.<br><span>Launch with clarity.</span></h2><p>Plan the details before anything moves on-chain. Every project, permission and liquidity estimate stays easy to review.</p><div class="v16-dashboard-hero-actions"><button class="btn btn-accent" data-go="create">Open Launch Studio ↗</button><button class="btn btn-ghost" data-go="portfolio">View Portfolio</button></div></div><div class="v16-dashboard-hero-scene" aria-hidden="true"><div class="v16-dashboard-orbit a"></div><div class="v16-dashboard-orbit b"></div><div class="v16-dashboard-orb"><svg viewBox="0 0 72 72"><use href="#ps-logo"></use></svg></div><span class="v16-dashboard-satellite one">DRAFT</span><span class="v16-dashboard-satellite two">REVIEW</span></div></section>`+
  `${onboarding}<div class="v16-dashboard-stats">${statBoxes}</div>`+
  `<div class="v16-dashboard-grid"><section class="v16-dashboard-panel v16-dashboard-activity"><div class="v16-panel-heading"><div><span class="v16-overline">RECENT ACTIVITY</span><h2>Your token projects</h2></div><button data-go="portfolio">Open Portfolio ↗</button></div><div class="v16-project-rows">${timeline}</div><div class="v16-dashboard-panel-footer"><span>● Local workspace data</span><button data-action="export-all-projects">Export all ↗</button></div></section>
  <section class="v16-dashboard-panel v16-readiness"><div class="v16-panel-heading"><div><span class="v16-overline">LAUNCH CHECKLIST</span><h2>What's next?</h2></div><span class="v16-mini-status">${[hasPortfolio,hasWallet,hasPlan].filter(Boolean).length} / 3</span></div><div class="v16-readiness-steps">${checkpoint('Save your token plan','Token parameters and permissions',hasPortfolio)}${checkpoint('Connect a wallet','User-approved public address access',hasWallet)}${checkpoint('Plan liquidity','Token + paired asset amounts',hasPlan)}</div><div class="v16-readiness-note"><span>✧</span><p>Drafts and pool plans are not live Solana transactions. You'll always need to approve real operations in your wallet.</p></div><button class="btn btn-ghost full-width" data-go="portfolio">Review next steps ↗</button></section></div>`+
  `<div class="v16-quick-actions v19-quick-actions">
    <button class="v19-quick-create" data-go="create"><img src="assets/icons/identity.png" alt=""><span><strong>Create token</strong><small>Start the guided six-step builder</small></span><i>↗</i></button>
    <button class="v19-quick-control" data-go="security"><img src="assets/icons/authorities.png" alt=""><span><strong>Authorities</strong><small>Understand and review permissions</small></span><i>↗</i></button>
    <button class="v19-quick-distribution" data-go="airdrop"><img src="assets/icons/airdrop.png" alt=""><span><strong>Distribution</strong><small>Organize recipient allocations</small></span><i>↗</i></button>
    <button class="v19-quick-docs" data-go="faq"><img src="assets/icons/knowledge.png" alt=""><span><strong>Knowledge base</strong><small>Guides, answers and explanations</small></span><i>↗</i></button>
  </div>`;
}
const WIZARD_STEPS=[['Identity','Your idea'],['Supply','Token economics'],['Authorities','Security choices'],['Wallet','Connect safely'],['Review','Check everything'],['Finish','Save the plan']];
const WIZARD_ICONS=['seed','sliders','shield','link','book','rocket'];
function wizardSteps(){
  return `<div class="launch-stepper" role="list" aria-label="Launch progress">${WIZARD_STEPS.map(([name,desc],i)=>`<button type="button" role="listitem" class="launch-step launch-step-${i+1} ${createStep===i+1?'active':createStep>i+1?'done':''}" data-action="wizard-jump" data-step="${i+1}" ${i+1>highestCreateStep?'disabled':''} ${i+1===createStep?'aria-current="step"':''}><span class="launch-step-number">${createStep>i+1?'✓':String(i+1).padStart(2,'0')}</span><span class="launch-step-badge">${psUiIcon(WIZARD_ICONS[i])}</span><span class="launch-step-title">${name}<small>${desc}</small></span></button>`).join('')}</div>`;
}
function launchField(label,id,hint,content){return `<div class="field launch-field"><label for="${id}">${label}</label>${content}${hint?`<p class="field-tip">${hint}</p>`:''}</div>`}
function createView(){
  const stepTitles=['Create a clear token identity.','Set the token economics.','Choose the control model.','Connect your wallet, if needed.','Review everything before saving.','Your launch draft is ready.'];
  const stepNotes=['Name, ticker, artwork and public links in one place.','Supply and decimals explained in plain language.','These permissions may matter later on-chain.','Connection is optional and never sends funds by itself.','Confirm the configuration before saving it locally.','The project stays in your browser until you move further.'];
  const primaryButtons=`<div class="launch-bottom-actions"><button type="button" class="btn btn-ghost" data-action="wizard-back" ${createStep===1?'disabled':''}>← Back</button><div class="launch-actions-right"><button type="button" class="btn btn-ghost launch-save-btn" data-action="save-wizard-draft">Save progress</button><button type="button" class="btn btn-accent launch-next" data-action="${createStep===6?'launch-token':'wizard-next'}">${createStep===6?'Review finish step':'Continue'} <span aria-hidden="true">↗</span></button></div></div>`;
  const s1=`<div class="launch-form-stack">${launchField('Token name *','tokenName','Shown in wallets and explorers.',`<input id="tokenName" maxlength="50" placeholder="e.g. Moon Dog" value="${safe(draft.name)}" autocomplete="off">`)}${launchField('Symbol / ticker *','tokenSymbol','2–12 letters, digits or underscores, e.g. MOON.',`<div class="launch-prefixed"><span>$</span><input id="tokenSymbol" maxlength="12" placeholder="MOON" value="${safe(draft.symbol)}" autocomplete="off"></div>`)}${launchField('Description','tokenDescription','Tell people what the project is about (optional).',`<textarea id="tokenDescription" maxlength="500" rows="3" placeholder="What is your token for?">${safe(draft.description)}</textarea>`)}<div class="field"><label for="tokenIcon">Token artwork <span class="optional">Optional</span></label><label for="tokenIcon" class="launch-upload">${draft.icon?`<img src="${safe(draft.icon)}" alt="Current token artwork">`:psUiIcon('spark')}<span><strong>${draft.icon?'Replace uploaded artwork':'Upload artwork'}</strong><small>PNG / JPG / WebP · max 1 MB</small></span><span aria-hidden="true">↗</span></label><input id="tokenIcon" type="file" accept="image/png,image/jpeg,image/webp" hidden></div><div class="field-row">${launchField('Website','tokenWebsite','Optional; include https://',`<input id="tokenWebsite" type="url" placeholder="https://example.com" value="${safe(draft.website)}">`)}${launchField('Social profile','tokenSocial','Optional X or Telegram URL.',`<input id="tokenSocial" type="url" placeholder="https://x.com/project" value="${safe(draft.social)}">`)}</div></div>`;
  const supplies=[100000000,1000000000,10000000000];
  const s2=`<div class="launch-form-stack"><p class="launch-section-label">Choose an example supply</p><div class="launch-presets">${supplies.map(n=>`<button type="button" data-action="supply-preset" data-value="${n}" class="launch-preset ${String(draft.supply)===String(n)?'selected':''}">${prettyNumber(n,0)}<small>${n===1000000000?'Popular starting point':'Editable'}</small></button>`).join('')}</div><div class="field-row">${launchField('Total supply *','tokenSupply','How many tokens you plan to mint, not their market value.',`<input id="tokenSupply" inputmode="numeric" type="number" min="1" max="1000000000000000" step="1" value="${safe(draft.supply)}">`)}${launchField('Decimals','tokenDecimals','How finely each token can be divided.',`<select id="tokenDecimals">${[9,6,2,0].map(n=>`<option value="${n}" ${String(n)===String(draft.decimals)?'selected':''}>${n} decimals ${n===9?'· standard':''}</option>`).join('')}</select>`)}</div><div class="launch-explain info-card info-decimals"><span class="launch-explain-icon">${psUiIcon('sliders','ps-ui-icon sm')}</span><div><strong>What are decimals?</strong><p>With ${safe(draft.decimals)} decimals, the smallest unit is ${draft.decimals==='0'?'1':`0.${'0'.repeat(Math.max(0,Number(draft.decimals)-1))}1`} token. Decimals don't create extra supply or determine the price.</p></div></div><div class="launch-mini-stats"><div><span>Supply</span><strong>${prettyNumber(draft.supply,0)}</strong></div><div><span>Token program</span><strong>Classic SPL</strong></div><div><span>Pricing</span><strong>Set later with liquidity</strong></div></div></div>`;
  const perms=[['freeze','Freeze authority','Controls whether token accounts may be frozen.'],['mint','Mint authority','Controls whether new supply may be minted later.'],['update','Metadata update','Controls whether token metadata can change (implementation dependent).']];
  const s3=`<div class="launch-form-stack"><div class="launch-explain info-card info-authority"><span class="launch-explain-icon">${psUiIcon('shield','ps-ui-icon sm')}</span><div><strong>What does “Revoke” mean?</strong><p>A selected switch means you plan to remove that permission at deployment. It does <strong>not</strong> turn the permission on. Revoking can be permanent.</p></div></div><div class="launch-permissions">${perms.map(([key,name,desc])=>`<button type="button" class="launch-permission ${draft.authorities[key]?'revoked':''}" data-action="toggle-authority" data-key="${key}" role="switch" aria-checked="${draft.authorities[key]?'true':'false'}"><span class="launch-permission-copy"><strong>${name}</strong><small>${desc}</small><span class="launch-permission-status">${draft.authorities[key]?'✓ Revoke on future deployment':'○ Keep permission'}</span></span><span class="launch-toggle"><i></i></span></button>`).join('')}</div><div class="launch-warning"><span>${psUiIcon('shield','ps-ui-icon sm')}</span><p>These are saved preferences. No live on-chain permissions are changed by this site. Always verify the final transaction before approving it.</p></div></div>`;
  const walletDetail = walletState.address ? `<div class="launch-wallet-connected"><span class="launch-connection-dot"></span><div><strong>Wallet connected</strong><span>${safe(walletState.address)}</span></div><button type="button" class="btn btn-ghost btn-sm" data-action="wallet-copy">Copy</button><button type="button" class="btn btn-ghost btn-sm" data-action="wallet-disconnect">Disconnect</button></div><div class="launch-mini-stats"><div><span>Address</span><strong>${safe(walletShort())}</strong></div><div><span>Devnet SOL (read-only)</span><strong>${walletState.devnetBalance===null?'Unavailable':walletState.devnetBalance.toFixed(4)+' SOL'}</strong></div></div>` : `<div class="launch-wallet-empty">${psUiIcon('wallet')}<strong>No wallet connected</strong><p>Phantom asks for your approval to share a public wallet address. Connecting alone never signs or sends a transaction.</p><button type="button" class="btn btn-accent" data-action="wallet-connect">Connect Phantom ↗</button><a href="https://phantom.com/download" target="_blank" rel="noopener noreferrer">Don't have Phantom? Get it here ↗</a></div>`;
  const s4=`<div id="walletPanel" class="launch-form-stack"><div class="launch-network-banner"><span class="launch-connection-dot"></span><div><strong>Solana · Devnet preview</strong><span>Network read-only checks. No mainnet transactions are requested.</span></div></div>${walletDetail}<div class="launch-checklist"><div>✓ Your keys stay inside the wallet</div><div>✓ Every future transaction needs its own approval</div><div>✓ You can finish a draft without connecting</div></div><p class="field-tip">A public wallet connection is optional for saving this configuration. Live SPL minting is not enabled in this release.</p></div>`;
  const rows=[['Name',draft.name||'Not set'],['Ticker','$'+(draft.symbol||'—')],['Supply',prettyNumber(draft.supply,0)],['Decimals',draft.decimals],['Network','Solana Devnet (wallet preview)'],['Wallet',walletState.address||'Not connected'],['Freeze authority',draft.authorities.freeze?'Revoke selected':'Retain'],['Mint authority',draft.authorities.mint?'Revoke selected':'Retain'],['Metadata',draft.authorities.update?'Revoke selected':'Retain']];
  const s5=`<div class="launch-form-stack"><div class="launch-review-header"><span class="launch-check-icon">${psUiIcon('book','ps-ui-icon sm')}</span><div><strong>Review your configuration</strong><p>Check values carefully. You can return to any completed step.</p></div></div><div class="review-table">${rows.map(([k,v])=>`<div class="review-row"><span>${safe(k)}</span><strong>${safe(v)}</strong></div>`).join('')}</div><div class="launch-review-links"><button type="button" data-action="wizard-jump" data-step="1">Edit identity ↗</button><button type="button" data-action="wizard-jump" data-step="2">Edit supply ↗</button><button type="button" data-action="wizard-jump" data-step="3">Edit authorities ↗</button></div><div class="launch-warning"><span>!</span><p>Saving here is not an on-chain mint. Mint address, metadata upload, fees and liquidity require a separate real blockchain integration.</p></div></div>`;
  const s6=`<div class="launch-form-stack"><div class="launch-finish-art"><div class="launch-finish-ring"></div><div class="launch-finish-coin"><img src="assets/icons/launch.png" alt=""></div></div><div class="launch-finish-head"><h3>Everything is ready to save.</h3><p>Your token configuration is complete. The next action adds it to your local Portfolio, not to the Solana blockchain.</p></div><div class="launch-checklist launch-checklist-finish"><div>✓ Identity and artwork prepared</div><div>✓ Supply and decimals confirmed</div><div>✓ Authority preferences reviewed</div><div>✓ Wallet ${walletState.address?'connected':'can be connected later'}</div></div><div class="launch-mini-stats"><div><span>Your ticker</span><strong>$${safe(draft.symbol)}</strong></div><div><span>Status</span><strong>Ready to save</strong></div></div><div class="launch-explain info-card info-next"><span class="launch-explain-icon">${psUiIcon('rocket','ps-ui-icon sm')}</span><div><strong>What happens next?</strong><p>Select <strong>Review finish step</strong> to see the summary modal. Save to Portfolio, then plan any on-chain launch and liquidity separately.</p></div></div></div>`;
  const progress=Math.round(createStep/6*100);
  return intro('PHANTOMSPACE / LAUNCH STUDIO','Create your token.','A guided six-step path from your idea to a saved launch plan.',`<button class="btn btn-ghost" data-go="portfolio">Your portfolio ↗</button>`)+`<section class="launch-shell"><div class="launch-progress-head"><div><span class="launch-overline">BUILD YOUR TOKEN</span><strong>Step ${createStep} of 6</strong></div><span>${progress}% complete</span></div><div class="launch-progress-track"><div style="width:${progress}%"></div></div>${wizardSteps()}<div class="launch-layout"><div class="panel token-form launch-form"><div class="launch-stage-head"><span>0${createStep} / 06 · ${safe(WIZARD_STEPS[createStep-1][0].toUpperCase())}</span><div class="launch-stage-chip">${psUiIcon(WIZARD_ICONS[createStep-1])}<b>${safe(WIZARD_STEPS[createStep-1][0])}</b><small>Guided configuration</small></div><h2>${stepTitles[createStep-1]}</h2><p>${stepNotes[createStep-1]}</p></div>${[s1,s2,s3,s4,s5,s6][createStep-1]}${primaryButtons}</div><aside class="preview-card launch-preview"><div class="preview-head">LIVE TOKEN PREVIEW <span class="preview-status">SOLANA</span></div><div class="launch-preview-art"><div class="launch-preview-glow"></div><div class="token-avatar launch-preview-avatar" id="previewAvatar"></div></div><div class="preview-token"><div><h2 id="previewName">Your token</h2><p id="previewTicker">$TICKER</p></div></div><div class="preview-specs"><div><span>Supply</span><strong id="previewSupply">1,000,000,000</strong></div><div><span>Decimals</span><strong id="previewDecimals">9</strong></div><div><span>Network</span><strong>Solana</strong></div></div><div class="preview-checks" id="previewChecks"></div><div class="launch-preview-note"><span>◉</span> WORKSPACE DRAFT <small>Preview only · no transaction sent</small></div></aside></div></section>`;
}
function captureDraft(){
  if ($('#tokenName')) draft.name=$('#tokenName').value.trim();
  if ($('#tokenSymbol')) draft.symbol=$('#tokenSymbol').value.trim().toUpperCase().replace(/[^A-Z0-9_]/g,'');
  if ($('#tokenDescription')) draft.description=$('#tokenDescription').value.trim();
  if ($('#tokenSupply')) draft.supply=$('#tokenSupply').value.trim();
  if ($('#tokenDecimals')) draft.decimals=$('#tokenDecimals').value;
  if ($('#tokenWebsite')) draft.website=$('#tokenWebsite').value.trim();
  if ($('#tokenSocial')) draft.social=$('#tokenSocial').value.trim();
  persistWizardDraft();
}
function validateWizardStep(step){
 if(step===1){
   if(!draft.name||draft.name.length>50){toast('Enter a token name (up to 50 characters).',true);return false;}
   if(!/^[A-Z0-9_]{2,12}$/.test(draft.symbol)){toast('Ticker: 2–12 letters, numbers or underscores.',true);return false;}
   for(const link of [draft.website,draft.social])if(link){try{const u=new URL(link);if(u.protocol!=='https:')throw 0;}catch(_){toast('Website and social links must use https://',true);return false;}}
 }
 if(step===2){
   const n=Number(draft.supply);if(!/^\d+$/.test(draft.supply)||!Number.isSafeInteger(n)||n<1||n>1e15){toast('Supply must be a whole number from 1 to 1 quadrillion.',true);return false;}
 }
 return true;
}
function updateTokenPreview(){
 const name=$('#previewName'),ticker=$('#previewTicker');if(!name)return;
 const realname=$('#tokenName')?.value?.trim()||draft.name;
 const symbol=$('#tokenSymbol')?.value?.trim().toUpperCase()||draft.symbol;
 name.textContent=realname||'Your token';ticker.textContent='$'+(symbol||'TICKER');
 $('#previewSupply').textContent=prettyNumber($('#tokenSupply')?.value||draft.supply,0);
 $('#previewDecimals').textContent=$('#tokenDecimals')?.value??draft.decimals;
 $('#previewAvatar').innerHTML=draft.icon?`<img src="${safe(draft.icon)}" alt="Token icon">`:safe((symbol||'P').slice(0,1));
 $('#previewChecks').innerHTML=Object.entries(draft.authorities).filter(([,v])=>v).map(([k])=>`<span>✓ ${k[0].toUpperCase()+k.slice(1)} revoke selected</span>`).join('')||'<span>Permissions retained</span>';
}
let portfolioLayout='cards';
let portfolioSort='newest';
let portfolioOnlyPinned=false;
let portfolioQuery='';
function sortedPortfolio(){
  const filtered=saved.tokens.filter(t=>(!portfolioOnlyPinned || t.pinned) && (t.name+' '+t.symbol).toLowerCase().includes(portfolioQuery.toLowerCase()));
  if(portfolioSort==='name') filtered.sort((a,b)=>a.name.localeCompare(b.name));
  else filtered.sort((a,b)=>(new Date(b.createdAt)-new Date(a.createdAt)) * (portfolioSort==='oldest'?-1:1));
  return filtered;
}
function portfolioView() {
  const pinned=saved.tokens.filter(t=>t.pinned).length;
  const plans=saved.liquidity.length;
  return intro('WORKSPACE / ASSETS','Your portfolio.','Token ideas, launch plans and important decisions in one place.',`<button class="btn btn-accent" data-go="create">${psUiIcon('spark')} New token ↗</button>`)+
  `<div class="v16-portfolio-summary"><div><span>LOCAL PROJECTS</span><strong>${saved.tokens.length}</strong><small>Private browser workspace</small></div><div><span>PINNED PROJECTS</span><strong>${pinned}</strong><small>Keep your priorities close</small></div><div><span>LIQUIDITY PLANS</span><strong>${plans}</strong><small>Saved estimates, not live pools</small></div></div>`+
  `<section class="v16-portfolio-workspace"><div class="v16-portfolio-header"><div><span class="v16-overline">ASSET LIBRARY</span><h2>Your saved projects</h2></div><div class="v16-portfolio-header-buttons"><button type="button" class="v16-outline-action" data-action="import-project">↓ Import JSON</button><button type="button" class="v16-outline-action" data-action="export-all-projects">↑ Export all</button></div></div>`+
  `<input id="portfolioImportFile" type="file" accept="application/json,.json" hidden aria-label="Import a phantomspace token project">`+
  `<div class="v16-portfolio-toolbar"><label class="v16-search"><span>⌕</span><input id="portfolioSearch" value="${safe(portfolioQuery)}" placeholder="Search your projects..." autocomplete="off" aria-label="Search token projects"></label><label class="v16-sort-wrap">Sort <select id="portfolioSort" aria-label="Sort projects"><option value="newest" ${portfolioSort==='newest'?'selected':''}>Newest first</option><option value="oldest" ${portfolioSort==='oldest'?'selected':''}>Oldest first</option><option value="name" ${portfolioSort==='name'?'selected':''}>Name A–Z</option></select></label><div class="v16-portfolio-filter" role="group" aria-label="Project filters"><button type="button" data-action="portfolio-filter" data-filter="all" class="${!portfolioOnlyPinned?'is-active':''}" aria-pressed="${!portfolioOnlyPinned}">All</button><button type="button" data-action="portfolio-filter" data-filter="pinned" class="${portfolioOnlyPinned?'is-active':''}" aria-pressed="${portfolioOnlyPinned}">Pinned</button></div><div class="v16-layout-toggle" role="group" aria-label="Portfolio layout"><button type="button" data-action="portfolio-layout" data-layout="cards" class="${portfolioLayout==='cards'?'is-active':''}" aria-label="Card view" aria-pressed="${portfolioLayout==='cards'}">▦</button><button type="button" data-action="portfolio-layout" data-layout="list" class="${portfolioLayout==='list'?'is-active':''}" aria-label="List view" aria-pressed="${portfolioLayout==='list'}">☰</button></div></div>`+
  `<div class="${portfolioLayout==='list'?'v16-project-list':'token-grid v16-portfolio-cards'}" id="portfolioGrid">${portfolioCards()}</div><p class="v16-portfolio-footnote">Saved on this device only. Connecting a wallet does not synchronize local projects automatically.</p></section>`;
}
function portfolioCards() {
  const filtered=sortedPortfolio();
  if(!filtered.length)return `<div class="token-empty">${empty(saved.tokens.length?'No projects match these filters':'Nothing in your portfolio yet',saved.tokens.length?'Change search or choose All projects.':'Use Launch Studio to create your first token draft.',saved.tokens.length?'':'create')}</div>`;
  if(portfolioLayout==='list')return filtered.map(t=>`<article class="v16-list-row"><div class="token-identity">${avatar(t)}<div><strong>${safe(t.name)}</strong><small>$${safe(t.symbol)}</small></div></div><div class="v16-list-meta"><small>SUPPLY</small><strong>${prettyNumber(t.supply,0)}</strong></div><span class="v16-list-status">● LOCAL DRAFT</span><div class="v16-list-actions"><button type="button" data-action="token-details" data-id="${safe(t.id)}">Details ↗</button><button type="button" data-action="pool-for-token" data-id="${safe(t.id)}">Liquidity ↗</button><button type="button" data-action="pin-token" data-id="${safe(t.id)}" aria-label="${t.pinned?'Unpin':'Pin'} ${safe(t.name)}" aria-pressed="${Boolean(t.pinned)}">${t.pinned?'★':'☆'}</button></div></article>`).join('');
  return filtered.map((t,index)=>{
    const plan=saved.liquidity.find(p=>p.tokenId===t.id);
    return `<article class="token-tile token-tile-extended token-tile-variant-${(index%3)+1}">
    <div class="token-tile-top"><div class="token-identity">${avatar(t)}<div><h3>${safe(t.name)}</h3><span class="ticker">$${safe(t.symbol)}</span></div></div><div class="v16-tile-head-actions"><button type="button" class="v16-pin" data-action="pin-token" data-id="${safe(t.id)}" aria-label="${t.pinned?'Unpin':'Pin'} ${safe(t.name)}" aria-pressed="${Boolean(t.pinned)}">${t.pinned?'★':'☆'}</button><span class="small-pill">SOLANA</span></div></div>
    <div class="token-tile-details"><div><span>SUPPLY</span><br><strong>${prettyNumber(t.supply,0)}</strong></div><div><span>STATUS</span><br><strong>DRAFT</strong></div><div style="text-align:right"><span>DECIMALS</span><br><strong>${safe(t.decimals)}</strong></div></div>
    <div class="token-progress-rail"><span class="is-active">01 Draft saved</span><span>02 Wallet approval</span><span>03 Pool setup</span></div>
    <div class="wallet-next-step"><div class="wallet-next-top"><span class="wallet-next-icon" aria-hidden="true">${psUiIcon('wallet')}</span><span class="wallet-next-label">${plan?'LIQUIDITY PLAN SAVED':'NEXT STEP'} <i></i> WALLET & LIQUIDITY</span></div><h4>${plan?'Your pool estimate is ready.':'Your token is almost ready.'}</h4><p>${plan?'A paired-asset ratio has been saved for this draft. Review the estimate or update it before you use a real DEX.':'A Solana wallet is used to create liquidity and manage your pool position. Trading fees depend on activity; profit is not guaranteed.'} phantomspace never takes custody of your assets.</p><div class="wallet-next-hint"><span aria-hidden="true">↗</span> ${plan?'Review your liquidity plan or adjust its initial ratio.':'Choose Create a Liquidity Pool to review the wallet step.'}</div></div>
    <div class="tile-actions tile-actions-next"><button class="pool-cta" data-action="pool-for-token" data-id="${safe(t.id)}">${plan?'Review Liquidity Plan':'Create a Liquidity Pool'} <span aria-hidden="true">↗</span></button><button class="danger-ghost" data-action="delete-token" data-id="${safe(t.id)}" aria-label="Delete token">Delete</button></div><div class="launch-portfolio-toolbar"><span class="launch-draft-pill">● LOCAL DRAFT · NOT MINTED</span><div class="v16-project-secondary"><button type="button" data-action="token-details" data-id="${safe(t.id)}">View details ↗</button><button type="button" data-action="export-token" data-id="${safe(t.id)}">Export JSON ↗</button></div></div>
  </article>`;
  }).join('');
}
function liquidityView() {
  return intro('TOKEN TOOLS / POOL SETUP','Pool setup has moved.','Continue from a saved token inside Portfolio when you are ready to review the wallet step.',`<button class="btn btn-accent" data-go="portfolio">Open portfolio ↗</button>`)+`<div class="panel"><div class="empty-state"><div><div class="empty-icon">≋</div><strong>Liquidity Hub is no longer a separate workspace.</strong><p>Select a saved token in Portfolio and choose <strong>Create a Liquidity Pool</strong> to continue.</p></div></div></div>`;
}

function securityView() {
  const current=saved.tokens.find(t=>t.id===selectedSecurityToken) || saved.tokens[0];
  if (current) selectedSecurityToken=current.id;
  return intro('TOKEN TOOLS / AUTHORITIES','Authority controls.','Review the authority preferences saved with your token project.')+
  `<div class="two-column"><div class="panel"><div class="field"><label for="securityToken">Select token project</label><select id="securityToken">${optionsForTokens()}</select></div>${current?`<div class="callout">These are workspace configuration preferences. Updating them here does not change on-chain authority permissions.</div>${[['freeze','Freeze authority','Choose whether the freeze authority should be removed.'],['mint','Mint authority','Choose whether minting additional supply should be restricted.'],['update','Metadata update authority','Choose whether metadata changes should be restricted.']].map(([k,title,desc])=>`<div class="switch-row"><div><strong>${title}</strong><p>${desc}</p></div><button class="switch ${current.authorities?.[k]?'on':''}" role="switch" aria-checked="${current.authorities?.[k]?'true':'false'}" data-action="security-toggle" data-key="${k}" aria-label="Toggle ${title.toLowerCase()}"></button></div>`).join('')}<button class="btn btn-accent" style="margin-top:25px" data-action="save-security">Save preferences ↗</button>`:empty('No token selected','Create a token project to configure authorities.','create')}</div><aside class="panel"><div class="settings-illustration"><img src="assets/icons/authorities.png" alt=""></div><h2 class="subsection-title">Keep control in mind</h2><p class="neutral-info">Authorities affect whether a token's supply, account freeze behavior, and metadata can be changed after deployment.</p><ul class="help-list"><li>Freeze authority controls account freezes.</li><li>Mint authority controls new token issuance.</li><li>Update authority controls mutable metadata.</li></ul></aside></div>`;
}
function airdropView() {
  return intro('TOKEN TOOLS / DISTRIBUTION','Airdrop builder.','Prepare recipient lists and calculate your distribution totals.')+
  `<div class="two-column"><div class="panel"><form id="airdropForm"><div class="field"><label for="airdropToken">Token project</label><select id="airdropToken" required>${optionsForTokens()}</select></div><div class="field"><label for="airdropAddresses">Recipient addresses</label><textarea id="airdropAddresses" rows="9" placeholder="Enter one Solana wallet address per line" required></textarea><div class="field-tip">One address per line. Duplicate entries are removed automatically.</div></div><div class="field"><label for="airdropAmount">Tokens per recipient</label><input id="airdropAmount" type="number" min="0.000000001" step="any" required placeholder="e.g. 1000"></div><button class="btn btn-accent full-width" type="submit" ${saved.tokens.length?'':'disabled'}>Review distribution ↗</button>${!saved.tokens.length?'<p class="field-tip">Create a token project first to prepare a distribution.</p>':''}</form></div><aside><div class="panel"><div class="panel-head"><h2>Distribution summary</h2></div><div id="airdropResult">${empty('No recipients yet','Enter recipient addresses to calculate totals.')}</div></div><div class="panel"><div class="panel-head"><h2>Saved lists</h2><small>${saved.airdrops.length} TOTAL</small></div>${saved.airdrops.length?`<div class="overview-list">${saved.airdrops.slice().reverse().slice(0,7).map(p=>{const token=saved.tokens.find(t=>t.id===p.tokenId);return `<div class="overview-item"><div><strong>${safe(token?.symbol||'Token')} distribution</strong><div class="muted-small" style="margin-top:6px">${p.addresses.length} recipients · ${prettyNumber(p.total)} tokens</div></div><span class="small-pill">SAVED</span></div>`}).join('')}</div>`:empty('No saved lists','Your distribution plans appear here.')}</div></aside></div>`;
}
function analyticsView() {
  const today=new Date();
  const labels=[];const count=[];
  for(let i=6;i>=0;i--){const d=new Date(today);d.setDate(d.getDate()-i);const key=d.toLocaleDateString('en-CA');labels.push(d.toLocaleDateString('en-US',{weekday:'short'}));count.push(saved.tokens.filter(t=>new Date(t.createdAt).toLocaleDateString('en-CA')===key).length);}
  const max=Math.max(1,...count);
  const bars=count.map((n,i)=>{const h=(n/max)*145;const x=37+i*71;return `<g><rect x="${x}" y="${177-h}" width="30" height="${Math.max(h,2)}" rx="5" fill="${n?'#ab9ff2':'#383244'}"/><text x="${x+15}" y="200" font-size="12" fill="#9b92b1" text-anchor="middle">${labels[i]}</text>${n?`<text x="${x+15}" y="${167-h}" font-size="12" fill="#c7bfff" text-anchor="middle">${n}</text>`:''}</g>`}).join('');
  return intro('WORKSPACE / INSIGHTS','Project analytics.','Keep track of the work you are doing inside your workspace.')+
  `<div class="stats-grid"><div class="stat-card"><div class="stat-top">Token projects <span class="stat-icon"><img src="assets/icons/portfolio.png" alt=""></span></div><div class="stat-number">${saved.tokens.length}</div><div class="stat-bottom">Projects created here</div></div><div class="stat-card"><div class="stat-top">Plans <span class="stat-icon"><img src="assets/icons/wallet.png" alt=""></span></div><div class="stat-number">${saved.liquidity.length}</div><div class="stat-bottom">Liquidity plans</div></div><div class="stat-card"><div class="stat-top">Distribution lists <span class="stat-icon"><img src="assets/icons/airdrop.png" alt=""></span></div><div class="stat-number">${saved.airdrops.length}</div><div class="stat-bottom">Recipient plans</div></div><div class="stat-card"><div class="stat-top">Recent activity <span class="stat-icon"><img src="assets/icons/analytics.png" alt=""></span></div><div class="stat-number">${count.reduce((a,b)=>a+b,0)}</div><div class="stat-bottom">Projects this week</div></div></div>`+
  `<div class="workspace-grid"><div class="panel"><div class="panel-head"><h2>New token projects</h2><small>LAST 7 DAYS</small></div><div class="chart-wrap"><svg viewBox="0 0 540 218" role="img" aria-label="Token projects created over the last 7 days"><line x1="0" x2="540" y1="178" y2="178" stroke="#3a3347"/>${bars}</svg></div><div class="chart-legend"><span><i class="legend-dot"></i> Token projects saved per day</span><span>Workspace data</span></div></div><div class="panel"><div class="panel-head"><h2>Project summary</h2></div><div class="check-list"><div class="check-item"><span>✓</span> ${saved.tokens.filter(t=>t.authorities?.freeze).length} tokens with freeze revoke preference</div><div class="check-item"><span>✓</span> ${saved.tokens.filter(t=>t.authorities?.mint).length} tokens with mint revoke preference</div><div class="check-item"><span>✓</span> ${saved.tokens.filter(t=>t.authorities?.update).length} tokens with metadata revoke preference</div></div><button class="btn btn-ghost full-width" style="margin-top:30px" data-go="create">Create another token ↗</button></div></div>`;
}


function enhanceInteractiveSurfaces(root=document){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  root.querySelectorAll('.tool-card,.panel,.stat-card,.token-tile,.overview-hero,.tip-card,.launch-form,.preview-card,.faq-card,.step-card,.v16-bento-card,.v16-dashboard-stat,.v16-dashboard-panel').forEach(card=>{
    card.classList.add('is-depth-surface');
    if(isTouch) return;
    if(card.dataset.depthBound==='1') return;
    card.dataset.depthBound='1';
    card.addEventListener('pointermove',event=>{
      const rect=card.getBoundingClientRect();
      const px=(event.clientX-rect.left)/rect.width;
      const py=(event.clientY-rect.top)/rect.height;
      const rx=((.5-py)*8).toFixed(2)+'deg';
      const ry=((px-.5)*10).toFixed(2)+'deg';
      card.style.setProperty('--pointer-x',(px*100).toFixed(1)+'%');
      card.style.setProperty('--pointer-y',(py*100).toFixed(1)+'%');
      card.style.setProperty('--rotate-x',rx);
      card.style.setProperty('--rotate-y',ry);
    });
    card.addEventListener('pointerleave',()=>{
      card.style.removeProperty('--pointer-x');
      card.style.removeProperty('--pointer-y');
      card.style.removeProperty('--rotate-x');
      card.style.removeProperty('--rotate-y');
    });
  });
}

// Local-only liquidity plan: review token allocations and an initial price.
let planningTokenId=null;
function openPoolPlanner(token){
  planningTokenId=token.id;
  const previous=saved.liquidity.find(p=>p.tokenId===token.id);
  const n=Number(token.supply);
  const defaultTokens=String(Math.max(1,Math.floor(n*.1)));
  modal('Liquidity planner',`<div class="v16-pool-intro"><span class="v16-pool-icon">≋</span><div><span class="v16-overline">PLAN BEFORE YOU SIGN</span><h3>${safe(token.name)} / SOL</h3><p>Set two asset amounts to explore the initial price and pool composition. These values are saved locally.</p></div></div><form id="poolPlannerForm"><div class="v16-pool-fields"><label>Pair asset<select id="poolPair"><option value="SOL" ${previous?.base==='SOL'?'selected':''}>SOL</option><option value="USDC" ${previous?.base==='USDC'?'selected':''}>USDC</option></select></label><label>Token quantity<input id="poolTokens" type="number" min="1" max="${safe(token.supply)}" step="any" inputmode="decimal" value="${safe(previous?.tokens??defaultTokens)}" required></label><label>Pair asset quantity<input id="poolAsset" type="number" min="0.000000001" step="any" inputmode="decimal" value="${safe(previous?.baseAmount??10)}" required></label></div><div id="poolEstimate" class="v16-pool-estimate" aria-live="polite"></div><details class="v16-pool-disclosure"><summary>How do fees and wallet approvals work?</summary><p>This is a locally saved estimate. Actual liquidity requires separate DEX integration, assets and wallet approval. No funds move here and trading revenue is never guaranteed.</p></details><div class="v16-pool-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Not now</button><button type="submit" class="btn btn-accent">Save pool estimate ↗</button></div></form>`,{hideDefaultActions:true,variant:'planner'});
  updatePoolEstimate();
}
function updatePoolEstimate(){
  const result=$('#poolEstimate');if(!result)return;
  const token=saved.tokens.find(t=>t.id===planningTokenId);if(!token)return;
  const tokens=Number($('#poolTokens').value),pair=Number($('#poolAsset').value),asset=$('#poolPair').value;
  if(!Number.isFinite(tokens)||!Number.isFinite(pair)||tokens<=0||pair<=0||tokens>Number(token.supply)){
    result.innerHTML='<p class="v16-estimate-error">Enter positive amounts. Pool token quantity cannot exceed total supply.</p>';return;
  }
  const price=pair/tokens;
  const allocation=tokens/Number(token.supply)*100;
  const fmt=(n,max=9)=>Number(n).toLocaleString('en-US',{maximumSignificantDigits:Math.min(15,Math.max(3,max))});
  result.innerHTML=`<div class="v16-estimate-block"><span>INITIAL REFERENCE PRICE</span><strong>${safe(fmt(price,12))} <small>${safe(asset)} / ${safe(token.symbol)}</small></strong></div><div class="v16-estimate-lower"><div><span>Tokens allocated</span><strong>${prettyNumber(tokens,6)} ${safe(token.symbol)}</strong></div><div><span>Share of supply</span><strong>${fmt(allocation,5)}%</strong></div></div>`;
}
function savePoolPlanner(){
  const token=saved.tokens.find(t=>t.id===planningTokenId);if(!token){toast('Token draft not found.',true);return;}
  const tokens=Number($('#poolTokens')?.value),baseAmount=Number($('#poolAsset')?.value),base=$('#poolPair')?.value;
  if(!['SOL','USDC'].includes(base)||!Number.isFinite(tokens)||!Number.isFinite(baseAmount)||tokens<=0||baseAmount<=0||tokens>Number(token.supply)){
    toast('Choose valid assets and amounts within the token supply.',true);return;
  }
  const old=saved.liquidity.slice();
  saved.liquidity=saved.liquidity.filter(p=>p.tokenId!==token.id);
  saved.liquidity.push({id:randomId(),tokenId:token.id,base,fee:'not configured',tokens,baseAmount,price:baseAmount/tokens,createdAt:new Date().toISOString()});
  if(!save()){saved.liquidity=old;return;}
  closeModal();render('portfolio');toast('Liquidity estimate saved. No funds or transactions were sent.');
}
function exportAllProjects(){
  if(!saved.tokens.length){toast('No saved projects to export yet.',true);return;}
  const body=JSON.stringify({schema:'phantomspace-portfolio-v1',exportedAt:new Date().toISOString(),projects:saved.tokens},null,2);
  const url=URL.createObjectURL(new Blob([body],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='phantomspace-portfolio-backup.json';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Portfolio backup exported to JSON.');
}
function normaliseImportedProject(raw){
  if(!raw || typeof raw!=='object')throw new Error('Invalid project object');
  const name=String(raw.name||'').trim().slice(0,50),symbol=String(raw.symbol||'').toUpperCase().trim();
  const supply=Number(raw.supply),decimals=Number(raw.decimals);
  if(!name||!(/^[A-Z0-9_]{2,12}$/).test(symbol)||!Number.isSafeInteger(supply)||supply<=0||supply>1e15||![0,2,6,8,9].includes(decimals))throw new Error('Invalid name, ticker, supply or decimals');
  const validUrl=v=>{const str=String(v||'').slice(0,400);return str.startsWith('https://')?str:''};
  const icon=typeof raw.icon==='string' && raw.icon.length<=1_450_000 && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw.icon) ? raw.icon : '';
  return {id:randomId(),name,symbol,supply:String(supply),decimals:String(decimals),description:String(raw.description||'').slice(0,1200),website:validUrl(raw.website),social:validUrl(raw.social),icon,authorities:{freeze:raw.authorities?.freeze===true,mint:raw.authorities?.mint===true,update:raw.authorities?.update===true},pinned:Boolean(raw.pinned),status:'draft',createdAt:new Date().toISOString()};
}
function importProjects(file){
  if(!file)return;
  if(file.size>4*1024*1024){toast('Import file must be under 4 MB.',true);return;}
  const reader=new FileReader();reader.onload=()=>{
    try{
      const parsed=JSON.parse(String(reader.result||''));
      const projects=parsed?.schema==='phantomspace-project-v1'?[parsed.project]:parsed?.schema==='phantomspace-portfolio-v1'?parsed.projects:null;
      if(!Array.isArray(projects)||!projects.length||projects.length>100)throw new Error('Unsupported portfolio file format');
      const normalized=projects.map(normaliseImportedProject);
      const old=saved.tokens.slice();saved.tokens.push(...normalized);
      if(!save()){saved.tokens=old;return;}
      portfolioQuery='';portfolioOnlyPinned=false;render('portfolio');toast(`${normalized.length} project${normalized.length===1?'':'s'} imported as local drafts.`);
    }catch(err){toast('Import failed: '+String(err.message||'Invalid file').slice(0,130),true);}
  };
  reader.onerror=()=>toast('Could not read import file.',true);
  reader.readAsText(file);
}
function refreshPortfolioGrid(){
  const grid=$('#portfolioGrid');if(!grid)return;
  grid.className=portfolioLayout==='list'?'v16-project-list':'token-grid v16-portfolio-cards';
  grid.innerHTML=portfolioCards();enhanceInteractiveSurfaces(grid);
  const pinned=$('.v16-portfolio-filter button[data-filter="pinned"]');
  const all=$('.v16-portfolio-filter button[data-filter="all"]');
  [pinned,all].forEach(btn=>{if(!btn)return;const active=(btn===pinned)?portfolioOnlyPinned:!portfolioOnlyPinned;btn.classList.toggle('is-active',active);btn.setAttribute('aria-pressed',String(active))});
  document.querySelectorAll('.v16-layout-toggle button').forEach(btn=>{const active=btn.dataset.layout===portfolioLayout;btn.classList.toggle('is-active',active);btn.setAttribute('aria-pressed',String(active));});
}

// Event delegation keeps newly rendered views interactive.
document.addEventListener('click', e=>{
  const docLink=e.target.closest('[data-doc]');
  if(docLink){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return; e.preventDefault();go('faq',true,docLink.dataset.doc);return;}
  const docAnchor=e.target.closest('[data-doc-anchor]');
  if(docAnchor){e.preventDefault();$('#docs-section-'+docAnchor.dataset.docAnchor)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  const nav=e.target.closest('[data-go]');if(nav){e.preventDefault();go(nav.dataset.go);return;}
  const scroll=e.target.closest('[data-scroll]');if(scroll){e.preventDefault();go('home');requestAnimationFrame(()=>document.getElementById(scroll.dataset.scroll)?.scrollIntoView({behavior:'smooth'}));return;}
  const a=e.target.closest('[data-action]');if(!a)return;
  const action=a.dataset.action;
  if(action==='dismiss-onboarding'){try{localStorage.setItem('phantomspace_v16_onboarding_dismissed','1')}catch(_){}render('overview');return;}
  if(action==='portfolio-layout'){portfolioLayout=a.dataset.layout==='list'?'list':'cards';refreshPortfolioGrid();return;}
  if(action==='portfolio-filter'){portfolioOnlyPinned=a.dataset.filter==='pinned';refreshPortfolioGrid();return;}
  if(action==='pin-token'){
    const t=saved.tokens.find(x=>x.id===a.dataset.id);if(!t)return;
    t.pinned=!t.pinned;if(!save()){t.pinned=!t.pinned;return;}refreshPortfolioGrid();return;
  }
  if(action==='import-project'){$('#portfolioImportFile')?.click();return;}
  if(action==='export-all-projects'){exportAllProjects();return;}
  if(action==='close-modal'){closeModal();return;}
  if(action==='wallet'){connectPhantomWallet();return;}
  if(action==='wallet-connect'){connectPhantomWallet();return;}
  if(action==='wallet-disconnect'){disconnectPhantomWallet();return;}
  if(action==='wallet-copy'){
    if(walletState.address){navigator.clipboard?.writeText(walletState.address).then(()=>toast('Public address copied.')).catch(()=>modal('Wallet address',`<p style="overflow-wrap:anywhere">${safe(walletState.address)}</p>`));}return;
  }
  if(action==='save-wizard-draft'){captureDraft();toast('Progress saved on this device.');return;}
  if(action==='supply-preset'){captureDraft();draft.supply=a.dataset.value;persistWizardDraft();render('create');return;}
  if(action==='wizard-jump'){
    const n=Number(a.dataset.step);
    if(n>=1&&n<=highestCreateStep){captureDraft();createStep=n;persistWizardDraft();render('create');}return;
  }
  if(action==='wizard-next'){
    captureDraft();if(!validateWizardStep(createStep))return;
    createStep=Math.min(createStep+1,6);highestCreateStep=Math.max(createStep,highestCreateStep);persistWizardDraft();render('create');return;
  }
  if(action==='wizard-back'){captureDraft();createStep=Math.max(1,createStep-1);persistWizardDraft();render('create');return;}
  if(action==='toggle-authority'){
    draft.authorities[a.dataset.key]=!draft.authorities[a.dataset.key];captureDraft();render('create');return;
  }
  if(action==='launch-token'){
    captureDraft();if(createStep!==6||!validateWizardStep(1)||!validateWizardStep(2)){toast('Complete the launch steps first.',true);return;}
    showCreationModal();return;
  }
  if (action==='creation-edit' || action==='creation-close') {closeCreationModal();return;}
  if (action==='creation-save') {if (creationDialogMode==='portfolio-liquidity') closeCreationModal(); else saveCurrentTokenDraft('portfolio');return;}
  if(action==='pool-for-token'){
    const token=saved.tokens.find(t=>t.id===a.dataset.id);
    if(!token)return;
    if(!$('#modalOverlay').classList.contains('hidden'))closeModal();
    showCreationModal(token);
    return;
  }
  if(action==='token-details'){
    const t=saved.tokens.find(x=>x.id===a.dataset.id);if(!t)return;
    modal('Project details',`<div class="v16-details-header">${avatar(t)}<div><span class="v16-overline">SAVED LOCAL DRAFT</span><h3>${safe(t.name)}</h3><small>$${safe(t.symbol)}</small></div></div><p>${safe(t.description||'No description added.')}</p><div class="review-table">${[['Total supply',prettyNumber(t.supply,0)],['Decimals',t.decimals],['Mint address','Not minted'],['Network','Solana workspace']].map(([k,v])=>`<div class="review-row"><span>${safe(k)}</span><strong>${safe(v)}</strong></div>`).join('')}${Object.entries(t.authorities||{}).map(([k,v])=>`<div class="review-row"><span>${safe(k)} authority</span><strong>${v?'Revoke selected':'Keep selected'}</strong></div>`).join('')}</div><p class="v16-details-date">Saved ${safe(new Date(t.createdAt).toLocaleString())}</p><div class="v16-pool-actions"><button class="btn btn-ghost" data-action="close-modal">Close</button><button class="btn btn-accent" data-action="pool-for-token" data-id="${safe(t.id)}">Plan liquidity ↗</button></div>`,{hideDefaultActions:true,variant:'details'});return;
  }
  if(action==='export-token'){
    const project=saved.tokens.find(t=>t.id===a.dataset.id);if(!project)return;
    const data={schema:'phantomspace-project-v1',exportedAt:new Date().toISOString(),project};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`${(project.symbol||'token').replace(/[^A-Za-z0-9_-]/g,'').slice(0,22)||'token'}-phantomspace.json`;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast('Project JSON exported. No private keys included.');return;
  }
  if(action==='delete-token'){
    const t=saved.tokens.find(x=>x.id===a.dataset.id);if(!t)return;pendingDelete=t.id;
    const related=saved.liquidity.filter(p=>p.tokenId===t.id).length+saved.airdrops.filter(p=>p.tokenId===t.id).length;
    modal('Delete token project?',`<div class="modal-danger-card"><div class="modal-danger-icon">✕</div><div class="modal-danger-copy"><p>Remove <strong>${safe(t.name)}</strong> from this browser workspace?</p><small>This deletes the local draft${related?` and ${related} associated pool/distribution plan${related===1?'':'s'}`:''}. It cannot be undone and will not affect any on-chain token.</small></div></div><div class="modal-inline-actions"><button class="btn btn-ghost" data-action="close-modal" data-autofocus>Keep project</button><button class="btn btn-danger" data-action="confirm-delete">Delete project</button></div>`, { hideDefaultActions:true, variant:'danger' });return;
  }
  if(action==='confirm-delete'){
    if(pendingDelete){
      const before={tokens:saved.tokens,liquidity:saved.liquidity,airdrops:saved.airdrops};
      saved.tokens=saved.tokens.filter(x=>x.id!==pendingDelete);
      saved.liquidity=saved.liquidity.filter(x=>x.tokenId!==pendingDelete);
      saved.airdrops=saved.airdrops.filter(x=>x.tokenId!==pendingDelete);
      if(!save()){Object.assign(saved,before);return;}
      closeModal();render(currentView);toast('Local project and its linked plans removed.');
    }return;
  }
  if(action==='plan-details'){
    const p=saved.liquidity.find(x=>x.id===a.dataset.id);if(!p)return;const t=saved.tokens.find(x=>x.id===p.tokenId);
    modal('Pool plan',`<div class="review-table">${[['Token',t?.symbol||'Archived'],['Pair asset',p.base],['Token amount',prettyNumber(p.tokens)],['Pair asset amount',prettyNumber(p.baseAmount)],['Fee tier',p.fee+'%'],['Price per token',prettyNumber(p.price,9)+' '+p.base]].map(([k,v])=>`<div class="review-row"><span>${safe(k)}</span><strong>${safe(v)}</strong></div>`).join('')}</div>`);return;
  }
  if(action==='security-toggle'){
    const token=saved.tokens.find(t=>t.id===selectedSecurityToken);if(!token)return;
    token.authorities=token.authorities||{freeze:true,mint:true,update:true};token.authorities[a.dataset.key]=!token.authorities[a.dataset.key];
    a.classList.toggle('on',token.authorities[a.dataset.key]);a.setAttribute('aria-checked',String(token.authorities[a.dataset.key]));return;
  }
  if(action==='save-security'){if(!saved.tokens.length){toast('Choose a token first.',true);return;}save();toast('Authority preferences saved to your workspace.');return;}
  if(action==='save-airdrop'){
    if(!airdropPreview)return;saved.airdrops.push({...airdropPreview,id:randomId(),createdAt:new Date().toISOString()});if(save()){airdropPreview=null;render('airdrop');toast('Distribution plan saved in your browser workspace.');}else saved.airdrops.pop();return;
  }
});
document.addEventListener('input', e=>{
  if(e.target.id==='docsSearch'){renderDocsSidebar(e.target.value);return;}
  if(['tokenName','tokenSymbol','tokenSupply','tokenDescription','tokenWebsite','tokenSocial'].includes(e.target.id)){captureDraft();updateTokenPreview();}
  if(e.target.id==='portfolioSearch'&&$('#portfolioGrid')){portfolioQuery=e.target.value.trim();refreshPortfolioGrid();}
  if(['poolTokens','poolAsset'].includes(e.target.id))updatePoolEstimate();
});
document.addEventListener('change',e=>{
  if(e.target.id==='portfolioSort'){portfolioSort=e.target.value;refreshPortfolioGrid();return;}
  if(e.target.id==='portfolioImportFile'){importProjects(e.target.files?.[0]);e.target.value='';return;}
  if(e.target.id==='poolPair'){updatePoolEstimate();return;}
  if(e.target.id==='tokenDecimals'){captureDraft();render('create');return;}
  if(e.target.id==='tokenIcon'){
    const file=e.target.files?.[0];if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>1024*1024){toast('Choose a PNG, JPG or WEBP image under 1 MB.',true);return;}
    const reader=new FileReader();reader.onload=()=>{draft.icon=String(reader.result);persistWizardDraft();updateTokenPreview();const upload=$('.launch-upload strong');if(upload)upload.textContent='Image selected — click to replace';};reader.readAsDataURL(file);return;
  }
  if(e.target.id==='securityToken'){selectedSecurityToken=e.target.value;render('security');const sel=$('#securityToken');if(sel)sel.value=selectedSecurityToken;return;}
});
document.addEventListener('submit',e=>{
  if(e.target.id==='poolPlannerForm'){e.preventDefault();savePoolPlanner();return;}
  if(e.target.id==='liquidityForm'){
    e.preventDefault();const tokenId=$('#liquidityToken').value;const base=$('#liquidityBase').value;const fee=$('#liquidityFee').value;
    const tokens=Number($('#liquidityTokens').value),baseAmount=Number($('#liquidityBaseAmount').value);
    if(!tokenId||!tokens||!baseAmount||tokens<=0||baseAmount<=0||!Number.isFinite(tokens+baseAmount)){toast('Enter valid amounts and choose a token.',true);return;}
    saved.liquidity.push({id:randomId(),tokenId,base,fee,tokens,baseAmount,price:baseAmount/tokens,createdAt:new Date().toISOString()});
    if(save()){render('portfolio');toast('Pool setup saved to your workspace.');}else saved.liquidity.pop();return;
  }
  if(e.target.id==='airdropForm'){
    e.preventDefault();const tokenId=$('#airdropToken').value;const amount=Number($('#airdropAmount').value);
    const raw=$('#airdropAddresses').value.split(/\r?\n|,/).map(x=>x.trim()).filter(Boolean);const addresses=[...new Set(raw)];
    if(!tokenId||!amount||amount<=0||!Number.isFinite(amount)){toast('Choose a token and enter a valid amount.',true);return;}
    if(!addresses.length||addresses.length>1000){toast('Enter between 1 and 1,000 recipients.',true);return;}
    const invalid=addresses.filter(x=>! /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(x));
    if(invalid.length){toast(`${invalid.length} recipient address(es) are not in Solana base58 address format.`,true);return;}
    const total=amount*addresses.length;if(!Number.isFinite(total)){toast('Distribution total is too large.',true);return;}
    airdropPreview={tokenId,addresses,amount,total};
    const token=saved.tokens.find(x=>x.id===tokenId);
    $('#airdropResult').innerHTML=`<div class="summary-result"><div><div class="summary-key">RECIPIENTS</div><div class="summary-value">${addresses.length}</div></div><div><div class="summary-key">TOKEN PER RECIPIENT</div><strong>${prettyNumber(amount,9)} ${safe(token?.symbol||'')}</strong></div><div><div class="summary-key">TOTAL DISTRIBUTION</div><div class="summary-value">${prettyNumber(total,9)}</div></div><button class="btn btn-accent full-width" data-action="save-airdrop">Save distribution plan ↗</button></div>`;
    toast('Recipient totals calculated. Review your distribution plan.');return;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||$('#modalOverlay').classList.contains('hidden')||!$('#creationModal').classList.contains('hidden'))return;
  const focusable=[...$('#modalOverlay .modal-box').querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]')].filter(el=>el.offsetParent!==null);
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
});
$('#mobileNav').addEventListener('click',()=>{const opened=$('.site-nav').classList.toggle('mobile-open');$('#mobileNav').setAttribute('aria-expanded',String(opened));});
$('#modalOverlay').addEventListener('click',e=>{if(e.target.id==='modalOverlay')closeModal();});
$('#creationModal').addEventListener('click', e => {if(e.target.id==='creationModal')closeCreationModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#creationModal').classList.contains('hidden')){e.preventDefault();closeCreationModal();}else closeModal();}if(e.key==='Tab'&&!$('#creationModal').classList.contains('hidden')){const els=[...$('#creationModal').querySelectorAll('button:not([disabled])')].filter(x=>x.offsetParent!==null);const first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}if((e.ctrlKey||e.metaKey)&&['1','2','3'].includes(e.key)){e.preventDefault();go(({1:'overview',2:'create',3:'portfolio'})[e.key]);}});
// Clean URLs support direct linking, refresh, and browser Back/Forward.
window.addEventListener('popstate', () => {const r=routeFromLocation();go(r.view,false,r.article);});
window.addEventListener('hashchange', () => {
  // Old bookmarked #portfolio links still work on the root index page.
  const legacy=decodeURIComponent(location.hash.slice(1));
  if (views[legacy] && legacy !== currentView) go(legacy,true);
});
document.addEventListener('keydown', e => {
  if(e.key==='/' && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName) && currentView==='faq') {
    e.preventDefault();$('#docsSearch').focus();
  }
});
const firstRoute=routeFromLocation();
enhanceInteractiveSurfaces(document);
go(firstRoute.view,false,firstRoute.article);
