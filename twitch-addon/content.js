let path = location.pathname, found = restore(), frame = null, native = null, wasMuted = false;
// Die erkannte Aufnahme übersteht das Neuladen, mit dem „Live“ zum echten Live-Bild zurückkehrt.
function restore() {
  try { const s = JSON.parse(sessionStorage.getItem('tfz')); sessionStorage.removeItem('tfz'); if (s.path === path && Date.now() - s.at < 60000) return { master: s.master, media: s.media }; } catch {}
  return {};
}
function goLive() {
  sessionStorage.setItem('tfz', JSON.stringify({ path, at: Date.now(), master: found.master, media: found.media }));
  location.reload();
}
// Gemeinsamer Ordner aller Qualitätsstufen einer Aufnahme
const root = u => u.split('?')[0].split('/').slice(0, -2).join('/');

// Der Ordnername einer Aufnahme lautet <hash>_<kanal>_<stream-id>_<startzeit>
const info = u => { const x = u.match(/\/[0-9a-f]+_(\w+)_\d+_(\d{10})\//); return x && { channel: x[1].toLowerCase(), start: +x[2] }; };

const button = document.createElement('button');
button.textContent = 'Flüssig-Modus';
button.style.cssText = 'position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:9998;padding:8px 14px;border:0;border-radius:6px;background:#ff7a00;color:#160a00;font:600 14px system-ui;cursor:pointer';
button.onclick = e => { e.stopPropagation(); open(); };

const video = () => [...document.querySelectorAll('video')].sort((a, b) => b.clientWidth - a.clientWidth)[0];
const box = () => { const v = video(); return v && (v.closest('.video-player__container') || v.parentElement); };

function toast(text) {
  const t = document.createElement('div');
  t.textContent = text;
  t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:99999;max-width:90vw;padding:12px 18px;border-radius:6px;background:#17171f;color:#fff;font:14px system-ui';
  document.body.append(t); setTimeout(() => t.remove(), 6000);
}
function checkPage() { if (path !== location.pathname) { path = location.pathname; found = {}; button.remove(); close(false); } }

function open() {
  checkPage();
  if (frame) return;
  if (!found.media) return toast('Noch keine Aufnahme des aktuellen Streams erkannt. Spule den Stream erst einmal mit der Twitch-Leiste zurück, dann erscheint „Flüssig-Modus“.');
  const parent = box(); if (!parent) return;
  native = video();
  // Twitch lädt voraus: der Puffer wird abgezogen, damit es an der gesehenen Stelle weitergeht.
  const b = native.buffered, ahead = b.length ? Math.max(0, b.end(b.length - 1) - native.currentTime) : 0;
  const p = new URLSearchParams({ ahead });
  for (const k of ['master', 'media', 'segment']) if (found[k]) p.set(k, found[k]);
  if (!path.startsWith('/videos/')) p.set('live', 1);
  frame = document.createElement('iframe');
  frame.allow = 'autoplay; clipboard-write; fullscreen; picture-in-picture';
  frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#000';
  frame.src = chrome.runtime.getURL('player.html') + '#' + p;
  if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
  parent.append(frame); button.remove();
  wasMuted = native.muted; native.muted = true; native.pause();
}
function close(resume) {
  if (!frame) return;
  frame.remove(); frame = null;
  if (native) { native.muted = wasMuted; if (resume) native.play().catch(() => {}); }
  native = null;
}
addEventListener('message', e => {
  if (!frame || e.source !== frame.contentWindow) return;
  if (e.data === 'tfz-close') close(true); else if (e.data === 'tfz-live') goLive();
});

chrome.runtime.onMessage.addListener(m => {
  checkPage();
  if (m.type === 'open') return open();
  if (m.type === 'segment') {
    // Zeigt, ob Twitch gerade die Aufnahme spielt (Stelle merken) oder den Live-Feed.
    if (found.media && !frame) found.segment = root(m.url) === root(found.media) ? m.url : null;
    return;
  }
  // Auf einer Kanalseite zählt nur die noch laufende Aufnahme, keine alten Replays oder Vorschauen.
  const id = path.match(/^\/videos\/(\d+)/)?.[1];
  if (!id && m.ended) return;
  const rec = info(m.media);
  if (!id && rec && rec.channel !== path.split('/')[1].toLowerCase()) return;
  if (id && m.master && !new URL(m.master).pathname.includes('/' + id)) return;
  if (found.media && root(m.media) === root(found.media)) { found.media = m.media; found.master = m.master || found.master; }
  else if (!id || m.master || !found.master) found = { master: m.master, media: m.media };
});
setInterval(() => {
  checkPage();
  if (frame) { if (!frame.isConnected) close(false); else if (native && !native.paused) native.pause(); return; }
  if (found.media && !button.isConnected) box()?.append(button);
}, 1000);
