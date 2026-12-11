import {drawTrend} from "./namensvergleich-diagramm.js";

const get = id => document.getElementById(id);
const form = get("compare-form");
const nameField = get("compare-name");
const yearField = get("compare-year");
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

function spelling(value) {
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

function load(file) {
  if (!files.has(file)) {
    const pending = fetch(`/erfinder/namensvergleich-daten/${file}.json`).then(response => {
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

function referenceFor(selectedYear, {census: censuses, sample}) {
  if (selectedYear === sample?.year) return {mode: "sample", label: `US Census ${selectedYear} · Stichprobe`};
  const upper = censuses.findIndex(item => item.year >= selectedYear);
  if (upper < 0) {
    const lower = censuses.length - 1;
    return {mode: "fixed", lower, label: `Feste Referenz ${censuses[lower].year}`};
  }
  if (censuses[upper].year === selectedYear) return {mode: "census", lower: upper, label: `US Census ${selectedYear}`};
  const lower = upper - 1;
  const first = censuses[lower].year;
  const last = censuses[upper].year;
  return {mode: "estimate", lower, upper, weight: (selectedYear - first) / (last - first), label: `Aus ${first} und ${last} geschätzt`};
}

function measure(anchors, selectedYear, inventors, sampleDensity = null) {
  const {mode, lower, upper, weight, label} = references.get(selectedYear);
  const inventorShare = inventors / catalog.inventors[selectedYear];
  const point = {year: selectedYear, inventors, inventorShare, mode, label, populationShare: null, factor: null};
  if (mode === "sample") {
    point.sampleDensity = sampleDensity;
    if (sampleDensity > 0) {
      point.populationShare = sampleDensity / 100000;
      point.factor = inventorShare / point.populationShare;
    }
    return point;
  }
  const left = anchors[lower];
  const right = anchors[upper];
  if (!left || (mode === "estimate" && !right)) return point;
  const leftShare = left / catalog.census[lower].total;
  if (mode === "estimate") {
    const rightShare = right / catalog.census[upper].total;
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
  const {mode, inventors, inventorShare, populationShare, censusCount, factor} = point;
  get("result-title").textContent = `${spelling(submittedName)} · ${year}`;
  const populationLabels = {sample: "Je 100.000 Personen in der Stichprobe", estimate: "Geschätzt je 100.000 Census-Personen",
    fixed: "Namensträger im Census 2020", census: `Namensträger im Census ${year}`};
  const populationValue = populationShare === null ? "—"
    : censusCount ? numbers.format(censusCount) : perHundredThousand(populationShare);
  metrics([
    ["Erfinder mit diesem Nachnamen", numbers.format(inventors)],
    [populationLabels[mode], populationValue],
    ["Repräsentationsfaktor", factor === null ? "—" : factorLabel(factor)],
  ]);
  let explanation = `${perHundredThousand(inventorShare)} je 100.000 erfasste Erfinder.`;
  if (populationShare === null) {
    if (mode === "sample" && point.sampleDensity === 0) explanation += " Der veröffentlichte Stichprobenanteil rundet auf 0,000 % und ist für einen Faktor zu ungenau.";
    else if (mode === "sample") explanation += " Die Schreibweise fehlt in der veröffentlichten Stichprobentabelle.";
    else if (mode === "estimate") explanation += " Für die Schätzung fehlen Angaben aus einem oder beiden Census-Jahren.";
    else explanation += " Für diese Schreibweise liegt kein veröffentlichter Census-Zählwert vor.";
  } else if (censusCount) {
    explanation += ` ${perHundredThousand(populationShare)} je 100.000 Personen mit Nachnamen im Census.`;
  }
  get("comparison-explanation").textContent = explanation;
  if (!get("comparison-series").hidden) {
    chart.setAttribute("aria-label", `Repräsentationsfaktor für ${spelling(submittedName)} von ${years[0]} bis ${years.at(-1)}. ${year}: ${factor === null ? "kein Faktor verfügbar" : factorLabel(factor)}.`);
    for (const row of get("comparison-series-values").children) row.classList.toggle("comparison-year-selected", Number(row.dataset.year) === year);
    drawTrend(chart, series, year);
  }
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
    const [names, sample] = await Promise.all([
      catalog.letters.includes(letter) ? load(`namen-${letter}`) : {},
      catalog.sample ? load(`stichprobe-${catalog.sample.year}`) : {},
    ]);
    if (nameRequest !== currentRequest) return;
    const [anchors, sparse] = names[key] || [[], []];
    const [sampleInventors, sampleDensity] = sample[key] || [0, null];
    const counts = new Map();
    for (let index = 0; index < sparse.length; index += 2) counts.set(sparse[index], sparse[index + 1]);
    series = years.map(value => value === catalog.sample?.year
      ? measure(anchors, value, sampleInventors, sampleDensity)
      : measure(anchors, value, counts.get(value) || 0));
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
    const records = await load(`jahr-${selectedYear}`);
    if (rankRequest !== currentRequest) return;
    const isSample = selectedYear === catalog.sample?.year;
    ranked = records.map(([name, count, reference]) => ({name, ...measure(isSample ? [] : reference, selectedYear, count, isSample ? reference : null)}))
      .filter(point => point.factor !== null);
    ranked.sort((a, b) => b.factor - a.factor || a.name.localeCompare(b.name, "de"));
    renderRanking();
  } catch (error) {
    if (rankRequest === currentRequest) get("comparison-scope").textContent += " Die Rangliste konnte nicht geladen werden.";
    console.error(error);
  }
}

function selectYear(value) {
  if (!references.has(value)) return;
  year = value;
  const currentRequest = ++rankRequest;
  yearField.value = String(year);
  slider.value = String(years.indexOf(year));
  slider.setAttribute("aria-valuetext", `${year}, ${references.get(year).label}`);
  get("comparison-scope").textContent = `${year} · ${numbers.format(catalog.inventors[year])} Erfinder mit Nachnamen auf erteilten US-Patenten · ${references.get(year).label}. Die US-Patente erfassen Erfinder aus aller Welt.`;
  get("comparison-sample-note").hidden = year !== catalog.sample?.year;
  get("rangfolge").hidden = true;
  page = 0;
  ranked = [];
  renderName();
  clearTimeout(rankTimer);
  clearTimeout(urlTimer);
  rankTimer = setTimeout(() => updateRanking(value, currentRequest), 130);
  urlTimer = setTimeout(saveSelection, 130);
}

async function initialize() {
  try {
    catalog = await load("index");
    years = Object.keys(catalog.inventors).map(Number).sort((a, b) => a - b);
    for (const value of years) references.set(value, referenceFor(value, catalog));
    yearField.replaceChildren(...years.map(value => new Option(value === catalog.sample?.year ? `${value} · Stichprobe` : String(value), String(value))));
    slider.min = "0";
    slider.max = String(years.length - 1);
    yearField.disabled = false;
    slider.disabled = false;
    const initialYear = Number(url.searchParams.get("jahr"));
    selectYear(references.has(initialYear) ? initialYear : 2020);
    selectName();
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
