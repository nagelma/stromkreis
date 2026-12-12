# Stromkreis-Werkstatt

Eine Lern-App zum Thema Stromkreis (Heimat- und Sachunterricht, 4. Klasse): Stromkreise bauen, Lernseiten lesen und Tests üben.

## Entwickeln

Braucht Node.js 22 (ab 22.22.2), 24 (ab 24.15) oder 26 und neuer.

```
npm install
npm run dev     # lokal starten
npm test        # Tests
npm run build   # fertige Seite in dist/
```

## Veröffentlichen mit GitHub Pages

1. Auf GitHub ein neues Repository anlegen: öffentlich, mit einem neutralen Namen (ohne persönliche Angaben).
2. Den Code dorthin pushen, auf den Haupt-Branch `master` (oder `main`). Bei einem Push auf einen dieser beiden Branches startet die Veröffentlichung.
3. Im Repository unter Settings → Pages bei „Source“ den Eintrag „GitHub Actions“ wählen.
4. Der Workflow „Deploy“ baut die App und veröffentlicht sie. Die Adresse steht danach unter Settings → Pages.

## Auf dem Tablet installieren

Die Adresse auf dem Tablet öffnen und zum Home-Bildschirm hinzufügen:

- iPad (Safari): Teilen → „Zum Home-Bildschirm“.
- Android (Chrome): Menü → „App installieren“.

## Inhalte prüfen und ändern

Alle Texte der App liegen im Ordner `src/content/`:

- `src/content/lessons/` – die Lernseiten, eine Datei pro Thema.
- `src/content/questions/` – die Fragen für Kurztests und Probe-Training, eine Datei pro Thema.
- `src/content/tasks/` – die Bauaufgaben.
- `src/content/topics.ts` – die Liste der Themen und ihre Namen.

**Zum Durchlesen:** Mit `npm run content:export` entsteht die Datei `docs/inhalte-zur-durchsicht.md`. Darin stehen alle Lernseiten und alle Fragen mit richtiger Antwort und Erklärung, nach Thema geordnet. Bilder und Schaltungen erscheinen nur als Platzhalter, zum Beispiel „[Bild: Schaltung]“. Die Datei bitte nicht bearbeiten, sie wird immer neu erzeugt.

**Einen Begriff ändern:** Die Datei des Themas in `src/content/lessons/` oder `src/content/questions/` mit einem Texteditor öffnen, das Wort in den Anführungszeichen ändern und speichern. Kommt der Begriff an mehreren Stellen vor, ihn in allen Dateien suchen und überall ändern.

**Danach prüfen:** Dafür braucht der Computer einmalig das Programm [Node.js](https://nodejs.org) (die empfohlene Version installieren). Dann so vorgehen:

1. Den Projektordner öffnen und dort ein Terminal starten (Windows: im Ordner in die Adresszeile `cmd` tippen und Enter drücken; Mac: Rechtsklick auf den Ordner, „Neues Terminal beim Ordner“).
2. Beim allerersten Mal `npm install` eintippen und Enter drücken. Das lädt die nötigen Teile und muss nur einmal sein.
3. `npm test` eintippen und Enter drücken. Nach wenigen Sekunden steht das Ergebnis da.

Die Tests prüfen, ob alles noch zusammenpasst: genug Fragen pro Thema, keine doppelten Fragen, richtige Antworten, die zur Schaltung passen. Alles in Ordnung sieht so aus: Die Zeile `Test Files` zeigt zum Beispiel `20 passed` und es steht nichts in Rot (`failed`) da. Ist etwas kaputt, steht oben `FAIL` mit dem Namen des Tests und dem Grund, zum Beispiel was erwartet wurde und was stattdessen gefunden wurde. Bei manchen Prüfungen steht dabei auch die Kennung der Frage, zum Beispiel `stromkreis-07`; bei anderen nur der Name des Themas oder des Tests. Die Kennung jeder Frage steht auch in `docs/inhalte-zur-durchsicht.md`, so findet man sie wieder. Rote Meldungen kann man jemandem zeigen, der sich mit der App auskennt.

Zum erneuten Durchlesen danach `npm run content:export` ausführen.
