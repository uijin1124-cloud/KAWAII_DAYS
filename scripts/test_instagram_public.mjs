#!/usr/bin/env node
/**
 * Read-only reachability test for the public FRUITS ZIPPER Instagram profile.
 * Does not log in, bypass access controls, or persist post content.
 */
const url = "https://www.instagram.com/fruits_zipper/";
const headers = {
  "User-Agent": "Mozilla/5.0 (compatible; KAWAII-DAYS-public-profile-check/1.0)",
  "Accept": "text/html,application/xhtml+xml"
};

try {
  const response = await fetch(url, {
    headers,
    redirect: "follow",
    signal: AbortSignal.timeout(20000)
  });
  const html = await response.text();
  const hasLoginWall = /login_required|accounts\/login|Log in to Instagram/i.test(html);
  const hasProfileMetadata = /og:title|og:description|profilePage_|edge_owner_to_timeline_media/.test(html);
  const hasPostData = /edge_owner_to_timeline_media|xdt_api__v1__feed__user_timeline_graphql|shortcode_media/.test(html);
  const result = {
    account: "@fruits_zipper",
    requested_url: url,
    final_url: response.url,
    http_status: response.status,
    html_bytes: Buffer.byteLength(html),
    login_wall_detected: hasLoginWall,
    profile_metadata_detected: hasProfileMetadata,
    post_data_detected: hasPostData,
    verdict: response.ok && hasPostData
      ? "PUBLIC_POST_DATA_VISIBLE"
      : response.ok && hasProfileMetadata
        ? "PROFILE_HTML_VISIBLE_POST_DATA_NOT_CONFIRMED"
        : hasLoginWall
          ? "LOGIN_WALL_OR_RESTRICTED"
          : "BLOCKED_OR_UNRECOGNIZED_RESPONSE"
  };
  console.log(JSON.stringify(result, null, 2));
  if (!response.ok) process.exitCode = 1;
} catch (error) {
  console.error(JSON.stringify({
    account: "@fruits_zipper",
    verdict: "REQUEST_FAILED",
    error: error.message
  }, null, 2));
  process.exitCode = 1;
}
