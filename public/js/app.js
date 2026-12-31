(() => {
  "use strict";

  // ---------------------------------------------------------------- language (/shared/biest-lang.js)
  const EN = window.BIEST_LANG === "en";
  const L = typeof window.L === "function" ? window.L : (d) => d;
  // Falltexte: englisches Parallelfeld <feld>_en, sonst Deutsch
  const tx = (o, k) => (EN && o[k + "_en"] != null && o[k + "_en"] !== "" ? o[k + "_en"] : o[k]);
  const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // ---------------------------------------------------------------- constants
  const CATS = {
    K1: { label: L("Anschlag gestoppt", "Attack stopped"), short: L("Anschlag", "attack"), color: "#2a6fb0", desc: L("Die Quellen dokumentieren einen Angriff des Getöteten. Ob der tödliche Schuss rechtmäßig war, wird hier nicht beurteilt.", "Sources document an attack by the person killed. We do not assess whether the fatal shot was lawful.") },
    K2: { label: L("Angriff behauptet", "Attack alleged"), short: L("behauptet", "alleged"), color: "#c98a12", desc: L("Ein Angriff wird berichtet. Andere Quellen widersprechen oder eine unabhängige Bestätigung fehlt.", "An attack is alleged. Other sources dispute it or independent confirmation is lacking.") },
    K3: { label: L("Konfrontation", "Confrontation"), short: L("Konfrontation", "confrontation"), color: "#7a4fa8", desc: L("Mindestens eine Quelle berichtet von einer Auseinandersetzung, etwa mit Steinwürfen. Die Rolle des Getöteten kann dabei offenbleiben.", "At least one source describes a confrontation, such as stone-throwing. The role of the person killed may be unclear.") },
    K4: { label: L("Überfall oder Beschuss", "Assault or shooting"), short: L("Überfall", "assault"), color: "#d6493d", desc: L("Die Berichte beschreiben einseitige Gewalt von Siedlern oder Wachleuten. Sie nennen keine Gewalthandlung des Getöteten.", "The accounts describe one-sided violence by settlers or guards and report no violent act by the person killed.") },
    PZ: { label: L("Wahrscheinlich zivil", "Probably civilian"), color: "#538782", desc: L("Die Berichte sprechen eher für Zivilisten oder Wachleute. Der Treffer oder die Einsatzrolle ist nicht abschließend geklärt.", "The evidence favours civilians or guards, with uncertainty about the fatal shot or duty status.") },
    S: { label: L("Sicherheitskräfte", "Security forces"), color: "#394a67", desc: L("Mehrere Berichte ordnen die tödlichen Treffer israelischen Sicherheitskräften zu. Die Fälle bleiben zum Vergleich sichtbar.", "Multiple accounts attribute the fatal shots to Israeli forces. These cases remain visible for comparison.") },
    PS: { label: L("Wahrscheinlich Sicherheitskräfte", "Probably security forces"), color: "#927244", desc: L("Die Belege sprechen überwiegend für Soldaten oder Polizisten. Der tödliche Treffer lässt sich ihnen nicht sicher zuordnen.", "The evidence favours soldiers or police officers, but attribution of the fatal shot remains uncertain.") },
    U: { label: L("Zuordnung offen", "Attribution open"), short: L("offen", "open"), color: "#807b71", desc: L("Schütze oder Einsatzrolle bleiben offen. Diese Kategorie kann auch dokumentierte Angreifer enthalten.", "The shooter or their role remains uncertain. This group may include documented attackers.") },
  };
  const CONFIDENCE = {
    high: L("Gut belegt", "Well supported"),
    probable: L("Wahrscheinlich", "Probable"),
    disputed: L("Offen · Widerspruch", "Open · Conflicting accounts"),
    insufficient: L("Offen · Belege unzureichend", "Open · Insufficient evidence"),
  };
  const GROUPS = {
    Z: L("Zivile Zuordnung", "Civilian attribution"),
    PZ: CATS.PZ.label, S: CATS.S.label, PS: CATS.PS.label, U: CATS.U.label,
  };
  const groupOf = (c) => c.cat.startsWith("K") ? "Z" : c.cat;
  // Keep the original 14-person selection addressable after the second review on the same day.
  const reviewOf = (c) => c.reviewBatch || c.attributionReview;
  const ROLES = {
    A: L("Anschlag belegt", "Documented attacker"),
    M: L("Messerangriff behauptet", "Alleged knife attack"),
    V: L("Anderer Angriff strittig", "Other disputed attack"),
    S: L("Steinwurf berichtet", "Stone-throwing reported"),
    H: L("Handgemenge", "Physical struggle"),
    R: L("Abwehr oder Straßensperre", "Defensive action or roadblock"),
    N: L("Kein eigener Angriff belegt", "No personal attack established"),
  };
  const BT = {
    Z: L("Zivilisten", "Civilians"),
    U: L("Status offen", "Status unclear"),
    S: L("Sicherheitskräfte", "Security forces"),
    W: L("Andere Zuordnung", "Other category"),
    X: L("Kein Listentreffer", "No list match"),
    T: L("Nach Stichtag", "After cutoff"),
  };
  const SRC = {
    A: { label: L("Israelische Behörde äußert sich", "Israeli authority has commented"), short: L("IDF/Polizei", "IDF/police"), cls: "src-a" },
    M: { label: L("Israelische Medien", "Israeli media"), short: L("israel. Medien", "Israeli media"), cls: "src-m" },
    N: { label: L("Israelische NGO", "Israeli NGO"), short: L("israel. NGO", "Israeli NGO"), cls: "src-n" },
    I: { label: L("Internationale Medien", "International media"), short: "international", cls: "src-i" },
    P: { label: L("Nur UN, palästinensische oder arabische Quellen", "UN, Palestinian or Arab sources only"), short: L("nur UN/palästinensisch", "UN/Palestinian only"), cls: "src-p" },
  };
  const SRC_ORDER = ["A", "M", "N", "I", "P"];
  const BIEST_LC = EN ? "en" : "de";
  let UNTIL;
  const UPDATE_FROM = "2026-10-05";
  const BT_UNTIL = "2026-10-31";
  const CAT_ORDER = Object.keys(CATS);
  const YEARS = ["2023", "2024", "2025", "2026"];
  const STATUS = { Z: L("Zivilist", "Civilian"), S: L("Sicherheitskraft", "Security personnel") };
  const STATUS_PL = { Z: L("Zivilisten", "Civilians"), S: L("Sicherheitskräfte", "Security personnel") };
  const DEAD = (n) => L(`${n} Tote`, `${n} dead`);
  const STATUS_COLOR = { Z: "#2a6fb0", S: "#c98a12" };

  const population = [
    [2016, 2803411], [2017, 2856691], [2018, 2921170], [2019, 2986714], [2020, 3053183], [2021, 3120448],
    [2022, 3188387], [2023, 3256906], [2024, 3325905], [2025, 3395260], [2026, 3464858],
  ];

  // Vorfälle (siehe Quellenangaben unter den Diagrammen)
  const SETTLER_INC = [
    { label: "IDF/Shin Bet", color: "#2a6fb0", values: [1045, 682, 867, 660], notes: ["ganzes Jahr", "", "", "nur 1. Halbjahr"], notes_en: ["full year", "", "", "first half only"] },
    { label: "OCHA", color: "#c98a12", values: [1291, 1449, 1836, 2159], notes: ["ganzes Jahr", "", "", "bis 19. Oktober"], notes_en: ["full year", "", "", "to 19 October"] },
  ];
  const PAL_ATTACKS = [
    { label: L("IDF „Terroranschläge“", "IDF ‘terror attacks’"), color: "#2a6fb0", values: [847, 258, 57, null], notes: ["", "", "", "keine Jahreszahl"], notes_en: ["", "", "", "no annual figure"] },
    { label: L("Shin Bet „bedeutende Anschläge“", "Shin Bet ‘significant attacks’"), color: "#c98a12", values: [414, null, 68, 21], notes: ["", "nicht belegt", "", "nur 1. Halbjahr"], notes_en: ["", "not documented", "", "first half only"] },
  ];

  // ---------------------------------------------------------------- helpers
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const NUM_LOCALE = EN ? "en-GB" : "de-DE";
  const de = (v) => v.toLocaleString(NUM_LOCALE);
  const fmtDate = (iso) => { const [y, m, d] = iso.split("-"); return EN ? `${+d} ${MON_EN[+m - 1]} ${y}` : `${+d}.${+m}.${y}`; };
  const HOSTS = {
    "aurdip.org": "DCIP", "wvtf.org": "NPR / WVTF", "streetinsider.com": "Reuters", "yahoo.com": "AP", "washingtonpost.com": "Washington Post",
    "timesofisrael.com": "Times of Israel", "haaretz.com": "Haaretz", "ynetnews.com": "Ynet", "ynet.co.il": "Ynet",
    "jpost.com": "Jerusalem Post", "jns.org": "JNS", "israelnationalnews.com": "Arutz 7", "israelhayom.com": "Israel Hayom",
    "tps.co.il": "TPS", "t.me": "IDF (Telegram)", "terrorism-info.org.il": "ITIC", "jewishpress.com": "Jewish Press",
    "algemeiner.com": "Algemeiner", "thejc.com": "Jewish Chronicle", "jewishvirtuallibrary.org": "JVL", "themedialine.org": "Media Line",
    "i24news.tv": "i24", "longwarjournal.org": "Long War Journal",
    "thejc.com": "The Jewish Chronicle",
    "statistics.btselem.org": "B’Tselem", "btselem.org": "B’Tselem", "yesh-din.org": "Yesh Din",
    "ochaopt.org": "OCHA", "unocha.org": "OCHA", "un.org": "OHCHR", "reliefweb.int": "B’Tselem/ReliefWeb", "hrw.org": "HRW",
    "english.wafa.ps": "WAFA", "pchrgaza.org": "PCHR", "imemc.org": "IMEMC", "aljazeera.com": "Al Jazeera",
    "reuters.com": "Reuters", "theguardian.com": "Guardian", "npr.org": "NPR", "bbc.com": "BBC", "edition.cnn.com": "CNN",
    "middleeasteye.net": "MEE", "972mag.com": "+972", "ccrjustice.org": "CCR (FOIA)", "en.wikipedia.org": "Wikipedia",
    "nbcnews.com": "NBC", "abc17news.com": L("CNN (Syndikation)", "CNN (syndication)"), "arabnews.com": "Arab News", "gulfnews.com": "Gulf News", "stgmobile.jpost.com": "Jerusalem Post",
  };
  const hostLabel = (url) => {
    try {
      const h = new URL(url).hostname.replace(/^www\./, "");
      return HOSTS[h] || h;
    } catch { return L("Quelle", "Source"); }
  };
  const linkList = (urls) => urls.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(hostLabel(u))} ↗</a>`).join("<br />");

  // shared hover tooltip
  const tip = document.createElement("div");
  tip.className = "wb-tip";
  tip.setAttribute("role", "status");
  document.body.appendChild(tip);
  function bindTips(root) {
    root.querySelectorAll("[data-tip]").forEach((el) => {
      const show = (e) => {
        tip.innerHTML = el.dataset.tip;
        tip.classList.add("on");
        const x = e.clientX ?? el.getBoundingClientRect().left;
        const y = e.clientY ?? el.getBoundingClientRect().top;
        const w = tip.offsetWidth;
        tip.style.left = `${Math.min(Math.max(x - w / 2, 8), window.innerWidth - w - 8)}px`;
        tip.style.top = `${y - tip.offsetHeight - 12}px`;
      };
      el.addEventListener("pointermove", show);
      el.addEventListener("pointerdown", show);
      el.addEventListener("pointerleave", () => tip.classList.remove("on"));
      el.addEventListener("focus", (e) => { const r = el.getBoundingClientRect(); show({ clientX: r.left + r.width / 2, clientY: r.top }); });
      el.addEventListener("blur", () => tip.classList.remove("on"));
    });
  }

  // ---------------------------------------------------------------- category overview
  function renderCats(pal) {
    const tot = Object.fromEntries(CAT_ORDER.map((k) => [k, 0]));
    pal.forEach((c) => (tot[c.cat] += c.n));
    $("#cat-grid").innerHTML = CAT_ORDER.map((k, i) => `
      <article class="cat-card" style="--cat:${CATS[k].color}">
        <span class="cat-num">${k.startsWith("K") ? L("Zivil", "Civilian") + " · " + (i + 1) : L("Zuordnung", "Attribution")}</span>
        <h3>${CATS[k].label}</h3>
        <strong>${tot[k]}</strong>
        <p>${CATS[k].desc}</p>
      </article>`).join("");

    // stacked bars per year
    const byYear = YEARS.map((y) => {
      const row = Object.fromEntries(CAT_ORDER.map((k) => [k, 0]));
      pal.filter((c) => c.date.startsWith(y)).forEach((c) => (row[c.cat] += c.n));
      return row;
    });
    const max = Math.max(...byYear.map((r) => CAT_ORDER.reduce((a, k) => a + r[k], 0)));
    $("#cat-year-chart").innerHTML = `
      <ul class="wb-legend">${CAT_ORDER.map((k) => `<li><i style="background:${CATS[k].color}"></i>${CATS[k].label}</li>`).join("")}</ul>
      <div class="stack-rows">
      ${YEARS.map((y, i) => {
        const r = byYear[i];
        const sum = CAT_ORDER.reduce((a, k) => a + r[k], 0);
        const segs = CAT_ORDER.filter((k) => r[k]).map((k) =>
          `<span class="stack-seg" tabindex="0" style="width:${(r[k] / max) * 100}%;background:${CATS[k].color}"
            data-tip="<b>${y} · ${CATS[k].label}</b>${r[k]} ${r[k] === 1 ? L("Toter", "dead") : L("Tote", "dead")}"
            aria-label="${y}, ${CATS[k].label}: ${r[k]}">${r[k] / max > 0.045 ? r[k] : ""}</span>`).join("");
        return `<div class="stack-row"><span class="stack-year">${y}${y === "2023" ? "*" : y === "2026" ? "**" : ""}</span><span class="stack-track">${segs}</span><strong>${sum}</strong></div>`;
      }).join("")}
      </div>
      <p class="chart-source">${L(`* ab 7. Oktober · ** bis ${UNTIL}`, `* from 7 October · ** to ${UNTIL}`)}</p>`;
    bindTips($("#cat-year-chart"));
  }

  function bindRecent(id, reset, filter) {
    const hash = "#" + id + "-neu";
    const recent = $("#" + id + "-recent");
    const show = () => {
      reset();
      recent.checked = true;
      filter();
      $(hash).scrollIntoView();
    };
    recent.addEventListener("change", () => {
      if (!recent.checked && location.hash === hash) {
        history.replaceState(null, "", location.pathname + location.search + "#" + id + "-count");
      }
      filter();
    });
    document.querySelector(`a[href="${hash}"]`).addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      history.pushState(null, "", "?lang=" + BIEST_LC + hash);
      show();
    });
    window.addEventListener("popstate", () => { if (location.hash === hash) show(); });
    if (location.hash === hash) show();
  }

  // ---------------------------------------------------------------- palestinian cases
  function renderPal(pal) {
    const sel = $("#pal-cat");
    sel.insertAdjacentHTML("beforeend", CAT_ORDER.map((k) => `<option value="${k}">${CATS[k].label}</option>`).join(""));
    const role = $("#pal-role");
    const recent = $("#pal-recent");
    const attribution = $("#pal-attribution");
    const confidence = $("#pal-confidence");
    const reviewed = $("#pal-reviewed");
    Object.entries(GROUPS).forEach(([code, label]) => attribution.add(new Option(label, code)));
    Object.entries(CONFIDENCE).forEach(([code, label]) => confidence.add(new Option(label, code)));
    Object.entries(ROLES).forEach(([code, label]) => role.add(new Option(label, code)));
    const tbody = $("#pal-cases tbody");
    tbody.innerHTML = pal.map((c) => `
      <tr data-cat="${c.cat}" data-year="${c.date.slice(0, 4)}" data-src="${c.src}" class="${c.src === "P" ? "row-weak" : ""}">
        <td data-label="${L("Datum / Ort", "Date / place")}"><div><strong>${fmtDate(c.date)}</strong><br />${esc(tx(c, "place"))}${c.deathDate ? `<small class="bt-info">${L("Gestorben am", "Died")} ${fmtDate(c.deathDate)}</small>` : ""}</div></td>
        <td data-label="${L("Getötete", "Killed")}"><div>${esc(tx(c, "victims"))}${c.n > 1 ? `<br /><span class="wb-n">${DEAD(c.n)}</span>` : ""}</div></td>
        <td data-label="${L("Rolle der Person", "Person’s role")}"><div><span class="role-badge">${ROLES[c.role]}</span>${esc(tx(c,"roleNote"))}</div></td>
        <td data-label="${L("Schütze / Todesursache", "Shooter / cause of death")}"><div><b>${esc(tx(c, "shooter"))}</b><small class="attribution">BIEST · ${GROUPS[groupOf(c)]}</small>${c.bt ? `<small class="bt-info">B’Tselem · ${BT[c.bt]}</small>` : ""}</div></td>
        <td data-label="${L("Sicherheit der Zuordnung", "Confidence in attribution")}"><div><span class="confidence ${esc(c.confidence)}">${CONFIDENCE[c.confidence]}</span><small class="reviewed-date">${fmtDate(c.attributionReview)}</small></div></td>
        <td data-label="${L("Hergang / Verfahren", "Events / proceedings")}"><div>${groupOf(c) === "Z" ? `<span class="cat-badge" style="--cat:${CATS[c.cat].color}">${CATS[c.cat].label}</span> ` : ""}${esc(tx(c, "context"))}${c.legal !== "–" ? `<small class="legal">${esc(tx(c,"legal"))}</small>` : ""}</div></td>
        <td data-label="${L("Belege", "Sources")}"><div><span class="src-badge ${SRC[c.src].cls}" title="${SRC[c.src].label}">${SRC[c.src].short}</span><br />${linkList(c.links)}</div></td>
      </tr>`).join("");
    const rows = [...tbody.rows];
    const filter = () => {
      const q = $("#pal-q").value.trim().toLocaleLowerCase(BIEST_LC);
      const cat = sel.value;
      const year = $("#pal-year").value;
      const src = $("#pal-src").value;
      const bt = $("#pal-bt").value;
      let dead = 0;
      rows.forEach((row, i) => {
        const show = (!role.value || pal[i].role === role.value)
          && (!recent.checked || pal[i].date >= UPDATE_FROM)
          && (!reviewed.value || reviewOf(pal[i]) === reviewed.value)
          && (!confidence.value || pal[i].confidence === confidence.value)
          && (!attribution.value || groupOf(pal[i]) === attribution.value)
          && (!bt || pal[i].bt === bt) && (!q || row.textContent.toLocaleLowerCase(BIEST_LC).includes(q)) && (!cat || row.dataset.cat === cat) && (!year || row.dataset.year === year) && (!src || (src === "IL" ? "AMN".includes(row.dataset.src) : row.dataset.src === src));
        row.hidden = !show;
        if (show) dead += pal[i].n;
      });
      $("#pal-count").textContent = L(`${dead} von ${rows.length} Personen`, `${dead} of ${rows.length} people`);
    };
    const controls = ["#pal-q","#pal-cat","#pal-year","#pal-src","#pal-bt","#pal-role","#pal-attribution","#pal-confidence","#pal-reviewed"].map($);
    controls.forEach((el) => el.addEventListener(el.type === "search" ? "input" : "change", () => {
      if (el === sel && sel.value) attribution.value = "";
      if (el === attribution && attribution.value) sel.value = "";
      filter();
    }));
    const apply = (code = "", group = "", level = "", review = "") => {
      controls.forEach((el) => { el.value = ""; });
      recent.checked = false;
      reviewed.value = review;
      confidence.value = level;
      role.value = code;
      attribution.value = group;
      filter();
    };
    $("#pal-reset").addEventListener("click", () => apply());
    const cell = (code, group) => {
      const n = pal.filter((c) => (!code || c.role === code) && (!group || groupOf(c) === group)).length;
      const title = [ROLES[code] || L("Alle Rollen", "All roles"), GROUPS[group] || L("gesamt","total"), n].join(" · ");
      return n ? `<td><a href="?lang=${EN ? "en" : "de"}&amp;rolle=${code}&amp;zuordnung=${group}#pal-count" aria-label="${title}" data-role="${code}" data-group="${group}">${n}</a></td>` : "<td>0</td>";
    };
    $("#role-summary").innerHTML = [...Object.entries(ROLES), ["", L("Gesamt", "Total")]].map(([code, label]) =>
      `<tr><th scope="row">${label}</th>${Object.keys(GROUPS).map((group) => cell(code, group)).join("")}${cell(code,"")}</tr>`).join("");
    const loadSelection = () => {
      const q = new URLSearchParams(location.search);
      apply(q.get("rolle") || "", q.get("zuordnung") || "", q.get("sicherheit") || "", q.get("pruefung") || "");
      if (q.has("person")) {
        $("#pal-q").value = q.get("person");
        filter();
      }
    };
    loadSelection();
    const updateURL = () => {
      const url = new URL(location.href);
      if (url.hash === "#pal-neu" && !recent.checked) url.hash = "pal-count";
      url.searchParams.delete("person");
      for (const [key, val] of [["rolle",role.value],["zuordnung",attribution.value],["sicherheit",confidence.value],["pruefung",reviewed.value]]) {
        if (val) url.searchParams.set(key, val);
        else url.searchParams.delete(key);
      }
      history.replaceState(null, "", url);
    };
    controls.forEach((el) => el.addEventListener("change", updateURL));
    $("#pal-reset").addEventListener("click", updateURL);
    recent.addEventListener("change", updateURL);
    $("#role-summary").addEventListener("click", (e) => {
      const a = e.target.closest("a[data-role]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      history.pushState(null, "", a.href);
      apply(a.dataset.role, a.dataset.group);
      $("#pal-count").scrollIntoView();
    });
    window.addEventListener("popstate", loadSelection);
    bindRecent("pal", () => apply(), filter);
    // Initial anchors may be positioned before the asynchronous summary has a height.
    if (["#fallauswahl","#pal-count","#rollen"].includes(location.hash)) {
      document.getElementById(location.hash.slice(1)).scrollIntoView({ behavior: "instant" });
    }

    const tot = Object.fromEntries(SRC_ORDER.map((k) => [k, { f: 0, t: 0 }]));
    pal.forEach((c) => { tot[c.src].f += 1; tot[c.src].t += c.n; });
    $("#src-summary").innerHTML = SRC_ORDER.filter((k) => tot[k].f).map((k) =>
      `<li><span class="src-badge ${SRC[k].cls}">${SRC[k].short}</span> ${SRC[k].label} · <b>${L(`${tot[k].t} Personen`, `${tot[k].t} people`)}</b></li>`).join("");
  }

  // ---------------------------------------------------------------- israeli cases
  function renderIsr(isr) {
    // year chart, list A – direkt aus der Fallliste gezählt
    const a = {};
    isr.filter((c) => c.list === "A").forEach((c) => {
      const y = c.date.slice(0, 4);
      a[y] = a[y] || { total: 0, Z: 0, S: 0 };
      c.victims.forEach((v) => { a[y].total += 1; a[y][v.status] = (a[y][v.status] || 0) + 1; });
    });
    const max = Math.max(...YEARS.map((y) => (a[y] ? a[y].total : 0)));
    $("#isr-year-chart").innerHTML = `
      <ul class="wb-legend"><li><i style="background:${STATUS_COLOR.Z}"></i>${STATUS_PL.Z}</li><li><i style="background:${STATUS_COLOR.S}"></i>${STATUS_PL.S}</li></ul>
      <div class="stack-rows">
      ${YEARS.map((y) => {
        const r = a[y] || { total: 0, Z: 0, S: 0 };
        const segs = ["Z", "S"].filter((k) => r[k]).map((k) =>
          `<span class="stack-seg" tabindex="0" style="width:${(r[k] / max) * 100}%;background:${STATUS_COLOR[k]}"
            data-tip="<b>${y} · ${STATUS_PL[k]}</b>${DEAD(r[k])}"
            aria-label="${y}, ${STATUS_PL[k]}: ${r[k]}">${r[k] / max > 0.06 ? r[k] : ""}</span>`).join("");
        return `<div class="stack-row"><span class="stack-year">${y}${y === "2023" ? "*" : y === "2026" ? "**" : ""}</span><span class="stack-track">${segs}</span><strong>${r.total}</strong></div>`;
      }).join("")}
      </div>
      <p class="chart-source">${L(`* ab 7. Oktober · ** bis ${UNTIL} · ohne Ost-Jerusalem, Allenby, Militäreinsätze und Anschläge in Israel`, `* from 7 October · ** to ${UNTIL} · excluding East Jerusalem, Allenby, military operations and attacks inside Israel`)}</p>`;
    bindTips($("#isr-year-chart"));

    const tbody = $("#isr-cases tbody");
    function comparison(c, v) {
      if (["D", "E"].includes(c.list)) return "";
      if (c.date > BT_UNTIL) return "after";
      return v.btMatch === true ? "yes" : v.btMatch === false ? "no" : "";
    }
    const renderRow = (c) => {
      const names = c.victims.map((v) => {
        const group = comparison(c, v);
        const label = group === "after" ? `<small class="bt-info">B’Tselem · ${BT.T}</small>` :
          group === "no" ? `<small class="bt-info">${L("Sonderfall", "Special case")}</small>` : "";
        return `${esc(tx(v, "name"))}${v.age ? ` (${esc(tx(v, "age"))})` : ""}${label}`;
      }).join("<br />");
      const person = c.victims[0];
      const statusTxt = STATUS[person.status];
      const flagTxt = c.flags.map((f, i) => (EN && Array.isArray(c.flags_en) && c.flags_en[i]) || f);
      const flags = c.flags.length ? `<br /><span class="wb-flag">${esc(flagTxt.join(" · "))}</span>` : "";
      return `
      <tr data-list="${c.list}" data-status="${person.status}">
        <td data-label="${L("Datum / Ort", "Date / place")}"><div><strong>${fmtDate(c.date)}</strong><br />${esc(tx(c, "place"))}${c.deathDate ? `<small class="bt-info">${L("Gestorben am", "Died")} ${fmtDate(c.deathDate)}</small>` : ""}</div></td>
        <td data-label="${L("Getötete", "Killed")}"><div>${names}${c.victims.length > 1 ? `<br /><span class="wb-n">${DEAD(c.victims.length)}</span>` : ""}</div></td>
        <td data-label="${L("Rolle der Person", "Person’s role")}"><div><b>${statusTxt}</b><br />${esc(tx(person, "role"))}</div></td>
        <td data-label="${L("Schütze / Todesursache", "Shooter / cause of death")}"><div><b>${esc(tx(person, "shooter") || tx(c, "shooter"))}</b><br />${esc(tx(c, "type"))}${flags}</div></td>
        <td data-label="${L("Täter / Ausgang", "Perpetrator / outcome")}"><div>${c.perp === c.shooter ? "" : esc(tx(c, "perp")) + "<br />"}${c.affiliation ? `<i>${esc(tx(c, "affiliation"))}</i><br />` : ""}${esc(tx(c, "outcome"))}</div></td>
        <td data-label="${L("Belege", "Sources")}"><div>${linkList(c.links)}</div></td>
      </tr>`;
    };
    const filter = () => {
      const q = $("#isr-q").value.trim().toLocaleLowerCase(BIEST_LC);
      const list = $("#isr-list").value;
      const st = $("#isr-status").value;
      const bt = $("#isr-bt").value;
      // One incident may include people in different comparison groups.
      const recent = $("#isr-recent").checked;
      const visible = isr.filter((c) => (!list || c.list === list) && (!recent || c.date >= UPDATE_FROM)).flatMap((c) =>
        c.victims.filter((v) => (!st || v.status === st) && (!bt || comparison(c, v) === bt))
          .map((person) => ({...c, victims: [person]})));
      tbody.innerHTML = visible.map(renderRow).join("");
      const cases = new Set();
      let dead = 0;
      [...tbody.rows].forEach((row, i) => {
        row.hidden = !!q && !row.textContent.toLocaleLowerCase(BIEST_LC).includes(q);
        if (!row.hidden) { cases.add(visible[i].id); dead++; }
      });
      $("#isr-count").textContent = L(`${cases.size} ${cases.size === 1 ? "Vorfall" : "Vorfälle"} · ${dead} Tote`, `${cases.size} ${cases.size === 1 ? "incident" : "incidents"} · ${dead} dead`);
    };
    ["#isr-q", "#isr-status", "#isr-bt"].forEach((s) => $(s).addEventListener(s === "#isr-q" ? "input" : "change", filter));
    $("#isr-list").addEventListener("change", () => {
      $("#isr-bt").value = "";
      $("#isr-bt").disabled = ["D", "E"].includes($("#isr-list").value);
      filter();
    });
    const reset = () => {
      $("#isr-q").value = $("#isr-status").value = "";
      $("#isr-list").value = "A";
      $("#isr-bt").disabled = false;
      $("#isr-bt").value = "";
      $("#isr-recent").checked = false;
    };
    document.querySelector('a[href="#isr-bt"]').addEventListener("click", () => {
      reset();
      $("#isr-bt").value = "no";
      filter();
    });
    filter();
    bindRecent("isr", reset, filter);
  }

  // ---------------------------------------------------------------- kennzahlen aus den daten
  function renderStats(data) {
    const pal = data.palestinians;
    const isrA = data.israelis.filter((c) => c.list === "A").flatMap((c) => c.victims);
    const sum = (arr) => arr.reduce((t, c) => t + c.n, 0);
    const [y, m, d] = data.updated.split("-");
    const [uy, um, ud] = data.period[1].split("-");
    const months = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
    UNTIL = EN ? `${+ud} ${MONTHS_EN[+um - 1]}` : `${+ud}. ${months[+um - 1]}`;
    const stats = {
      updated: EN ? `${+d} ${MON_EN[+m - 1]} ${y}` : `${d}.${m}.${y}`,
      until: EN ? `${+ud} ${MON_EN[+um - 1]} ${uy}` : `${+ud}.${+um}.${uy}`,
      "isr-total": isrA.length,
      "isr-z": isrA.filter((v) => v.status === "Z").length,
      "isr-s": isrA.filter((v) => v.status === "S").length,
      "pal-cases": pal.length,
      "pal-dead": sum(pal),
      "pal-clear": sum(pal.filter((c) => groupOf(c) === "Z")),
      "pal-sec": sum(pal.filter((c) => c.cat === "S")),
      "pal-pz": sum(pal.filter((c) => c.cat === "PZ")),
      "pal-ps": sum(pal.filter((c) => c.cat === "PS")),
      "pal-probable": sum(pal.filter((c) => c.confidence === "probable")),
      "pal-reviewed": sum(pal.filter((c) => c.attributionReview)),
      "pal-high": sum(pal.filter((c) => c.confidence === "high")),
      "pal-disputed": sum(pal.filter((c) => c.confidence === "disputed")),
      "pal-insufficient": sum(pal.filter((c) => c.confidence === "insufficient")),
      "pal-probable-attacks": sum(pal.filter((c) => c.confidence === "probable" && c.role === "A")),
      "pal-u": sum(pal.filter((c) => c.cat === "U")),
      "pal-attacks": sum(pal.filter((c) => c.role === "A")),
      "pal-open-attacks": sum(pal.filter((c) => c.cat === "U" && c.role === "A")),
      "pal-k1": sum(pal.filter((c) => groupOf(c) === "Z" && c.role === "A")),
      indicted: pal.filter((c) => /angeklagt/i.test(c.legal)).length, // deutsches Feld ist maßgeblich
    };
    document.querySelectorAll("[data-stat]").forEach((el) => {
      if (el.dataset.stat in stats) el.textContent = String(stats[el.dataset.stat]);
    });
  }

  // ---------------------------------------------------------------- grouped bars
  function groupedBars(el, legendEl, series) {
    legendEl.innerHTML = series.map((s) => `<li><i style="background:${s.color}"></i>${esc(s.label)}</li>`).join("");
    const max = Math.max(...series.flatMap((s) => s.values.filter((v) => v != null)));
    el.innerHTML = `<div class="gbars">${YEARS.map((y, i) => `
      <div class="gbar-group">
        <div class="gbar-cols">
          ${series.map((s) => {
            const v = s.values[i];
            const noteTxt = EN && s.notes_en ? s.notes_en[i] : s.notes[i];
            const note = noteTxt ? ` · ${noteTxt}` : "";
            if (v == null) return `<span class="gbar gbar-empty" tabindex="0" data-tip="<b>${y} · ${esc(s.label)}</b>${L("keine Zahl", "no figure")}${note}" aria-label="${y}, ${esc(s.label)}: ${L("keine Zahl", "no figure")}">–</span>`;
            return `<span class="gbar" tabindex="0" style="height:${(v / max) * 100}%;background:${s.color}" data-tip="<b>${y} · ${esc(s.label)}</b>${de(v)}${note}" aria-label="${y}, ${esc(s.label)}: ${de(v)}${note}"><em>${de(v)}${s.notes[i] && /Halbjahr|^bis /.test(s.notes[i]) ? "*" : ""}</em></span>`;
          }).join("")}
        </div>
        <span class="gbar-year">${y}</span>
      </div>`).join("")}</div>
      <p class="chart-source">${L("* Teiljahr", "* part of year")}</p>`;
    bindTips(el);
  }

  // ---------------------------------------------------------------- population (unverändert)
  function renderPopulationTable() {
    $("#population-table").innerHTML = population
      .map(([year, value]) => `<tr><td>${year}</td><td>${value.toLocaleString(NUM_LOCALE)}</td></tr>`)
      .join("");
  }

  function renderPopulationChart() {
    const chart = $("#population-chart");
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    const width = mobile ? 390 : 900;
    const height = mobile ? 300 : 340;
    const plot = mobile ? { left: 52, right: 25, top: 42, bottom: 48 } : { left: 74, right: 25, top: 42, bottom: 52 };
    const floor = 2700000;
    const ceiling = 3500000;
    const innerWidth = width - plot.left - plot.right;
    const innerHeight = height - plot.top - plot.bottom;
    const x = (index) => plot.left + (index / (population.length - 1)) * innerWidth;
    const y = (value) => plot.top + ((ceiling - value) / (ceiling - floor)) * innerHeight;
    const baseline = height - plot.bottom;
    const points = population.map(([, value], index) => [x(index), y(value)]);
    const linePath = points.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${points.at(-1)[0].toFixed(1)},${baseline} L${points[0][0].toFixed(1)},${baseline} Z`;
    const ticks = [2800000, 3000000, 3200000, 3400000];
    const grid = ticks.map((tick) => {
      const tickY = y(tick);
      return `<line class="chart-grid-line" x1="${plot.left}" y1="${tickY}" x2="${width - plot.right}" y2="${tickY}" />
        <text class="chart-axis-label" x="${plot.left - (mobile ? 8 : 12)}" y="${tickY + 4}" text-anchor="end">${(tick / 1000000).toLocaleString(NUM_LOCALE, { maximumFractionDigits: 1 })}${mobile ? "" : L(" Mio.", "m")}</text>`;
    }).join("");
    const years = population.map(([year], index) => {
      if (index % 2 !== 0 && index !== population.length - 1) return "";
      return `<text class="chart-year-label" x="${x(index)}" y="${height - 17}" text-anchor="middle">${year}</text>`;
    }).join("");
    const markers = population.map(([year, value], index) => {
      const px = x(index);
      const py = y(value);
      const labelClass = index === 0 ? " chart-label-first" : index === population.length - 1 ? " chart-label-last" : "";
      const showLabel = index === 0 || index === population.length - 1 || (!mobile && index % 2 === 0);
      const labelX = mobile && index === 0 ? px + 7 : mobile && index === population.length - 1 ? px - 2 : px;
      const anchor = mobile && index === 0 ? "start" : mobile && index === population.length - 1 ? "end" : "middle";
      const label = showLabel
        ? `<text class="chart-point-label${labelClass}" x="${labelX}" y="${py - 15}" text-anchor="${anchor}">${(value / 1000000).toLocaleString(NUM_LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</text>`
        : "";
      return `${label}<circle class="chart-point" cx="${px}" cy="${py}" r="${mobile ? 4 : 5}"><title>${year}: ${value.toLocaleString(NUM_LOCALE)}</title></circle>`;
    }).join("");
    chart.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="population-chart-title population-chart-desc">
        <title id="population-chart-title">${L("Palästinensische Bevölkerung in Judäa und Samaria 2016 bis 2026", "Palestinian population in Judea and Samaria, 2016 to 2026")}</title>
        <desc id="population-chart-desc">${L("Die PCBS-Reihe steigt von 2,80 Millionen im Jahr 2016 auf 3,46 Millionen in der Projektion für 2026.", "The PCBS series rises from 2.80 million in 2016 to 3.46 million in the projection for 2026.")}</desc>
        ${mobile ? `<text class="chart-unit-label" x="9" y="25">${L("Mio.", "million")}</text>` : ""}
        ${grid}
        <path class="chart-area" d="${areaPath}" />
        <path class="chart-line" d="${linePath}" />
        ${markers}
        ${years}
      </svg>`;
  }

  // ---------------------------------------------------------------- video: Hochformat auf schmalen Bildschirmen
  (function chooseVideo() {
    const v = document.getElementById("js-video");
    if (!v || !window.matchMedia("(max-width: 760px) and (orientation: portrait)").matches) return;
    v.poster = v.dataset.posterPortrait;
    v.querySelector("source").src = v.dataset.srcPortrait;
    v.classList.add("is-portrait");
    v.load();
  })();

  // ---------------------------------------------------------------- video: englische Untertitel (Sprecherstimme bleibt deutsch)
  (function englishSubtitles() {
    const v = document.getElementById("js-video");
    if (!v || !EN) return;
    const t = document.createElement("track");
    t.kind = "subtitles";
    t.srclang = "en";
    t.label = "English";
    t.src = "/js/video/untertitel_en.vtt?v=20261008";
    v.insertBefore(t, v.querySelector("track"));
    [...v.textTracks].forEach((tt) => { tt.mode = tt.language === "en" ? "showing" : "disabled"; });
    // Chromium schaltet bei der automatischen Spurwahl zusätzlich die deutsche Spur ein; zwei gleichzeitig
    // sichtbare Spuren kann das Video-Menü nicht erzeugen, eine Auswahl der Nutzer bleibt also unberührt
    v.textTracks.addEventListener("change", () => {
      const tr = [...v.textTracks];
      if (tr.filter((tt) => tt.mode === "showing").length > 1) tr.forEach((tt) => { if (tt.language !== "en") tt.mode = "disabled"; });
    });
  })();

  // ---------------------------------------------------------------- boot
  renderPopulationTable();
  renderPopulationChart();
  window.matchMedia("(max-width: 760px)").addEventListener("change", renderPopulationChart);
  groupedBars($("#settler-chart"), $("#settler-legend"), SETTLER_INC);
  groupedBars($("#attack-chart"), $("#attack-legend"), PAL_ATTACKS);

  fetch("/js/data/cases.json?v=20261231b")
    .then((r) => r.json())
    .then((data) => {
      renderStats(data);
      renderCats(data.palestinians);
      renderPal(data.palestinians);
      renderIsr(data.israelis);
    })
    .catch(() => {
      $("#pal-count").textContent = L("Fallliste konnte nicht geladen werden.", "Case list could not be loaded.");
    });
})();
