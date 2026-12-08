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
view.innerHTML='<section class="universe-page" aria-label="Explore The Reading Room"><div class="universe-hud"><span class="universe-coordinate">TRR / DEEP FIELD 001</span><span class="universe-instruction">DRAG TO ORBIT <i>·</i> SELECT A WORLD</span><button class="soundless-control" type="button" id="recenter-universe">RE-CENTRE ↗</button></div><div class="universe-stage" id="universe-stage"><canvas id="universe-canvas" aria-label="Interactive 3D constellation of the archive"></canvas><div class="universe-vignette"></div><div class="universe-orbit orbit-a"></div><div class="universe-orbit orbit-b"></div><div class="universe-orbit orbit-c"></div><a class="world world-ramblings" href="#/ramblings" aria-label="Explore Ramblings"><span class="world-kicker">01 / THOUGHT STREAM</span><strong>Ramblings</strong><small>Loose signals & passing thoughts</small><i class="world-planet planet-gold"></i></a><a class="world world-essays" href="#/personal-essays" aria-label="Explore Personal Essays"><span class="world-kicker">02 / INNER ORBIT</span><strong>Personal Essays</strong><small>Memory, life & the self</small><i class="world-planet planet-lilac"></i></a><a class="world world-books" href="#/books-reviewed" aria-label="Explore Books Reviewed"><span class="world-kicker">03 / ARCHIVE OF IDEAS</span><strong>Books Reviewed</strong><small>Worlds between covers</small><i class="world-planet planet-blue"></i></a><a class="world world-collabs" href="#/collaborations" aria-label="Explore Collaborations"><span class="world-kicker">04 / SHARED SIGNAL</span><strong>Collaborations</strong><small>Other minds, other voices</small><i class="world-planet planet-coral"></i></a><a class="world world-shelf" href="#/bookshelf" aria-label="Explore the Bookshelf"><span class="world-kicker">05 / ORBITAL LIBRARY</span><strong>Bookshelf</strong><small>Things worth keeping</small><i class="world-planet planet-green"></i></a><a class="world world-about" href="#/about" aria-label="About The Reading Room"><span class="world-kicker">00 / ORIGIN</span><strong>About</strong><small>The keeper of this universe</small><i class="world-planet planet-pearl"></i></a><div class="pop-culture-constellation" aria-label="Cultural signals"><span class="culture-label">CULTURAL DEBRIS</span><span class="culture-signal signal-truman">THE TRUMAN SHOW <b>✳</b></span><span class="culture-signal signal-twin">TWIN PEAKS <b>☾</b></span><span class="culture-signal signal-space">2001: A SPACE ODYSSEY <b>◒</b></span><span class="culture-signal signal-ghibli">STUDIO GHIBLI <b>✧</b></span><span class="culture-signal signal-music">SIDE B / PLAY AGAIN <b>♫</b></span></div><div class="universe-caption"><span>AN ARCHIVE OF CURIOSITY</span><span>EST. MMXXVI <i>·</i> NEW DELHI</span></div></div><div class="universe-footerline"><span>MOVE THROUGH THE ORBITS. FOLLOW WHAT CATCHES YOUR EYE.</span><span id="universe-state">FIELD STABLE · 6 WORLDS DETECTED</span></div></section>';
initUniverse();
}
async function initUniverse(){
const stage=document.getElementById('universe-stage'),canvas=document.getElementById('universe-canvas');
if(!stage||!canvas)return;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let scene,renderer,camera,worldGroup,raf=0,dragging=false,lastX=0,lastY=0,velocityX=0,velocityY=0;
const setState=s=>{const el=document.getElementById('universe-state');if(el)el.textContent=s;};
try{
const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x080d19,.025);
camera=new THREE.PerspectiveCamera(42,stage.clientWidth/stage.clientHeight,.1,100);camera.position.set(0,0,18);
renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(stage.clientWidth,stage.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
scene.add(new THREE.AmbientLight(0xb7c6e5,1.25));
const key=new THREE.PointLight(0xffdfb0,95,70);key.position.set(-7,7,12);scene.add(key);
const rim=new THREE.PointLight(0x6f91ff,55,60);rim.position.set(8,-4,-5);scene.add(rim);
worldGroup=new THREE.Group();scene.add(worldGroup);
const starCount=1800,positions=new Float32Array(starCount*3);
for(let i=0;i<starCount;i++){const radius=THREE.MathUtils.randFloat(12,48),theta=Math.random()*Math.PI*2,phi=Math.acos(THREE.MathUtils.randFloatSpread(2));positions[i*3]=radius*Math.sin(phi)*Math.cos(theta);positions[i*3+1]=radius*Math.cos(phi);positions[i*3+2]=radius*Math.sin(phi)*Math.sin(theta);}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xc8d8ff,size:.055,transparent:true,opacity:.8}));scene.add(stars);
const makePlanet=(x,y,z,r,color,detail=0)=>{
const group=new THREE.Group();group.position.set(x,y,z);worldGroup.add(group);
const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,64,48),new THREE.MeshStandardMaterial({color,roughness:.62,metalness:.12}));group.add(mesh);
const glow=new THREE.Mesh(new THREE.SphereGeometry(r*1.13,40,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.075,side:THREE.BackSide}));group.add(glow);
if(detail){const ring=new THREE.Mesh(new THREE.TorusGeometry(r*1.55,.035,8,120),new THREE.MeshStandardMaterial({color:detail,roughness:.45,metalness:.55}));ring.rotation.x=1.18;ring.rotation.y=.22;group.add(ring);}
return group;
};
const planets=[makePlanet(-5.1,2.4,-1,1.25,0xd8a85e,0xb98c63),makePlanet(1.3,3.1,-2,.88,0x9a8dbb),makePlanet(4.8,.1,-1,1.48,0x6f9fb0,0xb9c5c9),makePlanet(-2.5,-2.5,-.5,.72,0xd88970),makePlanet(3.2,-3.1,-2,1.05,0x779477,0xb5c18c),makePlanet(-.1,.1,-4,.48,0xd9d3c4)];
const asteroidGeo=new THREE.IcosahedronGeometry(.13,1),asteroidMat=new THREE.MeshStandardMaterial({color:0x9d9a91,roughness:1});
for(let i=0;i<95;i++){const a=i/95*Math.PI*2,r=6.3+Math.random()*.9,m=new THREE.Mesh(asteroidGeo,asteroidMat);m.position.set(Math.cos(a)*r,Math.sin(a)*r*.42,(Math.random()-.5)*1.7);m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);m.scale.setScalar(.35+Math.random()*1.1);worldGroup.add(m);}
const resize=()=>{if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
window.addEventListener('resize',resize);
const down=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;stage.classList.add('is-dragging');};
const move=e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;velocityY=dx*.003;velocityX=dy*.003;worldGroup.rotation.y+=velocityY;worldGroup.rotation.x+=velocityX;lastX=e.clientX;lastY=e.clientY;};
const up=()=>{dragging=false;stage.classList.remove('is-dragging');};
stage.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
document.getElementById('recenter-universe')?.addEventListener('click',()=>{worldGroup.rotation.set(0,0,0);setState('ORBIT RESET · 6 WORLDS DETECTED');});
const animate=()=>{raf=requestAnimationFrame(animate);if(!reduced&&!dragging){worldGroup.rotation.y+=.0009+velocityY*.2;worldGroup.rotation.x+=(0-worldGroup.rotation.x)*.002;planets.forEach((p,i)=>{p.rotation.y+=.0015+(i*.0002);});stars.rotation.y-=.000025;}renderer.render(scene,camera);};
animate();setState('3D FIELD ONLINE · DRAG TO EXPLORE');
window.addEventListener('hashchange',()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);stage.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);},{once:true});
}catch(error){canvas.hidden=true;stage.classList.add('no-webgl');setState('STATIC FIELD · INTERACTIVE ORBITS AVAILABLE');}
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