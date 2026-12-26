# Twitch Player

Live-Streams und Replays (VODs) schauen, bis zu 4 gleichzeitig.

## Starten
Windows: `start.bat` doppelklicken (braucht [Python](https://www.python.org/downloads/)), Fenster offen lassen.
Sonst: `python3 -m http.server 8420 --bind 127.0.0.1` in diesem Ordner, dann http://localhost:8420 öffnen.
Direkt als Datei öffnen geht nicht, das blockiert Twitch.

## Tasten
Leertaste/K Play/Pause, Pfeile ±10 s, J/L ±30 s, 1–4 Stream wählen.
Nach einem Klick ins Video gehen Tasten an Twitch; einmal daneben klicken.

## Live zurückspulen
Der Player öffnet dafür das Replay des laufenden Streams an der passenden Stelle; „Zurück zu Live“ springt wieder nach vorn.
Beim ersten Mal führt ein Fenster durch die Einrichtung einer kostenlosen Twitch Client-ID (Redirect URL `http://localhost:8420/`).
Klappt nur, wenn der Streamer Replays speichert und sie öffentlich sind.
Client-ID und Anmeldung bleiben nur in deinem Browser.

## Grenzen (durch Twitch)
Kein Replay-Chat, keine Geschwindigkeitsregelung, keine Clips.

## Replays herunterladen
[TwitchDownloader](https://github.com/lay295/TwitchDownloader/releases), speichert auch den Chat.
