import fs from "node:fs/promises";

const apiKey = process.env.YOUTUBE_API_KEY;
if (!apiKey) throw new Error("Missing YOUTUBE_API_KEY. Add it as a GitHub Actions repository secret.");

const channels = [
  { name: "FRUITS ZIPPER", id: "UCQG8tNnV4hKetLhMb4MopHQ" },
  { name: "CANDY TUNE", id: "UCU0PgOXf0lxzVxN2TLzMJkw" },
  { name: "SWEET STEADY", id: "UC5s_kUbxX3P1q6lmDgygD-w" },
  { name: "CUTIE STREET", id: "UCEz-AFAg3EUKsxraad1puQA" },
  { name: "MORE STAR", id: "UCBkLxz038AbxBA8CMw6o9oA" }
];

async function youtube(path, params) {
  const url = new URL("https://www.googleapis.com/youtube/v3/" + path);
  Object.entries({ ...params, key: apiKey }).forEach(([k, v]) => url.searchParams.set(k, v));
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "YouTube API error " + response.status);
  return data;
}

const channelResponse = await youtube("channels", {
  part: "contentDetails",
  id: channels.map(c => c.id).join(",")
});
const uploads = new Map((channelResponse.items || []).map(c => [c.id, c.contentDetails.relatedPlaylists.uploads]));
const videos = [];

for (const channel of channels) {
  const playlistId = uploads.get(channel.id);
  if (!playlistId) {
    console.warn("Uploads playlist unavailable:", channel.name);
    continue;
  }
  let pageToken;
  let count = 0;
  do {
    const params = { part: "snippet,contentDetails", playlistId, maxResults: "50" };
    if (pageToken) params.pageToken = pageToken;
    const page = await youtube("playlistItems", params);
    for (const item of page.items || []) {
      const id = item.contentDetails?.videoId;
      const s = item.snippet || {};
      if (!id || ["Deleted video", "Private video"].includes(s.title)) continue;
      videos.push({
        id, group: channel.name, title: s.title || "",
        pubDate: s.publishedAt || item.contentDetails.videoPublishedAt || "",
        thumbnail: s.thumbnails?.maxres?.url || s.thumbnails?.high?.url || s.thumbnails?.medium?.url || "",
        link: "https://www.youtube.com/watch?v=" + id
      });
      count++;
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  console.log(channel.name + ": " + count + " videos");
}

videos.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
await fs.mkdir("data", { recursive: true });
await fs.writeFile("data/youtube-videos.json", JSON.stringify({
  updatedAt: new Date().toISOString(), total: videos.length, videos
}, null, 2) + "\n");
console.log("Saved " + videos.length + " official videos.");
