# D&D Kids – Das verlorene Drachenei (Akt 1 – Testversion)

Eine einzelne Web-App (HTML/CSS/JS, keine Abhängigkeiten), gedacht für ein
Android-Tablet, das in der Mitte des Tisches liegt. Die App übernimmt die
Spielleitung automatisch: Story, NPC-Dialoge, Skill-Checks und Kämpfe laufen
nach den Regeln aus dem Regelbuch.

## Enthalten in dieser Testversion
- Vollständiger Akt 1: Brief aus Nolia → Midrolia trösten (+ Regenstab) →
  Weg durch den Sumpf (Skill-Challenge) → Kampf gegen die Riesenspinnen →
  Heiltrank-Fund → Zusammenfassung
- 3–6 Spieler, automatische Anpassung für 3 Spieler (mehr Spezial-/
  Ultimativ-Nutzungen, ein Gegner weniger), genau wie im Regelbuch beschrieben
- Alle 6 Charakter-Archetypen (Stärke ×2, Geschwindigkeit ×2, Verstand ×2)
  mit vollständigen Fähigkeiten-Sets (die im Regelbuch-PDF fehlenden
  Geschwindigkeits- und Verstand-Fähigkeiten wurden im gleichen Stil ergänzt)
- Digitale Kampfkarte mit den Sumpf-Illustrationen, verschiebbaren Tokens,
  automatischer Initiative, Trefferanzeige und Kampf-Log
- Speichert den Fortschritt automatisch lokal (bei Neuladen der Seite geht
  nichts verloren; über den Home-Button oben links kommt man kontrolliert
  zurück ins Hauptmenü)
- Menü ist bereits so gebaut, dass zwei weitere Abenteuer später einfach
  ergänzt werden können ("Bald verfügbar"-Platzhalter sind schon da)

## Hosten (wie bei euren anderen Projekten empfohlen: GitHub Pages)
1. Den gesamten Ordner `drachenei-app/` in ein GitHub-Repository legen
   (`index.html`, `data.js`, `app.js`, `assets/…` müssen alle im selben
   Ordner bleiben, die Pfade sind relativ).
2. GitHub Pages für das Repository aktivieren (Settings → Pages → Branch).
3. Die Pages-URL auf dem Tablet in Chrome öffnen.
4. Optional: über Chrome-Menü → "Zum Startbildschirm hinzufügen", dann läuft
   es im Vollbild ohne Adressleiste, wie eine echte App.

## Lokal testen (ohne GitHub)
Da die App relative Bildpfade lädt, reicht ein Doppelklick auf `index.html`
u.U. nicht (manche Browser blocken lokale Bild-Requests). Am zuverlässigsten:
einen kleinen lokalen Server starten, z. B. im Ordner:
```
python3 -m http.server 8080
```
und dann `http://localhost:8080` öffnen (oder die lokale IP des Rechners,
falls direkt vom Tablet im selben WLAN aufgerufen).

## Bekannte Vereinfachungen / Punkte zur Rückmeldung
- Positionen der Tokens auf der Kampfkarte sind rein kosmetisch (verschiebbar
  per Fingertipp), das Regelwerk selbst kennt keine Distanz-/Reichweitenregeln.
- Ein Item (Heiltrank, Regenstab wecken) einzusetzen verbraucht aktuell den
  ganzen Zug, statt zusätzlich zu einer Fähigkeit nutzbar zu sein (Regelbuch
  erlaubt beides in einem Zug) – bewusste Vereinfachung fürs Tempo, sag
  Bescheid falls das anders gewünscht ist.
- Der Perfekte Treffer (Nat. 20 = 3 Treffer) gilt aktuell symmetrisch für
  Spieler UND Monster, da das Regelbuch die Regel allgemein formuliert.
- Akt 2 & 3 sind als Menüpunkt vorbereitet, aber inhaltlich noch nicht gebaut.
