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
function home(){
view.innerHTML='<section class="rr-home" aria-label="The Reading Room interactive home">'+
'<a class="rr-corner" href="#/home">THE READING ROOM<span>.</span></a><button class="rr-theme-toggle" type="button" data-rr-theme aria-label="Switch colour theme">◐</button><button class="rr-theme-toggle" type="button" data-rr-theme aria-label="Switch colour theme">◐</button>'+
'<div class="rr-stage">'+
'<img class="rr-star rr-star-a" src="/assets/hanging-stars.webp" alt="" data-rr-drag style="--x:12%;--y:12%;--w:clamp(120px,17vw,230px);--rot:-5deg">'+
'<img class="rr-star rr-star-b" src="/assets/hanging-stars.webp" alt="" data-rr-drag style="--x:86%;--y:17%;--w:clamp(105px,15vw,200px);--rot:8deg">'+
'<img class="rr-star rr-star-c" src="/assets/hanging-stars.webp" alt="" data-rr-drag style="--x:18%;--y:79%;--w:clamp(105px,15vw,200px);--rot:4deg">'+
'<img class="rr-star rr-star-d" src="/assets/hanging-stars.webp" alt="" data-rr-drag style="--x:87%;--y:78%;--w:clamp(120px,17vw,230px);--rot:-8deg">'+
'<a class="rr-object rr-welcome" href="#/archive" data-rr-drag style="--x:50%;--y:29%;--w:clamp(260px,43vw,590px);--rot:-2deg" aria-label="Welcome to my world, open the archive"><img src="/assets/welcome-world.webp" alt="Welcome to my world"></a>'+
'<a class="rr-object rr-memories" href="#/memories" data-rr-drag style="--x:25%;--y:67%;--w:clamp(235px,34vw,460px);--rot:-7deg" aria-label="These memories make me smile, open the photo gallery"><img src="/assets/memories-plate.webp" alt="These memories make me smile"></a>'+
'<a class="rr-object rr-achievement" href="#/achievements" data-rr-drag style="--x:76%;--y:66%;--w:clamp(270px,38vw,520px);--rot:4deg" aria-label="Achievement made, open achievements"><img src="/assets/achievement-made.webp" alt="Achievement made"></a>'+
'<span class="rr-handnote rr-note-one" data-rr-drag style="--x:50%;--y:85%;--rot:3deg">little things, kept close ♡</span>'+
'<span class="rr-handnote rr-note-two" data-rr-drag style="--x:51%;--y:11%;--rot:-4deg">a collection of things I love</span>'+
'<span class="rr-instruction">MOVE THE PIECES · FOLLOW WHAT YOU LIKE</span>'+
'</div></section>';
const stage=view.querySelector('.rr-stage');let active=null,offset={x:0,y:0},moved=false;
try{const saved=JSON.parse(localStorage.getItem('trr-opening-layout')||'[]');stage.querySelectorAll('[data-rr-drag]').forEach((el,i)=>{const s=saved[i];if(s){['x','y','rot'].forEach(k=>{if(s[k])el.style.setProperty('--'+k,s[k]);});}});}catch(e){}
stage.querySelectorAll('[data-rr-drag]').forEach(el=>{
el.addEventListener('pointerdown',e=>{if(e.button!==0)return;active=el;moved=false;const b=el.getBoundingClientRect();offset={x:e.clientX-(b.left+b.width/2),y:e.clientY-(b.top+b.height/2)};el.classList.add('rr-moving');el.setPointerCapture(e.pointerId);});
el.addEventListener('pointermove',e=>{if(active!==el)return;const b=stage.getBoundingClientRect();const x=Math.max(3,Math.min(97,(e.clientX-offset.x-b.left)/b.width*100));const y=Math.max(4,Math.min(96,(e.clientY-offset.y-b.top)/b.height*100));if(Math.abs(x-parseFloat(el.style.getPropertyValue('--x')))>1||Math.abs(y-parseFloat(el.style.getPropertyValue('--y')))>1)moved=true;el.style.setProperty('--x',x+'%');el.style.setProperty('--y',y+'%');});
const finish=()=>{if(active===el){active=null;el.classList.remove('rr-moving');if(moved){el.dataset.moved='true';setTimeout(()=>delete el.dataset.moved,250);try{localStorage.setItem('trr-opening-layout',JSON.stringify([...stage.querySelectorAll('[data-rr-drag]')].map(n=>({x:n.style.getPropertyValue('--x'),y:n.style.getPropertyValue('--y'),rot:n.style.getPropertyValue('--rot')}))));}catch(e){}}}};
el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish);el.addEventListener('click',e=>{if(el.dataset.moved==='true'){e.preventDefault();e.stopPropagation();}});
});
}
function startScreen(){
view.innerHTML='<section class="rr-start-screen" aria-label="Enter The Reading Room"><button class="rr-start-button" type="button" aria-label="Start"><img src="/assets/start-button.webp" alt="Start"></button></section>';
view.querySelector('.rr-start-button').addEventListener('click',()=>{sessionStorage.setItem('trr-entered','1');route();});
}
function archive(){
const links=[['Ramblings','Loose thoughts and passing observations','#/ramblings'],['Personal Essays','Longer pieces and first-person writing','#/personal-essays'],['Books Reviewed','Books read closely and argued with','#/books-reviewed'],['Collaborations','Writing made with others','#/collaborations'],['The Bookshelf','A growing reading register','#/bookshelf'],['About','A note from the keeper of this place','#/about']];
view.innerHTML='<section class="rr-subpage"><a class="rr-corner" href="#/home">THE READING ROOM<span>.</span></a><button class="rr-theme-toggle" type="button" data-rr-theme aria-label="Switch colour theme">◐</button><a class="rr-back" href="#/home">← BACK TO MY WORLD</a><h1>Welcome to my world.</h1><p class="rr-subtitle">A little archive of things I have read, written, collected and kept.</p><div class="rr-archive-links">'+links.map((x,i)=>'<a href="'+x[2]+'" class="rr-archive-link"><span>0'+(i+1)+'</span><strong>'+x[0]+'</strong><small>'+x[1]+'</small><b>↗</b></a>').join('')+'</div></section>';
}
function memories(){
view.innerHTML='<section class="rr-subpage rr-memory-page"><a class="rr-corner" href="#/home">THE READING ROOM<span>.</span></a><button class="rr-theme-toggle" type="button" data-rr-theme aria-label="Switch colour theme">◐</button><a class="rr-back" href="#/home">← BACK TO MY WORLD</a><h1>These memories make me smile.</h1><p class="rr-subtitle">A little gallery of people, places and moments. Photographs will find their place here.</p><div class="rr-memory-empty">A PLACE FOR THE THINGS I WANT TO REMEMBER <span>♡</span></div></section>';
}
function achievements(){
view.innerHTML='<section class="rr-subpage rr-achievement-page"><a class="rr-corner" href="#/home">THE READING ROOM<span>.</span></a><button class="rr-theme-toggle" type="button" data-rr-theme aria-label="Switch colour theme">◐</button><a class="rr-back" href="#/home">← BACK TO MY WORLD</a><h1>Achievement made!</h1><p class="rr-subtitle">A record of milestones, tournaments, work and things worth celebrating.</p><div class="rr-memory-empty">THE ACHIEVEMENTS ARE WAITING TO BE ADDED <span>✳</span></div></section>';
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
const raw=window.location.hash;const h=raw.startsWith('#/')?raw.slice(2):raw.slice(1);const isRead=h.startsWith('read/');const slug=isRead?h.slice(5):'';
if(!sessionStorage.getItem('trr-entered')){startScreen();return;}
if(isRead)article(decodeURIComponent(slug));else if(h==='archive')archive();else if(h==='memories')memories();else if(h==='achievements')achievements();else if(h==='home'||!h)home();else if(h==='bookshelf')view.innerHTML=bookshelf();else if(h==='about')view.innerHTML=about();else if(sections[h]){const s=sections[h];view.innerHTML=shell(s.eyebrow,s.title,s.intro,cards(posts.filter(p=>categoryFor(p)===h)));}else home();
if(menu)menu.classList.remove('open');if(toggle)toggle.setAttribute('aria-expanded','false');
document.querySelectorAll('.main-nav a').forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#/'+h));
if(!isRead)document.title='The Reading Room — Sarvagya';window.scrollTo({top:0,behavior:'instant'});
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
document.documentElement.dataset.theme=savedTheme==='light'?'light':'dark';
document.addEventListener('click',e=>{const t=e.target.closest('[data-rr-theme]');if(!t)return;const light=document.documentElement.dataset.theme==='light';document.documentElement.dataset.theme=light?'dark':'light';localStorage.setItem('trr-theme',light?'dark':'light');});
function syncThemeButton(){if(!themeToggle)return;const dark=document.documentElement.dataset.theme==='dark';themeToggle.setAttribute('aria-pressed',String(dark));themeToggle.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');themeToggle.querySelector('.theme-label').textContent=dark?'LIGHT':'DARK';}
syncThemeButton();
if(themeToggle)themeToggle.addEventListener('click',()=>{const dark=document.documentElement.dataset.theme==='dark';if(dark)delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme='dark';localStorage.setItem('trr-theme',dark?'light':'dark');syncThemeButton();});
window.addEventListener('hashchange',route);if(!window.location.hash)window.location.hash='/home';route();loadFeed();window.setInterval(loadFeed,5*60*1000);
})();