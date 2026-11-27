/* Solforge creator gallery and sample activity. No RPC, on-chain, or review API calls. */
'use strict';
(() => {
  // Distinct example tickers and identities. These are explicitly illustrative,
  // not actual created coins, live prices, trades or verified performance.
  const tokenSeeds = [
    ['MOONI','🌙'],['PONZU','🍋'],['ORBIT','🪐'],['NACHO','🌮'],['FROGGY','🐸'],
    ['PLUTO','👽'],['BUBBL','🫧'],['WAFFL','🧇'],['NIMBU','☁️'],['PEBBL','🪨'],
    ['PIXEL','🕹️'],['PANDY','🐼'],['BLINK','✨'],['TULIP','🌷'],['BONZO','🐵'],
    ['NOVA','🌟'],['KITTEN','🐱'],['FIZZ','🥤'],['SHROOM','🍄'],['MINTY','🌿'],
    ['FALCO','🦅'],['ROCKET','🚀'],['TURBO','🏎️'],['CLOUD','🌥️'],['KOALA','🐨'],
    ['SUSHI','🍣'],['BAMBOO','🎋'],['SHIBA','🐕'],['NEBULA','🌌'],['RIDDLE','🧩'],
    ['AQUA','🌊'],['GOBLIN','👹'],['BANANA','🍌'],['CAPY','🦫'],['SUNNY','☀️'],
    ['GLITCH','👾'],['ALMOND','🥜'],['CANDY','🍬'],['PEACH','🍑'],['QUASAR','💫'],
    ['BIRDO','🐦'],['VIOLET','💜'],['GIGI','🐙'],['MAGMA','🌋'],['LUNAR','🌘'],
    ['MOCHI','🍡'],['BLAZE','🔥'],['COSMO','🛸'],['CORGI','🐶'],['ZEPHYR','🦋']
  ];
  const gainValues=[27,63,220,312,84,41,156,122,36,98,175,43,285,71,332,57,141,189,68,451,102,29,279,88,118,234,65,153,498,110,47,196,83,358,49,121,287,55,371,93,108,167,251,77,143,399,61,184,226,314];
  const createdOffsets=[2,8,14,21,29,43,55,67,80,94,109,125,141,158,174,195,216,240,274,311,356,398,429,481,540,612,694,753,831,921,1048,1180,1311,1440,1634,1760,1944,2101,2310,2517,2880,3170,3524,3919,4320,5024,5879,6420,7200,8640];
  const tokenData=tokenSeeds.map(([ticker,emoji],index)=>({
    ticker,emoji,gain:gainValues[index],minutesAgo:createdOffsets[index],
    hue:(index*53+190)%360
  }));
  window.solforgeExampleTokens=tokenData;

  const reviewedTopics=[
    'The token preview makes the project easy to understand.',
    'I like how the creator form stays focused on the essentials.',
    'The workspace navigation feels calm and predictable.',
    'The layout makes it easy to revisit an unfinished idea.',
    'The portfolio cards keep everything neatly organized.',
    'The authority settings are explained in straightforward language.',
    'The pool allocation planner looks clean and practical.',
    'I found the token naming section pleasantly simple.',
    'The dark theme is comfortable even during longer sessions.',
    'The project overview is refreshingly uncluttered.',
    'Everything feels more coherent when the tools live together.',
    'The live preview is the detail I notice first.',
    'The typography helps me find the important controls quickly.',
    'It is nice to see the full token configuration at a glance.',
    'The responsive layout works well for quick check-ins.',
    'The token icon uploader fits naturally into the workflow.',
    'The small navigation details make the interface feel polished.',
    'I appreciate the clear labels across the forms.',
    'The visual hierarchy makes longer forms less intimidating.',
    'The liquidity calculation panel is laid out thoughtfully.'
  ];
  const reviewedClosers=[
    'The flow feels easy to follow.',
    'This is the sort of clarity I look for.',
    'The little details add up.',
    'Nothing distracts from the task.',
    'It makes comparing ideas much simpler.',
    'I would keep that interaction exactly as it is.',
    'The sections fit together neatly.',
    'It is a clean starting point for a project.',
    'The spacing and contrast are especially nice.',
    'That saves me several unnecessary clicks.',
    'I can find my way around without a tutorial.',
    'The interface feels considered rather than crowded.',
    'Everything reads clearly on the first pass.',
    'The experience feels surprisingly lightweight.',
    'It is easy to see what comes next.',
    'The layout is my favorite part.',
    'It gives each action just enough room.',
    'There is a nice balance of detail and simplicity.',
    'The text labels actually help.',
    'I can imagine using this for a class project.',
    'It helps keep creative work in one place.',
    'The visual feedback makes sense to me.',
    'The design stays consistent throughout.',
    'It is a much tidier way to explore token ideas.',
    'I like having the essentials up front.'
  ];
  const firstNames=['Nova','Pixel','Orbit','Violet','Echo','Mochi','Prism','Lunar','Mellow','Sage','Dusk','Comet','Rune','Fable','Atlas','Kite','Quartz','Pico','Nimbus','Aster'];
  const lastNames=['Fox','Node','Wave','Mint','Spark','Byte','Loop','Bloom','Craft','Pulse','Studio','Lab','Field','Trail','Cloud','Dot','Frame','Line','Grid','Sky','Rune','Mode','Bird','Glow','Path'];
  // 20 × 25 = exactly 500 individually generated illustrative comments.
  const sampleReviews=[];
  for(let a=0;a<reviewedTopics.length;a++){
    for(let b=0;b<reviewedClosers.length;b++){
      const id=a*reviewedClosers.length+b+1;
      sampleReviews.push({
        id,
        text:`${reviewedTopics[a]} ${reviewedClosers[b]}`,
        name:`${firstNames[a]}${lastNames[b]}`,
        initials:firstNames[a][0]+lastNames[b][0],
        color:`hsl(${(a*19+b*47+225)%360} 44% 44%)`
      });
    }
  }
  window.solforgeExampleReviews=sampleReviews;
  const escapeText=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function timeAgo(m){
    if(m<60)return `${m}m ago`;
    if(m<1440)return `${Math.floor(m/60)}h ago`;
    return `${Math.floor(m/1440)}d ago`;
  }
  const compactView=()=>window.matchMedia&&window.matchMedia('(max-width: 800px)').matches;
  function tokenCards(data){
    return data.map(x=>`<div class="ticker-pill" title="Illustrative token · not a live market quote">
      <span class="ticker-avatar" style="--pill-accent:hsl(${x.hue} 57% 31%)">${x.emoji}</span>
      <span class="ticker-symbol">$${x.ticker}</span><span class="ticker-time">${timeAgo(x.minutesAgo)}</span>
      <span class="ticker-gain">+${x.gain}%</span>
    </div>`).join('');
  }
  function setupTicker(){
    const track=document.getElementById('tokenTickerTrack');if(!track)return;
    const compact=compactView();
    const perCycle=compact?12:tokenData.length;
    let offset=0;
    function fill(){
      // On compact screens rotate through the same 50 illustrative token examples,
      // using just 24 cards instead of 100 animated nodes at once.
      const set=Array.from({length:perCycle},(_,i)=>tokenData[(offset+i)%tokenData.length]);
      const group=document.createElement('div');group.className='ticker-group';
      group.innerHTML=tokenCards(set);
      const clone=group.cloneNode(true);clone.setAttribute('aria-hidden','true');
      track.replaceChildren(group,clone);
    }
    fill();
    if(compact){
      track.classList.add('ticker-track-compact');
      if('IntersectionObserver' in window){
        const observer=new IntersectionObserver(entries=>track.classList.toggle('is-inview',Boolean(entries[0]?.isIntersecting)),{rootMargin:'120px'});
        observer.observe(track.closest('.activity-ticker')||track);
        window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
      } else track.classList.add('is-inview');
      track.addEventListener('animationiteration',()=>{
        if(document.hidden)return;
        offset=(offset+perCycle)%tokenData.length;
        fill();
      });
    }
  }

  let reviewCursor=0;
  const nextReview=()=>sampleReviews[((reviewCursor++)*73+31)%sampleReviews.length];
  const reviewHtml=review=>`<article class="review-card" aria-label="Fictional creator quote ${review.id}">
    <p class="review-quote">“${escapeText(review.text)}”</p>
    <div class="review-bottom"><span class="review-avatar" style="--avatar-color:${review.color}">${escapeText(review.initials)}</span>
      <div class="review-person"><strong>${escapeText(review.name)}</strong><small>Illustrative quote · #${String(review.id).padStart(3,'0')}</small></div>
    </div>
  </article>`;
  const makeReviewCard=()=>{
    const wrapper=document.createElement('div');wrapper.innerHTML=reviewHtml(nextReview());
    return wrapper.firstElementChild;
  };
  function setupWall(){
    const tracks=[document.getElementById('reviewTrackA'),document.getElementById('reviewTrackB')];
    if(tracks.some(x=>!x))return;
    const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(compactView()){
      // GPU-friendly native CSS marquee on phones. No permanent JS animation
      // loop, no DOM mutations per frame, and fewer painted review cards.
      tracks.forEach((track,index)=>{
        const group=document.createElement('div');group.className='review-group';
        for(let i=0;i<7;i++)group.append(makeReviewCard());
        let clone=group.cloneNode(true);clone.setAttribute('aria-hidden','true');
        track.replaceChildren(group,clone);
        track.classList.add('review-track-compact');
        if(index===1)track.classList.add('is-reverse');
        if(reduced)track.classList.add('is-still');
        if('IntersectionObserver' in window){
          const observer=new IntersectionObserver(entries=>track.classList.toggle('is-inview',Boolean(entries[0]?.isIntersecting)),{rootMargin:'100px'});
          observer.observe(track.closest('.creator-wall')||track);
          window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
        } else track.classList.add('is-inview');
        track.addEventListener('animationiteration',()=>{
          if(document.hidden)return;
          for(const card of [...group.children])card.replaceWith(makeReviewCard());
          const newClone=group.cloneNode(true);newClone.setAttribute('aria-hidden','true');
          clone.replaceWith(newClone);clone=newClone;
        });
      });
      return;
    }
    const states=tracks.map((track,index)=>{
      for(let i=0;i<12;i++)track.append(makeReviewCard());
      const firstCard=track.firstElementChild;
      const cardWidth=firstCard.getBoundingClientRect().width;
      const gap=parseFloat(getComputedStyle(track).gap)||16;
      const step=cardWidth+gap;
      const backward=index===1;
      return {track,backward,step,offset:backward?-step:0,speed:backward?0.033:0.039};
    });
    states.forEach(s=>s.track.style.transform=`translate3d(${s.offset}px,0,0)`);
    if(reduced)return;
    let prev=performance.now();
    let frame=0;
    let visible=true;
    const wall=document.querySelector('.creator-wall');
    if('IntersectionObserver' in window&&wall){
      const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;},{rootMargin:'120px'});
      observer.observe(wall);
      window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
    }
    const draw=(now)=>{
      const dt=Math.min(now-prev,64);prev=now;
      if(!document.hidden&&visible){
        for(const s of states){
          if(s.track.closest('.wall-row')?.matches(':hover'))continue;
          s.offset+=dt*s.speed*(s.backward?1:-1);
          if(s.backward){
            while(s.offset>=0){
              s.track.prepend(makeReviewCard());s.track.lastElementChild.remove();s.offset-=s.step;
            }
          }else{
            while(s.offset<=-s.step){
              s.track.firstElementChild.remove();s.track.append(makeReviewCard());s.offset+=s.step;
            }
          }
          s.track.style.transform=`translate3d(${s.offset.toFixed(2)}px,0,0)`;
        }
      }
      frame=requestAnimationFrame(draw);
    };
    frame=requestAnimationFrame(draw);
    window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
  }
  setupTicker();
  setupWall();
})();
