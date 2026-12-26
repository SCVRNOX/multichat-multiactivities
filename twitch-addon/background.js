// Beobachtet nur, welche Aufnahme-Playlists der Twitch-Player selbst lädt, und meldet sie an den Tab.
const seen = new Map(); // Playlist-URL -> Ergebnis: null (normaler Live-Feed) oder { ended }
const send = (tab, m) => chrome.tabs.sendMessage(tab, m).catch(() => {});

async function classify(url) {
  if (!seen.has(url)) {
    if (seen.size > 200) seen.clear();
    seen.set(url, null);
    try {
      const text = await (await fetch(url)).text();
      // Live-Feeds enthalten nur die letzten Sekunden, Aufnahmen beginnen beim ersten Segment.
      const first = +(text.match(/#EXT-X-MEDIA-SEQUENCE:(\d+)/)?.[1] ?? 0), ended = text.includes('#EXT-X-ENDLIST');
      if (text.includes('#EXTINF') && first === 0 && (ended || /#EXT-X-PLAYLIST-TYPE:(EVENT|VOD)/.test(text))) seen.set(url, { ended });
    } catch { seen.delete(url); }
  }
  return seen.get(url);
}
async function master(tab, url) {
  try {
    const line = (await (await fetch(url)).text()).split('\n').map(l => l.trim()).find(l => l && l[0] !== '#');
    const media = new URL(line, url).href, r = await classify(media);
    if (r) send(tab, { type: 'recording', master: url, media, ended: r.ended });
  } catch {}
}

chrome.webRequest.onBeforeRequest.addListener(async d => {
  if (d.tabId < 0 || d.initiator?.startsWith('chrome-extension:')) return;
  const u = new URL(d.url);
  if (/\.(ts|mp4|m4s)$/.test(u.pathname)) return send(d.tabId, { type: 'segment', url: d.url });
  if (!u.pathname.endsWith('.m3u8')) return;
  if (u.hostname === 'usher.ttvnw.net') { if (/\/vod\//.test(u.pathname)) master(d.tabId, d.url); return; }
  const r = await classify(d.url);
  if (r) send(d.tabId, { type: 'recording', media: d.url, ended: r.ended });
}, { urls: ['https://*.ttvnw.net/*', 'https://*.cloudfront.net/*'] });

chrome.action.onClicked.addListener(tab => send(tab.id, { type: 'open' }));
