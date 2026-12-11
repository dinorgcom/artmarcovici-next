const get = id => document.getElementById(id);
const basis = get("basis");
const source = get("patent-source");
const tier = get("tier");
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
const defaults = {family: {year: 1998, span: "all"}, birth: {year: 1983, span: "50"}, names: {year: 2019, span: "5"}};
const url = new URL(location.href);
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

function namePeriod(start, end) {
  const counts = new Map();
  let mentions = 0;
  let documents = 0;
  let traditions = 0;
  const index = area.value === "region" ? 4 : 3;
  for (const row of state.names[source.value]) {
    const [year, documentCount, mentionCount] = row;
    if (year < start || year > end) continue;
    documents += documentCount;
    mentions += mentionCount;
    traditions += row[7];
    for (const [code, count] of Object.entries(row[index])) addCount(counts, code, count);
    if (tier.value === "all") {
      for (const [code, count] of Object.entries(row[index + 2])) addCount(counts, code, count);
      traditions += row[8];
    }
  }
  return {counts, mentions, documents, traditions};
}

function personPeriod(start, end) {
  const counts = new Map();
  const people = state[basis.value].filter(person => person.year >= start && person.year <= end);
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
  const ranks = [...counts].map(([code, count]) => ({code, label: nameView || area.value === "region" ? currentLabels[code] : countryLabel(code), count}));
  ranks.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "de"));
  ranks.forEach((rank, index) => { rank.rank = index + 1; });
  if (order.value === "bottom") ranks.reverse();
  get("geo-ranking").replaceChildren(...(expanded ? ranks : ranks.slice(0, 12)).map(rank => makeRank(rank, denominator, selection)));
  get("rank-title").textContent = {family: "Familienwurzeln", birth: "Geburtsländer", names: "Namensräume"}[basis.value];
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
  return item;
}

function renderEvidence(people) {
  const family = basis.value === "family";
  get("person-details").hidden = !people?.length;
  get("person-summary").textContent = family ? "Personen und Familienbelege" : "Personen und Geburtsbelege";
  get("origin-people").replaceChildren(...(people || []).map(person => personEvidence(person, family)));
}

function surnameItem({name, primary, sources, count}, index, benchmark) {
  const item = node("li");
  const label = node("span", undefined, "geo-surname");
  const compare = evidenceLink(name, `/erfinder/namensvergleich?name=${encodeURIComponent(name)}${benchmark ? `&jahr=${benchmark}` : ""}`);
  compare.title = "Nachname mit US-Volkszählung vergleichen";
  label.append(node("span", index + 1, "geo-rank"), compare);
  const evidence = node("details", undefined, "geo-surname-sources");
  evidence.append(node("summary", primary ? "Fachbeleg" : "Hinweis"));
  const links = node("ul");
  for (const [publisher, href] of sources) {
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
  for (const id of ["rank-detail-note", "surname-head", "rank-detail-people", "rank-detail-show-all"]) get(id).hidden = true;
  list.replaceChildren();
  personList.replaceChildren();
  showAll.onclick = null;
  status.textContent = "";
  detail.showModal();
  detail.scrollTop = 0;

  if (mode !== "names") {
    const matches = people.filter(person => person.roots.some(code => (regionView ? state.regions[code] || "other" : code) === entry.code));
    status.textContent = `${number.format(matches.length)} ${matches.length === 1 ? "belegte Person" : "belegte Personen"} in der Auswahl`;
    personList.replaceChildren(...matches.map(person => personEvidence(person, mode === "family")));
    personList.hidden = false;
    return;
  }

  status.textContent = "Nachnamen werden geladen …";
  const file = `herkunftslisten/${regionView ? "region" : "space"}-${entry.code}.json`;
  try {
    const data = nameLists.get(file) || await load(file);
    nameLists.set(file, data);
    if (!detail.open || request !== detailRequest) return;
    const counts = new Map();
    for (const [year, rows] of data.years[scope] || []) {
      if (year < start || year > end) continue;
      for (const [index, count] of rows) {
        if (!primaryOnly || data.names[index][1]) addCount(counts, index, count);
      }
    }
    const hits = [...counts].map(([index, count]) => {
      const [name, primary, sources] = data.names[index];
      return {name, primary, sources, count};
    });
    const total = hits.reduce((sum, hit) => sum + hit.count, 0);
    if (total !== entry.count) throw new Error("Name list count differs from the timeline rank");
    hits.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "de"));
    const mentions = total === 1 ? "Nennung" : "Nennungen";
    const spellings = hits.length === 1 ? "Nachnamensform" : "Nachnamensformen";
    status.textContent = `${number.format(total)} ${mentions} · ${number.format(hits.length)} ${spellings}${primaryOnly ? " · nur Fachbelege" : ""}`;
    get("rank-detail-note").hidden = false;
    get("surname-head").hidden = false;
    const benchmark = start === end && (end >= 1940 && end <= 1950 || end === 1990 || end >= 2000 && end <= 2024) ? end : null;
    list.replaceChildren(...hits.slice(0, previewSize).map((hit, index) => surnameItem(hit, index, benchmark)));
    if (hits.length > previewSize) {
      showAll.textContent = `Alle ${number.format(hits.length)} Nachnamen anzeigen`;
      showAll.hidden = false;
      showAll.onclick = () => {
        const remaining = hits.slice(previewSize).map((hit, index) => surnameItem(hit, index + previewSize, benchmark));
        list.append(...remaining);
        showAll.hidden = true;
        remaining[0].querySelector("a").focus();
      };
    }
  } catch (error) {
    if (detail.open && request === detailRequest) status.textContent = "Die Nachnamenliste konnte nicht geladen werden. Öffne die Zeile erneut.";
    console.error(error);
  }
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
  const date = start === year ? yearLabel(year) : `${yearLabel(start)}–${yearLabel(year)}`;
  const scope = nameView ? (source.value === "all" ? "Alle erfassten Patentbestände" : "US-Patentakten") : "Biografisch recherchierte Auswahl";
  get("year-description").textContent = `${date} · ${scope}`;
  get("ranking-scale").children[1].textContent = nameView ? "Anteil der Erfindernennungen" : "Anteil der belegten Fälle";
  get("ranking-scale").lastElementChild.textContent = {family: "Gewicht", birth: "Personen", names: "Nennungen"}[mode];
  stats(nameView ? [["Erfindernennungen", data.mentions], ["Mit Namenshinweis", known], ["Ohne zugeordneten Namensraum", data.mentions - known]]
    : [["Personen in der Auswahl", data.mentions], [mode === "family" ? "Mit Familienbeleg" : "Mit Geburtsland", known], ["Zahl der angezeigten Gebiete", data.counts.size]]);

  const notes = [];
  if (mode === "family") notes.push("Gezielt recherchierte Beispiele. Eine belegte Linie beschreibt einen Teil der Familiengeschichte.");
  if (mode === "birth") notes.push("Kleine biografische Auswahl. Das Jahr bezeichnet die dokumentierte Erfindung.");
  if (nameView) {
    notes.push("Die Balken zeigen Wörterbuchhinweise zur Schreibweise. Die tatsächliche Familienherkunft der Personen bleibt offen.");
    if (data.documents > 0 && data.documents < 100) notes.push("Weniger als 100 Patentdokumente im gewählten Zeitraum.");
    if (year >= 2023) notes.push("Die jüngsten Jahrgänge sind lückenhaft.");
  }
  if (data.mentions && data.mentions !== known) notes.push(`${percent.format((data.mentions - known) / data.mentions)} ohne Zuordnung in dieser Ansicht.`);
  const note = get("coverage-note");
  note.hidden = !notes.length;
  note.textContent = notes.join(" ");
  const empty = get("geo-empty");
  empty.hidden = known > 0;
  empty.textContent = data.mentions ? "Für diesen Zeitraum liegt in dieser Ansicht kein zugeordneter Herkunftshinweis vor." : "Für diesen Zeitraum liegen in der Auswahl keine Einträge vor.";
  renderRanks(data.counts, nameView ? data.mentions : known, {mode, start, end: year, scope: source.value, primaryOnly: tier.value === "primary",
    regionView: area.value === "region", description: `${date} · ${scope}`, people: data.people});
  const tradition = get("tradition-footnote");
  tradition.hidden = !nameView || !data.traditions;
  tradition.textContent = data.traditions ? `${number.format(data.traditions)} Nennungen mit aschkenasischer Namenstradition als möglicher Herleitung. Diese Fälle sind bereits in der Rangliste enthalten. Geografisch mehrdeutige Schreibweisen behalten ihre Kategorie.` : "";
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
  url.searchParams.set("fenster", span.value);
  url.searchParams.set("gebiete", area.value);
  if (!nameView || source.value === "all") url.searchParams.delete("quelle");
  else url.searchParams.set("quelle", source.value);
  if (nameView && tier.value !== "all") url.searchParams.set("beleg", tier.value);
  else url.searchParams.delete("beleg");
  history.replaceState(null, "", url);
}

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

function updateModeControls() {
  const nameView = basis.value === "names";
  get("source-label").hidden = !nameView;
  get("tier-label").hidden = !nameView;
  get("geography-controls").dataset.basis = basis.value;
  area.options[0].textContent = nameView ? "Namensräume" : "Länder und Gebiete";
}

try {
  const [data, grouping] = await Promise.all([load("herkunftsverlauf-daten.json"), load("laenderverlauf-regionen.json")]);
  state = {...data, regions: {...grouping, "GB-ENG": "150", "GB-SCT": "150", "east-europe": "150"}};
  selectOption(basis, url.searchParams.get("basis"));
  selectOption(source, url.searchParams.get("quelle"));
  selectOption(tier, url.searchParams.get("beleg"));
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
  for (const control of [span, area, order, tier]) control.addEventListener("change", () => {
    stopPlayback();
    render(state.year);
  });
  toggle.addEventListener("click", () => {
    expanded = !expanded;
    render(state.year);
  });
  new ResizeObserver(() => drawContext(state.year)).observe(context);
} catch (error) {
  get("year-description").textContent = "Die Herkunftsdaten konnten nicht geladen werden.";
  console.error(error);
}
