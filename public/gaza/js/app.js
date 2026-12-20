/* Gaza-Statistik — 2D-Module (SVG), Tooltip, Tabellen. */
(async function () {
  const get = async n => (await fetch("data/" + n)).json();
  // revision.json entsteht nur, wenn beim Build eine Vorfassung der Liste vorlag — ohne sie entfaellt das Update-Kapitel.
  const getOpt = async n => { try { const r = await fetch("data/" + n); return r.ok ? await r.json() : null; } catch (e) { return null; } };
  const [META, PYR, SEX, INF, NAT, TL, REV] = await Promise.all(
    ["meta.json", "pyramid.json", "sexratio.json", "infants.json", "natural.json", "timeline.json"].map(get)
      .concat(getOpt("revision.json")));
  window.PYR = PYR; // fuer pyramid3d.js
  window.SEXBYAGE = SEX.byAge; // Einzeljahres-Daten fuer die Pyramide
  window.TOTAL_KILLED = META.killed_total;
  document.dispatchEvent(new CustomEvent("pyr-data"));

  const nf = new Intl.NumberFormat(window.NUMLOC || "de-DE");
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const C = { m: css("--m"), f: css("--f"), est: css("--est"), grid: css("--grid"), axis: css("--axis"),
              muted: css("--muted"), ink: css("--ink"), ink2: css("--ink-2") };

  // Jungen-Ueberhang 12–17: maennliche Tote ueber dem demografisch erwarteten
  // Verhaeltnis (105:100). Wird in Check 2 geregelt und im Rechner verbraucht.
  const BOYS_SURPLUS = Math.round(SEX.byAge.filter(d => d.age >= 12 && d.age <= 17)
    .reduce((s, d) => s + Math.max(0, d.m - 1.045 * d.f), 0));

  // ---------- Zahlen im Fliesstext ----------
  // Was sich mit einer neuen Fassung der Liste aendert, steht im HTML und in den Uebersetzungen nur
  // als Platzhalter (<span data-n="…"> fuer Zahlen, <span data-d="…"> fuer Daten) und wird hier gefuellt.
  const IDF_CLAIM = META.idf_claim;                             // oeffentliche IDF-Angabe getoeteter Kaempfer
  // Scenario only: assume the share aged 60+ also applies to the reported natural deaths.
  const NAT_REFERENCE = Math.round(NAT.list_60plus / NAT.natural_60plus_share);
  const NAT_PERCENT = NAT.natural_60plus_share * 100;
  // Lancet-Fortschreibung: Survey-Niveau (Gewalttote bis 5.1.2025) + seither gemeldete Tote. Die nachtraeglich
  // vom Justizkomitee anerkannten Faelle bleiben draussen — fruehere Todesfaelle, die das Survey-Niveau schon abdeckt.
  const SINCE_LANCET = META.killed_total - (NAT.lancet.moh_at_date || 45805);
  const LATE_REG = REV ? REV.since_lancet.committee : 0;
  const LANCET_BASE = Math.round(NAT.lancet.violent_est + SINCE_LANCET - LATE_REG);
  const NUM = {
    named: META.named, total: META.killed_total, idf: IDF_CLAIM,
    inf_expected: INF.expected_natural_infant_deaths_war_period, inf_listed: INF.listed_under1,
    inf_war: INF.warborn_under1, inf_pre: INF.prewar_born,
    over60: NAT.list_60plus, nat_cap: NAT_REFERENCE, nat_pct: NAT_PERCENT,
    rubble: NAT.under_rubble, base_rubble: META.killed_total + NAT.under_rubble,
    daghmash: META.fam_daghmash, rev_removed: REV ? REV.removed : null,
    over60_pct: Math.round(NAT.list_60plus / META.named * 1000) / 10,
    // MoH-Jahresbericht 2025 (Check 3): Kriegsanteil 70,1 % auf die heutige Gesamtzahl uebertragen
    moh_share_total: Math.round(META.killed_total * 0.701 / 500) * 500,
  };
  // Kalenderjahr 2025 der laufenden Zaehlung, zerlegt (build_revision.py) — Vergleich mit dem Jahresbericht
  const Y25 = REV && REV.year2025, MOH_WAR_2025 = 17286;
  if (Y25) Object.assign(NUM, {
    y25_increase: Y25.increase, y25_committee: Y25.committee, y25_days: Y25.committee_days, y25_new: Y25.new,
    y25_recovered: Y25.recovered, y25_succumbed: Y25.succumbed, y25_other: Y25.other,
    y25_rest: Y25.without_committee, y25_gap: Math.abs(MOH_WAR_2025 - Y25.without_committee),
  });
  const DATES = { list_asof: META.list_asof, data_updated: META.data_updated };
  const DATELOC = window.DATELOC || LOCALE;   // ausgeschriebene Daten im Text
  const longDate = iso => new Date(iso).toLocaleDateString(DATELOC, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  function fillNumbers() {
    document.querySelectorAll("[data-n]").forEach(e => { const v = NUM[e.dataset.n]; if (v != null) e.textContent = nf.format(v); });
    document.querySelectorAll("[data-d]").forEach(e => { const v = DATES[e.dataset.d]; if (v) e.textContent = longDate(v); });
    const lb = document.getElementById("lancetBase"); if (lb) lb.textContent = "~" + nf.format(LANCET_BASE);
    document.querySelectorAll('[data-if="rev"]').forEach(e => { e.hidden = !REV; });   // Verweise aufs Update-Kapitel
    // Balkenbreite relativ zum Jahresanstieg 2025 (gleiche Skala wie der Vergleich im MoH-Block)
    document.querySelectorAll("[data-w]").forEach(e => {
      const v = NUM[e.dataset.w];
      if (v != null && NUM.y25_increase) e.style.setProperty("--w", (v / NUM.y25_increase * 100).toFixed(1) + "%");
    });
  }
  fillNumbers();
  document.addEventListener("i18n-done", fillNumbers);   // die Uebersetzung ersetzt Absaetze samt Platzhaltern

  // Quickset-Knoepfe unter einem Regler: setzen ihn und markieren sich selbst.
  function wireQuick(quickId, slider, onSet) {
    const box = document.getElementById(quickId);
    box.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      slider.value = b.dataset.v; onSet();
    });
    return () => box.querySelectorAll("button").forEach(b =>
      b.classList.toggle("active", +b.dataset.v === +slider.value));
  }

  // ---------- Tooltip ----------
  const tip = document.getElementById("tooltip");
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.min(x + 14, innerWidth - r.width - 10) + "px";
    tip.style.top = Math.min(y + 14, innerHeight - r.height - 10) + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  window.__tip = { showTip, hideTip, nf };

  // ---------- KPIs ----------
  document.getElementById("kpis").innerHTML = [
    [META.killed_total, t("kpi.total")],
    [META.named, t("kpi.named")],
    // Minderjaehrige und Frauen direkt aus der Namensliste gezaehlt — nachpruefbar, anders als die
    // Sammelangaben des MoH (die Frauen-Zahl dort wird seit Langem nicht mehr fortgeschrieben).
    [META.kids_list, t("kpi.children")],
    [META.women_list, t("kpi.women")],
    [META.injured, t("kpi.injured")],
    [META.famine, t("kpi.famine", new Date(META.famine_asof).toLocaleDateString(DATELOC, { month: "short", year: "numeric", timeZone: "UTC" }))],
  ].map(([v, l]) => `<div class="kpi"><b>${nf.format(v)}</b><span>${l}</span></div>`).join("");
  document.getElementById("asof").textContent =
    t("asof", longDate(META.data_updated), longDate(META.list_asof), META.list_release);

  // ---------- Listen-Update (revision.js) ----------
  if (window.renderRevision) window.renderRevision(REV, { nf, showTip, hideTip, rubble: NAT.under_rubble });

  // ---------- SVG-Helfer ----------
  const S = "http://www.w3.org/2000/svg";
  const el = (n, a) => { const e = document.createElementNS(S, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const txt = (e, s) => { e.textContent = s; return e; };
  function frame(mount, W, H) {
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" });
    document.querySelector(mount).appendChild(svg); return svg;
  }
  function yGrid(svg, x0, x1, y, v, fmt) {
    svg.appendChild(el("line", { x1: x0, x2: x1, y1: y, y2: y, class: "grid-line" }));
    svg.appendChild(txt(el("text", { x: x0 - 8, y: y + 4, "text-anchor": "end", class: "axis-label" }), fmt));
  }
  const table = (mount, head, rows) => {
    document.querySelector(mount).innerHTML =
      `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>` +
      rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("") + "</tbody></table>";
  };

  // ---------- Wochen-Chart + Ereignisse ----------
  (function weekly() {
    const wk = TL.weeks, W = 960, L = 56, R = 16, B = 46, ph = 254;
    const pw = W - L - R;
    const x = i => L + i / wk.length * pw, bw = pw / wk.length;
    // Ereignisse sitzen ueber der Woche, in die sie fallen. Liegen zwei zu dicht beieinander,
    // weicht das spaetere in eine zweite Reihe aus — sonst verdeckt ein Punkt den anderen.
    const EV = (window.EVENTS || []).slice().sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
    const DOT_GAP = 14, DOT_ROW = 15, rowEnd = [], DAY = 864e5, ts = d => Date.parse(d);
    const POS = EV.map(e => {
      let i = 0; while (i + 1 < wk.length && wk[i + 1].w <= e.d) i++;
      // Faellt das Ereignis in eine Woche ohne Meldungen (z. B. Mitte Nov 2023), gilt die naeher liegende vorhandene.
      if (i + 1 < wk.length && ts(e.d) - ts(wk[i].w) >= 7 * DAY &&
          ts(wk[i + 1].w) - ts(e.d) < ts(e.d) - (ts(wk[i].w) + 6 * DAY)) i++;
      const cx = x(i) + bw / 2;
      let row = 0; while (rowEnd[row] != null && cx - rowEnd[row] < DOT_GAP) row++;
      rowEnd[row] = cx;
      return { cx, row };
    });
    const T = 18 + DOT_ROW * Math.max(1, rowEnd.length), H = T + ph + B;
    const max = Math.ceil(Math.max(...wk.map(d => d.killed)) / 1000) * 1000;
    const y = v => T + ph - v / max * ph;
    const svg = frame("#weekly", W, H);
    for (let g = 0; g <= max; g += 1000) yGrid(svg, L, W - R, y(g), g, nf.format(g));
    // Monats-Ticks (jeder 3.)
    wk.forEach((d, i) => {
      const dt = new Date(d.w);
      if (dt.getDate() <= 7 && dt.getMonth() % 3 === 0)
        svg.appendChild(txt(el("text", { x: x(i), y: H - 24, class: "axis-label" }),
          dt.toLocaleDateString(LOCALE, { month: "short", year: "2-digit" })));
    });
    svg.appendChild(el("line", { x1: L, x2: W - R, y1: y(0), y2: y(0), class: "axis-line" }));
    wk.forEach((d, i) => {
      const h = y(0) - y(d.killed);
      if (h <= 0) return;
      svg.appendChild(el("rect", { x: x(i), y: y(d.killed), width: Math.max(bw - 1, 1.4), height: h, fill: C.m, rx: 1.2 }));
    });
    // Hover (naechste Woche)
    const hover = el("rect", { x: L, y: T, width: pw, height: ph, fill: "transparent" });
    svg.appendChild(hover);
    hover.addEventListener("mousemove", ev => {
      const r = svg.getBoundingClientRect();
      const i = Math.max(0, Math.min(wk.length - 1, Math.floor((ev.clientX - r.left) / r.width * W - L) / bw | 0));
      const d = wk[i], dt = new Date(d.w);
      // Wochen-Chronik: toedlichster Tag, 10.000er-Schwellen, zugehoerige Ereignisse
      let chron = "";
      if (d.top) chron += `<br><span class="tt-h">${t("wk.tip.top", new Date(d.top[0]).toLocaleDateString(LOCALE), nf.format(d.top[1]))}</span>`;
      const prev = i > 0 ? wk[i - 1].cum : 0;
      if (d.cum && prev && Math.floor(d.cum / 10000) > Math.floor(prev / 10000))
        chron += `<br><span class="tt-h">${t("wk.tip.thresh", nf.format(Math.floor(d.cum / 10000) * 10000))}</span>`;
      const wkEnd = new Date(dt); wkEnd.setDate(wkEnd.getDate() + 7);
      (window.EVENTS || []).forEach(e => {
        const ed = new Date(e.d);
        const et = ((window.EVENTS_I18N || {})[e.d] || {})[LANG]?.t || e.t;
        if (ed >= dt && ed < wkEnd) chron += `<br><span class="tt-h">${t("wk.tip.event", et)}</span>`;
      });
      showTip(`<div class="tt-h">${t("wk.tip.week", dt.toLocaleDateString(LOCALE))}</div><b>${nf.format(d.killed)}</b> ${t("wk.tip.new")}` +
        (d.cum ? `<br><span class="tt-h">${t("wk.tip.cum", nf.format(d.cum))}</span>` : "") + chron, ev.clientX, ev.clientY);
    });
    hover.addEventListener("mouseleave", hideTip);
    // Ereignis-Punkte
    const panel = document.getElementById("eventPanel");
    // Laufende Zahlen in Ereignistexten ({truce_total} …) kommen aus den aktuellen Daten.
    const TOK = REV ? { truce_total: REV.truce.total, truce_committee: REV.truce.committee, truce_new: REV.truce.new,
      truce_recovered: REV.truce.recovered, truce_succumbed: REV.truce.succumbed } : {};
    const fillTok = s => s.replace(/\{([a-z_]+)\}/g, (m, k) => TOK[k] != null ? nf.format(TOK[k]) : "–");
    const dots = [];
    let cur = 0;
    function openEvent(idx) {
      cur = idx;
      const e = EV[idx];
      dots.forEach((d, k) => d.setAttribute("fill", k === idx ? C.ink2 : "#242423"));
      const side = s => e.press.filter(p => p.side === s).map(p =>
        `<li><a href="${p.url}" target="_blank" rel="noopener">„${p.title}“</a><span class="outlet">${p.outlet}</span></li>`).join("");
      const A = side("A"), B = side("B"), N = side("N");
      const tr = ((window.EVENTS_I18N || {})[e.d] || {})[LANG] || {};
      panel.hidden = false;
      panel.innerHTML = `<div class="evnav"><button type="button" data-step="-1"${idx === 0 ? " disabled" : ""}>${t("ev.prev")}</button>
        <span class="evpos">${idx + 1} / ${EV.length}</span>
        <button type="button" data-step="1"${idx === EV.length - 1 ? " disabled" : ""}>${t("ev.next")}</button></div>
        <h3>${tr.t || e.t}</h3><div class="date">${longDate(e.d)}</div>
        <p class="desc">${fillTok(tr.d || e.desc)}</p>
        <div class="press">
          <div><h4>GUARDIAN · HAARETZ · AL JAZEERA · +972</h4><ul>${A || `<li class="empty">${t("press.empty")}</li>`}</ul></div>
          <div><h4>JPOST · TIMES OF ISRAEL · FOX · CAMERA</h4><ul>${B || `<li class="empty">${t("press.empty")}</li>`}</ul></div>
          ${N ? `<div class="press-wide"><h4>${t("press.inst")}</h4><ul>${N}</ul></div>` : ""}
        </div>`;
    }
    EV.forEach((e, idx) => {
      const cx = POS[idx].cx, cy = T - 12 - DOT_ROW * POS[idx].row;
      const dot = el("circle", { cx, cy, r: 5.5, fill: "#242423", stroke: C.ink2, "stroke-width": 1.4, cursor: "pointer" });
      const hit = el("circle", { cx, cy, r: 8, fill: "transparent", cursor: "pointer" });
      dots.push(dot);
      [dot, hit].forEach(c => {
        c.addEventListener("click", () => { openEvent(idx); panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
        c.addEventListener("mousemove", ev => showTip(`<div class="tt-h">${new Date(e.d).toLocaleDateString(LOCALE, { timeZone: "UTC" })}</div>${(((window.EVENTS_I18N || {})[e.d] || {})[LANG] || {}).t || e.t}`, ev.clientX, ev.clientY));
        c.addEventListener("mouseleave", hideTip);
      });
      svg.appendChild(dot); svg.appendChild(hit);
    });
    // Blaettern im Panel: erreicht jedes Ereignis auch dort, wo die Punkte zum Antippen zu klein sind.
    panel.addEventListener("click", ev => {
      const b = ev.target.closest("button[data-step]");
      if (b && !b.disabled) openEvent(Math.max(0, Math.min(EV.length - 1, cur + +b.dataset.step)));
    });
    openEvent(Math.max(0, EV.findIndex(e => e.d === "2023-10-17")));
    table("#weeklyTable", [t("wk.col.week"), t("wk.col.new"), t("wk.col.cum")],
      wk.map(d => [new Date(d.w).toLocaleDateString(LOCALE), nf.format(d.killed), d.cum ? nf.format(d.cum) : "–"]));
  })();

  // ---------- Saeuglings-Check ----------
  (function infants() {
    const I = INF;
    document.getElementById("infantStats").innerHTML = [
      [I.listed_under1, t("inf.1")],
      [I.prewar_born, t("inf.2")],
      [I.warborn_under1, t("inf.3")],
      [I.expected_natural_infant_deaths_war_period, t("inf.4")],
    ].map(([v, l]) => `<div class="stat"><b>${nf.format(v)}</b><span>${l}</span></div>`).join("");
    // --- Regler: Saeuglinge als natuerliche Tote abziehen -------------------
    // Scenario only. Birth month does not establish cause of death.
    const infS = document.getElementById("infSlider"), infO = document.getElementById("infOut"),
          infNote = document.getElementById("infDeductNote");
    infS.max = I.listed_under1;
    // Schnellwahl: Werte aus den Daten (die Zahlen in der Beschriftung fuellt fillNumbers)
    [0, I.warborn_under1, I.prewar_born, I.listed_under1].forEach((v, i) => {
      const b = document.querySelectorAll("#infQuick button")[i]; if (b) b.dataset.v = v;
    });
    const markInf = wireQuick("infQuick", infS, () => infUpdate());
    function infUpdate() {
      const v = Math.min(+infS.value, I.listed_under1);
      infO.textContent = nf.format(v);
      markInf();
      const pct = (v / I.listed_under1 * 100).toFixed(0);
      infNote.innerHTML = v === 0
        ? t("inf.note.none", nf.format(I.listed_under1))
        : t("inf.note.some", nf.format(v), nf.format(I.listed_under1), pct);
      document.dispatchEvent(new CustomEvent("infant-deduct", { detail: { n: v } }));
    }
    infS.addEventListener("input", infUpdate);
    infUpdate();

    const months = Object.keys(I.prewar_birthmonth_ramp);
    const vals = months.map(m => I.prewar_birthmonth_ramp[m]);
    const W = 960, H = 300, L = 46, R = 16, T = 16, B = 52, pw = W - L - R, ph = H - T - B;
    const max = 90, bw = pw / months.length;
    const y = v => T + ph - v / max * ph;
    const svg = frame("#infantRamp", W, H);
    for (let g = 0; g <= max; g += 30) yGrid(svg, L, W - R, y(g), g, g);
    svg.appendChild(el("line", { x1: L, x2: W - R, y1: y(0), y2: y(0), class: "axis-line" }));
    const MN = Array.from({ length: 12 }, (_, i) =>
      new Date(2024, i, 1).toLocaleDateString(LOCALE, { month: "short" }));
    months.forEach((m, i) => {
      const v = vals[i], X = L + i * bw + 3;
      svg.appendChild(el("rect", { x: X, y: y(v), width: bw - 6, height: y(0) - y(v), fill: C.m, rx: 3 }));
      const [yy, mm] = m.split("-");
      svg.appendChild(txt(el("text", { x: X + (bw - 6) / 2, y: H - 30, "text-anchor": "middle", class: "axis-label" }),
        MN[+mm - 1] + " " + yy.slice(2)));
      if (i === months.length - 2) // Endpunkt-Label (selektiv)
        svg.appendChild(txt(el("text", { x: X + (bw - 6) / 2, y: y(v) - 7, "text-anchor": "middle",
          fill: C.ink2, "font-size": "12" }), v));
      const hit = el("rect", { x: L + i * bw, y: T, width: bw, height: ph, fill: "transparent" });
      hit.addEventListener("mousemove", ev => showTip(`<div class="tt-h">${t("inf.tip", MN[+mm - 1] + " " + yy)}</div><b>${v}</b> ${t("inf.tip2")}`, ev.clientX, ev.clientY));
      hit.addEventListener("mouseleave", hideTip);
      svg.appendChild(hit);
    });
    table("#infantTable", [t("inf.col.month"), t("inf.col.n")], months.map((m, i) => [m, vals[i]]));
    const counts = I.warborn_birthmonth;
    const end = META.list_asof.slice(0, 7);
    const last = Object.keys(counts).sort().at(-1);
    const peak = Math.max(1, ...Object.values(counts));
    const chart = document.getElementById("infantWar");
    chart.innerHTML = `<h3>${t("inf.monthTitle", nf.format(I.warborn_under1))}</h3>
      <p class="note">${t("inf.monthNote", longDate(META.list_asof))}</p>`;
    for (let year = 2023; year <= +end.slice(0, 4); year++) {
      let total = 0, cells = "";
      for (let i = 1; i <= 12; i++) {
        const month = String(i).padStart(2, "0"), key = year + "-" + month;
        if (key < "2023-10" || key > end) { cells += "<span></span>"; continue; }
        const value = counts[key];
        total += value ?? 0;
        const full = new Date(key + "-01").toLocaleDateString(DATELOC, {month:"long",year:"numeric",timeZone:"UTC"});
        const text = value == null ? "–" : nf.format(value);
        cells += `<span aria-label="${full} · ${value == null ? t("inf.empty") : text}" role="img">
          <b>${text}</b><i style="height:${value ? Math.max(2, 60 * value / peak) : 0}px"></i><small>${month}</small></span>`;
      }
      chart.insertAdjacentHTML("beforeend", `<div class="birth-row"><strong>${year} · ${total ? nf.format(total) : t("inf.empty")}</strong>
        <div class="birth-months" dir="ltr">${cells}</div></div>`);
    }
    if (last && last < end) chart.insertAdjacentHTML("beforeend", `<p class="note">${t("inf.gap",
      new Date(last + "-01").toLocaleDateString(DATELOC, {month:"long",year:"numeric",timeZone:"UTC"}))}</p>`);
    document.getElementById("infantVerdict").innerHTML =
      t("inf.verdict", nf.format(I.expected_natural_infant_deaths_war_period), nf.format(I.assumptions.births_per_year),
        nf.format(I.assumptions.imr_per_1000), nf.format(I.listed_under1), nf.format(I.warborn_total), I.assumptions.war_months, nf.format(I.warborn_under1));
  })();

  // ---------- Geschlechterverhaeltnis ----------
  (function sexratio() {
    // --- Regler: Anteil des Jungen-Ueberhangs 12–17, der als Kaempfer zaehlt ---
    // Frueher eine Ja/Nein-Checkbox im Rechner. Der Uebergang ist aber graduell,
    // also gehoert er als Regler in das Kapitel, das ihn begruendet.
    document.getElementById("boysTotal").textContent = nf.format(BOYS_SURPLUS);
    const boysS = document.getElementById("boysSlider"), boysO = document.getElementById("boysOut"),
          boysNote = document.getElementById("boysDeductNote");
    const markBoys = wireQuick("boysQuick", boysS, () => boysUpdate());
    function boysUpdate() {
      const pct = +boysS.value, n = Math.round(BOYS_SURPLUS * pct / 100);
      boysO.textContent = pct + " %";
      markBoys();
      boysNote.innerHTML = pct === 0
        ? t("boys.note.none")
        : t("boys.note.some", nf.format(n), nf.format(BOYS_SURPLUS));
      document.dispatchEvent(new CustomEvent("boys-deduct", { detail: { n } }));
    }
    boysS.addEventListener("input", boysUpdate);
    boysUpdate();

    const rows = SEX.byAge, W = 960, H = 360, L = 56, R = 20, T = 18, B = 44, pw = W - L - R, ph = H - T - B;
    const x = a => L + a / 90 * pw, y = p => T + ph - p / 100 * ph;
    const smooth = rows.map((r, i) => {
      const win = rows.slice(Math.max(0, i - 1), i + 2);
      const m = win.reduce((s, w) => s + w.m, 0), f = win.reduce((s, w) => s + w.f, 0);
      return { age: r.age, share: m + f ? m / (m + f) * 100 : null, m: r.m, f: r.f };
    });
    const svg = frame("#sexratio", W, H);
    for (let g = 0; g <= 100; g += 25) yGrid(svg, L, W - R, y(g), g, g + " %");
    for (let a = 0; a <= 90; a += 15)
      svg.appendChild(txt(el("text", { x: x(a), y: H - 22, "text-anchor": "middle", class: "axis-label" }), a));
    svg.appendChild(txt(el("text", { x: W / 2, y: H - 6, "text-anchor": "middle", class: "axis-label" }), t("sex.axis.age")));
    // Referenz: Bevoelkerungsanteil
    const py = y(SEX.popMaleShare * 100);
    svg.appendChild(el("line", { x1: L, x2: W - R, y1: py, y2: py, stroke: C.muted, "stroke-width": 1.2 }));
    svg.appendChild(txt(el("text", { x: W - R, y: py - 6, "text-anchor": "end", fill: C.muted, "font-size": "12" }),
      t("sex.ref")));
    // Marker 12 & 18
    [[12, "12 " + t("unit.yrs")], [18, "18 " + t("unit.yrs")]].forEach(([a, l]) => {
      svg.appendChild(el("line", { x1: x(a), x2: x(a), y1: T, y2: T + ph, stroke: C.axis, "stroke-width": 1 }));
      svg.appendChild(txt(el("text", { x: x(a) + 4, y: T + 12, fill: C.muted, "font-size": "12" }), l));
    });
    const path = smooth.filter(d => d.share != null)
      .map((d, i) => (i ? "L" : "M") + x(d.age).toFixed(1) + " " + y(d.share).toFixed(1)).join(" ");
    svg.appendChild(el("path", { d: path, fill: "none", stroke: C.m, "stroke-width": 2.2, "stroke-linejoin": "round" }));
    const last = smooth[smooth.length - 1];
    svg.appendChild(txt(el("text", { x: x(88), y: y(last.share) - 10, "text-anchor": "end", fill: C.ink2, "font-size": "12.5" }),
      t("sex.line")));
    // Crosshair
    const cross = el("line", { x1: 0, x2: 0, y1: T, y2: T + ph, stroke: C.axis, "stroke-width": 1, visibility: "hidden" });
    svg.appendChild(cross);
    const hover = el("rect", { x: L, y: T, width: pw, height: ph, fill: "transparent" });
    svg.appendChild(hover);
    hover.addEventListener("mousemove", ev => {
      const r = svg.getBoundingClientRect();
      const a = Math.round(((ev.clientX - r.left) / r.width * W - L) / pw * 90);
      const d = smooth[Math.max(0, Math.min(90, a))];
      cross.setAttribute("x1", x(d.age)); cross.setAttribute("x2", x(d.age)); cross.setAttribute("visibility", "visible");
      showTip(`<div class="tt-h">${t("sex.axis.age")} ${d.age}${d.age === 90 ? "+" : ""}</div><b>${d.share.toFixed(1)} %</b> ${t("sex.tip.male")}<br>
        <span class="tt-h">${t("sex.tip.mf", nf.format(d.m), nf.format(d.f))}</span>`, ev.clientX, ev.clientY);
    });
    hover.addEventListener("mouseleave", () => { hideTip(); cross.setAttribute("visibility", "hidden"); });
    const grp = (a0, a1) => { let m = 0, f = 0; rows.forEach(r => { if (r.age >= a0 && r.age <= a1) { m += r.m; f += r.f; } });
      return (m / (m + f) * 100).toFixed(1); };
    table("#sexTable", [t("sex.axis.age"), t("col.men"), t("col.women"), t("sex.col.share")],
      [[0,4],[5,9],[10,14],[15,17],[18,29],[30,39],[40,49],[50,59],[60,69],[70,79],[80,90]].map(([a,b]) => {
        let m = 0, f = 0; rows.forEach(r => { if (r.age >= a && r.age <= b) { m += r.m; f += r.f; } });
        return [`${a}–${b}${b===90?"+":""}`, nf.format(m), nf.format(f), (m/(m+f)*100).toFixed(1)+" %"];
      }));
    document.getElementById("sexVerdict").innerHTML =
      t("sex.verdict", grp(0, 4), grp(10, 14), grp(15, 17), grp(18, 29));
  })();

  // ---------- Szenario natuerliche Tote ----------
  (function scenario() {
    const months = Object.keys(NAT.monthly_cum), cum = months.map(m => NAT.monthly_cum[m]);
    const W = 960, H = 380, L = 64, R = 20, T = 24, B = 44, pw = W - L - R, ph = H - T - B;
    const max = 80000;
    const x = i => L + i / (months.length - 1) * pw, y = v => T + ph - v / max * ph;
    const svg = frame("#scenario", W, H);
    for (let g = 0; g <= max; g += 20000) yGrid(svg, L, W - R, y(g), g, nf.format(g));
    months.forEach((m, i) => { if (m.endsWith("-01") || i === 0)
      svg.appendChild(txt(el("text", { x: x(i), y: H - 22, "text-anchor": "middle", class: "axis-label" }),
        new Date(m + "-01").toLocaleDateString(LOCALE, { month: "short" }) + " " + m.slice(2, 4))); });
    const line = (vals, color, w) => el("path", {
      d: vals.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(Math.max(0, v)).toFixed(1)).join(" "),
      fill: "none", stroke: color, "stroke-width": w, "stroke-linejoin": "round" });
    svg.appendChild(line(cum, C.m, 2.2));
    const adjPath = line(cum, C.f, 2.2); svg.appendChild(adjPath);
    // Lancet-Punkt
    const li = months.indexOf("2025-01");
    if (li > -1) {
      svg.appendChild(el("circle", { cx: x(li), cy: y(75200), r: 5, fill: C.est }));
      svg.appendChild(el("circle", { cx: x(li), cy: y(75200), r: 5, fill: "none", stroke: css("--surface"), "stroke-width": 2 }));
      svg.appendChild(txt(el("text", { x: x(li) + 9, y: y(75200) + 4, fill: C.ink2, "font-size": "12.5" }),
        t("scen.lancet")));
      svg.appendChild(el("line", { x1: x(li), x2: x(li), y1: y(75200) + 8, y2: y(NAT.monthly_cum["2025-01"]), stroke: C.est, "stroke-width": 1, opacity: .6 }));
    }
    svg.appendChild(txt(el("text", { x: x(months.length - 1) - 4, y: y(cum[cum.length - 1]) - 10, "text-anchor": "end", fill: C.ink2, "font-size": "12.5" }),
      t("scen.official")));
    const adjLabel = txt(el("text", { x: x(months.length - 1) - 4, y: 0, "text-anchor": "end", fill: C.f, "font-size": "12.5" }), "");
    svg.appendChild(adjLabel);
    const legend = `<div class="legend" style="margin:10px 4px 0">${t("scen.legend", C.m, C.f)}</div>`;
    document.getElementById("scenario").insertAdjacentHTML("beforeend", legend);
    const slider = document.getElementById("natSlider"), out = document.getElementById("natOut"),
          warn = document.getElementById("natWarn"), verdict = document.getElementById("natVerdict");
    function years(i) { const [Y, M] = months[i].split("-").map(Number); return (Y - 2023) + (M - 10) / 12; }
    function update() {
      const rate = +slider.value;
      out.textContent = nf.format(rate) + t("unit.year");
      const adj = cum.map((v, i) => v - rate * years(i));
      adjPath.setAttribute("d", adj.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(Math.max(0, v)).toFixed(1)).join(" "));
      const totalRemoved = Math.round(rate * years(months.length - 1));
      warn.hidden = totalRemoved <= NAT_REFERENCE;
      adjLabel.setAttribute("y", y(Math.max(0, adj[adj.length - 1])) + 18);
      adjLabel.textContent = rate ? t("scen.adj", nf.format(Math.round(adj[adj.length - 1]))) : "";
      verdict.innerHTML = t("scen.verdict", nf.format(rate), nf.format(totalRemoved), nf.format(cum[cum.length - 1]),
        nf.format(cum[cum.length - 1] - totalRemoved), nf.format(NAT.list_60plus), nf.format(NAT_PERCENT), nf.format(NAT_REFERENCE));
    }
    const markNat = wireQuick("natQuick", slider, () => slider.dispatchEvent(new Event("input")));
    slider.addEventListener("input", () => { update(); markNat(); }); update(); markNat();
    table("#scenTable", [t("scen.col.month"), t("scen.col.cum")], months.map((m, i) => [m, nf.format(cum[i])]));
  })();

  // ---------- Kombattanten-Abzug ----------
  (function combatants() {
    const TOTAL = META.killed_total;
    const SC = [
      { key: "none",  n: 0,     label: t("sc.none"),  sub: t("sc.none.s") },
      { key: "hamas", n: 6000,  label: t("sc.hamas"), sub: t("sc.hamas.s") },
      { key: "intel", n: 8900,  label: t("sc.intel"), sub: t("sc.intel.s") },
      { key: "idf",   n: IDF_CLAIM, label: t("sc.idf", nf.format(IDF_CLAIM)), sub: t("sc.idf.s") },
    ];
    const shareOf = n => Math.round(n / TOTAL * 100);
    const SPAN = shareOf(Math.min(...SC.filter(s => s.n).map(s => s.n))) + "–" + shareOf(Math.max(...SC.map(s => s.n)));
    const btns = document.getElementById("combatBtns");
    btns.innerHTML = SC.map(s =>
      `<button data-key="${s.key}" data-n="${s.n}">${s.label}<small>${s.sub}</small></button>`).join("");
    const stats = document.getElementById("combatStats"), verdict = document.getElementById("combatVerdict");
    function apply(n, label) {
      window.__combatN = n;   // fuer Share-Link & Wiederherstellung
      btns.querySelectorAll("button").forEach(b => b.classList.toggle("active", +b.dataset.n === n));
      // Eigene Zahl: Feld bleibt sichtbar als gewaehlte Quelle markiert
      const customEl = document.getElementById("combatCustom");
      const isCustom = n > 0 && !SC.some(s => s.n === n);
      customEl.classList.toggle("active", isCustom);
      if (!isCustom) customEl.value = "";
      document.dispatchEvent(new CustomEvent("combat-scenario", { detail: { n } }));
      const rest = TOTAL - n, share = n / TOTAL * 100;
      stats.innerHTML = [
        [nf.format(n), t("cs.deducted")],
        [nf.format(rest), t("cs.remaining")],
        [share.toFixed(1) + " %", t("cs.share")],
        [n ? (rest / n).toFixed(1) + " : 1" : "—", t("cs.per")],
      ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
      verdict.innerHTML = t("comb.verdict",
        n ? t("comb.verdict.some", share.toFixed(1), nf.format(TOTAL), (rest / n).toFixed(1)) : t("comb.verdict.none"), SPAN);
    }
    btns.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      apply(+b.dataset.n, b.textContent);
    });
    // Eigene Zahl: uebernimmt live beim Tippen (der Uebernehmen-Knopf bleibt als expliziter Weg)
    const custom = document.getElementById("combatCustom");
    const applyCustom = () => { const v = Math.max(0, Math.min(45000, Math.round(+custom.value || 0))); if (v) apply(v); };
    let customT;
    custom.addEventListener("input", () => { clearTimeout(customT); customT = setTimeout(applyCustom, 500); });
    document.getElementById("combatApply").addEventListener("click", applyCustom);
    custom.addEventListener("keydown", e => { if (e.key === "Enter") { clearTimeout(customT); applyCustom(); } });
    window.__setCombat = apply;   // Wiederherstellung aus Share-Links
    // Fairness-Default: Basis ist die MoH-Zaehlung (palaestinensische Seite), also startet
    // der Kombattanten-Abzug mit der offiziellen IDF-Angabe (israelische Seite) — aenderbar.
    apply(IDF_CLAIM);
  })();

  // ---------- Getoetet durch die eigene Seite ----------
  // Der Abzug steht jetzt OBEN in seinem Kapitel (vorher nur unten im Rechner),
  // damit er dort einstellbar ist, wo die Belege dafuer stehen.
  (function ownSide() {
    const s = document.getElementById("ownSlider"), o = document.getElementById("ownOut"),
          note = document.getElementById("ownDeductNote");
    const mark = wireQuick("ownQuick", s, () => update());
    function update() {
      const v = +s.value;
      o.textContent = nf.format(v);
      mark();
      note.innerHTML = v === 0 ? t("own.note.none") : t("own.note.some", nf.format(v));
      document.dispatchEvent(new CustomEvent("own-deduct", { detail: { n: v } }));
    }
    s.addEventListener("input", update);
    update();
  })();

  document.getElementById("ownStats").innerHTML = [
    ["~400", t("own.1")],
    ["220+", t("own.2")],
    ["60", t("own.3")],
    ["33+", t("own.4")],
    ["100–300", t("own.5")],
    ["550+", t("own.6")],
  ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");

  // ---------- Der Rechner + Kriegs-Vergleich ----------
  (function calculator() {
    const TOTAL = META.killed_total;
    const lancetBase = LANCET_BASE;            // Herleitung oben bei den Zahlen-Platzhaltern
    document.getElementById("lancetBase").textContent = "~" + nf.format(lancetBase);
    const lancetNote = document.getElementById("lancetNote");
    if (lancetNote && LATE_REG) lancetNote.innerHTML = t("calc.lancetNote", nf.format(SINCE_LANCET - LATE_REG),
      nf.format(LATE_REG), nf.format(lancetBase + LATE_REG), nf.format(NAT.lancet.violent_est));
    const bases = { moh: TOTAL, rubble: TOTAL + NAT.under_rubble, lancet: lancetBase };
    const months = Object.keys(NAT.monthly_cum);
    const [eY, eM] = months[months.length - 1].split("-").map(Number);
    const yearsTotal = (eY - 2023) + (eM - 10) / 12;
    let combatN = window.__combatN || 0;   // Kombattanten-Modul lief schon (Default: IDF-Angabe)
    const el = id => document.getElementById(id);
    const dz = v => v.toFixed(1).replace(".", ",");
    // Alle Abzuege werden in ihren Kapiteln geregelt; hier wird nur noch der
    // Stand der Regler gelesen — so kann es keinen Zustand geben, der zwischen
    // Kapitel und Rechner auseinanderlaeuft.
    function update() {
      const baseKey = document.querySelector("input[name=calcBase]:checked").value;
      const base = bases[baseKey];
      const rate = +el("natSlider").value;
      const nat = Math.round(rate * yearsTotal);
      // Treat the smaller scenario as a subset of the larger one.
      const requestedInfants = +el("infSlider").value;
      const infants = Math.max(0, requestedInfants - nat);
      const boys = Math.round(BOYS_SURPLUS * +el("boysSlider").value / 100);
      const own = +el("ownSlider").value;
      const warDead = Math.max(0, base - nat - infants);
      const fighters = combatN + boys;
      const civTotal = Math.max(0, warDead - fighters);
      const result = Math.max(0, civTotal - own);
      const civShare = warDead > 0 ? civTotal / warDead * 100 : 0;
      const ratio = fighters > 0 ? civTotal / fighters : null;
      el("calcCombat").textContent = nf.format(combatN);
      el("calcNatural").textContent = nf.format(nat);
      el("calcInfants").textContent = nf.format(infants);
      el("calcBoysN").textContent = nf.format(boys);
      el("calcOwnN").textContent = nf.format(own);
      el("calcNaturalHint").innerHTML = (rate ? t("calc.natHint", nf.format(rate), dz(yearsTotal)) + " " : "")
        + `<a href="#check3">→ Check 3</a>`;
      el("calcOverlap").hidden = !(nat > 0 && requestedInfants > 0);
      el("calcResult").textContent = nf.format(result);
      window.__calcState = { result: nf.format(result), ratio: ratio != null ? dz(ratio) : null };
      el("calcBreakdown").innerHTML = t("calc.breakdown",
        nf.format(base), nf.format(nat), nf.format(combatN),
        (infants ? t("calc.infTerm", nf.format(infants)) : "") + (boys ? t("calc.boysTerm", nf.format(boys)) : ""),
        nf.format(own), nf.format(result), dz(civShare),
        ratio != null ? "1 : " + dz(ratio) : t("calc.noCombat"));
      drawRatio(ratio);
    }
    // Vergleichs-Chart: getoetete Zivilisten je getoetetem Kombattanten (1 : X)
    const ROWS = [
      { label: t("ratio.user"), user: true },
      // Spanne der Quellen fuer diesen Krieg: IDF-Angabe (untere) bis geleakte Intel-DB (obere Grenze)
      { label: t("ratio.span", IDF_CLAIM / 1000), lo: (TOTAL - IDF_CLAIM) / IDF_CLAIM, hi: (TOTAL - 8900) / 8900 },
      { label: t("ratio.g14"), lo: 1.0, hi: 3.0 },
      { label: t("ratio.g08"), lo: 0.6, hi: 1.9 },
      { label: t("ratio.mosul"), lo: 1.1, hi: 3.7 },
      { label: t("ratio.iraq"), lo: 4.4, hi: 4.4 },
      { label: t("ratio.afgh"), lo: 0.4, hi: 0.4 },
      { label: t("ratio.un"), lo: 9.0, hi: 9.0, ref: true },
    ];
    const MAXR = 10;
    function drawRatio(userRatio) {
      const holder = document.getElementById("ratioChart");
      const W = 960, RH = 40, T = 14, B = 46, Lp = 350, Rp = 40, H = T + ROWS.length * RH + B;
      const x = v => Lp + Math.min(v, MAXR) / MAXR * (W - Lp - Rp);
      let s = `<svg viewBox="0 0 ${W} ${H}" role="img">`;
      for (let g = 0; g <= MAXR; g += 2) {
        s += `<line x1="${x(g)}" x2="${x(g)}" y1="${T}" y2="${H - B}" class="grid-line"/>`;
        s += `<text x="${x(g)}" y="${H - 26}" text-anchor="middle" class="axis-label">${g}</text>`;
      }
      s += `<text x="${(Lp + W - Rp) / 2}" y="${H - 8}" text-anchor="middle" class="axis-label">${t("ratio.axis")}</text>`;
      ROWS.forEach((r, i) => {
        const y = T + i * RH + RH / 2;
        s += `<text x="${Lp - 12}" y="${y + 4}" text-anchor="end" fill="${r.user ? C.f : "var(--ink-2)"}" font-size="12.5">${r.label}</text>`;
        if (r.user) {
          if (userRatio == null) {
            s += `<text x="${x(0) + 6}" y="${y + 4}" fill="var(--muted)" font-size="12" font-style="italic">${t("ratio.choose")}</text>`;
          } else {
            const clamped = userRatio > MAXR;
            s += `<line x1="${x(0)}" x2="${x(userRatio)}" y1="${y}" y2="${y}" stroke="${C.f}" stroke-width="3" stroke-linecap="round"/>`;
            s += `<circle cx="${x(userRatio)}" cy="${y}" r="6" fill="${C.f}"/><circle cx="${x(userRatio)}" cy="${y}" r="6" fill="none" stroke="var(--surface)" stroke-width="2"/>`;
            s += `<text x="${x(userRatio) + 11}" y="${y + 4}" fill="${C.f}" font-size="12.5" font-weight="600">1 : ${dz(userRatio)}${clamped ? t("ratio.out") : ""}</text>`;
          }
        } else if (r.lo === r.hi) {
          s += `<circle cx="${x(r.lo)}" cy="${y}" r="${r.ref ? 4 : 5}" fill="${r.ref ? C.muted : C.m}"/>`;
          s += `<text x="${x(r.lo) + 10}" y="${y + 4}" fill="var(--muted)" font-size="11.5">1 : ${dz(r.lo)}</text>`;
        } else {
          s += `<line x1="${x(r.lo)}" x2="${x(r.hi)}" y1="${y}" y2="${y}" stroke="${C.m}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`;
          s += `<circle cx="${x(r.lo)}" cy="${y}" r="5" fill="${C.m}"/><circle cx="${x(r.hi)}" cy="${y}" r="5" fill="${C.m}"/>`;
          s += `<text x="${x(r.lo) - 9}" y="${y + 4}" text-anchor="end" fill="var(--muted)" font-size="11.5">${dz(r.lo)}</text>`;
          s += `<text x="${x(r.hi) + 9}" y="${y + 4}" fill="var(--muted)" font-size="11.5">${dz(r.hi)}</text>`;
        }
      });
      s += "</svg>";
      holder.innerHTML = s;
    }
    document.addEventListener("combat-scenario", e => { combatN = e.detail.n; update(); });
    ["infant-deduct", "boys-deduct", "own-deduct"].forEach(ev => document.addEventListener(ev, update));
    el("natSlider").addEventListener("input", update);
    // Delegiert: die i18n-Ersetzung der Label-innerHTML erzeugt die Radios neu,
    // direkte Listener waeren danach tot.
    document.addEventListener("change", e => { if (e.target && e.target.name === "calcBase") update(); });
    update();
  })();

  // ---------- Teilen: Seite + eigene Einschaetzung (Zustand wandert in die URL) ----------
  (function share() {
    const baseUrl = () => (location.origin + location.pathname).replace(/\/$/, "");
    const stateHash = () => {
      const base = document.querySelector("input[name=calcBase]:checked").value;
      const v = id => +document.getElementById(id).value || 0;
      return "#e=" + [base, window.__combatN || 0, v("natSlider"), v("infSlider"), v("boysSlider"), v("ownSlider")].join(".");
    };
    function restore() {
      const m = location.hash.match(/^#e=([a-z]+)\.(\d+)\.(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
      if (!m) return;
      const [, base, c, n, inf, boys, own] = m;
      const r = document.querySelector(`input[name=calcBase][value="${base}"]`);
      if (r) { r.checked = true; r.dispatchEvent(new Event("change")); }
      const set = (id, val) => { const s = document.getElementById(id); s.value = val; s.dispatchEvent(new Event("input")); };
      set("natSlider", n); set("infSlider", inf); set("boysSlider", boys); set("ownSlider", own);
      if (+c && ![6000, 8900, IDF_CLAIM].includes(+c)) document.getElementById("combatCustom").value = c;
      if (window.__setCombat) window.__setCombat(+c);
      setTimeout(() => document.getElementById("rechner").scrollIntoView({ behavior: "smooth" }), 300);
    }
    const shareText = withState => {
      const st = window.__calcState || {};
      return withState ? t("share.text.estimate", st.result || "–", st.ratio != null ? st.ratio : "∞")
                       : t("share.text.page");
    };
    async function doShare(btn, withState) {
      const url = baseUrl() + (withState ? stateHash() : "");
      const text = shareText(withState);
      if (navigator.share) {
        try { await navigator.share({ title: t("hero.title"), text, url }); return; }
        catch (e) { if (e && e.name === "AbortError") return; }
      }
      try { await navigator.clipboard.writeText(text + " " + url); } catch (e) {}
      const old = btn.textContent;
      btn.textContent = t("share.copied");
      setTimeout(() => { btn.textContent = old; }, 1800);
    }
    function bar(holderId, withState, mainKey) {
      const holder = document.getElementById(holderId); if (!holder) return;
      const main = document.createElement("button");
      main.className = "sharemain"; main.type = "button"; main.textContent = t(mainKey);
      main.addEventListener("click", () => doShare(main, withState));
      holder.appendChild(main);
      const enc = encodeURIComponent, url = () => baseUrl() + (withState ? stateHash() : "");
      [["𝕏", () => "https://twitter.com/intent/tweet?text=" + enc(shareText(withState)) + "&url=" + enc(url())],
       ["WA", () => "https://wa.me/?text=" + enc(shareText(withState) + " " + url())],
       ["TG", () => "https://t.me/share/url?url=" + enc(url()) + "&text=" + enc(shareText(withState))],
       ["FB", () => "https://www.facebook.com/sharer/sharer.php?u=" + enc(url())],
      ].forEach(([label, fn]) => {
        const a = document.createElement("a");
        a.className = "sharemini"; a.target = "_blank"; a.rel = "noopener"; a.href = "#"; a.textContent = label;
        a.addEventListener("click", () => { a.href = fn(); });   // Zustand erst beim Klick einfrieren
        holder.appendChild(a);
      });
    }
    bar("topShare", false, "share.page");
    bar("calcShare", true, "share.estimate");
    // Restore erst NACH der i18n-Content-Ersetzung (die erzeugt die Basis-Radios neu)
    if (window.__i18nDone) restore();
    else document.addEventListener("i18n-done", restore, { once: true });
  })();
})();
