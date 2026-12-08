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
const exhibits=[
{id:'ramblings',title:'Ramblings',kicker:'FIELD NOTES / 01',kind:'paper',x:17,y:27,r:-4,preview:'Fragments, observations & unfinished thoughts.',body:'A cabinet for loose observations, passing preoccupations and ideas that have not yet found a home. The margins are part of the work.'},
{id:'essays',title:'Personal Essays',kicker:'PERSONAL PAPERS / 02',kind:'canvas',x:48,y:22,r:2,preview:'Things remembered, reconsidered, lived.',body:'Longer reflections on memory, politics, culture and everyday life. Essays gathered as objects with a little room around them.'},
{id:'books',title:'Books Reviewed',kicker:'READING ROOM / 03',kind:'book',x:79,y:31,r:4,preview:'Books to argue with. Books to keep.',body:'Reviews, reading notes and conversations with books. A record of what stayed, what resisted, and what deserved a second look.'},
{id:'collabs',title:'Collaborations',kicker:'IN COMPANY / 04',kind:'photo',x:27,y:72,r:3,preview:'Ideas made with other people.',body:'Interviews, commissioned work, conversations and projects built in company. A collection of shared perspectives.'},
{id:'shelf',title:'The Bookshelf',kicker:'OBJECTS & REFERENCES / 05',kind:'ticket',x:66,y:72,r:-3,preview:'A living register of books and references.',body:'A growing catalogue of books, passages, marginalia, records and things worth returning to.'},
{id:'about',title:'About this place',kicker:'THE KEEPER / 00',kind:'note',x:88,y:77,r:2,preview:'A personal archive by Sarvagya.',body:'The Reading Room is my personal space for writing and collecting. I write about political life, books, culture and the things that make the world a little more legible.'}
];
let saved={};try{saved=JSON.parse(localStorage.getItem('trr-board-layout')||'{}')||{};}catch(e){}
let custom=[];try{custom=JSON.parse(localStorage.getItem('trr-custom-notes')||'[]')||[];}catch(e){}
const objectMarkup=(item,isCustom=false)=>{
const compact=window.matchMedia('(max-width:760px)').matches;const mobilePositions={ramblings:{x:26,y:17},essays:{x:74,y:17},books:{x:26,y:49},collabs:{x:74,y:49},shelf:{x:26,y:81},about:{x:74,y:81}};const pos=saved[item.id]||(compact?{...item,...(mobilePositions[item.id]||{})}:item);
return '<article class="museum-object object-'+esc(item.kind||'note')+(isCustom?' custom-object':'')+'" data-object-id="'+esc(item.id)+'" style="--x:'+pos.x+'%;--y:'+pos.y+'%;--rotation:'+(pos.r||0)+'deg">'+
'<button class="object-grip" type="button" aria-label="Drag '+esc(item.title)+' to rearrange"><span>✣</span><span>HOLD & MOVE</span></button>'+
'<div class="object-art" aria-hidden="true"><span class="art-mark"></span><span class="art-number">'+(isCustom?'NOTE':esc(item.kicker.split('/')[1]||'TRR'))+'</span></div>'+
'<div class="object-copy"><div class="object-kicker">'+esc(item.kicker||'PERSONAL NOTE')+'</div><h2>'+esc(item.title)+'</h2><p class="object-preview handwriting">'+esc(item.preview||item.body)+'</p>'+
'<div class="object-actions">'+(item.href?'<a href="'+esc(item.href)+'">EXPLORE ↗</a>':'')+'<button type="button" class="open-object" data-open-note="'+esc(item.id)+'">OPEN NOTE <span>↗</span></button></div></div><span class="object-pin" aria-hidden="true"></span></article>';
};
view.innerHTML='<section class="museum-home"><div class="museum-intro"><div><div class="museum-eyebrow"><span class="live-mark"></span> PRIVATE COLLECTION · NEW DELHI</div><h1>A room for<br><em>curious things.</em></h1><p class="museum-deck">Writing, books, references and things I keep coming back to.</p></div><div class="museum-side-note"><span>THE READING ROOM</span><p class="handwriting">“A personal archive is a portrait assembled over time.”</p><small>— A NOTE TO SELF</small></div></div>'+
'<div class="gallery-heading"><div><span class="gallery-overline">EXHIBITION 001 / THE PERSONAL ARCHIVE</span><h2>The notice board</h2></div><div class="gallery-tools"><span class="drag-hint">DRAG THE OBJECTS · OPEN THE NOTES</span><button type="button" class="gallery-reset">RESET LAYOUT ↺</button><button type="button" class="add-note-trigger">＋ PIN A NOTE</button></div></div>'+
'<div class="museum-wall" aria-label="Interactive notice board. Drag objects by their top handle, open notes, or add your own."><div class="wall-light wall-light-a"></div><div class="wall-light wall-light-b"></div><div class="wall-label">COLLECTION OF THOUGHTS <span>— 2026</span></div>'+exhibits.map(x=>objectMarkup({...x,href:x.id==='shelf'?'#/bookshelf':x.id==='about'?'#/about':'#/'+(x.id==='essays'?'personal-essays':x.id==='books'?'books-reviewed':x.id==='collabs'?'collaborations':x.id)})).join('')+custom.map(x=>objectMarkup(x,true)).join('')+'<div class="wall-caption">PLEASE TOUCH THE EXHIBITS <span>·</span> EVERYTHING IS A WORK IN PROGRESS</div></div>'+
'<div class="museum-footnote"><span>AN ARCHIVE IN MOTION</span><span>MOVE THINGS AROUND. MAKE YOUR OWN ORDER.</span></div>'+
'<div class="note-overlay" hidden><div class="note-backdrop" data-close-note></div><section class="note-detail" role="dialog" aria-modal="true" aria-labelledby="note-detail-title"><button class="note-close" type="button" data-close-note aria-label="Close note">×</button><div class="note-detail-kicker">THE READING ROOM / MARGINALIA</div><h2 id="note-detail-title"></h2><div class="note-detail-body handwriting"></div><div class="note-detail-footer">A NOTE FROM THE COLLECTION <span>✳</span></div></section></div>'+
'<div class="note-editor-overlay" hidden><div class="note-backdrop" data-close-editor></div><form class="note-editor" aria-label="Create a personal note"><button class="note-close" type="button" data-close-editor aria-label="Close editor">×</button><div class="note-detail-kicker">ADD TO THE WALL / PERSONAL MARGINALIA</div><label>NOTE TITLE<input name="title" maxlength="54" required placeholder="A thought worth keeping"></label><label>YOUR NOTE<textarea name="body" maxlength="360" required rows="5" placeholder="Write something in your own words…"></textarea></label><div class="editor-actions"><span>Saved in this browser</span><button type="submit">PIN TO THE WALL ↗</button></div></form></div></section>';
const wall=view.querySelector('.museum-wall'),overlay=view.querySelector('.note-overlay'),editor=view.querySelector('.note-editor-overlay');
const allItems=[...exhibits,...custom];
function persistLayout(){const next={};wall.querySelectorAll('.museum-object').forEach(el=>{next[el.dataset.objectId]={x:parseFloat(el.style.getPropertyValue('--x'))||parseFloat(getComputedStyle(el).getPropertyValue('--x'))||50,y:parseFloat(el.style.getPropertyValue('--y'))||50,r:parseFloat(el.style.getPropertyValue('--rotation'))||0};});localStorage.setItem('trr-board-layout',JSON.stringify(next));}
let active=null,offset={x:0,y:0};
wall.querySelectorAll('.museum-object').forEach(el=>{
const grip=el.querySelector('.object-grip');
grip.addEventListener('pointerdown',e=>{if(e.button!==0)return;active=el;const rect=wall.getBoundingClientRect(),box=el.getBoundingClientRect();offset.x=e.clientX-(box.left+box.width/2);offset.y=e.clientY-(box.top+box.height/2);el.classList.add('is-dragging');grip.setPointerCapture?.(e.pointerId);e.preventDefault();});
grip.addEventListener('pointermove',e=>{if(active!==el)return;const rect=wall.getBoundingClientRect();const x=Math.max(8,Math.min(92,((e.clientX-offset.x-rect.left)/rect.width)*100));const y=Math.max(12,Math.min(88,((e.clientY-offset.y-rect.top)/rect.height)*100));el.style.setProperty('--x',x+'%');el.style.setProperty('--y',y+'%');});
const finish=()=>{if(active===el){el.classList.remove('is-dragging');active=null;persistLayout();}};
grip.addEventListener('pointerup',finish);grip.addEventListener('pointercancel',finish);
});
wall.addEventListener('click',e=>{
const rotate=e.target.closest('.object-rotate');
if(rotate){const el=rotate.closest('.museum-object'),r=(parseFloat(el.style.getPropertyValue('--rotation'))||0)+12;el.style.setProperty('--rotation',r+'deg');persistLayout();return;}
const open=e.target.closest('[data-open-note]');if(!open)return;
const item=allItems.find(x=>x.id===open.dataset.openNote);if(!item)return;
view.querySelector('#note-detail-title').textContent=item.title;view.querySelector('.note-detail-body').textContent=item.body||item.preview;overlay.hidden=false;
});
wall.querySelectorAll('.museum-object').forEach(el=>{const grip=el.querySelector('.object-grip');const rotate=document.createElement('button');rotate.type='button';rotate.className='object-rotate';rotate.textContent='↻';rotate.setAttribute('aria-label','Rotate object');el.appendChild(rotate);});
view.querySelector('.gallery-reset').addEventListener('click',()=>{localStorage.removeItem('trr-board-layout');home();});
view.querySelectorAll('[data-close-note]').forEach(x=>x.addEventListener('click',()=>overlay.hidden=true));
view.querySelector('.add-note-trigger').addEventListener('click',()=>{editor.hidden=false;editor.querySelector('input').focus();});
view.querySelectorAll('[data-close-editor]').forEach(x=>x.addEventListener('click',()=>editor.hidden=true));
view.querySelector('.note-editor').addEventListener('submit',e=>{
e.preventDefault();const fd=new FormData(e.currentTarget),title=String(fd.get('title')||'').trim(),body=String(fd.get('body')||'').trim();if(!title||!body)return;
const id='note-'+Date.now(),note={id,title,body,preview:body,kicker:'PERSONAL MARGINALIA',kind:'note',x:50,y:88,r:0};
custom.push(note);localStorage.setItem('trr-custom-notes',JSON.stringify(custom));persistLayout();home();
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