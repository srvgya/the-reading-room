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
const atlas='/assets/collage-atlas.jpg';
const sticker=(name,label,href,x,y,w,rot,px,py)=>'<a class="mw-sticker '+name+'" href="'+href+'" data-mw-drag style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;--rot:'+rot+'deg;--px:'+px+'%;--py:'+py+'%" aria-label="'+label+'" title="'+label+'"></a>';
view.innerHTML='<section class="world-home"><div class="mw-topline"><span>THE READING ROOM</span><span>A PERSONAL ARCHIVE / NEW DELHI</span></div><div class="mw-stage" aria-label="An interactive collage of my world">'+
'<div class="mw-scribble mw-scribble-a">little things, big feelings</div><div class="mw-scribble mw-scribble-b">collected along the way ✳</div>'+
'<div class="mw-earth" data-mw-earth tabindex="0" role="img" aria-label="Drag to turn my world"><div class="mw-earth-image"></div><span class="mw-earth-orbit"></span></div>'+
'<h1 class="mw-title"><span>my</span><span>world</span></h1>'+
'<a class="mw-paper mw-paper-blue" href="#/about" data-mw-drag style="--x:42%;--y:9%;--rot:-5deg"><small>WELCOME TO</small><strong>my little corner<br>of the internet.</strong><i>— S.</i></a>'+
'<a class="mw-paper mw-paper-yellow" href="#/ramblings" data-mw-drag style="--x:71%;--y:12%;--rot:6deg"><small>REMINDER</small><strong>Stay curious.<br>Keep looking.</strong><i>OKAY ✓</i></a>'+
sticker('mw-eightball','A little luck','#/ramblings',7,15,10,-12,66.7,0)+
sticker('mw-shark','Keep swimming','#/ramblings',23,4,12,9,100,0)+
sticker('mw-flower','A blue flower','#/personal-essays',82,7,12,-8,66.7,33.3)+
sticker('mw-record','Now playing','#/bookshelf',84,39,14,8,100,33.3)+
sticker('mw-butterfly','A little wonder','#/personal-essays',5,57,13,-9,0,66.7)+
sticker('mw-camera','Collected memories','#/collaborations',88,73,12,-6,33.3,66.7)+
sticker('mw-megaphone','Hear an announcement','#/collaborations',3,30,15,-12,66.7,66.7)+
sticker('mw-player','Play something','#/bookshelf',67,25,19,-3,100,66.7)+
sticker('mw-sunflower','A sunflower','#/personal-essays',33,83,15,8,0,100)+
sticker('mw-waves','A little ocean','#/ramblings',0,76,24,2,33.3,100)+
sticker('mw-stamp','Postcard from somewhere','#/about',77,85,10,7,66.7,100)+
sticker('mw-note','A note to keep','#/personal-essays',49,84,12,-5,100,100)+
'<button class="mw-announcement" type="button" data-mw-announce aria-label="Hear a little announcement">✳</button>'+
'<div class="mw-bottom-note">DRAG THE OBJECTS · TURN THE EARTH · FOLLOW WHAT CATCHES YOUR EYE</div></div>'+
'<div class="mw-footer"><span>AN ONGOING COLLECTION OF WRITING, READING & OTHER OBSESSIONS</span><button type="button" data-mw-shuffle>SHUFFLE THE WORLD ↻</button><button type="button" data-mw-reset>RESET ↺</button></div><div class="mw-toast" role="status" aria-live="polite"></div></section>';
const stage=view.querySelector('.mw-stage'),toast=view.querySelector('.mw-toast');
let active=null,offset={x:0,y:0},moved=false,earthStart=null,earthTurn=0;
function persist(){try{localStorage.setItem('trr-my-world',JSON.stringify([...stage.querySelectorAll('[data-mw-drag]')].map(el=>({x:el.style.getPropertyValue('--x'),y:el.style.getPropertyValue('--y'),rot:el.style.getPropertyValue('--rot')}))))}catch(e){}}
try{const saved=JSON.parse(localStorage.getItem('trr-my-world')||'[]');stage.querySelectorAll('[data-mw-drag]').forEach((el,i)=>{if(saved[i]){if(saved[i].x)el.style.setProperty('--x',saved[i].x);if(saved[i].y)el.style.setProperty('--y',saved[i].y);if(saved[i].rot)el.style.setProperty('--rot',saved[i].rot);}})}catch(e){}
stage.querySelectorAll('[data-mw-drag]').forEach(el=>{
el.addEventListener('pointerdown',e=>{if(e.button!==0)return;active=el;moved=false;const b=el.getBoundingClientRect();offset={x:e.clientX-(b.left+b.width/2),y:e.clientY-(b.top+b.height/2)};el.classList.add('mw-moving');el.setPointerCapture(e.pointerId);});
el.addEventListener('pointermove',e=>{if(active!==el)return;const b=stage.getBoundingClientRect();const x=Math.max(2,Math.min(98,(e.clientX-offset.x-b.left)/b.width*100));const y=Math.max(2,Math.min(98,(e.clientY-offset.y-b.top)/b.height*100));if(Math.abs(x-parseFloat(el.style.getPropertyValue('--x')))>1||Math.abs(y-parseFloat(el.style.getPropertyValue('--y')))>1)moved=true;el.style.setProperty('--x',x+'%');el.style.setProperty('--y',y+'%');});
const finish=()=>{if(active===el){active=null;el.classList.remove('mw-moving');if(moved){el.dataset.moved='true';setTimeout(()=>delete el.dataset.moved,250);persist();}}};el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish);
el.addEventListener('click',e=>{if(el.dataset.moved==='true'){e.preventDefault();e.stopPropagation();}});
});
const earth=stage.querySelector('[data-mw-earth]');
earth.addEventListener('pointerdown',e=>{earthStart={x:e.clientX,turn:earthTurn};earth.setPointerCapture(e.pointerId);});
earth.addEventListener('pointermove',e=>{if(!earthStart)return;earthTurn=earthStart.turn+(e.clientX-earthStart.x)*.5;earth.style.setProperty('--turn',earthTurn+'deg');});
earth.addEventListener('pointerup',()=>earthStart=null);earth.addEventListener('pointercancel',()=>earthStart=null);
earth.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){earthTurn+=(e.key==='ArrowLeft'?-12:12);earth.style.setProperty('--turn',earthTurn+'deg');}});
view.querySelector('[data-mw-announce]').addEventListener('click',()=>{toast.textContent='Psst… welcome to my world. Have a look around.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2800);});
view.querySelector('[data-mw-shuffle]').addEventListener('click',()=>{stage.querySelectorAll('[data-mw-drag]').forEach(el=>{el.style.setProperty('--x',(4+Math.random()*90)+'%');el.style.setProperty('--y',(5+Math.random()*87)+'%');el.style.setProperty('--rot',(Math.random()*26-13)+'deg');});persist();});
view.querySelector('[data-mw-reset]').addEventListener('click',()=>{localStorage.removeItem('trr-my-world');home();});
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
const h=window.location.hash.replace(/^#\/?/,'');const m=h.match(/^read\/(.+)$/);
if(m)article(decodeURIComponent(m[1]));else if(h==='bookshelf')view.innerHTML=bookshelf();else if(h==='about')view.innerHTML=about();else if(sections[h]){const s=sections[h];view.innerHTML=shell(s.eyebrow,s.title,s.intro,cards(posts.filter(p=>categoryFor(p)===h)));}else home();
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
document.documentElement.dataset.theme=savedTheme==='light'?'light':'dark';
function syncThemeButton(){if(!themeToggle)return;const dark=document.documentElement.dataset.theme==='dark';themeToggle.setAttribute('aria-pressed',String(dark));themeToggle.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');themeToggle.querySelector('.theme-label').textContent=dark?'LIGHT':'DARK';}
syncThemeButton();
if(themeToggle)themeToggle.addEventListener('click',()=>{const dark=document.documentElement.dataset.theme==='dark';if(dark)delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme='dark';localStorage.setItem('trr-theme',dark?'light':'dark');syncThemeButton();});
window.addEventListener('hashchange',route);if(!window.location.hash)window.location.hash='/home';route();loadFeed();window.setInterval(loadFeed,5*60*1000);
})();