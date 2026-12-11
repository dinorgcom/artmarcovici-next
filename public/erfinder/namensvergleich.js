const get = id => document.getElementById(id);
const form = get("compare-form");
const nameField = get("compare-name");
const yearField = get("compare-year");
const order = get("comparison-order");
const numbers = new Intl.NumberFormat("de-DE", {maximumFractionDigits: 2});
const factors = new Intl.NumberFormat("de-DE", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const pageSize = 25;
const minimumInventors = 10;
const sources = new Map();
const url = new URL(location.href);
let state;
let page = 0;
let request = 0;

function node(tag, value) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  return element;
}

function spelling(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").trim().toUpperCase()
    .replace(/[\s,.]+(?:JR|SR|III|II|IV)\.?$/u, "").replace(/[^A-Z]/g, "");
}

function representation(inventors, census, data) {
  return (inventors / data.inventorTotal) / (census / data.censusTotal);
}

function density(people, total) {
  const ratio = people / total * 100000;
  return ratio > 0 && ratio < .01 ? "< 0,01" : numbers.format(ratio);
}

function factorLabel(value) {
  return value > 0 && value < .01 ? "< 0,01×" : `${factors.format(value)}×`;
}

async function load(year) {
  if (sources.has(year)) return sources.get(year);
  const response = await fetch(`/erfinder/namensvergleich-${year}.json`);
  if (!response.ok) throw new Error(`Name comparison HTTP ${response.status}`);
  const data = await response.json();
  const records = new Map();
  const ranking = [];
  for (const [name, inventors, census] of data.rows) {
    records.set(name, {inventors, census});
    if (inventors >= minimumInventors && census) ranking.push({name, inventors, census, factor: representation(inventors, census, data)});
  }
  ranking.sort((a, b) => b.factor - a.factor || a.name.localeCompare(b.name, "de"));
  const prepared = {data, records, ranking};
  sources.set(year, prepared);
  return prepared;
}

function metrics(items) {
  get("comparison-stats").replaceChildren(...items.map(([label, amount]) => {
    const item = node("div");
    item.append(node("dt", label), node("dd", amount));
    return item;
  }));
}

function renderName() {
  const rawName = nameField.value.trim();
  const name = spelling(rawName);
  const result = get("comparison-result");
  result.hidden = !rawName || !state;
  if (result.hidden) return;
  const title = get("result-title");
  const explanation = get("comparison-explanation");
  if (!name) {
    title.textContent = rawName;
    metrics([]);
    explanation.textContent = "Für den Abgleich wird eine lateinische Namensschreibweise benötigt.";
    return;
  }

  const {data, records} = state;
  const {inventors, census} = records.get(name) || {inventors: 0, census: null};
  title.textContent = `${name} · ${data.year}`;
  metrics([
    ["Erfinder mit diesem Nachnamen", numbers.format(inventors)],
    ["Namensträger im US Census", census ? numbers.format(census) : "—"],
    ["Repräsentationsfaktor", census ? factorLabel(representation(inventors, census, data)) : "—"],
  ]);
  const inventorDensity = density(inventors, data.inventorTotal);
  explanation.textContent = census
    ? `${inventorDensity} je 100.000 erfasste Erfinder · ${density(census, data.censusTotal)} je 100.000 Personen mit Nachnamen im Census. Die US-Patente erfassen Erfinder aus aller Welt.`
    : `${inventorDensity} je 100.000 erfasste Erfinder. Für diese Schreibweise liegt kein veröffentlichter Census-Zählwert vor.`;
}

function rankRow(entry) {
  const row = node("tr");
  const name = node("button", entry.name);
  name.type = "button";
  name.addEventListener("click", () => {
    nameField.value = entry.name;
    saveSelection();
    renderName();
    get("result-title").focus();
  });
  const cell = node("td");
  cell.append(name);
  row.append(cell, node("td", numbers.format(entry.inventors)), node("td", numbers.format(entry.census)), node("td", factorLabel(entry.factor)));
  return row;
}

function renderRanking() {
  if (!state) return;
  const ranks = order.value === "highest" ? state.ranking : [...state.ranking].reverse();
  const pageCount = Math.ceil(ranks.length / pageSize);
  const start = page * pageSize;
  get("comparison-ranks").replaceChildren(...ranks.slice(start, start + pageSize).map(rankRow));
  get("rangfolge").hidden = !ranks.length;
  get("comparison-pages").hidden = pageCount < 2;
  get("comparison-previous").disabled = page === 0;
  get("comparison-next").disabled = page + 1 >= pageCount;
  get("comparison-page").textContent = `Seite ${numbers.format(page + 1)} von ${numbers.format(pageCount)}`;
}

function saveSelection() {
  url.searchParams.set("jahr", yearField.value);
  const name = nameField.value.trim();
  if (name) url.searchParams.set("name", name);
  else url.searchParams.delete("name");
  history.replaceState(null, "", url);
}

async function updateYear() {
  const currentRequest = ++request;
  const year = yearField.value;
  const caption = get("comparison-scope");
  const rank = get("rangfolge");
  const result = get("comparison-result");
  state = undefined;
  rank.hidden = true;
  result.hidden = true;
  caption.textContent = `Vergleichsdaten für ${year} werden geladen …`;
  try {
    const next = await load(year);
    if (request !== currentRequest) return;
    state = next;
    const {data} = state;
    caption.textContent = `${data.year} · ${numbers.format(data.inventorTotal)} Erfinder mit Nachnamen auf erteilten US-Patenten · ${numbers.format(data.censusTotal)} Personen mit Nachnamen im US Census`;
    page = 0;
    saveSelection();
    renderName();
    renderRanking();
  } catch (error) {
    if (request === currentRequest) caption.textContent = "Die Vergleichsdaten konnten nicht geladen werden. Wähle das Jahr neu oder versuche es erneut.";
    console.error(error);
  }
}

if (["2010", "2020"].includes(url.searchParams.get("jahr"))) yearField.value = url.searchParams.get("jahr");
nameField.value = (url.searchParams.get("name") || "").slice(0, 80);
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!state) {
    updateYear();
    return;
  }
  saveSelection();
  renderName();
});
yearField.addEventListener("change", updateYear);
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
updateYear();
