/* Sprachumschalter DE/EN/AR/HE. Strategie: Sprache in localStorage, Wechsel = Reload,
   statisches HTML via [data-i18n], JS-Texte via t(). AR/HE schalten das Dokument auf RTL
   (Charts bleiben LTR). Analyse-Fliesstexte sind v1 nur Deutsch — Banner weist darauf hin. */
(function () {
  const LANGS = ["de", "en", "ar", "he"];
  // Sprache: ?lang= (teilbar) → localStorage "lang" (gilt für alle biest.com-Dossiers) → Browsersprache
  const LANG = (function () {
    let p = null, s = null;
    try { p = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    if (p && LANGS.includes(p)) { try { localStorage.setItem("lang", p); } catch (e) {} return p; }
    try { s = localStorage.getItem("lang"); } catch (e) {}
    if (s && LANGS.includes(s)) return s;
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (const l of list) { const c = String(l).slice(0, 2).toLowerCase(); if (LANGS.includes(c)) return c; }
    return "en";
  })();
  const RTL = LANG === "ar" || LANG === "he";
  document.documentElement.lang = LANG;
  document.documentElement.dir = RTL ? "rtl" : "ltr";

  const D = {
    // Hero & Chrome
    "hero.kicker":  { de: "biest.com · Statistikprojekt", en: "biest.com · statistics project", ar: "biest.com · مشروع إحصائي", he: "biest.com · פרויקט סטטיסטי" },
    "hero.title":   { de: "Gaza: Bilde dir dein Urteil", en: "Gaza: Make Up Your Mind", ar: "غزة: كوّن رأيك بنفسك", he: "עזה: גבשו עמדה בעצמכם" },
    "hero.sub":     { de: "Die Opferliste des Gesundheitsministeriums in Gaza, konsolidiert von Iraq Body Count — namentlich, mit ID, Geburtsdatum, Alter und Geschlecht. Hier wird sie nicht nur gezeigt, sondern geprüft: auf Plausibilität, Lücken und die Streitfragen der Statistik.",
                      en: "The Gaza Health Ministry's casualty list, consolidated by Iraq Body Count — every name with ID, birth date, age and sex. Here it is not just displayed but stress-tested: for plausibility, gaps, and the statistical disputes.",
                      ar: "قائمة قتلى وزارة الصحة في غزة، موحّدة عبر Iraq Body Count — بالأسماء مع الهوية وتاريخ الميلاد والعمر والجنس. هنا لا تُعرض فحسب، بل تُفحص: المعقولية والثغرات والخلافات الإحصائية.",
                      he: "רשימת ההרוגים של משרד הבריאות בעזה, מאוחדת בידי Iraq Body Count — שמית, עם ת\"ז, תאריך לידה, גיל ומין. כאן היא לא רק מוצגת אלא נבחנת: סבירות, פערים והמחלוקות הסטטיסטיות." },
    "hero.banner":  { de: "", en: "Fully translated — only press headlines stay in their original language (quotes are not translated).",
                      ar: "الصفحة مترجمة بالكامل — عناوين الصحف فقط تبقى بلغتها الأصلية (الاقتباسات لا تُترجم).",
                      he: "העמוד מתורגם במלואו — רק כותרות העיתונות נותרות בשפת המקור (ציטוטים אינם מתורגמים)." },
    "fam.page.kicker": { de: "biest.com · Gaza-Daten", en: "biest.com · Gaza data", ar: "biest.com · بيانات غزة", he: "biest.com · נתוני עזה" },
    "fam.page.title": { de: "Gaza: Familien & Namenssuche", en: "Gaza: Families & Name Search", ar: "غزة: العائلات والبحث بالأسماء", he: "עזה: משפחות וחיפוש שמות" },
    "fam.page.sub": { de: "Familiennamen in der namentlichen Opferliste — durchsuchbar und vergleichbar nach Todesfällen, Männern, Frauen, Minderjährigen, Geschwistergruppen und dokumentierten Personen.", en: "Family names in the named casualty list — searchable and comparable by deaths, men, women, minors, sibling groups, and documented people.", ar: "أسماء العائلات في قائمة القتلى بالأسماء — قابلة للبحث والمقارنة حسب القتلى والرجال والنساء والقاصرين ومجموعات الأشقاء والشخصيات الموثقة.", he: "שמות המשפחה ברשימת ההרוגים השמית — ניתנים לחיפוש ולהשוואה לפי הרוגים, גברים, נשים, קטינים, קבוצות אחים ואנשים מתועדים." },
    "fam.page.teaser": { de: "Die ausführliche Familienanalyse mit Namenssuche, Biografien, Geschlechterverhältnis und sortierbarer Tabelle hat jetzt eine eigene Seite.", en: "The detailed family analysis — name search, biographies, sex ratio, and sortable table — now has its own page.", ar: "أصبح لتحليل العائلات المفصل — البحث بالأسماء والسير ونسبة الرجال إلى النساء والجدول القابل للترتيب — صفحة مستقلة.", he: "לניתוח המשפחות המפורט — חיפוש שמות, ביוגרפיות, יחס גברים לנשים וטבלה ניתנת למיון — יש כעת עמוד נפרד." },
    "fam.page.open": { de: "Familienanalyse öffnen →", en: "Open family analysis →", ar: "فتح تحليل العائلات ←", he: "פתיחת ניתוח המשפחות ←" },
    "fam.page.back": { de: "← Zur Gaza-Hauptanalyse", en: "← Back to the main Gaza analysis", ar: "العودة إلى تحليل غزة الرئيسي →", he: "חזרה לניתוח הראשי של עזה →" },
    // Navigation
    "nav.page.deaths":   { de: "Tote in Gaza", en: "Deaths in Gaza", ar: "القتلى في غزة", he: "הרוגים בעזה" },
    "nav.page.families": { de: "Familien", en: "Families", ar: "العائلات", he: "משפחות" },
    "nav.pyr":      { de: "Pyramide", en: "Pyramid", ar: "الهرم العمري", he: "פירמידה" },
    "nav.komb":     { de: "Kombattanten-Abzug", en: "Combatant deduction", ar: "خصم المقاتلين", he: "ניכוי לוחמים" },
    "nav.zeit":     { de: "Zeitverlauf & Presse", en: "Timeline & press", ar: "الزمن والصحافة", he: "ציר זמן ועיתונות" },
    "nav.c1":       { de: "Säuglinge", en: "Infants", ar: "الرضّع", he: "תינוקות" },
    "nav.c2":       { de: "Jungen ab 12", en: "Boys from 12", ar: "فتيان 12+", he: "נערים מגיל 12" },
    "nav.c3":       { de: "Natürliche Tote", en: "Natural deaths", ar: "وفيات طبيعية", he: "תמותה טבעית" },
    "nav.eigen":    { de: "Eigene Seite", en: "Own side", ar: "نيران داخلية", he: "מהצד שלהם" },
    "nav.rechner":  { de: "Rechner", en: "Calculator", ar: "الحاسبة", he: "מחשבון" },
    "nav.fam":      { de: "Familien & Suche", en: "Families & search", ar: "العائلات والبحث", he: "משפחות וחיפוש" },
    "nav.meth":     { de: "Methodik", en: "Methods", ar: "المنهجية", he: "מתודולוגיה" },
    // Sektions-Ueberschriften
    "h.pyr":     { de: "Wer starb: die Alterspyramide", en: "Who died: the age pyramid", ar: "من قُتل: الهرم العمري", he: "מי נהרג: פירמידת הגילאים" },
    "h.komb":    { de: "Der Kombattanten-Abzug", en: "The combatant deduction", ar: "خصم المقاتلين", he: "ניכוי הלוחמים" },
    "h.zeit":    { de: "Der Verlauf: Woche für Woche", en: "The course: week by week", ar: "المسار أسبوعاً بأسبوع", he: "המהלך: שבוע אחר שבוע" },
    "h.c1":      { de: "Skeptiker-Check 1: Die Säuglinge", en: "Skeptic check 1: the infants", ar: "فحص المتشككين 1: الرضّع", he: "בדיקת ספקנות 1: התינוקות" },
    "h.c2":      { de: "Skeptiker-Check 2: Jungen ab 12", en: "Skeptic check 2: boys from age 12", ar: "فحص المتشككين 2: الفتيان من 12", he: "בדיקת ספקנות 2: נערים מגיל 12" },
    "h.c3":      { de: "Skeptiker-Check 3: Natürliche Tote", en: "Skeptic check 3: natural deaths", ar: "فحص المتشككين 3: الوفيات الطبيعية", he: "בדיקת ספקנות 3: תמותה טבעית" },
    "h.eigen":   { de: "Getötet durch die eigene Seite", en: "Killed by their own side", ar: "قتلى بنيران الجانب الفلسطيني", he: "נהרגו בידי הצד שלהם" },
    "h.rechner": { de: "Der Rechner: deine Schätzung der zivilen Opfer", en: "The calculator: your estimate of civilian deaths", ar: "الحاسبة: تقديرك للضحايا المدنيين", he: "המחשבון: ההערכה שלך להרוגים אזרחיים" },
    "h.fam":     { de: "Familien & Suche", en: "Families & search", ar: "العائلات والبحث", he: "משפחות וחיפוש" },
    "h.meth":    { de: "Methodik & Quellen", en: "Methods & sources", ar: "المنهجية والمصادر", he: "מתודולוגיה ומקורות" },
    // Teilen
    "share.page":     { de: "Seite teilen", en: "Share this page", ar: "مشاركة الصفحة", he: "שיתוף העמוד" },
    "share.estimate": { de: "Deine Einschätzung teilen", en: "Share your estimate", ar: "شارك تقديرك", he: "שתפו את ההערכה שלכם" },
    "share.copied":   { de: "✓ Link kopiert", en: "✓ Link copied", ar: "✓ تم نسخ الرابط", he: "✓ הקישור הועתק" },
    "share.text.page": { de: "Gaza: Bilde dir dein Urteil — die Opferliste, statistisch geprüft. Alterspyramide, Kombattanten-Abzug, eigener Rechner.",
                         en: "Gaza: Make Up Your Mind — the casualty list, statistically examined. Age pyramid, combatant deduction, your own calculator.",
                         ar: "غزة: كوّن رأيك بنفسك — قائمة القتلى مفحوصة إحصائياً. هرم عمري وخصم المقاتلين وحاسبة خاصة بك.",
                         he: "עזה: גבשו עמדה בעצמכם — רשימת ההרוגים בבחינה סטטיסטית. פירמידת גילאים, ניכוי לוחמים ומחשבון משלכם." },
    "share.text.estimate": { de: "Meine Einschätzung: {0} zivile Opfer israelischer Gewalt (Verhältnis 1 : {1}). Prüf die Daten und rechne selbst:",
                             en: "My estimate: {0} civilian victims of Israeli violence (ratio 1 : {1}). Check the data and run your own numbers:",
                             ar: "تقديري: {0} ضحية مدنية للعنف الإسرائيلي (النسبة 1 : {1}). افحص البيانات واحسب بنفسك:",
                             he: "ההערכה שלי: {0} קורבנות אזרחיים של אלימות ישראלית (יחס 1 : {1}). בדקו את הנתונים וחשבו בעצמכם:" },
    // KPIs
    "kpi.total":   { de: "Getötete gesamt (MoH)", en: "Total killed (MoH)", ar: "إجمالي القتلى (وزارة الصحة)", he: "סה\"כ הרוגים (משרד הבריאות)" },
    "kpi.named":   { de: "davon namentlich erfasst", en: "of them named", ar: "منهم مسجّلون بالاسم", he: "מתוכם מזוהים בשם" },
    "kpi.children":{ de: "Minderjährige (unter 18) in der Liste", en: "minors (under 18) in the list", ar: "قاصرون (دون 18) في القائمة", he: "קטינים (מתחת ל-18) ברשימה" },
    "kpi.women":   { de: "Frauen (ab 18) in der Liste", en: "women (18+) in the list", ar: "نساء (18 فأكثر) في القائمة", he: "נשים (18+) ברשימה" },
    "kpi.injured": { de: "Verletzte", en: "injured", ar: "جرحى", he: "פצועים" },
    "kpi.famine":  { de: "registrierte Hungertote (Stand {0})", en: "registered starvation deaths (as of {0})", ar: "وفيات جوع مسجّلة (حتى {0})", he: "מתי רעב רשומים (נכון ל{0})" },
    // Abzeichen
    "b.fighter":  { de: "dokumentierte Kämpfer/Kommandeure", en: "documented fighters/commanders", ar: "مقاتلون/قادة موثّقون", he: "לוחמים/מפקדים מתועדים" },
    "b.press":    { de: "getötete Journalisten", en: "journalists killed", ar: "صحفيون قُتلوا", he: "עיתונאים שנהרגו" },
    "b.medic":    { de: "getötete Gesundheitsarbeiter", en: "health workers killed", ar: "عاملون صحيون قُتلوا", he: "אנשי רפואה שנהרגו" },
    "b.prisoner": { de: "Austausch-Häftling", en: "prisoner freed in exchange", ar: "أسير محرّر في صفقة", he: "אסיר ששוחרר בעסקה" },
    "b.official": { de: "Hamas-Funktionär", en: "Hamas official", ar: "مسؤول في حماس", he: "בכיר חמאס" },
    "b.victims":  { de: "bekannter Zivilopfer-Fall", en: "known civilian-victim case", ar: "حالة ضحايا مدنيين معروفة", he: "מקרה ידוע של קורבנות אזרחיים" },
    "b.media":    { de: "Medien / Fotojournalismus", en: "media / photojournalism", ar: "إعلام / صحافة مصورة", he: "תקשורת / צילום עיתונאי" },
    "b.culture":  { de: "Kunst / Literatur", en: "arts / literature", ar: "فن / أدب", he: "אמנות / ספרות" },
    "b.activist": { de: "Zivilgesellschaft / Aktivismus", en: "civil society / activism", ar: "مجتمع مدني / نشاط", he: "חברה אזרחית / אקטיביזם" },
    "b.diplomat": { de: "Politik / Diplomatie", en: "politics / diplomacy", ar: "سياسة / دبلوماسية", he: "פוליטיקה / דיפלומטיה" },
    "b.aid":      { de: "humanitäre Hilfe", en: "humanitarian aid", ar: "مساعدات إنسانية", he: "סיוע הומניטרי" },
    "b.academic": { de: "Wissenschaft / Bildung", en: "academia / education", ar: "بحث / تعليم", he: "מחקר / חינוך" },
    "b.sport":    { de: "Sport", en: "sport", ar: "رياضة", he: "ספורט" },
    "b.westbank": { de: "nicht Gaza: Judäa & Samaria (J&S)", en: "not Gaza: West Bank (J&S)", ar: "ليس غزة: الضفة الغربية", he: "לא עזה: יהודה ושומרון" },
    "b.abroad":   { de: "nicht Gaza: international / Exil", en: "not Gaza: international / exile", ar: "ليس غزة: دولي / منفى", he: "לא עזה: בינלאומי / גלות" },
    "fam.js.note":{ de: "Diese Familie kommt in der Gaza-Opferliste nicht vor — geführt wird sie hier mit dokumentierten Personen, die nicht in Gaza lebten, sondern in Judäa & Samaria (Westjordanland) oder international im Exil.",
                    en: "This family does not appear in the Gaza casualty list — it is listed here with documented persons who did not live in Gaza but in the West Bank (Judea & Samaria) or in exile abroad.",
                    ar: "هذه العائلة غير واردة في قائمة ضحايا غزة — تُدرج هنا مع أشخاص موثقين لم يعيشوا في غزة بل في الضفة الغربية أو في المنفى.",
                    he: "משפחה זו אינה מופיעה ברשימת ההרוגים בעזה — היא מוצגת כאן עם אנשים מתועדים שלא התגוררו בעזה אלא ביהודה ושומרון או בגלות." },
    // Kombattanten-Szenarien
    "sc.none":      { de: "Ohne Abzug", en: "No deduction", ar: "بدون خصم", he: "ללא ניכוי" },
    "sc.none.s":    { de: "Liste, wie veröffentlicht", en: "list as published", ar: "القائمة كما نُشرت", he: "הרשימה כפי שפורסמה" },
    "sc.hamas":     { de: "6.000 — Hamas-Eigenangabe", en: "6,000 — Hamas's own figure", ar: "6,000 — رقم حماس نفسها", he: "6,000 — הנתון של חמאס עצמה" },
    "sc.hamas.s":   { de: "Feb 2024, sicher veraltet", en: "Feb 2024, certainly outdated", ar: "شباط 2024، قديم بالتأكيد", he: "פבר׳ 2024, ודאי מיושן" },
    "sc.intel":     { de: "8.900 — geleakte IDF-Intel-DB", en: "8,900 — leaked IDF intel database", ar: "8,900 — قاعدة استخبارات الجيش المسرّبة", he: "8,900 — מאגר המודיעין שהודלף" },
    "sc.intel.s":   { de: "namentlich, Stand Mai 2025 (Guardian/+972)", en: "named, as of May 2025 (Guardian/+972)", ar: "بالأسماء، حتى أيار 2025", he: "שמי, נכון למאי 2025" },
    "sc.idf":       { de: "{0}+ — IDF öffentlich", en: "{0}+ — IDF public claim", ar: "+{0} — إعلان الجيش الإسرائيلي", he: "{0}+ — הצהרת צה\"ל הפומבית" },
    "sc.idf.s":     { de: "Angabe zum 3. Jahrestag, Okt 2026", en: "stated at the three-year mark, Oct 2026", ar: "في الذكرى الثالثة للحرب، تشرين الأول 2026", he: "בציון שלוש שנים למלחמה, אוק׳ 2026" },
    // Blaettern zwischen den Ereignissen der Zeitleiste
    "ev.prev":      { de: "← früher", en: "← earlier", ar: "← أقدم", he: "← מוקדם יותר" },
    "ev.next":      { de: "später →", en: "later →", ar: "أحدث →", he: "מאוחר יותר →" },
    // Kombattanten-Statistik
    "cs.deducted":  { de: "als Kombattanten abgezogen", en: "deducted as combatants", ar: "خُصموا كمقاتلين", he: "נוכו כלוחמים" },
    "cs.remaining": { de: "verbleibende Tote (implizite Zivilisten)", en: "remaining dead (implied civilians)", ar: "القتلى المتبقون (مدنيون ضمناً)", he: "הרוגים נותרים (אזרחים במשתמע)" },
    "cs.share":     { de: "Kombattanten-Anteil an allen Toten", en: "combatant share of all dead", ar: "نسبة المقاتلين من الإجمالي", he: "שיעור הלוחמים מכלל ההרוגים" },
    "cs.per":       { de: "Zivilisten je Kombattant", en: "civilians per combatant", ar: "مدنيون لكل مقاتل", he: "אזרחים לכל לוחם" },
    // Tabellen
    "col.family": { de: "Familie", en: "Family", ar: "العائلة", he: "משפחה" },
    "col.badges": { de: "Abzeichen", en: "Badges", ar: "الشارات", he: "תגים" },
    "col.dead":   { de: "Tote", en: "Dead", ar: "القتلى", he: "הרוגים" },
    "col.avgdiff": { de: "± zum Ø", en: "± vs avg.", ar: "± عن المتوسط", he: "± מהממוצע" },
    "col.avgdiff.tip": { de: "Abweichung vom Durchschnitt: {0} Tote je Familienname", en: "Difference from the average: {0} deaths per family name", ar: "الفرق عن المتوسط: {0} قتيلاً لكل اسم عائلة", he: "הפרש מהממוצע: {0} הרוגים לכל שם משפחה" },
    "col.avgdiff.cell": { de: "{0} Tote − Ø {1} = {2}; {3}× des Durchschnitts", en: "{0} deaths − avg. {1} = {2}; {3}× the average", ar: "{0} قتيلاً − المتوسط {1} = {2}؛ {3}× المتوسط", he: "{0} הרוגים − ממוצע {1} = {2}; פי {3} מהממוצע" },
    "col.men": { de: "Männlich", en: "Male", ar: "ذكور", he: "זכרים" },
    "col.women": { de: "Weiblich", en: "Female", ar: "إناث", he: "נקבות" },
    "col.sexratio": { de: "M : F", en: "M : F", ar: "ذ : أ", he: "ג : נ" },
    "col.sexratio.tip": { de: "Männlich zu weiblich, alle Altersgruppen", en: "Male to female, all ages", ar: "الذكور إلى الإناث لكل الأعمار", he: "זכרים לנקבות בכל הגילים" },
    "col.sexratio.cell": { de: "{0} männlich zu {1} weiblich", en: "{0} male to {1} female", ar: "{0} ذكور إلى {1} إناث", he: "{0} זכרים לעומת {1} נקבות" },
    "col.sib":    { de: "Geschwister-Gruppen", en: "Sibling groups", ar: "مجموعات الأشقاء", he: "קבוצות אחים" },
    "fam.avg.note": { de: "Ø aller {0} Familiennamen in der Liste: {1} Tote. „± zum Ø“ zeigt die absolute Abweichung.", en: "Average across all {0} family names in the list: {1} deaths. “± vs avg.” shows the absolute difference.", ar: "متوسط جميع أسماء العائلات البالغ عددها {0} في القائمة: {1} قتيلاً. يعرض عمود «± عن المتوسط» الفرق المطلق.", he: "הממוצע בכל {0} שמות המשפחה ברשימה: {1} הרוגים. העמודה „± מהממוצע” מציגה את ההפרש המוחלט." },
    "fam.ratio.note": { de: "M : F umfasst alle Altersgruppen einschließlich der Minderjährigen.", en: "M : F includes all ages including minors.", ar: "تشمل النسبة كل الأعمار بما فيها القاصرون.", he: "היחס כולל את כל הגילים, גם קטינים." },
    // Familien-Zeile
    "fam.meta": { de: "{0} Tote · {1} männlich · {2} weiblich · davon insgesamt {3} unter 18", en: "{0} deaths · {1} male · {2} female · {3} under 18 in total",
                  ar: "{0} قتلى · {1} ذكور · {2} إناث · منهم {3} دون 18", he: "{0} הרוגים · {1} זכרים · {2} נקבות · מתוכם {3} מתחת לגיל 18" },
    "fam.sib":  { de: "· {0} Geschwister-Gruppen (größte: {1})", en: "· {0} sibling groups (largest: {1})",
                  ar: "· {0} مجموعات أشقاء (الأكبر: {1})", he: "· {0} קבוצות אחים (הגדולה: {1})" },
    // Presse-Panel
    "press.inst":  { de: "INSTITUTIONEN / AGENTUREN", en: "INSTITUTIONS / AGENCIES", ar: "مؤسسات / وكالات", he: "מוסדות / סוכנויות" },
    "press.empty": { de: "— noch keine Schlagzeile erfasst", en: "— no headline captured yet", ar: "— لا عناوين بعد", he: "— אין עדיין כותרת" },
    // Eigene-Seite-Kacheln
    "own.1": { de: "Tote durch intra-palästinensische Gewalt (ACLED, seit Okt 23)", en: "killed in intra-Palestinian violence (ACLED, since Oct 23)", ar: "قتلى العنف الفلسطيني الداخلي (ACLED)", he: "הרוגי אלימות פנים-פלסטינית (ACLED)" },
    "own.2": { de: "dokumentierte Gewalt-Vorfälle, ~70 % nach März 2025", en: "documented incidents, ~70% after March 2025", ar: "حوادث موثّقة، ~70% بعد آذار 2025", he: "תקריות מתועדות, ~70% אחרי מרץ 2025" },
    "own.3": { de: "Tote allein im Nov 2025 (Hamas-Kampagne gegen Clans)", en: "killed in Nov 2025 alone (Hamas campaign against clans)", ar: "قتلى تشرين الثاني 2025 وحده (حملة ضد العشائر)", he: "הרוגים בנוב׳ 2025 לבדו (מבצע נגד חמולות)" },
    "own.4": { de: "öffentliche Hinrichtungen Sep–Okt 2025", en: "public executions Sep–Oct 2025", ar: "إعدامات علنية أيلول–تشرين الأول 2025", he: "הוצאות להורג פומביות ספט׳–אוק׳ 2025" },
    "own.5": { de: "Tote der Al-Ahli-Explosion (laut US-Intel PIJ-Fehlrakete)", en: "Al-Ahli blast deaths (per US intel a PIJ misfire)", ar: "قتلى انفجار الأهلي (صاروخ فاشل للجهاد وفق أمريكا)", he: "הרוגי פיצוץ אל-אהלי (רקטת גא\"פ כושלת לפי ארה\"ב)" },
    "own.6": { de: "im eigenen Gebiet eingeschlagene Raketen bis Ende 2023", en: "rockets that fell inside Gaza by end of 2023", ar: "صواريخ سقطت داخل غزة حتى نهاية 2023", he: "רקטות שנפלו בתוך עזה עד סוף 2023" },
    // Saeuglings-Kacheln
    "inf.1": { de: "Unter-1-Jährige in der Liste", en: "under-1-year-olds in the list", ar: "دون سنة واحدة في القائمة", he: "מתחת לגיל שנה ברשימה" },
    "inf.2": { de: "davon vor dem 7.10.23 geboren", en: "of them born before Oct 7, 2023", ar: "منهم وُلدوا قبل 7.10.23", he: "מתוכם נולדו לפני 7.10.23" },
    "inf.3": { de: "davon ab 7.10.2023 geboren", en: "of them born from 7 Oct 2023", ar: "منهم مواليد من 7 أكتوبر 2023", he: "מהם נולדו מ־7.10.2023" },
    "inf.4": { de: "erwartete natürliche Säuglingstote im Zeitraum*", en: "expected natural infant deaths in the period*", ar: "وفيات الرضّع الطبيعية المتوقعة*", he: "תמותת תינוקות טבעית צפויה בתקופה*" },
  };

  window.LANG = LANG;
  window.LOCALE = { de: "de-DE", en: "en-GB", ar: "ar", he: "he-IL" }[LANG];
  // Arabisch wie im Fliesstext der Seite: westliche Ziffern mit Komma als Tausendertrenner (74,933) und,
  // fuer ausgeschriebene Daten, levantinische Monatsnamen (تشرين الثاني statt نوفمبر).
  window.NUMLOC = { de: "de-DE", en: "en-GB", ar: "ar-PS-u-nu-latn", he: "he-IL" }[LANG];
  window.DATELOC = LANG === "ar" ? "ar-PS-u-nu-latn" : window.LOCALE;
  window.t = function (k) {
    const e = D[k] || (window.I18N_EXTRA || {})[k];
    let s = e ? (e[LANG] != null ? e[LANG] : e.de) : k;
    for (let i = 1; i < arguments.length; i++) s = s.replaceAll("{" + (i - 1) + "}", arguments[i]);
    return s;
  };
  window.setLang = function (l) {
    if (!LANGS.includes(l)) return;
    try { localStorage.setItem("lang", l); } catch (e) {}
    const u = new URL(location.href);
    u.searchParams.set("lang", l);
    location.href = u.toString();
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const v = window.t(el.dataset.i18n);
      if (v && v !== el.dataset.i18n) el.textContent = v;
    });
    // Sektions-Ueberschriften + Navigation + Hero per ID-Zuordnung (kein data-i18n im HTML noetig)
    if (LANG !== "de") {
      const SEC = { pyramide: "h.pyr", kombattanten: "h.komb", zeit: "h.zeit", check1: "h.c1", check2: "h.c2",
                    check3: "h.c3", eigen: "h.eigen", rechner: "h.rechner", familien: "h.fam", methodik: "h.meth",
                    revision: "h.rev" };   // h.rev / nav.rev kommen aus revision.js
      const NAV = { "h.pyr": "nav.pyr", "h.komb": "nav.komb", "h.zeit": "nav.zeit", "h.c1": "nav.c1", "h.c2": "nav.c2",
                    "h.c3": "nav.c3", "h.eigen": "nav.eigen", "h.rechner": "nav.rechner", "h.fam": "nav.fam", "h.meth": "nav.meth",
                    "h.rev": "nav.rev" };
      for (const [id, k] of Object.entries(SEC)) {
        const h = document.querySelector(`#${id} > h2`);
        if (h) h.textContent = window.t(k);
        const a = document.querySelector(`.toc a[href="#${id}"]`);
        if (a) a.textContent = window.t(NAV[k]);
      }
      const q = (s, k) => { const el = document.querySelector(s); if (el) el.textContent = window.t(k); };
      const familyPage = document.body.dataset.page === "families";
      q(".hero .kicker", familyPage ? "fam.page.kicker" : "hero.kicker");
      q(".hero h1", familyPage ? "fam.page.title" : "hero.title");
      q(".hero .sub", familyPage ? "fam.page.sub" : "hero.sub");
      document.title = window.t(familyPage ? "fam.page.title" : "hero.title") + " — biest.com";
      // Fliesstext-Uebersetzungen (content.js): Selektor mit @Index-Unterstuetzung, ">" = direktes Kind
      const q1 = sel => {
        let ctx = [document], direct = false;
        for (const tok of sel.split(/\s+/)) {
          if (tok === ">") { direct = true; continue; }
          const [css, idx] = tok.split("@");
          const next = [];
          for (const c of ctx) next.push(...c.querySelectorAll(direct ? ":scope > " + css : css));
          ctx = idx !== undefined ? [next[+idx]].filter(Boolean) : next;
          direct = false;
        }
        return ctx[0];
      };
      (window.I18N_CONTENT || []).forEach(([sel, tr]) => {
        const el = q1(sel);
        if (el && tr[LANG]) el.innerHTML = tr[LANG];
      });
      (window.I18N_ATTR || []).forEach(([sel, attr, tr]) => {
        const el = q1(sel);
        if (el && tr[LANG]) el.setAttribute(attr, tr[LANG]);
      });
      document.querySelectorAll(".tbl summary").forEach(s => { s.textContent = window.t("ui.tableview"); });
    }
    // Banner (nur nicht-deutsch)
    if (LANG !== "de") {
      const b = document.createElement("p");
      b.className = "langbanner";
      b.textContent = window.t("hero.banner");
      document.querySelector(".hero .sub")?.after(b);
    }
    // Umschalter in der Sticky-Nav
    const sw = document.createElement("div");
    sw.className = "langswitch";
    sw.innerHTML = LANGS.map(l =>
      `<button data-l="${l}"${l === LANG ? ' class="active"' : ""}>${{ de: "DE", en: "EN", ar: "عربي", he: "עברית" }[l]}</button>`).join("");
    sw.addEventListener("click", e => { const b = e.target.closest("button"); if (b) window.setLang(b.dataset.l); });
    (document.getElementById("langSlot") || document.querySelector(".toc"))?.appendChild(sw);
    // Signal fuer Module, die auf die fertige Content-Ersetzung warten (z.B. Share-Restore)
    window.__i18nDone = true;
    document.dispatchEvent(new CustomEvent("i18n-done"));
  });
})();
