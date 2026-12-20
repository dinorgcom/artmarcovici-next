/* Aggregate comparison of the two published selections. Independent of the surname browser. */
window.dossierComparisonReady = (async function () {
  const labels = {
    search: [
      "Namenssuche",
      "Name search",
      "بحث بالأسماء",
      "חיפוש שם"
    ],
    jump: [
      "Mit und ohne IDF-Dossier",
      "With and without the IDF dossier",
      "مع ملف الجيش وبدونه",
      "עם תיק צה״ל ובלעדיו"
    ],
    ages: [
      "Altersvergleich",
      "Age comparison",
      "المقارنة العمرية",
      "השוואה לפי גיל"
    ],
    title: [
      "Männeranteil mit und ohne IDF-Dossier",
      "Male share with and without the IDF dossier",
      "نسبة الرجال مع ملف الجيش الإسرائيلي وبدونه",
      "שיעור הגברים עם תיק צה״ל ובלעדיו"
    ],
    sample: [
      "{0} erwachsene Tote · {1} Nachnamen",
      "{0} adult deaths · {1} surnames",
      "{0} وفاة بين البالغين · {1} لقبًا",
      "{0} הרוגים בגירים · {1} שמות משפחה"
    ],
    question: [
      "Ist der Männeranteil unter den Toten höher, wenn zum selben Nachnamen ein Kämpfer oder Kommandeur dokumentiert ist (★)? Wir vergleichen Nachnamen mit mindestens {0} gelisteten Erwachsenen. In der zweiten Rechnung zählt auch ein Eintrag im IDF-Dossier.",
      "Is the male share of deaths higher for surnames that also appear in a documented fighter or commander profile (★)? We compare surnames with at least {0} adults listed. The second calculation also counts surnames in the IDF dossier.",
      "هل ترتفع نسبة الرجال بين القتلى عند وجود مقاتل أو قائد موثّق (★) يحمل اللقب نفسه؟ نقارن الألقاب التي تضمّ {0} بالغًا على الأقل في القائمة. ويشمل الحساب الثاني أيضًا الألقاب الواردة في ملف الجيش.",
      "האם שיעור הגברים בקרב ההרוגים גבוה יותר כשיש לוחם או מפקד מתועד (★) בעל אותו שם משפחה? ההשוואה כוללת שמות עם לפחות {0} בגירים ברשימה. החישוב השני כולל גם שמות מתיק צה״ל."
    ],
    what: [
      "Unterschied nach Altersbereinigung",
      "Difference after adjusting for age",
      "الفارق بعد ضبط العمر",
      "ההפרש לאחר התאמה לגיל"
    ],
    unit: [
      "Prozentpunkte · 95-%-Bootstrap-Intervall",
      "Percentage points · 95% bootstrap interval",
      "نقاط مئوية · مجال 95٪ بإعادة المعاينة",
      "נקודות אחוז · רווח סמך של 95% בדגימה חוזרת"
    ],
    off: [
      "Ohne IDF-Dossier",
      "Without IDF dossier",
      "بدون ملف الجيش",
      "ללא תיק צה״ל"
    ],
    on: [
      "Mit IDF-Dossier",
      "With IDF dossier",
      "مع ملف الجيش",
      "עם תיק צה״ל"
    ],
    star: [
      "Mit ★",
      "With ★",
      "مع ★",
      "עם ★"
    ],
    noStar: [
      "Ohne ★",
      "Without ★",
      "بلا ★",
      "ללא ★"
    ],
    either: [
      "★ oder IDF-Eintrag",
      "★ or IDF entry",
      "★ أو ورود في الملف",
      "★ או הופעה בתיק"
    ],
    none: [
      "Weder ★ noch IDF-Eintrag",
      "Neither ★ nor IDF entry",
      "لا ★ ولا ورود في الملف",
      "ללא ★ וללא הופעה בתיק"
    ],
    range: [
      "{0} bis {1}",
      "{0} to {1}",
      "من {0} إلى {1}",
      "מ־{0} עד {1}"
    ],
    pp: [
      "Pkt.",
      "pp",
      "نقطة",
      "נק׳"
    ],
    key: [
      "Der Punkt zeigt den mittleren Unterschied in Prozentpunkten. Rechts von null liegt der Männeranteil der ersten Gruppe nach Altersbereinigung höher, links davon niedriger.",
      "The dot marks the mean difference in percentage points. Values to the right of zero indicate a higher age-adjusted male share in the first group. Values to the left indicate a lower share.",
      "تشير النقطة إلى متوسط الفارق بالنقاط المئوية. إلى يمين الصفر تكون نسبة الرجال بعد ضبط العمر أعلى في المجموعة الأولى وإلى يساره تكون أقل.",
      "הנקודה מציינת את ההפרש הממוצע בנקודות אחוז. מימין לאפס שיעור הגברים בקבוצה הראשונה גבוה יותר לאחר התאמה לגיל, ומשמאל לאפס הוא נמוך יותר."
    ],
    result: [
      "Beide Intervalle schließen null ein. In keiner der beiden Rechnungen ist ein höherer Männeranteil verlässlich erkennbar.",
      "Both intervals include zero. Neither calculation provides clear evidence of a higher male share.",
      "يشمل كلا المجالين الصفر. لا تظهر أي من المقارنتين ارتفاعًا واضحًا في نسبة الرجال.",
      "שני הטווחים כוללים את האפס. אין עדות ברורה לשיעור גברים גבוה יותר באף אחד מהחישובים."
    ],
    limit: [
      "Ein gemeinsamer Nachname belegt keine Verwandtschaft. Das Dossier enthält Angaben der IDF zu Einzelpersonen. Aus dem Vergleich lassen sich weder Kampfbeteiligung noch politische Unterstützung ableiten.",
      "A shared surname does not establish kinship. The dossier contains IDF claims about individuals. This comparison cannot establish combat participation or political support.",
      "تطابق اللقب لا يثبت القرابة. يتضمن الملف ادعاءات الجيش بشأن أفراد. لا تكشف المقارنة عن المشاركة في القتال أو التأييد السياسي.",
      "שם משפחה משותף אינו מוכיח קרבה. התיק כולל טענות של צה״ל על יחידים. מההשוואה אי אפשר להסיק על השתתפות בלחימה או על תמיכה פוליטית."
    ],
    details: [
      "Zahlen beider Rechnungen",
      "Figures for both calculations",
      "أرقام الحسابين",
      "נתוני שני החישובים"
    ],
    method: [
      "Zuordnung und Berechnung",
      "Grouping and calculations",
      "توزيع الألقاب وطريقة الحساب",
      "שיוך ושיטת החישוב"
    ],
    coverage: [
      "{0} der {1} IDF-Profile lassen sich {2} Nachnamen zuordnen. In dieser Auswahl verbleiben {3} Profile mit {4} Nachnamen. Davon tragen {5} bereits ein ★. Damit wechseln {6} Nachnamen die Gruppe. Die Zahl der Toten bleibt gleich.",
      "{0} of {1} IDF profiles map to {2} surnames. This sample includes {3} profiles across {4} surnames, {5} of which already have a ★. This moves {6} surnames between groups. The death count stays the same.",
      "أمكن ربط {0} من أصل {1} ملفًا بـ{2} لقبًا. تشمل هذه العينة {3} ملفات تخص {4} ألقاب، منها {5} تحمل ★ مسبقًا. لذلك تنتقل {6} ألقاب بين المجموعتين ويبقى عدد القتلى كما هو.",
      "אפשר לשייך {0} מתוך {1} פרופילים ל־{2} שמות משפחה. במדגם נכללו {3} פרופילים עם {4} שמות, ול־{5} מהם כבר יש ★. כך {6} שמות עוברים קבוצה. מספר ההרוגים נשאר זהה."
    ],
    meaning: [
      "Jeder Nachname zählt gleich. Wir ziehen für jeden Namen den nach Alter erwarteten Männeranteil vom beobachteten Anteil ab. Dafür verwenden wir den Männeranteil je Lebensjahr der gesamten Liste und fassen die Altersstufen ab 90 zusammen. Wir vergleichen die Mittelwerte dieser Abweichungen zwischen den beiden Gruppen. Ein fehlender Eintrag lässt den Status offen.",
      "Each surname has equal weight. For each, we subtract the expected male share from the observed share. The reference is the male share at each age in the full list, pooling ages 90 and above. We compare the mean deviations of the two groups. A missing entry leaves status unknown.",
      "لكل لقب الوزن نفسه. نطرح من نسبة الرجال المرصودة النسبة المتوقعة حسب العمر باستخدام نسب الرجال لكل عمر في القائمة كاملة، مع دمج الأعمار من 90 فما فوق. ثم نقارن متوسط الفروق في المجموعتين. غياب السجل يترك الوضع مجهولًا.",
      "לכל שם משקל שווה. מהשיעור הנצפה מפחיתים את השיעור הצפוי לפי גיל. שיעור הגברים מחושב לכל שנת גיל ברשימה כולה, וגילי 90 ומעלה מאוחדים. משווים את ממוצעי הסטיות בשתי הקבוצות. היעדר רישום מותיר את המעמד לא ידוע."
    ],
    bootstrap: [
      "Für die Intervalle haben wir die Auswahl auf beiden Seiten {0} Mal neu zusammengestellt. Dabei konnten ganze Namensgruppen mehrfach gezogen werden. Die Linien zeigen die mittleren 95 % der Ergebnisse. Lücken und Fehler in den Quellen erfasst das Verfahren nicht.",
      "We resampled whole surname groups with replacement {0} times on each side. The lines show the middle 95% of the results. This measures sensitivity to the sample. It cannot account for gaps or errors in the sources.",
      "أعدنا سحب الألقاب كاملة مع الإرجاع {0} مرة في كل مجموعة. تعرض الخطوط نسبة 95٪ الوسطى من النتائج لبيان حساسيتها للعينة. لا تعالج الطريقة النقص أو الأخطاء في المصادر.",
      "דגמנו מחדש שמות משפחה שלמים עם החזרה {0} פעמים בכל צד. הקווים מציגים את 95% התוצאות המרכזיות ואת הרגישות להרכב המדגם. השיטה אינה מכסה פערים או טעויות במקורות."
    ],
    dossierOnly: [
      "Berücksichtigen wir ausschließlich das Dossier, unabhängig vom ★, vergleichen wir {0} Nachnamen mit IDF-Eintrag und {1} ohne. Der Unterschied beträgt {2} Prozentpunkte (95-%-Intervall von {3} bis {4}).",
      "Using the dossier alone, regardless of ★, compares {0} surnames with IDF entries to {1} without. The difference is {2} percentage points (95% interval from {3} to {4}).",
      "عند اعتماد الملف وحده بصرف النظر عن ★ نقارن {0} لقبًا واردًا في الملف مع {1} لقبًا غير وارد. يبلغ الفارق {2} نقطة مئوية (مجال 95٪ من {3} إلى {4}).",
      "כשמתחשבים רק בתיק, בלי קשר ל־★, משווים {0} שמות שמופיעים בתיק ל־{1} שאינם מופיעים בו. ההפרש הוא {2} נקודות אחוז (טווח 95% מ־{3} עד {4})."
    ],
    checks: [
      "Was ändert sich, wenn wir die ★-Gruppe nur um IDF-Profile mit exakt gleicher Schreibweise des Nachnamens erweitern? Die Differenz beträgt dann {0} Prozentpunkte. Lassen wir stattdessen nur IDF-Profile mit verlinktem Material zu, sind es {1}. Die Vergleichsgruppe ohne beide Merkmale bleibt gleich.",
      "Requiring an exact surname match for additional IDF entries gives a difference of {0} percentage points. Restricting them to profiles with linked material gives {1}. Both use the same reference group.",
      "إذا اشترطنا تطابق كتابة اللقب لإضافة سجلات الجيش بلغ الفارق {0} نقطة مئوية. وإذا اقتصرنا على الملفات التي تربط بمواد بلغ {1}. مجموعة المقارنة ثابتة.",
      "התאמה מדויקת של איות השם כתנאי לצירוף פרופילים מהתיק נותנת הפרש של {0} נקודות אחוז. הגבלה לפרופילים עם קישורים לחומר נותנת {1}. קבוצת ההשוואה נשארת קבועה."
    ],
    dossier: [
      "Zum IDF-Dossier",
      "View IDF dossier",
      "ملف الجيش",
      "לתיק צה״ל"
    ],
    data: [
      "Zahlen als JSON",
      "Data as JSON",
      "البيانات بصيغة JSON",
      "נתונים בפורמט JSON"
    ],
    count: [
      "Nachnamen",
      "Surnames",
      "الألقاب",
      "שמות משפחה"
    ],
    males: [
      "Männer / Erwachsene",
      "Men / adults",
      "الرجال / البالغون",
      "גברים / בגירים"
    ],
    observed: [
      "Männeranteil",
      "Male share",
      "نسبة الرجال",
      "שיעור הגברים"
    ],
    expected: [
      "Nach Alter erwartet",
      "Expected by age",
      "المتوقع حسب العمر",
      "צפוי לפי גיל"
    ],
    avg: [
      "Ø Abweichung je Name",
      "Mean gap per surname",
      "متوسط الفارق لكل لقب",
      "פער ממוצע לשם"
    ],
    above: [
      "Namen über Erwartung",
      "Surnames above expected",
      "ألقاب فوق المتوقع",
      "שמות מעל הצפוי"
    ],
    error: [
      "Der Vergleich konnte nicht geladen werden.",
      "The comparison could not be loaded.",
      "تعذّر تحميل المقارنة.",
      "לא ניתן לטעון את ההשוואה."
    ],
    weight: [
      "Bei den Männeranteilen zählt jede Person gleich viel. Bei der mittleren Abweichung hat jeder Nachname dasselbe Gewicht.",
      "Shares weight each person equally. Mean deviations weight each surname equally.",
      "للنسب وزن متساوٍ لكل فرد، ولمتوسط الفارق وزن متساوٍ لكل لقب.",
      "בשיעורים לכל אדם משקל שווה. בסטייה הממוצעת לכל שם משקל שווה."
    ],
    fixed: [
      "Feste Auswahl · Stand {0}",
      "Fixed sample · {0}",
      "عينة ثابتة · {0}",
      "מדגם קבוע · {0}"
    ]
  };
  window.I18N_EXTRA = window.I18N_EXTRA || {};
  for (const [k,v] of Object.entries(labels)) {
    window.I18N_EXTRA["dc."+k] = Object.fromEntries(["de","en","ar","he"].map((lang,i)=>[lang,v[i]]));
  }
  const tr = (key,...args) => window.t("dc."+key,...args);
  const number = new Intl.NumberFormat(window.NUMLOC);
  const num = n=>number.format(n);
  const decimal = {minimumFractionDigits:2, maximumFractionDigits:2};
  const percent = new Intl.NumberFormat(window.NUMLOC,decimal);
  const signed = new Intl.NumberFormat(window.NUMLOC,{...decimal,signDisplay:"exceptZero"});
  const delta = n => '<bdi dir="ltr">'+signed.format(n).replace("-","−")+'</bdi>';
  const pct = n => '<bdi dir="ltr">'+percent.format(n)+' %</bdi>';
  const host = document.getElementById("dcResult");
  const file = "data/dossier-comparison.json?v=20261220c";
  try {
    const response = await fetch(file);
    if (!response.ok) throw Error("Comparison HTTP "+response.status);
    const data = await response.json();
    const {without,withFile,included,dossierAlone} = data;
    const cases = [[without,"off","star","noStar"],[withFile,"on","either","none"]];
    const extent = Math.max(1,...cases.flatMap(([x])=>[...x.interval,x.difference]).map(Math.abs));
    const max = Math.ceil(extent*2)/2;
    const pos = n => (n/max+1)*50+"%";
    const date = new Date(data.asOf).toLocaleDateString(window.DATELOC,{timeZone:"UTC",day:"numeric",month:"long",year:"numeric"});
    const rows = cases.map(([x,key,yes,no])=>{
      const [lo,hi]=x.interval;
      return `<div class="dc-row dc-${key}">
        <div class="dc-label"><strong>${tr(key)}</strong>
          <div><span>${tr(yes)} <bdi>${num(x.yes.groups)}</bdi></span><span>${tr(no)} <bdi>${num(x.no.groups)}</bdi></span></div></div>
        <div class="dc-estimate">${delta(x.difference)} <small>${tr("pp")}</small></div>
        <div class="dc-plot" dir="ltr" aria-hidden="true">
          <span class="dc-line" style="left:${pos(lo)};right:${pos(-hi)}"></span>
          <span class="dc-dot" style="left:${pos(x.difference)}"></span>
        </div>
        <div class="dc-range">${tr("range",delta(lo),delta(hi))}</div>
      </div>`;
    }).join("");
    const stats = [
      ["count",g=>num(g.groups)],
      ["males",g=>`<bdi dir="ltr">${num(g.m)} / ${num(g.n)}</bdi>`],
      ["observed",g=>pct(g.observed)],
      ["expected",g=>pct(g.reference)],
      ["avg",g=>delta(g.perGroup)+" "+tr("pp")],
      ["above",g=>`<bdi dir="ltr">${num(g.above)} / ${num(g.groups)}</bdi>`]
    ];
    const tables = cases.map(([x,key,yes,no])=>`
      <table><caption>${tr(key)}</caption>
      <thead><tr><td></td><th scope="col">${tr(yes)}</th><th scope="col">${tr(no)}</th></tr></thead>
      <tbody>${stats.map(([k,format])=>`<tr><th scope="row">${tr(k)}</th><td>${format(x.yes)}</td><td>${format(x.no)}</td></tr>`).join("")}</tbody></table>`).join("");
    const crossesZero = cases.every(([x])=>x.interval[0]<=0 && x.interval[1]>=0);
    host.innerHTML = `
      <p class="dc-meta">${tr("sample",num(included.n),num(included.groups))} · ${tr("fixed",date)}</p>
      <p>${tr("question",num(data.min))}</p>
      <figure>
        <figcaption><strong>${tr("what")}</strong><span>${tr("unit")}</span></figcaption>
        ${rows}
        <div class="dc-scale" dir="ltr" aria-hidden="true"><span>−${num(max)}</span><span>0</span><span>+${num(max)}</span></div>
        <p class="dc-key">${tr("key")}</p>
      </figure>
      ${crossesZero ? `<p class="dc-conclusion">${tr("result")}</p>` : ""}
      <p>${tr("limit")}</p>
      <details id="dcNumbers"><summary>${tr("details")}</summary><p>${tr("weight")}</p>
        <div class="dc-tables">${tables}</div>
      </details>
      <details id="dcMethod"><summary>${tr("method")}</summary>
        <p>${tr("coverage",...[data.matched,data.profiles,data.surnames,included.profiles,included.attributed,included.both,withFile.yes.groups-without.yes.groups].map(num))}</p>
        <p>${tr("meaning")}</p>
        <p>${tr("bootstrap",num(data.draws))}</p>
        <p>${tr("dossierOnly",num(dossierAlone.yes.groups),num(dossierAlone.no.groups),delta(dossierAlone.difference),...dossierAlone.interval.map(delta))}</p>
        <p>${tr("checks",delta(data.exact.difference),delta(data.material.difference))}</p>
        <p class="dc-links"><a href="#idfPressFiles">${tr("dossier")}</a><a href="${file}">${tr("data")}</a></p>
      </details>`;
  } catch (error) {
    host.textContent = tr("error");
    console.warn("Dossier comparison unavailable",error);
  } finally {
    host.removeAttribute("aria-busy");
  }
})();
