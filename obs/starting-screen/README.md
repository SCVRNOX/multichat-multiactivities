# Ninja Starting Screen (OBS)

Animierter Starting Screen im Anime-/Ninja-Stil – 1920×1080, reines HTML/CSS/JS.

## In OBS einbinden
1. Quelle hinzufügen → **Browser**
2. **Lokale Datei** anhaken → `obs/starting-screen/index.html` auswählen
3. Breite `1920`, Höhe `1080`
4. Optional: „Quelle aktualisieren, wenn Szene aktiv wird“ anhaken (Intro startet bei jedem Szenenwechsel neu)

## Charakter-Bild (z. B. animiertes Naruto-GIF)
Leg dein Bild einfach als **`character.gif`** (oder `.webp`, `.png`, `.webm`) in diesen Ordner,
dann erscheint es automatisch mit Rauchwolke links im Bild und schwebt leicht auf und ab.
Am besten sieht ein GIF/WebM **mit transparentem Hintergrund** aus.
`character.*` ist in `.gitignore` eingetragen, damit fremde Bilder nicht im Repo landen.

Alternativ per Parameter: `?img=https://…/bild.gif` bzw. `?img=meinbild.webp`.

## Anpassen per URL-Parameter
Lokale Datei-Haken **aus** und als URL eintragen, z. B.:

```
file:///C:/Pfad/zu/obs/starting-screen/index.html?title=SCVRNOX&minutes=5&socials=twitch.tv/scvrnox
```

| Parameter  | Bedeutung                               | Standard                |
|------------|-----------------------------------------|-------------------------|
| `title`    | Großer Titel                            | `STARTING SOON`         |
| `subtitle` | Text auf der Schriftrolle               | `Stream startet gleich` |
| `kanji`    | Rote Schriftzeichen über dem Titel      | `開始`                  |
| `minutes`  | Countdown in Minuten (0 = aus)          | `0`                     |
| `socials`  | Text unten (z. B. Twitch/Insta)         | leer                    |
| `img`      | Charakter-Bild (Datei/URL, gif/png/webp/webm/mp4) | `character.*` |
| `side`     | `left` oder `right`                     | `left`                  |
| `imgheight`| Höhe des Charakters in px               | `720`                   |
| `loop`     | `0` = Titel-Intro nicht alle 30 s wiederholen | an                |
