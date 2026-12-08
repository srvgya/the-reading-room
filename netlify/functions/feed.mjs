const SUBSTACK_FEED = "https://sarvagyaa.substack.com/feed";

export default async () => {
  try {
    const response = await fetch(SUBSTACK_FEED, {
      headers: {
        "User-Agent": "TheReadingRoom/1.0 (+https://sarvagyaa.substack.com)",
        "Accept": "application/rss+xml, application/xml, text/xml"
      }
    });

    if (!response.ok) {
      return new Response("Unable to retrieve the Substack feed.", {
        status: response.status,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }

    const xml = await response.text();
    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300, s-maxage=300",
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (error) {
    console.error("Substack feed proxy error:", error);
    return new Response("The Substack feed is temporarily unavailable.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }
};
