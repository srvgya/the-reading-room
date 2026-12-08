# The Reading Room

A custom editorial-style personal website for Sarvagya, with a live Substack RSS feed.

## What's included

- Responsive homepage and custom visual identity
- Recent writing pulled from `https://sarvagyaa.substack.com/feed`
- Netlify Function that securely proxies the RSS feed (avoids browser CORS restrictions)
- Automatic feed refresh every five minutes while the page is open
- Links from each post back to its original Substack article

## Preview locally

The RSS function requires Netlify's local development environment.

1. Install Node.js (LTS).
2. Install the Netlify CLI: `npm install -g netlify-cli`
3. In this folder, run: `netlify dev`
4. Open the local URL printed by Netlify (usually `http://localhost:8888`).

Opening `index.html` directly as a file will show the design, but the live feed will not load because the Netlify Function is not running.

## Publish with GitHub + Netlify

1. Create a new GitHub repository named `the-reading-room`.
2. Upload the contents of this folder to the repository root (not the ZIP file itself).
3. In Netlify, choose **Add new site → Import an existing project**.
4. Connect GitHub and select the repository.
5. Netlify should detect `netlify.toml` automatically. The publish directory is `.` and the functions directory is `netlify/functions`.
6. Deploy. No environment variables are required.

Every push to the connected GitHub repository will trigger a new deployment.

## Updating the site

- Main page content: `index.html`
- Visual design: `styles.css`
- Feed rendering and refresh: `app.js`
- Substack feed URL / proxy: `netlify/functions/feed.mjs`

The RSS feed is cached for five minutes at the server edge. Substack itself controls when a newly published post appears in its RSS feed.
