(() => {
  const FEED_URL = '/.netlify/functions/feed';
  const postsRoot = document.getElementById('posts');
  const status = document.getElementById('feed-status');
  const main = document.querySelector('main');
  if (!postsRoot || !main) return;

  const reader = document.createElement('section');
  reader.id = 'reader-view';
  reader.className = 'reader-view';
  reader.hidden = true;
  main.appendChild(reader);

  let posts = [];
  const esc = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateLabel = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('en', {day:'numeric',month:'long',year:'numeric'}).format(date);
  };
  const slugFor = post => post.slug || post.id || post.link;
  const localUrl = post => '#/read/' + encodeURIComponent(slugFor(post));

  function renderCards() {
    if (!posts.length) {
      postsRoot.innerHTML = '<div class="empty-state">No writing is available in the feed yet.</div>';
      return;
    }
    postsRoot.innerHTML = posts.map(post => {
      const image = post.image ? '<img class="post-image" src="' + esc(post.image) + '" alt="" loading="lazy">' : '<div class="post-image-placeholder">The Reading Room</div>';
      return '<article class="post-card">' + image +
        '<div class="post-meta"><span>' + esc(dateLabel(post.date)) + '</span>' +
        (post.category ? '<span class="category">' + esc(post.category) + '</span>' : '') + '</div>' +
        '<h3><a href="' + esc(localUrl(post)) + '">' + esc(post.title) + '</a></h3>' +
        '<p class="post-excerpt">' + esc(post.excerpt) + '</p>' +
        '<a class="post-read" href="' + esc(localUrl(post)) + '">READ THE ESSAY ↗</a></article>';
    }).join('');
  }

  function cleanArticle(html) {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    doc.querySelectorAll('script,style,iframe,form,object,embed').forEach(node => node.remove());
    doc.querySelectorAll('*').forEach(node => {
      [...node.attributes].forEach(attr => {
        if (/^on/i.test(attr.name) || (['href','src','xlink:href'].includes(attr.name) && /^\s*javascript:/i.test(attr.value))) node.removeAttribute(attr.name);
      });
      if (node.tagName === 'A') {
        const href = node.getAttribute('href') || '';
        const match = href.match(/sarvagyaa\.substack\.com\/p\/([^/?#]+)/i);
        if (match) node.setAttribute('href', '#/read/' + encodeURIComponent(match[1]));
        else if (/^https?:/i.test(href)) { node.setAttribute('target','_blank'); node.setAttribute('rel','noopener noreferrer'); }
      }
      if (node.tagName === 'IMG') { node.loading = 'lazy'; node.decoding = 'async'; }
    });
    return doc.body.innerHTML;
  }

  function showArchive() {
    reader.hidden = true;
    [...main.children].forEach(node => { if (node !== reader) node.hidden = false; });
    document.title = 'The Reading Room — Sarvagya';
  }

  function showArticle(slug) {
    const post = posts.find(item => String(slugFor(item)) === String(slug) || item.slug === slug);
    if (!post) {
      reader.innerHTML = '<div class="reader-back"><a href="#writing">← BACK TO THE JOURNAL</a></div><h1>Article not found</h1><p>This essay may not be present in the current Substack feed.</p>';
    } else {
      const body = cleanArticle(post.content || post.description || '');
      reader.innerHTML = '<div class="reader-back"><a href="#writing">← BACK TO THE JOURNAL</a><span>THE READING ROOM · FROM THE DESK</span></div>' +
        '<article class="reader-article"><div class="reader-meta">' + esc(dateLabel(post.date)) + (post.author ? ' · ' + esc(post.author) : '') + '</div>' +
        '<h1>' + esc(post.title) + '</h1>' + (post.subtitle ? '<p class="reader-subtitle">' + esc(post.subtitle) + '</p>' : '') +
        (post.image && !/<img\b/i.test(body) ? '<img class="reader-hero" src="' + esc(post.image) + '" alt="">' : '') +
        '<div class="reader-content">' + body + '</div>' +
        '<div class="reader-end">— END OF ESSAY —</div></article>';
      document.title = post.title + ' — The Reading Room';
    }
    [...main.children].forEach(node => { if (node !== reader) node.hidden = true; });
    reader.hidden = false;
    window.scrollTo(0, 0);
  }

  function route() {
    const match = window.location.hash.match(/^#\/read\/(.+)$/);
    if (match) showArticle(decodeURIComponent(match[1]));
    else showArchive();
  }

  async function loadFeed() {
    try {
      const response = await fetch(FEED_URL, {headers:{'Accept':'application/json'}});
      if (!response.ok) throw new Error('Feed request failed (' + response.status + ')');
      const data = await response.json();
      posts = Array.isArray(data.posts) ? data.posts : [];
      renderCards();
      status.classList.remove('error');
      status.lastElementChild.textContent = 'LIVE FROM THE READING ROOM';
    } catch (error) {
      status.classList.add('error');
      status.lastElementChild.textContent = 'FEED TEMPORARILY UNAVAILABLE';
      postsRoot.innerHTML = '<div class="empty-state">The archive could not connect just now. Please revisit shortly.</div>';
    }
    if (window.location.hash.startsWith('#/read/')) route();
  }

  document.querySelectorAll('a[href*="substack.com/archive"], a[href="https://sarvagyaa.substack.com/"]').forEach(link => {
    link.setAttribute('href', '#writing');
    link.removeAttribute('target');
  });
  window.addEventListener('hashchange', route);
  loadFeed();
  window.setInterval(loadFeed, 5 * 60 * 1000);
  route();
})();