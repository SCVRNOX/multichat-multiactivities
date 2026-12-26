// Beobachtet nur, welche Aufnahme-Playlists der Twitch-Player selbst lädt, und meldet sie an den Tab.
const seen = new Map(); // Playlist-URL -> Promise: null (normaler Live-Feed) oder { ended }
const send = (tab, m) => chrome.tabs.sendMessage(tab, m).catch(() => {});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const count = t => t.split('#EXTINF').length;

async function check(url) {
  const get = async () => { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); return r.text(); };
  const text = await get();
  // Live-Feeds enthalten nur die letzten Sekunden, Aufnahmen beginnen beim ersten Segment.
  const first = +(text.match(/#EXT-X-MEDIA-SEQUENCE:(\d+)/)?.[1] ?? 0);
  if (!text.includes('#EXTINF') || first !== 0) return null;
  if (text.includes('#EXT-X-ENDLIST')) return { ended: true };
  // Nur eine Aufnahme, die gerade wirklich länger wird, gehört zu einem laufenden Stream.
  for (let i = 0; i < 9; i++) {
    await sleep(5000);
    await chrome.runtime.getPlatformInfo(); // hält den Hintergrunddienst während der Prüfung wach
    if (count(await get()) > count(text)) return { ended: false };
  }
  return { ended: true };
}
function classify(url) {
  if (!seen.has(url)) {
    if (seen.size > 200) seen.clear();
    const p = check(url).catch(() => null);
    seen.set(url, p);
    p.then(r => { if (!r || r.ended) setTimeout(() => seen.delete(url), 60000); });
  }
  return seen.get(url);
}
async function master(tab, url) {
  try {
    const line = (await (await fetch(url, { cache: 'no-store' })).text()).split('\n').map(l => l.trim()).find(l => l && l[0] !== '#');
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
