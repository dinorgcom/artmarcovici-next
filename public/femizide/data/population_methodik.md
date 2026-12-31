# Wie wir zählen

Das Archiv dokumentiert Meldungen zu mutmaßlichen Femiziden und spätere Erkenntnisse. Es zählt pro Opfer einen Eintrag. Bei mehreren Opfern desselben Vorfalls kann dieselbe beschuldigte Person mehrfach vorkommen. Für die Zählung der Autonomen Österreichischen Frauenhäuser gilt jeweils die [Originaltabelle der AÖF](https://www.aoef.at/index.php/femizide-in-oesterreich).

## Quellenabgleich vom 31. Dezember 2026

Für alle 206 Einträge wurden die bisherigen Quellen auf Abrufbarkeit geprüft, fallbezogene Berichte gesucht und die Angaben soweit möglich mit den Jahreslisten der AÖF verglichen. 202 Einträge lassen sich diesen Listen zuordnen, einschließlich gesonderter Abschnitte. Vier weitere Einträge aus 2019 stützen sich auf andere Berichte oder die Aktenanalyse des IKF. Die AÖF-Tabelle 2026 hat den Stand 1. Dezember. Die Archivnummer entspricht nicht immer der Listenposition. Eine Zeile kann mehrere Opfer betreffen.

Für 79 Einträge wurden Angaben ergänzt oder korrigiert, darunter 47 zum Verfahren. Bei allen 206 sind weitere Quellen hinterlegt. Mehrere Medien können dieselbe Agenturmeldung übernehmen. Eine Quelle kann mehrere Opfer betreffen. Einzelne Artikel waren nur in Auszügen verfügbar oder beim Abruf gesperrt. Erreichbarkeit allein bestätigt keinen Sachverhalt. Der Abgleich bestätigt weder jedes Detail noch aus der Herkunft abgeleitete Annahmen.

Die Liste enthält frühere Verdachtsfälle, Freisprüche, andere rechtliche Einordnungen und von der AÖF gesondert gelistete Fälle. Ein Eintrag belegt weder eine Verurteilung noch ein bestimmtes Motiv. Prozessberichte beschreiben jeweils den damaligen Stand. Ein rechtskräftiger Schuldspruch und eine Entscheidung über die Strafhöhe können zeitlich auseinanderfallen.

## Felder im Download

- `date` ist das Archivdatum. Bei einzelnen Fällen kennzeichnet `date_basis` das Sterbedatum (death), das Funddatum (found), den Beginn des Vermisstseins (missing) oder das abweichende Listendatum (aoef). Soweit gesondert dokumentiert, stehen Tatdatum, Tatzeitraum und Sterbedatum in `attack_date`, `attack_date_range` und `death_date`. `age_at_trial` bezeichnet das Alter beim Prozess. Die Anmerkungen erklären die Abweichung.
- Die Nachprüfung vom 31.12.2026 betrifft 33 Einträge. Von 32 verschiedenen zuvor nicht erreichbaren Links war einer wieder abrufbar. 31 lieferten HTTP 403. Wir haben sie aus den aktiven Quellen entfernt und in der Prüfhistorie erhalten. Für diese 33 Einträge kamen 69 unterschiedliche Quellen hinzu, darunter Entscheidungen von OGH und OLG. Mehrfachzuordnungen sind bei mehreren Opfern möglich.
- `audit.followup` enthält Ergebnis (`finding`), gegebenenfalls offene Angaben (`open`), ergänzte Quellen (`sources`), ersetzte oder wieder abrufbare Links (`replaced`, `restored`) und Änderungen dieses Durchgangs (`changed`). Die 21 Einträge mit offenen Fragen beziehen sich nur auf diese Teilmenge. Fehlende Hinweise sind keine Bestätigung sämtlicher Angaben. Die Einordnung eines Falls wird separat geführt. [Nachprüfung als CSV](nachpruefung-33.csv)
- `audit` dokumentiert die Prüfung pro Eintrag. `changed` nennt die inhaltlich bearbeiteten Felder, `sources` die zusätzlich zugeordneten Einzelquellen. Die Angaben zum Quellenabruf beziehen sich auf den jeweiligen Test. `list` nennt die Fundstelle, die Datumsangabe und die Altersangaben der AÖF in der Reihenfolge Opfer / verdächtige Person. Für 2026 gilt die Zeilenfolge zum Zeitpunkt des Abrufs. Der CSV-Download enthält die Zuordnung und auch die entfernten Verweise mit Fehler 404.
- Altersangaben in Monaten stehen in `age_months`. Bei ungefähren Altersangaben oder Untergrenzen bleiben die genauen Lebensjahre leer. `age_approx` und `age_over` erhalten die berichteten Angaben.
- `revision` enthält das Datum des Nachtrags, die Art der Änderung und die neu ausgewerteten Quellen. Ein späteres Urteil kann die ursprüngliche Berichterstattung überholen.
- `trial.scheduled` enthält geplante Termine. `trial.scope` grenzt ein, für wen der Termin gilt. Die Rechtskraft ergibt sich nur aus dem dokumentierten Text zum Urteil.
- `status` beschreibt den dokumentierten Ausgang. Ein überlebter Suizidversuch wird nicht als Suizid gezählt. Die Kategorie Suizid umfasst auch in den Quellen ausdrücklich vermutete Suizide und Todesfälle in Haft vor einem Urteil. Ungeklärt kann auch bedeuten, dass ein späterer Verfahrensausgang nicht bekannt ist.

## Vergleich mit der Wohnbevölkerung

Die Seite berechnet die Anteile aus den Archiveinträgen. Die Gruppen folgen der dokumentierten Staatsangehörigkeit, ersatzweise der berichteten Herkunft. Eine Herkunftsangabe kann von der tatsächlichen Staatsangehörigkeit abweichen. Unbekannte Angaben bleiben im Nenner. Pro Gruppe wird der Anteil der Einträge durch den Anteil an der Wohnbevölkerung geteilt. Die Rate je 100.000 bezieht sich auf den Bevölkerungsstand am 1. Jänner, im Gesamtzeitraum auf die Summe der Jahresanfangsbestände.

Die Bevölkerungsbasis stammt aus dem bisherigen Datenbestand (Eurostat migr_pop1ctz und Statistik Austria). Für 2026 sind die Gesamtwerte vorläufig und die Staatengruppen beruhen auf dem Stand 2025. Kleine Fallzahlen, fehlende Angaben und die unterschiedliche Erfassung begrenzen die Aussagekraft. Aus den Anteilen lässt sich kein individuelles Risiko ableiten.
