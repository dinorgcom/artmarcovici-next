// Extracted from the original standalone Vite build. All counts use one archive.
async function dataset(name) {
  const response = await fetch("/femizide/data/" + name + ".json?v=20261231c");
  if (!response.ok) throw new Error(name + " " + response.status);
  return response.json();
}
const [L, te, ie, W, oe] = await Promise.all(
  ["cases", "history_aggregates", "male_comparison", "population", "map"].map(
    dataset,
  ),
).catch((error) => {
  document.getElementById("load-error").hidden = false;
  throw error;
});
const ye = "0 0 1000 513",
  me = "nicht öffentlich berichtet";
function N(e) {
  return e == null || e === "" ? `<span class="na">${me}</span>` : f(String(e));
}
function f(e) {
  return e.replace(
    /[&<>"']/g,
    (t) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        t
      ],
  );
}
function U(e) {
  if (e && /^\d{4}(-\d{2})?$/.test(e)) return e.split("-").reverse().join(".");
  return e
    ? new Date(e + "T00:00:00").toLocaleDateString("de-AT", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : me;
}
function Y(e) {
  const t = (e || "").toLowerCase();
  return t
    ? /ex[- ]?(ehemann|freund|lebensgefährte|partner|mann|geliebte)|getrennt|geschieden|in trennung|scheidung|früheres beziehungsverhältnis/.test(
        t,
      )
      ? "ex"
      : /\bsohn\b|vater|bruder|tochter|verwandt|schwester|\bmutter\b|enkel/.test(
            t,
          ) && !/ex[- ]?/.test(t)
        ? /ex[- ]?(lebensgefährte|freund|partner|ehemann)/.test(t)
          ? "bekannter"
          : "familie"
        : /ehemann|lebensgefährte|freund|partner|verlobt|geliebte|affäre|verhältnis/.test(
              t,
            )
          ? "partner"
          : /bekannt|nachbar|kollege|mitbewohner|kunde|freundin|begleiter|party/.test(
                t,
              )
            ? "bekannter"
            : "sonstiges"
    : "sonstiges";
}
const pe = {
  partner: "Partner (Ehe/Lebensgefährte)",
  ex: "Ex-Partner / Trennung",
  familie: "Familie",
  bekannter: "Bekannter/Nachbar",
  sonstiges: "Sonstiges/keine Beziehung",
};
function se(e) {
  const t = (e || "").toLowerCase();
  return t
    ? /schuss|schrot|pistole|gewehr|revolver|erschossen|schusswaffe|langwaffe|faustfeuer|kleinkaliber/.test(
        t,
      )
      ? "schuss"
      : /messer|stich|schnitt|schere|stichwaffe|klinge/.test(t)
        ? "stich"
        : /würg|erstick|erdrossel|strangul/.test(t)
          ? "würgen"
          : /brand|feuer|angezünd|benzin|spreng/.test(t)
            ? "brand"
            : /pkw|auto|überrollt|unfall|zug|gleis|erfass/.test(t)
              ? "fahrzeug"
              : /schlafmittel|pentobarbital|drogen|alkohol|ecstasy|gift|vergift/.test(
                    t,
                  )
                ? "substanz"
                : /schlag|schläge|tritt|prügel|stumpf|hammer|hantel|spaten|axt|rohrzange|holzstock|nudelholz|gewalteinwirkung|misshandlung|erschlagen|hacke|gewalt/.test(
                      t,
                    )
                  ? "schlag"
                  : "unbekannt"
    : "unbekannt";
}
const Le = {
  schuss: "Schusswaffe",
  stich: "Stich-/Schnittwaffe",
  würgen: "Würgen/Ersticken",
  schlag: "Schläge/stumpfe Gewalt",
  brand: "Brand/Explosion",
  fahrzeug: "Fahrzeug/Zug",
  substanz: "Gift/Substanzen",
  unbekannt: "Sonstiges/unbekannt",
};
function I(e) {
  return e.status;
}
const dateLabels = {
  death: "Sterbedatum",
  missing: "Vermisst seit",
  found: "Funddatum",
  aoef: "AÖF-Datum",
};
const reviewLabels = {
  revised: "Mordverdacht revidiert oder Freispruch",
  separate: "Von AÖF separat geführt",
  negligence: "Grob fahrlässige Tötung",
  manslaughter: "Urteil wegen Totschlags",
};
const Se = {
    suizid: "Suizid nach der Tat",
    urteil: "Urteil dokumentiert",
    other: "Sonstiger Ausgang",
    laufend: "Laufend/ungeklärt",
  },
  O = {
    trennung_eifersucht: "Trennung / Eifersucht",
    beziehungskonflikt: "Beziehungskonflikt",
    erweiterter_suizid_krankheit: "Erweiterter Suizid / Krankheit",
    psychische_erkrankung: "Psychische Erkrankung",
    finanziell: "Finanziell",
    familien_ehrenkonflikt: "Familien- / Ehre-Konflikt",
    sexualdelikt: "Sexualdelikt",
    konflikt_sonstiger: "Sonstiger Konflikt",
    unbekannt: "Unbekannt",
  },
  ne = [
    "trennung_eifersucht",
    "beziehungskonflikt",
    "erweiterter_suizid_krankheit",
    "psychische_erkrankung",
    "finanziell",
    "familien_ehrenkonflikt",
    "sexualdelikt",
    "konflikt_sonstiger",
    "unbekannt",
  ],
  fe = {
    urteil: "Urteil",
    ermittlungen: "Ermittlungen",
    medienbericht: "Medienbericht",
    unbekannt: "Unbekannt",
  },
  Ae = ["urteil", "ermittlungen", "medienbericht", "unbekannt"],
  _e = {
    staatsbuerger: "Staatsbürger:in",
    asylwerber: "Asylwerber:in",
    asyl_abgelehnt: "Asyl abgelehnt",
    aufenthaltstitel: "Aufenthaltstitel",
    unbekannt: "Unbekannt",
  },
  ue = [
    "staatsbuerger",
    "asylwerber",
    "asyl_abgelehnt",
    "aufenthaltstitel",
    "unbekannt",
  ],
  be = {
    zurechnungsfaehig: "Zurechnungsfähig",
    vermindert: "Vermindert zurechnungsfähig",
    zurechnungsunfaehig_einweisung: "Zurechnungsunfähig (Einweisung)",
    keine: "Keine Begutachtung berichtet",
  },
  ce = [
    "zurechnungsfaehig",
    "vermindert",
    "zurechnungsunfaehig_einweisung",
    "keine",
  ],
  he = {
    mutmasslich_muslimisch: "mutmaßlich muslimisch",
    mutmasslich_christlich: "mutmaßlich christlich",
  };
function H(e) {
  return (e.analysis && e.analysis.motive_category) || "unbekannt";
}
function ke(e) {
  const t = e.analysis || {};
  return t.religion_reported
    ? "berichtet"
    : t.religion_inferred === "mutmasslich_muslimisch" ||
        t.religion_inferred === "mutmasslich_christlich"
      ? "annahme"
      : "keine";
}

function Te(e) {
  if (!e.length) return null;
  const t = [...e].sort((o, a) => o - a),
    i = Math.floor(t.length / 2);
  return t.length % 2 ? t[i] : (t[i - 1] + t[i]) / 2;
}
function de(e) {
  return e == null
    ? "unbekannt"
    : e < 18
      ? "0–17"
      : e < 30
        ? "18–29"
        : e < 45
          ? "30–44"
          : e < 60
            ? "45–59"
            : e < 75
              ? "60–74"
              : "75+";
}
const Me = {
    2019: "#2e86c1",
    2020: "#c0392b",
    2021: "#28b463",
    2022: "#884ea0",
    2023: "#e67e22",
    2024: "#17a589",
    2025: "#d4a017",
    2026: "#b03a5b",
  },
  Fe = [
    "JÄN",
    "FEB",
    "MÄR",
    "APR",
    "MAI",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OKT",
    "NOV",
    "DEZ",
  ];
function le(e) {
  return Me[e] || "#9a9aa2";
}
const k = {
  year: "",
  state: "",
  rel: "",
  method: "",
  outcome: "",
  motive: "",
  religion: "",
  search: "",
  revision: "",
};
function Be() {
  const e = k.search.trim().toLowerCase();
  return L.filter((t) => {
    if (
      (k.revision === "changed" && !t.audit?.changed.length) ||
      (k.revision === "trials" && !t.audit?.changed.includes("trial")) ||
      (k.revision === "limited" && !t.audit?.followup) ||
      (k.revision === "open" && !t.audit?.followup?.open) ||
      (k.revision === "review" && !t.review) ||
      (k.revision === "scheduled" && !t.trial?.scheduled?.length) ||
      (["new", "update"].includes(k.revision) &&
        t.revision?.kind !== k.revision) ||
      (k.year && String(t.year) !== k.year) ||
      (k.state && (t.location && t.location.state) !== k.state) ||
      (k.rel && Y(t.perpetrator && t.perpetrator.relationship) !== k.rel) ||
      (k.method && se(t.method) !== k.method) ||
      (k.outcome && I(t) !== k.outcome) ||
      (k.motive && H(t) !== k.motive)
    )
      return !1;
    if (k.religion) {
      const i = t.analysis || {};
      if (k.religion === "berichtet") {
        if (!i.religion_reported) return !1;
      } else if (k.religion === "keine") {
        if (ke(t) !== "keine") return !1;
      } else if (i.religion_inferred !== k.religion) return !1;
    }
    if (e) {
      const i = (Array.isArray(t.sources) ? t.sources : []).map((a) => {
        try {
          return new URL(a).hostname.replace(/^www\./, "");
        } catch {
          return "";
        }
      });
      if (
        ![
          t.id,
          t.date,
          U(t.date),
          t.found_date,
          t.alleged_date,
          t.trial?.date,
          t.trial?.scope,
          t.audit?.list?.date,
          t.audit?.followup?.finding,
          t.audit?.followup?.open,
          reviewLabels[t.review],
          ...(t.trial?.scheduled || []),
          t.location && t.location.city,
          t.location && t.location.district,
          t.location && t.location.state,
          t.victim && t.victim.name,
          t.perpetrator && t.perpetrator.name,
          t.perpetrator && t.perpetrator.relationship,
          t.perpetrator && t.perpetrator.outcome,
          t.notes,
          t.motive,
          t.method,
          t.trial && t.trial.court,
          t.trial && t.trial.verdict,
          t.analysis && t.analysis.motive_detail,
          O[H(t)],
          ...i,
        ]
          .filter(Boolean)
          .map(
            (value) =>
              value + " " + (window.FEMIZIDE_I18N?.dict?.[value] || ""),
          )
          .join(" ")
          .toLowerCase()
          .includes(e)
      )
        return !1;
    }
    return !0;
  });
}
function xe(e) {
  const t = e.length,
    i = new Map();
  e.forEach((n) => i.set(n.year, (i.get(n.year) || 0) + 1));
  const o = [...i.keys()].sort(),
    a = Math.max(...i.values()),
    r = e.filter((n) => I(n) === "suizid").length,
    l = e.filter((n) => {
      const g = Y(n.perpetrator && n.perpetrator.relationship);
      return g === "partner" || g === "ex";
    }).length,
    d = e
      .map((n) => n.victim && n.victim.age)
      .filter((n) => typeof n == "number"),
    s = Te(d),
    c = (n) => (t ? Math.round((n / t) * 100) : 0),
    u = o
      .map((n) => {
        const g = i.get(n),
          y = Math.max(3, Math.round((g / a) * 30));
        return `<div class="year-bar" title="${n}: ${g} Fälle">
      <span class="val">${g}</span>
      <div class="bar" style="height:${y}px"></div>
      <span class="yr">${String(n).slice(2)}</span>
    </div>`;
      })
      .join("");
  document.getElementById("kpis").innerHTML = `
    <div class="kpi"><div class="num">${t}</div><div class="lbl">Dokumentierte Fälle ${o[0]}–${o[o.length - 1]}</div></div>
    <div class="kpi years"><div class="lbl">Fälle pro Jahr</div><div class="year-bars">${u}</div></div>
    <div class="kpi"><div class="num">${c(r)} %</div><div class="lbl">Täter-Suizid nach der Tat (${r} Fälle)</div></div>
    <div class="kpi"><div class="num">${c(l)} %</div><div class="lbl">Partner oder Ex-Partner (${l} Fälle)</div></div>
    <div class="kpi"><div class="num">${s === null ? "–" : s}</div><div class="lbl">Altersmedian der Opfer</div></div>`;
}
function ageLabel(person, short = false) {
  if (person?.age_months) return person.age_months + " Monate";
  if (person?.age_approx) return "ca. " + person.age_approx;
  if (person?.age_over) return "über " + person.age_over;
  if (typeof person?.age === "number") return String(person.age) + (short ? "" : " Jahre");
  return short ? "?" : null;
}
function We(e) {
  const t =
      (e.location && (e.location.city || e.location.district)) ||
      "Ort nicht berichtet",
    i = ageLabel(e.victim, true),
    o = ageLabel(e.perpetrator, true),
    a = pe[Y(e.perpetrator && e.perpetrator.relationship)],
    r = Le[se(e.method)],
    l = O[H(e)],
    d = I(e),
    s = Array.isArray(e.photos) ? e.photos.length : 0,
    c = Array.isArray(e.linked_cases) ? e.linked_cases : [],
    u = c.length + 1;
  return `
    <span class="c-date" style="color:${le(e.year)}">${U(e.date)}${e.date_basis ? "<small>" + dateLabels[e.date_basis] + "</small>" : ""}</span>
    <div class="c-main">
      <div class="c-title">${f(t)} · ${f(e.location && e.location.state ? e.location.state : "")}
        ${e.review ? '<span class="badge-ongoing">' + reviewLabels[e.review] + "</span>" : ""}
        ${e.audit?.changed.length || e.revision ? '<span class="update-label">' + (e.audit?.changed.includes("trial") ? "Verfahren ergänzt" : e.revision?.kind === "new" ? "Neu" : "Aktualisiert") + "</span>" : ""}${s ? `<span class="badge-photos" title="${s} Foto${s > 1 ? "s" : ""} aus der Berichterstattung vorhanden">📷 ${s}</span>` : ""}${c.length ? `<span class="badge-linked" title="${u} weibliche Opfer desselben Tathergangs in dieser Datenbank dokumentiert">Mehrfachtat (${u} Opfer)</span>` : ""}</div>
      <div class="c-tags">
        <span class="tag">Opfer ${f(i)}</span>
        <span class="tag">Beschuldigt ${f(o)}</span>
        <span class="tag">${f(a)}</span>
        <span class="tag">${f(r)}</span>
        <span class="tag tag-motive">${f(l)}</span>
        <span class="tag ${d === "suizid" ? "outcome-suizid" : ""}">${f(Se[d])}</span>
      </div>
    </div>
    <span class="c-chevron">▾</span>`;
}
function w(e, t) {
  return `<dt>${f(e)}</dt><dd>${N(t)}</dd>`;
}
function De(e) {
  const t = e.analysis || {};
  if (t.religion_reported) {
    const i = t.religion_context ? ` — ${t.religion_context}` : "";
    return `<span class="reli-reported">In Berichten erwähnt${f(i)}</span>`;
  }
  return '<span class="na">Religionszugehörigkeit nicht belegt</span>';
}
function je(e) {
  const t = "/femizide/" + String(e.file).replace(/^\/+/, ""),
    i = e.kind === "victim" ? "Opfer" : "Mutmaßlicher Täter",
    o = e.kind === "victim" ? "badge-victim" : "badge-perp";
  return `<figure class="photo-item">
    <a href="${f(t)}" target="_blank" rel="noopener noreferrer" title="Bild in Originalgröße öffnen (neuer Tab)">
      <img src="${f(t)}" alt="${f(e.caption || i)}" loading="lazy" />
    </a>
    <figcaption>
      <span class="photo-badges">
        <span class="photo-badge ${o}">${i}</span>
        ${e.pixelated ? '<span class="photo-badge badge-pixel">verpixelt (Pressebild)</span>' : ""}
      </span>
      ${e.caption ? `<span class="photo-cap">${f(e.caption)}</span>` : ""}
      <span class="photo-src">Quelle: <a href="${f(e.url)}" target="_blank" rel="noopener noreferrer">${f(e.source)}</a></span>
    </figcaption>
  </figure>`;
}
function Oe(e) {
  const t = Array.isArray(e.photos) ? e.photos : [];
  if (!t.length) return "";
  const i = t.filter((r) => r.kind === "victim"),
    o = t.filter((r) => r.kind !== "victim"),
    a = (r, l) =>
      l.length
        ? `
    <div class="photos-row">
      <h5>${r}</h5>
      <div class="photos-strip">${l.map(je).join("")}</div>
    </div>`
        : "";
  return `
    <div class="block full photos-block">
      <h4>Fotos aus der Berichterstattung</h4>
      <p class="photos-note">Pressematerial aus den verlinkten Artikeln, lokal zur Dokumentation vorgehalten;
      Urheber- und Persönlichkeitsrechte verbleiben bei den Medien bzw. abgebildeten Personen.
      Klick auf ein Bild öffnet die Originaldatei in einem neuen Tab.</p>
      ${a("Opfer", i)}
      ${a("Mutmaßliche Täter", o)}
    </div>`;
}
function He(e) {
  const t = Array.isArray(e.linked_cases) ? e.linked_cases : [];
  if (!t.length) return "";
  const i = t
    .map((a) => L.find((r) => r.id === a))
    .filter(Boolean)
    .map((a) => {
      const r =
        (a.location && (a.location.city || a.location.district)) ||
        "Ort nicht berichtet";
      return `<a href="#case-${f(a.id)}">Fall ${f(a.id)} (${U(a.date)}, ${f(r)})</a>`;
    });
  return i.length
    ? `<div class="block full linked-block">
    <h4>Mehrfachtat</h4>
    <p>Gehört zum selben Tathergang wie ${i.length > 1 ? i.slice(0, -1).join(", ") + ", " + i[i.length - 1] : i[0]}.</p>
  </div>`
    : "";
}
const decisionNames = {
  "BVWGT_20251031_W142_2120354_2_00.html": "BVwG · W142 2120354-2",
  "JJT_20260903_OLG0009_0180BS00181_26P0000_000.html": "OLG Wien · 18 Bs 181/26p",
  "JJT_20260528_OLG0009_0230BS00132_26V0000_000.html": "OLG Wien · 23 Bs 132/26v",
  "JJT_20260422_OGH0002_0130OS00020_26D0000_000.html": "OGH · 13 Os 20/26d",
  "JJT_20250513_OGH0002_0140OS00033_25X0000_000.html": "OGH · 14 Os 33/25x",
  "JJT_20210201_OGH0002_0110OS00126_20V0000_000.html": "OGH · 11 Os 126/20v",
  "JJT_20230531_OGH0002_0130OS00014_23T0000_001.html": "OGH · 13 Os 14/23t (1)",
  "JJT_20230531_OGH0002_0130OS00014_23T0000_000.html": "OGH · 13 Os 14/23t (2)",
  "JJT_20230228_OGH0002_0140OS00010_23M0000_000.html": "OGH · 14 Os 10/23m"
};
function sourceName(href) {
  const url = new URL(href);
  return decisionNames[url.pathname.split("/").pop()] || url.hostname.replace(/^www[.]/, "");
}
function followupPanel(v) {
  if (!v) return "";
  const links = v.sources.map((href) =>
    `<a target="_blank" rel="noopener noreferrer" href="${f(href)}">${f(sourceName(href))} ↗</a>`
  ).join(" · ");
  return `<div class="recheck">
    <h4>Nachprüfung</h4>
    <div>${f(v.finding)}</div>
    ${v.open ? '<div class="open-question"><strong>Offene Frage</strong> <span>' + f(v.open) + '</span></div>' : ""}
    <div><span>Neue Belege</span> ${links}</div>
  </div>`;
}
function auditPanel(e) {
  const audit = e.audit;
  if (!audit) return "";
  const list = audit.list;
  const links = audit.sources.map((href) =>
    `<a target="_blank" rel="noopener noreferrer" href="${f(href)}">${f(new URL(href).hostname.replace(/^www[.]/, ""))} ↗</a>`
  ).join(" · ");
  return `<div class="block full audit-panel">
    <h4>Quellenabgleich</h4>
    <div><span>Weitere Einzelbelege</span> ${links}</div>
    ${list ? `<div><a href="${f(list.url)}" target="_blank" rel="noopener noreferrer">AÖF ${e.year} ↗</a>
      ${list.page ? " · <span>Seite</span> " + list.page : ""}
      · <span>Listenposition</span> ${f(list.row)}
      · <span>Datumsangabe</span> <span>${f(list.date)}</span>
      · <span>Alter laut Liste</span> <span>${f(list.ages)}</span></div>`
      : "<div>Ergänzung außerhalb der AÖF-Jahresliste.</div>"}
    ${followupPanel(audit.followup)}
  </div>`;
}
function Pe(e) {
  const t = e.victim || {},
    i = e.perpetrator || {},
    o = e.trial || {},
    a = e.analysis || {},
    r = Array.isArray(a.ungepruefte_angaben) ? a.ungepruefte_angaben : [],
    l = e.children_affected,
    d = Array.isArray(e.sources) ? e.sources : [];
  return `
  <div class="detail">
    <div class="block full case-reference">
      <a href="#case-${f(e.id)}"><span>Direktlink</span> · ${f(e.id)}</a>
      ${e.audit ? "<span><span>Quellen geprüft am</span> <time>" + U(e.audit.date) + "</time></span>" : ""}
    </div>
    ${auditPanel(e)}
    <div class="block">
      <h4>Opfer</h4>
      <dl>
        ${w("Name", t.name)}
        ${w("Alter", ageLabel(t))}
        ${w("Wohnort", t.residence)}
        ${w("Geburtsort", t.birthplace)}
        ${w("Staatsbürgerschaft", t.citizenship)}
        ${w("Herkunft", t.origin)}
        ${w("Religion", t.religion)}
      </dl>
    </div>
    <div class="block">
      <h4>Beschuldigte Person</h4>
      <dl>
        ${w("Name", i.name)}
        ${w("Alter", ageLabel(i))}
        ${w("Beziehung", i.relationship)}
        ${w("Staatsbürgerschaft", i.citizenship)}
        ${w("Herkunft", i.origin)}
        ${w("Religion", i.religion)}
        ${w("Ausgang", i.outcome)}
      </dl>
    </div>
    <div class="block">
      <h4>Tat</h4>
      <dl>
        ${w(dateLabels[e.date_basis] || "Datum", U(e.date))}
        ${w("Ort", [e.location && e.location.city, e.location && e.location.district].filter(Boolean).join(", ") || null)}
        ${w("Bundesland", e.location && e.location.state)}
        ${w("Tatmittel/-art", e.method)}
        ${w("Motiv", e.motive || a.motive_detail)}
        ${w("Betroffene Kinder", l == null ? null : String(l))}
      </dl>
    </div>
    <div class="block">
      <h4>Verfahren</h4>
      <dl>
        ${w("Gericht", o.court)}
        ${o.scope ? w("Betrifft", o.scope) : ""}
        ${o.scheduled ? "<dt>Geplante Verhandlung</dt><dd>" + o.scheduled.map((date) => '<time datetime="' + f(date) + '">' + U(date) + "</time>").join(" · ") + "</dd>" : w("Verfahrensdatum", o.date ? U(o.date) : null)}
        ${w("Entscheid", o.verdict)}
      </dl>
    </div>
    <div class="block full analysis-block">
      <h4>Analyse &amp; Kontext</h4>
      <dl>
        <dt>Motiv-Kategorie</dt><dd><span class="badge-motive">${f(O[H(e)])}</span> <span class="basis-hint">Beleglage: ${f(fe[a.motive_basis] || "Unbekannt")}</span></dd>
        <dt>Detail</dt><dd>${N(a.motive_detail)}</dd>
        <dt>Aufenthaltsstatus Täter</dt><dd>${N(_e[i.residence_status] || (i.residence_status ? i.residence_status : null))}</dd>
        <dt>Psychiatrische Evaluation</dt><dd>${N(i.psychiatric_evaluation ? be[i.psychiatric_evaluation] : "Keine Begutachtung berichtet")}</dd>
        <dt>Religion Täter</dt><dd>${De(e)}</dd>
      </dl>
    </div>
    ${
      r.length
        ? `
    <div class="block full unverified">
      <h4>⚠ Ungeprüfte Angaben (aus alternativen Medien / sozialen Netzwerken)</h4>
      <p class="unverified-warn">Die folgenden Angaben stammen aus Quellen ohne redaktionelle Prüfung
      (alternative Medien, soziale Netzwerke). Sie sind nicht verifiziert und werden hier nur der
      Transparenz halber dokumentiert.</p>
      <ul class="unverified-list">
        ${r
          .map(
            (s) => `<li>
          <p class="claim">${f(s.claim)}</p>
          <p class="src">Quelle: ${f(s.source)} · <a href="${f(s.url)}" target="_blank" rel="noopener noreferrer">${f(s.url)}</a></p>
        </li>`,
          )
          .join("")}
      </ul>
    </div>`
        : ""
    }
    ${Oe(e)}
    ${He(e)}
    ${e.notes ? `<div class="block full"><h4>Anmerkungen</h4><p>${f(e.notes)}</p></div>` : ""}
    <div class="block full">
      <h4>Quellen</h4>
      <ul class="sources">
        ${d.map((s) => `<li><a href="${f(s)}" target="_blank" rel="noopener noreferrer" title="${f(s)}">${f(sourceName(s))} <span>↗</span></a>${e.audit?.followup?.sources.includes(s) ? ' <small class="update-label">Nachprüfung</small>' : e.audit?.followup?.restored?.includes(s) ? ' <small class="update-label">Wieder erreichbar</small>' : e.audit?.sources.includes(s) ? ' <small class="update-label">Zusätzliche Quelle</small>' : e.revision?.sources.includes(s) ? ' <small class="update-label">Aktueller Beleg</small>' : ""}</li>`).join("")}
      </ul>
    </div>
  </div>`;
}
function Ge(e) {
  const t = document.getElementById("cases");
  if (!e.length) {
    ((t.innerHTML =
      '<div class="empty-state">Keine Fälle entsprechen den gewählten Filtern.</div>'),
      re());
    return;
  }
  ((t.innerHTML = e
    .map((i) => {
      const o = le(i.year),
        a = i.date ? parseInt(String(i.date).slice(5, 7), 10) : 0,
        r = a >= 1 && a <= 12 ? Fe[a - 1] : "–";
      return `
    <details class="case" id="case-${f(i.id)}" data-year="${i.year}">
      <div class="c-ribbon" style="background:${o};color:${q(o)}" aria-hidden="true">
        <span class="c-ribbon-year">${i.year}</span>
        <span class="c-ribbon-month">${r}</span>
      </div>
      <summary>${We(i)}</summary>
      ${Pe(i)}
    </details>`;
    })
    .join("")),
    re());
}
let re = () => {};
function Ie() {
  const e = document.getElementById("year-indicator"),
    t = document.querySelector(".case-list-wrap");
  if (!e || !t) return;
  let i = !1;
  const o = () => {
      i = !1;
      const r = t.getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) {
        e.hidden = !0;
        return;
      }
      const l = Math.max(r.top, 0) + 40,
        d = t.querySelectorAll(".case");
      let s = null;
      for (const n of d)
        if (n.getBoundingClientRect().bottom > l) {
          s = n;
          break;
        }
      if ((s || (s = d[d.length - 1]), !s)) {
        e.hidden = !0;
        return;
      }
      const c = Number(s.dataset.year),
        u = le(c);
      ((e.textContent = String(c)),
        (e.style.background = u),
        (e.style.color = q(u)),
        (e.hidden = !1));
    },
    a = () => {
      i || ((i = !0), requestAnimationFrame(o));
    };
  (window.addEventListener("scroll", a, { passive: !0 }),
    window.addEventListener("resize", a),
    (re = o),
    o());
}
function G(e, t, i) {
  const o = i ? Math.max(2, Math.round((t / i) * 100)) : 0;
  return `<div class="bar-row">
    <span class="bl" title="${f(e)}">${f(e)}</span>
    <div class="track"><div class="fill" style="width:${o}%"></div></div>
    <span class="bv">${t}</span>
  </div>`;
}
function Ke(e) {
  const t = new Map();
  e.forEach((u) => {
    const n = (u.location && u.location.state) || "unbekannt";
    t.set(n, (t.get(n) || 0) + 1);
  });
  const i = [...t.entries()].sort((u, n) => n[1] - u[1]),
    o = Math.max(1, ...i.map((u) => u[1]));
  document.getElementById("stat-states").innerHTML =
    i.map(([u, n]) => G(u, n, o)).join("") || '<p class="na">keine Daten</p>';
  const a = ["0–17", "18–29", "30–44", "45–59", "60–74", "75+", "unbekannt"],
    r = new Map(a.map((u) => [u, 0]));
  e.forEach((u) =>
    r.set(
      de(u.victim && u.victim.age),
      r.get(de(u.victim && u.victim.age)) + 1,
    ),
  );
  const l = Math.max(1, ...r.values());
  document.getElementById("stat-ages").innerHTML = a
    .filter((u) => r.get(u) > 0 || u !== "unbekannt")
    .map((u) => G(u + " Jahre", r.get(u), l))
    .join("");
  const d = new Map();
  e.forEach((u) => {
    const n = pe[Y(u.perpetrator && u.perpetrator.relationship)];
    d.set(n, (d.get(n) || 0) + 1);
  });
  const s = [...d.entries()].sort((u, n) => n[1] - u[1]),
    c = Math.max(1, ...s.map((u) => u[1]));
  document.getElementById("stat-rel").innerHTML = s
    .map(([u, n]) => G(u, n, c))
    .join("");
}
const Je = {
  urteil: "#ffffff",
  ermittlungen: "#15151a",
  medienbericht: "#15151a",
  unbekannt: "#15151a",
};
function Ce(e, t, i, o) {
  const a = o ? Math.max(2, Math.round((i / o) * 100)) : 0,
    r = Ae.filter((l) => t[l] > 0)
      .map((l) => {
        const d =
          (t[l] / o) * 100 >= 4
            ? `<span class="seg-n" style="color:${Je[l]}">${t[l]}</span>`
            : "";
        return `<div class="seg b-${l}" style="width:${(t[l] / i) * 100}%" title="${fe[l]}: ${t[l]}">${d}</div>`;
      })
      .join("");
  return `<div class="stack-row">
    <span class="bl" title="${f(O[e])}">${f(O[e])}</span>
    <div class="track"><div class="stack" style="width:${a}%">${r}</div></div>
    <span class="bv">${i}</span>
  </div>`;
}
function $e(e) {
  const t = new Map(
    ne.map((n) => [
      n,
      { urteil: 0, ermittlungen: 0, medienbericht: 0, unbekannt: 0, total: 0 },
    ]),
  );
  e.forEach((n) => {
    const g = H(n),
      y = (n.analysis && n.analysis.motive_basis) || "unbekannt",
      m = t.get(g) || t.get("unbekannt");
    ((m[y] = (m[y] || 0) + 1), (m.total += 1));
  });
  const i = Math.max(1, ...[...t.values()].map((n) => n.total));
  document.getElementById("ctx-motive").innerHTML = ne
    .filter((n) => t.get(n).total > 0)
    .map((n) => Ce(n, t.get(n), t.get(n).total, i))
    .join("");
  const o = e.filter((n) => n.analysis && n.analysis.religion_reported).length,
    a = e.filter(
      (n) =>
        n.analysis && n.analysis.religion_inferred === "mutmasslich_muslimisch",
    ).length,
    r = e.filter(
      (n) =>
        n.analysis && n.analysis.religion_inferred === "mutmasslich_christlich",
    ).length,
    l = e.filter((n) => ke(n) === "keine").length;
  document.getElementById("ctx-religion").innerHTML = `
    <div class="reli-grid">
      <div class="reli-tile">
        <div class="num">${o}</div>
        <div class="lbl">Religion in Berichten erwähnt</div>
        <div class="sub">Faktisch berichtet (Medien/Gericht)</div>
      </div>
      <div class="reli-tile assumed">
        <div class="num">${a + r}</div>
        <div class="lbl">Statistische Annahme aus Herkunftsland</div>
        <div class="sub">davon mutmaßlich muslimisch: ${a} · mutmaßlich christlich: ${r}</div>
        <div class="assumption-flag">Annahme — keine Aussage über die tatsächliche Religionszugehörigkeit</div>
      </div>
      <div class="reli-tile">
        <div class="num">${l}</div>
        <div class="lbl">Keine Angabe</div>
        <div class="sub">Weder berichtet noch statistische Annahme möglich</div>
      </div>
    </div>
    <p class="reli-note">Die Gruppen können sich überschneiden: Bei ${o} Fällen wurde Religion berichtet;
    für ${a + r} Fälle liegt zusätzlich bzw. ausschließlich eine statistische Annahme aus dem
    Herkunftsland vor (Mehrheitsverhältnisse, keine Individualaussage).</p>`;
  const d = new Map(ue.map((n) => [n, 0]));
  e.forEach((n) => {
    const g = (n.perpetrator && n.perpetrator.residence_status) || "unbekannt";
    d.set(g, (d.get(g) || 0) + 1);
  });
  const s = Math.max(1, ...d.values());
  document.getElementById("ctx-residence").innerHTML = ue
    .filter((n) => d.get(n) > 0)
    .map((n) => G(_e[n], d.get(n), s))
    .join("");
  const c = new Map(ce.map((n) => [n, 0]));
  e.forEach((n) => {
    const g =
      (n.perpetrator && n.perpetrator.psychiatric_evaluation) || "keine";
    c.set(g, (c.get(g) || 0) + 1);
  });
  const u = Math.max(1, ...c.values());
  document.getElementById("ctx-psych").innerHTML = ce
    .filter((n) => c.get(n) > 0)
    .map((n) => G(be[n], c.get(n), u))
    .join("");
}
function Ve() {
  const e = [...new Set(L.map((l) => l.year))].sort((l, d) => d - l),
    t = document.getElementById("f-year");
  e.forEach((l) => {
    const d = document.createElement("option");
    ((d.value = String(l)), (d.textContent = String(l)), t.appendChild(d));
  });
  const i = [
      ...new Set(L.map((l) => l.location && l.location.state).filter(Boolean)),
    ].sort((l, d) => l.localeCompare(d, "de")),
    o = document.getElementById("f-state");
  i.forEach((l) => {
    const d = document.createElement("option");
    ((d.value = l), (d.textContent = l), o.appendChild(d));
  });
  const a = document.getElementById("f-motive");
  ne.forEach((l) => {
    if (!L.some((s) => H(s) === l)) return;
    const d = document.createElement("option");
    ((d.value = l), (d.textContent = O[l]), a.appendChild(d));
  });
  const r = (l, d) => {
    document.getElementById(l).addEventListener("input", (s) => {
      ((k[d] = s.target.value), Z());
    });
  };
  (r("f-year", "year"),
    r("f-state", "state"),
    r("f-rel", "rel"),
    r("f-method", "method"),
    r("f-outcome", "outcome"),
    r("f-motive", "motive"),
    r("f-religion", "religion"),
    r("f-search", "search"),
    r("f-revision", "revision"),
    document.getElementById("f-reset").addEventListener("click", () => {
      (Object.keys(k).forEach((l) => (k[l] = "")),
        [
          "f-year",
          "f-state",
          "f-rel",
          "f-method",
          "f-outcome",
          "f-motive",
          "f-religion",
          "f-search",
          "f-revision",
        ].forEach((l) => {
          document.getElementById(l).value = "";
        }),
        Z());
    }));
}
function Z() {
  const e = Be().sort((i, o) =>
    String(o.date || "").localeCompare(String(i.date || "")),
  );
  document.getElementById("result-count").textContent =
    `${e.length} von ${L.length} Fällen angezeigt`;
  const t = document.getElementById("search-count");
  if (t) {
    const i = k.search.trim().length > 0;
    ((t.hidden = !i),
      i &&
        (t.textContent = `${e.length} ${e.length === 1 ? "Fall" : "Fälle"} gefunden`));
  }
  (Ge(e), Ke(e));
}
Ve();
Ie();
xe(L);
$e(L);
Z();
const F = [...new Set(L.map((e) => e.year))].sort((e, t) => t - e);
function Ne(e) {
  const t = se(e);
  return t === "fahrzeug" ? "sonstige" : t;
}
const X = "#9a9aa2";
function q(e) {
  const t = /^#([0-9a-f]{6})$/i.exec(e || "");
  if (!t) return "#ffffff";
  const i = parseInt(t[1], 16),
    o = (i >> 16) & 255,
    a = (i >> 8) & 255,
    r = i & 255;
  return 0.2126 * o + 0.7152 * a + 0.0722 * r > 132 ? "#15151a" : "#ffffff";
}
const Re = [
    { key: "schuss", label: "Schusswaffe", color: "#c0392b" },
    { key: "stich", label: "Stichwaffe/Messer", color: "#2e86c1" },
    { key: "schlag", label: "Stumpfe Gewalt/Schlag", color: "#884ea0" },
    { key: "würgen", label: "Ersticken/Strangulation", color: "#28b463" },
    { key: "substanz", label: "Vergiftung/Medikamente", color: "#e67e22" },
    { key: "brand", label: "Brand", color: "#d4a017" },
    { key: "sonstige", label: "Sonstige", color: "#17a589" },
    { key: "unbekannt", label: "Unbekannt", color: X },
  ],
  Ue =
    /(serbien|bosni|kosovo|kroatien|mazedonien|montenegro|slowenien|jugoslaw)/,
  Ze =
    /(rumänien|somalia|tunesien|spanien|deutschland|slowakei|armenien|iran|irak|polen|ungarn|niederlande|moldau|kanada|ägypten|bayern|russland|ukraine|italien|schweiz|nigeria)/,
  Ye =
    /(wien|pinzgau|murau|kärnten|kärntner|steiermark|mühlviertel|weinviertel|ötztal|graz|neunkirchen|perg|baden|salzburg|tirol|vorarlberg|burgenland)/,
  Xe =
    /^(unbekannt|keine angabe|nicht bekannt|ohne angabe|k\.?\s?a\.?|n\/a|\?+|\-|—)\b/;
function ge(e) {
  return !e || Xe.test(e.trim())
    ? null
    : /österreich|oesterreich|austro/.test(e)
      ? "at"
      : /afghanistan/.test(e)
        ? "af"
        : /syrien|syrisch/.test(e)
          ? "sy"
          : /türkei|türkisch|tuerkei/.test(e)
            ? "tr"
            : Ue.test(e)
              ? "exyu"
              : Ze.test(e)
                ? "ausland"
                : Ye.test(e)
                  ? "at"
                  : "ausland";
}
function we(e) {
  const t = e.perpetrator || {},
    i = ge(t.citizenship ? String(t.citizenship).toLowerCase() : "");
  if (i) return i;
  const o = ge(t.origin ? String(t.origin).toLowerCase() : "");
  return o || "unbekannt";
}
const qe = [
  { key: "at", label: "Österreich", color: "#2e86c1" },
  { key: "af", label: "Afghanistan", color: "#c0392b" },
  { key: "sy", label: "Syrien", color: "#e67e22" },
  { key: "tr", label: "Türkei", color: "#28b463" },
  { key: "exyu", label: "Ex-Jugoslawien", color: "#884ea0" },
  { key: "ausland", label: "Sonstiges Ausland", color: "#17a589" },
  { key: "unbekannt", label: "Unbekannt", color: X },
];
function ve(e) {
  const t = e.analysis || {};
  return t.religion_reported
    ? "berichtet"
    : t.religion_inferred === "mutmasslich_muslimisch"
      ? "ann_musl"
      : t.religion_inferred === "mutmasslich_christlich"
        ? "ann_christ"
        : "keine";
}
const R = [
  { key: "berichtet", label: "In Berichten erwähnt", color: "#2e86c1" },
  { key: "ann_musl", label: "Stat. Annahme: muslimisch", color: "#28b463" },
  { key: "ann_christ", label: "Stat. Annahme: christlich", color: "#884ea0" },
  { key: "keine", label: "Keine Angabe", color: X },
];
function C(e, t, i, o) {
  const a = new Map(
      F.map((c) => [c, Object.fromEntries(o.map((u) => [u.key, 0]))]),
    ),
    r = Object.fromEntries(o.map((c) => [c.key, 0]));
  L.forEach((c) => {
    const u = i(c),
      n = a.get(c.year);
    !n || !(u in n) || ((n[u] += 1), (r[u] += 1));
  });
  const l = F.map((c) => o.reduce((u, n) => u + a.get(c)[n.key], 0)),
    d = Math.max(1, ...l),
    s = F.map((c, u) => {
      const n = l[u],
        g = Math.max(2, (n / d) * 100),
        y = o
          .filter((m) => a.get(c)[m.key] > 0)
          .map((m) => {
            const _ = a.get(c)[m.key],
              b = n ? Math.round((_ / n) * 100) : 0,
              v =
                (_ / d) * 100 >= 4
                  ? `<span class="seg-n" style="color:${q(m.color)}">${_}</span>`
                  : "";
            return `<div class="seg" style="width:${(_ / n) * 100}%;background:${m.color}" title="${f(m.label)}: ${_} (${b} %)">${v}</div>`;
          })
          .join("");
      return `<div class="stack-row ys-row">
      <span class="bl">${c}</span>
      <div class="track"><div class="stack" style="width:${g}%">${y}</div></div>
      <span class="bv">${n}</span>
    </div>`;
    }).join("");
  ((document.getElementById(e).innerHTML = s),
    (document.getElementById(t).innerHTML = o
      .filter((c) => r[c.key] > 0)
      .map(
        (c) =>
          `<span><i class="sw" style="background:${c.color}"></i>${f(c.label)} (${r[c.key]})</span>`,
      )
      .join("")));
}
function Qe(e) {
  C("ys-weapon", "ys-weapon-legend", (r) => Ne(r.method), Re);
  const t = new Map();
  e.forEach((r) => {
    const l = (r.location && r.location.state) || "Unbekannt";
    t.set(l, (t.get(l) || 0) + 1);
  });
  const i = [
      "#c0392b",
      "#2e86c1",
      "#28b463",
      "#884ea0",
      "#e67e22",
      "#17a589",
      "#d4a017",
      "#5dade2",
      "#b03a5b",
    ],
    a = [...t.entries()]
      .sort((r, l) => l[1] - r[1] || r[0].localeCompare(l[0], "de"))
      .map(([r], l) => ({
        key: r,
        label: r,
        color: r === "Unbekannt" ? X : i[l % i.length],
      }));
  (C(
    "ys-state",
    "ys-state-legend",
    (r) => (r.location && r.location.state) || "Unbekannt",
    a,
  ),
    C("ys-origin", "ys-origin-legend", we, qe),
    C("ys-religion", "ys-religion-legend", ve, R));
}
const $ = ["at", "af", "sy", "tr", "exyu", "ausland", "unbekannt"];
function V(e) {
  return e == null
    ? "–"
    : e.toLocaleString("de-AT", { maximumFractionDigits: 1 }) + " %";
}
function ae(e, t) {
  return e == null
    ? "–"
    : e.toLocaleString("de-AT", {
        minimumFractionDigits: t,
        maximumFractionDigits: t,
      });
}
function et(e) {
  if (e == null) return '<span class="ri-badge ri-na">k. A.</span>';
  const t = e > 1 ? "ri-over" : e < 1 ? "ri-under" : "ri-even",
    i = e >= 10 ? ae(e, 1) : ae(e, 2);
  return `<span class="ri-badge ${t}" title="Repräsentationsindex: 1,0 = proportional zum Bevölkerungsanteil">${i}×</span>`;
}
function tt(e, t, i) {
  const o = t.bevoelkerungsanteil_pct,
    a = t.taeteranteil_pct,
    r =
      t.taeter_pro_100k_pro_jahr !== void 0
        ? t.taeter_pro_100k_pro_jahr
        : t.taeter_pro_100k,
    l = o != null ? Math.max(1.5, (o / i) * 100) : 0,
    d = a != null ? Math.max(1.5, (a / i) * 100) : 0,
    s =
      e === "unbekannt"
        ? '<span class="pop-na">keine Bevölkerungsbasis</span>'
        : `<div class="pop-bars">
         <div class="pop-bar bev" style="width:${l}%" title="Bevölkerungsanteil ${V(o)}"></div>
         <div class="pop-bar tae" style="width:${d}%" title="Täteranteil ${V(a)}"></div>
       </div>`;
  return `<tr class="${e === "unbekannt" ? "pop-unknown" : ""}">
    <th scope="row">${f(t.label)}</th>
    <td class="num">${V(o)}</td>
    <td class="num">${V(a)} <span class="pop-n">(${t.taeter})</span></td>
    <td class="pop-bars-cell">${s}</td>
    <td class="num">${et(t.repraesentationsindex)}</td>
    <td class="num">${r == null ? "–" : ae(r, r < 1 ? 2 : 1)}</td>
  </tr>`;
}
function it() {
  const e = document.getElementById("pop-year"),
    t = document.getElementById("pop-table"),
    i = document.getElementById("pop-period");
  if (!e || !t || !W) return;
  // Recalculate all case numerators, including unknowns, after each revision.
  for (const [year, period] of Object.entries({
    ...W.nach_jahr,
    all: W.aggregat_2019_2026,
  })) {
    const rows =
      year === "all" ? L : L.filter((row) => row.year === Number(year));
    period.faelle_gesamt = rows.length;
    const groups = Object.values(period.gruppen);
    const population = (group) =>
      group.bevoelkerung ?? group.bevoelkerung_personenjahre;
    const total = groups.reduce(
      (sum, group) => sum + (population(group) || 0),
      0,
    );
    for (const group of groups) group.taeter = 0;
    for (const row of rows) period.gruppen[we(row)].taeter++;
    for (const group of groups) {
      const base = population(group);
      group.taeteranteil_pct = rows.length
        ? (100 * group.taeter) / rows.length
        : 0;
      group.repraesentationsindex = base
        ? (group.taeteranteil_pct * total) / (100 * base)
        : null;
      group.taeter_pro_100k = base ? (100000 * group.taeter) / base : null;
    }
  }
  const o = Object.keys(W.nach_jahr || {})
    .sort()
    .reverse();
  e.innerHTML =
    `<option value="">Gesamtzeitraum ${W.aggregat_2019_2026.zeitraum} (Personenjahre)</option>` +
    o.map((s) => `<option value="${s}">${s}</option>`).join("");
  const a = () => {
    const s = e.value,
      c = s ? W.nach_jahr[s].gruppen : W.aggregat_2019_2026.gruppen,
      u = s ? W.nach_jahr[s].faelle_gesamt : W.aggregat_2019_2026.faelle_gesamt,
      n = Math.max(
        1,
        ...$.map((g) =>
          Math.max(
            c[g].bevoelkerungsanteil_pct || 0,
            c[g].taeteranteil_pct || 0,
          ),
        ),
      );
    ((t.innerHTML = `
      <thead><tr>
        <th>Gruppe (Staatsangehörigkeit)</th>
        <th class="num">Bevölkerungs&shy;anteil</th>
        <th class="num">Täteranteil</th>
        <th>Vergleich <span class="th-sub">grau = Bevölkerung · gold = Täter</span></th>
        <th class="num">RI</th>
        <th class="num">Täter pro 100k/Jahr</th>
      </tr></thead>
      <tbody>${$.map((g) => tt(g, c[g], n)).join("")}</tbody>`),
      (i.textContent = s
        ? `${u} Fälle ${s}; Bevölkerung Stichtag 1.1.${s}${s === "2026" ? " (vorläufig; Staatengruppen = Proxy 1.1.2025)" : ""}.`
        : `${u} Fälle 2019–2026; Bevölkerung als Personenjahre (Summe der Jahresanfangswerte).`));
  };
  (e.addEventListener("input", a), a());
}
function nt() {
  const e = document.getElementById("sui-year"),
    t = document.getElementById("sui-chart"),
    i = document.getElementById("sui-legend"),
    o = document.getElementById("sui-summary");
  if (!e || !t) return;
  e.innerHTML =
    `<option value="">Gesamt ${F[F.length - 1]}–${F[0]}</option>` +
    F.map((r) => `<option value="${r}">${r}</option>`).join("");
  const a = () => {
    const r = e.value,
      l = r ? L.filter((g) => String(g.year) === r) : L,
      d = l.filter((g) => I(g) === "suizid"),
      s = Object.fromEntries(R.map((g) => [g.key, 0]));
    d.forEach((g) => {
      s[ve(g)] += 1;
    });
    const c = d.length,
      u = l.length ? Math.round((c / l.length) * 100) : 0;
    o.textContent = l.length
      ? `${c} von ${l.length} Fällen (${u} %) endeten mit Suizid des Täters.`
      : "Keine Fälle im gewählten Zeitraum.";
    const n = R.filter((g) => s[g.key] > 0)
      .map((g) => {
        const y = (s[g.key] / c) * 100,
          m =
            s[g.key] / c >= 0.08
              ? `<span class="seg-n" style="color:${q(g.color)}">${s[g.key]}</span>`
              : "";
        return `<div class="seg" style="width:${y}%;background:${g.color}" title="${f(g.label)}: ${s[g.key]}">${m}</div>`;
      })
      .join("");
    ((t.innerHTML = c
      ? `<div class="stack-row ys-row">
           <span class="bl">${r || "alle"}</span>
           <div class="track"><div class="stack" style="width:100%">${n}</div></div>
           <span class="bv">${c}</span>
         </div>`
      : '<p class="na">keine Täter-Suizide im gewählten Zeitraum</p>'),
      (i.innerHTML = R.filter((g) => s[g.key] > 0)
        .map(
          (g) =>
            `<span><i class="sw" style="background:${g.color}"></i>${f(g.label)} (${s[g.key]})</span>`,
        )
        .join("")));
  };
  (e.addEventListener("input", a), a());
}
function rt() {
  const e = document.getElementById("hist-chart");
  if (!e || !te || !Array.isArray(te.yearly)) return;
  const t = te.yearly,
    i = 980,
    o = 300,
    a = 40,
    r = 14,
    l = 16,
    d = 32,
    s = t[0].year,
    c = t[t.length - 1].year,
    u = document.getElementById("hist-mode-abs"),
    n = document.getElementById("hist-mode-rate");
  function g(y) {
    const m = y === "rate",
      _ = m ? (h) => h.rate_female_per_100k : (h) => h.female_homicide_victims,
      b = m ? (h) => h.rate_total_per_100k : (h) => h.total_homicides,
      v = m
        ? (h) =>
            h.alt_eurostat_iccs0101 && h.population
              ? (h.alt_eurostat_iccs0101.female_victims / h.population) * 1e5
              : null
        : (h) =>
            h.alt_eurostat_iccs0101
              ? h.alt_eurostat_iccs0101.female_victims
              : null,
      S = m ? " pro 100.000 Einwohner" : "",
      A = Math.max(...t.map((h) => Math.max(_(h) || 0, b(h) || 0, v(h) || 0))),
      E = m ? Math.ceil(A * 2) / 2 : Math.ceil(A / 20) * 20,
      D = m ? 0.5 : 20,
      z = (h) =>
        m
          ? h.toLocaleString("de-AT", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })
          : String(h),
      T = (h) =>
        m
          ? h.toLocaleString("de-AT", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          : String(h),
      B = (h) => a + ((h - s) / (c - s)) * (i - a - r),
      M = (h) => l + (1 - h / E) * (o - l - d),
      x = (h) =>
        t
          .map(
            (j, ze) =>
              `${ze ? "L" : "M"}${B(j.year).toFixed(1)},${M(h(j)).toFixed(1)}`,
          )
          .join(" "),
      P = [];
    for (let h = 0; h <= E + 1e-9; h += D)
      P.push(`<line x1="${a}" y1="${M(h)}" x2="${i - r}" y2="${M(h)}" class="grid" />
        <text x="${a - 6}" y="${M(h) + 4}" class="ylab" text-anchor="end">${z(h)}</text>`);
    const K = t
        .filter((h) => h.year % 5 === 0 || h.year === c)
        .map(
          (h) =>
            `<text x="${B(h.year)}" y="${o - 10}" class="xlab" text-anchor="middle">${h.year}</text>`,
        )
        .join(""),
      J = t.filter((h) => v(h) !== null),
      Q = J.map(
        (h, j) =>
          `${j ? "L" : "M"}${B(h.year).toFixed(1)},${M(v(h)).toFixed(1)}`,
      ).join(" "),
      ee = J.map(
        (h) =>
          `<circle cx="${B(h.year).toFixed(1)}" cy="${M(v(h)).toFixed(1)}" r="2.6" class="dot-euro"><title>${h.year}: ${T(v(h))}${S} weibliche Opfer (Eurostat/PKS)</title></circle>`,
      ).join(""),
      p = t
        .map(
          (h) =>
            `<circle cx="${B(h.year).toFixed(1)}" cy="${M(_(h)).toFixed(1)}" r="2.2" class="dot-f"><title>${h.year}: ${T(_(h))}${S} weibliche Opfer, ${T(b(h))}${S} Tötungsdelikte gesamt (Todesursachenstatistik)</title></circle>`,
        )
        .join("");
    ((e.innerHTML = `<svg viewBox="0 0 ${i} ${o}" role="img" aria-label="Liniendiagramm: ermordete Frauen pro Jahr ${s} bis ${c}${m ? ", pro 100.000 Einwohner" : ""}">
      ${P.join("")}
      ${K}
      <path d="${x(b)}" class="line-total" />
      <path d="${Q}" class="line-euro" />
      <path d="${x(_)}" class="line-female" />
      ${ee}
      ${p}
    </svg>`),
      u &&
        n &&
        (u.classList.toggle("active", !m),
        n.classList.toggle("active", m),
        u.setAttribute("aria-pressed", String(!m)),
        n.setAttribute("aria-pressed", String(m))));
  }
  (u &&
    n &&
    (u.addEventListener("click", () => g("abs")),
    n.addEventListener("click", () => g("rate"))),
    g("abs"));
}
function at() {
  const e = document.getElementById("mc-chart");
  if (!e || !ie || !Array.isArray(ie.yearly)) return;
  const t = ie.yearly,
    i = 980,
    o = 300,
    a = 40,
    r = 14,
    l = 16,
    d = 32,
    s = t[0].year,
    c = t[t.length - 1].year,
    u = document.getElementById("mc-mode-abs"),
    n = document.getElementById("mc-mode-rate"),
    g = (_) => _.toLocaleString("de-AT"),
    y = document.getElementById("mc-kpis");
  if (y) {
    const _ = t.reduce((z, T) => z + T.male_victims, 0),
      b = t.reduce((z, T) => z + T.female_victims, 0),
      v = (b / (_ + b)) * 100,
      S = t.filter((z) => z.year >= 2016 && z.year <= 2025),
      A = S.reduce((z, T) => z + T.male_victims, 0),
      E = S.reduce((z, T) => z + T.female_victims, 0),
      D = (E / (A + E)) * 100;
    y.innerHTML = [
      {
        num: `${g(_)} : ${g(b)}`,
        lbl: "Gestorbene 1970–2025 (Männer : Frauen)",
        sub: "Todesursache „Mord, tätlicher Angriff“ (WHO 1970–2001, Statistik Austria/FH-Joanneum 2002–2025).",
      },
      {
        num: `${v.toLocaleString("de-AT", { maximumFractionDigits: 1 })} %`,
        lbl: "Frauenanteil 1970–2025 gesamt",
        sub: "an allen Gestorbenen des Zeitraums — trotz jahrzehntelanger Mehrheit männlicher Opfer in den 1970er- bis 1990er-Jahren.",
      },
      {
        num: `${E} : ${A}`,
        lbl: "2016–2025 (Frauen : Männer)",
        sub: `${D.toLocaleString("de-AT", { maximumFractionDigits: 1 })} % Frauenanteil im aktuellen Jahrzehnt — die männlichen Zahlen sind deutlich stärker gesunken.`,
      },
      {
        num: "5",
        lbl: "männliche Opfer 2021",
        sub: "historisches Minimum der Zeitreihe (Frauen-Minimum: 17 im Jahr 2014; Maxima: 75 Männer 1984, 60 Frauen 1983).",
      },
    ]
      .map(
        (z) =>
          `<div class="kpi"><div class="num">${z.num}</div><div class="lbl">${f(z.lbl)}</div><div class="sub">${f(z.sub)}</div></div>`,
      )
      .join("");
  }
  function m(_) {
    const b = _ === "rate",
      v = b ? (p) => p.rate_female_per_100k : (p) => p.female_victims,
      S = b ? (p) => p.rate_male_per_100k : (p) => p.male_victims,
      A = b ? " pro 100.000" : "",
      E = Math.max(...t.map((p) => Math.max(v(p) || 0, S(p) || 0))),
      D = b ? Math.ceil(E * 2) / 2 : Math.ceil(E / 20) * 20,
      z = b ? 0.5 : 20,
      T = (p) =>
        b
          ? p.toLocaleString("de-AT", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })
          : String(p),
      B = (p) =>
        b
          ? p.toLocaleString("de-AT", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          : String(p),
      M = (p) => a + ((p - s) / (c - s)) * (i - a - r),
      x = (p) => l + (1 - p / D) * (o - l - d),
      P = (p) =>
        t
          .map(
            (h, j) =>
              `${j ? "L" : "M"}${M(h.year).toFixed(1)},${x(p(h)).toFixed(1)}`,
          )
          .join(" "),
      K = [];
    for (let p = 0; p <= D + 1e-9; p += z)
      K.push(`<line x1="${a}" y1="${x(p)}" x2="${i - r}" y2="${x(p)}" class="grid" />
        <text x="${a - 6}" y="${x(p) + 4}" class="ylab" text-anchor="end">${T(p)}</text>`);
    const J = t
        .filter((p) => p.year % 5 === 0 || p.year === c)
        .map(
          (p) =>
            `<text x="${M(p.year)}" y="${o - 10}" class="xlab" text-anchor="middle">${p.year}</text>`,
        )
        .join(""),
      Q = t
        .map(
          (p) =>
            `<circle cx="${M(p.year).toFixed(1)}" cy="${x(v(p)).toFixed(1)}" r="2.2" class="dot-f"><title>${p.year}: ${B(v(p))}${A} weibliche Opfer, ${B(S(p))}${A} männliche Opfer (Frauenanteil ${String(p.share_female_percent).replace(".", ",")} %)</title></circle>`,
        )
        .join(""),
      ee = t
        .map(
          (p) =>
            `<circle cx="${M(p.year).toFixed(1)}" cy="${x(S(p)).toFixed(1)}" r="2.2" class="dot-m"><title>${p.year}: ${B(S(p))}${A} männliche Opfer, ${B(v(p))}${A} weibliche Opfer</title></circle>`,
        )
        .join("");
    ((e.innerHTML = `<svg viewBox="0 0 ${i} ${o}" role="img" aria-label="Liniendiagramm: männliche und weibliche Tötungsopfer pro Jahr ${s} bis ${c}${b ? ", pro 100.000 der jeweiligen Geschlechterbevölkerung" : ""}">
      ${K.join("")}
      ${J}
      <path d="${P(S)}" class="line-male" />
      <path d="${P(v)}" class="line-female" />
      ${ee}
      ${Q}
    </svg>`),
      u &&
        n &&
        (u.classList.toggle("active", !b),
        n.classList.toggle("active", b),
        u.setAttribute("aria-pressed", String(!b)),
        n.setAttribute("aria-pressed", String(b))));
  }
  (u &&
    n &&
    (u.addEventListener("click", () => m("abs")),
    n.addEventListener("click", () => m("rate"))),
    m("abs"));
}
function st() {
  const e = document.getElementById("map-chart"),
    t = document.getElementById("map-legend"),
    i = document.getElementById("map-hover"),
    o = document.getElementById("map-year");
  if (!e || !o || !Array.isArray(oe)) return;
  o.innerHTML =
    `<option value="">Alle Jahre (${F[F.length - 1]}–${F[0]})</option>` +
    F.map((s) => `<option value="${s}">${s}</option>`).join("");
  const a = [
      { min: 0, max: 0, label: "0", color: "#2b2b31" },
      { min: 1, max: 9, label: "1–9", color: "#5c4d26" },
      { min: 10, max: 19, label: "10–19", color: "#8a6d1f" },
      { min: 20, max: 34, label: "20–34", color: "#c09219" },
      { min: 35, max: 1 / 0, label: "35 +", color: "#d4a017" },
    ],
    r = (s) => a.find((c) => s >= c.min && s <= c.max) || a[0],
    l = (s, c) =>
      c
        ? ((s / c) * 100).toLocaleString("de-AT", { maximumFractionDigits: 1 })
        : "0",
    d = () => {
      const s = o.value,
        c = s ? L.filter((m) => String(m.year) === s) : L,
        u = new Map();
      c.forEach((m) => {
        const _ = m.location && m.location.state;
        _ && u.set(_, (u.get(_) || 0) + 1);
      });
      const n = c.length,
        g = [...u.values()].reduce((m, _) => m + _, 0),
        y = n - g;
      ((e.innerHTML =
        `<svg viewBox="${ye}" role="img" aria-label="Choropleth-Karte Österreich: dokumentierte Fälle nach Bundesland${s ? `, Jahr ${s}` : ""}">` +
        oe
          .map((m) => {
            const _ = u.get(m.name) || 0,
              b = l(_, n),
              v = k.state === m.name;
            return `<path d="${m.path}" class="map-state${v ? " active" : ""}" data-state="${f(m.name)}" data-n="${_}" fill="${r(_).color}" tabindex="0" role="button" aria-label="${f(m.name)}: ${_} ${_ === 1 ? "Fall" : "Fälle"} (${b} Prozent), aktivieren zum Filtern">
          <title>${f(m.name)}: ${_} ${_ === 1 ? "Fall" : "Fälle"} (${b} %)</title>
        </path>`;
          })
          .join("") +
        "</svg>"),
        (t.innerHTML =
          a
            .map(
              (m) =>
                `<span><i class="sw" style="background:${m.color}"></i>${m.label} Fälle</span>`,
            )
            .join("") +
          (y > 0
            ? `<span class="map-na">ohne Bundesland-Angabe: ${y}</span>`
            : "")),
        e.querySelectorAll(".map-state").forEach((m) => {
          const _ = m.dataset.state,
            b = Number(m.dataset.n),
            v = l(b, n),
            S = `${_}: ${b} ${b === 1 ? "Fall" : "Fälle"} (${v} %${s ? `, Jahr ${s}` : ""}) — Klick filtert die Fallliste`;
          (m.addEventListener("mouseenter", () => {
            i.textContent = S;
          }),
            m.addEventListener("focus", () => {
              i.textContent = S;
            }));
          const A = () => {
            (k.state === _
              ? ((k.state = ""),
                (document.getElementById("f-state").value = ""))
              : ((k.state = _), (document.getElementById("f-state").value = _)),
              (k.year = s),
              (document.getElementById("f-year").value = s),
              Z(),
              d(),
              k.state &&
                document
                  .getElementById("fallarchiv")
                  .scrollIntoView({ behavior: "smooth", block: "start" }));
          };
          (m.addEventListener("click", A),
            m.addEventListener("keydown", (E) => {
              (E.key === "Enter" || E.key === " ") && (E.preventDefault(), A());
            }));
        }));
    };
  (o.addEventListener("input", d), d());
}
Qe(L);
it();
nt();
rt();
at();
st();

// Fragment links work after loading data and when switching between related cases.
function navigateArchive() {
  const id = location.hash.slice(1);
  const preset = {
    neu: "new",
    aktualisiert: "update",
    termine: "scheduled",
    einordnung: "review",
    nachtraege: "changed",
    verfahren: "trials",
    quellenlage: "limited",
    offen: "open",
  }[id];
  const reset = document.getElementById("f-reset");
  if (preset) {
    reset.click();
    k.revision = document.getElementById("f-revision").value = preset;
    Z();
    document
      .getElementById("fallarchiv")
      .scrollIntoView({ behavior: "instant" });
  } else if (/^case-\d{4}-\d{2}$/.test(id)) {
    if (!document.getElementById(id)) reset.click();
    const card = document.getElementById(id);
    if (!card) return;
    card.open = true;
    card.querySelector("summary").focus({ preventScroll: true });
    card.scrollIntoView({ behavior: "instant" });
  } else if (id)
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
}
window.addEventListener("hashchange", navigateArchive);
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) navigateArchive();
});
requestAnimationFrame(navigateArchive);
