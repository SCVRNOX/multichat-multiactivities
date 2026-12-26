// Beobachtet nur, welche Aufnahme-Playlists der Twitch-Player selbst lädt, und meldet sie an den Tab.
const seen = new Map(); // Playlist-URL -> true (Aufnahme) / false (normaler Live-Feed)
const send = (tab, m) => chrome.tabs.sendMessage(tab, m).catch(() => {});

async function isRecording(url) {
  if (!seen.has(url)) {
    if (seen.size > 200) seen.clear();
    seen.set(url, false);
    try {
      const text = await (await fetch(url)).text();
      // Live-Feeds enthalten nur die letzten Sekunden, Aufnahmen beginnen beim ersten Segment.
      const first = +(text.match(/#EXT-X-MEDIA-SEQUENCE:(\d+)/)?.[1] ?? 0);
      seen.set(url, text.includes('#EXTINF') && first === 0 && /#EXT-X-(PLAYLIST-TYPE:(EVENT|VOD)|ENDLIST)/.test(text));
    } catch { seen.delete(url); }
  }
  return seen.get(url);
}

chrome.webRequest.onBeforeRequest.addListener(async d => {
  if (d.tabId < 0 || d.initiator?.startsWith('chrome-extension:')) return;
  const u = new URL(d.url);
  if (/\.(ts|mp4|m4s)$/.test(u.pathname)) return send(d.tabId, { type: 'segment', url: d.url });
  if (!u.pathname.endsWith('.m3u8')) return;
  if (u.hostname === 'usher.ttvnw.net') { if (/\/vod\//.test(u.pathname)) send(d.tabId, { type: 'master', url: d.url }); return; }
  if (await isRecording(d.url)) send(d.tabId, { type: 'media', url: d.url });
}, { urls: ['https://*.ttvnw.net/*', 'https://*.cloudfront.net/*'] });

chrome.action.onClicked.addListener(tab => send(tab.id, { type: 'open' }));
