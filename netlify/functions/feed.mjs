const FEED_URLS=['https://sarvagyaa.substack.com/feed?max=1000','https://sarvagyaa.substack.com/feed'];
function decodeEntities(v=''){return v.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&').trim();}
function tag(xml,name){const m=xml.match(new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+name+'\\s*>','i'));return m?decodeEntities(m[1]):'';}
function tags(xml,name){return[...xml.matchAll(new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+name+'\\s*>','gi'))].map(m=>decodeEntities(m[1]));}
function plainText(h=''){return decodeEntities(h.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')).trim();}
function slugFrom(link,guid){const s=link||guid||'',m=s.match(/\/p\/([^/?#]+)/i);return m?m[1]:s.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'');}
function extractImage(h=''){const m=h.match(/<img[^>]+src=["']([^"']+)["']/i);return m?m[1]:'';}
function parseFeed(xml){
let items=[...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map(m=>m[1]);
if(!items.length)items=[...xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)].map(m=>m[1]);
return items.map(item=>{
const title=plainText(tag(item,'title'));let link=tag(item,'link');
if(!link){const lm=item.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?\s*>/i);link=lm?lm[1]:'';}
const guid=tag(item,'guid')||tag(item,'id'),content=tag(item,'content:encoded')||tag(item,'content')||tag(item,'description')||tag(item,'summary'),description=tag(item,'description')||tag(item,'summary');
let categories=tags(item,'category').map(plainText).filter(Boolean);
if(!categories.length)for(const m of item.matchAll(/<category[^>]+(?:term|label)=["']([^"']+)["'][^>]*\/?\s*>/gi))categories.push(plainText(m[1]));
return{id:guid||link,slug:slugFrom(link,guid),title,link,date:tag(item,'pubDate')||tag(item,'published')||tag(item,'updated'),author:tag(item,'dc:creator')||tag(item,'author'),category:categories[0]||'',categories,subtitle:plainText(tag(item,'itunes:subtitle')||tag(item,'subtitle')),excerpt:plainText(description||content).slice(0,280),image:extractImage(content)||extractImage(description),content};
}).filter(p=>p.title&&p.content);
}
export default async()=>{
let last='Substack did not return a readable RSS feed';
for(const url of FEED_URLS){try{
const response=await fetch(url,{redirect:'follow',headers:{'User-Agent':'Mozilla/5.0 (compatible; TheReadingRoom/1.0)','Accept':'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8'}});
if(!response.ok)throw new Error('Substack returned HTTP '+response.status);
const xml=await response.text();if(!/<(?:rss|feed|rdf:RDF)\b/i.test(xml))throw new Error('The response was not an RSS or Atom document');
const posts=parseFeed(xml);if(!posts.length)throw new Error('The feed loaded, but no readable article entries were found');
return new Response(JSON.stringify({posts,updatedAt:new Date().toISOString(),source:'substack-rss'}),{status:200,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=120, s-maxage=120','Access-Control-Allow-Origin':'*'}});
}catch(e){last=e.message||String(e);}}
return new Response(JSON.stringify({error:'Unable to retrieve the Substack feed',detail:last}),{status:502,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
};