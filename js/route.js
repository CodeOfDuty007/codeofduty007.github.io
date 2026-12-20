/* Routes are addressable and operable by keyboard, wheel, touch and pointer. */
(() => {
  'use strict';
  const $=q=>document.querySelector(q);
  const all=q=>Array.from(document.querySelectorAll(q));
  if (!window.TrailScenery || !window.TrailAthlete || typeof HTMLDialogElement==='undefined' ||
      !HTMLDialogElement.prototype.showModal || !$('#valley').getContext('2d',{alpha:false})) return;
  const sections=all('.stage');
  const pins=all('.pin');
  const names=pins.map(el=>el.dataset.name),slugs=pins.map(el=>el.dataset.slug);
  const panels=pins.map(el=>el.dataset.panel),km=pins.map(el=>Number(el.dataset.km));
  const last=km.length-1;
  if(sections.length!==pins.length)return;
  const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)');
  const profile=$('.profile'), screen=$('.course');
  const avatar=$('.character'), status=$('#announce');
  const motion=$('.motion'),sound=$('.sound');
  const rideButtons=all('[data-mode]'),swap=$('.change-gait');
  const journal=$('#panel-journal'),tabs=all('#panel-journal [data-tab]');
  const tabKeys=tabs.map(el=>el.dataset.tab);
  let currentPage='interests';
  function setPage(page,focus=false,write=true){
    currentPage=tabKeys.includes(page)?page:tabKeys[0];
    for(const tab of tabs){
      const active=tab.dataset.tab===currentPage;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
      if(focus&&active)tab.focus({preventScroll:true});
    }
    journal.scrollTop=0;
    if(write&&panel===journal)tellLocation(current,'journal',true);
    if(panel===journal)document.title=tabs[tabKeys.indexOf(currentPage)].textContent+' · Nikhil Khurana';
  }
  for(const tab of tabs){
    tab.addEventListener('click',()=>setPage(tab.dataset.tab,true));
    tab.addEventListener('keydown',e=>{
      const i=tabKeys.indexOf(tab.dataset.tab),n=tabs.length;
      const keys={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1};
      if(!Object.hasOwn(keys,e.key)||e.ctrlKey||e.metaKey||e.altKey)return;
      e.preventDefault();setPage(tabKeys[keys[e.key]],true);
    });
  }
  for(const link of all('[data-page-link]')){
    link.addEventListener('click',()=>setPage(link.dataset.pageLink,true));
  }
  const previous=$('.previous'), next=$('.next');
  const scene=new TrailScenery($('#valley'),$('#trail'),redraw,assetError);
  const audio=window.TrailSound;
  if(!audio)sound.hidden=true;
  let current=0,shown=-1,progress=0,run=false,autoMode=true;
  let paused=prefersReduced.matches,panel=null,opener=null;
  let move=null,gesture=null,frame=0,then=0,mouseX=0,mouseY=0;
  let lastPos=0,energy=0,transition=null,arrived=true,warmId=0;
  let meterValue='',actorBox='',wheelTotal=0,lastWheel=-5000,wheelLatched=false,wheelDirection=0;
  function warmNeighbors(i){
    const id=++warmId;
    const jobs=[i+1,i-1].filter(n=>n>=0&&n<=last);
    function warm(){
      if(id!==warmId||document.hidden||gesture||move||!jobs.length)return;
      const n=jobs.shift();
      scene.warm(n);
      if(jobs.length)schedule();
    }
    function schedule(){
      if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:900});
      else setTimeout(warm,290);
    }
    schedule();
  }
  function endTransition(){
    if(transition){transition.cancel();transition=null;}
  }
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const curve=t=>t*t*(3-2*t);
  const positionKm=p=>mix(km[Math.floor(p)],km[Math.ceil(p)],p%1);
  function setLabel(button,label){
    button.setAttribute('aria-label',label);button.title=label;
  }
  function assetError(name){
    if(name==='trail'||name.startsWith('range-'))document.documentElement.classList.remove('ready');
  }
  function setMode(r,manual=false){
    if(manual)autoMode=false;
    run=r;
    for(const button of rideButtons)
      button.setAttribute('aria-pressed',String((button.dataset.mode==='run')===run));
    setLabel(avatar,run?'Switch to cycling':'Switch to running');
    $('.start-button span').textContent=run?'Start the run':'Start the ride';
    swap.querySelector('span').textContent=run?'Ride instead':'Run instead';
    swap.classList.toggle('on-foot',run);
    if(manual){
      status.textContent=run?'Now running.':'Now cycling.';
      if(audio)audio.cue(run?3:1);
    }
    redraw();
  }
  function setMotion(flag){
    paused=flag;
    setLabel(motion,flag?'Play animation':'Pause animation');
    motion.setAttribute('aria-pressed',String(flag));
    screen.classList.toggle('paused',flag);
    if(flag){
      endTransition();
      if(move){
        move=null;progress=current;applyStop(current,true);
        screen.classList.remove('traveling');arrived=true;
      }
      mouseX=mouseY=0;
    }
    then=0;redraw();
  }
  function applyStop(i,immediate=false) {
    if(immediate)endTransition();
    if(shown===i)return;
    const old=sections[shown],stage=sections[i],focusOnOld=old?.contains(document.activeElement);
    if(transition)transition.cancel();
    if(old)old.hidden=true;
    stage.hidden=false;
    shown=i;
    screen.classList.toggle('away',i!==0);
    if(!immediate&&!paused&&stage.animate){
      transition=stage.animate([
        {transform:'translate3d(0,16px,0)',opacity:0},
        {transform:'translate3d(0,0,0)',opacity:1}
      ],{duration:420,easing:'cubic-bezier(.19,.75,.29,1)'});
    }
    if(focusOnOld)stage.querySelector('h1,h2').focus({preventScroll:true});
    if(autoMode)setMode(km[i]>=28);
    pins.forEach((pin,n)=>{
      if(i===n)pin.setAttribute('aria-current','step');
      else pin.removeAttribute('aria-current');
      pin.classList.toggle('past',n<i);
    });
    for(const pick of all('.map-point')){
      if(+pick.dataset.go===i)pick.setAttribute('aria-current','step');
      else pick.removeAttribute('aria-current');
    }
    previous.disabled=i===0;
    setLabel(previous,i?'Previous stop, '+names[i-1]:'At the trailhead');
    setLabel(next,i===last?'Restart at the trailhead':'Next stop, '+names[i+1]);
    next.classList.toggle('restart',i===last);
    status.textContent=names[i]+', '+km[i]+' kilometres. '+(run?'Running.':'Cycling.');
    document.title=(i?names[i]+' · ':'')+'Nikhil Khurana — iOS & macOS Developer';
  }
  function tellLocation(i,detail='',replace=false){
    const path=detail==='map'?'map':
      detail==='journal'&&slugs[i]!==currentPage?'journal/'+currentPage:
      slugs[i]+(detail?'/details':'');
    const hash='#'+path;
    if(hash!==location.hash){
      try{history[replace?'replaceState':'pushState']({i,detail,local:!replace||!!history.state?.local},'',hash);}
      catch{ /* The navigation remains available when opened without a history API. */ }
    }
  }
  function travelTo(value,write=true,instant=false){
    const i=clamp(value,0,last);
    const replace=!!panel;
    if(replace)closePanel(false);
    if(write)tellLocation(i,'',replace);
    if(i===current&&move&&!instant)return;
    scene.prepare(i);
    if(i!==current)arrived=false;
    current=i;
    const distance=Math.abs(i-progress);
    if(paused||instant||distance<.025){
      progress=i;move=null;applyStop(i,true);
      screen.classList.remove('traveling');
      arrived=true;
      warmNeighbors(current);
    }else{
      move={from:progress,to:i,start:performance.now(),duration:Math.min(1900,510+590*Math.sqrt(distance))};
      screen.classList.add('traveling');
      if(shown!==i) {
        const previousStage=sections[shown];
        if(transition)transition.cancel();
        if(previousStage?.animate)transition=previousStage.animate(
          [{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-13px)'}],
          {duration:205,fill:'forwards',easing:'ease-in'});
      } else if(transition){transition.cancel();transition=null;}
    }
    redraw();
  }
  function updateMeter(p) {
    const value=positionKm(p);
    const display=value.toFixed(1);
    if(meterValue!==display){
      meterValue=display;$('#km').textContent=display;
      $('#bar').setAttribute('width',String(profileX(p)*1000));
    }
    const [left,top,bottom,half]=scene.actorBounds;
    const box=[left-half,top,2*half,bottom-top].map(n=>(100*n).toFixed(2)+'%');
    const signature=box.join(' ');
    if(actorBox!==signature){
      actorBox=signature;
      avatar.style.left=box[0];avatar.style.top=box[1];
      avatar.style.width=box[2];avatar.style.height=box[3];
    }
  }
  function redraw(){
    if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    const dt=!then||paused||panel?0:clamp((now-then)*.001,0,.08);then=now;
    if(move){
      const t=clamp((now-move.start)/move.duration);
      progress=mix(move.from,move.to,curve(t));
      if(t>=.38)applyStop(current);
      if(t>=1){
        progress=current;move=null;screen.classList.remove('traveling');
        if(!arrived&&audio)audio.cue(current);
        arrived=true;
        warmNeighbors(current);
      }
    }
    progress=clamp(progress,0,last);
    const speed=dt?Math.min(1,Math.abs(progress-lastPos)/dt):0;
    energy=paused?0:mix(energy,speed,Math.min(1,dt*8));lastPos=progress;
    scene.render(progress,dt,energy,mouseX,mouseY,run,paused);
    updateMeter(progress);
    if(audio)audio.update(scene.run,energy,progress,paused||!!panel,scene.phase);
    if(!paused&&!panel&&!document.hidden&&document.documentElement.classList.contains('ready'))redraw();
  }
  // At narrow widths, ease the profile toward evenly spaced stops so the
  // nearest two dots remain separate touch targets. Remap both the drawing
  // and pointer coordinates, keeping distance readouts in real course units.
  const graph=$('.elevation').getAttribute('d');
  const distances=km.map(d=>d/km[last]);
  let positions=distances;
  function indexAt(values,frac){
    const n=clamp(frac),i=values.findIndex(x=>x>=n);
    return i<=0?0:i-1+(n-values[i-1])/(values[i]-values[i-1]);
  }
  function profileX(p){return mix(positions[Math.floor(p)],positions[Math.ceil(p)],p%1);}
  function layoutProfile(){
    const width=profile.getBoundingClientRect().width;
    const blend=clamp((24.5/Math.max(1,width)-.08)/(1/last-.08));
    positions=distances.map((frac,i)=>mix(frac,i/last,blend));
    pins.forEach((pin,i)=>pin.style.setProperty('--x',(positions[i]*100)+'%'));
    const line=blend===0?graph:graph.replace(/([\d.]+),/g,(_,x)=>
      (profileX(indexAt(distances,Number(x)*.001))*1000).toFixed(2)+',');
    for(const node of all('.profile .elevation'))node.setAttribute('d',line);
    $('.elevation-fill').setAttribute('d',line+' V80H0Z');
    meterValue='';redraw();
  }
  function choosePoint(frac){return indexAt(positions,frac);}
  function resetPreview(){pins.forEach(b=>b.classList.remove('preview'));}
  function previewPoint(x){
    const rect=profile.getBoundingClientRect();
    progress=choosePoint((x-rect.x)/rect.width);
    const best=Math.round(progress);
    scene.prepare(best);
    pins.forEach((b,i)=>b.classList.toggle('preview',i===best));
    redraw();
  }
  // Press or drag anywhere on the elevation profile. A swipe over the scenery
  // tracks the visitor's finger. Taps on the athlete switch the gait.
  let blockClickUntil=0;
  screen.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||panel)return;
    const onProfile=profile.contains(e.target);
    const onAction=e.pointerType!=='mouse'&&e.target.closest('.stage .actions');
    if(!onProfile&&!onAction&&!avatar.contains(e.target)&&e.target.closest('button,a,header,.dashboard'))return;
    gesture={x:e.clientX,y:e.clientY,at:progress,id:e.pointerId,profile:onProfile,moved:false};
    if(onProfile&&!e.target.closest('button')){
      gesture.moved=true;move=null;previewPoint(e.clientX);
      screen.setPointerCapture(e.pointerId);
    }
  });
  screen.addEventListener('pointermove',e=>{
    if(panel)return;
    if(!gesture){
      if(e.pointerType==='mouse'&&!paused){
        mouseX=2*(e.clientX/innerWidth-.5);mouseY=2*(e.clientY/innerHeight-.5);
      }
      return;
    }
    const g=gesture;
    if(g.id!==e.pointerId)return;
    const dx=g.x-e.clientX,dy=g.y-e.clientY;
    if(!g.moved&&Math.hypot(dx,dy)<8)return;
    if(!g.moved)screen.setPointerCapture(e.pointerId);
    g.moved=true;move=null;
    if(transition){transition.cancel();transition=null;}
    screen.classList.add('dragging');
    if(g.profile){previewPoint(e.clientX);return;}
    const amount=Math.abs(dx)>Math.abs(dy)?dx/(innerWidth*.45):dy/(innerHeight*.4);
    g.amount=clamp(amount,-1,1);
    progress=clamp(g.at+g.amount,0,last);
    if(!paused)redraw();
  });
  function finishGesture(e,cancelled=false){
    if(!gesture||e.pointerId!==gesture.id)return;
    const g=gesture;gesture=null;
    if(!g.moved)return;
    blockClickUntil=performance.now()+160;
    screen.classList.remove('dragging');
    resetPreview();
    const idx=cancelled?current:g.profile?Math.round(progress):
      (Math.abs(g.amount)>.135?Math.round(g.at)+Math.sign(g.amount):Math.round(g.at));
    travelTo(clamp(idx,0,last));
  }
  screen.addEventListener('pointerup',e=>finishGesture(e));
  screen.addEventListener('pointercancel',e=>finishGesture(e,true));
  screen.addEventListener('pointerleave',()=>{mouseX=mouseY=0;});
  screen.addEventListener('click',e=>{
    if(performance.now()<blockClickUntil&&e.detail&&
        (profile.contains(e.target)||avatar.contains(e.target)||e.target.closest('.stage .actions'))){
      e.preventDefault();e.stopImmediatePropagation();
    }
  },true);

  // A trackpad can keep sending inertial events for well over a second.
  // Latch the gesture until it stops or the visitor reverses direction.
  window.addEventListener('wheel',e=>{
    if(panel||e.ctrlKey||e.metaKey||gesture||!document.documentElement.classList.contains('ready'))return;
    e.preventDefault();
    const now=performance.now(),delta=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    const amount=delta*(e.deltaMode===1?26:e.deltaMode===2?400:1);
    if(Math.abs(amount)<.75)return;
    const direction=Math.sign(amount),gap=now-lastWheel;
    lastWheel=now;
    if(gap>178||(direction!==wheelDirection&&Math.abs(amount)>=3)){
      wheelLatched=false;wheelTotal=0;
    }
    if(wheelLatched)return;
    wheelDirection=direction;
    wheelTotal+=amount;
    if(Math.abs(wheelTotal)>=32){
      const nextStop=clamp(current+direction,0,last);
      wheelLatched=true;wheelTotal=0;
      if(nextStop!==current)travelTo(nextStop);
    }
  },{passive:false});
  document.addEventListener('keydown',e=>{
    if(panel||e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||!document.documentElement.classList.contains('ready'))return;
    if(e.key===' '&&e.target.closest('button,a,input,select'))return;
    const keys={ArrowRight:current+1,ArrowDown:current+1,PageDown:current+1,' ':current+1,
      ArrowLeft:current-1,ArrowUp:current-1,PageUp:current-1,Home:0,End:last};
    if(Object.prototype.hasOwnProperty.call(keys,e.key)){
      e.preventDefault();
      if(!e.repeat)travelTo(keys[e.key]);
    }
  });
  for(const link of all('[data-go]')){
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(link.dataset.gait)setMode(link.dataset.gait==='run',true);
      travelTo(+link.dataset.go);
    });
  }
  for(const button of rideButtons)button.addEventListener('click',()=>setMode(button.dataset.mode==='run',true));
  avatar.addEventListener('click',()=>setMode(!run,true));
  swap.addEventListener('click',()=>setMode(!run,true));
  previous.addEventListener('click',()=>travelTo(current-1));
  next.addEventListener('click',()=>travelTo(current===last?0:current+1));
  motion.addEventListener('click',()=>setMotion(!paused));
  sound.addEventListener('click',async()=>{
    if(!audio||sound.hasAttribute('aria-busy'))return;
    sound.setAttribute('aria-busy','true');
    const enabled=await audio.toggle();
    sound.removeAttribute('aria-busy');
    if(enabled===null){
      setLabel(sound,'Audio unavailable. Try again');
      status.textContent='Trail sounds are unavailable on this device.';
      sound.classList.add('unavailable');
      setTimeout(()=>sound.classList.remove('unavailable'),2850);
      return;
    }
    sound.classList.remove('unavailable');
    sound.setAttribute('aria-pressed',String(enabled));
    setLabel(sound,enabled?'Mute trail sounds':'Enable trail sounds');
    status.textContent=enabled?'Trail sounds on.':'Trail sounds off.';
    redraw();
  });
  function showPanel(id,from,write=true,page=null) {
    const dialog=document.getElementById('panel-'+id);
    if(!dialog||dialog===panel)return;
    if(panel)closePanel(false);
    if(move){
      const owner=from?.closest('.stage');
      if(owner)current=+owner.dataset.stop;
      move=null;progress=current;applyStop(current,true);
      screen.classList.remove('traveling');arrived=true;
    }
    opener=from||sections[current].querySelector('[data-open="'+id+'"]')||$('[data-open="'+id+'"]');
    panel=dialog;
    if(dialog===journal)setPage(page||from?.dataset.page||slugs[current],false,false);
    if(write)tellLocation(current,id);
    if(id==='map'){
      const label=$('#map-current');
      if(label)label.textContent=km[current]+' km · '+names[current];
    }
    dialog.showModal();
    if(dialog===journal)tabs[tabKeys.indexOf(currentPage)].focus({preventScroll:true});
    dialog.scrollTop=0;
    redraw();
  }
  function closePanel(update=true) {
    if(!panel)return;
    const was=panel;
    if(was===journal)document.title=(current?names[current]+' · ':'')+'Nikhil Khurana — iOS & macOS Developer';
    panel=null;
    if(was.open)was.close();
    if(update){
      if(history.state?.local&&history.state?.detail)history.back();
      else {
        try {history.replaceState({i:current},'','#'+slugs[current]);}catch{}
      }
    }
    const prev=opener;opener=null;
    if(prev)prev.focus({preventScroll:true});
    then=0;redraw();
  }
  for(const button of all('[data-open]')){
    button.addEventListener('click',()=>showPanel(button.dataset.open,button));
  }
  for(const dialog of all('dialog')){
    dialog.addEventListener('cancel',e=>{e.preventDefault();closePanel();});
    dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('.close'))closePanel();});
  }
  function syncLocation(){
    const [key,extra]=location.hash.slice(1).split('/');
    closePanel(false);
    const idx=key==='map'||key==='journal'?(history.state?.i??Math.max(0,slugs.indexOf(extra))):
      key==='about'?1:key==='work'?slugs.indexOf('zest'):Math.max(0,slugs.indexOf(key));
    travelTo(idx,false,true);
    if(key==='map')showPanel('map',null,false);
    else if(key==='journal')showPanel('journal',null,false,extra);
    else if((extra==='details'||key==='about')&&panels[idx])showPanel(panels[idx],null,false);
  }
  window.addEventListener('popstate',syncLocation);
  window.addEventListener('hashchange',()=>{
    if(slugs.includes(location.hash.slice(1))&&current!==slugs.indexOf(location.hash.slice(1)))syncLocation();
  });
  window.addEventListener('resize',()=>{scene.resize();layoutProfile();});
  if('ResizeObserver' in window)new ResizeObserver(layoutProfile).observe(profile);
  document.addEventListener('visibilitychange',()=>{
    then=0;
    if(audio)audio.suspend(document.hidden);
    if(!document.hidden)redraw();
  });
  prefersReduced.addEventListener?.('change',e=>setMotion(e.matches));
  document.documentElement.classList.add('ready');
  scene.resize();layoutProfile();
  setMotion(paused);setMode(false);syncLocation();
  // Get the first frame up before fetching the rest of the route.
  window.addEventListener('load',()=>{
    const prepare=()=>{
      scene.preload();
      setTimeout(()=>warmNeighbors(current),800);
    };
    if('requestIdleCallback' in window)requestIdleCallback(prepare,{timeout:1700});
    else setTimeout(prepare,490);
  });
})();
