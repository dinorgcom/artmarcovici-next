/* Compare like ages within the list. The reference distribution includes the selected group. */
window.createAgeComparison = function (families, open) {
  const ui = {
    heading: ["Männliche Tote im Altersvergleich", "Male deaths by age mix", "الوفيات بين الذكور حسب التركيب العمري", "שיעור הזכרים לפי הרכב הגילים"],
    all: ["Alle Altersgruppen", "All ages", "كل الأعمار", "כל הגילים"],
    overview: ["Gesamte Liste · Tote je Nachname", "Entire list · deaths per surname", "القائمة كاملة · القتلى لكل لقب", "כל הרשימה · הרוגים לכל שם משפחה"],
    above: ["Namensgruppen über dem Vergleichswert", "surname groups above the reference", "مجموعات ألقاب فوق القيمة المرجعية", "קבוצות שמות מעל ערך הייחוס"],
    jump: ["Zur Tabelle mit Abzeichen", "Go to the table with badges", "إلى الجدول مع الشارات", "לטבלה עם התגים"],
    dossier: ["Zum IDF-Dossier", "Go to the IDF dossier", "إلى ملف الجيش", "לתיק צה״ל"],
    adult: ["Ab 18", "18 and over", "18 فأكثر", "מגיל 18"],
    child: ["Unter 18", "Under 18", "دون 18", "מתחת ל־18"],
    min: ["Mindestens so viele Einträge in der Altersgruppe", "Minimum entries in the selected age group", "الحد الأدنى للسجلات في الفئة العمرية", "מינימום רשומות בקבוצת הגיל"],
    method: ["Wie wird verglichen?", "How does the comparison work?", "كيف تتم المقارنة؟", "איך משווים?"],
    intro: [
      "Wie groß ist der männliche Anteil unter den Toten mit demselben Nachnamen? Der Vergleich berücksichtigt, wie alt diese Personen waren. Ein Plus zeigt, um wie viele Prozentpunkte der Anteil über dem Vergleichswert liegt.",
      "What share of deaths under each surname are male? The comparison accounts for the ages of those listed. A plus sign indicates how many percentage points the share exceeds the reference by.",
      "ما نسبة الذكور بين القتلى الذين يحملون اللقب نفسه؟ تراعي المقارنة أعمار المسجلين. تدل علامة الجمع على مقدار تجاوز النسبة للقيمة المرجعية بالنقاط المئوية.",
      "מה שיעור הזכרים בקרב ההרוגים בעלי אותו שם משפחה? ההשוואה מתחשבת בגילים. סימן פלוס מציין בכמה נקודות אחוז השיעור גבוה מערך הייחוס."
    ],
    scope: [
      "Die Liste enthält keine Angaben zur politischen Unterstützung oder zur Beteiligung an Kämpfen. Aus der Abweichung lässt sich beides nicht ableiten.",
      "The list contains no information on political support or participation in combat. Neither can be inferred from the difference.",
      "لا تتضمن القائمة معلومات عن التأييد السياسي أو المشاركة في القتال ولا يمكن استنتاج أي منهما من الفارق.",
      "הרשימה אינה כוללת מידע על תמיכה פוליטית או השתתפות בלחימה. אי אפשר להסיק אותן מהפער."
    ],
    explain: [
      "Für jedes Lebensjahr ermitteln wir den männlichen Anteil unter allen Gelisteten, ab 90 Jahren gemeinsam. Für jeden Eintrag einer Namensgruppe zählen wir den Anteil seines Alters als Erwartungswert. Die Summe geteilt durch die Gruppengröße ergibt den Vergleichsanteil. Gemeinsame Ereignisse und kleine Fallzahlen können große Ausschläge verursachen. Die Tabelle zeigt keine Signifikanztests.",
      "We use the male share of all listed deaths at each age, pooling ages 90 and above. We sum these shares for people in the selected group and divide by its size. Small counts and deaths in the same incident can produce large differences. These are descriptive comparisons only.",
      "نحسب نسبة الذكور لكل عمر في القائمة كلها ونجمع الأعمار من 90 فما فوق. نجمع النسب الموافقة لأعمار أفراد المجموعة ونقسم على عددهم. قد تنشأ فروق كبيرة بسبب قلة الحالات أو وقوع وفيات في الحادثة نفسها. هذه مقارنة وصفية فقط.",
      "מחשבים את שיעור הזכרים בכל שנת גיל ברשימה כולה, ומאחדים את גילי 90 ומעלה. מסכמים את השיעורים המתאימים לגילים בקבוצה ומחלקים בגודלה. מספרים קטנים ומקרי מוות באותו אירוע עשויים ליצור פערים גדולים. ההשוואה תיאורית בלבד."
    ],
    population: [
      "Der Median teilt die Namensgruppen nach der Zahl ihrer Einträge in zwei Hälften. Die Größe der jeweiligen Bevölkerung vor dem Krieg ist unbekannt. Die Zahlen erlauben daher keine Sterberate pro Familie.",
      "The median divides surname groups into two halves by number of entries. Without pre-war population counts per surname we cannot calculate mortality rates by family.",
      "يقسم الوسيط مجموعات الألقاب إلى نصفين حسب عدد السجلات. لا تتوفر أعداد السكان لكل لقب قبل الحرب لحساب معدل الوفيات.",
      "החציון מחלק את קבוצות השמות לשני חצאים לפי מספר הרשומות. בלי גודל האוכלוסייה לפני המלחמה לפי שם אין לחשב שיעורי תמותה למשפחה."
    ],
    median: ["Median", "Median", "الوسيط", "חציון"],
    mean: ["Mittelwert", "Mean", "المتوسط", "ממוצע"],
    group: ["Nachname", "Surname", "اللقب", "שם משפחה"],
    groups: ["Namensgruppen", "Surname groups", "مجموعات الألقاب", "קבוצות שמות"],
    size: ["Tote", "Deaths", "القتلى", "הרוגים"],
    male: ["Männlich", "Male", "ذكور", "זכרים"],
    female: ["Weiblich", "Female", "إناث", "נקבות"],
    expected: ["Nach Alter erwartet", "Expected by age", "المتوقع حسب العمر", "צפוי לפי גיל"],
    delta: ["Differenz", "Difference", "الفارق", "פער"],
    pp: ["Pkt.", "pp", "نقطة", "נק׳"],
    age: ["Alter", "Age", "العمر", "גיל"],
    prev: ["Zurück", "Previous", "السابق", "הקודם"],
    next: ["Weiter", "Next", "التالي", "הבא"],
    small: ["Unter 50 Einträge. Einzelne Fälle haben großes Gewicht.", "Fewer than 50 records. Individual cases have a large effect.", "أقل من 50 سجلاً. لكل حالة أثر كبير.", "פחות מ־50 רשומות. לכל מקרה השפעה גדולה."],
    share: ["Männlicher Anteil der gesamten Altersgruppe", "Male share across this age group", "نسبة الذكور في الفئة العمرية كلها", "שיעור הזכרים בכל קבוצת הגיל"],
    link: ["Zum Altersvergleich", "Compare ages", "إلى المقارنة العمرية", "להשוואה לפי גיל"],
    per: ["Tote je Nachname", "deaths per surname", "وفيات لكل لقب", "הרוגים לכל שם"],
  };
  const locale = window.NUMLOC || "de-DE";
  const l = key => ui[key][["de", "en", "ar", "he"].indexOf(window.LANG)] || ui[key][0];
  const nf = new Intl.NumberFormat(locale);
  const dec = new Intl.NumberFormat(locale, {maximumFractionDigits: 1, minimumFractionDigits: 1});
  const signed = new Intl.NumberFormat(locale, {maximumFractionDigits: 1, minimumFractionDigits: 1, signDisplay: "exceptZero"});
  const pct = value => dec.format(value) + " %";
  const sizes = families.map(f => f.n).sort((a,b) => a-b);
  const mid = Math.floor(sizes.length / 2);
  const median = (sizes[mid] + sizes[Math.floor((sizes.length-1)/2)]) / 2;
  const medianNote = l("median") + " " + nf.format(median) + " " + l("per") + ".";
  const modes = ["all", "adult", "child"];
  function row(f, i, mode) {
    const adult = mode !== "child", child = mode !== "adult";
    const n = (adult ? f.n - f.kids : 0) + (child ? f.kids : 0);
    const m = (adult ? f.m - f.boys : 0) + (child ? f.boys : 0);
    const expected = (adult ? f.expectedAdult : 0) + (child ? f.expectedChild : 0);
    const observed = n ? 100*m/n : null, reference = n ? 100*expected/n : null;
    return {i, k:f.k, n, m, expected, observed, reference, diff:n ? observed-reference : null};
  }
  const rows = Object.fromEntries(modes.map(mode => [mode, families.map((f,i) => row(f,i,mode))]));
  const total = sizes.reduce((n,x) => n+x, 0);
  const root = document.getElementById("vergleich");
  const delta = d => '<bdi class="diff">' + signed.format(d) + ' ' + l("pp") + '</bdi>';
  const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const name = s => escape(s.replace(/(^|[ -])\p{L}/gu, c=>c.toUpperCase()));
  const label = (n,v) => '<span><small>'+l(n)+'</small><bdi>'+v+'</bdi></span>';
  function detail(i) {
    return '<div class="age-detail"><strong>'+l("heading")+'</strong>' + modes.map(mode=>{
      const r=rows[mode][i];
      if (!r.n) return "";
      return '<div class="age-line"><div><b>'+l(mode)+' · '+nf.format(r.n)+'</b>'+delta(r.diff)+'</div><div>'+
        label("male",nf.format(r.m)+' · '+pct(r.observed))+label("female",nf.format(r.n-r.m))+
        label("expected",dec.format(r.expected)+' · '+pct(r.reference))+'</div></div>';
    }).join("") + '<p>'+l("scope")+' <a href="familien.html#vergleich">'+l("link")+'</a></p></div>';
  }

  const cols = {k:"group",n:"size",observed:"male",reference:"expected",diff:"delta"};
  const limit=20;
  let sort="n", order=-1, page=0;
  root.innerHTML = `<h3 id="compareHeading">${l("heading")}</h3>
    <p>${l("intro")}</p>
    <p><strong>${l("overview")}</strong></p>
    <div class="age-overview">${label("groups",nf.format(sizes.length))}${label("mean",dec.format(total/sizes.length))}${label("median",nf.format(median))}</div>
    <details><summary>${l("method")}</summary><p>${l("explain")}</p>
    <p>${l("population")} <a href="https://www.pcbs.gov.ps/Downloads/book2442.pdf#page=43">PCBS 2017 ↗</a></p></details>
    <div class="age-controls"><label>${l("age")}<select id="ageMode">${modes.map(m=>`<option value="${m}" ${m==="adult"?"selected":""}>${l(m)}</option>`).join("")}</select></label>
    <label>${l("min")}<select id="ageMin">${[1,20,50,100,200].map(n=>`<option ${n===50?"selected":""}>${n}</option>`).join("")}</select></label></div>
    <p id="ageBase"></p><p id="ageAbove" aria-live="polite"></p><p>${l("scope")}</p>
    <p class="age-jumps"><a href="familien.html#namen">${l("jump")}</a> <a href="familien.html#idfPressFiles">${l("dossier")}</a></p>
    <table aria-labelledby="compareHeading"><thead><tr>${Object.entries(cols).map(([k,v])=>`<th><button data-sort="${k}">${l(v)}</button></th>`).join("")}</tr></thead><tbody></tbody></table>
    <div class="age-pages"><button data-move="-1">${l("prev")}</button><span aria-live="polite"></span><button data-move="1">${l("next")}</button></div>`;
  const mode=root.querySelector("#ageMode"), min=root.querySelector("#ageMin");
  function render() {
    const source=rows[mode.value];
    const n=source.reduce((sum,r)=>sum+r.n,0), m=source.reduce((sum,r)=>sum+r.m,0);
    const visible=source.filter(r=>r.n>=Number(min.value));
    root.querySelector("#ageAbove").textContent=nf.format(visible.filter(r=>r.diff>0).length)+" / "+nf.format(visible.length)+" "+l("above");
    visible.sort((a,b)=>order*(sort==="k"?a.k.localeCompare(b.k):a[sort]-b[sort]) || b.n-a.n || a.i-b.i);
    root.querySelector("#ageBase").textContent=l("share")+" · "+nf.format(m)+" / "+nf.format(n)+" ("+pct(m*100/n)+")"+(+min.value<50?" · "+l("small"):"");
    root.querySelectorAll("[data-sort]").forEach(b=>{
      const active=sort===b.dataset.sort;
      b.parentElement.setAttribute("aria-sort",active?(order===1?"ascending":"descending"):"none");
      b.textContent=l(cols[b.dataset.sort])+(active?(order===1?" ↑":" ↓"):"");
    });
    const first=page*limit, last=Math.min(first+limit,visible.length);
    root.querySelector("tbody").innerHTML=visible.slice(first,last).map(r=>`<tr>
      <td><button data-group="${r.i}" dir="ltr">${name(r.k)}</button></td><td>${nf.format(r.n)}</td>
      <td>${pct(r.observed)}<small>${nf.format(r.m)}</small></td>
      <td>${pct(r.reference)}<small>${dec.format(r.expected)}</small></td>
      <td>${delta(r.diff)}</td></tr>`).join("");
    const controls=root.querySelector(".age-pages");
    controls.firstElementChild.disabled=page===0;
    controls.lastElementChild.disabled=last>=visible.length;
    controls.querySelector("span").textContent=(last?nf.format(first+1)+"–"+nf.format(last):"0")+" / "+nf.format(visible.length);
  }
  root.addEventListener("change",()=>{page=0;render();});
  root.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if (!button) return;
    if (button.dataset.group) { open(+button.dataset.group); return; }
    const key=button.dataset.sort;
    if(key) {
      order=key===sort?-order:key==="k"?1:-1;
      sort=key; page=0;
    } else if (button.dataset.move) page+=Number(button.dataset.move);
    render();
    if(button.dataset.move) root.querySelector("table").scrollIntoView({block:"start"});
  });
  render();
  return {detail,medianNote};
};
