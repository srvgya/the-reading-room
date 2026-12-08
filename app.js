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
view.innerHTML='<section class="home-page"><div class="pinboard" aria-label="Choose a section of The Reading Room"><div class="board-grain" aria-hidden="true"></div><a class="pin-item pin-ramblings" href="#/ramblings"><span class="pin-tack"></span><span class="pin-object-label">Ramblings</span><span class="pin-scribble" aria-hidden="true">✳</span></a><a class="pin-item pin-essays" href="#/personal-essays"><span class="pin-tack"></span><span class="pin-object-label">Personal Essays</span><span class="pin-object-sub" aria-hidden="true">PERSONAL PAPERS</span></a><a class="pin-item pin-books" href="#/books-reviewed"><span class="pin-tack"></span><svg class="shell-art" viewBox="0 0 180 150" aria-hidden="true"><defs><linearGradient id="shell-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c9"/><stop offset=".55" stop-color="#e6b77e"/><stop offset="1" stop-color="#c77d68"/></linearGradient></defs><path d="M90 137C45 137 13 109 17 76 21 39 53 13 90 12c37 1 69 27 73 64 4 33-28 61-73 61Z" fill="url(#shell-fill)" stroke="#9c694d" stroke-width="2"/><path d="M90 135 90 16M90 135 43 36M90 135 18 77M90 135 137 36M90 135 162 77M90 135 62 20M90 135 118 20" fill="none" stroke="#fff5dc" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg><span class="pin-object-label">Books Reviewed</span></a><a class="pin-item pin-collabs" href="#/collaborations"><span class="pin-tack"></span><span class="magnet-art" aria-hidden="true"></span><span class="pin-object-label">Collaborations</span></a><a class="pin-item pin-shelf" href="#/bookshelf"><span class="pin-tack"></span><span class="book-stack" aria-hidden="true"><i></i><i></i><i></i></span><span class="pin-object-label">Bookshelf</span></a><a class="pin-item pin-note" href="#/about"><span class="pin-tack"></span><span class="pin-object-label">About</span><span class="pin-object-sub" aria-hidden="true">THE READING ROOM</span></a><span class="board-sticker sticker-one" aria-hidden="true">✳</span><span class="board-sticker sticker-two" aria-hidden="true">✷</span><span class="board-thread" aria-hidden="true"></span></div></section>';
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
if(savedTheme==='dark')document.documentElement.dataset.theme='dark';
function syncThemeButton(){if(!themeToggle)return;const dark=document.documentElement.dataset.theme==='dark';themeToggle.setAttribute('aria-pressed',String(dark));themeToggle.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');themeToggle.querySelector('.theme-label').textContent=dark?'LIGHT':'DARK';}
syncThemeButton();
if(themeToggle)themeToggle.addEventListener('click',()=>{const dark=document.documentElement.dataset.theme==='dark';if(dark)delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme='dark';localStorage.setItem('trr-theme',dark?'light':'dark');syncThemeButton();});
window.addEventListener('hashchange',route);if(!window.location.hash)window.location.hash='/home';route();loadFeed();window.setInterval(loadFeed,5*60*1000);
})();