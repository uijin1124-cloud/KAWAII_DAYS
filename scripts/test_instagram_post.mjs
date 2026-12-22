#!/usr/bin/env node
/**
 * Read-only test of a publicly indexed FRUITS ZIPPER post.
 * Tests normal post HTML and Instagram's public embed endpoint.
 * No login, cookies, private endpoints, or access-control bypass.
 */
const shortcode = "DhF8DZ3ElYT";
const urls = [
  `https://www.instagram.com/p/${shortcode}/`,
  `https://www.instagram.com/p/${shortcode}/embed/`,
  `https://www.instagram.com/api/oembed/?url=${encodeURIComponent(`https://www.instagram.com/p/${shortcode}/`)}`
];
const headers = {
  "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
  "Accept": "text/html,application/json"
};
const results = [];
for (const url of urls) {
  try {
    const res = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(20000) });
    const body = await res.text();
    const isJson = /application\/json/i.test(res.headers.get("content-type") || "") || body.trim().startsWith("{");
    let parsed = null;
    if (isJson) { try { parsed = JSON.parse(body); } catch {} }
    const captionPresent = /Merry KAWAII|オープニングセレモニー|caption/i.test(body) ||
      Boolean(parsed && (parsed.title || parsed.author_name || parsed.html));
    results.push({
      endpoint: url.replace(shortcode, "[SHORTCODE]"),
      final_url: res.url,
      status: res.status,
      content_type: res.headers.get("content-type"),
      bytes: Buffer.byteLength(body),
      login_redirect: /accounts\/login/.test(res.url),
      caption_or_embed_metadata_detected: captionPresent,
      verdict: res.ok && captionPresent ? "POST_CONTENT_OR_EMBED_METADATA_VISIBLE" :
        /accounts\/login/.test(res.url) ? "LOGIN_REQUIRED" :
        res.status === 404 ? "NOT_FOUND" : "NO_CAPTION_CONFIRMED"
    });
  } catch (e) {
    results.push({ endpoint: url.replace(shortcode, "[SHORTCODE]"), verdict: "REQUEST_FAILED", error: e.message });
  }
}
console.log(JSON.stringify({ account: "@fruits_zipper", shortcode, results }, null, 2));
if (results.every(x => x.verdict === "REQUEST_FAILED")) process.exitCode = 1;
