'use strict';
const one=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
// Animate a visual copy so the label, hit area and nav spacing never change.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
for(const word of all('.nav-word')){
  const link=word.parentElement;
  let timer;
  function reset(){
    clearInterval(timer);
    delete word.dataset.cipher;
  }
  function scramble(){
    if(reduced.matches||word.hasAttribute('data-cipher'))return;
    const label=word.firstElementChild.innerText;
    const glyphs='02478<>+*%#XMW';
    let tick=0;
    function update(){
      if(tick>=10||reduced.matches){reset();return}
      const head=tick*(label.length+4)/10;
      word.dataset.cipher=Array.from(label,(c,i)=>{
        if(!/[a-z]/i.test(c)||i>head+1||i<head-3)return c;
        return glyphs[Math.floor(Math.random()*glyphs.length)];
      }).join('');
      tick++;
    }
    timer=setInterval(update,38);
    update();
  }
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')scramble()});
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))scramble()});
  link.addEventListener('blur',reset);
}
const movie=one('#movie');
if(movie){
  const video=one('.hero video');
  movie.onclick=()=>{if(video.paused)video.play().catch(()=>{movie.textContent='Clip unavailable'});else video.pause()};
  video.onplay=()=>movie.textContent='Pause clip';video.onpause=()=>movie.textContent='Play clip';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{});
}
const mail=one('[data-mail]');
mail.onclick=async()=>{
  try{
    await navigator.clipboard.writeText(mail.dataset.mail);
    mail.textContent='Copied ✓';
    setTimeout(()=>mail.textContent='Copy email',2200);
  }catch{
    const input=document.createElement('input');input.value=mail.dataset.mail;input.readOnly=true;input.setAttribute('aria-label','Email address');
    mail.replaceWith(input);input.select();
  }
};
const catalog=one('#catalog');
const params=new URLSearchParams(location.search);
if(catalog){
  const results=all('.item'),previews=all('.preview'),filters=all('[data-category]'),views=all('[data-layout]');
  const year=one('#year'),query=one('#query'),empty=one('#empty'),clear=one('#clear');
  const pick=results.find(a=>a.classList.contains('active'))?.dataset.id;
  let category='',view='list';
  const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[-–—]/g,' ');
  function show(id){
    if(!id)return;
    for(const a of results)a.classList.toggle('active',a.dataset.id===id);
    for(const a of previews)a.hidden=a.dataset.id!==id;
  }
  function apply(write=true){
    const terms=norm(query.value.trim()).split(/\s+/);
    const chosen=new URLSearchParams();
    if(category)chosen.set('area',category);
    if(query.value.trim())chosen.set('q',query.value.trim());
    if(year.value)chosen.set('year',year.value);
    chosen.set('view',view);
    const suffix=chosen.size?'?'+chosen.toString():'';
    const matches=[];
    for(const a of results){
      const d=a.dataset;
      a.hidden=!!((category&&d.area!==category)||(year.value&&year.value!==d.year)||!terms.every(t=>norm(d.search).includes(t)));
      if(!a.hidden)matches.push(d.id);
    }
    const filtering=!!(year.value||category||query.value.trim());
    show(matches.includes(pick)&&!filtering?pick:matches[0]);
    for(const a of [...results,...previews])a.href='../projects/'+a.dataset.id+'/'+suffix;
    for(const b of filters)b.setAttribute('aria-pressed',b.dataset.category===category);
    for(const b of views)b.setAttribute('aria-pressed',b.dataset.layout===view);
    catalog.classList.toggle('grid',view==='grid'&&!!matches.length);
    one('aside').hidden=!matches.length;
    empty.hidden=matches.length>0;
    one('#count').textContent=filtering?matches.length+' of '+results.length+' projects':results.length+' projects';
    clear.hidden=!filtering;
    if(write&&location.protocol!=='file:')history.replaceState(null,'',location.pathname+suffix);
  }
  function restore(){
    const state=new URLSearchParams(location.search);
    query.value=state.get('q')||'';
    category=filters.some(b=>b.dataset.category===state.get('area'))?state.get('area'):'';
    year.value=state.get('year')||'';
    if(year.selectedIndex<0)year.selectedIndex=0;
    view=state.get('view')==='grid'?'grid':'list';
    apply(false);
  }
  for(const a of results){
    a.onfocus=()=>show(a.dataset.id);a.onpointerenter=e=>{if(e.pointerType==='mouse')show(a.dataset.id)};
  }
  filters.forEach(b=>b.onclick=()=>{category=b.dataset.category;apply()});
  views.forEach(b=>b.onclick=()=>{view=b.dataset.layout;apply()});
  year.onchange=query.oninput=()=>apply();
  clear.onclick=()=>{category=year.value=query.value='';apply();query.focus()};
  restore();
  window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
}
if(one('[data-back]')&&params.has('loop')){
  for(const a of all('[data-back]')){
    const query=new URLSearchParams(a.search);
    query.set('loop',params.get('loop'));
    a.search=query.toString();
  }
}else if(one('[data-back]')&&params.size&&!params.has('slide')){
  all('[data-back], a.next').forEach(a=>a.search=params.toString());
}
// Film page tabs show one group of work at a time.
const shows=all('[data-show]');
for(const b of shows)b.onclick=()=>{
  for(const t of shows)t.setAttribute('aria-pressed',t===b);
  for(const g of all('[data-group]'))g.hidden=!!b.dataset.show&&g.dataset.group!==b.dataset.show;
};
for(const slider of all('.split input'))slider.oninput=()=>slider.parentNode.style.setProperty('--cut',slider.value+'%');
const pickFile=one('#sample');
if(pickFile){
  const frames=all('.split img'),notice=one('#notice'),note=notice.textContent,undo=one('#undo');
  const originals=frames.map(img=>({src:img.src,srcset:img.srcset}));
  let url='',seq=0;
  function display(value){
    if(url)URL.revokeObjectURL(url);
    url=value;
    frames.forEach((img,i)=>{
      img.srcset=url?'':originals[i].srcset;
      img.src=url||originals[i].src;
    });
    notice.textContent=url?'Local preview with a simulated grade. Reload to reset.':note;
    undo.hidden=!url;
  }
  undo.onclick=()=>{seq++;display('')};
  pickFile.onchange=()=>{
    const file=pickFile.files[0];if(!file)return;
    const ticket=++seq,next=URL.createObjectURL(file),img=new Image();pickFile.value='';
    img.onload=()=>{if(ticket===seq)display(next);else URL.revokeObjectURL(next)};
    img.onerror=()=>{URL.revokeObjectURL(next);if(ticket===seq)notice.textContent='Try a JPEG, PNG or WebP image.'};
    img.src=next;
  };
}
