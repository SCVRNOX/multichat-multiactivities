# Twitch Flüssig-Zurückspulen (Chrome, Edge, Brave, Opera)

## Installieren
1. `chrome://extensions` öffnen, oben rechts **Entwicklermodus** einschalten
2. **Entpackte Erweiterung laden** und diesen Ordner `twitch-addon` auswählen
3. Offene Twitch-Tabs neu laden

## Benutzen
1. Auf twitch.tv im Live-Stream einmal mit der Twitch-Leiste zurückspulen (oder ein Replay öffnen)
2. Oben im Video auf **Flüssig-Modus** klicken; der Knopf erscheint nach etwa 5 bis 45 Sekunden, sobald geprüft ist, dass die Aufnahme zum laufenden Stream gehört (oder auf das Addon-Symbol)
3. Über die Zeitleiste bis zum Streamanfang springen; **● Live** lädt das echte Live-Bild. Danach ist **Flüssig-Modus** sofort wieder da, ohne erneut bei Twitch zurückzuspulen
4. **Zurück zu Twitch** beendet den Modus. **Neueste Stelle** ist das Ende der Aufnahme, das immer etwas hinter Live liegt

Das Addon spielt nur Aufnahmen ab, die Twitch deinem Browser selbst schon geladen hat. Es sendet nichts an andere Server.

## Wenn es noch laggt
Oben stehen Puffer und verlorene Bilder.
- Puffer fällt auf 0: die Leitung oder Twitch ist zu langsam. Niedrigere Qualität wählen.
- Viele verlorene Bilder bei vollem Puffer: der PC kommt nicht hinterher. Hardwarebeschleunigung im Browser einschalten oder niedrigere Qualität wählen.

Enthält [hls.js](https://github.com/video-dev/hls.js) (Apache 2.0, siehe `lib/hls.LICENSE`).
