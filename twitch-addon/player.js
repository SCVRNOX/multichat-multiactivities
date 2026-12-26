const $ = id => document.getElementById(id), v = $('v'), p = new URLSearchParams(location.hash.slice(1));
const allowed = u => { try { const x = new URL(u); return x.protocol === 'https:' && /\.(ttvnw\.net|cloudfront\.net)$/.test(x.hostname); } catch { return false; } };
const media = allowed(p.get('media')) && p.get('media'), master = allowed(p.get('master')) && p.get('master');
const msg = t => { $('msg').textContent = t || ''; $('msg').hidden = !t; };
let hls, recoveries = 0;

// Stelle finden, an der Twitch gerade war: Segmentname in der Playlist suchen und Längen aufsummieren.
async function startAt() {
  const name = (p.get('segment') || '').split('?')[0].split('/').pop();
  if (!media) return 0;
  const text = await (await fetch(media, { cache: 'no-store' })).text();
  let t = 0, d = 0;
  for (const l of text.split('\n').map(x => x.trim())) {
    if (l.startsWith('#EXTINF:')) d = parseFloat(l.slice(8));
    else if (l && l[0] !== '#') { t += d; if (l.split('?')[0].split('/').pop() === name) return Math.max(0, t - (+p.get('ahead') || 0)); }
  }
  // Vom Live-Bild aus geöffnet: laufende Aufnahme kurz vor dem neuesten Stand beginnen.
  return text.includes('#EXT-X-ENDLIST') ? 0 : Math.max(0, t - 20);
}
function play(url, start) {
  hls?.destroy();
  hls = new Hls({ startPosition: start, workerPath: 'lib/hls.worker.js',
    xhrSetup: (x, u) => { x.open('GET', u, true); if (u.includes('.m3u8')) x.setRequestHeader('Cache-Control', 'no-cache'); }, lowLatencyMode: false, liveDurationInfinity: false,
    maxBufferLength: 60, maxMaxBufferLength: 120, maxBufferSize: 200e6, backBufferLength: 60, abrEwmaDefaultEstimate: 1e7 });
  hls.on(Hls.Events.MANIFEST_PARSED, () => {
    const q = $('quality'); q.hidden = hls.levels.length < 2;
    q.replaceChildren(new Option('Auto', -1), ...hls.levels.map((l, i) => new Option(l.name || (l.height ? l.height + 'p' : Math.round(l.bitrate / 1000) + ' kbit/s'), i)).reverse());
    v.play().catch(() => {});
  });
  hls.on(Hls.Events.ERROR, (_, e) => {
    if (!e.fatal) return;
    if (url === master && media && /manifest/i.test(e.details)) return play(media, start);
    if (e.type === Hls.ErrorTypes.MEDIA_ERROR && recoveries++ < 3) return hls.recoverMediaError();
    msg('Die Aufnahme lässt sich nicht laden (' + e.details + '). Geh zurück zu Twitch, spule kurz und öffne den Flüssig-Modus neu.');
  });
  hls.loadSource(url); hls.attachMedia(v);
}
const go = t => { v.currentTime = Math.max(0, Math.min(t, (v.duration || 0) - 10)); };
$('bar').onclick = e => { const s = e.target.dataset.s; if (s) go(v.currentTime + +s); };
$('start').onclick = () => go(0); $('end').onclick = () => go(v.duration - 20);
$('quality').onchange = e => { hls.nextLevel = +e.target.value; };
$('speed').onchange = e => { v.playbackRate = +e.target.value; };
$('live').hidden = !p.has('live');
$('live').onclick = () => parent.postMessage('tfz-live', 'https://www.twitch.tv');
const rec = (media || '').match(/\/[0-9a-f]+_(\w+)_\d+_(\d{10})\//), version = chrome.runtime.getManifest().version;
$('rec').textContent = (rec ? `Aufnahme von ${rec[1]}, gestartet ${new Date(rec[2] * 1000).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}` : 'Aufnahme ohne Kanalangabe') + `, Addon ${version}`;
$('details').onclick = async e => {
  // Ohne Parameter, darin stehen Zugangsschlüssel.
  const clean = u => (u || '-').split('?')[0];
  const text = [`Addon ${version}`, `Aufnahme ${clean(media)}`, `Master ${clean(master)}`, `Segment ${clean(p.get('segment'))}`, `Stelle ${Math.round(v.currentTime)} von ${Math.round(v.duration)}`, `Jetzt ${new Date().toISOString()}`].join('\n');
  try { await navigator.clipboard.writeText(text); e.target.textContent = 'Kopiert'; } catch { prompt('Details:', text); }
};
$('close').onclick = () => parent.postMessage('tfz-close', 'https://www.twitch.tv');
addEventListener('keydown', e => {
  if (e.target !== document.body) return;
  if (e.key === ' ') v.paused ? v.play() : v.pause(); else if (e.key === 'ArrowLeft') go(v.currentTime - 10); else if (e.key === 'ArrowRight') go(v.currentTime + 10); else return;
  e.preventDefault();
});
setInterval(() => {
  let ahead = 0; for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime && v.buffered.end(i) >= v.currentTime) ahead = v.buffered.end(i) - v.currentTime;
  const q = v.getVideoPlaybackQuality();
  $('info').textContent = `Puffer ${Math.round(ahead)} s, verlorene Bilder ${q.droppedVideoFrames} von ${q.totalVideoFrames}`;
}, 1000);
if (!media && !master) msg('Keine Aufnahme gefunden.');
else startAt().catch(() => 0).then(t => play(master || media, t));
