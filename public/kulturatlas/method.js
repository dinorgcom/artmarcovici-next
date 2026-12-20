import {$,esc,fmt,icon,external,categories,cat,date,point} from './shared.js'
export function method(rows,series) {
 const group=k=>rows.filter(r=>r.set===k)
 const imgs=rows.filter(x=>x.pic),diagrams=rows.filter(x=>x.schema)
 const n=group('a').length,m=group('m').length,b=group('b').length
 const source=(url,name)=>external(url,name)
 const table=Object.entries(rows.reduce((tot,x)=>{tot[x.reg]??={a:0,m:0,b:0};tot[x.reg][x.set]++;return tot},{})).sort((a,b)=>(b[1].a+b[1].m)-(a[1].a+a[1].m))
 $('#sources').innerHTML=`<div class="method">
 <div class="method-top"><p class="kicker">Quellen und Arbeitsweise</p><h2>Was der Atlas zeigt</h2>
  <p>${fmt(rows.length)} ausgewählte Zeugnisse aus rund 22 Jahrtausenden. Eine Karte der erhaltenen und dokumentierten Werke ist immer auch eine Karte der Überlieferung.</p>
 </div>
 <div class="set-list">
  ${[['a',n,'Grundauswahl','Bauten, Orte, Objekte und technische Neuerungen mit einer kurzen Beschreibung. Für die Auswahl zählen technische Besonderheiten, eine dokumentierte Wirkung oder ein außergewöhnlicher archäologischer Befund.'],
    ['m',m,'Museumsobjekte','Einzelstücke aus der offenen Sammlung des Metropolitan Museum of Art. Inventarnummer und Originaldatierung stehen beim Werk. Eine Datierung nach Jahrhundert erscheint auf der Karte als Zeitraum.'],
    ['b',b,'Erweiterter Baukatalog','Einträge aus Wikidata mit verknüpfter Referenz zum Datum, Ortskoordinaten, einem Bild und einer weiteren Datumsnennung im englischen Artikel. Die Angabe kann die Gründung oder einen Vorgängerbau betreffen.']].map(([k,c,t,d])=>`<article><b>${fmt(c)}</b><h3>${t}</h3><p>${d}</p><button class="under" data-viewset="${k}">In der Chronik öffnen ${icon('arrow-right',16)}</button></article>`).join('')}
 </div>
 <section class="m-row"><h3>Woher die Einträge stammen</h3><div>
  <p>Die Auswahl ist weltweit angelegt. Publikationsdichte, archäologische Erhaltung und die verfügbaren Museumssammlungen begrenzen sie. Der ergänzende Baukatalog bevorzugt gut dokumentierte Objekte mit Artikeln in mehreren Sprachen. Bei ihm ist Europa besonders stark vertreten. Die zwei Datumsnennungen können dieselbe Quelle haben.</p>
  <table><thead><tr><th>Region</th><th>Auswahl</th><th>Museum</th><th>Baukatalog</th></tr></thead><tbody>${table.map(([k,t])=>`<tr><th>${esc(k)}</th><td>${t.a}</td><td>${t.m}</td><td>${t.b}</td></tr>`).join('')}</tbody></table>
  <p>Gezählt werden Einträge. Zu einer Anlage können mehrere gehören, etwa Machu Picchu und das dortige Wassersystem. Die Häufigkeit der Punkte erlaubt keinen Rückschluss auf die Innovationsleistung einer Bevölkerung.</p>
 </div></section>
 <section class="m-row"><h3>Zeit und Ort lesen</h3><div>
  <p>Die Zeitachse reicht von 20.000 v. Chr. bis 1800. Auf 1 v. Chr. folgt 1 n. Chr. Kalibrierte Altersangaben aus der Archäologie (cal BP) beziehen sich auf das Jahr 1950. Umrechnungen sind gerundet. Bei Höhlenbildern können die Zeitgrenzen von Funden im Umkreis stammen. „Um“ steht für einen Näherungswert. Zeitspannen bezeichnen je nach Eintrag eine Bauzeit, eine längere Nutzung oder die Unsicherheit der Datierung. Ein einzelnes Jahr kann auch eine Weihe, einen Druck, eine Vorführung oder die erste erhaltene Erwähnung bezeichnen.</p>
  <p>Das Zeitfenster schließt alle Datierungen ein, die es berühren. Die Balken zählen jeden Eintrag einmal am Beginn seiner Datierung, bei ausgewiesenen Bauzeiten zur Vollendung. Auch die Chronik folgt dieser Sortierung. Ein Balken der gedehnten Achse umfasst in frühen Epochen mehr Jahre als in späten. Für gleich lange Zeitabschnitte „Linear“ wählen.</p>
  <p>„Beginn oder Vollendung“ gleicht die Auswahl mit den Balken ab. „Nur Jahresangaben“ berücksichtigt Einträge mit einem bestimmten Jahr sowie dokumentierte Fertigstellungen. Näherungen und der ergänzende Baukatalog bleiben dabei ausgeblendet. „Nur Bauabschlüsse“ beschränkt die Ansicht auf ausdrücklich als Bauzeit erfasste Bauten, Stätten und Infrastruktur. Auch ein datierter Abschluss kann eine einzelne Bauphase betreffen.</p>
  <p>Die Karte unterscheidet den Standort eines Baus, den Herstellungsort, den Fundort und andere Bezugspunkte wie den Druckort eines Buchs. „Ungefähre Zuordnung“ markiert eine angenommene Region. Bei einem Netz oder einer ganzen Stadt steht ein Punkt stellvertretend für eine größere Fläche. Ortskoordinaten dienen der Orientierung. Heutige Ländernamen und Grenzen sind eine Suchhilfe.</p>
  <p>Regionen fassen die verzeichneten Orte zusammen. Der Länderfilter erfasst auch Standorte in verschiedenen Regionen. So zählen Edirne und das historische Zentrum von Istanbul zu Europa, Üsküdar und Bursa zu West- und Zentralasien. Die Halbinsel Sinai und Zypern sind ebenfalls Westasien zugeordnet. Teneriffa zählt hier zu Nordafrika, Hawaiʻi und Rapa Nui zu Ozeanien. Eine Region beschreibt weder die Identität eines Schöpfers noch das Herrschaftsgebiet der jeweiligen Epoche.</p>
  <div class="geo-ref">${source('https://www.ktb.gov.tr/EN-99760/regions.html','Türkisches Kulturministerium · Bosporus und Thrakien')} ${source('https://unstats.un.org/unsd/methodology/M49/','UN · regionale Gliederung als Orientierung')}</div>
  <p>Ein Werk kann durch Umbauten oder Restaurierung verändert sein. Fotos zeigen häufig den erhaltenen Zustand. Wo eine verlorene Anlage nur in einem Modell oder einer späteren Darstellung greifbar ist, steht der Hinweis beim Bild.</p>
 </div></section>
 <section class="m-row"><h3>Technik ihrer Zeit</h3><div>
  <p>${series.reduce((n,x)=>n+x.data.length,0)} Messpunkte in ${series.length} Reihen zeigen, was an ausgewählten Beispielen greifbar ist. Für das technische Niveau zählt zunächst die Aufgabe. Die freie Weite eines Bogens kann man mit anderen Bögen vergleichen, die Entwässerung eines Berghangs braucht eigene Kriterien.</p>
  <p>Für die Prozentangabe teilen wir den Messwert eines Werks durch den höchsten vergleichbaren Wert bis einschließlich seines Bezugsjahrs. Der erste Wert steht ohne Wertung. Ein neuer Höchstwert wird zusätzlich mit dem früheren Maximum verglichen. Auch zerstörte Bauten zählen, sofern ihr Maß überliefert ist. Unpassende Messarten bleiben getrennt.</p>
  <p>Beim ausgewählten Werk stehen die früheren Höchstwerte der gesamten Reihe und, sofern sinnvoll, der jeweiligen Atlasregion. Das Vorzeichen zeigt, wie weit das Maß des gewählten Werks darüber oder darunter liegt. Bei wenigen Beispielen kann schon ein weiterer Fund das Bild verändern. Der zeitliche Abstand wird zwischen den Bezugsjahren berechnet und schließt kein Jahr null ein.</p>
  <p>Die Schaltfläche „Karte“ öffnet die Messreihe im gewählten Zeitraum. Für diese Ansicht gilt das Bezugsjahr des Messwerts. Es kann von der Vollendung des gesamten Bauwerks abweichen. Zeit- und Ortsfilter auf der Karte ändern die sichtbaren Punkte. Eine zuvor eingestellte Vergleichsdauer bleibt erhalten. Die Prozentangaben beziehen sich in dieser Ansicht auf die weltweite Auswahl im jeweiligen Vergleichszeitraum.</p>
  <p>Die Ansicht <a href="?ansicht=vergleich&amp;thema=wege">Wissenstransfer</a> vergleicht jeweils zwei Einträge. Nur ein belegter Bezug auf ein bestimmtes Werk, eine Person, ein Verfahren oder einen Auftrag erhält einen Pfeil. Eine gestrichelte Linie ordnet die Beispiele einer gemeinsamen Tradition oder einer dokumentierten Handelsbeziehung zu. Die Zeichnung vereinfacht mögliche Zwischenstationen. Die Luftlinie ist der gerundete Abstand der beiden Kartenpunkte auf einer Kugel. Sie sagt nichts über die Länge eines Reisewegs aus.</p>
  <p>Wenn die Quellen für unabhängige Entwicklungen sprechen, bleibt die Karte ohne Linie. Das gilt auch bei zeitgleichen Beobachtungen und bei offenen Zusammenhängen. Fehlende Belege für eine Verbindung sind kein Beweis für Unabhängigkeit. Die zeitliche Ordnung folgt dem späteren Endjahr der beiden Datierungen.</p>
  <p>In den Themenreihen gilt eine andere Station als früher, wenn ihre gesamte Datierung vor dem Beginn des gewählten Eintrags liegt. Eine thematische Nachbarschaft ist kein Beleg dafür, dass ein Verfahren am anderen Ort bekannt war.</p>
  <p>Im „Technikstand“ und im Filter „Ende der Datierung“ zählen die Einträge erst ab dem letzten Jahr der angegebenen Spanne. So wird ein späterer Abschluss nicht vorweggenommen. Das jüngste Beispiel in einer Themenreihe kann älter als der gewählte Stichtag sein. Die Stationen sind eine Auswahl und geben keine lückenlose Entwicklung wieder. Der Zeitraum „Letzte 100 Jahre“ endet einschließlich des gewählten Stichjahrs. Die Filter im Technikstand grenzen sowohl die regionalen Höchstwerte als auch die Themenbeispiele ein. Wenn ein Messwert fehlt, bleibt das Feld offen. Beim Öffnen eines Werks verschiebt sich der Stichtag auf dessen Bezugsjahr.</p>
  <p>In einer Messreihe endet das Vergleichsfenster für jedes Werk in seinem eigenen Bezugsjahr. Bei „Letzte 100 Jahre“ liegt das früheste Vergleichsjahr also 99 Jahre davor. Der Strich im Diagramm zeigt den höchsten früheren Wert innerhalb dieses Fensters. Die Detailkarte nennt, soweit möglich, den Vorgänger aus der weltweiten Auswahl und den aus derselben Region. Wenn sich der frühere Höchstwert mit dem Zeitraum ändert, kannst du in der Detailkarte zwischen beiden Vergleichswerten wechseln. Ein fehlender Wert lässt keinen Schluss darauf zu, ob es damals anderswo eine vergleichbare Leistung gab.</p>
  <p>Bei den Gewölben zählt die Höhe im Raum, bei den Kuppeln die innere Weite. Die Länge einer Zuleitung misst den zurückgelegten Weg des Wassers. Die örtliche Lage der Quellen beeinflusst diese Größe maßgeblich. Eine kürzere Leitung kann eine ebenso anspruchsvolle oder günstigere Lösung darstellen. Die Glockenreihe vergleicht die Masse beim Guss. Ein Guss kann gelungen sein, auch wenn die Glocke nie erklang. Über Funktion, Haltbarkeit und Klang geben die Erläuterungen zum einzelnen Werk Auskunft.</p>
  <p>Die Quellen können abweichende Maße liefern. Die Zahlen folgen den jeweils verlinkten Angaben. Ein Höchstwert der Auswahl ist kein Nachweis eines Weltrekords. Für regionale Neuerungen und Transfer zählen auch schriftliche Zeugnisse, erhaltene Objekte und der Nachweis eines Kontakts.</p>
  <a href="?ansicht=vergleich" data-nav="vergleich">Beispiele im Technikvergleich ${icon('arrow-right',16)}</a>
 </div></section>
 <section class="m-row"><h3>Quellen und Bildrechte</h3><div>
  <p>Die Detailansichten verlinken Objektkataloge, Fachliteratur und Überblicksartikel. Ein UNESCO-Link kann sich auf die übergeordnete Stätte beziehen. Datierungen und Zuordnungen sind eine Arbeitsfassung. Der Baukatalog verwendet das Wikidata-Feld P571. Die Referenzen sind dort am jeweiligen Eintrag nachlesbar.</p>
  <p>Für ${fmt(imgs.length)} Einträge ist eine Abbildung mit Bildnachweis hinterlegt. Je nach Überlieferung zeigt sie das Werk, den Fundort, eine Rekonstruktion oder ein Vergleichsstück. Die Detailansicht nennt die jeweilige Quelle und Lizenz und zeigt das vollständige Bild. Vorschaubilder zeigen teils Ausschnitte.</p>
  <p>Für ${fmt(diagrams.length)} weitere Einträge gibt es eigene Grafiken nach verlinkten Forschungsdaten. Sie veranschaulichen den Aufbau eines Speichers, eine Fahrt in Merers Tagebuch und die Zeiteinteilung des Taichu-Kalenders.</p>
  <div class="links">
   ${source('https://whc.unesco.org/en/list/','UNESCO · Welterbeliste')}
   ${source('https://data.unesco.org/explore/dataset/whc001/','UNESCO DataHub')}
   ${source('https://www.metmuseum.org/about-the-met/policies-and-documents/open-access','The Met · Open Access (CC0)')}
   ${source('https://www.wikidata.org/wiki/Wikidata:Licensing','Wikidata · CC0')}
   ${source('https://commons.wikimedia.org/','Wikimedia Commons · Einzelrechte beim Bild')}
   ${source('https://www.naturalearthdata.com/','Natural Earth · Karte (Public Domain)')}
   ${source('/kulturatlas/static/D3-LICENSE.txt','D3 · Lizenz')}
   ${source('/kulturatlas/static/TABLER-LICENSE.txt','Tabler Icons · Lizenz')}
   ${source('/kulturatlas/static/serif-LICENSE.txt','Source Serif 4')}
   ${source('/kulturatlas/static/sans-LICENSE.txt','DM Sans')}
  </div>
  <p><a download href="/kulturatlas/werke.json">Alle Einträge und Nachweise als JSON ${icon('download',16)}</a> · <a download href="/kulturatlas/messwerte.json">Messreihen als JSON ${icon('download',16)}</a> · <a download href="/kulturatlas/wege.json">Vergleichspaare als JSON ${icon('download',16)}</a></p>
  <p>In der Chronik lässt sich die gefilterte Auswahl als CSV-Datei mit den Quellen zu jedem Werk herunterladen.</p>
 </div></section>
 </div>`
}
