const get = id => document.getElementById(id);
const basis = get("basis");
const line = get("line");
const source = get("patent-source");
const tier = get("tier");
const englishRule = get("english-rule");
const area = get("area");
const span = get("span");
const slider = get("year-slider");
const yearField = get("go-to-year");
const play = get("play");
const previous = get("previous-period");
const next = get("next-period");
const context = get("year-context");
const order = get("rank-order");
const toggle = get("all-ranks");
const detail = get("rank-detail");
const number = new Intl.NumberFormat("de-DE");
const percent = new Intl.NumberFormat("de-DE", {style: "percent", maximumFractionDigits: 2});
const regions = new Intl.DisplayNames(["de"], {type: "region"});
const regionNames = {"002": "Afrika", "019": "Amerika", "142": "Asien", "150": "Europa", "009": "Ozeanien", other: "Region offen"};
const defaults = {family: {year: 1998, span: "all"}, birth: {year: 1998, span: "all"}, names: {year: 2019, span: "5"}};
const url = new URL(location.href);
let showAllNames = url.searchParams.get("offen") === "1";
let state;
let timer;
let frame;
let urlTimer;
let expanded = false;
let detailRequest = 0;
const saved = new Map();
const nameLists = new Map();
const previewSize = 25;

function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (className) element.className = className;
  return element;
}

async function load(file) {
  const response = await fetch(`/erfinder/${file}`);
  if (!response.ok) throw new Error(`${file} HTTP ${response.status}`);
  return response.json();
}

function selectOption(control, value) {
  if (Array.from(control.options).some(option => option.value === value)) control.value = value;
}

function yearLabel(year) {
  return year < 1 ? `${1 - year} v. Chr.` : String(year);
}

function countryLabel(code) {
  return state.labels.countries[code] || regions.of(code);
}

function currentSeries() {
  const years = new Map();
  if (basis.value === "names") {
    for (const [year, , total] of state.names[source.value]) years.set(year, total);
  } else {
    for (const person of state[basis.value]) years.set(person.year, (years.get(person.year) || 0) + 1);
  }
  return years;
}

function buildAxis() {
  const years = [...currentSeries().keys()].sort((a, b) => a - b);
  state.yearMarks = years;
  state.first = years[0];
  state.last = years.at(-1);
  for (const input of [slider, yearField]) {
    input.min = String(state.first);
    input.max = String(state.last);
  }
  const ticks = [...new Set([state.first, ...[.25, .5, .75].map(p => Math.round((state.first + (state.last - state.first) * p) / 10) * 10), state.last])];
  get("time-ticks").replaceChildren(...ticks.map(year => node("span", yearLabel(year))));
}

function startYear(year) {
  return span.value === "all" ? state.first : Math.max(state.first, year - Number(span.value) + 1);
}

function drawContext(year) {
  const width = context.clientWidth;
  const height = context.clientHeight;
  if (!width || !height) return;
  const scale = window.devicePixelRatio || 1;
  context.width = Math.round(width * scale);
  context.height = Math.round(height * scale);
  const paint = context.getContext("2d");
  paint.scale(scale, scale);
  const values = currentSeries();
  const max = Math.max(1, ...values.values());
  const step = (width - 12) / Math.max(1, state.last - state.first);
  paint.fillStyle = "#626054";
  for (const [value, count] of values) {
    if (!count) continue;
    const barHeight = Math.max(2, height * Math.log1p(count) / Math.log1p(max));
    paint.fillRect(6 + (value - state.first) * step, height - barHeight, Math.max(1, step - 1), barHeight);
  }
  const start = startYear(year);
  paint.fillStyle = "#ddbc7c55";
  paint.fillRect(6 + (start - state.first) * step, 0, Math.max(2, (year - start) * step), height);
  paint.fillStyle = "#ddbc7c";
  paint.fillRect(6 + (year - state.first) * step, 0, 2, height);
}

function addCount(counts, code, count) {
  counts.set(code, (counts.get(code) || 0) + count);
}

const regionRule = get("region-rule");
const fmt = value => number.format(value);
const auditInfo = get("audit-info");
const auditYear = get("audit-year");
let plotId;
function drawQuality() {
  if (!auditInfo.open || basis.value !== "names") return;
  const scope = source.value, year = state.year;
  const all = state.audit.scopes[scope];
  const series = Object.entries(all).filter(([,v])=>v.docs>=100);
  const first = Number(series[0][0]), last = Number(series.at(-1)[0]);
  const chart = get("quality-history");
  const width = Math.max(256,chart.clientWidth);
  const x = t => 41 + (t-first)/(last-first)*(width-61);
  const y = r => 133-r*122;
  const key = scope + "/" + width;
  if (plotId !== key) {
    plotId = key;
    chart.replaceChildren();
    function svg(parent,tag,attributes,label) {
      const element = document.createElementNS("http://www.w3.org/2000/svg",tag);
      for (const [k,v] of Object.entries(attributes)) element.setAttribute(k,v);
      if (label!==undefined) element.textContent=label;
      parent.append(element);
      return element;
    }
    const graph = svg(chart,"svg",{viewBox:`0 0 ${width} 160`,role:"img","aria-label":`Anteil der Dokumente mit Namen und Anteil der Nennungen mit Nachname und Treffer, ${first} bis ${last}. Einzelwerte über den Regler abrufbar.`});
    for (const p of [0,.5,1]) {
      svg(graph,"line",{x1:41,x2:width-20,y1:y(p),y2:y(p),stroke:"#514b41"});
      svg(graph,"text",{x:34,y:y(p)+4,"text-anchor":"end","font-size":11,fill:"#c0b49f"},percent.format(p));
    }
    const ticks = width>560 ? [first,1870,1900,1930,1960,1990,last] : [first,1900,1960,last];
    for (const tick of ticks) svg(graph,"text",{x:x(tick),y:154,"text-anchor":"middle","font-size":11,fill:"#c0b49f"},tick);
    for (const [a,b,color] of [["doc_named","docs","#99aacb"],["usable","mentions","#81c6b7"],["matched","mentions","#ddbc7c"]]) {
      let path="", prev;
      for (const [t,v] of series) {
        if (!v[b]) continue;
        path += (Number(t)===prev+1 ? "L":"M")+x(t)+" "+y(v[a]/v[b]);
        prev = Number(t);
      }
      svg(graph,"path",{d:path,stroke:color,fill:"none","stroke-width":2,"stroke-linejoin":"round"});
    }
    svg(graph,"line",{id:"quality-marker",stroke:"#fff4da","stroke-width":1,y1:3,y2:136});
  }
  const marker = get("quality-marker");
  marker.style.display = all[year]?.docs>=100 ? "" : "none";
  marker.setAttribute("x1",x(year));
  marker.setAttribute("x2",x(year));
  auditYear.min=first;
  auditYear.max=last;
  auditYear.value=year;
  auditYear.setAttribute("aria-valuetext",String(auditYear.value));
  const v=all[year];
  get("audit-year-stats").textContent=v ? `${year} · ${percent.format(v.doc_named/v.docs)} der Dokumente mit Namen`+
    (v.mentions ? ` · ${percent.format(v.usable/v.mentions)} der Nennungen mit auswertbarem Nachnamen · ${percent.format(v.matched/v.mentions)} mit Wörterbuchtreffer` : " · keine Nennungen")+
    (v.docs<100?" · unter 100 Dokumente, außerhalb der Grafik":"")+(year>=2023?" · lückenhafter Jahrgang":"") : `${year} · keine Daten`;
  const rows=(state.audit.offices[year] || []).filter(r=>scope==="all" || r[0]==="US");
  get("audit-offices").parentNode.hidden=!rows.length;
  get("audit-offices").replaceChildren(...rows.map(([office,docs,n,s,m])=>{
    const row=node("tr");
    for (const value of [office,fmt(docs),fmt(n),fmt(n-s),n ? fmt(m)+" ("+percent.format(m/n)+")":"–"]) row.append(node("td",value));
    return row;
  }));
  get("audit-work").textContent = v?.mentions ? "Wie viele zusätzliche Schreibweisen bräuchten wir im besten Fall? "+
    [50,80,90].map((p,i)=>p+" % → "+(v.need[i]===null?"mit diesen Nachnamen unerreichbar":fmt(v.need[i]))).join(" · ")+
    ". Gerechnet für "+year+" nach absteigender Häufigkeit, wenn sich jede Lücke klären ließe." : "";
}
auditInfo.addEventListener("toggle",drawQuality);
auditYear.addEventListener("input",()=>{
  stopPlayback();
  span.value="1";
  goTo(Number(auditYear.value));
});
new ResizeObserver(drawQuality).observe(get("quality-history"));

function showQuality(data, known, year, start) {
  get("larger-list").href = "/erfinder/namensatlas?jahr=" + (year>=1837 ? year : "alle") + (showAllNames ? "&offen=1" : "") + "#regionen";
  const {audit: a, documents, mentions, counts} = data;
  const share = (n, base = mentions) => base ? percent.format(n/base) : "–";
  const captions = get("geography-stats").querySelectorAll("dt");
  captions[1].append(" · " + share(a.usable));
  captions[2].append(" · " + share(known));
  const amount = (n, base) => `${fmt(n)} (${share(n, base)})`;
  const ambiguous = (counts.get("multi") || 0) + (counts.get("transregional") || 0);
  const items = [
    ["Einer Gruppe zugeordnet", known - ambiguous, "#81c6b7"],
    ["Mehrdeutig oder ohne Gebiet", ambiguous, "#ddbc7c"],
    ["Nachname fehlt im Wörterbuch", a.usable - a.matched, "#898579"],
    ["Nachname nicht auswertbar", mentions - a.usable, "#ef8c74"]
  ];
  if (tier.value === "primary") items.splice(2, 0, ["Durch Belegfilter ausgeblendet", a.matched - known, "#95a9d8"]);
  const bar = get("quality-bar"), legend = get("quality-key");
  bar.replaceChildren();
  legend.replaceChildren();
  for (const [label, n, color] of items) {
    const strip = node("span");
    strip.style.width = mentions ? (n * 100 / mentions) + "%" : "0";
    strip.style.setProperty("--swatch", color);
    bar.append(strip);
    const key = node("span", label);
    key.style.setProperty("--swatch", color);
    key.prepend(node("i"));
    key.append(node("strong", amount(n)));
    legend.append(key);
  }
  const primary = tier.value === "primary";
  const any = primary ? a.doc_primary : a.doc_any;
  const all = primary ? a.doc_all_primary : a.doc_all;
  get("doc-quality").textContent = documents
    ? `Von ${fmt(documents)} Patentdokumenten enthalten ${share(a.doc_named, documents)} einen Erfindernamen. Bei ${share(any, documents)} gibt es für mindestens eine Nennung einen ${primary ? "Fachbeleg" : "Wörterbuchtreffer"}, bei ${share(all, documents)} für alle. Eine Person kann mehrfach vorkommen.`
    : "Keine Dokumente für die Auswahl.";
  get("doc-detail").textContent = `${fmt(documents-a.doc_named)} Dokumente ohne Erfindernamen im Datenbestand · ${fmt(a.doc_surname)} mit auswertbarem Nachnamen · ${fmt(any)} mit mindestens einem Treffer · ${fmt(all)} mit Treffern für alle genannten Erfinder. Mehrdeutige Einträge zählen als Treffer. Die Lücken beziehen sich auf das gesamte Wörterbuch.`;
  const last = state.audit.scopes[source.value][year];
  get("spelling-detail").textContent = last
    ? `${year === start ? "Jahr" : "Nur Endjahr"} ${year} · Für ${fmt(last.forms_known)} von ${fmt(last.forms)} verschiedenen Schreibweisen gibt es einen Eintrag. Das Wörterbuch entstand vor allem aus den jährlichen Top 100. ` +
      (last.top_n ? `Die Top 100 des Gesamtbestands stehen hier für ${amount(last.top_n,last.mentions)} Nennungen. ` : "") +
      (last.gaps.length ? "Häufigste fehlende Schreibweisen nach Nennungen, teils aus automatischer Texterkennung" : "")
    : "Keine Angaben zum Endjahr.";
  get("gap-list").replaceChildren(...(last?.gaps || []).map(([name,n,c]) =>
    node("li", `${name} · ${fmt(n)}${c ? " (" + fmt(c) + " unsicher)" : ""}`)));
  get("gap-outlook").textContent = last?.more
    ? `Selbst bei vollständiger Zuordnung der bis zu 2.000 häufigsten Lücken von ${year} stiege der Anteil der Wörterbuchtreffer von ${share(last.matched,last.mentions)} auf höchstens ${share(last.matched+last.more,last.mentions)}. Einzelne Vielanmelder und Lesefehler können die Liste prägen.` : "";
  const us = state.audit.grants[year];
  get("us-control").textContent = us
    ? `Separate Kontrolle für das US-Erteilungsjahr ${year} · ${fmt(us[1])} Erteilungen im Archiv gegenüber ${fmt(us[0])} laut USPTO (${share(us[1],us[0])}).`
    : "Der separate US-Abgleich liegt für die Erteilungsjahre 1976 bis 2020 vor.";
  get("region-summary").textContent = `Grobe Einteilung · ${fmt(a.asia)} zusätzliche Nennungen für Asien und ${fmt(a.eu)} für Europa. Die Zahl der Wörterbuchtreffer bleibt gleich.`;
}

function namePeriod(start, end) {
  const counts = new Map();
  let extra = 0;
  let mentions = 0;
  let documents = 0;
  let traditions = 0;
  const index = area.value === "region" ? 4 : 3;
  const audit = {usable:0, matched:0, doc_any:0, doc_named:0, doc_surname:0, doc_all:0, doc_primary:0, doc_all_primary:0, asia:0, eu:0};
  const coarse = index === 4 && regionRule.value === "weit";
  for (const row of state.names[source.value]) {
    const [year, documentCount, mentionCount] = row;
    if (year < start || year > end) continue;
    const annual = state.audit.scopes[source.value][year];
    for (const key of Object.keys(audit)) audit[key] += annual[key];
    if (index === 3) extra += state.englishReview.years[source.value][year] || 0;
    documents += documentCount;
    mentions += mentionCount;
    traditions += row[7];
    for (const [code, count] of Object.entries(row[index])) addCount(counts, code, count);
    if (tier.value === "all") {
      for (const [code, count] of Object.entries(row[index + 2])) addCount(counts, code, count);
      traditions += row[8];
    }
  }
  const narrowCount = counts.get("british") || 0;
  const wide = index === 3 && englishRule.value === "wide";
  if (wide && extra) {
    // All reviewed additions have a specialist source and occur in both evidence settings.
    addCount(counts, "multi", -extra);
    if (!counts.get("multi")) counts.delete("multi");
    addCount(counts, "british", extra);
  }
  if (coarse) {
    for (const code of ["asia","eu"]) if (audit[code]) {
      addCount(counts, "multi", -audit[code]);
      addCount(counts, code, audit[code]);
    }
    if (!counts.get("multi")) counts.delete("multi");
  }
  return {counts, mentions, documents, traditions, wide, narrowCount, extra, audit, coarse};
}

function personPeriod(start, end) {
  const counts = new Map();
  let people = state[basis.value].filter(person => person.year >= start && person.year <= end);
  if (basis.value === "family" && line.value !== "all") {
    const roles = line.value === "both" ? ["mother", "father"] : [line.value];
    const slots = people.length * roles.length;
    people = people.map(person => {
      const roots = roles.map(role => person.parents[role]?.code).filter(Boolean);
      return {...person, roots};
    });
    const documented = people.reduce((n, p) => n + p.roots.length, 0);
    for (const p of people) for (const code of p.roots) {
      addCount(counts, area.value === "region" ? state.regions[code] || "other" : code, 1);
    }
    return {counts, mentions: slots, people, documented, parentView: true};
  }
  let documented = 0;
  for (const person of people) {
    if (!person.roots.length) continue;
    documented += 1;
    for (const code of person.roots) {
      const key = area.value === "region" ? state.regions[code] || "other" : code;
      addCount(counts, key, 1 / person.roots.length);
    }
  }
  return {counts, mentions: people.length, people, documented};
}

function stats(items) {
  get("geography-stats").replaceChildren(...items.map(([label, amount]) => {
    const item = node("div");
    item.append(node("dt", label), node("dd", number.format(amount)));
    return item;
  }));
  get("geography-stats").hidden = false;
}

function makeRank(entry, known, selection) {
  const {label, count, rank} = entry;
  const fraction = count / known;
  const shareLabel = fraction < .0001 ? "< 0,01 %" : percent.format(fraction);
  const item = node("li");
  item.value = rank;
  const button = node("button", undefined, "geo-rank-button");
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-label", `${label}, Rang ${rank}, ${shareLabel}. ${selection.mode === "names" ? "Nachnamen" : "Personen"} anzeigen`);
  button.addEventListener("click", () => openRank(entry, selection));
  const name = node("span", undefined, "geo-name");
  const labelText = node("span", label);
  const arrow = node("span", " ↗", "geo-arrow");
  arrow.setAttribute("aria-hidden", "true");
  labelText.append(arrow);
  name.append(node("span", rank, "geo-rank"), labelText);
  const share = node("span", undefined, "geo-share");
  const track = node("span", undefined, "geo-share-track");
  track.setAttribute("aria-hidden", "true");
  const fill = node("span", undefined, "geo-share-fill");
  fill.style.setProperty("--share", `${fraction * 100}%`);
  track.append(fill);
  share.append(track, node("span", shareLabel, "geo-value"));
  button.append(name, share, node("span", number.format(count), "geo-count"));
  item.append(button);
  return item;
}

function renderRanks(counts, denominator, selection) {
  const nameView = basis.value === "names";
  const currentLabels = nameView ? (area.value === "region" ? state.labels.worlds : state.labels.spaces) : regionNames;
  const ranks = [...counts].map(([code, count]) => {
    const label = nameView || area.value === "region" ? currentLabels[code] : countryLabel(code);
    return {code, label: selection.wide && code === "british" ? "Weiterer englischer Sprachraum" : label, count};
  });
  ranks.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "de"));
  ranks.forEach((rank, index) => { rank.rank = index + 1; });
  if (order.value === "bottom") ranks.reverse();
  get("geo-ranking").replaceChildren(...(expanded ? ranks : ranks.slice(0, 12)).map(rank => makeRank(rank, denominator, selection)));
  get("rank-title").textContent = basis.value === "family" && line.value !== "all"
    ? line.selectedOptions[0].textContent : {family: "Familienherkunft", birth: "Eigene Geburtsländer", names: "Namensräume"}[basis.value];
  get("ranking-scale").hidden = !ranks.length;
  get("order-label").hidden = ranks.length < 2;
  toggle.hidden = ranks.length <= 12;
  toggle.textContent = expanded ? "Weniger anzeigen" : `Alle ${number.format(ranks.length)} Gebiete anzeigen`;
  toggle.setAttribute("aria-expanded", String(expanded));
}

function evidenceLink(label, href) {
  const link = node("a", label);
  link.href = href;
  return link;
}

function personEvidence(person, family) {
  const item = node("li");
  item.append(node("strong", person.name), ` · ${yearLabel(person.year)} · ${person.work}`, node("p", person.note));
  if (person.source) item.append(evidenceLink(family ? "Familienbeleg" : "Geburtsbeleg", person.source), " · ");
  item.append(evidenceLink("Beleg zur Erfindung", person.work_source));
  const profile = state.family.find(p => p.name === person.name);
  if (profile) {
    if (family && line.value !== "all") addParents(item, profile);
    const link = node("button", "Familie vergleichen ↘", "profile-link");
    link.type = "button";
    link.addEventListener("click", () => {
      if (detail.open) detail.close();
      showProfile(profile.name);
    });
    item.append(" · ", link);
  }
  return item;
}

function renderEvidence(people) {
  const family = basis.value === "family";
  get("person-details").hidden = !people?.length;
  get("person-summary").textContent = family ? "Personen und Familienbelege" : "Personen und Geburtsbelege";
  get("origin-people").replaceChildren(...(people || []).map(person => personEvidence(person, family)));
}

function surnameItem({name, primary, sources, count, rank, added}, benchmark) {
  const item = node("li");
  const label = node("span", undefined, "geo-surname");
  const compare = evidenceLink(name, `/erfinder/namensvergleich?name=${encodeURIComponent(name)}${benchmark ? `&jahr=${benchmark}` : ""}`);
  compare.title = "Nachname mit US-Volkszählung vergleichen";
  label.append(node("span", rank, "geo-rank"), compare);
  const evidence = node("details", undefined, "geo-surname-sources");
  const key = name.toLowerCase();
  const review = state.englishReview.names[key];
  const irishOnly = sources.length && sources.every(([publisher]) => publisher.startsWith("Gaois"));
  const summary = added ? "Weit zugeordnet" : irishOnly ? "Irische Entsprechung" : primary ? "Fachbeleg" : "Hinweis";
  evidence.append(node("summary", summary));
  if (irishOnly) evidence.append(node("p", "Bisher ist hier nur die englische Entsprechung eines irischen Namens dokumentiert. Weitere Herleitungen sind möglich."));
  if (review) {
    evidence.append(node("p", review.note));
    if (review.include) evidence.append(node("p", "Eng gefasst mehrdeutig, weit gefasst dem englischen Sprachraum zugeordnet."));
  }
  const links = node("ul");
  const references = [...sources];
  if (review && sources.some(([, href]) => href.includes("/search/discovery/results/"))) {
    references.unshift(["Geneanet · Dictionary of American Family Names", "https://en.geneanet.org/surnames/" + key.toUpperCase()]);
  }
  if (review?.rank) references.push([`Großbritannien 1881 · Rang ${review.rank}`, "https://surnames.fpgenealogy.co.uk/name/" + key]);
  for (const [publisher, href] of references) {
    const sourceItem = node("li");
    sourceItem.append(evidenceLink(publisher, href));
    links.append(sourceItem);
  }
  evidence.append(links);
  item.append(label, node("span", number.format(count), "geo-surname-count"), evidence);
  return item;
}

async function openRank(entry, selection) {
  stopPlayback();
  const request = ++detailRequest;
  const {mode, start, end, scope, primaryOnly, regionView, description, people} = selection;
  get("rank-detail-title").textContent = entry.label;
  get("rank-detail-meta").textContent = description;
  const status = get("rank-detail-status");
  const list = get("rank-detail-names");
  const personList = get("rank-detail-people");
  const showAll = get("rank-detail-show-all");
  for (const id of ["rank-detail-note", "surname-head", "rank-detail-people", "rank-detail-show-all", "surname-filters", "surname-result"]) get(id).hidden = true;
  const search = get("surname-search");
  const onlyAdded = get("only-reviewed");
  search.oninput = onlyAdded.onchange = null;
  search.value = "";
  onlyAdded.checked = false;
  list.replaceChildren();
  personList.replaceChildren();
  showAll.onclick = null;
  status.textContent = "";
  detail.showModal();
  detail.scrollTop = 0;

  if (mode !== "names") {
    const matches = people.filter(person => person.roots.some(code => (regionView ? state.regions[code] || "other" : code) === entry.code));
    status.textContent = `${number.format(matches.length)} ${matches.length === 1 ? "belegte Person" : "belegte Personen"} in der Auswahl` + (mode === "family" && line.value !== "all" ? ` · ${entry.count} Elternteile` : "");
    personList.replaceChildren(...matches.map(person => personEvidence(person, mode === "family")));
    personList.hidden = false;
    return;
  }

  status.textContent = "Nachnamen werden geladen …";
  try {
    const groups = selection.wide && entry.code === "british" ? ["british", "multi"] : [entry.code];
    if (selection.coarse && ["asia","eu"].includes(entry.code)) groups.push("multi");
    const datasets = await Promise.all(groups.map(async code => {
      const file = `herkunftslisten/${regionView ? "region" : "space"}-${code}.json?v=26-12c`;
      if (!nameLists.has(file)) nameLists.set(file, await load(file));
      return nameLists.get(file);
    }));
    if (!detail.open || request !== detailRequest) return;
    const hits = [];
    for (const [i, data] of datasets.entries()) {
      const counts = new Map();
      for (const [year, rows] of data.years[scope] || []) {
        if (year < start || year > end) continue;
        for (const [index, count] of rows) {
          if (!primaryOnly || data.names[index][1]) addCount(counts, index, count);
        }
      }
      for (const [index, count] of counts) {
        const [name, primary, sources] = data.names[index];
        let target = groups[i];
        if (target === "multi") {
          if (selection.wide && state.englishReview.names[name.toLowerCase()]?.include) target = "british";
          if (selection.coarse) target = state.audit.mapping[name.toLowerCase()] || "multi";
        }
        if (target !== entry.code) continue;
        hits.push({name, primary, sources, count, added: target !== groups[i]});
      }
    }
    const total = hits.reduce((sum, hit) => sum + hit.count, 0);
    if (total !== entry.count) throw new Error("Name list count differs from the timeline rank");
    hits.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "de"));
    const mentions = total === 1 ? "Nennung" : "Nennungen";
    const spellings = hits.length === 1 ? "Nachnamensform" : "Nachnamensformen";
    status.textContent = `${number.format(total)} ${mentions} · ${number.format(hits.length)} ${spellings}${primaryOnly ? " · nur Fachbelege" : ""}`;
    get("rank-detail-note").hidden = false;
    get("surname-head").hidden = false;
    const benchmark = start === end && (end >= 1940 && end <= 1950 || end >= 1976 && end <= 2024) ? end : null;
    hits.forEach((hit, i) => { hit.rank = i + 1; });
    get("surname-filters").hidden = false;
    get("review-filter").hidden = !hits.some(hit => hit.added);
    function filterNames() {
      const term = search.value.trim().toLowerCase();
      const filtered = hits.filter(hit => (!onlyAdded.checked || hit.added) && hit.name.toLowerCase().includes(term));
      const result = get("surname-result");
      result.hidden = !term && !onlyAdded.checked;
      const sum = filtered.reduce((value, hit) => value + hit.count, 0);
      result.textContent = filtered.length
        ? `${number.format(filtered.length)} Treffer · ${number.format(sum)} ${sum === 1 ? "Nennung" : "Nennungen"} · Rang in der gesamten Gruppe`
        : "Keine Treffer in dieser Auswahl.";
      list.replaceChildren(...filtered.slice(0, previewSize).map(hit => surnameItem(hit, benchmark)));
      showAll.hidden = filtered.length <= previewSize;
      showAll.textContent = `Alle ${number.format(filtered.length)} Nachnamen anzeigen`;
      showAll.onclick = () => {
        const remaining = filtered.slice(previewSize).map(hit => surnameItem(hit, benchmark));
        list.append(...remaining);
        showAll.hidden = true;
        remaining[0]?.querySelector("a").focus();
      };
    }
    search.oninput = onlyAdded.onchange = filterNames;
    filterNames();
  } catch (error) {
    if (detail.open && request === detailRequest) status.textContent = "Die Nachnamenliste konnte nicht geladen werden. Öffne die Zeile erneut.";
    console.error(error);
  }
}

function distribution(data, year) {
  const resolved = new Map([...data.counts].filter(([key, n]) => n > 0 && !["multi", "transregional"].includes(key)));
  const assigned = [...resolved.values()].reduce((s, n) => s + n, 0);
  const rest = data.mentions - assigned;
  const missing = data.mentions - data.audit.usable;
  const key = (area.value === "region" ? "region" : "space") + Number(tier.value === "primary") + Number(data.coarse || data.wide);
  const forms = state.openForms?.[source.value]?.[span.value]?.[key]?.[year - state.first];
  const note = get("name-exclusions");
  const part = rest > 0 && data.mentions ? percent.format(rest / data.mentions) : "0 %";
  const supplement = forms == null || !rest ? "" : ` Davon entfallen ${fmt(rest - missing)} auf ${fmt(forms)} verschiedene Schreibweisen und ${fmt(missing)} auf Einträge ohne auswertbaren Nachnamen.`;
  note.textContent = data.mentions ? `* ${fmt(rest)} von ${fmt(data.mentions)} Nennungen (${part}) haben nach den gewählten Regeln keine eindeutige Zuordnung.${supplement}` : "* Keine Nennungen in der Auswahl.";
  if (tier.value === "primary") note.textContent += ` Darin enthalten sind ${fmt(data.audit.matched - [...data.counts.values()].reduce((s, n) => s + n, 0))} Nennungen ohne den gewählten Fachbeleg, für die es einen Wörterbuchhinweis gibt.`;
  if (showAllNames) note.textContent += " Die Anteile beziehen sich auf alle Nennungen. Nur Wörterbuchtreffer erscheinen in der Rangliste.";
  const button = get("names-full");
  button.textContent = showAllNames ? "Nur zugeordnete anzeigen" : "Offene Fälle einblenden";
  button.setAttribute("aria-pressed", String(showAllNames));
  return {assigned, counts: showAllNames ? data.counts : resolved, base: showAllNames ? data.mentions : assigned};
}

function render(year) {
  state.year = year;
  slider.value = String(year);
  slider.setAttribute("aria-valuetext", yearLabel(year));
  yearField.value = String(year);
  previous.disabled = !state.yearMarks.some(value => value < year);
  next.disabled = !state.yearMarks.some(value => value > year);
  const start = startYear(year);
  const mode = basis.value;
  const nameView = mode === "names";
  const data = nameView ? namePeriod(start, year) : personPeriod(start, year);
  const known = data.documented ?? [...data.counts.values()].reduce((sum, count) => sum + count, 0);
  get("names-basis").hidden = !nameView;
  const distributionView = nameView ? distribution(data, year) : null;
  const date = start === year ? yearLabel(year) : `${yearLabel(start)}–${yearLabel(year)}`;
  const scope = nameView ? (source.value === "all" ? "Alle erfassten Patentbestände" : "US-Patentakten") : "Biografisch recherchierte Auswahl";
  get("year-description").textContent = `${date} · ${scope}`;
  get("ranking-scale").children[1].textContent = data.parentView ? "Anteil aller gewählten Elternteile" : nameView ? (showAllNames ? "Anteil an allen*" : "Anteil an zugeordneten*") : "Anteil der belegten Fälle";
  get("ranking-scale").lastElementChild.textContent = data.parentView ? "Anzahl" : {family: "Gewicht", birth: "Personen", names: "Nennungen"}[mode];
  stats(data.parentView ? [["Elternteile", data.mentions], ["Geburtsort belegt", known], ["Geburtsort offen", data.mentions-known]]
    : nameView ? [["Erfindernennungen", data.mentions], ["Nachname auswertbar", data.audit.usable], [tier.value === "all" ? "Mit Wörterbuchtreffer" : "Mit Fachbeleg", known]]
    : [["Personen in der Auswahl", data.mentions], [mode === "family" ? "Mit Familienbeleg" : "Mit Geburtsland", known], ["Zahl der angezeigten Gebiete", data.counts.size]]);

  const showRule = nameView && area.value !== "region";
  get("audit").hidden = !nameView;
  if (nameView) showQuality(data, known, year, start);
  if (nameView) drawQuality();
  get("region-group").hidden = !nameView || showRule;
  get("english-group").hidden = !showRule;
  if (showRule) {
    const share = count => {
      const base = showAllNames ? data.mentions : distributionView.assigned - (data.wide ? data.extra : 0) + count - data.narrowCount;
      return base ? percent.format(count / base) : "–";
    };
    const difference = data.extra === 1 ? "eine zusätzliche Nennung" : number.format(data.extra) + " zusätzliche Nennungen";
    get("english-summary").textContent = `Eng gefasst ${share(data.narrowCount)} · weit gefasst ${share(data.narrowCount + data.extra)} · ${difference} aus der Gruppe „Mehrere Namensräume“.`;
  }
  const notes = [];
  if (data.parentView) notes.push("Pro Person zählt jeder ausgewählte Elternteil einmal. Offene Geburtsorte bleiben im Nenner.");
  else if (mode === "family") notes.push("Gezielt recherchierte Beispiele. Eine belegte Linie beschreibt einen Teil der Familiengeschichte.");
  if (mode === "birth") notes.push("Biografische Auswahl. Die Zeitachse zeigt die Erfindung oder das Patentereignis.");
  if (nameView) {
    notes.push("Die Balken zeigen Wörterbuchhinweise zur Schreibweise. Die tatsächliche Familienherkunft der Personen bleibt offen.");
    if (data.coarse) notes.push("Die grobe Bündelung ist eine Modellannahme. Sie zeigt, wie stark die Verteilung auf diese Wahl reagiert.");
    if (data.documents > 0 && data.documents < 100) notes.push("Weniger als 100 Patentdokumente im gewählten Zeitraum.");
    if (year >= 2023) notes.push("Die jüngsten Jahrgänge sind lückenhaft.");
  }
  if (!nameView && data.mentions && data.mentions !== known) notes.push(`${percent.format((data.mentions - known) / data.mentions)} ohne Zuordnung in dieser Ansicht.`);
  const note = get("coverage-note");
  note.hidden = !notes.length;
  note.textContent = notes.join(" ");
  const empty = get("geo-empty");
  empty.hidden = nameView ? distributionView.counts.size > 0 : known > 0;
  empty.textContent = data.mentions ? "Für diesen Zeitraum liegt in dieser Ansicht kein zugeordneter Herkunftshinweis vor." : "Für diesen Zeitraum liegen in der Auswahl keine Einträge vor.";
  renderRanks(nameView ? distributionView.counts : data.counts, nameView ? distributionView.base : data.parentView ? data.mentions : known, {mode, start, end: year, scope: source.value, primaryOnly: tier.value === "primary",
    regionView: area.value === "region", wide: data.wide, coarse: data.coarse, description: `${date} · ${scope}`, people: data.people});
  const tradition = get("tradition-footnote");
  tradition.hidden = !nameView || !data.traditions;
  tradition.textContent = data.traditions ? `${number.format(data.traditions)} Nennungen mit aschkenasischer Namenstradition als möglicher Herleitung. Die Zahl bezieht sich auf alle ausgewählten Wörterbuchtreffer, auch auf mehrdeutige.` : "";
  renderEvidence(data.people);
  drawContext(year);
  saved.set(mode, {year, span: span.value});
  clearTimeout(urlTimer);
  urlTimer = setTimeout(syncUrl, 120);
}

function syncUrl() {
  const nameView = basis.value === "names";
  url.searchParams.set("jahr", String(state.year));
  url.searchParams.set("basis", basis.value);
  if (nameView && showAllNames) url.searchParams.set("offen", "1");
  else url.searchParams.delete("offen");
  if (basis.value === "family" && line.value !== "all") url.searchParams.set("linie", line.value);
  else url.searchParams.delete("linie");
  url.searchParams.set("fenster", span.value);
  url.searchParams.set("gebiete", area.value);
  if (!nameView || source.value === "all") url.searchParams.delete("quelle");
  else url.searchParams.set("quelle", source.value);
  if (nameView && tier.value !== "all") url.searchParams.set("beleg", tier.value);
  else url.searchParams.delete("beleg");
  if (nameView && englishRule.value === "strict") url.searchParams.set("einteilung", "eng");
  else url.searchParams.delete("einteilung");
  if (nameView && area.value === "region" && regionRule.value === "weit") url.searchParams.set("modell", "weit");
  else url.searchParams.delete("modell");
  history.replaceState(null, "", url);
}

window.addEventListener("hashchange", () => { url.hash = location.hash; });

function stopPlayback() {
  clearInterval(timer);
  timer = undefined;
  play.textContent = "Abspielen";
}

function stepYear(forward) {
  const marks = state.yearMarks;
  const candidate = forward ? marks.find(year => year > state.year) : marks.findLast(year => year < state.year);
  if (candidate === undefined) {
    stopPlayback();
    return;
  }
  render(candidate);
}

function goTo(year) {
  render(Math.max(state.first, Math.min(state.last, year)));
}

function addParents(parent, profile) {
  for (const [role,label] of [["father","Vater"],["mother","Mutter"]]) {
    const relative = profile.parents[role];
    const row = node("p");
    row.append(node("strong", label + " · "));
    if (relative) {
      row.append(evidenceLink(relative.name, relative.source), relative.code
        ? " · " + [...new Set([relative.place, countryLabel(relative.code)])].join(", ")
        : " · Geburtsort offen");
    } else row.append("Geburtsort offen");
    parent.append(row);
  }
}

function showProfile(name) {
  stopPlayback();
  get("profile-search").value = name;
  get("profile-filter").value = "all";
  renderProfiles();
  const panel = get("profile-list").querySelector("details");
  if (panel) {
    panel.open = true;
    panel.querySelector("summary").focus({preventScroll:true});
  }
  url.hash = "familienvergleich";
  syncUrl();
  get("familienvergleich").scrollIntoView();
}

function profileRow(p) {
  const panel = node("details", undefined, "profile-row");
  const heading = node("summary", undefined, "compare-grid");
  const who = node("span", p.name);
  who.append(node("small", p.year + " · " + p.kind));
  heading.append(who);
  for (const [title,value] of [
    ["Familienlinien", p.roots.map(countryLabel).join(" · ")],
    ["Geburtsland", p.birth?.roots.map(countryLabel).join(" · ")],
    ["Name", p.surname?.[1]]]) {
    const cell = node("span",value || "Offen");
    cell.dataset.title = title;
    heading.append(cell);
  }
  const body = node("div",undefined,"profile-body");
  const family = node("div");
  family.append(node("h3","Familiengeschichte"),node("p",p.note),evidenceLink("Familienbeleg ↗",p.source));
  addParents(family,p);
  const own = node("div");
  own.append(node("h3","Person und Dokumente"));
  const born = node("p","Geburt · ");
  born.append(p.birth ? evidenceLink(p.birth.note || p.birth.roots.map(countryLabel).join(", "),p.birth.source) : "Ort offen");
  const surname = node("p","Namensform · ");
  surname.append(p.surname ? evidenceLink(p.surname[0] + " · " + p.surname[1],p.surname[2]) : "Kein gesicherter Wörterbucheintrag in dieser Auswahl");
  const event = node("p",p.year+" · ");
  event.append(evidenceLink(p.work,p.work_source));
  own.append(born,surname,event);
  for (const [caption,href] of p.references) {
    const link = node("p");
    link.append(evidenceLink(caption+" ↗",href));
    own.append(link);
  }
  body.append(family,own);
  panel.append(heading,body);
  return panel;
}

function renderProfiles(all=false) {
  const key = text => text.toLocaleLowerCase("de").normalize("NFD").replace(/\p{M}/gu,"").trim();
  const query = get("profile-search").value.trim();
  const scope = get("profile-filter").value;
  const profiles = state.family.filter(p => {
    if (scope === "us" && !p.birth?.roots.includes("US")) return false;
    if (scope === "parents" && !(p.parents.mother?.code && p.parents.father?.code)) return false;
    if (scope === "three" && !(p.birth?.roots.length && p.surname && p.roots.length)) return false;
    if (scope === "pilot" && p.kind !== "US-Patent") return false;
    if (scope === "nl" && !p.kind.startsWith("NL-")) return false;
    return key([p.name,p.note,...Object.values(p.parents).map(r=>r.name)].join(" ")).includes(key(query));
  });
  const button = get("more-profiles");
  button.hidden = profiles.length <= 6;
  button.textContent = all ? "Weniger anzeigen" : "Alle " + profiles.length + " Profile anzeigen";
  button.onclick = () => renderProfiles(!all);
  button.setAttribute("aria-expanded",String(all));
  get("profile-count").textContent = profiles.length + " von " + state.family.length + " Profilen";
  const list = get("profile-list");
  list.replaceChildren(...(all ? profiles : profiles.slice(0,6)).map(profileRow));
  if (profiles.length === 1) list.firstElementChild.open = true;
  if (!profiles.length) list.append(node("p","Kein Profil gefunden. Ändere die Suche oder die Auswahl."));
  if (query) url.searchParams.set("person",query);
  else url.searchParams.delete("person");
  if (scope !== "all") url.searchParams.set("profile",scope);
  else url.searchParams.delete("profile");
  syncUrl();
}

function initializeComparison({windows}) {
  const search = get("profile-search");
  search.value = (url.searchParams.get("person") || "").slice(0,80);
  selectOption(get("profile-filter"),url.searchParams.get("profile"));
  search.addEventListener("input",() => renderProfiles());
  get("profile-filter").addEventListener("change",() => renderProfiles());
  renderProfiles();
  const max = Math.max(...windows.map(w => w.nine_years));
  for (const w of windows) {
    const row = node("div",undefined,"cohort-row");
    const count = node("span",number.format(w.nine_years),"cohort-count");
    const track = node("span",undefined,"cohort-track");
    const fill = node("span");
    fill.style.width = (100*w.nine_years/max)+"%";
    const strict = node("span");
    strict.style.width = (100*w.nine_years_strict/w.nine_years)+"%";
    fill.append(strict);
    track.append(fill);
    count.prepend(track);
    row.append(node("span",w.wave),count,node("span",number.format(w.nine_years_strict)));
    get("cohorts").append(row);
  }
  if (["#familienvergleich","#usa-1930","#berufe","#methode"].includes(url.hash)) {
    requestAnimationFrame(() => get(url.hash.slice(1)).scrollIntoView({behavior:"instant"}));
  }
}

function updateModeControls() {
  const nameView = basis.value === "names";
  get("line-label").hidden = basis.value !== "family";
  get("source-label").hidden = !nameView;
  get("tier-label").hidden = !nameView;
  get("geography-controls").dataset.basis = basis.value;
  area.options[0].textContent = nameView ? "Namensräume" : "Länder und Gebiete";
}

try {
  const [data, grouping, comparison] = await Promise.all([load("herkunftsverlauf-daten.json?v=26-12c"), load("laenderverlauf-regionen.json"), load("familienvergleich.json")]);
  state = {...data, regions: {...grouping, "GB-ENG": "150", "GB-SCT": "150", "east-europe": "150"}};
  state.family = comparison.profiles;
  [state.audit, state.openForms] = await Promise.all([load("datenqualitaet.json?v=1"), load("herkunftslisten/auslassungen.json?v=1").catch(() => null)]);
  selectOption(regionRule, url.searchParams.get("modell"));
  const knownBirths = new Set(state.birth.map(person => person.name));
  for (const p of state.family) if (p.birth && !knownBirths.has(p.name)) state.birth.push(p.birth);
  state.birth.sort((a,b) => a.year-b.year);
  selectOption(basis, url.searchParams.get("basis"));
  selectOption(line, url.searchParams.get("linie"));
  selectOption(source, url.searchParams.get("quelle"));
  selectOption(tier, url.searchParams.get("beleg"));
  englishRule.value = url.searchParams.get("einteilung") === "eng" ? "strict" : "wide";
  selectOption(area, url.searchParams.get("gebiete"));
  selectOption(span, url.searchParams.get("fenster") || defaults[basis.value].span);
  updateModeControls();
  buildAxis();
  const initial = url.searchParams.get("jahr");
  goTo(initial && Number.isInteger(Number(initial)) ? Number(initial) : defaults[basis.value].year);
  for (const control of [slider, yearField, play]) control.disabled = false;
  get("geography-controls").addEventListener("submit", event => event.preventDefault());
  slider.addEventListener("input", () => {
    stopPlayback();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => goTo(slider.valueAsNumber));
  });
  yearField.addEventListener("change", () => {
    stopPlayback();
    goTo(Number.isInteger(yearField.valueAsNumber) ? yearField.valueAsNumber : state.year);
  });
  yearField.addEventListener("keydown", event => {
    if (event.key === "Enter") yearField.blur();
  });
  for (const [button, forward] of [[previous, false], [next, true]]) button.addEventListener("click", () => {
    stopPlayback();
    stepYear(forward);
  });
  play.addEventListener("click", () => {
    if (timer !== undefined) stopPlayback();
    else {
      if (next.disabled) render(state.yearMarks[0]);
      play.textContent = "Pause";
      timer = setInterval(() => stepYear(true), 475);
    }
  });
  basis.addEventListener("change", () => {
    stopPlayback();
    const selection = saved.get(basis.value) || defaults[basis.value];
    updateModeControls();
    span.value = selection.span;
    expanded = false;
    buildAxis();
    goTo(selection.year);
  });
  source.addEventListener("change", () => {
    stopPlayback();
    expanded = false;
    buildAxis();
    goTo(state.year);
  });
  get("try-model").addEventListener("click", () => {
    stopPlayback();
    area.value = "region";
    regionRule.value = "weit";
    render(state.year);
    regionRule.focus({preventScroll:true});
  });
  for (const control of [span, area, order, tier, line, englishRule, regionRule]) control.addEventListener("change", () => {
    stopPlayback();
    render(state.year);
  });
  get("names-full").addEventListener("click", () => {
    stopPlayback();
    showAllNames = !showAllNames;
    render(state.year);
  });
  toggle.addEventListener("click", () => {
    expanded = !expanded;
    render(state.year);
  });
  new ResizeObserver(() => drawContext(state.year)).observe(context);
  initializeComparison(comparison);
  if (basis.value === "names" && url.hash === "#audit-info") {
    auditInfo.open = true;
    requestAnimationFrame(() => auditInfo.scrollIntoView({behavior:"instant"}));
  }
} catch (error) {
  get("year-description").textContent = "Die Herkunftsdaten konnten nicht geladen werden.";
  console.error(error);
}
