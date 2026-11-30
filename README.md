# AdityaLoveManisha (adityalovemanisha.in)

A passcode-locked Hinglish love-story website. Passcode: her date of birth as 8 digits (DDMMYYYY), set in `private/config.js`.

## How it is organised
- `private/`  Your real content: `config.js` (all the words), `site.html` (page markup), `assets/` (photos, videos). **Never upload this folder and never push it to GitHub.**
- `src/`      The public shell: `index.html` (SEO + lock screen), `style.css`, `script.js`, favicon, robots, sitemap, social image.
- `public/`   The built site. **Upload only this folder.** Everything personal inside it is AES-256 encrypted, and opens only with the passcode.
- `build.mjs` Run `node build.mjs` after any change to `private/` or `src/`.

## Edit and rebuild
1. Change words in `private/config.js` (or photos in `private/assets`).
2. `node build.mjs`
3. Test locally: `cd public && python3 -m http.server 8000`, open http://localhost:8000 (needs localhost or https; the unlock uses the browser's crypto).

## Go live on adityalovemanisha.in
1. Upload the contents of `public/` to a static host (Netlify, Cloudflare Pages, Vercel, GitHub Pages) and point the domain at it. Use HTTPS and pick one of `www` / non-www, redirecting the other.
2. Add the site to Google Search Console (Domain property) and submit `https://adityalovemanisha.in/sitemap.xml`. Use "Request indexing" on the home page.
3. Add it to Bing Webmaster Tools too.

## What search engines see
Only the lock screen: the name AdityaLoveManisha, a generic description, a social preview image and structured data. No photos, dates, places or messages. The encrypted files live in `/v/` and are blocked from indexing.

## Honest limits
- Ranking is not guaranteed. A page with a lock screen will mainly rank for its own name; ranking for broader terms needs more public text and links from other sites.
- The passcode is a date, so someone determined who knows the birthday could guess it. If you want it stronger, use a longer secret (change `passcode` to any 8 digits, or ask for a longer one).
