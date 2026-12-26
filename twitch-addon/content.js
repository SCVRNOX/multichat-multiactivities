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
const dir = u => u.slice(0, u.lastIndexOf('/') + 1);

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
  if (!found.media && !found.master) return toast('Noch keine Aufnahme erkannt. Spule den Stream erst einmal mit der Twitch-Leiste zurück, dann erscheint „Flüssig-Modus“.');
  const parent = box(); if (!parent) return;
  native = video();
  // Twitch lädt voraus: der Puffer wird abgezogen, damit es an der gesehenen Stelle weitergeht.
  const b = native.buffered, ahead = b.length ? Math.max(0, b.end(b.length - 1) - native.currentTime) : 0;
  const p = new URLSearchParams({ ahead });
  for (const k of ['master', 'media', 'segment']) if (found[k]) p.set(k, found[k]);
  if (!path.startsWith('/videos/')) p.set('live', 1);
  frame = document.createElement('iframe');
  frame.allow = 'autoplay; fullscreen; picture-in-picture';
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
  if (m.type === 'segment') { if (found.media && !frame) found.next = m.url; }
  else if (m.type === 'master') found = { master: m.url };
  else found.media = m.url;
  // Segmente nur werten, wenn sie zur erkannten Aufnahme gehören (nicht zum Live-Feed).
  if (found.next && found.media) found.segment = dir(found.next) === dir(found.media) ? found.next : null;
});
setInterval(() => {
  checkPage();
  if (frame) { if (!frame.isConnected) close(false); else if (native && !native.paused) native.pause(); return; }
  if ((found.media || found.master) && !button.isConnected) box()?.append(button);
}, 1000);
