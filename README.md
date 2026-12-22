# HTMLGames

Sammlung kleiner Browser-Spiele (HTML, CSS, JavaScript).

Einstieg: `index.html` im Browser öffnen.

## Spiele

| Spiel | Ordner |
|-------|--------|
| Bonbon-Tausch (Match-3) | `Match3Game/` |
| Mahjong (Solitaire) | `MahjongGame/` |
| Mahjong 3D Tower | `Mahjong3DGame/` |
| Wort-Rätsel | `WortraetselGame/` |
| Sudoku | `SudokuGame/` |
| Pixel-Abbau | `PixelAbbauGame/` |
| Farben sortieren | `SortierGame/` |
| Schrauben-Puzzle | `SchraubenGame/` |
| Solitär (Klondike, Spider, FreeCell) | `SolitaerGame/` |
| Blocksturz | `BlocksturzGame/` |

## Neues Spiel hinzufügen

1. Eigenen Ordner mit `index.html` anlegen.
2. In der Liste `games` in der `index.html` im Root einen Eintrag ergänzen.

## Bonbon-Tausch – Spezial-Bonbons

| Ab Level | Spezial-Bonbon | Entsteht durch | Wirkung |
|----------|----------------|----------------|---------|
| 2 | Streifen | 4 in einer Reihe | räumt Zeile bzw. Spalte ab |
| 3 | Bombe | L- oder T-Form aus 5 | sprengt 3×3 Felder |
| 4 | Regenbogen-Kugel | 5 in einer Reihe | tauschen: entfernt alle Bonbons einer Farbe |

Zwei Spezial-Bonbons miteinander getauscht ergeben eine verstärkte Kombination.

## Mahjong – Regeln

- 144 Steine in der klassischen „Schildkröten“-Anordnung; jedes Spiel ist garantiert lösbar.
- Ein Stein ist **frei**, wenn kein Stein auf ihm liegt und links oder rechts kein Nachbar ist.
- Zwei freie, gleiche Steine anklicken, um sie zu entfernen. Blumen passen zu jeder Blume, Jahreszeiten zu jeder Jahreszeit.
- Hilfen: Tipp (Taste `H`), Zurück (`Strg+Z`), Mischen und „Freie zeigen“.

## Mahjong 3D Tower – Regeln

- 128 Würfel, gestapelt zu einem Turm (Schichten 7×7, 5×5, 5×5, 3×3, 3×3, 3×3, 1, 1); jedes Spiel ist garantiert lösbar.
- Jeder Würfel zeigt auf allen Seiten dasselbe Motiv.
- Ein Würfel ist **frei**, wenn nichts auf ihm liegt und mindestens zwei seiner vier Seiten (links, rechts, vorne, hinten) offen sind.
- Turm drehen: mit Maus/Finger ziehen, Pfeiltasten oder die Knöpfe ⟲ ⟳. Der Tipp dreht den Turm zum vorgeschlagenen Paar.
- Hilfen wie beim klassischen Mahjong: Tipp (`H`), Zurück (`Strg+Z`), Mischen und „Freie zeigen“.

## Wort-Rätsel – Regeln

- Bei jedem Aufruf (und mit ↻) wird zufällig ein neues deutsches Wort mit 5 Buchstaben gewählt.
- 6 Versuche; jeder Versuch muss ein bekanntes deutsches Wort sein. Umlaute (Ä, Ö, Ü) zählen als ein Buchstabe, „ß“ wird als „ss“ geschrieben.
- **Grün**: Buchstabe an der richtigen Stelle. **Gelb**: kommt im Wort vor, aber an anderer Stelle. **Grau**: kommt nicht vor.
- Die Bildschirmtastatur färbt die Tasten entsprechend ein; bereits ausgeschlossene Buchstaben werden ausgegraut.
- Wortlisten in `WortraetselGame/words.js`: `SOLUTIONS` (handverlesene Lösungswörter) und `ALLOWED` (erlaubte Rateversuche).

## Sudoku – Regeln

- Jede Zeile, jede Spalte und jede 3×3-Box muss die Ziffern 1–9 genau einmal enthalten. Jedes Rätsel wird neu erzeugt und hat genau eine Lösung.
- Drei Schwierigkeitsgrade, abgestuft nach den nötigen Lösungstechniken:

| Stufe | Vorgaben | Lösbar mit |
|-------|----------|------------|
| Leicht | 38–40 | „nackten Einern“ (in einem Feld ist nur noch eine Ziffer möglich) |
| Mittel | 30–32 | zusätzlich „versteckten Einern“ (eine Ziffer passt in Zeile/Spalte/Box nur an eine Stelle) |
| Schwer | 24–27 | nur mit weitergehenden Techniken (Paare, Kandidaten-Ausschluss …) |

- Feld antippen, dann Ziffer wählen. Falsche Ziffern werden rot markiert und als Fehler gezählt.
- Hilfen: Notizen (`N`), Tipp (`H`, deckt ein Feld auf), Zurück (`Strg+Z`), Löschen (`Entf`). Pfeiltasten bewegen die Auswahl.
- Der Spielstand wird je Stufe im Browser gespeichert; die Bestzeit je Stufe zählt nur ohne Tipps.

## Pixel-Abbau – Regeln

- Jedes Bild besteht aus farbigen Blöcken und muss komplett abgebaut werden.
- Ein Trupp läuft einmal ums Bild und baut von außen alle erreichbaren Blöcke seiner Farbe ab – erreichbar ist jeweils der erste Block in einer Zeile bzw. Spalte, von der Seite aus gesehen. Die Zahl zeigt, wie viele Blöcke er noch schafft.
- Nur der vorderste Trupp jeder Reihe kann losgeschickt werden. Wer nach einer Runde noch Kraft übrig hat, wartet auf der Wartebank und kann von dort erneut starten.
- Ist die Wartebank voll und ein weiterer Trupp müsste dorthin, ist das Spiel verloren.
- Die Trupps werden bei jedem Start neu verteilt; jedes Bild ist garantiert lösbar.
- Bilder stehen in `PixelAbbauGame/levels.js` (eine Zeichenkette je Zeile, ein Buchstabe je Farbe) und lassen sich dort leicht ergänzen.

## Farben sortieren – Regeln

- Jedes Glas fasst 4 Schichten. Tippe ein Glas an und dann das Ziel: Gegossen wird die oberste Farbe – so viel davon, wie hineinpasst –, aber nur auf dieselbe Farbe oder in ein leeres Glas.
- Ziel: Jedes Glas ist leer oder enthält 4 Schichten einer Farbe.
- Level 1 beginnt mit 3 Farben, jedes Level bringt eine Farbe mehr (bis 12). Es gibt immer 2 leere Gläser; jedes Level wird zufällig erzeugt und vom Löser auf Lösbarkeit geprüft.
- Hilfen: unbegrenztes Zurück (`Strg+Z`), Tipp (`H`, rechnet vom aktuellen Stand aus einen Lösungsweg und zeigt den nächsten Zug oder meldet eine Sackgasse), einmal pro Level ein zusätzliches leeres Glas.
- „Symbole“ blendet in jede Farbschicht ein Zeichen ein (hilfreich bei Farbsehschwäche).

## Schrauben-Puzzle – Regeln

- Halbtransparente Platten liegen übereinander und sind mit farbigen Schrauben befestigt. Eine Schraube lässt sich nur herausdrehen, wenn keine höhere Platte ihren Kopf überdeckt.
- Herausgedrehte Schrauben wandern in eine der zwei offenen Kisten ihrer Farbe (je 3 Plätze), sonst auf die Ablage (5 Plätze). Volle Kisten verschwinden, die nächste rückt nach und holt passende Schrauben von der Ablage.
- Eine Platte ohne Schrauben fällt herunter. Gewonnen ist, wenn alle Platten gefallen sind; verloren, wenn eine Schraube keinen Platz mehr findet.
- Level werden zufällig erzeugt: Der Generator würfelt eine gültige Lösereihenfolge aus und verteilt die Farben so, dass auf diesem Weg die Ablage nie voll wird – jedes Level ist also lösbar. Mit dem Level steigen Plattenzahl, Farbanzahl und Durchmischung.
- Hilfen: unbegrenztes Zurück (auch nach dem Verlieren), einmal pro Level ein zusätzlicher Ablageplatz, „Freie zeigen“ markiert lösbare Schrauben.

## Solitär – Regeln

- Karten ziehen und ablegen oder einfach antippen: Eine angetippte Karte (bzw. Folge) springt zum besten erlaubten Ziel.
- **Klondike**: 7 Spalten, absteigend und abwechselnd rot/schwarz anlegen, leere Spalten nur mit Königen. Wahlweise 1 oder 3 Karten vom Stapel ziehen, beliebig oft umdrehen. Jedes Spiel wird vor dem Austeilen von einem Löser geprüft und ist **garantiert lösbar**. Ist alles aufgedeckt, wird automatisch zu Ende gespielt.
- **Spider**: 10 Spalten, 104 Karten, mit 1, 2 oder 4 Farben. Angelegt wird absteigend in beliebiger Farbe, verschoben werden nur Folgen derselben Farbe. Vollständige Folgen K bis A werden abgeräumt. Austeilen vom Stapel geht nur, wenn keine Spalte leer ist.
- **FreeCell**: Alle Karten offen, 4 freie Zellen. Wie viele Karten auf einmal verschoben werden dürfen, hängt von den freien Zellen und leeren Spalten ab. Sichere Karten wandern automatisch auf die Ablage.
- Hilfen: unbegrenztes Zurück (`Strg+Z`) und Tipp (`H`). Spielstand, Bestzeit und Gewinnquote werden je Variante im Browser gespeichert.

## Blocksturz – Regeln

- Blöcke aus je vier Feldern fallen in ein Feld von 10 × 20. Drehen und verschieben, bis sie passen; volle Reihen verschwinden.
- Alle sieben Formen kommen gemischt in Siebenerrunden, so fehlt keine Form lange. Vorschau auf die nächsten drei, ein Block kann gehalten werden (einmal pro Block).
- Ein Schatten zeigt, wo der Block landet. Liegt er auf, bleibt kurz Zeit zum Nachschieben.
- Punkte: 1 / 3 / 5 / 8 × 100 × Level für 1 / 2 / 3 / 4 Reihen auf einmal, dazu Punkte fürs schnelle Fallenlassen. Alle 10 Reihen steigt das Level, dann fällt es schneller.
- Tastatur: ← → bewegen, ↑ oder `X` drehen, `Z`/`Y` gegen den Uhrzeigersinn, ↓ schneller, Leertaste fallen lassen, `C` halten, `P` Pause.
- Handy: Knöpfe unter dem Feld oder wischen (seitlich bewegen, schnell nach unten fallen lassen, tippen dreht). Der Rekord wird im Browser gespeichert.
