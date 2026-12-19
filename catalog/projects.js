'use strict';

function projectCarousel(deck){
  const ring=one('.turntable'),canvas=ring.querySelector('canvas');
  const covers=all('.panel'),filters=all('[data-loop-filter]');
  const caption=one('.deck-text'),title=caption.querySelector('a');
  const prev=one('.backward'),next=one('.forward');
  const number=n=>String(n).padStart(2,'0');
  const clamp=(value,limit)=>Math.max(-limit,Math.min(limit,value));
  const wrap=(n,length)=>((n%length)+length)%length;
  let panels=[],size=0,category='',current=null;
  let width,height,frameWidth,stride,curve,render;
  let position=0,target=0,frame=0,lastTime=0,snapTimer=0;
  let drag=null,wheelStart=null,blockClick=false;

  function remember(){
    if(location.protocol==='file:')return;
    const state=new URLSearchParams({slide:current.dataset.slug});
    if(category)state.set('loop',category);
    history.replaceState(null,'','?'+state);
  }

  function focusProject(panel){
    const former=current;
    current=panel;
    const {title:name,area,date}=panel.dataset;
    const index=panels.indexOf(panel);
    // Load the neighbors before a fast gesture brings them into view.
    for(const offset of [-2,-1,0,1,2]){
      const img=panels[wrap(index+offset,panels.length)].querySelector('img');
      if(img)img.loading='eager';
    }
    panel.tabIndex=0;
    panel.setAttribute('aria-current','true');
    title.href=panel.href;
    title.querySelector('span').textContent=name;
    caption.querySelector('p span').textContent=area;
    caption.querySelector('time').textContent=date;
    one('.deck-browse b').textContent=number(index%size+1);
    if(former){
      if(document.activeElement===former)panel.focus({preventScroll:true});
      former.tabIndex=-1;
      former.removeAttribute('aria-current');
      if(!reduced.matches){
        caption.getAnimations().forEach(animation=>animation.cancel());
        caption.animate([{opacity:.08,translate:'0 7px'},{opacity:1,translate:'0 0'}],
          {duration:270,easing:'ease-out'});
      }
    }
  }

  // Position is continuous, including at the join between the last and
  // first projects. Only the lookup into the list wraps around.
  function paint(){
    if(!width)return;
    const center=Math.round(position),visible=[];
    const count=panels.length;
    for(const [i,panel] of panels.entries()){
      const d=wrap(i-position+count/2,count)-count/2;
      const x=d*stride;
      panel.hidden=Math.abs(x)>(width+frameWidth)/2+1;
      if(panel.hidden)continue;
      const action=i===wrap(center,count)?'Open ':'Show ';
      const label=action+panel.dataset.title;
      if(panel.getAttribute('aria-label')!==label)panel.setAttribute('aria-label',label);
      panel.style.transform=`translate3d(calc(-50% + ${x}px),0,0)`;
      visible.push({media:panel.firstElementChild,x:.5+x/width,y:.5,
        width:frameWidth/width,height:1/1.34,focus:[.5,.5],dim:1});
    }
    const panel=panels[wrap(center,count)];
    if(panel!==current)focusProject(panel);
    let curved=false;
    if(location.protocol!=='file:'&&render!==null&&visible.every(f=>f.media instanceof HTMLImageElement)){
      try{
        render??=projectStrip(canvas,true);
        curved=render?.(visible,curve,width,height)||false;
      }catch{render=null}
    }
    ring.classList.toggle('curved',curved);
    canvas.hidden=!curved;
  }

  function measure(){
    width=ring.clientWidth;
    height=ring.clientHeight;
    frameWidth=(current||panels[0]).getBoundingClientRect().width;
    stride=frameWidth*1.044;
    curve=width<600 ? .21 : .32;
    // Keep the same curved silhouette when previewing via file://, loading
    // an image, using a typographic cover or running without WebGL.
    const upper=[],lower=[];
    for(let i=0;i<=48;i++){
      const x=i/48,y=50*(1-(1+curve*(2*x-1)**2)/1.34);
      upper.push(`${100*x}% ${y}%`);
      lower.unshift(`${100*x}% ${100-y}%`);
    }
    ring.style.clipPath='polygon('+[...upper,...lower].join(',')+')';
    paint();
  }

  function stop(){
    cancelAnimationFrame(frame);
    clearTimeout(snapTimer);
    frame=0;
    wheelStart=null;
  }
  function tick(time){
    const dt=Math.max(1,Math.min(50,time-lastTime));
    lastTime=time;
    position+=(target-position)*(1-Math.exp(-dt/(wheelStart===null?100:68)));
    if(Math.abs(position-target)<.00045)position=target;
    paint();
    frame=position===target?0:requestAnimationFrame(tick);
    if(!frame&&wheelStart===null)remember();
  }
  function move(to){
    target=to;
    if(reduced.matches){
      position=target;
      paint();
      if(wheelStart===null)remember();
    }else if(!frame){
      lastTime=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  function settle(origin,to){
    const distance=to-origin;
    return Math.abs(distance)>.22&&Math.abs(distance)<.5?origin+Math.sign(distance):Math.round(to);
  }
  function step(delta){
    if(size<2||drag)return;
    stop();
    move(Math.round(target)+delta);
  }

  function select(area,slug){
    stop();
    drag=null;
    ring.classList.remove('dragging');
    category=area;
    for(const b of filters)b.setAttribute('aria-pressed',b.dataset.loopFilter===area);
    for(const copy of panels.slice(size))copy.remove();
    for(const cover of covers){
      cover.hidden=true;
      cover.tabIndex=-1;
      cover.removeAttribute('aria-current');
    }
    panels=covers.filter(p=>!area||p.dataset.area===area);
    size=panels.length;
    // In a pair the same neighboring project must be visible on both sides.
    if(size===2){
      const copies=panels.map(p=>p.cloneNode(true));
      ring.append(...copies);
      panels.push(...copies);
    }
    for(const p of panels){
      p.search=area?'?'+new URLSearchParams({loop:area}):'';
      const img=p.querySelector('img');
      if(img)img.onload=paint;
    }
    one('.deck-browse').hidden=size===1;
    one('.deck-browse .total').textContent=number(size);
    position=target=Math.max(0,panels.findIndex(p=>p.dataset.slug===slug));
    current=null;
    panels[position].hidden=false;
    measure();
  }
  for(const filter of filters)filter.onclick=()=>{
    if(category===filter.dataset.loopFilter)return;
    select(filter.dataset.loopFilter,current.dataset.slug);
    remember();
    if(!reduced.matches)ring.animate([{opacity:.22},{opacity:1}],{duration:370,easing:'ease-out'});
  };

  prev.onclick=()=>step(-1);
  next.onclick=()=>step(1);
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||drag)return;
    const direction={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
    if(direction){e.preventDefault();step(direction)}
  });

  // Both axes feed the same strip. Trackpad deltas accumulate freely until
  // a short pause, when the closest frame eases the last distance to center.
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||drag||size<2)return;
    const raw=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(!raw)return;
    e.preventDefault();
    const px=raw*(e.deltaMode===1?32:e.deltaMode===2?360:1);
    if(wheelStart===null)wheelStart=Math.round(target);
    if(!reduced.matches)move(target+clamp(px/345,.94));
    else if(target===wheelStart)move(target+Math.sign(px));
    clearTimeout(snapTimer);
    snapTimer=setTimeout(()=>{
      const end=settle(wheelStart,target);
      wheelStart=null;
      move(end);
    },145);
  },{passive:false});

  deck.addEventListener('click',e=>{
    if(blockClick&&e.detail){e.preventDefault();return}
    const panel=e.target.closest('.panel');
    if(!panel&&!title.contains(e.target))return;
    if(!panel||panel===current){remember();return}
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    stop();
    move(Math.round(position)+Math.sign(panel.getBoundingClientRect().left-(width-frameWidth)/2));
  });
  deck.addEventListener('dragstart',e=>e.preventDefault());
  deck.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    blockClick=false;
    if(size<2||e.target.closest('button,.to-index,.deck-text'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:position,delta:0};
  });
  window.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
    if(!drag.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
      drag.axis=Math.abs(dx)>=Math.abs(dy)?'x':'y';
      drag.origin=position;
      stop();
      blockClick=true;
      deck.setPointerCapture(e.pointerId);
      ring.classList.add('dragging');
    }
    drag.delta=drag.axis==='x'?dx/stride:dy/Math.min(stride,height);
    if(!reduced.matches){
      position=drag.origin+drag.delta;
      paint();
    }
  });
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {axis,origin,delta}=drag;
    drag=null;
    ring.classList.remove('dragging');
    if(axis)move(settle(Math.round(origin),origin+delta));
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  reduced.addEventListener('change',()=>{stop();move(Math.round(target))});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();render=null;paint()});
  canvas.addEventListener('webglcontextrestored',()=>{render=undefined;paint()});
  select(filters.find(b=>b.dataset.loopFilter===params.get('loop'))?.dataset.loopFilter||'',params.get('slide'));
  new ResizeObserver(measure).observe(ring);
}

const deck=one('#carousel');
if(deck){
  const indexView=['list','grid'].includes(params.get('view'))||['q','area','year'].some(k=>params.has(k));
  if(indexView)one('.to-deck').hidden=false;
  else{
    catalog.hidden=true;
    deck.hidden=false;
    document.body.classList.add('show-gallery');
    projectCarousel(deck);
  }
}
