const FEED_ENDPOINT = "/.netlify/functions/feed";
const postsContainer = document.querySelector("#posts");
const feedStatus = document.querySelector("#feed-status");

function cleanText(value = "") {
  const node = document.createElement("div");
  node.innerHTML = value;
  return (node.textContent || node.innerText || "").replace(/\s+/g, " ").trim();
}

function extractImage(html = "") {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : "";
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function getText(parent, selector) {
  return parent.querySelector(selector)?.textContent?.trim() || "";
}

function parseFeed(xmlText) {
  const xml = new DOMParser().parseFromString(xmlText, "text/xml");
  if (xml.querySelector("parsererror")) throw new Error("The Substack feed could not be read.");
  const rssItems = [...xml.querySelectorAll("channel > item")];
  const atomItems = [...xml.querySelectorAll("feed > entry")];
  const items = rssItems.length ? rssItems : atomItems;
  return items.map((item) => {
    const title = getText(item, "title") || "Untitled";
    const link = item.querySelector("link[rel='alternate']")?.getAttribute("href")
      || getText(item, "link")
      || item.querySelector("link")?.getAttribute("href")
      || "#";
    const date = getText(item, "pubDate") || getText(item, "published") || getText(item, "updated");
    const description = getText(item, "description") || getText(item, "content\\:encoded") || getText(item, "content");
    const categories = [...item.querySelectorAll("category")].map((el) => el.textContent.trim()).filter(Boolean);
    const image = extractImage(description);
    return { title, link, date, description: cleanText(description), image, category: categories[0] || "FROM THE ARCHIVE" };
  }).filter((post) => post.link && post.link !== "#");
}

function renderPosts(posts) {
  if (!posts.length) {
    postsContainer.innerHTML = '<div class="empty-state">The archive is quiet for now. Visit the Substack publication to explore existing writing.</div>';
    return;
  }
  postsContainer.innerHTML = posts.slice(0, 6).map((post, index) => {
    const excerpt = post.description.length > 170 ? `${post.description.slice(0, 167).trim()}…` : post.description;
    const visual = post.image
      ? `<img class="post-image" src="${post.image}" alt="" loading="lazy" referrerpolicy="no-referrer">`
      : `<div class="post-image-placeholder" aria-hidden="true"><span>✳ &nbsp; ${String(index + 1).padStart(2, "0")}</span></div>`;
    return `<article class="post-card">
      ${visual}
      <div class="post-meta"><span class="category">${escapeHtml(post.category)}</span>${post.date ? `<span>·</span><time>${escapeHtml(formatDate(post.date))}</time>` : ""}</div>
      <h3><a href="${escapeAttribute(post.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(post.title)}</a></h3>
      <p class="post-excerpt">${escapeHtml(excerpt || "Read the full essay on Substack.")}</p>
      <a class="post-read" href="${escapeAttribute(post.link)}" target="_blank" rel="noopener noreferrer">READ ON SUBSTACK ↗</a>
    </article>`;
  }).join("");
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function escapeAttribute(value = "") { return escapeHtml(value); }

async function loadFeed() {
  try {
    const response = await fetch(FEED_ENDPOINT, { headers: { Accept: "application/rss+xml, application/xml, text/xml" } });
    if (!response.ok) throw new Error(`Feed request failed (${response.status}).`);
    const xml = await response.text();
    const posts = parseFeed(xml);
    renderPosts(posts);
    feedStatus.classList.remove("error");
    feedStatus.innerHTML = '<span class="status-dot"></span><span>LIVE FROM SUBSTACK</span>';
  } catch (error) {
    console.error("Unable to load Substack feed:", error);
    postsContainer.innerHTML = `<div class="empty-state">The live feed couldn't be reached just now. Your writing is still available on <a class="text-link" href="https://sarvagyaa.substack.com/archive" target="_blank" rel="noreferrer">Substack ↗</a>.</div>`;
    feedStatus.classList.add("error");
    feedStatus.innerHTML = '<span class="status-dot"></span><span>FEED TEMPORARILY UNAVAILABLE</span>';
  }
}

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.querySelector("span").textContent = open ? "－" : "＋";
});
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
  if (menuToggle) menuToggle.querySelector("span").textContent = "＋";
}));

loadFeed();
// Refresh periodically so the archive stays current while the page remains open.
window.setInterval(loadFeed, 5 * 60 * 1000);
