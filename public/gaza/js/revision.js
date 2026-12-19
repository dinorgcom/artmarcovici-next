/* Listen-Update: Abgleich der aktuellen Fassung der Namensliste mit der vorherigen und
   Zerlegung des Zuwachses der Tageszeitreihe. Daten: data/revision.json (build_revision.py).
   app.js ruft window.renderRevision(REV, helpers) auf, sobald alles geladen ist.
   Texte: [de, en, ar, he] — landen in I18N_EXTRA und sind damit ueber t() erreichbar. */
(function () {
  const SRC = {
    ibc: "https://iraqbodycount.substack.com/p/no-end-in-sight-to-the-killing",
    tfp: "https://data.techforpalestine.org/updates/killed-in-gaza-update-2026-12-19/",
    tfpDocs: "https://data.techforpalestine.org/docs/casualties-daily/",
    aj: "https://www.aljazeera.com/features/2026/11/15/gaza-families-bury-bodies-of-loved-ones-trapped-for-years-under-rubble",
    doi: "https://doi.org/10.5281/zenodo.25326556",
  };
  const L = {
    "h.rev": ["Das Listen-Update: was die neue Fassung ändert", "The list update: what the new release changes", "تحديث القائمة: ما الذي غيّره الإصدار الجديد", "עדכון הרשימה: מה שינתה המהדורה החדשה"],
    "nav.rev": ["Listen-Update", "List update", "تحديث القائمة", "עדכון הרשימה"],
    "rev.news": [
      `<b>Neu · {0}:</b> Die {1}. Fassung der Namensliste ist da — {2} Namen aufgenommen, {3} gestrichen. <a href="#revision">Was sich geändert hat →</a>`,
      `<b>New · {0}:</b> release {1} of the name list is out — {2} names added, {3} removed. <a href="#revision">What changed →</a>`,
      `<b>جديد · {0}:</b> صدر الإصدار {1} من قائمة الأسماء — أُضيف {2} اسماً وحُذف {3}. <a href="#revision">ما الذي تغيّر ←</a>`,
      `<b>חדש · {0}:</b> פורסמה מהדורה {1} של רשימת השמות — נוספו {2} שמות, הוסרו {3}. <a href="#revision">מה השתנה ←</a>`],
    "rev.lede": [
      `Am {0} haben Iraq Body Count und Tech for Palestine die {1}. Fassung der Namensliste veröffentlicht (Stand {2}): <strong>{3} Namen</strong>, {4} mehr als in der Fassung vom {5}. Hinter dem Netto-Zuwachs stecken zwei gegenläufige Bewegungen — Neuaufnahmen und Streichungen. Hier sind beide Name für Name nachgezählt.`,
      `On {0}, Iraq Body Count and Tech for Palestine published release {1} of the name list (as of {2}): <strong>{3} names</strong>, {4} more than in the release of {5}. Behind that net increase are two opposite movements — additions and removals. Both are recounted here, name by name.`,
      `في {0} نشرت Iraq Body Count و Tech for Palestine الإصدار {1} من قائمة الأسماء (حتى {2}): <strong>{3} اسماً</strong>، بزيادة {4} عن إصدار {5}. وراء هذه الزيادة الصافية حركتان متعاكستان — إضافات وحذف. وقد أُعيد هنا عدّهما اسماً اسماً.`,
      `ב-{0} פרסמו Iraq Body Count ו-Tech for Palestine את מהדורה {1} של רשימת השמות (נכון ל-{2}): <strong>{3} שמות</strong>, {4} יותר מבמהדורת {5}. מאחורי הגידול נטו עומדות שתי תנועות מנוגדות — הוספות והסרות. כאן נספרו שתיהן מחדש, שם אחר שם.`],
    "rev.s.added": [
      "neu aufgenommene Namen — {0} davon standen schon in früheren Fassungen und sind zurück",
      "names added — {0} of them had appeared in earlier releases and are back",
      "أسماء أُضيفت — {0} منها وردت في إصدارات سابقة وعادت",
      "שמות שנוספו — {0} מהם הופיעו במהדורות קודמות וחזרו"],
    "rev.s.removed": [
      "gestrichene Namen — {0} davon waren erst in der Vorfassung dazugekommen",
      "names removed — {0} of them had only been added in the previous release",
      "أسماء حُذفت — {0} منها أُضيفت في الإصدار السابق فقط",
      "שמות שהוסרו — {0} מהם נוספו רק במהדורה הקודמת"],
    "rev.s.net": ["Netto-Zuwachs der Liste", "net growth of the list", "صافي زيادة القائمة", "הגידול נטו ברשימה"],
    "rev.s.fixed": [
      "korrigierte Einträge — {0} bei Name, Alter oder Geschlecht, {1} bei der ID-Nummer",
      "corrected entries — {0} in name, age or sex, {1} in the ID number",
      "إدخالات صُحّحت — {0} في الاسم أو العمر أو الجنس، و{1} في رقم الهوية",
      "רשומות שתוקנו — {0} בשם, בגיל או במין, {1} במספר הזהות"],
    "rev.h.who": ["Wer dazukam, wer gestrichen wurde", "Who was added, who was removed", "من أُضيف ومن حُذف", "מי נוסף ומי הוסר"],
    "rev.who.note": [
      "Zusammensetzung nach Alter und Geschlecht — jede Zeile ergibt 100 %. Zwei Dinge fallen auf: Unter den Gestrichenen sind Männer zwischen 18 und 59 mit {0} % deutlich häufiger als in der Gesamtliste ({1} %). Und unter den Neuaufnahmen ist der Anteil der Über-60-Jährigen höher ({2} % gegenüber {3} %).",
      "Composition by age and sex — each row adds up to 100%. Two things stand out: among those removed, men aged 18 to 59 are clearly more frequent ({0}%) than in the full list ({1}%). And among the additions, the share of people over 60 is higher ({2}% versus {3}%).",
      "التركيب حسب العمر والجنس — كل صف يساوي 100%. أمران لافتان: بين المحذوفين يزيد الرجال بين 18 و59 عاماً بوضوح ({0}%) عن نسبتهم في القائمة كلها ({1}%). وبين المضافين ترتفع نسبة من تجاوزوا الستين ({2}% مقابل {3}%).",
      "ההרכב לפי גיל ומין — כל שורה מסתכמת ב-100%. שני דברים בולטים: בין מי שהוסרו, גברים בני 18 עד 59 שכיחים בבירור יותר ({0}%) מאשר ברשימה כולה ({1}%). ובין מי שנוספו, שיעור בני ה-60 ומעלה גבוה יותר ({2}% לעומת {3}%)."],
    "rev.g.kids": ["Minderjährige (unter 18)", "Minors (under 18)", "قاصرون (دون 18)", "קטינים (מתחת ל-18)"],
    "rev.g.women": ["Frauen 18–59", "Women 18–59", "نساء 18–59", "נשים 18–59"],
    "rev.g.men": ["Männer 18–59", "Men 18–59", "رجال 18–59", "גברים 18–59"],
    "rev.g.old": ["60 und älter", "60 and older", "60 فأكثر", "60 ומעלה"],
    "rev.r.list": ["Gesamtliste", "Full list", "القائمة كاملة", "הרשימה כולה"],
    "rev.r.added": ["neu aufgenommen", "added", "أُضيفوا", "נוספו"],
    "rev.r.removed": ["gestrichen", "removed", "حُذفوا", "הוסרו"],
    "rev.r.names": ["{0} Namen", "{0} names", "{0} اسماً", "{0} שמות"],
    "rev.c.group": ["Gruppe", "Group", "المجموعة", "קבוצה"],
    "rev.c.n": ["Namen", "Names", "الأسماء", "שמות"],
    "rev.c.male": ["männlich gesamt", "male overall", "ذكور إجمالاً", "זכרים בסך הכול"],
    "rev.c.median": ["Median-Alter", "Median age", "العمر الوسيط", "גיל חציוני"],
    "rev.h.growth": ["Woher der Zuwachs seit der Waffenruhe kommt", "Where the increase since the ceasefire comes from", "من أين جاءت الزيادة منذ الهدنة", "מאין מגיע הגידול מאז הפסקת האש"],
    "rev.growth.note": [
      "Seit dem {0} ist die offizielle Gesamtzahl um <strong>{1}</strong> gestiegen. Die Tageszeitreihe des Ministeriums weist aus, woraus dieser Zuwachs besteht: Nur {2} % davon sind Menschen, die in dieser Zeit getötet wurden — im Schnitt rund {3} pro Monat, trotz Waffenruhe. Der größte Teil sind frühere Todesfälle, die ein Justizkomitee erst nachträglich anerkannt hat.",
      "Since {0} the official total has risen by <strong>{1}</strong>. The ministry's daily series shows what that increase consists of: only {2}% are people killed during this period — about {3} a month on average, despite the ceasefire. Most are earlier deaths that a judicial committee recognised only after the fact.",
      "منذ {0} ارتفع الإجمالي الرسمي بمقدار <strong>{1}</strong>. وتُظهر السلسلة اليومية للوزارة ممّ تتكوّن هذه الزيادة: {2}% فقط هم من قُتلوا في هذه الفترة — نحو {3} شهرياً في المتوسط رغم الهدنة. وأغلبها وفيات سابقة اعتمدتها لجنة قضائية لاحقاً.",
      "מאז {0} עלה הסך הרשמי ב-<strong>{1}</strong>. הסדרה היומית של המשרד מראה ממה מורכב הגידול: רק {2}% הם אנשים שנהרגו בתקופה זו — כ-{3} בחודש בממוצע, למרות הפסקת האש. רובו מקרי מוות מוקדמים שוועדה שיפוטית הכירה בהם רק בדיעבד."],
    "rev.p.committee": ["nachträglich anerkannt (Justizkomitee)", "recognised retroactively (judicial committee)", "اعتُمدوا لاحقاً (لجنة قضائية)", "הוכרו בדיעבד (ועדה שיפוטית)"],
    "rev.p.new": ["in diesem Zeitraum getötet", "killed during this period", "قُتلوا في هذه الفترة", "נהרגו בתקופה זו"],
    "rev.p.recovered": ["geborgene Leichen", "bodies recovered", "جثامين انتُشلت", "גופות שחולצו"],
    "rev.p.succumbed": ["an Verletzungen gestorben", "died of their wounds", "توفوا متأثرين بجراحهم", "מתו מפצעיהם"],
    "rev.p.other": ["ohne Aufschlüsselung gemeldet", "reported without breakdown", "أُبلغ عنهم دون تفصيل", "דווחו ללא פירוט"],
    "rev.c.part": ["Bestandteil", "Component", "المكوّن", "רכיב"],
    "rev.c.count": ["Tote", "Deaths", "القتلى", "הרוגים"],
    "rev.c.share": ["Anteil", "Share", "النسبة", "שיעור"],
    "rev.c.month": ["Monat", "Month", "الشهر", "חודש"],
    "rev.c.total": ["gesamt", "total", "الإجمالي", "סה״כ"],
    "rev.tbl.monthly": ["Monat für Monat", "Month by month", "شهراً بشهر", "חודש אחר חודש"],
    "rev.t1": [
      `<strong>Warum Namen verschwinden.</strong> Laut Iraq Body Count begründet das Ministerium die Streichungen so: Menschen, die als vermisst gemeldet waren — etwa unter unzugänglichen Trümmern vermutet —, stellten sich als Gefangene in israelischen Gefängnissen heraus; andere waren Verletzte, die durch Eingabefehler als Tote geführt wurden. IBC spricht von der größten Korrektur, die es zwischen zwei Fassungen gesehen hat.`,
      `<strong>Why names disappear.</strong> According to Iraq Body Count, the ministry gives these reasons: people reported missing — presumed, for instance, under inaccessible rubble — turned out to be held in Israeli prisons; others were injured people entered as dead through data-entry errors. IBC calls it the largest correction it has seen between two releases.`,
      `<strong>لماذا تختفي أسماء.</strong> بحسب Iraq Body Count تعلّل الوزارة الحذف بأن أشخاصاً أُبلغ عن فقدانهم — وظُنّ مثلاً أنهم تحت أنقاض يتعذّر الوصول إليها — تبيّن أنهم معتقلون في السجون الإسرائيلية، وبأن جرحى أُدخلوا خطأً في عداد القتلى. وتصفها IBC بأنها أكبر عملية تصحيح شهدتها بين إصدارين.`,
      `<strong>מדוע שמות נעלמים.</strong> לפי Iraq Body Count המשרד מנמק את ההסרות כך: אנשים שדווחו כנעדרים — ושיערו למשל שהם תחת הריסות שאין אליהן גישה — התבררו כעצורים בבתי כלא בישראל; אחרים היו פצועים שנרשמו כהרוגים עקב טעויות הזנה. IBC מכנה זאת התיקון הגדול ביותר שראה בין שתי מהדורות.`],
    "rev.t2": [
      `<strong>Zwei Lesarten — beide von den Daten gedeckt.</strong> Skeptisch gelesen: {0} der {1} Namen, die erst in der Vorfassung dazugekommen waren ({2} %), haben die nächste Prüfung nicht überstanden, und gestrichen wurden überproportional Männer zwischen 18 und 59. Vertrauend gelesen: Eine Liste, aus der nachweislich wieder Namen herausgenommen werden, wird geprüft und nicht bloß fortgeschrieben — und die Begründung (Gefangene statt Tote) passt genau zu diesem Profil. Aus den Daten allein lässt sich das nicht entscheiden.`,
      `<strong>Two readings — both supported by the data.</strong> The sceptical one: {0} of the {1} names that had only been added in the previous release ({2}%) did not survive the next check, and those removed are disproportionately men aged 18 to 59. The trusting one: a list from which names are demonstrably taken out again is being audited, not merely extended — and the stated reason (prisoners rather than dead) fits exactly that profile. The data alone cannot settle it.`,
      `<strong>قراءتان — وكلتاهما تسندها البيانات.</strong> القراءة المتشككة: {0} من أصل {1} اسماً أُضيفت في الإصدار السابق فقط ({2}%) لم تصمد أمام المراجعة التالية، والمحذوفون رجال بين 18 و59 عاماً بنسبة تفوق حصتهم. القراءة الواثقة: قائمة تُرفع منها أسماء فعلاً هي قائمة تُدقَّق ولا تُمدَّد فحسب — والتعليل المعلن (معتقلون لا قتلى) يطابق هذه الفئة تماماً. والبيانات وحدها لا تحسم الأمر.`,
      `<strong>שתי קריאות — ושתיהן נתמכות בנתונים.</strong> הקריאה הספקנית: {0} מתוך {1} השמות שנוספו רק במהדורה הקודמת ({2}%) לא שרדו את הבדיקה הבאה, ומי שהוסרו הם באופן לא פרופורציונלי גברים בני 18 עד 59. הקריאה הנותנת אמון: רשימה שמוסרים ממנה שמות בפועל היא רשימה שנבדקת ולא רק מוארכת — והנימוק שניתן (עצורים ולא הרוגים) תואם בדיוק את הפרופיל הזה. הנתונים לבדם אינם מכריעים.`],
    "rev.t3": [
      `<strong>Die meisten Neuaufnahmen sind keine neuen Toten.</strong> IBC ordnet {0} der Neuzugänge der Zeit seit der Vorfassung zu, {1} dagegen früheren Todesfällen, die erst jetzt entdeckt oder gerichtlich bestätigt wurden. Die Liste selbst stützt das: Bei {2} der {3} erstmals Aufgenommenen ({4} %) kann der Tod rechnerisch nur 2023 oder 2024 eingetreten sein (Geburtsjahr plus Alter). Inzwischen stammen {5} Einträge ({6} %) nicht aus Krankenhaus-Registern, sondern aus dem Meldeweg der Angehörigen mit anschließender gerichtlicher Bestätigung.`,
      `<strong>Most additions are not new deaths.</strong> IBC attributes {0} of the additions to the time since the previous release, but {1} to earlier deaths that were only now discovered or certified by a court. The list itself supports this: for {2} of the {3} first-time entries ({4}%), birth year plus age means death can only have occurred in 2023 or 2024. By now {5} entries ({6}%) come not from hospital records but from the relatives' reporting channel followed by judicial certification.`,
      `<strong>معظم الإضافات ليست قتلى جدداً.</strong> تنسب IBC {0} من الإضافات إلى الفترة منذ الإصدار السابق، و{1} إلى وفيات سابقة لم تُكتشف أو تُوثَّق قضائياً إلا الآن. والقائمة نفسها تؤيد ذلك: لدى {2} من أصل {3} مُدرجاً لأول مرة ({4}%) يدلّ مجموع سنة الميلاد والعمر على أن الوفاة لا يمكن أن تكون وقعت إلا في 2023 أو 2024. واليوم يأتي {5} إدخالاً ({6}%) لا من سجلات المستشفيات بل من قناة تبليغ الأهالي مع توثيق قضائي لاحق.`,
      `<strong>רוב התוספות אינן הרוגים חדשים.</strong> IBC מייחס {0} מהתוספות לתקופה שמאז המהדורה הקודמת, ואילו {1} למקרי מוות מוקדמים שרק כעת התגלו או אושרו בבית משפט. הרשימה עצמה תומכת בכך: אצל {2} מתוך {3} הנרשמים לראשונה ({4}%), שנת הלידה בתוספת הגיל מלמדת שהמוות יכול היה להתרחש רק ב-2023 או ב-2024. כיום {5} רשומות ({6}%) מקורן לא ברישומי בתי החולים אלא בערוץ הדיווח של קרובי המשפחה, עם אישור שיפוטי בעקבותיו.`],
    "rev.t4": [
      `<strong>Was das für die Gesamtzahl heißt.</strong> Seit Januar 2025 weist die Zeitreihe {0} nachträglich anerkannte Tote aus — {1} % aller seither gemeldeten. Die offizielle Zahl holt damit offenbar Fälle nach, die unabhängige Schätzungen als fehlend ausgewiesen hatten: Der Lancet-Survey lag für die Zeit bis 5.1.2025 rund 25.000 über der Zählung des Ministeriums für denselben Zeitraum. Wie viele der Nachmeldungen genau in diesen Zeitraum fallen, weist die Zeitreihe nicht aus. Für das Jahr 2025 erklären sie fast genau die Lücke zwischen der laufenden Zählung und dem Jahresbericht des Ministeriums (<a href="#mohReport">Check 3</a>). Noch nicht enthalten sind die Toten unter den Trümmern: Der Zivilschutz schätzt sie inzwischen auf mehr als {2} (bisher rechnete diese Seite mit ~10.000) — der <a href="#rechner">Rechner</a> rechnet jetzt mit dieser Zahl.`,
      `<strong>What this means for the total.</strong> Since January 2025 the daily series shows {0} deaths recognised retroactively — {1}% of everything reported since. The official figure thus appears to be catching up on cases that independent estimates had identified as missing: the Lancet survey was about 25,000 above the ministry's count for the same period up to Jan 5, 2025. How many of the late registrations fall into exactly that period, the series does not say. For 2025 they account almost exactly for the gap between the running count and the ministry's annual report (<a href="#mohReport">Check 3</a>). Still not included are the dead under the rubble: Civil Defence now puts them at more than {2} (this page previously used ~10,000) — the <a href="#rechner">calculator</a> now uses that figure.`,
      `<strong>ماذا يعني ذلك للإجمالي.</strong> منذ كانون الثاني 2025 تُظهر السلسلة اليومية {0} قتيلاً اعتُمدوا لاحقاً — {1}% من كل ما أُبلغ عنه منذئذ. ويبدو أن الرقم الرسمي يستدرك بذلك حالات كانت تقديرات مستقلة قد أشارت إلى غيابها: مسح لانسيت زاد بنحو 25,000 على إحصاء الوزارة للفترة نفسها حتى 5.1.2025. أما كم من هذه التسجيلات اللاحقة يقع في تلك الفترة تحديداً فلا تبيّنه السلسلة. وفي عام 2025 تكاد تفسّر تماماً الفجوة بين العدّاد الجاري والتقرير السنوي للوزارة (<a href="#mohReport">الفحص 3</a>). وما زال القتلى تحت الأنقاض خارج الإحصاء: يقدّرهم الدفاع المدني اليوم بأكثر من {2} (كانت هذه الصفحة تعتمد ~10,000) — و<a href="#rechner">الحاسبة</a> تعتمد الآن هذا الرقم.`,
      `<strong>מה זה אומר על הסך הכולל.</strong> מאז ינואר 2025 הסדרה היומית מציגה {0} הרוגים שהוכרו בדיעבד — {1}% מכל מה שדווח מאז. נראה אפוא שהמספר הרשמי משלים מקרים שאומדנים עצמאיים הצביעו על חסרונם: סקר לנסט היה גבוה בכ-25,000 ממניין המשרד לאותה תקופה, עד 5.1.2025. כמה מהרישומים המאוחרים שייכים בדיוק לתקופה זו — הסדרה אינה מפרטת. לשנת 2025 הם מסבירים כמעט בדיוק את הפער בין הספירה השוטפת לדוח השנתי של המשרד (<a href="#mohReport">בדיקה 3</a>). ההרוגים שמתחת להריסות עדיין אינם כלולים: ההגנה האזרחית מעריכה אותם כיום ביותר מ-{2} (עד כה השתמש העמוד ב-~10,000) — ו<a href="#rechner">המחשבון</a> משתמש כעת במספר הזה.`],
    "rev.t5": [
      `<strong>Neue Familien?</strong> Kaum: {0} Nachnamen tauchen erstmals auf, zusammen {1} Personen. Auffällig ist etwas anderes — Großfamilien, bei denen viele Angehörige mit demselben rechnerischen Todesjahr auf einmal nachgetragen wurden: {2}. <a href="familien.html#famNew">Alle Veränderungen je Familienname →</a>`,
      `<strong>New families?</strong> Hardly: {0} surnames appear for the first time, {1} people in total. Something else stands out — extended families in which many members with the same implied year of death were registered at once: {2}. <a href="familien.html#famNew">All changes by family name →</a>`,
      `<strong>عائلات جديدة؟</strong> تكاد لا توجد: {0} لقباً يظهر لأول مرة، ومجموع أصحابها {1} شخصاً. اللافت أمر آخر — عائلات ممتدة أُدرج كثير من أفرادها دفعة واحدة وبسنة وفاة تقديرية واحدة: {2}. <a href="familien.html#famNew">كل التغييرات حسب اسم العائلة ←</a>`,
      `<strong>משפחות חדשות?</strong> כמעט שלא: {0} שמות משפחה מופיעים לראשונה, ובסך הכול {1} אנשים. בולט דבר אחר — משפחות מורחבות שרבים מבניהן נרשמו בבת אחת, עם אותה שנת מוות מחושבת: {2}. <a href="familien.html#famNew">כל השינויים לפי שם משפחה ←</a>`],
    "rev.bloc.item": [
      "{0} (+{1}, davon {2} mit Todesjahr {3})", "{0} (+{1}, {2} of them with year of death {3})",
      "{0} (<bdi>+{1}</bdi>، منهم {2} بسنة وفاة {3})", "{0} (<bdi>+{1}</bdi>, מהם {2} עם שנת מוות {3})"],
    "rev.src": [
      `Zählweise: Abgleich beider Fassungen über die ID-Nummer. {0} Personen, die mit neuer ID, aber gleichem Namen, Geburtsdatum und Geschlecht wieder auftauchen, zählen als Korrektur — IBC zählt deshalb geringfügig anders ({1} aufgenommen, {2} gestrichen). Quellen: <a href="${SRC.ibc}">Iraq Body Count, „No end in sight to the killing“</a> · Tech for Palestine: <a href="${SRC.tfp}">Listen-Update</a> und <a href="${SRC.tfpDocs}">Felddefinitionen der Tageszeitreihe</a> · <a href="${SRC.aj}">Al Jazeera zur Schätzung des Zivilschutzes</a> · <a href="${SRC.doi}">Datensatz bei Zenodo (CC BY-SA 4.0)</a>.`,
      `Method: both releases are matched by ID number. {0} people who reappear with a new ID but the same name, birth date and sex count as corrections — which is why IBC's figures differ slightly ({1} added, {2} removed). Sources: <a href="${SRC.ibc}">Iraq Body Count, “No end in sight to the killing”</a> · Tech for Palestine: <a href="${SRC.tfp}">list update</a> and <a href="${SRC.tfpDocs}">field definitions of the daily series</a> · <a href="${SRC.aj}">Al Jazeera on the Civil Defence estimate</a> · <a href="${SRC.doi}">dataset on Zenodo (CC BY-SA 4.0)</a>.`,
      `طريقة العدّ: مطابقة الإصدارين برقم الهوية. {0} أشخاص عادوا برقم هوية جديد مع الاسم وتاريخ الميلاد والجنس نفسها يُحسبون تصحيحاً — ولذلك تختلف أرقام IBC قليلاً ({1} أُضيفوا، {2} حُذفوا). المصادر: <a href="${SRC.ibc}">Iraq Body Count، «No end in sight to the killing»</a> · Tech for Palestine: <a href="${SRC.tfp}">تحديث القائمة</a> و<a href="${SRC.tfpDocs}">تعريفات حقول السلسلة اليومية</a> · <a href="${SRC.aj}">الجزيرة عن تقدير الدفاع المدني</a> · <a href="${SRC.doi}">مجموعة البيانات على Zenodo (CC BY-SA 4.0)</a>.`,
      `שיטת הספירה: התאמת שתי המהדורות לפי מספר הזהות. {0} אנשים שחזרו עם מספר זהות חדש אך עם אותם שם, תאריך לידה ומין נספרים כתיקון — ולכן המספרים של IBC שונים במעט ({1} נוספו, {2} הוסרו). מקורות: <a href="${SRC.ibc}">Iraq Body Count, „No end in sight to the killing”</a> · Tech for Palestine: <a href="${SRC.tfp}">עדכון הרשימה</a> ו<a href="${SRC.tfpDocs}">הגדרות השדות של הסדרה היומית</a> · <a href="${SRC.aj}">אל-ג׳זירה על אומדן ההגנה האזרחית</a> · <a href="${SRC.doi}">מאגר הנתונים ב-Zenodo ‏(CC BY-SA 4.0)</a>.`],
  };
  const X = window.I18N_EXTRA = window.I18N_EXTRA || {};
  for (const k in L) X[k] = { de: L[k][0], en: L[k][1], ar: L[k][2], he: L[k][3] };

  window.renderRevision = function (REV, H) {
    const sec = document.getElementById("revision");
    if (!sec) return;
    if (!REV) {                       // keine Vorfassung vorhanden: Kapitel und Navigationspunkt ausblenden
      sec.hidden = true;
      const a = document.querySelector('.toc a[href="#revision"]'); if (a) a.hidden = true;
      return;
    }
    const t = window.t, nf = H.nf, NUMLOC = window.NUMLOC || "de-DE", LOCALE = window.DATELOC || window.LOCALE || "de-DE";
    const p1 = new Intl.NumberFormat(NUMLOC, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const p0 = new Intl.NumberFormat(NUMLOC, { maximumFractionDigits: 0 });
    const pc = (v, f = p1) => f.format(v) + (window.LANG === "de" ? "\u00a0%" : "%");   // „29,5 %“ bzw. „29.5%“
    const day = iso => new Date(iso).toLocaleDateString(LOCALE, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const month = ym => new Date(ym + "-01").toLocaleDateString(LOCALE, { month: "short", year: "numeric", timeZone: "UTC" });
    const ltr = s => `<bdi>${s}</bdi>`;      // Vorzeichen bleiben auch in RTL vorn
    const cap = s => s.replace(/(^|[\s-])\p{L}/gu, c => c.toUpperCase());
    const pct = (a, b) => a / b * 100;
    const $ = id => document.getElementById(id);
    const P = REV.profiles, net = REV.added - REV.removed;

    // ---- Hinweiszeile im Kopf + Einleitung ----
    const news = $("newsline");
    if (news) { news.innerHTML = t("rev.news", day(REV.ibc.date), REV.cur.release, nf.format(REV.added), nf.format(REV.removed)); news.hidden = false; }
    $("revLede").innerHTML = t("rev.lede", day(REV.ibc.date), REV.cur.release, day(REV.cur.asof),
      nf.format(REV.cur.n), nf.format(REV.cur.n - REV.prev.n), day(REV.prev.asof));

    $("revWhoH").textContent = t("rev.h.who");
    $("revGrowthH").textContent = t("rev.h.growth");

    // ---- Kennzahlen ----
    $("revStats").innerHTML = [
      ["+" + nf.format(REV.added), t("rev.s.added", nf.format(REV.added_old_tag))],
      ["−" + nf.format(REV.removed), t("rev.s.removed", nf.format(REV.removed_prev_release))],
      [(net < 0 ? "−" : "+") + nf.format(Math.abs(net)), t("rev.s.net")],
      [nf.format(REV.changed + REV.id_fixed), t("rev.s.fixed", nf.format(REV.changed), nf.format(REV.id_fixed))],
    ].map(([v, l]) => `<div class="stat"><b>${ltr(v)}</b><span>${l}</span></div>`).join("");

    // ---- Diagramm 1: Zusammensetzung der drei Gruppen (jede Zeile = 100 %) ----
    const GROUPS = [["kids", "--kids"], ["women", "--f"], ["men", "--m"], ["old", "--old"]];
    const ROWS = [["list", P.list], ["added", P.added], ["removed", P.removed]];
    $("revWhoNote").innerHTML = t("rev.who.note", p0.format(pct(P.removed.men, P.removed.n)), p0.format(pct(P.list.men, P.list.n)),
      p1.format(pct(P.added.old, P.added.n)), p1.format(pct(P.list.old, P.list.n)));
    $("revWho").innerHTML =
      `<div class="legend rev-legend">` + GROUPS.map(([g, c]) =>
        `<span><span class="sw" style="background:var(${c})"></span>${t("rev.g." + g)}</span>`).join("") + `</div>` +
      ROWS.map(([key, p]) =>
        `<div class="rev-row"><div class="rev-rowlabel"><b>${t("rev.r." + key)}</b> <span>${t("rev.r.names", nf.format(p.n))}</span></div>` +
        `<div class="rev-bar">` + GROUPS.map(([g, c]) =>
          `<span class="rev-seg" style="flex:${pct(p[g], p.n).toFixed(3)} 1 0;background:var(${c})" data-row="${key}" data-g="${g}">` +
          `<i>${pc(pct(p[g], p.n))}</i></span>`).join("") + `</div></div>`).join("");
    const segTip = s => {
      const p = P[s.dataset.row], g = s.dataset.g;
      return `<div class="tt-h">${t("rev.r." + s.dataset.row)} · ${t("rev.r.names", nf.format(p.n))}</div>` +
        `<b>${nf.format(p[g])}</b> ${t("rev.g." + g)}<br><span class="tt-h">${pc(pct(p[g], p.n))}</span>`;
    };
    $("revWhoTable").innerHTML =
      `<table><thead><tr><th>${t("rev.c.group")}</th><th>${t("rev.c.n")}</th>` +
      GROUPS.map(([g]) => `<th>${t("rev.g." + g)}</th>`).join("") +
      `<th>${t("rev.c.male")}</th><th>${t("rev.c.median")}</th></tr></thead><tbody>` +
      ROWS.map(([key, p]) => `<tr><td>${t("rev.r." + key)}</td><td>${nf.format(p.n)}</td>` +
        GROUPS.map(([g]) => `<td>${nf.format(p[g])} · ${pc(pct(p[g], p.n))}</td>`).join("") +
        `<td>${pc(pct(p.male, p.n))}</td><td>${p.median_age}</td></tr>`).join("") + `</tbody></table>`;

    // ---- Diagramm 2: Bestandteile des Zuwachses seit der Waffenruhe ----
    const TR = REV.truce;
    const PARTS = ["committee", "new", "recovered", "succumbed", "other"].filter(k => TR[k] > 0).sort((a, b) => TR[b] - TR[a]);
    const full = REV.monthly.slice(1, -1);                    // nur volle Monate fuer den Schnitt
    const avgNew = full.length ? full.reduce((s, m) => s + m.new, 0) / full.length : 0;
    $("revGrowthNote").innerHTML = t("rev.growth.note", day(TR.from), nf.format(TR.total),
      p0.format(pct(TR.new, TR.total)), nf.format(Math.round(avgNew / 10) * 10));
    const maxV = Math.max(...PARTS.map(k => TR[k]));
    $("revGrowth").innerHTML = `<div class="rev-bars">` + PARTS.map(k =>
      `<div class="rev-brow" data-k="${k}"><div class="rev-blabel">${t("rev.p." + k)}</div>` +
      `<div class="rev-btrack"><span class="rev-bfill" style="width:calc((100% - 70px) * ${(TR[k] / maxV).toFixed(4)})"></span>` +
      `<span class="rev-bval">${nf.format(TR[k])}</span></div></div>`).join("") + `</div>`;
    const barTip = r => { const k = r.dataset.k;
      return `<div class="tt-h">${t("rev.p." + k)}</div><b>${nf.format(TR[k])}</b><br><span class="tt-h">${pc(pct(TR[k], TR.total))}</span>`; };
    $("revGrowthTable").innerHTML =
      `<table><thead><tr><th>${t("rev.c.part")}</th><th>${t("rev.c.count")}</th><th>${t("rev.c.share")}</th></tr></thead><tbody>` +
      PARTS.map(k => `<tr><td>${t("rev.p." + k)}</td><td>${nf.format(TR[k])}</td><td>${pc(pct(TR[k], TR.total))}</td></tr>`).join("") +
      `<tr><td><b>${t("rev.c.total")}</b></td><td><b>${nf.format(TR.total)}</b></td><td>${pc(100, p0)}</td></tr></tbody></table>` +
      `<h4 class="rev-tblh">${t("rev.tbl.monthly")}</h4>` +
      `<table><thead><tr><th>${t("rev.c.month")}</th><th>${t("rev.c.total")}</th>` +
      ["committee", "new", "recovered", "succumbed", "other"].map(k => `<th>${t("rev.p." + k)}</th>`).join("") + `</tr></thead><tbody>` +
      REV.monthly.map(m => `<tr><td>${month(m.m)}</td><td>${nf.format(m.total)}</td>` +
        ["committee", "new", "recovered", "succumbed", "other"].map(k => `<td>${nf.format(m[k])}</td>`).join("") + `</tr>`).join("") +
      `</tbody></table>`;
    sec.querySelectorAll(".tbl summary").forEach(s => { s.textContent = t("ui.tableview"); });

    // ---- Einordnung ----
    const dy = REV.added_death_year || {};
    const early = Object.keys(dy).filter(y => +y <= 2023).reduce((s, y) => s + dy[y], 0);
    const SL = REV.since_lancet, I = REV.ibc;
    const bloc = (REV.fam_bloc || []).slice(0, 5).map(d => t("rev.bloc.item", cap(d.k), d.add, d.yr_n, d.yr))
      .join(window.LANG === "ar" ? "؛ " : "; ");
    $("revText").innerHTML = [
      t("rev.t1"),
      t("rev.t2", nf.format(REV.removed_prev_release), nf.format(REV.prev_release_size), p1.format(pct(REV.removed_prev_release, REV.prev_release_size))),
      t("rev.t3", nf.format(I.since_prev), nf.format(I.earlier), nf.format(early), nf.format(REV.added_new_tag),
        p0.format(pct(early, REV.added_new_tag)), nf.format(I.family_reported), p1.format(I.family_reported_pct)),
      t("rev.t4", nf.format(SL.committee), p0.format(pct(SL.committee, SL.total)), nf.format(H.rubble)),
      t("rev.t5", nf.format(REV.fam_new_count), nf.format(REV.fam_new_people), bloc),
    ].map(x => `<p>${x}</p>`).join("");
    $("revSrc").innerHTML = t("rev.src", nf.format(REV.id_fixed), nf.format(I.added), nf.format(I.removed));

    // ---- Tooltip (Maus + Tippen) ----
    const tipFor = e => { const s = e.target.closest(".rev-seg"); if (s) return segTip(s);
      const r = e.target.closest(".rev-brow"); return r ? barTip(r) : null; };
    ["mousemove", "click"].forEach(type => sec.addEventListener(type, e => {
      const html = tipFor(e); if (html) H.showTip(html, e.clientX, e.clientY); else H.hideTip();
    }));
    sec.addEventListener("mouseleave", H.hideTip);

    // ---- Beschriftung nur dort, wo sie in das Segment passt (messen statt abschneiden) ----
    const fit = () => sec.querySelectorAll(".rev-seg").forEach(s => {
      const i = s.firstElementChild;
      i.style.visibility = i.getBoundingClientRect().width + 16 <= s.getBoundingClientRect().width ? "" : "hidden";
    });
    requestAnimationFrame(fit);
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fit, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  };
})();
