(() => {
const FEED_URLS=['/api/feed','/.netlify/functions/feed'];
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
return'<div class="post-list">'+items.map((p,i)=>'<article class="post-row"><span class="post-index">'+String(i+1).padStart(2,'0')+'</span><div class="post-details"><div class="post-meta"><span>'+esc(dateLabel(p.date))+'</span><span>'+esc((p.categories||[p.category||''])[0]||'ENTRY')+'</span></div><h2><a href="'+esc(localUrl(p))+'">'+esc(p.title)+'</a></h2><p>'+esc(p.excerpt||'')+'</p><a class="read-link" href="'+esc(localUrl(p))+'">READ ENTRY <b>↗</b></a></div></article>').join('')+'</div>';
}
function shell(eyebrow,title,intro,content){return'<section class="archive-page"><div class="page-heading"><div class="page-code">'+esc(eyebrow)+'</div><h1>'+esc(title)+'<span>.</span></h1><p>'+esc(intro)+'</p><div class="heading-rule"><span>THE READING ROOM / INDEXED PAPERS</span><span>'+String(posts.length).padStart(3,'0')+' ENTRIES IN RECORD</span></div></div>'+content+'</section>';}
function updateThemeLabels(){
const dark=document.documentElement.dataset.theme==='dark';
document.querySelectorAll('.rr-theme').forEach(b=>{b.textContent=dark?'LIGHT':'DARK';b.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');b.setAttribute('aria-pressed',String(dark));});
}
function flipTheme(){
const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
document.documentElement.dataset.theme=next;localStorage.setItem('trr-theme',next);syncThemeButton();updateThemeLabels();
}
function home(){
document.body.classList.add('immersive-home');
view.innerHTML='<div class="rr-immersive"><section class="rr-entry" aria-label="The Reading Room entrance"><button class="rr-start" type="button" aria-label="Start"><span class="rr-art rr-start-art" aria-hidden="true"></span></button><button class="rr-theme" type="button">DARK</button></section><section class="rr-world" hidden><div class="rr-corner">THE READING ROOM<span>·</span></div><a class="rr-object rr-welcome" href="#/archive" aria-label="Welcome to my world"><span class="rr-art rr-welcome-art" aria-hidden="true"></span></a><a class="rr-object rr-memories" href="#/memories" aria-label="These memories make me smile"><span class="rr-art rr-memories-art" aria-hidden="true"></span></a><a class="rr-object rr-achievement" href="#/achievements" aria-label="Achievement made"><span class="rr-art rr-achievement-art" aria-hidden="true"></span></a><div class="rr-object rr-stars" role="img" aria-label="Hanging stars decoration"><span class="rr-art rr-stars-art" aria-hidden="true"></span></div><div class="rr-note">a little collection of everything</div><button class="rr-theme" type="button">DARK</button></section></div>';
const entry=view.querySelector('.rr-entry'),world=view.querySelector('.rr-world');
view.querySelectorAll('.rr-theme').forEach(b=>b.addEventListener('click',flipTheme));
updateThemeLabels();
view.querySelector('.rr-start').addEventListener('click',()=>{entry.classList.add('rr-leaving');window.setTimeout(()=>{entry.hidden=true;world.hidden=false;document.body.classList.add('rr-in-world');},280);});
const saved=(()=>{try{return JSON.parse(localStorage.getItem('trr-world-layout')||'{}')}catch{return {}}})();
const initial=[['rr-welcome','24%','31%'],['rr-memories','74%','46%'],['rr-achievement','47%','76%'],['rr-stars','52%','15%']];
world.querySelectorAll('.rr-object').forEach(el=>{
const cls=[...el.classList].find(c=>c.startsWith('rr-')&&c!=='rr-object');
const pos=saved[cls];
const fallback=initial.find(x=>x[0]===cls);
el.style.left=pos?.left||fallback?.[1]||'50%';el.style.top=pos?.top||fallback?.[2]||'50%';
let dragging=false,dx=0,dy=0,moved=false;
el.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;moved=false;const r=el.getBoundingClientRect();dx=e.clientX-r.left;dy=e.clientY-r.top;el.setPointerCapture(e.pointerId);el.classList.add('is-dragging');});
el.addEventListener('pointermove',e=>{if(!dragging)return;const r=world.getBoundingClientRect();el.style.left=Math.max(4,Math.min(96,(e.clientX-r.left-dx)/r.width*100))+'%';el.style.top=Math.max(6,Math.min(94,(e.clientY-r.top-dy)/r.height*100))+'%';moved=true;});
const finish=()=>{if(!dragging)return;dragging=false;el.classList.remove('is-dragging');if(moved){el.dataset.dragged='1';const layout={};world.querySelectorAll('.rr-object').forEach(o=>{const c=[...o.classList].find(k=>k.startsWith('rr-')&&k!=='rr-object');layout[c]={left:o.style.left,top:o.style.top};});localStorage.setItem('trr-world-layout',JSON.stringify(layout));window.setTimeout(()=>delete el.dataset.dragged,350);}};
el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish);
el.addEventListener('click',e=>{if(el.dataset.dragged){e.preventDefault();delete el.dataset.dragged;}});
});
}

function bookshelf(){
const books=[['The Human Condition','Hannah Arendt','POLITICAL THEORY'],['Ways of Seeing','John Berger','ART & CULTURE'],['The Argumentative Indian','Amartya Sen','INDIA & IDEAS'],['The Fire Next Time','James Baldwin','ESSAYS']];
const rows=books.map((b,i)=>'<div class="shelf-entry"><span class="shelf-no">0'+(i+1)+'</span><div class="mini-spine spine-'+i+'"></div><div><strong>'+esc(b[0])+'</strong><small>'+esc(b[1])+'</small></div><span class="shelf-tag">'+esc(b[2])+'</span></div>').join('');
return shell('REFERENCE 05 / READING REGISTER','The Bookshelf','A living catalogue of books, passages, marginalia and ideas worth returning to.','<div class="shelf-intro"><p>This shelf will grow alongside the writing: books read, books revisited and books waiting their turn. Reviews and reading notes are filed separately in <a href="#/books-reviewed">Books Reviewed ↗</a>.</p></div><div class="shelf-register">'+rows+'</div><p class="shelf-footnote">A WORKING REGISTER · IN NO PARTICULAR ORDER</p>');
}
function about(){return shell('RECORD 00 / ABOUT THE KEEPER','About this place','A note on the person keeping the archive.','<div class="about-record"><div class="about-seal"><span>R</span><small>EST. MMXXVI</small></div><div><p>The Reading Room is my personal space for writing and collecting. I write about political life, books, culture and the things that make the world a little more legible.</p><p>It is an independent, evolving archive, curated slowly and with curiosity. New entries arrive through the Substack feed and are read here, within this site.</p><div class="signature">— Sarvagya</div></div></div>');}
function cleanArticle(html){
const doc=new DOMParser().parseFromString(html||'','text/html');
doc.querySelectorAll('script,style,iframe,form,object,embed').forEach(n=>n.remove());
doc.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||(['href','src','xlink:href'].includes(a.name)&&/^\s*javascript:/i.test(a.value)))n.removeAttribute(a.name);});
if(n.tagName==='A'){const h=n.getAttribute('href')||'',m=h.match(/sarvagyaa\.substack\.com\/p\/([^/?#]+)/i);if(m)n.setAttribute('href','#/read/'+encodeURIComponent(m[1]));else if(/^https?:/i.test(h)){n.setAttribute('target','_blank');n.setAttribute('rel','noopener noreferrer');}}
if(n.tagName==='IMG'){n.loading='lazy';n.decoding='async';}});
return doc.body.innerHTML;
}
function article(slug){
const p=posts.find(x=>String(slugFor(x))===String(slug)||x.slug===slug);
if(!p){view.innerHTML='<div class="reader-page"><a class="back-link" href="#/home">← RETURN TO INDEX</a><h1>File not found.</h1><p>This entry is not present in the current feed. The archive may still be updating.</p></div>';return;}
const cat=categoryFor(p),body=cleanArticle(p.content||p.description||'');
view.innerHTML='<section class="reader-page"><div class="reader-toolbar"><a class="back-link" href="#/'+cat+'">← BACK TO '+esc(sections[cat].title.toUpperCase())+'</a><span>TRR / READER COPY / '+esc(dateLabel(p.date))+'</span></div><article class="reader-article"><div class="reader-fileline">PERSONAL PAPERS · '+esc((p.categories||[p.category||'ENTRY'])[0])+'</div><h1>'+esc(p.title)+'</h1>'+(p.subtitle?'<p class="reader-subtitle">'+esc(p.subtitle)+'</p>':'')+(p.image&&!/<img\b/i.test(body)?'<img class="reader-hero" src="'+esc(p.image)+'" alt="">':'')+'<div class="reader-content">'+body+'</div><div class="reader-end">— END OF FILE —</div></article></section>';
document.title=p.title+' — The Reading Room';
}
function route(){
document.body.classList.remove('immersive-home','rr-in-world','rr-interior');
const h=window.location.hash.replace(/^#\/?/,'');const m=h.match(/^read\/(.+)$/);
if(m)article(decodeURIComponent(m[1]));else if(h==='bookshelf')view.innerHTML=bookshelf();else if(h==='archive')view.innerHTML=shell('THE COLLECTION','The Archive','Writing, reading and ideas collected here.','<div class="post-list"><a href="#/ramblings">Ramblings ↗</a><a href="#/personal-essays">Personal Essays ↗</a><a href="#/books-reviewed">Books Reviewed ↗</a><a href="#/collaborations">Collaborations ↗</a><a href="#/bookshelf">The Bookshelf ↗</a></div>');else if(h==='memories')view.innerHTML=shell('PERSONAL COLLECTION','These memories make me smile','A gallery of moments, places and people.','<p class="empty-state">Photographs will be added here.</p>');else if(h==='achievements')view.innerHTML=shell('PERSONAL RECORD / SELECTED MILESTONES','Achievements','A few milestones from research, writing, debating and the work of building things.','<div class="achievement-groups"><section class="achievement-group"><div class="achievement-label">01 / DEBATING</div><div class="achievement-feature"><span class="achievement-year">2026</span><div><h2>Double champion, IIT Kanpur</h2><p>Champion of both the British Parliamentary and Asian Parliamentary national tournaments, taking Finals Best Speaker at each.</p></div></div><div class="achievement-feature"><span class="achievement-year">2026</span><div><h2>International circuit</h2><p>Champion, Athena Isegoria Open; Open Grand Finalist and Runner-Up, MIT Debate; Semi-Finalist, Kampala Open Championship and Harvest Open, Philippines.</p></div></div><div class="achievement-feature"><span class="achievement-year">2025–26</span><div><h2>Adjudication</h2><p>Chief Adjudicator, Vietnam Interschool Debating Championship and Baguio Debate Cup. Invited Judge, Harvard World Schools Debating Championship India Invitationals and SOLA Cup, Japan.</p></div></div></section><section class="achievement-group"><div class="achievement-label">02 / RESEARCH & WRITING</div><div class="achievement-feature"><span class="achievement-year">2026</span><div><h2>Best Paper</h2><p>Winner and Best Paper, National Paper Conference hosted by Lady Shri Ram College, University of Delhi, in collaboration with the Hertie School, Berlin, for research on selective mourning and global conflict narratives.</p></div></div><div class="achievement-feature"><span class="achievement-year">2026</span><div><h2>Published research</h2><p>Published in EPIS Insight on France’s air bridge to the Indo-Pacific; contributed writing on China and the Strait of Hormuz to Swarajya and the Journal of 180 Degrees.</p></div></div><div class="achievement-feature"><span class="achievement-year">2026</span><div><h2>Editorial work</h2><p>Co-edited and co-designed the first volume of the New Delhi Review of Books; authored seven book reviews published or forthcoming.</p></div></div></section><section class="achievement-group"><div class="achievement-label">03 / LEADERSHIP & SERVICE</div><div class="achievement-feature"><span class="achievement-year">2023</span><div><h2>Student Leader of the Year</h2><p>Air Chief Marshal N. S. Suri Award for leadership and service, Mount Carmel School, Anand Niketan.</p></div></div><div class="achievement-feature"><span class="achievement-year">2024–26</span><div><h2>Tournament organising</h2><p>Organised five intercollegiate debating tournaments at Ramjas College, drawing more than 1,000 participants in total.</p></div></div><div class="achievement-feature"><span class="achievement-year">2023</span><div><h2>Student Youth Parliament</h2><p>Winner and Best Speaker, Student Youth Parliament, PRS Legislative Research.</p></div></div></section><div class="achievement-footnote">A SELECTION FROM THE NOTEBOOK · MORE TO COME</div></div>');else if(h==='about')view.innerHTML=about();else if(sections[h]){const s=sections[h];view.innerHTML=shell(s.eyebrow,s.title,s.intro,cards(posts.filter(p=>categoryFor(p)===h)));}else home();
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
posts=data.posts;feedError='';status.classList.remove('error');status.querySelector('.status-text').textContent='CONNECTED · '+String(posts.length).padStart(3,'0')+' ENTRIES';status.title='Last updated '+(data.updatedAt||'');route();return;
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