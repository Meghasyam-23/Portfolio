'use strict';

// The original homepage kept these sections on the opening page.
function followLegacyAnchor(){
  const hash=location.hash;
  if(['#about','#experience','#cv'].includes(hash)){
    location.replace('about/index.html'+(hash==='#about'?'':hash));
  }
}
followLegacyAnchor();
window.addEventListener('hashchange',followLegacyAnchor);

function homeMotion(){
  const opening=one('.opening'),hero=one('.hero'),photo=one('.hero img,.hero>video');
  const intro=one('.intro'),name=all('.intro h1 span'),foot=one('.herofoot');
  const work=one('#selected'),reel=one('.reel'),statement=one('.statement');
  const sky=one('.atmosphere'),advance=one('.advance'),bar=one('.nav');
  const footer=one('#contact'),contact=one('.contact');
  const tiles=all('.tile').map(link=>{
    const image=link.querySelector('img');
    return {link,caption:link.querySelector('h3'),image,heroCover:image.src===photo.src};
  });
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const blend=(a,b,t)=>a.map((value,i)=>mix(value,b[i],t));
  const opacity=(el,t)=>el.style.opacity=clamp(t).toFixed(3);
  const move=(x,y)=>'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
  const last=tiles.length-1;
  const lead=.75;
  let frame,previous,position,width,height,top,room,base,start,step,portrait;
  let resumeVideo=false;

  // One continuous route, sampled half a section apart. Each point is the
  // center of a still in the available viewport and its size relative to the
  // nearest frame. Both tails turn away from the viewer at the edges.
  const route=[
    [.493,.949,.17],[.412,.937,.214],[.306,.901,.29],[.065,.80,.43],
    [.145,.68,.69],[.316,.56,.86],[.5,.435,1],
    [.684,.31,.86],[.855,.19,.69],[.935,.085,.43],
    [.694,.074,.29],[.588,.071,.214],[.511,.082,.17]
  ];
  const upright=[
    [.774,.926,.26],[.644,.928,.31],[.466,.893,.39],[.12,.80,.415],
    [.175,.702,.56],[.305,.575,.78],[.5,.45,1],
    [.695,.312,.78],[.825,.177,.56],[.88,.079,.415],
    [.534,.06,.39],[.356,.06,.31],[.226,.063,.26]
  ];
  // Smooth tangents keep the chain moving in both directions at each turn.
  function path(t){
    const s=clamp((t+3)/6)*(route.length-1),i=Math.floor(s),f=s-i;
    const point=j=>{
      const k=Math.min(route.length-1,Math.max(0,j));
      return blend(route[k],upright[k],portrait);
    };
    const a=point(i-1),b=point(i),c=point(i+1),d=point(i+2);
    return b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+
      f*(3*(v-c[k])+d[k]-a[k]))));
  }
  function measure(){
    if(reduced.matches)return;
    width=reel.clientWidth;
    height=reel.clientHeight;
    top=bar.offsetHeight;
    room=Math.max(1,height-top-Math.max(46,height*.077));
    portrait=clamp((1.86-width/room)/1.24);
    base=Math.min(width*mix(.495,.89,portrait**2.35),room*1.13);
    reel.style.setProperty('--frame',base+'px');
    start=opening.offsetHeight;
    step=work.offsetHeight/(last+lead+1);
    // The first stop is a wide shot with all four links legible together.
    const tall=width<=height;
    const overview=tall
      ? [[.704,.305],[.298,.49],[.702,.667],[.296,.84]]
      : [[.795,.209],[.575,.392],[.355,.575],[.159,.752]];
    tiles.forEach((tile,i)=>{
      const w=tall?Math.min(width*.534,room*.432):Math.min(width*(i===last ? .243 : .273),room*.604);
      tile.overview=[...overview[i],w/base];
      tile.textWidth=tile.caption.offsetWidth;
    });
    position=window.scrollY;
    draw(position);
  }
  function draw(y){
    if(y>0&&!reel.classList.contains('ready'))reel.classList.add('ready');
    const departure=clamp(y/start);
    const time=(y-start)/step-lead;
    const zoom=ease((time+lead)/lead);
    const exit=ease(time-last);
    const roll=clamp(y/(start+step*(last+lead+1)));
    sky.style.setProperty('--x',(-9*Math.sin(roll*2*Math.PI))+'%');
    sky.style.setProperty('--y',(10*Math.cos(roll*2*Math.PI))+'%');

    // Pull the full-bleed opening away while the four frames rise behind it.
    const pull=ease(departure/.92);
    const fade=ease((departure-.46)/.34);
    hero.style.transform=departure===0?'none':move(-width*.62*pull,-height*.345*pull)
      +' perspective('+width+'px) rotateY('+pull*28+'deg) scale('+(1-.77*pull)+')';
    opacity(hero,1-fade);
    hero.style.pointerEvents=departure>.44?'none':'';
    opacity(foot,1-ease(departure/.15));
    foot.style.pointerEvents=departure>.14?'none':'';
    opacity(intro,1-ease(departure/.48));
    name[0].style.translate=(-departure*8)+'vw 0';
    name[1].style.translate=(departure*11)+'vw 0';
    photo.style.scale=1+.105*pull;
    if(movie){
      if(fade===1&&!photo.paused){photo.pause();resumeVideo=true}
      if(fade<1&&resumeVideo){resumeVideo=false;photo.play().catch(()=>{})}
    }

    const showing=ease((departure-.64)/.34)*(1-ease(zoom/.65));
    opacity(statement,showing);
    statement.style.transform=move(-width*.15*zoom,room*.13*(1-showing))+' scale('+(1-.13*zoom)+')';
    const cue=ease((departure-.78)/.22)*(1-ease((time-last)/.35));
    opacity(advance,cue);
    advance.style.pointerEvents=cue>.5?'auto':'none';
    advance.tabIndex=cue>.5?0:-1;

    // Paint back along the chain so each caption can avoid the next frame
    // without forcing any layout reads during scrolling.
    let next;
    for(let i=last;i>=0;i--){
      const {link,caption,image,overview,textWidth,heroCover}=tiles[i];
      const d=time-i;
      const enter=ease((departure-.26-i*.07)/(.71-i*.06));
      const [cx,cy,size]=blend(overview,path(d),zoom);
      const x=mix(.91-i*.074,cx,enter);
      const scale=size*(.26+.74*enter)*(1-.56*exit);
      const w=base*scale,halfH=w*9/32;
      const v=Math.max((halfH+5)/room,mix(.87+i*.069,cy,enter))-exit*(.32+.035*(last-i));
      const angle=(.5-x)*(15+zoom*18);
      const alpha=ease(enter*2)*(1-ease((time-last-.42)/.54));
      link.style.transform=move(x*width,top+v*room)+' translate(-50%,-50%) perspective('+
        (base*1.65)+'px) rotateY('+angle+'deg) scale('+scale+')';
      opacity(link,alpha);
      link.style.pointerEvents=alpha>.42?'auto':'none';
      // Shift the photograph independently inside the moving frame.
      opacity(image,1-.24*zoom*ease(Math.abs(d)-1));
      // Leave headroom for the portrait when it reappears in the reel.
      const offsetY=heroCover ? 4-2*clamp(v) : (.5-v)*7;
      image.style.transform='scale(1.105) translate('+((x-.5)*-8)+'%,'+offsetY+'%)';
      const magnify=mix(1.14,1-.12*portrait*ease((d-.5)/.5),zoom);
      const halfLabel=textWidth*scale*magnify/2;
      const center=x*width,below=v*room+halfH;
      const overlap=next?ease((below+w*.16-next.top)/(w*.05+1)):0;
      const gap=next?Math.abs(next.center-center)-next.width/2:0;
      const shift=Math.max(0,halfLabel+w*.025-gap)*overlap;
      const direction=next&&next.center>center?-1:1;
      const space=direction>0?width-center:center;
      const maxShift=Math.min(w*.47-halfLabel,space-halfLabel-5);
      const clear=ease((maxShift-shift)/(.075*w+1));
      const near=1-zoom*ease((Math.abs(d)-.96)/.27);
      const label=clear*near*ease((enter-.65)/.35)*(1-exit);
      opacity(caption,label);
      caption.style.pointerEvents=label>.3?'':'none';
      const dx=direction*Math.min(shift,Math.max(0,maxShift))/(scale||1);
      caption.style.transform='translateX('+dx+'px) scale('+magnify+')';
      next={center,width:w,top:v*room-halfH};
    }
    // The footer travels in normal document flow. Its final enlargement ends
    // at exactly the bottom, even after resizing or jumping via Contact.
    opacity(footer,ease((time-last-.15)/.65));
    contact.style.transform='scale('+(.54+.46*exit)+')';
  }

  // Follow native scrolling with a short, time-based ease. Stop scheduling
  // frames once stationary, and jump directly on history restore or resize.
  function tick(now){
    frame=0;
    const dt=now-previous<100 ? now-previous : 16;
    previous=now;
    const gap=window.scrollY-position;
    position=Math.abs(gap)<.3?window.scrollY:position+gap*(1-Math.exp(-dt/72));
    draw(position);
    if(position!==window.scrollY)request();
  }
  function request(){
    if(!frame&&!reduced.matches)frame=requestAnimationFrame(tick);
  }
  function setup(){
    cancelAnimationFrame(frame);
    frame=0;
    document.body.classList.toggle('parallax',!reduced.matches);
    advance.hidden=reduced.matches;
    if(reduced.matches){
      for(const el of [hero,photo,intro,foot,...name,sky,reel,statement,advance,footer,contact,
        ...tiles.flatMap(t=>[t.link,t.caption,t.image])])el.removeAttribute('style');
      if(movie)photo.pause();
    }else measure();
  }
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  new ResizeObserver(measure).observe(reel);
  document.fonts.ready.then(measure);
  reduced.addEventListener('change',setup);
  setup();

  const center=i=>start+(i+lead)*step;
  advance.onclick=()=>{
    const next=Math.floor((window.scrollY-start)/step-lead+.08)+1;
    window.scrollTo({top:center(Math.min(last+1,next)),behavior:'smooth'});
  };
  // Fixed-position links cannot be scrolled into view by the browser itself.
  document.addEventListener('focusin',event=>{
    if(reduced.matches||!event.target.matches(':focus-visible'))return;
    const i=tiles.findIndex(t=>t.link===event.target);
    const target=i>=0?center(i):hero.contains(event.target)?0:
      footer.contains(event.target)?center(last+1):null;
    if(target===null)return;
    window.scrollTo({top:target,behavior:'instant'});
    position=window.scrollY;
    draw(position);
  });

  // Opt-in walkthrough. Manual input always gives control back immediately.
  if(params.get('play')!=='1'||reduced.matches)return;
  const controls=new AbortController();
  let task,started;
  function stop(){controls.abort();cancelAnimationFrame(task)}
  for(const type of ['wheel','touchstart','pointerdown','keydown','pagehide','resize']){
    window.addEventListener(type,stop,{passive:true,signal:controls.signal});
  }
  function play(now){
    if(document.hidden||reduced.matches){stop();return}
    started??=now;
    const elapsed=(now-started)/1000-1;
    const stops=[0,start,...tiles.map((_,i)=>center(i)),center(last+1)];
    const p=clamp(elapsed/(2.55*(stops.length-1)))*(stops.length-1);
    const index=Math.min(Math.floor(p),stops.length-2);
    window.scrollTo({top:mix(stops[index],stops[index+1],ease(p-index)),behavior:'instant'});
    if(p===stops.length-1){stop();return}
    task=requestAnimationFrame(play);
  }
  task=requestAnimationFrame(play);
}
homeMotion();
