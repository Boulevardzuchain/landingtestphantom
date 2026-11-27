/* phantomspace v16 — lightweight interaction layer. No credentials, RPC calls or external dependencies. */
'use strict';
(()=>{
  const scenes=[
    {label:'01 / TOKEN IDENTITY',heading:'Build an identity people remember.',body:'Set the name, symbol and image. Preview how your project will look before saving it.',points:['Name and ticker','Custom artwork','Editable draft'],primary:'Create a token ↗',secondary:'Read the guide',route:'create',subroute:'faq',icon:'identity',title:'Identity',caption:'The visual starting point for your token.'},
    {label:'02 / TOKEN ECONOMICS',heading:'Know exactly what you are creating.',body:'Choose total supply, decimals and authority preferences. Each setting is explained before you continue.',points:['Supply and precision','Authority choices','Clear review'],primary:'Explore tokenomics ↗',secondary:'Read the guide',route:'create',subroute:'faq',icon:'tokenomics',title:'Tokenomics',caption:'Supply, precision and creator control in one place.'},
    {label:'03 / WALLET CONNECTION',heading:'Your wallet stays under your control.',body:'You can connect a public address to preview wallet details. Signing a real transaction always requires separate approval.',points:['Public address','Optional connection','No custody'],primary:'Explore wallet setup ↗',secondary:'Read the guide',route:'create',subroute:'faq',icon:'wallet',title:'Wallet access',caption:'Connect only when you choose.'},
    {label:'04 / LAUNCH PREPARATION',heading:'Review the plan before moving on.',body:'Estimate a token-to-SOL or USDC pair and save the numbers. A planned pool is not a funded pool.',points:['Paired asset','Estimated ratio','Saved locally'],primary:'Prepare the next step ↗',secondary:'Open portfolio',route:'create',subroute:'portfolio',icon:'launch',title:'Launch plan',caption:'Make each next decision clear and intentional.'}
  ];
  const $=q=>document.querySelector(q);
  function selectJourney(i){
    if(!Number.isInteger(i)||i<0||i>=scenes.length)return;
    const scene=scenes[i];
    document.querySelectorAll('[data-journey]').forEach((btn,j)=>{
      const active=i===j;btn.classList.toggle('is-selected',active);btn.setAttribute('aria-selected',String(active));btn.tabIndex=active?0:-1;
    });
    const section=$('#journeyStage');if(!section)return;
    section.className='journey-stage journey-scene-'+i;
    $('#journeyMeta').textContent=scene.label;
    $('#journeyHeading').textContent=scene.heading;
    $('#journeyText').textContent=scene.body;
    $('#journeyPoints').replaceChildren(...scene.points.map(t=>{const el=document.createElement('span');el.textContent=t;return el;}));
    const visual=$('#journeyVisual');visual.dataset.scene=String(i);
    const img=$('#journeyIllustration');img.src='assets/icons/'+scene.icon+'.png';img.alt='White 3D '+scene.title.toLowerCase()+' illustration';
    $('#journeyPanelTitle').textContent=scene.title;
    $('#journeyPanelBody').textContent=scene.caption;
    $('#journeyPrimaryCta').textContent=scene.primary;
    $('#journeySecondaryCta').textContent=scene.secondary;
    $('#journeyPrimaryCta').dataset.go=scene.route;
    $('#journeySecondaryCta').dataset.go=scene.subroute;
  }
  document.addEventListener('click',e=>{
    const tab=e.target.closest('[data-journey]');if(tab)selectJourney(Number(tab.dataset.journey));
    if(e.target.closest('[data-go]'))requestAnimationFrame(updateHomeCount);
  });
  document.addEventListener('keydown',e=>{
    const tab=e.target.closest('[data-journey]');if(!tab||!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();const current=Number(tab.dataset.journey);
    const next=(current+(['ArrowDown','ArrowRight'].includes(e.key)?1:scenes.length-1))%scenes.length;
    selectJourney(next);document.querySelector(`[data-journey="${next}"]`)?.focus();
  });
  function updateHomeCount(){
    const node=$('#homeProjectCount');if(!node)return;
    try{const x=JSON.parse(localStorage.getItem('solforge_workspace_v1')||'{}');node.textContent=Array.isArray(x.tokens)?String(x.tokens.length):'0';}
    catch(_){node.textContent='0';}
  }
  function setupReveal(){
    const nodes=[...document.querySelectorAll('.v16-bento-card,.v16-knowledge-main,.v16-knowledge-side button,.journey-studio')];
    if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion:reduce)').matches){nodes.forEach(n=>n.classList.add('v16-reveal-in'));return;}
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('v16-reveal-in');observer.unobserve(entry.target);}}
    },{threshold:.1,rootMargin:'0px 0px 40px 0px'});
    nodes.forEach(n=>observer.observe(n));
  }
  updateHomeCount();setupReveal();
  window.addEventListener('pageshow',updateHomeCount);
  window.addEventListener('popstate',updateHomeCount);
})();
