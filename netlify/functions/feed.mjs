const FEED_URL = 'https://sarvagyaa.substack.com/feed?max=1000';

function decodeEntities(value = '') {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
}

function tag(xml, name) {
  const escaped = name.replace(':', '\\:');
  const match = xml.match(new RegExp('<' + escaped + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + escaped + '\\s*>', 'i'));
  return match ? decodeEntities(match[1]) : '';
}

function plainText(html) {
  return decodeEntities(html.replace(/<script[\\s\\S]*?<\\/script>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ')).trim();
}

function slugFrom(link, guid) {
  const source = link || guid || '';
  const match = source.match(/\\/p\\/([^/?#]+)/i);
  return match ? match[1] : source.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
}

function extractImage(html) {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : '';
}

export default async () => {
  try {
    const response = await fetch(FEED_URL, { headers: { 'User-Agent': 'TheReadingRoom/1.0' } });
    if (!response.ok) throw new Error('Substack returned ' + response.status);
    const xml = await response.text();
    const items = [...xml.matchAll(/<item(?:\\s[^>]*)?>([\\s\\S]*?)<\\/item>/gi)].map(match => match[1]);
    const posts = items.map(item => {
      const title = plainText(tag(item, 'title'));
      const link = tag(item, 'link');
      const guid = tag(item, 'guid');
      const content = tag(item, 'content:encoded') || tag(item, 'description');
      const description = tag(item, 'description');
      const subtitle = tag(item, 'itunes:subtitle');
      const category = tag(item, 'category');
      return {
        id: guid || link,
        slug: slugFrom(link, guid),
        title,
        link,
        date: tag(item, 'pubDate'),
        author: tag(item, 'dc:creator') || tag(item, 'author'),
        category: plainText(category),
        subtitle: plainText(subtitle),
        excerpt: plainText(description || content).slice(0, 260),
        image: extractImage(content) || extractImage(description),
        content
      };
    }).filter(post => post.title && post.content);

    return new Response(JSON.stringify({ posts, updatedAt: new Date().toISOString() }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=300',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Unable to retrieve the Substack feed', detail: error.message }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
};