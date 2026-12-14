(() => {
// The achievements route loads the complete chronological record from achievements.html.
const FEED_URLS=['./feed.json'];
const view=document.getElementById('view'),status=document.getElementById('feed-status'),menu=document.querySelector('.main-nav'),toggle=document.querySelector('.menu-toggle'),themeToggle=document.querySelector('.theme-toggle');
if(!view)return;let posts=[],feedError='';
const sections={
ramblings:{title:'Ramblings',eyebrow:'FILE 01 / UNFILED THOUGHTS',intro:'Loose observations, passing preoccupations and notes from the margins.'},
'personal-essays':{title:'Personal Essays',eyebrow:'FILE 02 / FIRST-PERSON ACCOUNTS',intro:'Longer reflections on the things that stay with us: memory, politics, culture and everyday life.'},
'books-reviewed':{title:'Books Reviewed',eyebrow:'FILE 03 / READING & CRITICISM',intro:'Books read closely, argued with, recommended and returned to.'},
collaborations:{title:'Collaborations',eyebrow:'FILE 04 / WITH OTHERS',intro:'Conversations, commissioned work and writing made in company.'}};
const esc=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en',{day:'numeric',month:'long',year:'numeric'}).format(d)};
const slugFor=p=>p.slug||p.id||p.link,localUrl=p=>'#/read/'+encodeURIComponent(slugFor(p));
function categoryFor(p){
const tags=(p.categories||[p.category||'']).join(' ').toLowerCase(),t=(p.title+' '+(p.excerpt||'')+' '+tags).toLowerCase();
if(/collaborat|co-auth|joint|conversation|interview/.test(t))return'collaborations';
if(/book review|review of|review:|books reviewed|reading notes|book notes|novel|author|isbn/.test(t)||/books?\s*(review|criticism)/.test(tags))return'books-reviewed';
if(/personal essay|memoir|personal reflection|my experience|i remember|growing up|diary/.test(t))return'personal-essays';
if(/rambling|miscellaneous|notes/.test(tags))return'ramblings';
return'ramblings';
}
function cards(items){
if(!items.length)return'<div class="empty-state"><p>'+(feedError?'The archive is temporarily unavailable. The feed will retry automatically.':'There are no entries in this collection yet. New writing will appear here as it is published.')+'</p></div>';
const groups=new Map();
items.forEach(p=>{const d=new Date(p.date||Date.now());const key=Number.isNaN(d.getTime())?'undated':d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);});
return'<div class="month-grid">'+[...groups.entries()].sort((a,b)=>b[0].localeCompare(a[0])).map(([key,list],i)=>{const p=list[0],body=p.content||p.description||'',img=p.image||((body.match(/<img[^>]+src=["']([^"']+)/i)||[])[1]||''),d=new Date(p.date||Date.now()),label=key==='undated'?'Undated':d.toLocaleDateString('en-GB',{month:'long',year:'numeric'}).toLowerCase();return'<a class="month-card" href="#/month/'+esc(key)+'"><span class="month-image">'+(img?'<img src="'+esc(img)+'" alt="" loading="lazy">':'<span class="month-image-placeholder">THE READING ROOM</span>')+'</span><span class="month-label">['+esc(label)+']</span><span class="month-count">'+list.length+' '+(list.length===1?'piece':'pieces')+'</span></a>';}).join('')+'</div>';
}
function shell(eyebrow,title,intro,content){return'<section class="archive-page"><div class="page-heading"><div class="page-code">'+esc(eyebrow)+'</div><h1>'+esc(title)+'<span>.</span></h1><p>'+esc(intro)+'</p><div class="heading-rule"><span>THE READING ROOM / INDEXED PAPERS</span><span>'+String(posts.length).padStart(3,'0')+' ENTRIES IN RECORD</span></div></div>'+content+'</section>';}
function updateThemeLabels(){
const dark=document.documentElement.dataset.theme==='dark';
document.querySelectorAll('.rr-theme').forEach(b=>{b.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');b.setAttribute('aria-pressed',String(dark));});
}
function flipTheme(){
const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
document.documentElement.dataset.theme=next;localStorage.setItem('trr-theme',next);syncThemeButton();updateThemeLabels();
}
function home(){
document.body.classList.add('immersive-home');
view.innerHTML='<div class="rr-immersive"><section class="rr-entry" aria-label="The Reading Room entrance"><button class="rr-start" type="button" aria-label="Start"><img src="./start-button-source.webp" alt="Start"></button><button class="rr-theme" type="button" aria-label="Toggle appearance"><span class="rr-switch-lever"></span></button></section><section class="rr-world" hidden><div class="rr-corner">THE READING ROOM</div><nav class="rr-home-menu" aria-label="Explore The Reading Room"><a class="rr-home-link rr-welcome-link" href="#/archive"><img src="./welcome-to-my-world-source.webp" alt="Welcome to my world"></a><a class="rr-home-link rr-memories-link" href="#/memories"><img src="./memories-plaque-source.webp" alt="These memories make me smile"></a><a class="rr-home-link rr-achievement-link" href="#/achievements"><img src="./achievement-made-source.webp" alt="Achievement made"></a><a class="rr-folder rr-folder-achievements" href="#/achievements" aria-label="Achievements"><span class="rr-folder-icon"></span><span>achievements</span></a><a class="rr-folder rr-folder-thoughts" href="#/archive" aria-label="Nu thoughts"><span class="rr-folder-icon"></span><span>nu thoughts</span></a></nav><button class="rr-theme" type="button" aria-label="Toggle appearance"><span class="rr-switch-word">LIGHT</span><span class="rr-switch-lever"></span></button></section></div>';
const entry=view.querySelector('.rr-entry'),world=view.querySelector('.rr-world');
view.querySelectorAll('.rr-theme').forEach(b=>b.addEventListener('click',flipTheme));
updateThemeLabels();
view.querySelector('.rr-start').addEventListener('click',()=>{
 entry.classList.add('rr-leaving');
 window.setTimeout(()=>{entry.hidden=true;world.hidden=false;world.removeAttribute('hidden');document.body.classList.add('rr-in-world');placeHomeObjects();},220);
});
}
function placeHomeObjects(){
 const menu=view.querySelector('.rr-home-menu');if(!menu)return;
 const welcome=menu.querySelector('.rr-welcome-link');
 welcome.style.left='50%';welcome.style.top='50%';
 const items=[...menu.querySelectorAll('.rr-memories-link,.rr-achievement-link,.rr-folder')];
 const spots=[[13,24],[83,24],[17,78],[81,78]];
 for(let i=spots.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]];}
 items.forEach((el,i)=>{el.style.left=spots[i][0]+'%';el.style.top=spots[i][1]+'%';});
}
function bookshelf(){
const books=[['The Human Condition','Hannah Arendt','POLITICAL THEORY'],['Ways of Seeing','John Berger','ART & CULTURE'],['The Argumentative Indian','Amartya Sen','INDIA & IDEAS'],['The Fire Next Time','James Baldwin','ESSAYS']];
const rows=books.map((b,i)=>'<div class="shelf-entry"><span class="shelf-no">0'+(i+1)+'</span><div class="mini-spine spine-'+i+'"></div><div><strong>'+esc(b[0])+'</strong><small>'+esc(b[1])+'</small></div><span class="shelf-tag">'+esc(b[2])+'</span></div>').join('');
const works=[['The Plaintiff Is a God','New Delhi Review of Books','https://www.newdelhireviewofbooks.in/essays/the-plaintiff-is-a-god','REVIEW ESSAY'],['Berlin’s Casino Royale','EPIS Insight','https://epis-thinktank.com/publications/berlins-casino-royale-the-new-submarine-deal-between-india-and-germany','FOREIGN POLICY'],['Allez, Allez, Skies are Blue','EPIS Insight','https://epis-thinktank.com/publications/allez-allez-skies-are-blue-france-is-building-europes-air-bridge-to-the-indo-pacific','FOREIGN POLICY'],['China’s Toolkit of Hiddenness','Swarajya · republication','https://hindupost.in/book-review/chinas-toolkit-of-hiddenness/','BOOK REVIEW'],['Commanding the Chokepoint','Journal of 180 Degrees · paper copy','https://www.scribd.com/document/957264770/Pratyaksh-2025-3','RESEARCH PAPER']];
const workRows=works.map((w,i)=>'<a class="shelf-entry shelf-work" href="'+esc(w[2])+'" target="_blank" rel="noopener noreferrer"><span class="shelf-no">0'+(i+1)+'</span><span class="mini-spine spine-'+(i%4)+'"></span><span><strong>'+esc(w[0])+'</strong><small>'+esc(w[1])+'</small></span><span class="shelf-tag">'+esc(w[3])+' ↗</span></a>').join('');
return shell('REFERENCE 05 / READING REGISTER','The Bookshelf','A living catalogue of books, passages, marginalia and ideas worth returning to.','<div class="shelf-intro"><p>This shelf grows alongside the writing: books read, books revisited and ideas worth returning to. Reviews and reading notes are filed in <a href="#/books-reviewed">Books Reviewed ↗</a>.</p></div><div class="shelf-register">'+rows+'</div><h2 class="shelf-work-heading">Selected writing</h2><div class="shelf-register">'+workRows+'</div><p class="shelf-footnote">A WORKING REGISTER · IN NO PARTICULAR ORDER</p>');
}
function about(){return shell('RECORD 00 / ABOUT THE KEEPER','About this place','A note on the person keeping the archive.','<div class="about-record"><div><p>The Reading Room is my personal space for writing and collecting. I write about political life, books, culture and the things that make the world a little more legible.</p><p>It is an independent, evolving archive, curated slowly and with curiosity.</p><div class="signature">— Sarvagya</div></div></div>');}
function cleanArticle(html){
const doc=new DOMParser().parseFromString(html||'','text/html');
doc.querySelectorAll('script,style,iframe,form,object,embed,button,[role=\"button\"],.image-controls,.image-toolbar,.image-zoom,.image-expand,.caption-controls').forEach(n=>n.remove());
doc.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||(['href','src','xlink:href'].includes(a.name)&&/^\s*javascript:/i.test(a.value)))n.removeAttribute(a.name);});
if(n.tagName==='A'){const h=n.getAttribute('href')||'';if(/^https?:/i.test(h)){n.setAttribute('target','_blank');n.setAttribute('rel','noopener noreferrer');}}
if(n.tagName==='IMG'){n.loading='lazy';n.decoding='async';}});
return doc.body.innerHTML;
}
function article(slug){
const p=posts.find(x=>String(slugFor(x))===String(slug)||x.slug===slug);
if(!p){view.innerHTML='<div class="reader-page"><a class="back-link" href="#/home">← RETURN TO INDEX</a><h1>File not found.</h1><p>This entry is not present in the current feed. The archive may still be updating.</p></div>';return;}
const cat=categoryFor(p),fullText=p.content||'';if(!fullText.trim()){view.innerHTML='<section class="reader-page"><div class="reader-toolbar"><a class="back-link" href="#/archive">← BACK TO ESSAYS</a><span>TRR / READER COPY</span></div><article class="reader-article"><h1>'+esc(p.title)+'</h1><p class="reader-subtitle">The complete text has not yet reached the local archive. Please try again after the next archive refresh.</p></article></section>';return;}const body=cleanArticle(fullText);
view.innerHTML='<section class="reader-page"><div class="reader-toolbar"><a class="back-link" href="#/archive">← BACK TO ESSAYS</a><span>TRR / READER COPY / '+esc(dateLabel(p.date))+'</span></div><div class="reader-controls" aria-label="Reading preferences"><span>READING SETTINGS</span><button type="button" data-reader="smaller" aria-label="Decrease text size">A−</button><button type="button" data-reader="larger" aria-label="Increase text size">A+</button><button type="button" data-reader="width" aria-pressed="false">WIDE</button><button type="button" data-reader="serif" aria-pressed="false">TYPE</button><button type="button" data-reader="sepia" aria-pressed="false">PAPER</button></div><article class="reader-article"><div class="reader-fileline">PERSONAL PAPERS · '+esc((p.categories||[p.category||'ESSAY'])[0])+'</div><h1>'+esc(p.title)+'</h1>'+(p.subtitle?'<p class="reader-subtitle">'+esc(p.subtitle)+'</p>':'')+(p.image&&!/<img\\b/i.test(body)?'<img class="reader-hero" src="'+esc(p.image)+'" alt="">':'')+'<div class="reader-content">'+body+'</div><div class="reader-end">— END OF FILE —</div></article></section>';
const reader=view.querySelector('.reader-article'),readerPage=view.querySelector('.reader-page');
view.querySelectorAll('[data-reader]').forEach(btn=>btn.addEventListener('click',()=>{const action=btn.dataset.reader;if(action==='smaller'||action==='larger'){reader.classList.toggle('reader-small',action==='smaller');reader.classList.toggle('reader-large',action==='larger');reader.classList.remove(action==='smaller'?'reader-large':'reader-small');}else if(action==='width'){reader.classList.toggle('reader-wide');btn.setAttribute('aria-pressed',String(reader.classList.contains('reader-wide')));}else if(action==='serif'){reader.classList.toggle('reader-sans');btn.setAttribute('aria-pressed',String(reader.classList.contains('reader-sans')));}else if(action==='sepia'){readerPage.classList.toggle('reader-sepia');btn.setAttribute('aria-pressed',String(readerPage.classList.contains('reader-sepia')));}}));
document.title=p.title+' — The Reading Room';
}
async function achievements(){
  view.innerHTML=shell('PERSONAL RECORD / CHRONOLOGICAL REGISTER','Achievements','A chronological record of competitive debating, adjudication, research, writing, leadership, public service and other activities.','<div class="achievement-record"><p class="achievement-loading">Opening the full record…</p></div>');
  try{
    const response=await fetch('./achievements.html',{cache:'no-store'});
    if(!response.ok)throw new Error('Could not load the achievements record');
    const source=await response.text();
    const parsed=new DOMParser().parseFromString(source,'text/html');
    const main=parsed.querySelector('main');
    if(!main)throw new Error('The achievements record is incomplete');
    const target=view.querySelector('.achievement-record');
    if(target)target.innerHTML=main.innerHTML;
  }catch(error){
    const target=view.querySelector('.achievement-record');
    if(target)target.innerHTML='<p class="achievement-loading">The full achievements record could not be loaded. Please refresh the page.</p>';
  }
}
function route(){
document.body.classList.remove('immersive-home','rr-in-world','rr-interior');
const h=window.location.hash.replace(/^#\/?/,'');const m=h.match(/^read\/(.+)$/);
if(m)article(decodeURIComponent(m[1]));else if(h.startsWith('month/')){const key=h.slice(6);const subset=posts.filter(p=>{const d=new Date(p.date||0);return key==='undated'?Number.isNaN(d.getTime()):d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')===key;});view.innerHTML=shell('THE COLLECTION / '+key,'Essays from '+key,'Writing filed by month.','<a class="month-back" href="#/archive">← ALL MONTHS</a>'+cards(subset));}else if(h==='bookshelf')view.innerHTML=bookshelf();else if(h==='archive')view.innerHTML=shell('THE COLLECTION','Essays & Writing','The latest writing, gathered here to read at your own pace.','<div class="archive-filter-row"><span>RECENTLY PUBLISHED</span><span>'+String(posts.length).padStart(3,'0')+' ESSAYS IN THE ARCHIVE</span></div>'+cards(posts)+'<nav class="archive-categories"><a href="#/ramblings">Ramblings ↗</a><a href="#/personal-essays">Personal Essays ↗</a><a href="#/books-reviewed">Books Reviewed ↗</a><a href="#/collaborations">Collaborations ↗</a><a href="#/bookshelf">The Bookshelf ↗</a></nav>');else if(h==='memories')view.innerHTML=shell('PERSONAL COLLECTION','These memories make me smile','A gallery of moments, places and people.','<p class="empty-state">Photographs will be added here.</p>');else if(h==='achievements')achievements();else if(h==='about')view.innerHTML=about();else if(sections[h]){const s=sections[h];view.innerHTML=shell(s.eyebrow,s.title,s.intro,cards(posts.filter(p=>categoryFor(p)===h)));}else home();
if(!document.body.classList.contains('immersive-home')){
document.body.classList.add('rr-interior');
const bar=document.createElement('div');bar.className='rr-interior-bar';
bar.innerHTML='<a class="rr-interior-brand" href="#/home">THE READING ROOM</a><div class="rr-interior-actions"><a href="#/archive">COLLECTIONS ↗</a><button class="rr-theme" type="button">DARK</button></div>';
view.prepend(bar);bar.querySelector('.rr-theme').addEventListener('click',flipTheme);updateThemeLabels();
}
if(menu)menu.classList.remove('open');if(toggle)toggle.setAttribute('aria-expanded','false');
document.querySelectorAll('.main-nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#/'+h));
if(!m)document.title='The Reading Room — Sarvagya';window.scrollTo({top:0,behavior:'instant'});
}
async function loadFeed(){
let last='No response from the feed service';
for(const url of FEED_URLS){try{
const res=await fetch(url,{headers:{'Accept':'application/json'},cache:'no-store'}),raw=await res.text();
if(!res.ok)throw new Error('Feed endpoint HTTP '+res.status+': '+raw.slice(0,160));
const data=JSON.parse(raw);if(!Array.isArray(data.posts))throw new Error(data.detail||data.error||'The feed response contained no posts list');
posts=data.posts;feedError='';status.classList.remove('error');status.querySelector('.status-text').textContent='CONNECTED · '+String(posts.length).padStart(3,'0')+' ESSAYS';status.title='Last updated '+(data.updatedAt||'');route();return;
}catch(e){last=e.message||String(e);}}
feedError=last;status.classList.add('error');status.querySelector('.status-text').textContent='CONNECTION FAILED · RETRYING';status.title=last;route();
}
if(toggle)toggle.addEventListener('click',()=>{const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
const savedTheme=localStorage.getItem('trr-theme');
document.documentElement.dataset.theme=savedTheme==='dark'?'dark':'light';
function syncThemeButton(){if(!themeToggle)return;const dark=document.documentElement.dataset.theme==='dark';themeToggle.setAttribute('aria-pressed',String(dark));themeToggle.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');themeToggle.querySelector('.theme-label').textContent=dark?'LIGHT':'DARK';}
syncThemeButton();updateThemeLabels();
if(themeToggle)themeToggle.addEventListener('click',()=>{const dark=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=dark?'light':'dark';localStorage.setItem('trr-theme',dark?'light':'dark');syncThemeButton();updateThemeLabels();});
window.addEventListener('hashchange',route);if(!window.location.hash)window.location.hash='/home';route();loadFeed();window.setInterval(loadFeed,5*60*1000);
})();