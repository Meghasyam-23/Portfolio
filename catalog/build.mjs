import {readdirSync,readFileSync,writeFileSync,existsSync,copyFileSync,mkdirSync,unlinkSync,rmdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {readPublicCV} from './public-cv.mjs';
import {families,variant} from './responsive.mjs';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const out='../site', files=new Map(), assets=new Set();
const load=name=>JSON.parse(readFileSync(name,'utf8'));
const person=load('profile.json');
const types={projects:'Projects',research:'Research',film:'Film & Color'};
// The Film page groups its work in this order. Stills come from film/_stills.json.
const filmKinds=[['film','Films','Shot, cut and graded by me'],['grade','Grades','Before and after'],['still','Stills','Photographs'],['note','Notes','Writing']];
for(const folder of Object.keys(types))mkdirSync(folder,{recursive:true});
const entries=[], slugs=new Set();
const date=p=>p.year??'Archive';
const n=i=>String(i).padStart(2,'0');
const e=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const valid=s=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
if(process.argv[2]==='new'){
  const [, , ,kind,id]=process.argv;
  if(!Object.hasOwn(types,kind)||!valid(id||''))throw Error('Use node build.mjs new projects my-project');
  const file=kind+'/'+id+'.json';
  const record={draft:true,title:id.split('-').join(' '),year:new Date().getFullYear(),area:'',role:'',tools:[],cover:'',caption:'',summary:'',links:[],sections:[['','']]};
  if(kind==='film')Object.assign(record,{kind:'film',video:'',before:'',after:''});
  if(kind==='research')Object.assign(record,{paper:'',authors:[]});
  writeFileSync(file,JSON.stringify(record,null,2)+'\n',{flag:'wx'});
  const folder=join('media',kind,id);
  mkdirSync(folder,{recursive:true});
  console.log('Created '+file+'. Add images and clips in '+folder+'/. Set draft to false when it is ready.');process.exit(0);
}
const validAsset=path=>path.split('/').every(part=>/^[a-zA-Z0-9][a-zA-Z0-9_. -]*$/.test(part));
const release=process.argv[2]==='--release';
// profile.cv is a stable URL, never a source path for private files.
if(!validAsset(person.cv)||!person.cv.startsWith('CV/'))throw Error('Invalid CV download path');
const cvFile='media/'+person.cv;
const legacyCV='assets/Data/Meghasyam_Peddireddy_CV.pdf';
const publicCV=readPublicCV();
files.set(cvFile,publicCV);
files.set(legacyCV,publicCV);
function media(path){
  if(/^cv\//i.test(path))throw Error('Private CV files cannot be used as catalog media');
  if(!validAsset(path)||!existsSync('media/'+path))throw Error('Missing or invalid media file '+path);
  assets.add(path);
  return 'media/'+path.split('/').map(encodeURIComponent).join('/');
}
for(const folder of Object.keys(types)){
  // Files starting with _ hold lists, such as film/_stills.json, not entries.
  for(const file of readdirSync(folder).filter(f=>f.endsWith('.json')&&!f.startsWith('_')).sort()){
    const slug=file.slice(0,-5),p=load(folder+'/'+file);
    if(p.draft)continue;
    if(!valid(slug)||slugs.has(slug))throw Error('Invalid or duplicate slug '+slug);
    slugs.add(slug);
    for(const key of ['title','summary','area','role'])if(!p[key]?.trim())throw Error('Missing '+key+' in '+file);
    if(p.year!=null&&!Number.isInteger(p.year))throw Error('Use a year or null in '+file);
    if(!!p.before!==!!p.after)throw Error('Provide both comparison images in '+file);
    if(folder==='film'&&!filmKinds.some(([k])=>k===(p.kind??='film')))throw Error('Use kind film, grade or note in '+file);
    for(const key of ['video','cover','before','after'])if(p[key])media(p[key]);
    for(const [,url] of p.links||[])if(!/^https?:\/\//.test(url))throw Error('Invalid link in '+file);
    entries.push({...p,slug,folder,url:folder+'/'+slug+'/'});
  }
}
const sections={...types,about:'About'};
function collection(kind){
  return entries.filter(p=>p.folder===kind).sort((a,b)=>(b.year||0)-(a.year||0)||a.title.localeCompare(b.title));
}
const projects=collection('projects');
const mark=`<svg aria-hidden="true" viewBox="0 0 105 45" fill="currentColor"><path d="M0 44V1h15l12 24L39 1h15v43H43V18L32 40H22L11 18v26zm57 0V1h27c14 0 21 6 21 16 0 11-8 17-21 17H70v10zm13-20h14c5 0 8-2 8-7s-3-6-8-6H70z"/></svg>`;
const links=items=>(items||[]).map(([label,url])=>`<a class="under" href="${e(url)}" target="_blank" rel="noopener">${e(label)} ↗</a>`).join('');
const profileLinks=(root,about=false)=>links([
  ...person.links,
  ...(about&&person.scholar?[['Google Scholar',person.scholar]]:[]),
  ['CV',root+cvFile]
]);
function resources(pair,root){
  function versioned(file){
    if(!files.has(file))files.set(file,readFileSync(file));
    const version=createHash('sha256').update(files.get(file)).digest('hex').slice(0,10);
    return root+file+'?v='+version;
  }
  const renderer=pair==='projects'?`<script src="${versioned('strip.js')}" defer></script>`:'';
  return `<link rel="stylesheet" href="${versioned(pair+'.css')}">${renderer}<script src="${versioned(pair+'.js')}" defer></script>`;
}
function page(path,title,active,content,theme=''){
  const root='../'.repeat(path.split('/').length-1);
  const nav=Object.entries(sections).map(([folder,label])=>{
    const name=folder==='film'?'Film':e(label);
    return `<a ${active===folder?'aria-current="page"':''} aria-label="${name}" href="${root}${folder}/"><span class="nav-word" aria-hidden="true"><span>${name}</span></span></a>`;
  });
  nav.splice(2,0,`<a class="logo" href="${root||'./'}" aria-label="${e(person.name)} home">${mark}</a>`);
  files.set(path,`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${release?'':'<meta name="robots" content="noindex,nofollow">'}
<link rel="icon" href="${root}favicon.ico" sizes="16x16 32x32 48x48 64x64">
<link rel="icon" type="image/svg+xml" href="${root}favicon.svg" sizes="any">
<title>${title?e(title)+' — ':''}${e(person.name)}</title>
${theme==='home'?'<link rel="preload" as="font" type="font/woff2" href="media/inter-tight.woff2" crossorigin>':''}
${resources('site',root)}
${theme==='home'?resources('cinema',root):''}
${path==='projects/index.html'?resources('projects',root):''}
</head><body class="${theme}">
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><nav aria-label="Main" id="main-nav">${nav.join('')}</nav></header>
<main id="main">${content}</main>
<footer id="contact"><div class="line micro"><span>Contact</span><a href="#main">Back to top ↑</a></div>
<div class="contact"><a href="mailto:${e(person.email)}">${e(person.email)} <span aria-hidden="true">↗</span></a><button data-mail="${e(person.email)}" aria-live="polite">Copy email</button></div>
<div class="line end"><span>${e(person.name)}</span><div class="links">${profileLinks(root)}</div></div></footer>
</body></html>`);
}
function srcset(name,root,format='webp'){
  return families[name].widths.map(width=>
    `${root}${media(variant(name,width,format))} ${width}w`
  ).join(', ');
}
function photo(path,root,alt,extra,sizes){
  const match=/^responsive\/([a-z-]+)-(\d+)\.webp$/.exec(path);
  let responsive='';
  if(match&&Object.hasOwn(families,match[1])){
    const [,name,width]=match;
    const height=Math.round(Number(width)/families[name].ratio);
    responsive=` width="${width}" height="${height}" srcset="${srcset(name,root)}" sizes="${sizes}"`;
  }
  return `<img src="${root}${media(path)}" alt="${e(alt)}"${responsive} ${extra} decoding="async">`;
}
function openingPhoto(){
  const wide='monument-valley',tall='monument-valley-tall';
  const sizes='max(100vw, 178vh)';
  const img=photo(person.opening,'',person.openingAlt,'fetchpriority="high"',sizes);
  if(person.opening!==variant(wide,1280))return img;
  return `<picture>
    <source media="(max-aspect-ratio: 2/3)" type="image/avif" srcset="${srcset(tall,'','avif')}" sizes="67vh">
    <source media="(max-aspect-ratio: 2/3)" type="image/webp" srcset="${srcset(tall,'')}" sizes="67vh">
    <source type="image/avif" srcset="${srcset(wide,'','avif')}" sizes="${sizes}">
    ${img}
  </picture>`;
}
function image(p,root,extra='loading="lazy"',sizes='(max-width: 740px) 90vw, 44vw'){
  if(!p.cover)return `<span class="type-cover" aria-hidden="true">${e(p.title.slice(0,2))}</span>`;
  return photo(p.cover,root,p.alt||'',extra,sizes);
}
function card(p,root){
  return `<a href="${root}${p.url}" class="card"><div class="frame">${image(p,root,'loading="lazy"')}</div>
  <div class="smallrow micro"><span>${e(p.area)}</span><span>${date(p)}</span></div><h3>${e(p.title)} <span>↗</span></h3><p>${e(p.summary)}</p></a>`;
}
const homeClip=/\.(mp4|mov|webm)$/i.test(person.opening);
// Project loop posters have solid margins that can extend to fit the frame.
const posters=new Map([
  ['core.svg','#172b20'],['compliance.svg','#482218'],['roguelike.svg','#111b32'],
  ['xv6.svg','#14191e'],['cyclone.svg','#241323'],['cinema.svg','#220f17']
]);
// These four destinations stay independent of the number of projects.
const arrow=`<svg class="out-arrow" aria-hidden="true" viewBox="0 0 28 28"><path d="M2 26 26 2M3 2h23v23"/></svg>`;
const homeTiles=Object.entries(sections).map(([folder,title])=>`
  <a class="tile" href="${folder}/">
    <div class="still">${photo(person.homeCovers[folder],'','','loading="lazy" fetchpriority="low"','(max-width: 740px) 90vw, 50vw')}</div>
    <h3>${e(title)} ${arrow}</h3>
  </a>`).join('');
page('index.html','','home',`
<div class="atmosphere" aria-hidden="true"></div>
<div class="opening"><section class="hero">
  ${homeClip?`<video playsinline muted loop preload="metadata" src="${media(person.opening)}"></video><button id="movie">Play clip</button>`:openingPhoto()}
  <div class="intro">
    <h1><span>${e(person.name.split(' ')[0])}</span><br><span>${e(person.name.split(' ').slice(1).join(' '))}</span></h1>
    <div><a href="projects/">Software</a> <i>/</i> <a href="research/">Research</a> <i>/</i> <a href="film/">Film &amp; Color</a></div>
  </div>
  <div class="herofoot micro">
    <a href="#selected">Explore work <svg aria-hidden="true" viewBox="0 0 16 26"><path d="M8 1v23M1 17l7 7 7-7"/></svg></a>
    <span>${e(person.openingCaption)}</span>
    <a href="#contact">Contact ↓</a>
  </div>
</section></div>
<div id="work"><section id="selected" aria-labelledby="work-title">
  <h2 id="work-title">Explore</h2>
  <div class="reel">
    <p class="statement">${e(person.intro)}</p>
    ${homeTiles}
    <button type="button" class="advance micro" aria-label="Scroll to next section" hidden>
      Scroll <svg aria-hidden="true" viewBox="0 0 20 20"><path d="m2 3 8 8 8-8M2 9l8 8 8-8"/></svg> Down
    </button>
  </div>
</section></div>`,'home');
const filters=[...new Set(projects.map(p=>p.area))].sort();
const years=[...new Set(projects.map(date))];
const initial=projects.find(p=>p.slug===person.indexPreview)||projects[0];
function preview(p){
  return `<a href="../${p.url}" class="preview" data-id="${p.slug}" ${initial!==p?'hidden':''}><div class="frame">${image(p,'../')}<span class="mark">↗</span></div>
  <div class="smallrow micro"><span>${e(p.status||p.area)}</span><span>${e(p.caption)}</span></div>
  <h2>${e(p.title)}</h2><p>${e(p.summary)}</p></a>`;
}
const turnArrow='<svg aria-hidden="true" viewBox="0 0 42 24"><path d="M1 12h38M28 1l11 11-11 11"/></svg>';
function projectDeck(){
  if(!projects.length)return '';
  return `<section id="carousel" aria-roledescription="carousel" aria-label="Projects" hidden>
    <div class="deck-filters" role="group" aria-label="Project category">
      ${['All',...filters].map((name,i)=>`<button type="button" aria-pressed="${!i}" data-loop-filter="${e(i?name:'')}">${e(name)}</button>`).join('')}
    </div>
    <div class="turntable">
      <canvas aria-hidden="true" hidden></canvas>
      ${projects.map(p=>`<a class="panel" data-slug="${p.slug}" data-title="${e(p.title)}" data-area="${e(p.area)}" data-date="${date(p)}" href="../${p.url}" aria-label="Open ${e(p.title)}" draggable="false" hidden>
        ${image(p,'../','draggable="false" loading="lazy"'+(posters.has(p.cover)?' class="poster"':''),'(max-width: 760px) 74vw, 60vw')}
      </a>`).join('')}
    </div>
    <div class="deck-text" aria-live="polite" aria-atomic="true">
      <p class="micro"><span></span> <i>/</i> <time></time></p>
      <h1><a href="../${projects[0].url}"><span></span> <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 18 18 2 M3 2h15v15"/></svg></a></h1>
    </div>
    <div class="deck-controls">
      <div class="deck-browse">
        <button class="backward" aria-label="Previous project">${turnArrow}</button>
        <span class="micro"><b></b> / <span class="total"></span></span>
        <button class="forward" aria-label="Next project">${turnArrow}</button>
      </div>
      <a class="to-index micro" href="?view=list"><svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1 2h18M1 8h18M1 14h18"/></svg>Index</a>
    </div>
  </section>`;
}
page('projects/index.html','Projects','projects',`${projectDeck()}<section id="catalog" class="pad">
<a class="to-deck micro" href="./" hidden>← Project loop</a>
<div class="head"><h1>Projects<sup>${n(projects.length)}</sup></h1></div>
<div class="tools">
<div class="filters" role="group" aria-label="Project category">${['All',...filters].map((v,i)=>`<button aria-pressed="${!i}" data-category="${e(i?v:'')}">${e(v)}</button>`).join('')}</div>
<div class="find">
<label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input type="search" aria-label="Search projects and tools" placeholder="Search projects" id="query"></label>
<select aria-label="Project year" id="year"><option value="">All years</option>${years.map(y=>`<option>${y}</option>`).join('')}</select>
<button aria-label="List view" title="List view" data-layout="list" aria-pressed="true"><svg viewBox="0 0 24 24"><path d="M2 5h20M2 12h20M2 19h20"/></svg></button>
<button aria-label="Grid view" title="Grid view" data-layout="grid" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg></button>
</div></div>
<div class="result"><span aria-live="polite" class="micro" id="count"></span><button id="clear" hidden>Clear filters ×</button></div>
<div class="browse"><div class="items">${projects.map((p,i)=>`<a href="../${p.url}" class="item ${p===initial?'active':''}" data-id="${p.slug}" data-area="${e(p.area)}" data-year="${date(p)}" data-search="${e([p.title,p.area,p.role,p.status,p.summary,...(p.tools||[])].join(' '))}">
<div class="frame">${image(p,'../','loading="lazy"','auto, (max-width: 380px) 90vw, (max-width: 1050px) 44vw, 30vw')}</div><small class="micro">${n(i+1)}</small><span class="itemtitle">${e(p.title)}</span><span class="cat">${e(p.area)}</span><time class="micro">${date(p)}</time><span class="arrow">↗</span></a>`).join('')}
<div id="empty" hidden><h2>No matching projects</h2><p>Try a different title, tool or year.</p></div></div>
<aside aria-label="Project preview">${projects.map(preview).join('')}</aside></div></section>`);
for(const folder of ['research','film']){
  if(folder==='film'&&filmPage())continue;
  const all=collection(folder),film=folder==='film',title=types[folder];
  const feature=all[0];
  const featured=feature?`<article class="feature"><a class="frame" href="../${feature.url}" aria-label="View ${e(feature.title)}">${image(feature,'../','fetchpriority="high"')}</a>
<div><div class="line micro"><span>${e(feature.area)}</span><span>${date(feature)}</span></div><h2><a href="../${feature.url}">${e(feature.title)} ↗</a></h2>
<p>${e(feature.summary)}</p><p class="byline">${e(feature.paper||feature.role)}</p>
<div class="links"><a class="under" href="../${feature.url}">${film?'View film':'Read research notes'} →</a>${links(feature.links?.slice(0,1))}</div></div></article>
<div class="selection more">${all.slice(1).map(p=>card(p,'../')).join('')}</div>`:'';
  const sample=film&&!feature?`<div class="line micro"><span>Color study · Sample still</span><span>Simulated grade</span></div>
${comparison(person.homeCovers.film,person.homeCovers.film,'../',true)}
<div class="smallrow"><span>Drag the divider to compare the two looks.</span><label class="under">Try a still<input type="file" accept="image/*" id="sample"></label><button id="undo" hidden>Reset</button></div>
<p id="notice" role="status">Any image you try stays in this tab.</p>`:'';
  page(folder+'/index.html',title,folder,`<section class="pad"><div class="head"><h1>${title}</h1></div>${featured||(film?sample:'<p>Research notes are coming soon.</p>')}</section>`)
}
// The Film page: films, grades, stills and notes, each shown once it has work.
function filmPage(){
  const stills=existsSync('film/_stills.json')?load('film/_stills.json'):[];
  for(const s of stills)if(!s.image||!s.alt?.trim())throw Error('Each still in film/_stills.json needs an image and alt text');
  const work=collection('film'),count={still:stills.length};
  for(const p of work)count[p.kind]=(count[p.kind]||0)+1;
  const groups=filmKinds.filter(([kind])=>count[kind]);
  if(!groups.length)return false;
  const plural=(k,label)=>count[k]+' '+(count[k]===1?label.slice(0,-1):label).toLowerCase();
  const meta=p=>`<div class="meta">${[['Role',p.role],p.tools?.length&&['Tools',p.tools.join(' · ')],['Year',date(p)]].filter(Boolean).map(([k,v])=>`<div><span class="micro">${k}</span>${e(v)}</div>`).join('')}</div>`;
  const text=(p,more='')=>`<div><h3><a href="../${p.url}">${e(p.title)}</a></h3><p>${e(p.summary)}</p>${meta(p)}${more}</div>`;
  const of=kind=>work.filter(p=>p.kind===kind);
  const body={
    film:([first,...rest])=>`<a class="frame reel-frame" href="../${first.url}" aria-label="${first.video?'Play':'Open'} ${e(first.title)}">${image(first,'../','loading="lazy"','94vw')}${first.video?'<span class="play"><i aria-hidden="true">▶</i>Play film</span>':''}</a>
<div class="film-feature"><h3><a href="../${first.url}">${e(first.title)}</a></h3><div><p>${e(first.summary)}</p>${meta(first)}</div></div>${rest.length?`<div class="selection more">${rest.map(p=>card(p,'../')).join('')}</div>`:''}`,
    grade:([first,...rest])=>`<div class="grade">${first.before?comparison(first.before,first.after,'../'):`<a class="frame" href="../${first.url}">${image(first,'../')}</a>`}
${text(first,`<div class="links"><a class="under" href="../${first.url}">See the full breakdown →</a></div>`)}</div>${rest.length?`<div class="selection more">${rest.map(p=>card(p,'../')).join('')}</div>`:''}`,
    still:()=>`<div class="stills">${stills.map(s=>`<figure>${photo(s.image,'../',s.alt,'loading="lazy"','(max-width: 740px) 45vw, 30vw')}<figcaption class="micro">${e([s.place,s.year].filter(Boolean).join(' · '))}</figcaption></figure>`).join('')}</div>`,
    note:list=>`<div class="notes-list">${list.map((p,i)=>`<a class="note-row" href="../${p.url}"><small class="micro">${n(i+1)}</small><span><span class="itemtitle">${e(p.title)}</span><span class="cat">${e(p.area)}</span></span><time class="micro">${date(p)}</time><span class="arrow" aria-hidden="true">↗</span></a>`).join('')}</div>`
  };
  const tabs=groups.length>1?`<div class="tools film-tools"><div class="filters" role="group" aria-label="Show">${[['','All'],...groups].map(([k,label],i)=>`<button type="button" aria-pressed="${!i}" data-show="${k}">${label}</button>`).join('')}</div>
<span class="micro">${groups.map(([k,label])=>plural(k,label)).join(' · ')}</span></div>`:'';
  page('film/index.html',types.film,'film',`<section class="pad film"><div class="head"><h1>${e(types.film)}</h1></div>
<p class="lede">Films I shoot and cut, looks I grade, photographs I take, and notes on how each one came together.</p>${tabs}
${groups.map(([kind,label,note],i)=>`<section class="film-group" data-group="${kind}" aria-labelledby="group-${kind}"><div class="line micro"><span id="group-${kind}">${n(i+1)} · ${label}</span><span>${note}</span></div>${body[kind](of(kind))}</section>`).join('')}</section>`);
  return true;
}
function comparison(before,after,root,demo=false){
  const frame=(path,alt)=>photo(path,root,alt,demo?'':'loading="lazy"','(max-width: 740px) 160vw, 94vw');
  return `<div class="split ${demo?'demo':''}">${frame(after,'Graded frame')}${frame(before,'Original frame')}<span>Before</span><span>After</span><i></i><input aria-label="Compare original and graded frames" type="range" min="0" max="100" value="45"></div>`;
}
page('about/index.html','About','about',`<section class="pad"><div class="head"><h1>About</h1></div>
<div class="about">${photo(variant('portrait',800),'../',person.name,'fetchpriority="high"','(max-width: 740px) 90vw, 36vw')}
<div><div class="line micro"><span>Meghasyam Peddireddy</span></div><h2>${e(person.intro)}</h2><p>${e(person.about)}</p><div class="links" id="cv"><a class="under" href="../projects/">Browse projects →</a>${profileLinks('../',true)}</div></div></div>
<div class="background" id="experience"><h2>Background</h2>${person.background.map(([year,role,place])=>`<div><span class="micro">${e(year)}</span><h3>${e(role)}</h3><p>${e(place)}</p></div>`).join('')}</div></section>`);


for(const item of entries){
  const {folder,title,summary,area,role,tools,links:resources,sections}=item;
  const list=collection(folder),at=list.indexOf(item);
  const next=list[(at+1)%list.length];
  const trail=types[folder];
  const back=folder==='projects'?'../?slide='+item.slug:'../';
  const titleBlock=`<div class="line micro trail"><a data-back href="${back}">← ${trail}</a><span>${e(area)} &nbsp; / &nbsp; ${date(item)}</span></div>
  <div class="head ${title.length>16?'long':''}"><h1>${e(title)}</h1></div>`;
  const fig=item.video?`<video controls playsinline preload="metadata" ${item.cover?'poster="../../'+media(item.cover)+'"':''} src="../../${media(item.video)}"></video>`:image(item,'../../','loading="lazy"','94vw');
  const frame=item.cover||item.video?`<figure>${fig}<figcaption class="smallrow micro"><span>${e(item.caption)}</span><span>${e(item.status||role)}</span></figcaption></figure>`:'';
  page(item.url+'index.html',title,folder,`<article class="pad detail">
  ${titleBlock}
  <div class="abstract"><h2>${e(summary)}</h2>
  <div class="meta">${[item.status&&['Status',item.status],['Role',role],tools?.length&&['Tools',tools?.join(' · ')],item.paper&&['Paper',item.paper],item.authors?.length&&['Authors',item.authors?.join(', ')]].filter(Boolean).map(([k,v])=>`<div><span class="micro">${k}</span>${e(v)}</div>`).join('')}
  <div class="links">${links(resources)}</div></div></div>
  ${frame}
  ${item.before?comparison(item.before,item.after,'../../'):''}
  <div class="notes">${(sections||[]).filter(s=>s[0]&&s[1]).map(([key,value])=>`<section><h3>${e(key)}</h3><p>${e(value)}</p></section>`).join('')}</div>
  <div class="line micro"><a data-back href="${back}">← Back to ${trail}</a>${list.length>1?'<span>Next in '+trail+'</span>':''}</div>
  ${list.length>1?`<a class="next" href="../../${next.url}"><span>${e(next.title)} ↗</span>${image(next,'../../','loading="lazy"','clamp(92px, 16vw, 340px)')}</a>`:''}
  </article>`);
}
const icon=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" color="#fff9ed">
<rect width="128" height="128" rx="24" fill="#090710"/>
${mark.replace('<svg ','<svg x="8" y="40" width="112" height="48" ')}
</svg>`;
files.set('favicon.svg',icon);
files.set('favicon.ico',readFileSync('favicon.ico'));
files.set('robots.txt',release?'User-agent: *\nAllow: /\n':'User-agent: *\nDisallow: /\n');

// Preserve inbound links from the original site, including its uppercase directory.
// A zero-delay refresh works on static hosting and when JavaScript is disabled.
// Inline the icon on short-lived redirects so navigation cannot interrupt its fetch.
function redirect(path,root,target){
  const href=e(root+target);
  files.set(path,`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="0;url=${href}">
<link rel="canonical" href="${href}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}" type="image/svg+xml">
<title>Projects — ${e(person.name)}</title></head>
<body><main><a href="${href}">Continue to Projects</a></main></body></html>`);
}
redirect('projects.html','','projects/');
const legacyProjects={
  'air-drawing':'air-drawing',
  'ames-nocturne':'ames-nocturne',
  'cinematic-almanac':'cinematic-almanac',
  'compliance-engine':'compliance',
  'cyclone-connect':'cyclone-connect',
  'plant-disease-detection':'plant-disease',
  'roguelike':'roguelike',
  'xv6-scheduler':'xv6'
};
for(const [old,slug] of Object.entries(legacyProjects)){
  const project=projects.find(item=>item.slug===slug);
  redirect('Projects/'+old+'.html','../',project?.url??'projects/');
}
for(const file of ['inter-tight.woff2','instrument-serif.woff2','inter-tight-OFL.txt','instrument-serif-OFL.txt'])media(file);
const manifest='.generated.json';
const generated=[...files.keys(),...[...assets].map(name=>'media/'+name)];
const prev=existsSync(join(out,manifest))?load(join(out,manifest)):[];
for(const [path,html] of files){
  mkdirSync(dirname(join(out,path)),{recursive:true});
  writeFileSync(join(out,path),html);
}
for(const file of assets){
  const target=join(out,'media',file);
  mkdirSync(dirname(target),{recursive:true});
  copyFileSync('media/'+file,target);
}
// Remove only stale, previously generated project pages and copied assets.
for(const file of prev){
  const safePage=/^(projects|research|film)\/[a-z0-9-]+\/index\.html$/.test(file);
  const safeMedia=file.startsWith('media/')&&validAsset(file.slice(6));
  if(!generated.includes(file)&&(safePage||safeMedia||file===legacyCV)&&existsSync(join(out,file))){
    unlinkSync(join(out,file));
    const dir=dirname(join(out,file));
    if(!readdirSync(dir).length)rmdirSync(dir);
  }
}
writeFileSync(join(out,manifest),JSON.stringify(generated,null,2));
console.log(`Built ${projects.length} projects, ${collection('research').length} research entries and ${collection('film').length} films in ${out}`);
