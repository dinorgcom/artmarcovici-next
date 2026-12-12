import {drawTrend} from "./namensvergleich-diagramm.js?v=zeit2";

const get = id => document.getElementById(id);
const form = get("compare-form");
const nameField = get("compare-name");
const yearField = get("compare-year");
const countyField = get("compare-county");
const slider = get("compare-slider");
const chart = get("comparison-chart");
const order = get("comparison-order");
const numbers = new Intl.NumberFormat("de-DE", {maximumFractionDigits: 2});
const factors = new Intl.NumberFormat("de-DE", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const pageSize = 25;
const files = new Map();
const url = new URL(location.href);
const references = new Map();
let catalog;
let years;
let year;
let countyId = "";
let submittedName = "";
let nameRequest = 0;
let rankRequest = 0;
let rankTimer;
let urlTimer;
let series = [];
let ranked = [];
let page = 0;

function node(tag, value) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  return element;
}

export function spelling(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").trim().toUpperCase()
    .replace(/[\s,.]+(?:JR|SR|III|II|IV)\.?$/u, "").replace(/[^A-Z]/g, "");
}

function perHundredThousand(share) {
  const value = share * 100000;
  return value > 0 && value < .01 ? "< 0,01" : numbers.format(value);
}

function factorLabel(value) {
  return value > 0 && value < .01 ? "< 0,01×" : `${factors.format(value)}×`;
}

export function load(file) {
  if (!files.has(file)) {
    const pending = fetch(`/erfinder/namensvergleich-daten/${file}.json?v=zeit2`).then(response => {
      if (!response.ok) throw new Error(`Name comparison HTTP ${response.status}: ${file}`);
      return response.json();
    }).catch(error => {
      files.delete(file);
      throw error;
    });
    files.set(file, pending);
  }
  return files.get(file);
}

function referenceFor(selectedYear, {census, sample, massachusetts}) {
  if (selectedYear === sample?.year) return {mode: "sample", label: `US Census ${selectedYear} · Stichprobe`};
  const historical = Object.hasOwn(massachusetts?.mentions ?? {}, selectedYear);
  if (!historical && selectedYear < sample.year) return {mode: "early", label: "Feste Referenz · US-Stichprobe 1990"};
  if (!historical && selectedYear < census[0].year) return {mode: "bridge", label: "Aus Stichprobe 1990 und Census 2000 geschätzt", weight: (selectedYear - 1990) / 10};
  const censuses = historical ? massachusetts.census : census;
  const upper = censuses.findIndex(item => item.year >= selectedYear);
  if (upper < 0) {
    const lower = censuses.length - 1;
    return {mode: "fixed", lower, label: `Feste Referenz ${censuses[lower].year}`};
  }
  if (censuses[upper].year === selectedYear) {
    return {mode: "census", historical, lower: upper, label: historical ? `Massachusetts ${selectedYear} · Abschrift` : `US Census ${selectedYear}`};
  }
  const lower = upper - 1;
  const first = censuses[lower].year;
  const last = censuses[upper].year;
  const label = `${historical ? "Massachusetts · " : ""}Aus ${first} und ${last} geschätzt`;
  return {mode: "estimate", historical, lower, upper, weight: (selectedYear - first) / (last - first), label};
}

function selectedCounty(selectedYear) {
  return selectedYear === catalog.counties?.year ? catalog.counties.areas[countyId] : undefined;
}

function measure(anchors, selectedYear, inventors, sampleDensity = null) {
  const {mode, historical, lower, upper, weight, label} = references.get(selectedYear);
  const county = selectedCounty(selectedYear);
  const counts = historical ? catalog.massachusetts.mentions : catalog.inventors;
  const censuses = county ? [county] : historical ? catalog.massachusetts.census : catalog.census;
  const inventorShare = inventors / counts[selectedYear];
  const source = county ? `${county.name} ${selectedYear} · Abschrift` : label;
  const point = {year: selectedYear, inventors, inventorShare, mode, historical, county, label: source, populationShare: null, factor: null};
  if (["early", "bridge", "sample"].includes(mode)) {
    point.sampleDensity = sampleDensity;
    if (sampleDensity > 0 && (mode !== "bridge" || anchors[0] > 0)) {
      point.populationShare = sampleDensity / 100000;
      if (mode === "bridge") point.populationShare = point.populationShare * (1 - weight) + weight * anchors[0] / censuses[0].total;
      point.factor = inventorShare / point.populationShare;
    }
    return point;
  }
  const left = anchors[lower];
  const right = anchors[upper];
  if (!left || (mode === "estimate" && !right)) return point;
  const leftShare = left / censuses[lower].total;
  if (mode === "estimate") {
    const rightShare = right / censuses[upper].total;
    point.populationShare = leftShare * (1 - weight) + rightShare * weight;
  } else {
    point.populationShare = leftShare;
    point.censusCount = left;
  }
  point.factor = inventorShare / point.populationShare;
  return point;
}

function saveSelection() {
  url.searchParams.set("jahr", String(year));
  if (countyId) url.searchParams.set("gebiet", countyId);
  else url.searchParams.delete("gebiet");
  if (submittedName) url.searchParams.set("name", submittedName);
  else url.searchParams.delete("name");
  history.replaceState(null, "", url);
}

function metrics(items) {
  get("comparison-stats").replaceChildren(...items.map(([label, amount]) => {
    const item = node("div");
    item.append(node("dt", label), node("dd", amount));
    return item;
  }));
}

function renderSeriesTable() {
  get("comparison-series-values").replaceChildren(...series.map(point => {
    const row = node("tr");
    row.dataset.year = String(point.year);
    row.append(node("td", point.year), node("td", numbers.format(point.inventors)),
      node("td", point.populationShare === null ? "—" : perHundredThousand(point.populationShare)),
      node("td", point.factor === null ? "—" : factorLabel(point.factor)), node("td", point.label));
    return row;
  }));
}

function renderName() {
  const point = series.find(item => item.year === year);
  if (!point) return;
  const {mode, historical, county, inventors, inventorShare, populationShare, censusCount, factor} = point;
  get("result-title").textContent = `${spelling(submittedName)} · ${year}`;
  const populationLabels = {early: "Je 100.000 in der Stichprobe 1990", bridge: "Geschätzt je 100.000 Personen", sample: "Je 100.000 Personen in der Stichprobe", estimate: "Geschätzt je 100.000 Census-Personen",
    fixed: "Namensträger im Census 2020", census: `Namensträger im Census ${year}`};
  const populationLabel = county ? `Erfasste Namensträger im ${county.name}` : historical
    ? mode === "estimate" ? "Geschätzt je 100.000 in Massachusetts" : `Erfasste Namensträger in Massachusetts ${year}`
    : populationLabels[mode];
  const populationValue = populationShare === null ? "—"
    : censusCount ? numbers.format(censusCount) : perHundredThousand(populationShare);
  metrics([
    [historical ? "Erfindernennungen mit diesem Nachnamen" : "Erfinder mit diesem Nachnamen", numbers.format(inventors)],
    [populationLabel, populationValue],
    ["Repräsentationsfaktor", factor === null ? "—" : factorLabel(factor)],
  ]);
  let explanation = `${perHundredThousand(inventorShare)} je 100.000 ${historical ? "Erfindernennungen" : "erfasste Erfinder"}.`;
  if (populationShare === null) {
    if (point.sampleDensity === 0) explanation += " Der veröffentlichte Stichprobenanteil rundet auf 0,000 % und ist für einen Faktor zu ungenau.";
    else if (mode === "bridge") explanation += " Für eine Schätzung fehlen der Stichprobenwert 1990 oder der Census-Wert 2000.";
    else if (mode === "sample" || mode === "early") explanation += " Die Schreibweise fehlt in der veröffentlichten Stichprobentabelle.";
    else if (county) explanation += ` Für diese Schreibweise liegt in der Abschrift für ${county.name} kein Zählwert vor.`;
    else if (historical && mode === "estimate") explanation += " Für die Schätzung braucht es einen Namensanteil aus beiden Massachusetts-Abschriften.";
    else if (historical) explanation += " Für diese Schreibweise liegt in der Massachusetts-Abschrift kein Zählwert vor.";
    else if (mode === "estimate") explanation += " Für die Schätzung fehlen Angaben aus einem oder beiden Census-Jahren.";
    else explanation += " Für diese Schreibweise liegt kein veröffentlichter Census-Zählwert vor.";
  } else if (censusCount) {
    const basis = county ? `in der Abschrift für ${county.name}` : historical ? "in der Massachusetts-Abschrift" : "im Census";
    explanation += ` ${perHundredThousand(populationShare)} je 100.000 Personen mit Nachnamen ${basis}.`;
  }
  get("comparison-explanation").textContent = explanation;
  if (!get("comparison-series").hidden) {
    chart.setAttribute("aria-label", `Repräsentationsfaktor für ${spelling(submittedName)} von ${years[0]} bis ${years.at(-1)}. ${year}${county ? `, ${county.name}` : ""}: ${factor === null ? "kein Faktor verfügbar" : factorLabel(factor)}.`);
    for (const row of get("comparison-series-values").children) row.classList.toggle("comparison-year-selected", Number(row.dataset.year) === year);
    drawTrend(chart, series, year);
  }
}

export function nameSeries([anchors = [], sparse = []] = []) {
  const counts = new Map();
  for (let index = 0; index < sparse.length; index += 2) counts.set(sparse[index], sparse[index + 1]);
  return {anchors, counts};
}

async function selectName(focus = false) {
  const currentRequest = ++nameRequest;
  submittedName = nameField.value.trim();
  const key = spelling(submittedName);
  const title = get("result-title");
  const explanation = get("comparison-explanation");
  series = [];
  get("comparison-series").hidden = true;
  get("comparison-result").hidden = !submittedName;
  saveSelection();
  if (!submittedName) return;
  title.textContent = key || submittedName;
  metrics([]);
  if (!key) {
    explanation.textContent = "Für den Abgleich wird eine lateinische Namensschreibweise benötigt.";
    return;
  }
  explanation.textContent = "Die Zeitreihe wird geladen …";
  try {
    const letter = key[0].toLowerCase();
    const [names, sample, regional, county, early] = await Promise.all([
      catalog.letters.includes(letter) ? load(`namen-${letter}`) : {},
      catalog.sample ? load(`stichprobe-${catalog.sample.year}`) : {},
      catalog.massachusetts?.letters.includes(letter) ? load(`massachusetts-${letter}`) : {},
      countyId ? load(`county-${countyId}`) : null,
      load(`frueh-${letter}`),
    ]);
    if (nameRequest !== currentRequest) return;
    const national = nameSeries(names[key]);
    for (const [yr, count] of nameSeries([[], early[key]]).counts) national.counts.set(yr, count);
    const historical = nameSeries(regional[key]);
    const [sampleInventors, sampleDensity] = sample[key] || [0, null];
    series = years.map(value => {
      const reference = references.get(value);
      if (reference.mode === "sample") return measure([], value, sampleInventors, sampleDensity);
      const data = reference.historical ? historical : national;
      const anchors = county && value === catalog.counties.year ? [county.names[key]] : data.anchors;
      return measure(anchors, value, data.counts.get(value) || 0, sampleDensity);
    });
    get("comparison-series").hidden = !series.some(point => point.factor !== null);
    if (!get("comparison-series").hidden) renderSeriesTable();
    renderName();
    if (focus) title.focus();
  } catch (error) {
    if (nameRequest === currentRequest) explanation.textContent = "Die Zeitreihe konnte nicht geladen werden. Versuche es erneut.";
    console.error(error);
  }
}

function rankRow(entry) {
  const row = node("tr");
  const name = node("button", entry.name);
  name.type = "button";
  name.addEventListener("click", () => {
    nameField.value = entry.name;
    selectName(true);
  });
  const cell = node("td");
  cell.append(name);
  row.append(cell, node("td", numbers.format(entry.inventors)), node("td", perHundredThousand(entry.populationShare)), node("td", factorLabel(entry.factor)));
  return row;
}

function renderRanking() {
  const ranks = order.value === "highest" ? ranked : [...ranked].reverse();
  const pageCount = Math.ceil(ranks.length / pageSize);
  const start = page * pageSize;
  get("comparison-ranks").replaceChildren(...ranks.slice(start, start + pageSize).map(rankRow));
  get("rangfolge").hidden = !ranks.length;
  get("comparison-pages").hidden = pageCount < 2;
  get("comparison-previous").disabled = page === 0;
  get("comparison-next").disabled = page + 1 >= pageCount;
  get("comparison-page").textContent = `Seite ${numbers.format(page + 1)} von ${numbers.format(pageCount)}`;
}

async function updateRanking(selectedYear, currentRequest) {
  try {
    const records = countyId ? (await load(`county-${countyId}`)).ranking : await load(`jahr-${selectedYear}`);
    if (rankRequest !== currentRequest) return;
    const isSample = selectedYear === catalog.sample?.year;
    const early = ["bridge", "early"].includes(references.get(selectedYear).mode);
    ranked = records.map(([name, count, reference]) => ({name, ...measure(early ? [reference[1]] : isSample ? [] : reference, selectedYear, count, early ? reference[0] : isSample ? reference : null)}))
      .filter(point => point.factor !== null);
    ranked.sort((a, b) => b.factor - a.factor || a.name.localeCompare(b.name, "de"));
    renderRanking();
  } catch (error) {
    if (rankRequest === currentRequest) get("comparison-scope").textContent += " Die Rangliste konnte nicht geladen werden.";
    console.error(error);
  }
}

function selectYear(value, requestedCounty = countyId) {
  if (!references.has(value)) return;
  const countyAvailable = value === catalog.counties?.year;
  const nextCounty = countyAvailable && Object.hasOwn(catalog.counties.areas, requestedCounty) ? requestedCounty : "";
  const countyChanged = nextCounty !== countyId;
  countyId = nextCounty;
  year = value;
  const currentRequest = ++rankRequest;
  yearField.value = String(year);
  slider.value = String(years.indexOf(year));
  const reference = references.get(year);
  const county = selectedCounty(year);
  const referenceLabel = county ? `${county.name}, ${county.state} · Abschrift` : reference.label;
  slider.setAttribute("aria-valuetext", `${year}, ${referenceLabel}`);
  const counts = reference.historical ? catalog.massachusetts.mentions : catalog.inventors;
  const countLabel = reference.historical ? "Erfindernennungen mit Nachnamen" : "Erfinder mit Nachnamen";
  get("comparison-scope").textContent = `${year} · ${numbers.format(counts[year])} ${countLabel} auf US-Patenten · ${referenceLabel}. Die US-Patente erfassen Erfinder aus aller Welt.`;
  get("comparison-sample-note").hidden = !["early", "bridge", "sample"].includes(reference.mode);
  get("comparison-regional-note").hidden = !reference.historical || Boolean(county);
  get("comparison-counties-note").hidden = !county;
  get("comparison-county-point").hidden = !county;
  if (county) get("comparison-county-total").textContent = numbers.format(county.total);
  get("comparison-county-control").hidden = !countyAvailable;
  form.classList.toggle("compare-controls-regional", countyAvailable);
  countyField.value = countyId;
  get("comparison-rank-count").textContent = reference.historical ? "Erfindernennungen" : "Erfinder";
  get("comparison-rank-caption").textContent = `Die Rangliste umfasst Nachnamen mit mindestens ${numbers.format(catalog.minimumInventors)} ${reference.historical ? "Erfindernennungen" : "erfassten Erfindern"} und verfügbarer Bevölkerungsbasis. Die Einzelsuche zeigt auch kleinere Fallzahlen.`;
  get("rangfolge").hidden = true;
  page = 0;
  ranked = [];
  if (countyChanged && submittedName) selectName();
  else renderName();
  clearTimeout(rankTimer);
  clearTimeout(urlTimer);
  rankTimer = setTimeout(() => updateRanking(value, currentRequest), 130);
  urlTimer = setTimeout(saveSelection, 130);
}

async function initialize() {
  try {
    catalog = await load("index");
    years = [...Object.keys(catalog.inventors), ...Object.keys(catalog.massachusetts?.mentions ?? {})].map(Number).sort((a, b) => a - b);
    for (const value of years) references.set(value, referenceFor(value, catalog));
    yearField.replaceChildren(...years.map(value => {
      if (value === catalog.counties?.year) return new Option(`${value} · Regionalvergleich`, String(value));
      const {historical, mode} = references.get(value);
      const place = historical ? " · Massachusetts" : "";
      const quality = mode === "sample" ? " · Stichprobe" : mode === "early" ? " · Basis 1990" : mode === "fixed" ? " · Basis 2020" : ["estimate","bridge"].includes(mode) ? " · geschätzt" : "";
      return new Option(`${value}${place}${quality}`, String(value));
    }));
    countyField.replaceChildren(new Option("Massachusetts", ""), ...Object.entries(catalog.counties?.areas ?? {})
      .map(([slug, area]) => new Option(`${area.name}, ${area.state}`, slug)));
    slider.min = "0";
    slider.max = String(years.length - 1);
    yearField.disabled = false;
    slider.disabled = false;
    const initialYear = Number(url.searchParams.get("jahr"));
    selectYear(references.has(initialYear) ? initialYear : 2020, url.searchParams.get("gebiet") ?? "");
    await selectName();
    if (submittedName && !location.hash) get("vergleich").scrollIntoView({behavior: "instant"});
  } catch (error) {
    get("comparison-scope").textContent = "Die Vergleichsdaten konnten nicht geladen werden. Versuche es erneut.";
    console.error(error);
  }
}

nameField.value = (url.searchParams.get("name") || "").slice(0, 80);
form.addEventListener("submit", event => {
  event.preventDefault();
  if (catalog) selectName();
  else initialize();
});
yearField.addEventListener("change", () => selectYear(Number(yearField.value)));
countyField.addEventListener("change", () => selectYear(year, countyField.value));
slider.addEventListener("input", () => selectYear(years[slider.valueAsNumber]));
order.addEventListener("change", () => {
  page = 0;
  renderRanking();
});
for (const [id, direction] of [["comparison-previous", -1], ["comparison-next", 1]]) {
  get(id).addEventListener("click", () => {
    page += direction;
    renderRanking();
  });
}
new ResizeObserver(() => {
  if (!get("comparison-series").hidden && series.length) drawTrend(chart, series, year);
}).observe(chart);
initialize();
