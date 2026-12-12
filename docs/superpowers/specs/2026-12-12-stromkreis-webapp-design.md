# Stromkreis – Lern- und Bau-App für die 4. Klasse (Design)

Stand: 2026-12-12

## Wozu und für wen

Die Tochter (4. Klasse, Bayern) nimmt im HSU-Unterricht gerade das Thema „Elektrischer Strom“ durch. Die App soll ihr helfen, **für die Probe zu üben**. Sie kann Stromkreise bauen und ausprobieren, alle Lerninhalte nachlesen und sich mit Tests im Stil einer HSU-Probe selbst prüfen. Sie benutzt die App allein auf einem **Tablet**.

Erfolg heißt: Sie arbeitet gern damit, versteht nach dem Lernen und Bauen den Stoff, und die Tests zeigen ihr ehrlich, was schon sitzt und was nicht.

## Ziele

- Ein Baukasten, in dem sie mit dem Finger Stromkreise aufbaut und sofort sieht, was passiert.
- Kindgerechte Lernseiten zu allen Themen des Lehrplans (LehrplanPLUS Bayern, HSU 3/4, Elektrischer Strom).
- Tests im Stil einer HSU-Probe: Kurztests pro Thema und ein gemischtes Probe-Training.
- Lernen, Bauen und Testen hängen zusammen: Jedes Thema hat eine Lernseite, Bauaufgaben und Testfragen.

## Nicht-Ziele

- Keine Konten, keine Anmeldung, kein Server mit eigener Logik, keine Datenübertragung.
- Keine Elternansicht oder Lehrkraft-Funktion. Den Fortschritt sieht man in der App selbst.
- Kein Bauen im Schaltplan (der Schaltplan wird nur angezeigt).
- Keine Messgeräte, Widerstandswerte, Ohm, Ampere oder andere Zahlen außer der Batteriespannung (4,5 V) und 230 V bei der Steckdose.
- Keine Mehrsprachigkeit. Die App ist nur auf Deutsch.
- Keine Bedienung per Maus. Ein PC muss nicht unterstützt werden, darf aber funktionieren.

## Anti-Ziele (wäre ein Fehlschlag, selbst wenn es technisch läuft)

- Die Physik ist falsch, oder der Stoff weicht vom Schulstoff ab und verwirrt sie vor der Probe.
- Die Bedienung frustriert auf dem Tablet: Kabel treffen den Anschluss nicht, Teile sind zu klein, man löscht etwas aus Versehen.
- Tests lassen sich durch Auswendiglernen der Reihenfolge bestehen.
- Eine geschätzte Note verunsichert sie.
- Die App sieht aus wie Fachsoftware für Ältere.

## Rahmenbedingungen

- **Gerät:** Tablet, Bedienung per Finger, quer und hoch. Welches Tablet (iPad oder Android) ist nicht bekannt, also müssen aktuelles Safari auf iPadOS und Chrome auf Android funktionieren.
- **Hosting:** GitHub Pages (Entscheidung des Auftraggebers, ersetzt die zuerst genannte Synology). HTTPS ist dort automatisch, also funktionieren Offline-Modus und „Zum Home-Bildschirm“. Für kostenloses Pages ist das Repo öffentlich. Deshalb kommen der Name der Tochter und andere persönliche Angaben nirgends in Code, Texte oder Repo-Namen. Die App ist dann unter einer öffentlichen Adresse erreichbar, sie enthält aber keine persönlichen Daten.
- **Offline und „Zum Home-Bildschirm“:** gewünscht und per PWA umgesetzt. Auf dem iPad schützt das Ablegen auf dem Home-Bildschirm außerdem den gespeicherten Fortschritt davor, dass Safari ihn nach etwa 7 Tagen ohne Besuch löscht. Die Startseite erklärt einmal kindgerecht bzw. für den Vater, wie man die App dort ablegt.
- **Zeitplan:** keine feste Frist. Alles wird in einem Zug gebaut, in natürlicher Reihenfolge.
- **Datenschutz:** Der Fortschritt wird nur lokal auf dem Tablet gespeichert. Keine Analyse-Dienste, keine externen Schriften oder CDNs, alles wird mit der App ausgeliefert.
- **Sprache und Ton:** einfaches Deutsch für Viertklässler, kurze Sätze, Fachbegriffe wie im bayerischen Schulbuch (Pluspol, Minuspol, geschlossener/offener Stromkreis, Leiter, Nichtleiter/Isolator, Reihenschaltung, Parallelschaltung, Schaltzeichen, Schaltplan, Kurzschluss).

- **Inhaltsquelle:** Es gibt kein Schulmaterial als Vorlage. Der Auftraggeber hat „typischer Stoff 4. Klasse Bayern HSU“ vorgegeben, also gilt LehrplanPLUS. *Entscheidung des Builders:* Wo Schulbücher verschiedene Begriffe benutzen, stehen beide Begriffe drin („Nichtleiter (Isolator)“). Weil alle Texte als Daten im Repo liegen, kann der Vater sie leicht anpassen, wenn die Lehrkraft andere Begriffe benutzt. Der Plan sieht einen Schritt vor, in dem der Vater die Inhalte durchsieht, bevor die Tochter sie nutzt.

## Lösungswege (gewählt: 1)

1. **Eigene Web-App, installierbar (PWA), auf GitHub Pages gehostet (zuerst war die Synology geplant).** Werkbank, Lernseiten und Tests sind vollständig selbst gebaut. *Gewählt*, weil nur so die Werkbank kindgerecht wird und die App Bauaufgaben selbst prüfen kann. Kostet den meisten Aufwand.
2. Den PhET-Simulator „Stromkreis-Baukasten: Gleichstrom“ einbetten und nur Lernen und Tests selbst bauen. Abgelehnt: Er zeigt Messgeräte und Zahlen für ältere Kinder, sieht anders aus als der Rest der App, und Bauaufgaben lassen sich nicht prüfen.
3. Eine einzelne HTML-Datei ohne Hosting. Abgelehnt: Auf Tablets nur umständlich zu öffnen, und der Fortschritt wird nicht zuverlässig gespeichert.

## Was sie sieht und tut

### Startseite
Drei große Kacheln: **Lernen**, **Bauen**, **Testen**. Darunter der Fortschritt: welche Themen erledigt sind und das letzte Probe-Training.

### Lernen
Eine Lernseite pro Thema, kurz und mit Bildern, bei Bedarf mit kleinen Animationen (z. B. Strom fließt im Kreis). Jede Seite endet mit „Probier's aus“ (springt zu einer passenden Bauaufgabe) und „Teste dich“ (Kurztest zum Thema).

Themen:
1. Der einfache Stromkreis: Batterie, Kabel, Lämpchen, geschlossener und offener Stromkreis
2. Bauteile kennen: Batterie mit Plus- und Minuspol, Glühlämpchen mit Aufbau (Glühdraht, Fassung), Kabel, Schalter
3. Leiter und Nichtleiter (Isolatoren): Metalle und Graphit leiten, Holz, Kunststoff, Glas und Gummi nicht
4. Schalter: wozu sie da sind, selbstgebauter Schalter aus Büroklammer und Reißnägeln
5. Schaltzeichen und Schaltplan: vom Bild zum Symbol
6. Reihen- und Parallelschaltung: Helligkeit, und was passiert, wenn ein Lämpchen ausfällt
7. Gefahren durch Strom: Steckdose (230 V) gegenüber Batterie (4,5 V), Verhaltensregeln, Kurzschluss
8. Optional: Strom im Alltag und Strom sparen

### Bauen (Werkbank, Entwurf „A + C“)
- Eine Werkbank mit Holzoptik. Unten liegt eine Leiste mit Bauteilen: Batterie 4,5 V, Lämpchen in Fassung, Schalter (Ein/Aus, zum Antippen), Kabel und eine Kiste mit Testgegenständen (Büroklammer, Nagel, Bleistiftmine, Alufolie, Münze, Holzstäbchen, Radiergummi, Glasstab, Kunststofflineal, Gummiband).
- Teile werden auf die Werkbank gezogen und lassen sich dort verschieben.
- **Verbinden:** einen Anschluss antippen, dann einen zweiten. Ein Kabel entsteht als geschwungene Linie. Anschlüsse sind fingergroß, die Trefferfläche ist mindestens 44 × 44 px, und Kabel rasten am nächsten Anschluss ein.
- **Entfernen:** langer Druck auf ein Teil oder Kabel zeigt einen Papierkorb. Ein einzelnes Antippen löscht nie etwas.
- **Anzeige:**
  - Ist der Kreis geschlossen, leuchtet das Lämpchen, und Punkte wandern durch die Kabel vom Plus- zum Minuspol (technische Stromrichtung, wie im Schulbuch üblich).
  - In der Reihenschaltung leuchten die Lämpchen sichtbar schwächer, in der Parallelschaltung hell. Fällt ein Lämpchen aus, gehen in der Reihe alle aus, parallel nur das eine.
  - Ein Testgegenstand im Kreis zeigt sofort, ob er leitet.
  - **Kurzschluss:** Die Batterie färbt sich rot, ein Warnsymbol erscheint, und ein kurzer Text erklärt, was das ist und warum es mit der Steckdose gefährlich wäre. Kein Funke, keine Explosion.
- **Knopf „Bild ↔ Schaltplan“:** zeigt denselben Aufbau mit DIN-Schaltzeichen, so wie in bayerischen Schulbüchern der 4. Klasse (Batterie, Lampe mit Kreuz, Schalter offen/geschlossen, Leitungen rechtwinklig). Nur Anzeige: Im Schaltplan-Modus lässt sich nichts bauen, ein Schalter lässt sich aber auch dort umschalten.
- **Freies Bauen** und **Bauaufgaben**. Eine Bauaufgabe hat einen Auftrag (z. B. „Ein Schalter soll zwei Lämpchen gleichzeitig einschalten“) und eine Prüfung. Die Prüfung bewertet die Schaltung (Topologie und Verhalten), nicht das Aussehen. Es gibt die Knöpfe „Fertig, prüfen!“ und „Tipp“.
- Die freie Werkbank merkt sich den letzten Aufbau.

### Testen
- **Kurztest pro Thema:** 5 bis 6 Fragen.
- **Probe-Training:** etwa 12 bis 15 gemischte Fragen aus allen Themen, ungefähr eine HSU-Probe lang.
- Fragen kommen aus einem Vorrat, der deutlich größer ist als ein Test, und werden bei jedem Durchgang neu gezogen und gemischt. Auch die Antwortreihenfolge wird gemischt.
- **Aufgabentypen:**
  - Ankreuzen (eine oder mehrere Antworten richtig), z. B. „Leuchtet das Lämpchen?“ zu einem Bild
  - Fehler finden: auf die Fehlerstelle in einem Bild tippen
  - Zuordnen per Ziehen, z. B. Gegenstände in „leitet“ und „leitet nicht“
  - Schaltzeichen zu Bauteilen zuordnen und den passenden Schaltplan zu einem Bild auswählen
  - Lückentext mit Fachbegriffen zum Antippen aus einer Auswahl (keine Tastatur nötig)
  - Richtig oder falsch, z. B. Sicherheitsregeln
  - Bauaufgabe auf der Werkbank
- **Ergebnis:** Punkte („11 von 14“), dazu „Das kannst du schon“ und „Das schaust du dir nochmal an“, jede Liste nach Thema mit Link zur Lernseite. Zu jeder falschen Antwort die richtige mit einer kurzen Erklärung. **Keine Note.**

### Für alle Seiten
- **Vorlese-Knopf** bei Lerntexten, Fragen und Antworten. Er nutzt die Sprachausgabe des Browsers mit deutscher Stimme. Gibt es keine deutsche Stimme, wird der Knopf ausgeblendet.
- **Fortschritt** wird lokal gespeichert: erledigte Lernseiten, gelöste Bauaufgaben, Ergebnisse der Tests (die letzten pro Thema und die Probe-Trainings) und der letzte Werkbank-Aufbau.
- Große Schrift, viel Abstand, freundliche und kräftige Farben. Bedienbar ohne Lesen von Kleingedrucktem.

## Physik-Modell (Vorgaben)

Das Modell muss für alle Fälle im Lehrstoff das richtige Verhalten zeigen, die Zahlen dahinter sieht sie nie.
- Batterie als Spannungsquelle mit kleinem Innenwiderstand. Lämpchen als Widerstand, Helligkeit abhängig von der Leistung. Kabel, Metall und Graphit als (nahezu) idealer Leiter, Nichtleiter als offene Verbindung. Schalter offen = offen, geschlossen = Leiter.
- Kurzschluss = Strom über einem Grenzwert (Batterie praktisch ohne Last überbrückt). Lämpchen, die dabei überbrückt sind, leuchten nicht.
- Muss richtig abbilden: einfacher Kreis, offener Kreis, Schalter in Reihe, zwei Lämpchen in Reihe (schwächer, gemeinsam aus), zwei Lämpchen parallel (hell, unabhängig), Schalter für ein einzelnes Lämpchen in der Parallelschaltung, Leitertest, Kurzschluss, überbrücktes Lämpchen. Optional: zwei Batterien in Reihe (heller).
- Für die Physik gibt es automatische Tests mit genau diesen Fällen.

## Technische Entscheidungen (vom Builder getroffen, nicht vom Auftraggeber)

- Statische Single-Page-App: **TypeScript + Svelte + Vite**. Die Werkbank wird als **SVG** gezeichnet, mit Pointer-Events für Finger.
- PWA per Service Worker und Manifest, damit sie offline läuft und auf den Home-Bildschirm kann (nur über HTTPS).
- Simulation in einem eigenen, UI-unabhängigen Modul (Knotenanalyse), getestet mit **Vitest**.
- Lerninhalte und Fragen stehen als Daten im Repo (Markdown/JSON bzw. TS-Module), getrennt vom Code, damit Inhalte leicht korrigiert werden können.
- Speicherung in `localStorage` mit Versionsnummer.
- Auslieferung: GitHub Actions baut bei jedem Push auf `main` und veröffentlicht auf GitHub Pages (Vite `base` passend zum Repo-Pfad).

## Dem Builder überlassen

- Konkrete Bildgestaltung (Illustrationen als SVG, Farbpalette, Schrift, die mit der App ausgeliefert wird)
- Genaue Texte der Lernseiten und Fragen im Rahmen der Themenliste. Mindestens 3 Bauaufgaben pro passendem Thema und ein Fragenvorrat, der für etwa 3 verschiedene Probe-Trainings reicht.
- Aufteilung in Komponenten und Module, Routing, Animationen
- Grenzwerte des Physik-Modells (Innenwiderstand, Kurzschlussgrenze, Helligkeitskurve), solange die geforderten Fälle sichtbar richtig aussehen
- Kurze Anleitung im README: GitHub-Repo anlegen, Pages aktivieren, App auf dem Tablet zum Home-Bildschirm hinzufügen

## Offene Punkte

Keine.
