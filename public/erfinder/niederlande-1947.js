const get = id => document.getElementById(id);
const nameField = get("nl-name");
const sortField = get("nl-sort");
const url = new URL(location.href);
const numbers = new Intl.NumberFormat("de-DE");
const factors = new Intl.NumberFormat("de-DE", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const percentages = new Intl.NumberFormat("de-DE", {style: "percent", maximumFractionDigits: 1});
const collator = new Intl.Collator("nl");
const pageSize = 25;
let rows = [];
let supplement = [];
let page = 0;

function searchKey(value) {
  return value.toLocaleLowerCase("nl").normalize("NFD").replace(/[^\p{L}]/gu, "");
}

function textCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function populationCell({population, quality, censusGroup}) {
  const censusCell = textCell(population === null ? "—" : numbers.format(population));
  if (quality === "possiblyEstimated") {
    const note = document.createElement("small");
    note.textContent = censusGroup ? `Geschätzter Anteil aus ${censusGroup}` : "Schätzung möglich";
    censusCell.append(note);
  }
  return censusCell;
}

function tableRow(record) {
  const {name, mentions, factor} = record;
  const row = document.createElement("tr");
  const value = factor === null ? "—" : factor < .01 ? "< 0,01×" : `${factors.format(factor)}×`;
  row.append(textCell(name), textCell(numbers.format(mentions)), populationCell(record), textCell(value));
  return row;
}

function sourceCell(label, href, noteText) {
  const cell = document.createElement("td");
  const link = document.createElement("a");
  link.textContent = label;
  link.href = href;
  const note = document.createElement("small");
  note.textContent = noteText;
  cell.append(link, note);
  return cell;
}

function familyRow(record) {
  const row = document.createElement("tr");
  row.append(textCell(record.name), populationCell(record),
    sourceCell(record.publication, record.registerUrl, record.date.split("-").reverse().join(".")),
    sourceCell(record.foreignPublication, record.scanUrl, `Seite ${numbers.format(record.scanPage)}`));
  return row;
}

function render() {
  const query = searchKey(nameField.value.trim());
  const filtered = rows.filter(row => row.search.includes(query));
  const familyMatches = supplement.filter(record => record.search.includes(query));
  const byName = (left, right) => collator.compare(left.name, right.name);
  if (sortField.value === "factor") filtered.sort((left, right) => (right.factor ?? -1) - (left.factor ?? -1) || byName(left, right));
  else if (sortField.value === "name") filtered.sort(byName);
  const pages = Math.ceil(filtered.length / pageSize);
  const start = page * pageSize;
  get("nl-rows").replaceChildren(...filtered.slice(start, start + pageSize).map(tableRow));
  get("nl-results").hidden = !filtered.length;
  get("nl-result-count").hidden = false;
  get("nl-result-count").textContent = filtered.length
    ? `${numbers.format(filtered.length)} Nachnamen. Ein Strich steht für einen fehlenden auswertbaren Zensuswert.`
    : "Kein Nachname in der Registerstichprobe gefunden.";
  if (query && familyMatches.length) {
    const count = numbers.format(familyMatches.length);
    const link = document.createElement("a");
    link.href = "#patentfamilien";
    link.textContent = `${count} ${familyMatches.length === 1 ? "Nennung" : "Nennungen"} in der Ergänzung`;
    get("nl-result-count").append(" ", link);
  }
  get("nl-pagination").hidden = pages <= 1;
  get("nl-previous").disabled = page === 0;
  get("nl-next").disabled = page + 1 >= pages;
  get("nl-page").textContent = `Seite ${numbers.format(page + 1)} von ${numbers.format(pages)}`;
  get("nl-family-rows").replaceChildren(...familyMatches.map(familyRow));
  get("nl-family-results").hidden = !familyMatches.length;
  get("nl-family-count").hidden = !query || !!familyMatches.length;
  get("nl-family-count").textContent = "Kein Nachname in der Ergänzung gefunden.";
}

function applyFilters() {
  const name = nameField.value.trim();
  if (name) url.searchParams.set("name", name);
  else url.searchParams.delete("name");
  history.replaceState(null, "", url);
  page = 0;
  render();
}

async function initialize() {
  try {
    const response = await fetch("/erfinder/niederlande-1947-daten.json");
    if (!response.ok) throw new Error(`Dutch patent sample HTTP ${response.status}`);
    const dataset = await response.json();
    rows = dataset.rows.map(row => ({...row, search: searchKey(row.name), factor: row.population
      ? (row.mentions / dataset.surnameMentions) / (row.population / dataset.population) : null}));
    supplement = dataset.supplement.map(record => ({...record, search: searchKey(record.surname)}));
    const extraPatents = new Set(supplement.map(record => record.publication)).size;
    get("nl-family-scope").textContent = `${numbers.format(supplement.length)} Erfindernennungen aus US-Originalschriften zu ${numbers.format(extraPatents)} weiteren niederländischen Erteilungen von 1947. Die niederländischen Erfinderfelder sind leer. Diese Belege stehen außerhalb der Stichprobe, auf der Rangliste und Faktor beruhen.`;
    get("patentfamilien").hidden = !supplement.length;
    get("nl-scope").textContent = `Die Stichprobe umfasst ${numbers.format(dataset.patents)} von ${numbers.format(dataset.registerTotal)} Erteilungen (${percentages.format(dataset.patents / dataset.registerTotal)}). Sie enthält alle Treffer mit auffindbarem Erfinderfeld. Bei ${numbers.format(dataset.inventorMentions - dataset.surnameMentions)} Nennungen ist die Nachnamenszuordnung offen.`;
    get("nl-patents").textContent = numbers.format(dataset.patents);
    get("nl-mentions").textContent = numbers.format(dataset.surnameMentions);
    get("nl-matches").textContent = `${numbers.format(dataset.matched)} von ${numbers.format(rows.length)}`;
    get("nl-stats").hidden = false;
    nameField.disabled = false;
    sortField.disabled = false;
    render();
    if (location.hash === "#patentfamilien" && supplement.length) get("patentfamilien").scrollIntoView();
  } catch (error) {
    get("nl-scope").textContent = "Die Vergleichsdaten konnten nicht geladen werden. Lade die Seite erneut.";
    console.error(error);
  }
}

nameField.value = (url.searchParams.get("name") || "").slice(0, 80);
get("nl-form").addEventListener("submit", event => {
  event.preventDefault();
  applyFilters();
});
nameField.addEventListener("input", applyFilters);
sortField.addEventListener("change", applyFilters);
for (const [id, direction] of [["nl-previous", -1], ["nl-next", 1]]) {
  get(id).addEventListener("click", () => {
    page += direction;
    render();
  });
}
initialize();
