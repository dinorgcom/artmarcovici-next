/* Femizide in Österreich – englisches Wörterbuch: Oberfläche, Regeln, Absätze.
 * Wird von i18n/translate.js verwendet (nur bei Englisch aktiv). Schlüssel = deutscher Text mit
 * normalisiertem Leerraum, genau so, wie er auf der Seite steht. Falltexte stehen in en-cases-*.js.
 *   dict     – exakte Texte (Textknoten und Attribute)
 *   keep     – Texte, die bewusst unverändert bleiben (Eigennamen u. Ä.)
 *   patterns – Regeln für zur Laufzeit zusammengesetzte Texte: [RegExp, Ersatz | function (m, h)]
 *              h.t(x) übersetzt einen Teil (sonst Original), h.r(x) übersetzt oder liefert null,
 *              h.n(x) Zahl de→en ("0,51" → "0.51"), h.p(x) Prozent ("41,4 %" → "41.4%"),
 *              h.d(x) Datum ("08.01.2019" → "08/01/2019"), h.pl(n, eins, mehrere) Plural.
 *              Eine Regel, die null liefert, gilt als nicht zutreffend.
 *   blocks   – ganze Absätze mit eingebettetem Markup: normalisierter textContent → englisches HTML
 */
(function (w) {
  "use strict";
  if (w.BIEST_LANG !== "en") return;
  var I = (w.FEMIZIDE_I18N = w.FEMIZIDE_I18N || { dict: {}, keep: [], patterns: [], blocks: {} });
  function add(o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) I.dict[k] = o[k]; }

  /* ---------- Seitentitel, Kopf, Navigation ---------- */
  add({
    "Femizide in Österreich 2019–2026 · Falldatenbank": "Femicides in Austria 2019–2026 · Case database",
    "Dokumentation der Femizide in Österreich 2019–2026 auf Basis öffentlicher Medienberichte und der AÖF-Zählung, mit historischem Rückblick 1970–2025.":
      "Documentation of femicides in Austria 2019–2026 based on public media reports and the AÖF count, with a historical review 1970–2025.",
    "biest.com – Startseite": "biest.com – home page",
    "Falldatenbank · Gedenken & Dokumentation": "Case database · Remembrance & documentation",
    "Femizide in Österreich 2019–2026": "Femicides in Austria 2019–2026",
    "Dokumentation auf Basis öffentlicher Medienberichte & AÖF-Zählung · mit historischem Rückblick 1970–2025":
      "Documentation based on public media reports & the AÖF count · with a historical review 1970–2025",
    "Inhaltsverzeichnis": "Contents",
    "Statistiken": "Statistics",
    "Ursachen & Kontext": "Causes & context",
    "Historie 1970–2025": "History 1970–2025",
    "Männer & Frauen": "Men & women",
    "Karte": "Map",
    "Fallarchiv": "Case archive",
    "Kennzahlen": "Key figures"
  });

  /* ---------- Kennzahlen ---------- */
  add({
    "Fälle pro Jahr": "Cases per year",
    "Altersmedian der Opfer": "Median age of victims"
  });

  /* ---------- Statistiken nach Jahr ---------- */
  add({
    "Statistiken nach Jahr": "Statistics by year",
    "Verteilungen nach Tatjahr (2019–2026), jeweils gestapelt nach Kategorien. Die Balkenlänge entspricht der absoluten Fallzahl des Jahres; die Segmente zeigen Anzahl und Anteil (per Tooltip). „Unbekannt/keine Angabe\" ist bewusst als eigene Kategorie sichtbar — sie markiert Berichtslücken in der öffentlichen Berichterstattung.":
      "Distributions by year of the crime (2019–2026), each stacked by category. The length of a bar corresponds to the absolute number of cases in that year; the segments show count and share (via tooltip). ‘Unknown/not stated’ is deliberately shown as a category of its own — it marks gaps in public reporting.",
    "Tatwaffe": "Weapon",
    "aus Freitext-Angaben abgeleitet": "derived from free-text entries",
    "Bundesland": "Federal state",
    "Herkunftsland der Täter": "Perpetrators’ country of origin",
    "normalisiert zu Ländergruppen": "normalised into country groups",
    "Religion der Täter": "Perpetrators’ religion",
    "berichtet / statistische Annahme": "reported / statistical assumption",
    "„Statistische Annahme\" basiert ausschließlich auf den Mehrheitsverhältnissen des Herkunftslandes und ist keine Aussage über die tatsächliche Religionszugehörigkeit einer Person.":
      "‘Statistical assumption’ is based solely on the majority composition of the country of origin and is not a statement about any individual’s actual religious affiliation.",
    // Tatwaffe (Diagramm)
    "Schusswaffe": "Firearm",
    "Stichwaffe/Messer": "Stabbing weapon/knife",
    "Stumpfe Gewalt/Schlag": "Blunt force/blows",
    "Ersticken/Strangulation": "Suffocation/strangulation",
    "Vergiftung/Medikamente": "Poisoning/medication",
    "Brand": "Fire",
    "Sonstige": "Other",
    "Unbekannt": "Unknown",
    "unbekannt": "unknown",
    // Länder(gruppen)
    "Österreich": "Austria",
    "Syrien": "Syria",
    "Türkei": "Turkey",
    "Ex-Jugoslawien": "Former Yugoslavia",
    "Sonstiges Ausland": "Other foreign countries",
    // Religion (Diagramm)
    "In Berichten erwähnt": "Mentioned in reports",
    "Stat. Annahme: muslimisch": "Stat. assumption: Muslim",
    "Stat. Annahme: christlich": "Stat. assumption: Christian",
    "Keine Angabe": "Not stated",
    // Bundesländer
    "Wien": "Vienna",
    "Niederösterreich": "Lower Austria",
    "Oberösterreich": "Upper Austria",
    "Steiermark": "Styria",
    "Kärnten": "Carinthia",
    "Tirol": "Tyrol"
  });

  /* ---------- Bevölkerungsbezug ---------- */
  add({
    "Bevölkerungsbezug": "Relative to population",
    "Über-/Unterrepräsentation der Tätergruppen gegenüber der Wohnbevölkerung":
      "Over-/under-representation of perpetrator groups relative to the resident population",
    "Zeitraum": "Period",
    "Gruppe (Staatsangehörigkeit)": "Group (citizenship)",
    "Bevölkerungs­anteil": "Population share",
    "Täteranteil": "Perpetrator share",
    "Vergleich": "Comparison",
    "grau = Bevölkerung · gold = Täter": "grey = population · gold = perpetrators",
    "Täter pro 100k/Jahr": "Perpetrators per 100k/year",
    "keine Bevölkerungsbasis": "no population base",
    "k. A.": "n/a",
    "Repräsentationsindex: 1,0 = proportional zum Bevölkerungsanteil":
      "Representation index: 1.0 = proportional to the population share"
  });

  /* ---------- Tätersuizid ---------- */
  add({
    "Tätersuizid nach der Tat": "Perpetrator suicide after the crime",
    "aufgeschlüsselt nach Religion des Täters": "broken down by the perpetrator’s religion",
    "Jahr": "Year",
    "alle": "all",
    "Keine Fälle im gewählten Zeitraum.": "No cases in the selected period.",
    "keine Täter-Suizide im gewählten Zeitraum": "no perpetrator suicides in the selected period"
  });

  /* ---------- Ursachen & Kontext ---------- */
  add({
    "Ursachen und Kontext": "Causes and context",
    "Datenbasis: Medienberichte und Gerichtsberichte. „Unbekannt\" ist selbst ein Befund — es markiert Berichtslücken in der öffentlichen Berichterstattung. Alle Angaben beziehen sich auf alle dokumentierten Fälle (ungefiltert).":
      "Data basis: media reports and court reports. ‘Unknown’ is itself a finding — it marks gaps in public reporting. All figures refer to all documented cases (unfiltered).",
    "Motiv-Verteilung": "Motive distribution",
    "nach Beleglage": "by evidence base",
    "Urteil": "Verdict",
    "Ermittlungen": "Investigation",
    "Medienbericht": "Media report",
    "Transparenz: Religion der Täter": "Transparency: perpetrators’ religion",
    "Religion in Berichten erwähnt": "Religion mentioned in reports",
    "Faktisch berichtet (Medien/Gericht)": "Actually reported (media/court)",
    "Statistische Annahme aus Herkunftsland": "Statistical assumption from country of origin",
    "Annahme — keine Aussage über die tatsächliche Religionszugehörigkeit":
      "Assumption — not a statement about actual religious affiliation",
    "Weder berichtet noch statistische Annahme möglich": "Neither reported nor a statistical assumption possible",
    "Aufenthaltsstatus der Täter": "Perpetrators’ residence status",
    "Psychiatrische Evaluation": "Psychiatric evaluation",
    // Motiv-Kategorien
    "Trennung / Eifersucht": "Separation / jealousy",
    "Beziehungskonflikt": "Relationship conflict",
    "Erweiterter Suizid / Krankheit": "Murder-suicide / illness",
    "Psychische Erkrankung": "Mental illness",
    "Finanziell": "Financial",
    "Familien- / Ehre-Konflikt": "Family / honour conflict",
    "Sexualdelikt": "Sexual offence",
    "Sonstiger Konflikt": "Other conflict",
    // Aufenthaltsstatus
    "Staatsbürger:in": "Citizen",
    "Asylwerber:in": "Asylum seeker",
    "Asyl abgelehnt": "Asylum rejected",
    "Aufenthaltstitel": "Residence permit",
    // Psychiatrische Evaluation
    "Zurechnungsfähig": "Criminally responsible",
    "Vermindert zurechnungsfähig": "Diminished responsibility",
    "Zurechnungsunfähig (Einweisung)": "Not criminally responsible (committed)",
    "Keine Begutachtung berichtet": "No assessment reported"
  });

  /* ---------- Historischer Rückblick ---------- */
  add({
    "Historischer Rückblick 1970 bis 2025": "Historical review 1970 to 2025",
    "Historischer Rückblick 1970–2025": "Historical review 1970–2025",
    "Ermordete Frauen pro Jahr": "Women murdered per year",
    "Todesursachenstatistik, mit Tötungsdelikten gesamt als Referenz":
      "Cause-of-death statistics, with total homicides as reference",
    "Darstellung des Diagramms umschalten": "Switch chart view",
    "Absolute Zahlen": "Absolute numbers",
    "Pro 100.000 Einwohner": "Per 100,000 inhabitants",
    "Weibliche Opfer (Todesursachenstatistik)": "Female victims (cause-of-death statistics)",
    "Tötungsdelikte gesamt (Referenz)": "Total homicides (reference)",
    "Weibliche Opfer (Eurostat/PKS, 2008–2024)": "Female victims (Eurostat/PKS, 2008–2024)",
    "Ausgewählte Befunde der IKF-Studie „Untersuchung Frauenmorde\" (2010–2020)":
      "Selected findings of the IKF study (Institut für Konfliktforschung – Institute for Conflict Research) ‘Untersuchung Frauenmorde’ (2010–2020)",
    "familiärer Kontext": "family context",
    "der weiblichen Mordopfer (PKS § 75, 2010–2020) standen in familiärer Beziehung zum Tatverdächtigen — davon 75 % in Hausgemeinschaft.":
      "of female murder victims (PKS – Austrian police crime statistics – §\u00a075, 2010–2020) were related to the suspect by family ties — 75% of them living in the same household.",
    "Quelle: IKF-Studie Haller 2023": "Source: IKF study, Haller 2023",
    "jeder vierte Femizid per Schusswaffe": "one in four femicides committed with a firearm",
    "25 von 100 Femiziden (Justizakten 2016–2020); das Messer war inkl. Alltagsgegenstände das häufigste Mordinstrument (36-mal).":
      "25 of 100 femicides (court files 2016–2020); the knife, including everyday objects, was the most common murder weapon (36 times).",
    "psychische Erkrankung der Täter": "mental illness among perpetrators",
    "aller Femizid-Täter (n = 93); in 24 % der Fälle tatauslösend. Bei 93,5 % der Täter lagen Hochrisikoindikatoren vor.":
      "of all femicide perpetrators (n = 93); it triggered the crime in 24% of cases. High-risk indicators were present for 93.5% of perpetrators.",
    "Partnerschaftsmorde": "intimate-partner murders",
    "unter den Femiziden 2016–2020 (Beziehung/Ehe oder Ex-Beziehung); bei rund 30 % der Partnerschaftsfemizide war eine Trennung der Anlass.":
      "among femicides 2016–2020 (relationship/marriage or former relationship); in around 30% of intimate-partner femicides a separation was the trigger."
  });

  /* ---------- Vergleich Männer/Frauen ---------- */
  add({
    "Vergleich männliche und weibliche Opfer": "Comparison of male and female victims",
    "Vergleich: männliche und weibliche Opfer": "Comparison: male and female victims",
    "Ermordete Männer und Frauen pro Jahr": "Men and women murdered per year",
    "Todesursachenstatistik 1970–2025": "Cause-of-death statistics 1970–2025",
    "Pro 100.000 (geschlechtsspezifisch)": "Per 100,000 (sex-specific)",
    "Weibliche Opfer": "Female victims",
    "Männliche Opfer": "Male victims",
    "Gestorbene 1970–2025 (Männer : Frauen)": "Deaths 1970–2025 (men : women)",
    "Todesursache „Mord, tätlicher Angriff“ (WHO 1970–2001, Statistik Austria/FH-Joanneum 2002–2025).":
      "Cause of death ‘murder, assault’ (WHO 1970–2001, Statistik Austria/FH Joanneum 2002–2025).",
    "Frauenanteil 1970–2025 gesamt": "Share of women 1970–2025 overall",
    "an allen Gestorbenen des Zeitraums — trotz jahrzehntelanger Mehrheit männlicher Opfer in den 1970er- bis 1990er-Jahren.":
      "of all deaths in the period — despite male victims being in the majority for decades, from the 1970s to the 1990s.",
    "2016–2025 (Frauen : Männer)": "2016–2025 (women : men)",
    "männliche Opfer 2021": "male victims in 2021",
    "historisches Minimum der Zeitreihe (Frauen-Minimum: 17 im Jahr 2014; Maxima: 75 Männer 1984, 60 Frauen 1983).":
      "historical low of the time series (low for women: 17 in 2014; highs: 75 men in 1984, 60 women in 1983).",
    "Befunde zum Geschlechtervergleich (IKF-Studie 2023 und FH-Joanneum-Studie 2025)":
      "Findings on the comparison between the sexes (IKF study 2023 and FH Joanneum study 2025)",
    "durchgehend mehr weibliche Opfer": "consistently more female victims",
    "In Österreich war die Kriminalitätsbelastung durch Tötungsdelikte (pro 100.000, ICCS0101) für Frauen und Mädchen fünf Jahre in Folge höher als für Männer und Buben — auch absolut wurden mehr Frauen getötet. EU-weit ist das Verhältnis umgekehrt (2015–2020: Frauen 0,69 / Männer 1,22).":
      "In Austria the homicide victimisation rate (per 100,000, ICCS0101) was higher for women and girls than for men and boys for five years in a row — more women were also killed in absolute terms. Across the EU the ratio is reversed (2015–2020: women 0.69 / men 1.22).",
    "Quelle: IKF-Studie Haller 2023, Tab. A 54, S. 55 (Eurostat CRIM_HOM_SOFF)":
      "Source: IKF study, Haller 2023, table A 54, p. 55 (Eurostat CRIM_HOM_SOFF)",
    "männliche Tatverdächtige": "male suspects",
    "Bei den PKS-Mord(versuchs)fällen mit weiblichen Opfern 2010–2020 (668 von 767; 9,0 % weiblich). Bei Familientaten an Frauen sind es sogar 96,3 % männliche Tatverdächtige.":
      "In PKS cases of (attempted) murder with female victims 2010–2020 (668 of 767; 9.0% female). In killings of women within the family, as many as 96.3% of suspects are male.",
    "Quelle: IKF-Studie Haller 2023, Tab. A 10, S. 21; Abb. A 30, S. 29–30":
      "Source: IKF study, Haller 2023, table A 10, p. 21; fig. A 30, pp. 29–30",
    "Tatort Zuhause": "Crime scene: home",
    "Zwei Drittel der ermordeten Frauen, aber nur ein Drittel der ermordeten Männer sterben zu Hause (2002–2024). Männliche Opfer werden deutlich häufiger an sonstigen oder nicht näher bezeichneten Orten getötet.":
      "Two thirds of murdered women, but only one third of murdered men, die at home (2002–2024). Male victims are killed considerably more often at other or unspecified locations.",
    "Quelle: FH-Joanneum-Studie Loidl 2025, S. 98": "Source: FH Joanneum study, Loidl 2025, p. 98",
    "Strangulierung zu Hause": "Strangulation at home",
    "Erhängen, Strangulieren oder Ersticken am Tatort Zuhause 2002–2024: 77 weibliche vs. 19 männliche Gestorbene. Strangulierung betrifft 18,2 % der ermordeten Frauen, aber nur 7,1 % der Männer.":
      "Hanging, strangulation or suffocation with the home as crime scene, 2002–2024: 77 female vs. 19 male deaths. Strangulation accounts for 18.2% of murdered women but only 7.1% of murdered men.",
    "Quelle: FH-Joanneum-Studie Loidl 2025, Abb. 23–25, S. 93–98":
      "Source: FH Joanneum study, Loidl 2025, figs. 23–25, pp. 93–98",
    "9 von 10": "9 in 10",
    "Femizid-Täter sind Männer": "femicide perpetrators are men",
    "Justizakten 2016–2020: 137 ermordete Frauen und Mädchen durch 124 Täter:innen — 113 Männer (91,2 %), 9 Frauen, 2 unbekannt. Bei den 100 Femiziden (EIGE-Definition): 93 männliche Täter.":
      "Court files 2016–2020: 137 women and girls murdered by 124 perpetrators — 113 men (91.2%), 9 women, 2 unknown. Among the 100 femicides (EIGE definition): 93 male perpetrators.",
    "Quelle: IKF-Studie Haller 2023, S. 68, 77, 118–119": "Source: IKF study, Haller 2023, pp. 68, 77, 118–119",
    "Ausnahme Mädchenmorde": "Exception: murders of girls",
    "Einzige Opfergruppe mit knapper Mehrheit weiblicher Tatverdächtiger: Bei (versuchten) Morden an Mädchen unter 14 Jahren waren 16 von 31 Tatverdächtigen weiblich (vornehmlich familiärer Kontext).":
      "The only victim group with a narrow majority of female suspects: in (attempted) murders of girls under 14, 16 of 31 suspects were female (mainly in a family context).",
    "Quelle: IKF-Studie Haller 2023, Tab. A 7, S. 18": "Source: IKF study, Haller 2023, table A 7, p. 18"
  });

  /* ---------- Karte ---------- */
  add({
    "Karte der Bundesländer": "Map of the federal states",
    "Verteilung der dokumentierten Fälle auf die Bundesländer (Tatort). Klick auf ein Bundesland filtert die Fallliste im Fallarchiv; erneuter Klick hebt die Filterung wieder auf.":
      "Distribution of the documented cases across the federal states (crime scene). Clicking a federal state filters the case list in the case archive; clicking it again removes the filter.",
    "Zeigen Sie auf ein Bundesland oder wählen Sie es aus.": "Point at a federal state or select it.",
    "Geometrie: GADM 4.1, Verwaltungsebene 1 (vereinfachte SVG-Pfade, lokal eingebettet; keine externe Kartenbibliothek). Fallzahlen aus dieser Datenbank (Medienberichte/AÖF-Zählung).":
      "Geometry: GADM 4.1, administrative level 1 (simplified SVG paths, embedded locally; no external map library). Case numbers from this database (media reports/AÖF count)."
  });

  /* ---------- Fallarchiv: Suche und Filter ---------- */
  add({
    "Fallfinder": "Case finder",
    "Fall suchen: Ort, Name, Stichwort …": "Search: place, name, keyword …",
    "Durchsucht Ort, Bezirk, Bundesland, Namen, Notizen, Motiv, Methode, Gericht, Urteil und Quellen.":
      "Searches place, district, federal state, names, notes, motive, method, court, verdict and sources – in the original German case data, so German search terms work best.",
    "Filter": "Filters",
    "Alle Jahre": "All years",
    "Alle Bundesländer": "All federal states",
    "Beziehung Täter–Opfer": "Relationship to victim",
    "Alle": "All",
    "Partner (Ehe/Lebensgefährte)": "Partner (spouse/live-in partner)",
    "Ex-Partner / in Trennung": "Ex-partner / separating",
    "Familienangehöriger": "Family member",
    "Bekannter / Nachbar / Kollege": "Acquaintance / neighbour / colleague",
    "Sonstiges / keine Beziehung": "Other / no relationship",
    "Tatmittel": "Weapon/method",
    "Stich-/Schnittwaffe": "Stabbing/cutting weapon",
    "Würgen / Ersticken": "Strangling / suffocation",
    "Schläge / stumpfe Gewalt": "Beating / blunt force",
    "Brand / Explosion": "Fire / explosion",
    "Fahrzeug / Zug": "Vehicle / train",
    "Gift / Substanzen": "Poison / substances",
    "Sonstiges / unbekannt": "Other / unknown",
    "Täter-Ausgang": "Perpetrator outcome",
    "Suizid nach der Tat": "Suicide after the crime",
    "Urteil / Verfahren abgeschlossen": "Verdict / proceedings concluded",
    "Laufend / ungeklärt": "Ongoing / unresolved",
    "Motiv-Kategorie": "Motive category",
    "Religion (Täter)": "Religion (perpetrator)",
    "Statistische Annahme: mutmaßlich muslimisch": "Statistical assumption: presumed Muslim",
    "Statistische Annahme: mutmaßlich christlich": "Statistical assumption: presumed Christian",
    "Keine Angabe / keine Annahme": "Not stated / no assumption",
    "Filter zurücksetzen": "Reset filters",
    "Fallliste": "Case list",
    "Keine Fälle entsprechen den gewählten Filtern.": "No cases match the selected filters."
  });

  /* ---------- Fallarchiv: Fallkarten ---------- */
  add({
    // Monatsband links
    "JÄN": "JAN", "MÄR": "MAR", "MAI": "MAY", "OKT": "OCT", "DEZ": "DEC",
    "laufendes Verfahren": "ongoing proceedings",
    "Ort nicht berichtet": "Location not reported",
    "nicht öffentlich berichtet": "not publicly reported",
    // Beziehungskategorien (Kurzform)
    "Ex-Partner / Trennung": "Ex-partner / separation",
    "Familie": "Family",
    "Bekannter/Nachbar": "Acquaintance/neighbour",
    "Sonstiges/keine Beziehung": "Other/no relationship",
    // Tatmittel (Kurzform)
    "Würgen/Ersticken": "Strangling/suffocation",
    "Schläge/stumpfe Gewalt": "Beating/blunt force",
    "Brand/Explosion": "Fire/explosion",
    "Fahrzeug/Zug": "Vehicle/train",
    "Gift/Substanzen": "Poison/substances",
    "Sonstiges/unbekannt": "Other/unknown",
    // Ausgang
    "Urteil/Verfahren": "Verdict/proceedings",
    "Laufend/ungeklärt": "Ongoing/unresolved",
    // Detailblöcke
    "Opfer": "Victim",
    "Mutmaßlicher Täter": "Alleged perpetrator",
    "Mutmaßliche Täter": "Alleged perpetrators",
    "Tat": "Crime",
    "Verfahren": "Proceedings",
    "Analyse & Kontext": "Analysis & context",
    "Anmerkungen": "Notes",
    "Quellen": "Sources",
    "Alter": "Age",
    "Wohnort": "Place of residence",
    "Geburtsort": "Place of birth",
    "Staatsbürgerschaft": "Citizenship",
    "Herkunft": "Origin",
    "Beziehung": "Relationship",
    "Ausgang": "Outcome",
    "Datum": "Date",
    "Ort": "Place",
    "Tatmittel/-art": "Weapon/method",
    "Motiv": "Motive",
    "Betroffene Kinder": "Children affected",
    "Gericht": "Court",
    "Verfahrensdatum": "Date of proceedings",
    "Entscheid": "Decision",
    "Aufenthaltsstatus Täter": "Perpetrator’s residence status",
    "Religion Täter": "Perpetrator’s religion",
    "(aus Herkunftsland abgeleitet, keine Individualaussage)":
      "(derived from the country of origin; not a statement about the individual)",
    "⚠ Ungeprüfte Angaben (aus alternativen Medien / sozialen Netzwerken)":
      "⚠ Unverified claims (from alternative media / social networks)",
    "Die folgenden Angaben stammen aus Quellen ohne redaktionelle Prüfung (alternative Medien, soziale Netzwerke). Sie sind nicht verifiziert und werden hier nur der Transparenz halber dokumentiert.":
      "The following claims come from sources without editorial checks (alternative media, social networks). They are not verified and are documented here for the sake of transparency only.",
    "Quelle:": "Source:",
    "Fotos aus der Berichterstattung": "Photos from press coverage",
    "Pressematerial aus den verlinkten Artikeln, lokal zur Dokumentation vorgehalten; Urheber- und Persönlichkeitsrechte verbleiben bei den Medien bzw. abgebildeten Personen. Klick auf ein Bild öffnet die Originaldatei in einem neuen Tab.":
      "Press material from the linked articles, kept locally for documentation; copyright and personality rights remain with the media outlets and the persons depicted. Clicking an image opens the original file in a new tab.",
    "verpixelt (Pressebild)": "pixelated (press image)",
    "Bild in Originalgröße öffnen (neuer Tab)": "Open image at full size (new tab)",
    "Mehrfachtat": "Multiple killing"
  });

  /* ---------- Statistik der angezeigten Fälle, Fußzeile ---------- */
  add({
    "Statistik der angezeigten Fälle": "Statistics for the cases shown",
    "Aus den angezeigten (gefilterten) Fällen berechnet. Kategorisierung von Beziehung, Tatmittel und Ausgang erfolgt heuristisch anhand der dokumentierten Freitext-Angaben.":
      "Calculated from the cases shown (filtered). Relationship, weapon/method and outcome are categorised heuristically from the documented free-text entries.",
    "Fälle pro Bundesland": "Cases per federal state",
    "Altersverteilung der Opfer": "Age distribution of victims",
    "unbekannt Jahre": "unknown",
    "keine Daten": "no data",
    "Wenn Sie oder jemand in Ihrem Umfeld von Gewalt betroffen ist: Frauenhelpline 0800 222 555 (kostenlos, rund um die Uhr) · Notruf 112.":
      "If you or someone close to you is affected by violence: Frauenhelpline (women’s helpline) 0800 222 555 (free of charge, 24/7) · emergency number 112."
  });

  /* ---------- bewusst unverändert ---------- */
  I.keep.push(
    "BIEST.COM", "Dossier", "RI", "Name", "Religion", "Detail", "Afghanistan", "Salzburg", "Vorarlberg",
    "Burgenland", "FEB", "APR", "JUN", "JUL", "AUG", "SEP", "NOV", "¼", "⅔ vs. ⅓", "2016–2020", "–", "?"
  );

  /* ---------- Regeln für zusammengesetzte Texte ---------- */
  var NUM = "\\d+(?: \\d{3})*(?:,\\d+)?"; // de-AT-Zahl; Tausender-Leerzeichen ist bereits normalisiert
  function caseWord(n) { return Number(n) === 1 ? "case" : "cases"; }
  // "Fall 2019-18 (12.03.2019, Wien), Fall 2019-19 (…) und Fall …" → englische Aufzählung
  function caseList(s, h) {
    var items = [], re = /Fall (\S+) \((\d{2}\.\d{2}\.\d{4}|nicht öffentlich berichtet), (.+?)\)(?=$|, Fall | und Fall )/g, m;
    while ((m = re.exec(s))) items.push("case " + m[1] + " (" + (m[2].charAt(0) === "n" ? h.t(m[2]) : h.d(m[2])) + ", " + h.t(m[3]) + ")");
    if (!items.length) return null;
    return items.length > 1 ? items.slice(0, -1).join(", ") + " and " + items[items.length - 1] : items[0];
  }

  I.patterns.push(
    // Datum und Zahlen
    [/^(\d{2})\.(\d{2})\.(\d{4})$/, "$1/$2/$3"],
    [new RegExp("^(" + NUM + ")$"), function (m, h) { return h.n(m[1]); }],
    [new RegExp("^(" + NUM + ") : (" + NUM + ")$"), function (m, h) { return h.n(m[1]) + " : " + h.n(m[2]); }],
    [/^(\d+(?:,\d+)?) %$/, function (m, h) { return h.n(m[1]) + "%"; }],
    [/^(\d+(?:,\d+)?)×$/, function (m, h) { return h.n(m[1]) + "×"; }],
    [/^(\d+(?:–\d+|\+)?) Jahre$/, "$1 years"],

    // Kennzahlen
    [/^(\d{4}): (\d+) Fälle$/, function (m) { return m[1] + ": " + m[2] + " " + caseWord(m[2]); }],
    [/^Dokumentierte Fälle (\d{4})–(\d{4})$/, "Documented cases $1–$2"],
    [/^Täter-Suizid nach der Tat \((\d+) Fälle?\)$/, function (m) { return "Perpetrator suicide after the crime (" + m[1] + " " + caseWord(m[1]) + ")"; }],
    [/^Partner oder Ex-Partner \((\d+) Fälle?\)$/, function (m) { return "Partner or ex-partner (" + m[1] + " " + caseWord(m[1]) + ")"; }],

    [/^Beschuldigt (\d+|\?)$/, "Accused $1"],
    [/^Fall (.+)$/, function (m,h) { return caseList(m[0],h); }],
    // Fallkarten
    [/^Opfer (\d+|\?)$/, "Victim $1"],
    [/^Täter (\d+|\?)$/, "Perpetrator $1"],
    [/^(\d+) Fotos? aus der Berichterstattung vorhanden$/, function (m, h) { return m[1] + " " + h.pl(m[1], "photo", "photos") + " from press coverage available"; }],
    [/^(\d+) weibliche Opfer desselben Tathergangs in dieser Datenbank dokumentiert$/, "$1 female victims of the same attack documented in this database"],
    [/^Mehrfachtat \((\d+) Opfer\)$/, "Multiple killing ($1 victims)"],
    [/^Beleglage: (.+)$/, function (m, h) { return "Evidence base: " + h.t(m[1]); }],
    [/^In Berichten erwähnt — ([\s\S]+)$/, function (m, h) { return "Mentioned in reports — " + h.t(m[1]); }],
    [/^Quelle: (.+) ·$/, "Source: $1 ·"],
    [/^Gehört zum selben Tathergang wie (.+)\.$/, function (m, h) { var l = caseList(m[1], h); return l && "Part of the same attack as " + l + "."; }],
    [/^(.+) ·$/, function (m, h) { var r = h.r(m[1]); return r == null ? null : r + " ·"; }],

    // Ergebniszähler
    [/^(\d+) von (\d+) Fällen angezeigt$/, "Showing $1 of $2 cases"],
    [/^(\d+) (?:Fall|Fälle) gefunden$/, function (m) { return m[1] + " " + caseWord(m[1]) + " found"; }],

    // Bevölkerungsbezug
    [/^Gesamtzeitraum (\S+) \(Personenjahre\)$/, "Total $1 (person-years)"],
    [/^(\d+) (?:Fall|Fälle) (\d{4})–(\d{4}); Bevölkerung als Personenjahre \(Summe der Jahresanfangswerte\)\.$/,
      function (m) { return m[1] + " " + caseWord(m[1]) + " " + m[2] + "–" + m[3] + "; population as person-years (sum of the figures at the start of each year)."; }],
    [/^(\d+) (?:Fall|Fälle) (\d{4}); Bevölkerung Stichtag 1\.1\.(\d{4})(?: \(vorläufig; Staatengruppen = Proxy 1\.1\.(\d{4})\))?\.$/,
      function (m) { return m[1] + " " + caseWord(m[1]) + " in " + m[2] + "; population as of 1 January " + m[3] + (m[4] ? " (provisional; country groups = proxy 1 January " + m[4] + ")" : "") + "."; }],
    [/^Bevölkerungsanteil (.+)$/, function (m, h) { return "Population share " + h.p(m[1]); }],
    [/^Täteranteil (.+)$/, function (m, h) { return "Perpetrator share " + h.p(m[1]); }],

    // Tätersuizid
    [/^Gesamt (\d{4})–(\d{4})$/, "Total $1–$2"],
    [/^(\d+) von (\d+) Fällen \((\d+) %\) endeten mit Suizid des Täters\.$/, "$1 of $2 cases ($3%) ended with the perpetrator’s suicide."],

    // Ursachen & Kontext
    [/^davon mutmaßlich muslimisch: (\d+) · mutmaßlich christlich: (\d+)$/, "of which presumed Muslim: $1 · presumed Christian: $2"],
    [/^Die Gruppen können sich überschneiden: Bei (\d+) Fällen wurde Religion berichtet; für (\d+) Fälle liegt zusätzlich bzw\. ausschließlich eine statistische Annahme aus dem Herkunftsland vor \(Mehrheitsverhältnisse, keine Individualaussage\)\.$/,
      "The groups can overlap: religion was reported in $1 cases; for $2 cases there is, additionally or exclusively, a statistical assumption derived from the country of origin (majority composition, not a statement about the individual)."],

    // Historischer Rückblick (SVG-Tooltips und Beschriftung)
    [/^(\d{4}): ([\d,]+)( pro 100\.000 Einwohner)? weibliche Opfer \(Eurostat\/PKS\)$/,
      function (m, h) { return m[1] + ": " + h.n(m[2]) + " female victims" + (m[3] ? " per 100,000 inhabitants" : "") + " (Eurostat/PKS)"; }],
    [/^(\d{4}): ([\d,]+)( pro 100\.000 Einwohner)? weibliche Opfer, ([\d,]+)(?: pro 100\.000 Einwohner)? Tötungsdelikte gesamt \(Todesursachenstatistik\)$/,
      function (m, h) { var u = m[3] ? " per 100,000 inhabitants" : ""; return m[1] + ": " + h.n(m[2]) + " female victims" + u + ", " + h.n(m[4]) + " homicides in total" + u + " (cause-of-death statistics)"; }],
    [/^Liniendiagramm: ermordete Frauen pro Jahr (\d{4}) bis (\d{4})(, pro 100\.000 Einwohner)?$/,
      function (m) { return "Line chart: women murdered per year, " + m[1] + " to " + m[2] + (m[3] ? ", per 100,000 inhabitants" : ""); }],

    // Vergleich Männer/Frauen
    [/^(\d{4}): ([\d,]+)( pro 100\.000)? weibliche Opfer, ([\d,]+)(?: pro 100\.000)? männliche Opfer \(Frauenanteil ([\d,]+) %\)$/,
      function (m, h) { var u = m[3] ? " per 100,000" : ""; return m[1] + ": " + h.n(m[2]) + " female victims" + u + ", " + h.n(m[4]) + " male victims" + u + " (share of women " + h.n(m[5]) + "%)"; }],
    [/^(\d{4}): ([\d,]+)( pro 100\.000)? männliche Opfer, ([\d,]+)(?: pro 100\.000)? weibliche Opfer$/,
      function (m, h) { var u = m[3] ? " per 100,000" : ""; return m[1] + ": " + h.n(m[2]) + " male victims" + u + ", " + h.n(m[4]) + " female victims" + u; }],
    [/^Liniendiagramm: männliche und weibliche Tötungsopfer pro Jahr (\d{4}) bis (\d{4})(, pro 100\.000 der jeweiligen Geschlechterbevölkerung)?$/,
      function (m) { return "Line chart: male and female homicide victims per year, " + m[1] + " to " + m[2] + (m[3] ? ", per 100,000 of the respective sex-specific population" : ""); }],
    [/^([\d,]+) % Frauenanteil im aktuellen Jahrzehnt — die männlichen Zahlen sind deutlich stärker gesunken\.$/,
      function (m, h) { return h.n(m[1]) + "% share of women in the current decade — the numbers for men have fallen much more sharply."; }],

    // Karte
    [/^Alle Jahre \((\d{4})–(\d{4})\)$/, "All years ($1–$2)"],
    [/^Choropleth-Karte Österreich: dokumentierte Fälle nach Bundesland(?:, Jahr (\d{4}))?$/,
      function (m) { return "Choropleth map of Austria: documented cases by federal state" + (m[1] ? ", year " + m[1] : ""); }],
    [/^(.+): (\d+) (?:Fall|Fälle) \(([\d,]+) Prozent\), aktivieren zum Filtern$/,
      function (m, h) { return h.t(m[1]) + ": " + m[2] + " " + caseWord(m[2]) + " (" + h.n(m[3]) + " per cent), activate to filter"; }],
    [/^(.+): (\d+) (?:Fall|Fälle) \(([\d,]+) %(?:, Jahr (\d{4}))?\) — Klick filtert die Fallliste$/,
      function (m, h) { return h.t(m[1]) + ": " + m[2] + " " + caseWord(m[2]) + " (" + h.n(m[3]) + "%" + (m[4] ? ", year " + m[4] : "") + ") — click to filter the case list"; }],
    [/^(.+): (\d+) (?:Fall|Fälle) \(([\d,]+) %\)$/,
      function (m, h) { return h.t(m[1]) + ": " + m[2] + " " + caseWord(m[2]) + " (" + h.n(m[3]) + "%)"; }],
    [/^(\d+(?:–\d+| \+)?) Fälle$/, "$1 cases"],
    [/^ohne Bundesland-Angabe: (\d+)$/, "no federal state given: $1"],

    // Allgemein: "Bezeichnung (12)", "Bezeichnung: 5 (19 %)", "Bezeichnung: 5"
    [/^(.+) \((\d+)\)$/, function (m, h) { var r = h.r(m[1]); return r == null ? null : r + " (" + m[2] + ")"; }],
    [/^(.+): (\d+) \((\d+) %\)$/, function (m, h) { var r = h.r(m[1]); return r == null ? null : r + ": " + m[2] + " (" + m[3] + "%)"; }],
    [/^(.+): (\d+)$/, function (m, h) { var r = h.r(m[1]); return r == null ? null : r + ": " + m[2]; }]
  );

  /* ---------- Absätze mit eingebettetem Markup (Schlüssel = textContent, Wert = HTML) ---------- */
  var B = I.blocks;
  B["Hinweis: Alle Angaben zur Fallliste stammen aus öffentlich zugänglichen Medienberichten und der AÖF-Medienzählung. Namen werden nur genannt, wenn sie öffentlich berichtet wurden. Es gilt die Unschuldsvermutung; laufende Verfahren sind als solche gekennzeichnet. Daten ohne Gewähr auf Vollständigkeit. Die Kategorie „statistische Annahme\" zur Religion basiert ausschließlich auf Mehrheitsverhältnissen des Herkunftslandes und ist keine Aussage über die tatsächliche Religionszugehörigkeit einer Person. Ungeprüfte Angaben sind gesondert gekennzeichnet. Der historische Rückblick 1970–2025 beruht auf einer anderen Datenbasis (Todesursachenstatistik) und ist mit der Fallliste nicht gleichzusetzen."] =
    "<strong>Note:</strong> All information in the case list comes from publicly available media reports and the AÖF media count " +
    "(AÖF: Autonome Österreichische Frauenhäuser – Association of Autonomous Austrian Women’s Shelters). Names are given only " +
    "where they have been publicly reported. The presumption of innocence applies; ongoing proceedings are marked as such. " +
    "No guarantee of completeness. The ‘statistical assumption’ category for religion is based solely on the majority " +
    "composition of the country of origin and is not a statement about any individual’s actual religious affiliation. " +
    "Unverified claims are marked separately. The historical review 1970–2025 is based on a different data source " +
    "(cause-of-death statistics) and is not equivalent to the case list.";

  B["RI = Repräsentationsindex (Täteranteil ÷ Bevölkerungsanteil): 1,0 = proportional · > 1 überrepräsentiert < 1 unterrepräsentiert. „Unbekannt\" hat keine Bevölkerungsbasis und daher keinen RI."] =
    "<strong>RI</strong> = representation index (perpetrator share ÷ population share): 1.0 = proportional · " +
    "<span class=\"ri-badge ri-over\">&gt; 1 over-represented</span>\n        " +
    "<span class=\"ri-badge ri-under\">&lt; 1 under-represented</span>. ‘Unknown’ has no population base and therefore no RI.";

  B["Methodik & Vorsicht bei der Interpretation: Kleine Fallzahlen — bei Gruppen mit einstelligen Fallzahlen über 8 Jahre verändert ein einziger Fall den RI massiv; die Werte schwanken stark und sind keine stabilen Risikomaße. Staatsangehörigkeit ist nicht gleich Migrationshintergrund — Eingebürgerte zählen als „Österreich\", in den Ausländergruppen sind auch in Österreich Geborene enthalten. 67 von 206 Fällen (32,5 %) ohne bekannte Täterherkunft verzerren alle Anteile, falls sie nicht zufällig verteilt sind. Femizide sind Extremereignisse (~25/Jahr bei ~9 Mio. Einwohnern); Raten pro 100.000 beruhen auf einstelligen Jahresfallzahlen. Herkunftsangaben stammen aus Medienberichten/AÖF-Listen, nicht aus amtlichen Registern; es gilt die Unschuldsvermutung — die Tabelle beschreibt mutmaßliche bzw. verurteilte Täter laut Quellenlage. Quellen: Eurostat, Tabelle migr_pop1ctz (Bevölkerung am 1. Jänner nach Staatsangehörigkeit, 2019–2025; Werte von Statistik Austria geliefert) · Statistik Austria, Bevölkerungsstand 1.1.2026 (vorläufig). Details: data/population_methodik.md."] =
    "<strong>Methodology &amp; caution in interpretation:</strong> Small numbers — for groups with single-digit case numbers over " +
    "8 years, a single case changes the RI massively; the values fluctuate strongly and are not stable " +
    "measures of risk. <strong>Citizenship is not the same as migration background</strong> — naturalised citizens count as " +
    "‘Austria’, and the foreign groups also include people born in Austria. <strong>67 of 206 cases (32.5%) without a known " +
    "perpetrator origin</strong> distort all shares if they are not randomly distributed. Femicides are extreme events " +
    "(~25 a year in a population of ~9 million); rates per 100,000 rest on single-digit annual case numbers. Information on " +
    "origin comes from media reports/AÖF lists, not from official registers; <strong>the presumption of innocence " +
    "applies</strong> — the table describes alleged or convicted perpetrators as reported in the sources. " +
    "<span class=\"pop-src\">Sources: Eurostat, table <code>migr_pop1ctz</code> (population on 1 January by citizenship, " +
    "2019–2025; figures supplied by Statistik Austria) · Statistik Austria, population on 1 January 2026 (provisional). " +
    "Details: <code>data/population_methodik.md</code>.</span>";

  B["Methodik: Die Religionsangabe folgt der Annahme-Ebene dieser Datenbank — „statistische Annahme\" beruht ausschließlich auf den Mehrheitsverhältnissen des Herkunftslandes und ist keine Aussage über die tatsächliche Religionszugehörigkeit einer Person. Täter, die nach der Tat Suizid begehen, durchlaufen kein Strafverfahren; die Angaben beruhen daher auf Ermittlungs- und Medienberichten und nicht auf gerichtlichen Feststellungen."] =
    "<strong>Methodology:</strong> Religion follows this database’s assumption layer — ‘statistical assumption’ is based " +
    "solely on the majority composition of the country of origin and is not a statement about any individual’s actual " +
    "religious affiliation. Perpetrators who take their own lives after the crime do not go through criminal proceedings; " +
    "the information is therefore based on investigation and media reports, not on findings of a court.";

  B["Andere Datenbasis — nicht gleichzusetzen: Diese Zeitreihe stammt aus der Todesursachenstatistik (WHO Mortality Database 1970–2001 auf Basis amtlicher Meldungen der Statistik Austria; ab 2002 Statistik Austria nach ICD-10, aufbereitet in der FH-Joanneum-Studie „Morde in Österreich 1970–2024\", Loidl 2025). Sie zählt Gestorbene mit der Todesursache „Mord, tätlicher Angriff\" — sterbefallbasiert, ohne Täter-Opfer-Beziehung und ohne strafrechtliche Wertung, also keine Femizid-Statistik. Sie ist mit der Fallliste 2019–2026 (medienbasierte AÖF-Zählung) nicht gleichzusetzen. Die zusätzlich eingeblendete Eurostat-Reihe (polizeiliche Registerdaten, ICCS0101) liegt regelmäßig über der Todesursachenstatistik (z. B. 2010: 33 vs. 28 weibliche Opfer) — Grund sind unterschiedliche Deliktsbegriffe und Meldewege (Anzeigestand statt Sterbefall). Das Berichtsjahr 2025 ist ergänzt (23 weibliche von 38 Gestorbenen laut aktualisierter FH-Joanneum-Analyse, präsentiert am 25.8.2026; Detailmatrizen für 2025 noch nicht veröffentlicht). 2026 ist in der Todesursachenstatistik noch nicht verfügbar und wird nachgetragen, sobald Statistik Austria die Daten veröffentlicht."] =
    "<strong>Different data source — not equivalent:</strong> This time series comes from the <em>cause-of-death statistics</em> " +
    "(WHO Mortality Database 1970–2001, based on official reports by Statistik Austria; from 2002 Statistik Austria according " +
    "to ICD-10, compiled in the FH Joanneum study ‘Morde in Österreich 1970–2024’, Loidl 2025). It counts <em>deaths</em> with " +
    "the cause of death ‘murder, assault’ — based on deaths, without the perpetrator–victim relationship and without any " +
    "assessment under criminal law, and is therefore <strong>not</strong> a femicide statistic. It is <strong>not " +
    "equivalent</strong> to the 2019–2026 case list (media-based AÖF count). The additionally shown Eurostat series (police " +
    "records, ICCS0101) is regularly higher than the cause-of-death statistics (e.g. 2010: 33 vs. 28 female victims) — " +
    "because of differing offence definitions and reporting channels (offences recorded rather than deaths). " +
    "<strong>Reporting year 2025 has been added</strong> (23 female out of 38 deaths according to the updated FH Joanneum " +
    "analysis presented on 25 August 2026; detailed matrices for 2025 not yet published). <strong>2026 is not yet available " +
    "in the cause-of-death statistics</strong> and will be added as soon as Statistik Austria publishes the data.";

  B["Die Ansicht „pro 100.000 Einwohner\" bereinigt die Zeitreihe um das Bevölkerungswachstum (7,5 Mio. 1970 → 9,2 Mio. 2025; Bevölkerungsstand jeweils am 1. Jänner, Eurostat demo_pjan / Statistik Austria). Die Rate bezieht sich auf die Gesamtbevölkerung; Raten pro 100.000 weiblicher Bevölkerung liegen in data/history_aggregates.json vor."] =
    "The ‘per 100,000 inhabitants’ view adjusts the time series for population growth (7.5 million in 1970 → 9.2 million in " +
    "2025; population on 1 January of each year, Eurostat <code>demo_pjan</code> / Statistik Austria). The rate refers to the " +
    "total population; rates per 100,000 <em>female</em> population are available in <code>data/history_aggregates.json</code>.";

  B["Keine Falldokumentation für männliche Opfer: Für männliche Tötungsopfer existiert — anders als für Femizide — keine fallweise öffentliche Dokumentation. Der Vergleich ist daher nur aggregiert möglich: aus der Todesursachenstatistik (Gestorbene mit der Todesursache „Mord, tätlicher Angriff\"; WHO Mortality Database 1970–2001, Statistik Austria/FH-Joanneum-Studie Loidl 2025 ab 2002), aus der PKS (Eurostat ICCS0101) und aus der IKF-Studie (Haller 2023). Die männliche Jahresreihe wurde aus der Sterbetafel-Matrix Abb. 24 der FH-Joanneum-Studie extrahiert (Spaltensumme 2002–2024: exakt 504, wie in der Studie genannt) und für 1970–2001 aus derselben WHO-Quelle wie die weibliche Reihe übernommen. Wie die Historie-Reihe handelt es sich nicht um eine Femizid-Statistik."] =
    "<strong>No case documentation for male victims:</strong> Unlike femicides, male homicide victims have " +
    "<strong>no case-by-case public documentation</strong>. The comparison is therefore only possible <em>in aggregate</em>: " +
    "from the cause-of-death statistics (deaths with the cause of death ‘murder, assault’; WHO Mortality Database 1970–2001, " +
    "Statistik Austria/FH Joanneum study, Loidl 2025, from 2002), from the PKS (Austrian police crime statistics; Eurostat " +
    "ICCS0101) and from the IKF study (Haller 2023). The annual series for men was extracted from the mortality-table matrix in " +
    "fig. 24 of the FH Joanneum study (column total 2002–2024: exactly 504, as stated in the study) and, for 1970–2001, taken " +
    "from the same WHO source as the series for women. As with the historical series, this is <strong>not</strong> a femicide " +
    "statistic.";

  B["Die Ansicht „pro 100.000\" bezieht jede Reihe auf die jeweilige Geschlechterbevölkerung (männliche Opfer pro 100.000 Männer, weibliche Opfer pro 100.000 Frauen; Bevölkerungsstand jeweils am 1. Jänner, Eurostat demo_pjan). Die Trendumkehr ist sichtbar: Bis Mitte der 1990er-Jahre wurden meist mehr Männer getötet, seit Ende der 1990er-Jahre überwiegend mehr Frauen — weil die männlichen Zahlen stärker gesunken sind (FH-Joanneum-Studie, S. 77–78)."] =
    "The ‘per 100,000’ view relates each series to the respective sex-specific population (male victims per 100,000 men, " +
    "female victims per 100,000 women; population on 1 January of each year, Eurostat <code>demo_pjan</code>). The reversal of " +
    "the trend is visible: until the mid-1990s mostly more men were killed, since the late 1990s predominantly more women — " +
    "because the numbers for men have fallen more sharply (FH Joanneum study, pp. 77–78).";

  B["Datenbasis Fallliste 2019–2026: öffentlich zugängliche Medienberichte und Jahreslisten der AÖF (Autonome Österreichische Frauenhäuser). Die maschinenlesbare Gesamtdatei liegt unter data/cases.json. Historischer Rückblick 1970–2025: Todesursachenstatistik (WHO Mortality Database / Statistik Austria, aufbereitet in FH-Joanneum/Loidl 2025; Berichtsjahr 2025 laut aktualisierter Analyse, APA 25.8.2026) sowie Eurostat (ICCS0101) und IKF-Studie Haller 2023 — abweichende Zählweisen, nicht mit der Fallliste gleichzusetzen. Vergleich männliche/weibliche Opfer: data/male_comparison.json (männliche Reihe aus FH-Joanneum-Matrix Abb. 24 extrahiert, Summe 2002–2024 = 504 verifiziert; 1970–2001 WHO Mortality Database) — keine fallweise Dokumentation männlicher Opfer vorhanden."] =
    "Data source for the 2019–2026 case list: publicly available media reports and the annual lists of the AÖF (Autonome " +
    "Österreichische Frauenhäuser – Association of Autonomous Austrian Women’s Shelters). The complete machine-readable file is " +
    "at <code>data/cases.json</code>.\n      Historical review 1970–2025: cause-of-death statistics (WHO Mortality Database / " +
    "Statistik Austria, compiled in FH Joanneum/Loidl 2025; reporting year 2025 according to the updated analysis, APA " +
    "25 August 2026) as well as Eurostat (ICCS0101) and the IKF study, Haller 2023 — different counting methods, not " +
    "equivalent to the case list.\n      Comparison of male/female victims: <code>data/male_comparison.json</code> (male series " +
    "extracted from the FH Joanneum matrix, fig. 24, total 2002–2024 = 504 verified; 1970–2001 WHO Mortality Database) — no " +
    "case-by-case documentation of male victims exists.";
  add({
  "Gehört zum selben Tathergang wie": "Part of the same incident as",
  "Recherche bis 30. Dezember 2026": "Research through 30 December 2026",
  "AÖF-Liste vom 1. Dezember": "AÖF list of 1 December",
  "21 mutmaßliche Femizide 2026": "21 suspected femicides in 2026",
  "Änderungen im Archiv": "Archive changes",
  "3 neue Fälle": "3 new cases",
  "28 aktualisierte Einträge": "28 updated entries",
  "Gerichtstermine": "Court dates",
  "Die Falldaten konnten nicht geladen werden. Bitte laden Sie die Seite erneut.": "Case data could not be loaded. Please reload the page.",
  "Die Auswertungen zählen pro Opfer einen Archiveintrag. Sie enthalten auch frühere Verdachtsfälle und Fälle, die die AÖF gesondert führt.": "Statistics count one archive entry per victim. They include earlier suspected cases and cases AÖF lists separately.",
  "Abweichungen und Freisprüche ansehen": "View exceptions and acquittals",
  "Urteil dokumentiert": "Verdict reported",
  "Sonstiger Ausgang": "Other outcome",
  "Archivstand": "Archive updates",
  "Alle Einträge": "All entries",
  "Neu aufgenommen": "Newly added",
  "Aktualisiert": "Updated",
  "Abweichungen und Freisprüche": "Exceptions and acquittals",
  "Neu": "New",
  "Vermisst seit": "Missing since",
  "Funddatum": "Date found",
  "AÖF-Datum": "AÖF date",
  "Mordverdacht revidiert oder Freispruch": "Murder suspicion revised or acquittal",
  "Von AÖF separat geführt": "Listed separately by AÖF",
  "Direktlink": "Permalink",
  "Aktualisiert am": "Updated on",
  "Geplante Verhandlung": "Scheduled hearing",
  "Betrifft": "Concerning",
  "Aktueller Beleg": "Update source",
  "Beschuldigte Person": "Accused person",
  "Daten herunterladen": "Download data",
  "Fallarchiv (JSON)": "Case archive (JSON)",
  "Historische Zeitreihe (JSON)": "Historical series (JSON)",
  "Geschlechtervergleich (JSON)": "Comparison by sex (JSON)",
  "Methodik": "Methodology"
});
  // Source review, 31 December 2026
  add({
  "Das Gericht ordnete wegen Zurechnungsunfähigkeit die Unterbringung an. Die Entscheidung war laut Prozessbericht noch nicht rechtskräftig.": "The court ordered psychiatric placement on grounds of lack of criminal responsibility. The decision was not yet final at the time of reporting.",
  "Die vier Kinder erlebten laut ORF den Angriff auf ihre Mutter mit. Der Standard berichtete über frühere Ermittlungen zum Ehemann.": "According to ORF, the four children witnessed the attack on their mother. Der Standard reported earlier inquiries into the husband.",
  "Laut Gutachten litt der Mann zur Tatzeit an Wahnvorstellungen.": "The expert report described delusions at the time of the attack.",
  "Lebenslange Haft und Unterbringung. Das Urteil war laut Prozessbericht noch nicht rechtskräftig.": "Life imprisonment and psychiatric placement. The decision was not yet final at the time of reporting.",
  "Die Frau hatte aus Angst vor ihrem Ex-Partner eine Kamera installiert, die den Angriff aufzeichnete. Die AÖF nennt für den Mann 42 Jahre, der ORF beim Prozess 43.": "The woman had installed a camera out of fear of her former partner. It recorded the attack. AÖF lists his age as 42, ORF reported 43 at trial.",
  "Das Gericht ordnete die Unterbringung an. Die Entscheidung ist rechtskräftig.": "The court ordered psychiatric placement. The decision is final.",
  "Die Berichte widersprechen einander. Ein Verfahrensausgang ließ sich nicht belegen.": "Reports conflict. No court outcome could be substantiated.",
  "Einstimmiger Schuldspruch wegen Mordes und lebenslange Haft. Das Urteil war bei der Berichterstattung noch nicht rechtskräftig.": "Unanimous murder conviction and life imprisonment. The judgment was not yet final when reported.",
  "Lebenslange Haft wegen Mordes und Raubes. Das Urteil war laut Prozessbericht noch nicht rechtskräftig.": "Life imprisonment for murder and robbery. The judgment was not yet final when reported.",
  "Der Gerichtsbericht nennt den 22. Jänner als Tattag. Die AÖF führt den 25. Jänner. Erst bei den Ermittlungen geriet eine Bekannte der Frau unter Verdacht.": "The court report dates the killing to 22 January. AÖF lists 25 January. An acquaintance of the woman became a suspect during the investigation.",
  "Im zweiten Verfahren 19 Jahre Zusatzstrafe und Unterbringung. Mit der früheren Strafe insgesamt 19 Jahre und vier Monate. Die Entscheidung war zum Berichtszeitpunkt noch nicht rechtskräftig.": "The second hearing resulted in an additional 19 years and psychiatric placement. Including the prior sentence, the total was 19 years and four months. The decision was not yet final when reported.",
  "Das Gericht setzte die Zusatzstrafe im zweiten Verfahren von 20 auf 19 Jahre herab.": "The court reduced the additional sentence from 20 to 19 years at the second hearing.",
  "Der Oberste Gerichtshof hob den Strafausspruch und die Unterbringung von 2019 auf. Der Schuldspruch blieb bestehen.": "The Supreme Court set aside the 2019 sentence and placement order. The conviction stood.",
  "Das Motiv für die Tötung der Großmutter blieb unklar.": "The motive for killing his grandmother remained unclear.",
  "Dreieinhalb Jahre Haft wegen Mordes. Das Urteil war zum Berichtszeitpunkt noch nicht rechtskräftig.": "Three and a half years in prison for murder. The judgment was not yet final when reported.",
  "Verurteilung nach Jugendstrafrecht": "Convicted under juvenile criminal law",
  "Der Sohn war zur Tatzeit 14 Jahre alt. Der ORF berichtete über sein Geständnis und das Urteil.": "The son was 14 at the time. ORF reported his confession and the judgment.",
  "Erstinstanzlich lebenslange Haft. Der Oberste Gerichtshof bestätigte den Schuldspruch. Über das Strafmaß hatte laut damaligem Bericht noch das Oberlandesgericht Graz zu entscheiden.": "Life imprisonment in the first instance. The Supreme Court upheld the conviction. At the time of reporting, the Graz Court of Appeal had yet to decide on the sentence.",
  "Lebenslange Haft wegen fünffachen Mordes. Das Urteil wurde im August 2020 rechtskräftig.": "Life imprisonment for five murders. The judgment became final in August 2020.",
  "Lebenslange Haft wegen dreifachen Mordes und Unterbringung. Die Strafberufung blieb erfolglos.": "Life imprisonment for three murders and psychiatric placement. The appeal against the sentence was unsuccessful.",
  "16 Jahre Haft wegen Mordes. Das Urteil war laut Prozessbericht noch nicht rechtskräftig.": "16 years in prison for murder. The judgment was not yet final when reported.",
  "Die 33-Jährige kannte den Angreifer nicht. Sie starb am 5. Februar 2020 im Krankenhaus.": "The 33-year-old did not know the attacker. She died in hospital on 5 February 2020.",
  "Das Gericht ordnete die Unterbringung an.": "The court ordered psychiatric placement.",
  "Erstinstanzlich 20 Jahre Haft. Der Schuldspruch ist rechtskräftig. Im März 2023 stand die Entscheidung des Oberlandesgerichts Linz über die Strafhöhe noch aus.": "20 years at first instance. The conviction is final. In March 2023, the Linz Court of Appeal had yet to decide on the sentence.",
  "Das Landesgericht verhängte zunächst 20 Jahre Haft. Das Oberlandesgericht Innsbruck erhöhte die Strafe auf lebenslang.": "The trial court imposed 20 years. The Innsbruck Court of Appeal increased the sentence to life.",
  "Lebenslange Haft nach Berufung der Staatsanwaltschaft": "Life imprisonment following an appeal by the prosecution",
  "Das Oberlandesgericht Linz bestätigte im Jänner 2022 die lebenslange Haft wegen Mordes. Das Urteil ist rechtskräftig.": "In January 2022, the Linz Court of Appeal upheld the life sentence for murder. The judgment is final.",
  "Erstinstanzlich lebenslange Haft und Unterbringung. Der Oberste Gerichtshof bestätigte den Schuldspruch wegen Doppelmordes. Im März 2023 war die Entscheidung über die Strafhöhe noch offen.": "Life imprisonment and psychiatric placement at first instance. The Supreme Court upheld the double murder conviction. The decision on the sentence was still pending in March 2023.",
  "Ex-Ehemann": "Former husband",
  "Der Mann starb an inneren Verletzungen, die er beim Gerangel mit dem Sohn erlitten hatte.": "The man died of internal injuries sustained in a struggle with his son.",
  "Der Ex-Mann erschoss die Frau und verletzte den gemeinsamen Sohn. Der Sohn entwaffnete ihn. Die Staatsanwaltschaft stellte das Verfahren gegen den Sohn wegen Notwehr ein.": "The former husband shot the woman dead and injured their son. The son disarmed him. Prosecutors dropped the case against the son on grounds of self-defence.",
  "Medien berichteten über einen möglichen Erbstreit. Die Staatsanwaltschaft bestätigte die Notwehr des Sohnes.": "Media reports suggested a possible inheritance dispute. Prosecutors confirmed that the son acted in self-defence.",
  "Die beiden getöteten Schwestern waren neun Monate und zweieinhalb Jahre alt. Siehe auch Fall 2020-23.": "The two sisters were nine months and two and a half years old. See also case 2020-23.",
  "Lebenslange Haft und Unterbringung. Der Oberste Gerichtshof bestätigte den Schuldspruch wegen Doppelmordes. Das Oberlandesgericht Linz lehnte die Strafmilderung ab.": "Life imprisonment and psychiatric placement. The Supreme Court upheld the double murder conviction. The Linz Court of Appeal declined to reduce the sentence.",
  "Erstinstanzlich lebenslange Haft. Im Mai 2025 war der Schuldspruch rechtskräftig. Über das Strafmaß hatte laut damaligen Berichten noch das Oberlandesgericht Innsbruck zu entscheiden.": "Life imprisonment at first instance. By May 2025 the conviction was final. Reports at that time said the Innsbruck Court of Appeal had yet to decide on the sentence.",
  "Bekannter": "Acquaintance",
  "Die Staatsanwaltschaft erhob Mordanklage. Ein Urteil ließ sich nicht belegen.": "Prosecutors filed a murder charge. No judgment could be verified.",
  "Für den 22. September 2022 wurde eine Verhandlung angekündigt.": "A hearing was announced for 22 September 2022.",
  "Das Oberlandesgericht Linz bestätigte im September 2023 die lebenslange Haft und die Unterbringung. Es senkte das Trauerschmerzengeld für die vier Angehörigen von je 50.000 auf je 25.000 Euro.": "In September 2023 the Linz Court of Appeal upheld life imprisonment and psychiatric placement. It reduced bereavement damages for each of four relatives from €50,000 to €25,000.",
  "Lebenslange Haft wegen Doppelmordes. Das Urteil ist rechtskräftig.": "Life imprisonment for double murder. The judgment is final.",
  "Das Oberlandesgericht Innsbruck bestätigte im November 2023 die lebenslange Haft wegen Mordes. Das Urteil ist rechtskräftig.": "In November 2023 the Innsbruck Court of Appeal upheld the life sentence for murder. The judgment is final.",
  "18 Jahre Haft und Unterbringung. Das Urteil ist rechtskräftig.": "18 years in prison and psychiatric placement. The judgment is final.",
  "20 Jahre Haft und Unterbringung. Das Urteil ist rechtskräftig.": "20 years in prison and psychiatric placement. The judgment is final.",
  "20 Jahre Haft wegen Mordes. Das Urteil ist rechtskräftig.": "20 years in prison for murder. The judgment is final.",
  "Das Landesgericht verhängte 18 Jahre Haft wegen Mordes. Das Oberlandesgericht Linz senkte die Strafe auf 17 Jahre.": "The trial court imposed 18 years for murder. The Linz Court of Appeal reduced the sentence to 17 years.",
  "17 Jahre Haft nach Berufung": "17 years in prison on appeal",
  "Lebenslange Haft wegen Mordes und Unterbringung in einem forensisch-therapeutischen Zentrum. Das Urteil war laut Prozessbericht noch nicht rechtskräftig.": "Life imprisonment for murder and placement in a forensic treatment centre. The judgment was not yet final when reported.",
  "Ehemann": "Husband",
  "Festnahme am Abend des 1. August 2024 am Flughafen Berlin Brandenburg laut Polizeibericht.": "According to police, the arrest took place at Berlin Brandenburg Airport on the evening of 1 August 2024.",
  "Das Gericht in Kranj verurteilte den Ex-Mann wegen Mordes zu 25 Jahren Haft. Das Urteil war laut Prozessbericht noch nicht rechtskräftig.": "The court in Kranj sentenced the former husband to 25 years in prison for murder. The judgment was not yet final when reported.",
  "Festnahme in Klagenfurt am 9. November 2024. Das Strafverfahren fand in Slowenien statt.": "Arrested in Klagenfurt on 9 November 2024. The trial took place in Slovenia.",
  "Das Oberlandesgericht Graz senkte die erstinstanzlich verhängte lebenslange Freiheitsstrafe auf 20 Jahre.": "The Graz Court of Appeal reduced the original life sentence to 20 years.",
  "20 Jahre Haft nach Berufung im Juli 2026": "20 years in prison after an appeal in July 2026",
  "Am 10. Juli verständigte ein Angehöriger die Polizei. Am 16. Juli berichteten Medien über den Fund. Laut Polizei war die Frau 79 und der Mann 81 Jahre alt. Die AÖF führt die Altersangaben in umgekehrter Reihenfolge.": "A relative alerted police on 10 July. News outlets reported the discovery on 16 July. Police gave the ages as 79 for the woman and 81 for the man. AÖF lists them in reverse order.",
  "Beide waren laut Polizei über 80 Jahre alt und pflegebedürftig. Die genauen Altersangaben fehlen.": "Police said both were over 80 and needed care. Their exact ages are unknown.",
  "Laut Staatsanwaltschaft deutet der Abschiedsbrief auf einen möglichen Streit über die Vererbung einer Wohnung hin. Das Motiv ist nicht abschließend geklärt.": "Prosecutors said the letter suggested a possible dispute over who would inherit a flat. The motive remains uncertain.",
  "Die Verteidigung kündigte im Februar 2026 einen Wiederaufnahmeantrag an. Eine Entscheidung darüber konnte nicht belegt werden.": "In February 2026 the defence announced plans to apply for a retrial. No decision on that request could be verified.",
  "Rechtskräftiger Schuldspruch wegen Mordes": "Final conviction for murder",
  "Das Oberlandesgericht erhöhte die Strafe nach Berufung der Staatsanwaltschaft von zwölf auf 15 Jahre Haft.": "Following an appeal by the prosecution, the appellate court increased the sentence from 12 to 15 years.",
  "15 Jahre Haft nach Berufung": "15 years in prison on appeal",
  "Im Prozess schilderte der Mann Ehekonflikte und finanzielle Schwierigkeiten.": "At trial the man described marital conflicts and financial difficulties.",
  "Der Nachbar bestritt die Tat. Ein Motiv ließ sich nicht belegen.": "The neighbour denied the killing. No motive could be verified.",
  "Die Geschworenen entschieden auf Totschlag. Das Gericht verhängte sieben Jahre Haft. Das Urteil war laut Prozessbericht noch nicht rechtskräftig.": "The jury found the defendant guilty of manslaughter. The court imposed seven years in prison. The judgment was not yet final when reported.",
  "Der Ehemann nahm das Urteil an. Die Staatsanwaltschaft gab zunächst keine Erklärung ab.": "The husband accepted the judgment. The prosecution initially reserved its position.",
  "Erwürgt": "Strangled",
  "Die Tochter alarmierte die Polizei. Der Ehemann war laut Erstmeldung 54 Jahre alt, beim Prozess im Dezember 55.": "The daughter called police. Initial reports put the husband’s age at 54. He was 55 at the December trial.",
  "Erschlagen. Die Frau wurde anschließend in der Badewanne aufgefunden.": "Beaten to death. The woman was subsequently found in the bathtub.",
  "Ex-Geliebter": "Former lover",
  "Der Mann war laut ORF bei seiner Festnahme 35 Jahre alt und beim Prozess 36. Die Verteidigung kündigte im Februar 2026 einen Wiederaufnahmeantrag an. Eine Entscheidung darüber konnte nicht belegt werden.": "According to ORF the man was 35 at arrest and 36 at trial. In February 2026 the defence announced plans to apply for a retrial. No decision on that request could be verified.",
  "Die Frau hatte vier Kinder. Laut Prozessbericht erlebte ein Sohn Teile des Angriffs mit.": "The woman had four children. According to the trial report, a son witnessed part of the attack.",
  "Laut Zeugenaussage ging dem Angriff ein Streit um ein Gebet voraus. Das Gutachten beschreibt Wahnvorstellungen zur Tatzeit.": "A witness described a dispute over a prayer before the attack. The expert report described delusions at the time.",
  "Lebenslange Haft und Unterbringung. Der Schuldspruch umfasste auch beharrliche Verfolgung. Das Urteil war laut Prozessbericht noch nicht rechtskräftig.": "Life imprisonment and psychiatric placement. The conviction also covered stalking. The judgment was not yet final when reported.",
  "Die 16-Jährige wurde am 13. Jänner 2019 in einem Park in Wiener Neustadt gefunden. Der Angeklagte war zur Tatzeit 19 Jahre alt.": "The 16-year-old was found in a park in Wiener Neustadt on 13 January 2019. The defendant was 19 at the time of the killing.",
  "Das Oberlandesgericht Wien bestätigte am 26. Juni 2020 die Haftstrafe von 15 Jahren und die Unterbringung.": "On 26 June 2020 the Vienna Court of Appeal upheld the 15-year sentence and psychiatric placement.",
  "Das Erstgericht verhängte lebenslange Haft und ordnete eine Unterbringung an. Das Oberlandesgericht Graz senkte die Haftstrafe auf 20 Jahre.": "The trial court imposed a life sentence and ordered psychiatric placement. The Graz Court of Appeal reduced the prison term to 20 years.",
  "Die Vorarlberger Nachrichten berichteten am 10. November 2023 über den Ausgang der Berufung. Der Artikel kann auf die allgemeine E-Paper-Seite weiterleiten.": "Vorarlberger Nachrichten reported the outcome of the appeal on 10 November 2023. The link may redirect to the general e-paper page.",
  "Religionszugehörigkeit nicht belegt": "Religious affiliation not documented",
  "AÖF 2019 ↗": "AÖF 2019 ↗",
  "AÖF 2020 ↗": "AÖF 2020 ↗",
  "AÖF 2021 ↗": "AÖF 2021 ↗",
  "AÖF 2022 ↗": "AÖF 2022 ↗",
  "AÖF 2023 ↗": "AÖF 2023 ↗",
  "AÖF 2024 ↗": "AÖF 2024 ↗",
  "AÖF 2025 ↗": "AÖF 2025 ↗",
  "AÖF 2026 ↗": "AÖF 2026 ↗",
  "Sterbedatum": "Date of death",
  "Grob fahrlässige Tötung": "Grossly negligent homicide",
  "Urteil wegen Totschlags": "Manslaughter verdict",
  "Verfahren ergänzt": "Court information updated",
  "Quellenabgleich": "Source review",
  "Weitere Einzelbelege": "Additional reporting",
  "Seite": "Page",
  "Listenposition": "List position",
  "Datumsangabe": "Listed date",
  "Alter laut Liste": "Ages as listed",
  "Ergänzung außerhalb der AÖF-Jahresliste.": "Additional case outside the AÖF annual list.",
  "Einzelne ältere Links waren beim Abruf gesperrt oder nicht erreichbar.": "Some older links were blocked or unavailable when checked.",
  "Quellen geprüft am": "Sources checked on",
  "Abruf offen": "Unavailable on review",
  "Zusätzliche Quelle": "Additional source",
  "Recherche bis 31. Dezember 2026": "Research through 31 December 2026",
  "53 inhaltliche Nachträge": "53 revised entries",
  "36 Verfahrensupdates": "36 court updates",
  "Quellenprüfung als CSV": "Source review (CSV, German)",
  "Inhaltliche Nachträge vom 31.12.": "Entries revised on 31 Dec",
  "Ältere Quellen eingeschränkt abrufbar": "Older sources with limited access",
  "Nachträge vom 30.12.": "Updates from 30 Dec",
  "Für alle 206 Einträge haben wir weitere Einzelquellen gefunden. Bei 202 führt ein Link zur passenden AÖF-Liste. Vier Ergänzungen aus 2019 stehen außerhalb dieser Listen.": "We found additional sources for all 206 entries. Of these, 202 link to a corresponding AÖF list. Four additional entries from 2019 fall outside these lists.",
  "Einzelne Angaben bleiben offen. Die Quellen können sich bei Datum und Alter unterscheiden.": "Some details remain unresolved. Dates and ages may differ between sources.",
  "9 Monate": "9 months",
  "Opfer 9 Monate": "Victim 9 months",
  "Beschuldigt 9 Monate": "Accused 9 months",
  "über 80": "over 80",
  "Opfer über 80": "Victim over 80",
  "Beschuldigt über 80": "Accused over 80",
  "ca. 60": "about 60",
  "Opfer ca. 60": "Victim about 60",
  "Beschuldigt ca. 60": "Accused about 60",
  "51 und 19 / 24": "51 and 19 / 24",
  "29 und 2 / 31": "29 and 2 / 31",
  "35 und 37 / 28": "35 and 37 / 28",
  "9 Monate / 28": "9 months / 28",
  "beide über 80": "both over 80",
  "beide ca. 60": "both about 60",
  "Ende August 2020": "Late August 2020",
  "März 2025, bekannt geworden am 6.8.2025": "March 2025, reported on 6 August 2025",
  "18.11.2025 (Datum der Veröffentlichung)": "18 November 2025 (publication date)",
  "9.11.2024 / (Ende September 2024)": "9 November 2024 / late September 2024",
  "Tat vermutlich 12/2025 (Medienbericht vom 09.02.2026)": "Likely December 2025 (reported on 9 February 2026)",
  "13 / 16, 18, 23 bzw. 22": "13 / 16, 18, 23 or 22",
  "30 / 19 bzw. 25": "30 / 19 or 25",
  "20 / 25 bzw. 30": "20 / 25 or 30",
  "65 bzw. 62 / 47": "65 or 62 / 47",
  "Heimschuh": "Heimschuh",
  "Feldkirchen bei Mattighofen": "Feldkirchen bei Mattighofen",
  "Okrožno sodišče v Kranju": "Okrožno sodišče v Kranju",
  "Landesgericht Korneuburg": "Korneuburg Regional Court",
  "Landesgericht Wiener Neustadt": "Wiener Neustadt Regional Court",
  "Landesgericht St. Pölten": "St. Pölten Regional Court"
});
  // Follow-up review of archived links
  add({
  "Der ORF-Bericht aus dem Burgenland ist wieder abrufbar. Die Verteidigung meldete nach dem Urteil Nichtigkeitsbeschwerde und Berufung an.": "The ORF Burgenland report is accessible again. The defence challenged the conviction and appealed the sentence.",
  "Eine spätere Entscheidung über die Rechtsmittel ist nicht belegt.": "No later decision on the appeals could be verified.",
  "Erstinstanzlich lebenslange Haft und Unterbringung im Juni 2019.": "Life imprisonment and psychiatric placement at first instance in June 2019.",
  "Das Landesgericht Innsbruck bestätigte, dass der Verurteilte weder Nichtigkeitsbeschwerde noch Berufung anmeldete.": "Innsbruck Regional Court confirmed that the defendant filed no challenge to the conviction or sentence.",
  "Bei der Tat in Kitzbühel starben die 19-Jährige, ihre Eltern, ihr Bruder und ihr neuer Freund. Das Archiv führt die beiden weiblichen Opfer einzeln, siehe auch 2019-18. Der Mann stellte sich am Morgen selbst.": "The 19-year-old, her parents, her brother and her new partner were killed in Kitzbühel. The archive records the two female victims separately, see also 2019-18. The man turned himself in that morning.",
  "Die 51-Jährige war die Mutter der 19-Jährigen im Eintrag 2019-17. Für beide Einträge gilt dasselbe Urteil wegen fünffachen Mordes.": "The 51-year-old was the mother of the 19-year-old in entry 2019-17. Both records refer to the same conviction for five murders.",
  "Der Oberste Gerichtshof dokumentiert die Todesursache und den Schuldspruch wegen Mordes und schweren Raubes.": "The Supreme Court records the cause of death and the conviction for murder and aggravated robbery.",
  "Die Entscheidung des Oberlandesgerichts über die Strafhöhe ist nicht belegt.": "The appellate ruling on the sentence could not be verified.",
  "Der OGH nennt Würgen, Verschluss der Atemwege und die Folgen einer Schnittverletzung als zusammenwirkende Todesursachen.": "The Supreme Court found that strangulation, airway obstruction and complications from a cut together caused the death.",
  "Das Landesgericht verhängte lebenslange Haft. Am 1. Februar 2021 wies der OGH die Nichtigkeitsbeschwerde zurück und leitete die Berufung an das Oberlandesgericht Wien weiter (11 Os 126/20v).": "The regional court imposed life imprisonment. On 1 February 2021 the Supreme Court rejected the challenge to the conviction and referred the sentencing appeal to the Vienna Court of Appeal (11 Os 126/20v).",
  "Schuldspruch wegen Mordes und schweren Raubes. Erstinstanzlich lebenslange Haft.": "Convicted of murder and aggravated robbery. Life imprisonment at first instance.",
  "Die Frau wurde nach der Arbeit auf dem Weg zu ihrem Auto angegriffen. Der Mann war bei der Anklage 39 und beim Prozess 40 Jahre alt. Dieser Fall ergänzt die AÖF-Liste 2019.": "The woman was attacked on her way to her car after work. The man was 39 when charged and 40 at trial. This case supplements the 2019 AÖF list.",
  "Die Tat ereignete sich am Abend des 15. Jänner. Am 17. Jänner verhängte das Gericht die Untersuchungshaft.": "The attack took place on the evening of 15 January. The court ordered pretrial detention on 17 January.",
  "Die AÖF nennt den 16. Jänner. Die Berichte über die Untersuchungshaft und die spätere Einstellung des Verfahrens beziehen sich auf den Vorabend.": "AÖF lists 16 January. Reports on pretrial detention and the subsequent closure of proceedings refer to the previous evening.",
  "Der Beschuldigte starb nach einem Suizidversuch in Haft im Krankenhaus. Das Verfahren wurde eingestellt.": "The suspect died in hospital after a suicide attempt in custody. The proceedings were discontinued.",
  "Das Gericht setzte die Unterbringung unter Auflagen aus. Die Staatsanwaltschaft erbat Bedenkzeit.": "The court suspended the placement order subject to conditions. Prosecutors reserved their position.",
  "Die spätere Rechtskraft ist nicht belegt.": "No later confirmation that the judgment became final was found.",
  "Die Geschworenen bejahten die Anlasstat einstimmig. Der Mann war nicht zurechnungsfähig. Die Unterbringung wurde unter Auflagen bedingt nachgesehen. Die Entscheidung war zunächst nicht rechtskräftig.": "The jury unanimously found that the man committed the act but lacked criminal responsibility. The court suspended psychiatric placement subject to conditions. The decision was not yet final when reported.",
  "Der Angeklagte gestand die Tat in Imst. Er war zur Tatzeit 33 Jahre alt und beim Prozess in Innsbruck 34.": "The defendant admitted the killing in Imst. He was 33 at the time and 34 at his trial in Innsbruck.",
  "Erstinstanzlich 20 Jahre Haft wegen Mordes.": "20 years in prison for murder at first instance.",
  "Der ORF nennt unter Berufung auf die Polizei 88 Jahre bei der Tat. Die Gerichtsberichte nennen 89 Jahre beim Prozess.": "Citing police, ORF gives his age at the time as 88. Court reports give his age at trial as 89.",
  "Ehemann laut Polizei und Prozessbericht": "Husband according to police and the trial report",
  "Die AÖF nennt einen 87-jährigen Lebensgefährten. Polizei und Gerichtsberichterstattung bezeichnen das Paar als verheiratet.": "AÖF lists an 87-year-old partner. Police and court reports describe the couple as married.",
  "Der 30. August war der Fundtag. Nach den Ermittlungen dürfte die Frau zwei bis drei Tage zuvor getötet worden sein.": "The woman was found on 30 August. Investigators believe she was killed two or three days earlier.",
  "Das endgültige Strafmaß nach der Berufung ist nicht belegt.": "The final sentence after appeal could not be verified.",
  "Der Nachbar war bei der Festnahme im September 2021 laut ORF 61 Jahre alt und beim Prozess im November 2022 bereits 62. Er bestritt die Tat.": "ORF reported that the neighbour was 61 at arrest in September 2021 and 62 at trial in November 2022. He denied the killing.",
  "Österreich (Oberösterreich laut ORF)": "Austria (Upper Austria according to ORF)",
  "Der Schuldspruch ist rechtskräftig. Die dokumentierten 20 Jahre betreffen die erste Instanz.": "The conviction is final. The reported 20 years refer to the original sentence.",
  "Im Polizeibericht war der Mann 56 Jahre alt, beim Prozess 57. Der ORF dokumentiert die Entscheidung zur Unterbringung.": "The police report gives his age as 56 and the trial report as 57. ORF records the placement order.",
  "Wegen Zurechnungsunfähigkeit ordnete das Gericht die unbedingte Unterbringung an. Die Entscheidung war am 3. März 2021 noch nicht rechtskräftig.": "The court ordered unconditional psychiatric placement on grounds of lack of criminal responsibility. The order was not yet final on 3 March 2021.",
  "Die beiden OGH-Entscheidungen vom 31. Mai 2023 zeigen, warum die drei Strafen bestehen blieben.": "Two Supreme Court decisions dated 31 May 2023 explain why all three sentences stood.",
  "Rechtskräftig lebenslange Haft, 20 Jahre und 19 Jahre wegen Mordes und Vergewaltigung. Bei zwei Männern stellte das Gericht Mord durch Unterlassen fest (OGH 13 Os 14/23t).": "Final sentences of life, 20 years and 19 years for murder and rape. Two men were convicted of murder by omission (Supreme Court, 13 Os 14/23t).",
  "Der OGH verwarf die Nichtigkeitsbeschwerde und gab zwei Berufungen nicht Folge. Die dritte Berufung wies er wegen eines vorangegangenen Rechtsmittelverzichts zurück.": "The Supreme Court dismissed a challenge to the conviction and denied two sentencing appeals. It rejected a third appeal because the right to appeal had been waived.",
  "Die 13-Jährige starb infolge einer Suchtmittelvergiftung und erstickte. Das Gericht stellte auch eine Vergewaltigung fest.": "The 13-year-old died from drug poisoning and asphyxiation. The court also found that she had been raped.",
  "Laut OGH wurden dem Mädchen unbemerkt sieben Ecstasy-Tabletten verabreicht. Zwei Beteiligte unterließen trotz erkannter Lebensgefahr die erforderliche Hilfe.": "The Supreme Court found that the girl was given seven ecstasy tablets without her knowledge. Two of those involved recognised the danger to her life but failed to get help.",
  "Die Tat geschah in einer Wohnung in der Donaustadt. Am 26. Juni fanden Passanten das Mädchen auf einem Grünstreifen. Die Strafurteile vom Dezember 2022 sind rechtskräftig.": "The offences occurred in a flat in Donaustadt. Passers-by found the girl on a grassy strip on 26 June. The December 2022 judgments are final.",
  "Die Obduktion klärte die Todesursache. Der ORF unterscheidet in späteren Berichten zwischen österreichischer Staatsbürgerschaft und bosnischer Herkunft.": "The post-mortem established the cause of death. Later ORF reports distinguish between Austrian citizenship and Bosnian origin.",
  "Laut Obduktion mit einem Schraubenzieher erstochen.": "The post-mortem found that she had been stabbed with a screwdriver.",
  "Die Frau wurde am 28. August bei Großgmain gefunden. Gegen ihren Ex-Mann erging ein Haftbefehl. Am 7. September wurde er bei Zederhaus tot aufgefunden.": "The woman was found near Großgmain on 28 August. A warrant was issued for her former husband, who was found dead near Zederhaus on 7 September.",
  "Die Berichte zur Polizeivernehmung nennen die Ex-Frau mit 37 und ihre Freundin mit 35 Jahren. Die Altersangaben wurden den beiden Einträgen entsprechend zugeordnet.": "Reports on the police interview identify the former wife as 37 and her friend as 35. The ages in the two records have been corrected accordingly.",
  "Lebenslange Haft wegen zweifachen Mordes und versuchten Mordes. Der Angeklagte meldete Berufung an. Das Urteil war bei der Berichterstattung noch nicht rechtskräftig.": "Life imprisonment for two murders and attempted murder. The defendant appealed. The judgment was not yet final when reported.",
  "Angriff mit einem Nudelholz und einem Messer": "Attacked with a rolling pin and a knife",
  "Die Ex-Frau war die Mutter des gemeinsamen Kindes. Einige spätere Prozessberichte nennen für sie 38 Jahre. Die Altersangabe im Archiv folgt der Polizeiangabe zur Tatzeit. Siehe auch 2021-21.": "The former wife was the mother of their child. Some later trial reports give her age as 38. The archive follows the police account at the time. See also 2021-21.",
  "Die Freundin kam laut Polizei erst später in die Wohnung der Ex-Frau. Beide Einträge beziehen sich auf dasselbe Verfahren. Siehe auch 2021-20.": "Police said the friend arrived at the former wife’s flat later. Both records refer to the same trial. See also 2021-20.",
  "Obduktion und Ermittlungen klärten, dass die Frau vom Fahrzeug erfasst wurde. Nach der Haftprüfung bestand kein dringender Mordverdacht mehr.": "The post-mortem and investigation established that the vehicle struck the woman. Following a detention review, the court no longer found strong grounds to suspect murder.",
  "Die Landespolizeidirektion Wien bestätigte den Fund im Keller und die damalige Fahndung nach dem Lebensgefährten.": "Vienna police confirmed the discovery in the cellar and the search for the partner at the time.",
  "Eine spätere Festnahme, ein Prozess oder der heutige Fahndungsstand sind nicht belegt.": "No later arrest, trial or current status of the search could be verified.",
  "Im November 2021 suchte die Polizei nach dem Lebensgefährten.": "In November 2021 police were looking for the woman’s partner.",
  "Der 30. November ist das Funddatum. Laut ORF ergab die Obduktion Tod durch Ersticken. Die Polizei vermutete, dass der Verdächtige ins Ausland gereist war.": "30 November is the date of discovery. ORF reported that the post-mortem established asphyxiation. Police suspected that the man had travelled abroad.",
  "Das Motiv blieb ungeklärt. Die Polizei meldete 2021 einen Tatverdacht.": "The motive remains unknown. Police identified a suspect in 2021.",
  "Der OGH nennt den 3. März 2022 als Tattag. Am 30. Juli 2025 bestätigte das Oberlandesgericht Innsbruck laut VOL.AT die lebenslange Haft.": "The Supreme Court dates the killing to 3 March 2022. VOL.AT reported that the Innsbruck Court of Appeal upheld the life sentence on 30 July 2025.",
  "Das Landesgericht verurteilte den Hauptangeklagten wegen Mordes und Verleumdung. Der OGH wies die Nichtigkeitsbeschwerde am 13. Mai 2025 zurück (14 Os 33/25x). Die lebenslange Haft blieb im Berufungsverfahren bestehen.": "The regional court convicted the main defendant of murder and falsely accusing another person. The Supreme Court rejected his challenge on 13 May 2025 (14 Os 33/25x). The life sentence stood on appeal.",
  "Der zweite Angeklagte erhielt in erster Instanz zwei Monate bedingte Haft, weil er die Tat nicht verhindert hatte. Die AÖF führt den 4. März.": "The second defendant received a two-month suspended sentence at first instance for failing to prevent the crime. AÖF lists 4 March.",
  "Lebenslange Haft für den Hauptangeklagten nach Berufung bestätigt.": "The main defendant’s life sentence was upheld on appeal.",
  "Der Gerichtsbericht nennt den 14. Oktober als Unfalltag. Die AÖF führt den 17. Oktober. Drei Monate der Strafe waren bereits durch die Untersuchungshaft verbüßt.": "The court report dates the incident to 14 October. AÖF lists 17 October. The defendant had already served three months in pretrial detention.",
  "Elf Monate Haft wegen grob fahrlässiger Tötung, davon acht Monate bedingt. Der Angeklagte verzichtete auf Rechtsmittel. Die Staatsanwaltschaft gab zunächst keine Erklärung ab.": "Eleven months for grossly negligent homicide, eight suspended. The defendant waived his right to appeal. The prosecution initially reserved its position.",
  "Die Frau starb am 2. April 2022 im Krankenhaus. Die erste ORF-Meldung und Der Standard nennen den 25. März als Tag des Angriffs, ein späterer ORF-Bericht den 26. März.": "The woman died in hospital on 2 April 2022. The initial ORF and Der Standard reports date the attack to 25 March. A later ORF report gives 26 March.",
  "Die Prozessberichte nennen die Betreiberin mit 67 Jahren und beide weiteren Frauen mit 47 Jahren. Die Unterbringung des Mannes ist rechtskräftig.": "Trial reports give the operator’s age as 67 and the ages of both other women as 47. The psychiatric placement order is final.",
  "Die Betreiberin wird in der Gerichtsberichterstattung als Österreicherin bezeichnet. Die drei Archiveinträge 2024-04 bis 2024-06 betreffen dasselbe Verfahren.": "Trial reports describe the operator as Austrian. Entries 2024-04 to 2024-06 refer to the same proceedings.",
  "Die AÖF nennt 57 Jahre. Die Berichte über die Verhandlung am 25. November 2024 nennen für beide Mitarbeiterinnen 47 Jahre.": "AÖF lists 57. Reports on the hearing on 25 November 2024 give the ages of both employees as 47.",
  "Die AÖF lässt das Alter offen. Die Gerichtsberichte nennen für beide Mitarbeiterinnen 47 Jahre.": "AÖF leaves the age unspecified. Trial reports give the ages of both employees as 47.",
  "Die Polizei teilte am Mittwoch mit, dass der Mann bereits am Dienstag, 27. Februar 2024, gestorben war.": "On Wednesday police announced that the man had died the previous day, Tuesday 27 February 2024.",
  "Ein ausdrückliches Verlangen der Frau ist nicht abschließend belegt.": "An explicit request by the woman could not be established conclusively.",
  "Der Mann starb am 27. Februar 2024 nach einem Suizidversuch im Krankenhaus.": "The man died in hospital on 27 February 2024 after a suicide attempt.",
  "Lebensgefährte laut Polizei": "Partner according to police",
  "Die 84-Jährige wurde am Montag, 26. Februar, tot gefunden. Die Polizei meldete einen gemeinsamen Abschiedsbrief, dessen Echtheit zunächst noch zu prüfen war.": "The 84-year-old was found dead on Monday 26 February. Police reported finding a joint farewell letter whose authenticity was still under examination.",
  "Die Umstände waren Gegenstand polizeilicher Ermittlungen.": "Police investigated the circumstances.",
  "Die Berichte vom 7. August nennen den vorangegangenen Sonntag als Sterbetag. Daraus ergibt sich der 4. August 2024. Die Attacke war am 7. Mai 2018.": "Reports dated 7 August identify the preceding Sunday as the day of death, placing it on 4 August 2024. The attack took place on 7 May 2018.",
  "Ein weiteres Gerichtsverfahren nach dem Tod ist nicht belegt.": "No further court proceedings following the death could be verified.",
  "Das Gericht ordnete 2019 wegen Zurechnungsunfähigkeit die Unterbringung an. Verteidigung und Staatsanwaltschaft nahmen die Entscheidung an.": "In 2019 the court ordered psychiatric placement on grounds of lack of criminal responsibility. The defence and prosecution accepted the decision.",
  "Beim Angriff am Arbeitsplatz war die Frau 32 und der Mann 30 Jahre alt. Die Frau starb nach sechs Jahren im Wachkoma mit 38 Jahren in einer Pflegeeinrichtung.": "The woman was 32 and the man was 30 at the time of the workplace attack. She died aged 38 in a care facility after six years in a vegetative state.",
  "Laut Landeskriminalamt starb die Frau im Krankenhaus, der Mann am Fundort. Die Polizei nannte eine Erkrankung als mögliches Motiv.": "The regional police said the woman died in hospital and the man at the scene. Police mentioned illness as a possible motive.",
  "Eine abschließende Bestätigung des Motivs liegt nicht vor.": "The motive could not be confirmed conclusively.",
  "Die Polizei ging nach den ersten Ermittlungen davon aus, dass der 74-Jährige auf seine 77-jährige Partnerin und anschließend auf sich selbst geschossen hatte.": "Initial police findings suggested that the 74-year-old shot his 77-year-old partner and then himself.",
  "Die Frau wurde am 10. Februar gefunden. OGH und OLG Wien datieren die Tat auf den 9. oder 10. Februar 2025. Die lebenslange Haft blieb im Berufungsverfahren bestehen.": "The woman was found on 10 February. The Supreme Court and Vienna Court of Appeal date the killing to 9 or 10 February 2025. The life sentence stood on appeal.",
  "Der OGH wies die Nichtigkeitsbeschwerde am 22. April 2026 zurück (13 Os 20/26d). Das Oberlandesgericht Wien gab der Berufung am 28. Mai 2026 keine Folge (23 Bs 132/26v). Die lebenslange Haft wegen Mordes ist rechtskräftig.": "The Supreme Court rejected the challenge to the conviction on 22 April 2026 (13 Os 20/26d). The Vienna Court of Appeal denied the sentencing appeal on 28 May 2026 (23 Bs 132/26v). The life sentence for murder is final.",
  "Tödliche Schläge mit einem hammerähnlichen Gegenstand laut Gericht.": "The court found that the fatal blows were inflicted with a hammer-like object.",
  "Die Staatsanwaltschaft vermutete ein finanzielles Motiv. Das Oberlandesgericht beschreibt eine langjährige Freundschaft und das Vertrauen der Frau.": "The prosecution suspected a financial motive. The appellate court describes a long friendship and the woman’s trust in the man.",
  "Die Polizei fand das Paar am Sonntag, 16. Februar. Am 17. Februar berichteten die Medien über den Fund und die Ermittlungen wegen möglicher Tötung auf Verlangen.": "Police found the couple on Sunday 16 February. On 17 February news outlets reported the discovery and the investigation into a possible killing at the woman’s request.",
  "Die abschließende rechtliche Einordnung ist nicht belegt.": "The final legal classification could not be verified.",
  "Die Polizei berichtete über einen Abschiedsbrief. Die AÖF führt den 17. Februar.": "Police reported finding a farewell letter. AÖF lists 17 February.",
  "Der Freispruch vom Mordvorwurf ist rechtskräftig. Die Berufung betraf ausschließlich das Strafmaß für einen gesonderten Versicherungsbetrugsversuch.": "The acquittal on the murder charge is final. The appeal concerned only the sentence for a separate attempt at insurance fraud.",
  "Die Ortsangaben in der Berichterstattung weichen voneinander ab. Gesichert ist der Bezirk St. Pölten.": "Local reports differ on the municipality. The district of St. Pölten is confirmed.",
  "Rechtskräftiger Freispruch vom Mordvorwurf. Am 3. September 2026 setzte das Oberlandesgericht Wien die Strafe für versuchten schweren Betrug von 24 auf 18 Monate herab, davon zwölf Monate bedingt (18 Bs 181/26p).": "Final acquittal on the murder charge. On 3 September 2026 the Vienna Court of Appeal reduced the sentence for attempted aggravated fraud from 24 to 18 months, twelve suspended (18 Bs 181/26p).",
  "Vom Mordvorwurf rechtskräftig freigesprochen. Die Freiheitsstrafe betrifft einen anderen Sachverhalt.": "Finally acquitted of murder. The prison sentence relates to a separate matter.",
  "Die Frau starb nach der Einnahme eines Schlafmittels. Die Geschworenen verneinten den Mordvorwurf.": "The woman died after taking a sleeping drug. The jury acquitted the defendant of murder.",
  "Die Geschworenen in St. Pölten verneinten auch die Frage nach Mitwirkung an der Selbsttötung. Der Schuldspruch wegen versuchten schweren Betrugs betraf einen gemeldeten Fahrzeugschaden im Juni 2025.": "The jury in St. Pölten also rejected the alternative charge of assisting suicide. The conviction for attempted aggravated fraud concerned a vehicle damage claim in June 2025.",
  "Das von der Anklage angenommene finanzielle Motiv für eine Tötung wurde gerichtlich nicht festgestellt.": "The court did not establish the financial motive for a killing alleged by the prosecution.",
  "Die Folgeberichte nennen eine 83-jährige Frau und ihren 85-jährigen Ehemann. Die Polizei ging nach den ersten Ermittlungen von einer Tötung mit anschließendem Suizid aus.": "Follow-up reports identify an 83-year-old woman and her 85-year-old husband. Initial police findings indicated a killing followed by suicide.",
  "Eine Erkrankung wurde als möglicher Hintergrund genannt. Ein gesichertes Motiv ist nicht belegt.": "Illness was suggested as a possible factor. The motive remains unconfirmed.",
  "Der ORF bestätigt die Untersuchungshaft im Jänner. Laut Prozessbericht meldete die Verteidigung im Oktober Nichtigkeitsbeschwerde und Berufung an.": "ORF confirmed pretrial detention in January. The trial report says the defence challenged the conviction and appealed the sentence in October.",
  "Erstinstanzlich lebenslange Haft wegen Mordes. Die Verteidigung kündigte Rechtsmittel an.": "Life imprisonment for murder at first instance. The defence announced an appeal.",
  "Die Untersuchungshaft des Ehemannes ist durch den ORF belegt. Der Prozessbericht unterscheidet den Schuldspruch gegen ihn vom Freispruch des Mitangeklagten.": "ORF confirmed the husband’s pretrial detention. The trial report distinguishes his conviction from the acquittal of the co-defendant.",
  "Der Polizeisprecher bestätigte, dass beide über 80 Jahre alt und pflegebedürftig waren.": "A police spokesperson confirmed that both were over 80 and needed care.",
  "Genaue Altersangaben und ein gesichertes Motiv fehlen.": "Exact ages and a confirmed motive are unavailable.",
  "Der ORF nennt im Mai und Oktober durchgehend 28 Jahre für die Frau. Der 27-Jährige ist der Hauptbeschuldigte. Der 14. Mai ist der Fundtag.": "ORF reported the woman’s age as 28 in both May and October. The main suspect was 27. The woman was found on 14 May.",
  "Die AÖF nennt 27 Jahre für die Frau. Der genaue Tatzeitpunkt und ein Verfahrensabschluss sind nicht belegt.": "AÖF lists the woman as 27. The exact time of the killing and the final outcome remain unverified.",
  "Der Verteidiger berichtete von einem Geständnis des Hauptbeschuldigten. Der zweite Beschuldigte bestreitet, bei den Schüssen in der Wohnung gewesen zu sein.": "The main suspect’s lawyer reported a confession. The second suspect denies being in the flat when the shots were fired.",
  "Die Verteidigung nannte Eifersucht. Das Verfahren endete ohne Urteil.": "The defence cited jealousy. Proceedings ended without a judgment.",
  "Der Ex-Mann stand unter Tatverdacht und wurde später tot aufgefunden. Ein Motiv ist nicht gesichert.": "The former husband was a suspect and was later found dead. The motive remains uncertain.",
  "Der Prozess begann am 9. September 2022 in Korneuburg. Von 15 Monaten Haft waren zehn bedingt und fünf unbedingt. Das Urteil ist rechtskräftig.": "The trial began on 9 September 2022 in Korneuburg. Ten months of the 15-month term were suspended, leaving five to serve. The judgment is final.",
  "Eine schwere Erkrankung der Frau wurde als möglicher Hintergrund genannt. Die Polizei ging nach ersten Ermittlungen davon aus, dass der Mann eine Faustfeuerwaffe verwendet hatte.": "Reports mentioned a serious illness as a possible factor. Initial police findings indicated that the man had used a handgun.",
  "Lebenslange Haft wegen Mordes und Unterbringung in einem forensisch-therapeutischen Zentrum. Auch ein Verstoß gegen das Waffengesetz war Gegenstand des Schuldspruchs. Das Urteil war bei der Berichterstattung noch nicht rechtskräftig.": "Life imprisonment for murder and placement in a forensic treatment centre. The conviction also covered a firearms offence. The judgment was not yet final when reported.",
  "Die Geschworenen verneinten auch die Frage nach Mitwirkung an der Selbsttötung. Der Betrugsversuch betraf einen Fahrzeugschaden im Juni 2025. Frühe Berichte nennen Böheimkirchen, MeinBezirk nennt Kirchstetten. Der ORF bestätigt den Bezirk St. Pölten.": "The jury also rejected the alternative charge of assisting suicide. The attempted fraud concerned a vehicle damage claim in June 2025. Early reports name Böheimkirchen and MeinBezirk names Kirchstetten. ORF confirms the district of St. Pölten.",
  "Die Geschworenen verneinten auch die Frage nach Mitwirkung an der Selbsttötung. Der Betrugsversuch betraf einen Fahrzeugschaden im Juni 2025. Die frühere Ortsangabe Böheimkirchen ist unsicher. MeinBezirk nennt Kirchstetten, der ORF den Bezirk St. Pölten.": "The jury also rejected the alternative charge of assisting suicide. The attempted fraud concerned a vehicle damage claim in June 2025. The previous location of Böheimkirchen is uncertain. MeinBezirk names Kirchstetten, ORF gives the district of St. Pölten.",
  "Laut OGH geschah die Tat zwischen dem 27. und 28. August 2020. Der 30. August war der Fundtag. Der Schuldspruch ist rechtskräftig.": "The Supreme Court places the killing between 27 and 28 August 2020. The body was found on 30 August. The conviction is final.",
  "Das Landesgericht verhängte 20 Jahre Haft. Der OGH wies die Nichtigkeitsbeschwerde am 28. Februar 2023 zurück (14 Os 10/23m). Die Berufungen von Staatsanwaltschaft und Angeklagtem zum Strafmaß gingen an das Oberlandesgericht Linz.": "The trial court imposed a 20-year sentence. On 28 February 2023 the Supreme Court rejected the nullity appeal (14 Os 10/23m). It referred the sentencing appeals by both the prosecution and the defendant to the Higher Regional Court in Linz.",
  "79 inhaltliche Nachträge": "79 revised entries",
  "49 Verfahrensupdates": "49 case proceedings updated",
  "33 nachgeprüfte Einträge": "33 entries rechecked",
  "Für die Fälle mit zuvor nicht erreichbaren Links haben wir 91 weitere Quellen gefunden. Ein früherer Link ist wieder erreichbar.": "We found 91 additional sources for entries with previously inaccessible links. One earlier link is available again.",
  "Bei 19 dieser Einträge bleiben Fragen offen.": "Questions remain for 19 of these entries.",
  "Nachprüfung als CSV": "Download the follow-up review (CSV)",
  "Nachprüfung der 33 Einträge": "33 entries rechecked",
  "Offene Fragen der Nachprüfung": "Open questions from the follow-up review",
  "Nachprüfung": "Follow-up review",
  "Offene Frage": "Open question",
  "Neue Belege": "New sources",
  "Wieder erreichbar": "Available again"
});
  // Final review of open questions
  add({
  "Krumbach liegt im Bezirk Wiener Neustadt. Die Verteidigung meldete Nichtigkeitsbeschwerde und Berufung an. Auch der ORF-Jahresrückblick 2019 bezeichnete das Urteil als nicht rechtskräftig.": "Krumbach is in the district of Wiener Neustadt. The defence filed a nullity appeal and a sentencing appeal. ORF’s 2019 year in review also described the judgment as not yet final.",
  "Die Staatsanwaltschaft verzichtete auf Rechtsmittel. Die Verteidigung focht Schuldspruch und Strafhöhe an. Der OGH wies die Nichtigkeitsbeschwerde zurück und leitete die Strafberufung an das OLG Wien weiter.": "The prosecution waived its right to appeal. The defence challenged both the conviction and the sentence. The Supreme Court rejected the nullity appeal and referred the sentencing appeal to the Higher Regional Court in Vienna.",
  "Die Entscheidung des OLG Wien über das Strafmaß ist nicht belegt. Das erstinstanzliche Aktenzeichen lautet 13 Hv 115/19b.": "The outcome of the sentencing appeal in Vienna could not be verified. The trial court file number is 13 Hv 115/19b.",
  "Laut dem regionalen Prozessbericht ordnete das Gericht für zehn Jahre fachärztliche Behandlung und Bewährungshilfe an. Die Staatsanwaltschaft erbat Bedenkzeit.": "The regional court report describes ten years of specialist treatment and probation support. The prosecution requested time to consider an appeal.",
  "Die Geschworenen bejahten die Anlasstat einstimmig. Der Mann war nicht zurechnungsfähig. Das Gericht sah die Unterbringung unter Auflagen bedingt nach. Die Entscheidung war zunächst nicht rechtskräftig.": "The jury unanimously found that the underlying act had taken place. The man lacked criminal responsibility. The court suspended the placement subject to conditions. The decision was not yet final when reported.",
  "Die Berichte nennen für beide die österreichische Staatsbürgerschaft und türkische Wurzeln. Der Mann war zur Tatzeit 33 Jahre alt und beim Prozess 34.": "Reports describe both as Austrian nationals of Turkish descent. The man was 33 at the time of the killing and 34 at trial.",
  "20 Jahre Haft wegen Mordes. Die Geschworenen stimmten mit sechs zu zwei Stimmen für schuldig. Verteidigung und Staatsanwaltschaft erbaten Bedenkzeit.": "Twenty years in prison for murder. The jury voted six to two to convict. Both the defence and the prosecution requested time to consider an appeal.",
  "Ob eine Seite Rechtsmittel einlegte und wann das Urteil rechtskräftig wurde, ist nicht belegt.": "It is unclear whether either side appealed or when the judgment became final.",
  "Der Mann war beim ersten Polizeibericht 56 Jahre alt, beim Prozess 57. Der ORF bestätigt die unbedingte Unterbringung. Die AÖF nennt Österreich nur als Vermutung.": "The man was 56 in the initial police report and 57 at trial. ORF confirms that the court ordered placement without suspension. AÖF lists Austria only as a possibility.",
  "Der Sachverständige hielt eine bedingte Unterbringung für möglich. Das Gericht ordnete wegen Zurechnungsunfähigkeit eine unbedingte Unterbringung an. Die Entscheidung war am 3. März 2021 noch nicht rechtskräftig.": "The expert considered a suspended placement possible. The court ordered placement without suspension because the man lacked criminal responsibility. The decision was not yet final on 3 March 2021.",
  "Das Bundesverwaltungsgericht dokumentiert im Beschluss vom 31. Oktober 2025 die Rechtskraft seit 15. September 2022 (W142 2120354-2, Punkt 2.10). Die Angaben gelten für beide Opfer in Favoriten.": "The Federal Administrative Court’s order of 31 October 2025 records that the judgment became final on 15 September 2022 (W142 2120354-2, section 2.10). It concerns both victims in Favoriten.",
  "Lebenslange Haft wegen zweifachen Mordes und versuchten Mordes. Das Urteil vom 4. Juli 2022 ist seit 15. September 2022 rechtskräftig.": "Life imprisonment for two murders and attempted murder. The judgment of 4 July 2022 became final on 15 September 2022.",
  "Lebenslange Haft, rechtskräftig seit 15. September 2022.": "Life imprisonment, final since 15 September 2022.",
  "Die Freundin kam laut Polizei später in die Wohnung der Ex-Frau. Die Berichte zur Polizeivernehmung nennen die Freundin mit 35 Jahren und die Ex-Frau mit 37 Jahren. Siehe auch 2021-20.": "According to police, the friend arrived at the former wife’s flat later. Reports on the police interview give the friend’s age as 35 and the former wife’s as 37. See also 2021-20.",
  "Die Polizei bestätigte der Tiroler Tageszeitung, dass der Verdächtige ein Flugticket in den Iran gekauft hatte. Die Reisedaten deuteten darauf hin, dass er die Reise antrat.": "Police confirmed to Tiroler Tageszeitung that the suspect had purchased a ticket to Iran. Travel records suggested that he took the flight.",
  "MeinBezirk und der Prozessbericht der Krone bestätigen den 25. März 2022 als Tag des Angriffs. Ein späterer ORF-Bericht nennt abweichend den 26. März. Die Frau starb am 2. April im Krankenhaus.": "MeinBezirk and the Krone trial report corroborate 25 March 2022 as the date of the assault. A later ORF report gives 26 March instead. The woman died in hospital on 2 April.",
  "Fünf Jahre unbedingte Haft wegen absichtlich schwerer Körperverletzung mit Todesfolge und versuchter Nötigung. Die Geschworenen verneinten einstimmig den Tötungsvorsatz. Das Urteil war zum Berichtszeitpunkt nicht rechtskräftig.": "Five years in prison without suspension for intentionally causing grievous bodily harm resulting in death and attempted coercion. The jury unanimously rejected intent to kill. The judgment was not yet final when reported.",
  "Die Beschwerde beim Oberlandesgericht betraf die Untersuchungshaft. Ob das spätere Urteil rechtskräftig wurde, ist nicht belegt.": "The complaint to the Higher Regional Court concerned pretrial detention. It remains unclear whether the subsequent judgment became final.",
  "Die Staatsanwaltschaft St. Pölten ordnete eine Obduktion an. Der Mann starb am 27. Februar 2024 im Krankenhaus. Der Polizei zufolge sollte der Abschiedsbrief noch auf Echtheit geprüft werden.": "The St. Pölten prosecutor ordered an autopsy. The man died in hospital on 27 February 2024. Police said the authenticity of the farewell letter still had to be checked.",
  "Das Ergebnis der Prüfung des Briefs und ein ausdrückliches Verlangen der Frau sind nicht belegt.": "Neither the result of the examination of the letter nor an explicit request by the woman could be verified.",
  "Die Berichte vom 7. August nennen den vorangegangenen Sonntag als Sterbetag, also den 4. August 2024. Laut ORF war der Mann zu diesem Zeitpunkt weiterhin aufgrund der Entscheidung von 2019 untergebracht.": "Reports on 7 August identify the preceding Sunday, 4 August 2024, as the date of death. ORF reported that the man was still in institutional care under the 2019 order at that time.",
  "Der Angriff am Arbeitsplatz geschah am 7. Mai 2018. Die Frau war damals 32 und der Mann 30 Jahre alt. Sie starb nach sechs Jahren im Wachkoma mit 38 Jahren in einer Pflegeeinrichtung.": "The attack at work took place on 7 May 2018. The woman was then 32 and the man was 30. She died aged 38 in a care facility after six years in a vegetative state.",
  "Die Landespolizeidirektion bestätigte gegenüber MeinBezirk, dass die Frau im Krankenhaus und der Mann am Fundort starb. Die Polizei nannte eine Erkrankung beider als mögliche Erklärung.": "Regional police confirmed to MeinBezirk that the woman died in hospital and the man at the scene. Police cited illness affecting both as a possible explanation.",
  "Die Polizei fand das Paar am 16. Februar. Am 17. Februar berichtete sie von einem Abschiedsbrief und noch ausstehenden Spurenauswertungen. Eine Tötung auf Verlangen war eine Ermittlungshypothese.": "Police found the couple on 16 February. On 17 February they reported a farewell letter and outstanding forensic tests. A killing at the woman’s request was one line of inquiry.",
  "Ein Polizeisprecher nannte eine schwere Erkrankung des Mannes als möglichen Hintergrund.": "A police spokesperson cited a serious illness of the man as a possible factor.",
  "Ob die Frau ausdrücklich um ihre Tötung gebeten hatte und wie die Ermittlungen endeten, ist nicht belegt.": "It is unclear whether the woman explicitly asked to be killed or how the investigation concluded.",
  "Der Freispruch vom Mordvorwurf ist rechtskräftig. Die Berufung betraf nur die Strafe für einen gesonderten Versicherungsbetrugsversuch. MeinBezirk und oe24 verorten das Wohnhaus in Kirchstetten.": "The acquittal on the murder charge is final. The appeal concerned only the penalty for a separate attempt at insurance fraud. MeinBezirk and oe24 locate the home in Kirchstetten.",
  "Zum Sterbeort nennt oe24 Sichelbach, laut Gemeinde ein Teil von Kirchstetten. Die Krone nennt Böheimkirchen. Im Archiv bleibt der Bezirk St. Pölten als gesicherte Ortsangabe.": "For the place of death, oe24 names Sichelbach, which the municipality lists as part of Kirchstetten. Krone reports Böheimkirchen. The archive retains the confirmed district of St. Pölten.",
  "Die Geschworenen verneinten auch die Frage nach Mitwirkung an der Selbsttötung. Der Betrugsversuch betraf einen Fahrzeugschaden im Juni 2025. Der ORF bestätigt den Bezirk St. Pölten.": "The jury also rejected the alternative charge of assisting suicide. The attempted fraud concerned a vehicle damage claim in June 2025. ORF confirms the district of St. Pölten.",
  "Laut MeinBezirk verständigte der Rettungsdienst die Polizei, als niemand auf das Läuten öffnete. Die Polizei ging nach ersten Ermittlungen davon aus, dass der 85-Jährige seine 83-jährige Ehefrau und dann sich selbst erschossen hatte.": "According to MeinBezirk, the ambulance crew alerted police when no one answered the door. Police initially believed the 85-year-old had shot his 83-year-old wife and then himself.",
  "Der ORF nennt den österreichischen Staatsbürger im Jänner mit 47 Jahren und beim Prozess im Oktober mit 48 Jahren. Nach dem Urteil meldete die Verteidigung Nichtigkeitsbeschwerde und Berufung an.": "ORF reported that the Austrian national was 47 in January and 48 at trial in October. After the judgment the defence filed a nullity appeal and a sentencing appeal.",
  "Erstinstanzlich lebenslange Haft wegen Mordes. Die Verteidigung meldete Rechtsmittel an.": "Life imprisonment for murder at first instance. The defence filed appeals.",
  "Der 47-Jährige meldete Nichtigkeitsbeschwerde und Berufung an. Die Staatsanwaltschaft gab zunächst keine Erklärung ab. Auch der Freispruch des Mitangeklagten war laut Prozessbericht noch nicht rechtskräftig.": "The 47-year-old filed a nullity appeal and a sentencing appeal. The prosecution made no immediate statement. According to the trial report, the co-defendant’s acquittal was not yet final either.",
  "Der Ausgang der Rechtsmittel des 47-Jährigen und die spätere Rechtskraft des Freispruchs sind nicht belegt.": "The outcome of the 47-year-old’s appeals and whether the acquittal became final could not be verified.",
  "Der ORF und der Kurier nennen die Frau mit 28 Jahren und den Hauptbeschuldigten mit 27. Die Eltern fanden die Frau am 14. Mai. Laut ersten Ermittlungen dürfte die Tat um diesen Tag geschehen sein.": "ORF and Kurier put the woman’s age at 28 and the main suspect’s at 27. Her parents found her on 14 May. Initial findings place the killing around that date.",
  "Die AÖF führt die Frau mit 27 Jahren. Ein genauer Tatzeitpunkt und ein Verfahrensabschluss sind nicht belegt.": "AÖF lists the woman as 27. Neither the precise time of the killing nor the outcome of proceedings could be verified.",
  "Kirchstetten": "Kirchstetten"
});
})(window);
