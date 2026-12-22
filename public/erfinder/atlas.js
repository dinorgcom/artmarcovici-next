const get = (id) => document.getElementById(id);
const number = new Intl.NumberFormat("de-AT");
const nameOrder = new Intl.Collator("de", { sensitivity: "base" });
const fields = ["dataset", "dateType", "precision", "name", "surname", "candidate", "invention", "language", "region", "countries", "evidence", "nameSource", "nameNote", "address", "office", "patent", "family", "publication", "filing", "priority", "grant", "source", "note"];
const filterIds = ["query", "from", "to", "collection", "evidence", "country", "order"];
const pageSize = 25;
const statuses = { belegt: "Namensdeutung belegt", mehrdeutig: "Mehrere Deutungen möglich", offen: "Herkunft offen", "Nachname ungeprüft": "Nachname ungeprüft", "kein Nachname erfasst": "Kein Nachname erfasst" };
const datasets = { "EPO Linked Open EP Data": "Europäisches Patentamt", "300 Years of British Patents": "Frühe englische Patente", "Canadian Intellectual Property Office": "Kanadisches Patentamt" };
const dateTypes = { "Patentveröffentlichung": "Publikation", "Patenterteilung": "Erteilung", "Historische Zuschreibung": "Zuschreibung", "Jahr des historischen Patentdokuments": "Historisches Patent" };
let allRows = [];
let filtered = [];
let page = 0;
let timeout;

const yearLabel = (year) => year < 0 ? `${-year} v. Chr.` : String(year);
const dateLabel = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split("-").reverse().join(".") : date;
const searchKey = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("de").replaceAll("ß", "ss");
const datasetLabel = (label) => datasets[label] || label;
const periods = [
  { from: -400, to: 1835, axis: "<1836", title: "Vor 1836" },
  { from: 1836, to: 1839, axis: "", title: "1836–1839" },
  ...Array.from({ length: 19 }, (_, index) => {
    const from = 1840 + index * 10;
    const to = Math.min(from + 9, 2025);
    return { from, to, axis: index % 2 === 0 || from === 2020 ? String(from) : "", title: `${from}–${to}` };
  }),
];

function node(tag, value = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}

function link(url, label, className = "") {
  const element = node("a", label, className);
  if (url.startsWith("https://")) element.href = url;
  element.target = "_blank";
  element.rel = "noopener noreferrer";
  return element;
}

function showDetail(row) {
  get("detail-title").textContent = row.name;
  get("detail-date").textContent = `${yearLabel(row.year)} · ${row.dateType}`;
  get("detail-invention").textContent = row.invention || "Zur Erfindung siehe das Patentdokument.";
  const details = [
    ["Datenbestand", datasetLabel(row.dataset)], ["Nachname", row.surname], ["Ungeprüfter Nachname", row.candidate],
    ["Namensherkunft", statuses[row.evidence]], ["Sprachraum", row.language], ["Mögliche Herkunftsregion", row.region],
    ["Mögliche heutige Länder", row.countries.join(", ")], ["Zur Namensdeutung", row.nameNote],
    ["Land der Anschrift (Code)", row.address], ["Patentdokument", row.patent], ["Patentfamilie", row.family],
    ["Anmeldedatum", dateLabel(row.filing)], ["Prioritätsdatum", dateLabel(row.priority)],
    ["Veröffentlichungsdatum", dateLabel(row.publication)], ["Erteilungsdatum", dateLabel(row.grant)],
    ["Genauigkeit der Datierung", row.precision], ["Hinweis zum Eintrag", row.note],
  ];
  get("detail-fields").replaceChildren(...details.filter(([, value]) => value).flatMap(([label, value]) => [node("dt", label), node("dd", value)]));
  const sources = [link(row.source, "Erfinderbeleg öffnen ↗")];
  if (row.nameSource) sources.push(link(row.nameSource, "Quelle zur Namensherkunft ↗"));
  get("detail-sources").replaceChildren(...sources);
  get("detail").showModal();
}

function recordRow(row) {
  const tr = node("tr");
  const year = node("td");
  year.append(node("span", yearLabel(row.year), "year"), node("span", dateTypes[row.dateType] || row.dateType, "subline"));
  const entry = node("td");
  const title = node("button", row.name, "record-name");
  title.type = "button";
  title.addEventListener("click", () => showDetail(row));
  entry.append(title, node("span", row.invention || row.patent || datasetLabel(row.dataset), "subline"));
  const origin = node("td", "", "origin");
  const place = row.countries.join(", ") || row.region || row.language;
  origin.append(node("span", place || statuses[row.evidence]));
  if (place) origin.append(node("span", statuses[row.evidence], "subline"));
  const source = node("td");
  source.append(link(row.source, "Quelle ↗", "source"));
  tr.append(year, entry, origin, source);
  return tr;
}

function renderPage() {
  const last = Math.ceil(filtered.length / pageSize);
  const offset = page * pageSize;
  get("results").replaceChildren(...filtered.slice(offset, offset + pageSize).map(recordRow));
  get("empty").hidden = filtered.length > 0;
  get("pagination").hidden = last < 2;
  get("previous").disabled = page === 0;
  get("next").disabled = page + 1 >= last;
  get("page").textContent = `${number.format(page + 1)} / ${number.format(last)}`;
  get("status").textContent = filtered.length > 1 ? `${number.format(offset + 1)}–${number.format(Math.min(offset + pageSize, filtered.length))} von ${number.format(filtered.length)} Nennungen` : filtered.length === 1 ? "1 Nennung" : "0 Nennungen";
}

function yearInput(id, fallback) {
  const input = get(id);
  return Number.isNaN(input.valueAsNumber) ? fallback : input.valueAsNumber;
}

function applyFilters() {
  const terms = searchKey(get("query").value).trim().split(/\s+/).filter(Boolean);
  const from = yearInput("from", -Infinity);
  const to = yearInput("to", Infinity);
  const dataset = get("collection").value;
  const evidence = get("evidence").value;
  const country = get("country").value;
  filtered = allRows.filter((row) => {
    if (row.year < from || row.year > to || (dataset && row.dataset !== dataset)) return false;
    if (country && !row.countries.includes(country)) return false;
    if (evidence === "source" && !row.nameSource) return false;
    if (evidence === "country" && !row.countries.length) return false;
    if (evidence === "ambiguous" && row.evidence !== "mehrdeutig") return false;
    if (evidence === "open" && row.nameSource) return false;
    return !terms.length || row.search.some((text) => terms.every((term) => text.includes(term)));
  });
  const order = get("order").value;
  if (order === "early") filtered.reverse();
  if (order === "name") filtered.sort((a, b) => {
    if (!a.surname || !b.surname) return Number(!a.surname) - Number(!b.surname);
    return nameOrder.compare(a.surname, b.surname) || nameOrder.compare(a.name, b.name);
  });
  get("chart-selection").textContent = Number.isFinite(from) || Number.isFinite(to) ? `${yearLabel(Number.isFinite(from) ? from : -400)} – ${yearLabel(Number.isFinite(to) ? to : 2025)}` : "Alle Jahre";
  for (const [index, bar] of Array.from(get("chart").children).entries()) {
    bar.setAttribute("aria-pressed", String(periods[index].from === from && periods[index].to === to));
  }
  const params = new URLSearchParams();
  if (document.documentElement.lang === "en") params.set("lang", "en");
  for (const id of filterIds) if (get(id).value && !(id === "order" && get(id).value === "recent")) params.set(id, get(id).value);
  const query = params.toString();
  history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
  page = 0;
  renderPage();
}

function chart(rows) {
  const counts = periods.map(({ from, to }) => rows.filter((row) => row.year >= from && row.year <= to).length);
  const max = Math.max(1, ...counts);
  get("chart").replaceChildren(...periods.map((period, index) => {
    const label = `${period.title}: ${number.format(counts[index])} Nennungen`;
    const bar = node("button", "", "bar");
    bar.type = "button";
    bar.title = label;
    bar.setAttribute("aria-label", label);
    bar.setAttribute("aria-pressed", "false");
    bar.dataset.axis = period.axis;
    bar.style.setProperty("--height", `${(counts[index] / max) * 100}%`);
    bar.append(node("span"));
    bar.addEventListener("click", () => {
      const active = bar.getAttribute("aria-pressed") === "true";
      get("from").value = active ? "" : period.from;
      get("to").value = active ? "" : period.to;
      applyFilters();
    });
    return bar;
  }));
}

function addOptions(id, values, label = (value) => value) {
  for (const value of [...values].sort((a, b) => nameOrder.compare(label(a), label(b)))) {
    get(id).add(new Option(label(value), value));
  }
}

function restoreFilters() {
  const params = new URLSearchParams(location.search);
  for (const id of filterIds) {
    const value = params.get(id);
    const input = get(id);
    if (value !== null && (input.tagName !== "SELECT" || Array.from(input.options).some((option) => option.value === value))) input.value = value;
  }
}

async function init() {
  const response = await fetch("/erfinder/register-v1.json");
  if (!response.ok) throw new Error(`Laden fehlgeschlagen: ${response.status}`);
  const { strings, rows } = await response.json();
  allRows = rows.map(([year, ...indices]) => {
    const row = { year };
    fields.forEach((field, index) => { row[field] = strings[indices[index]]; });
    row.countries = row.countries.split(/[|;]/).map((text) => text.trim()).filter(Boolean);
    row.search = [[row.name, row.surname, row.candidate].join(" "), row.invention, row.patent].map(searchKey);
    return row;
  });
  get("total").textContent = number.format(allRows.length);
  get("sourced").textContent = number.format(allRows.filter((row) => row.nameSource).length);
  addOptions("collection", new Set(allRows.map((row) => row.dataset)), datasetLabel);
  addOptions("country", new Set(allRows.flatMap((row) => row.countries)));
  chart(allRows);
  restoreFilters();
  applyFilters();
  get("filters").addEventListener("input", () => { clearTimeout(timeout); timeout = setTimeout(applyFilters, 100); });
  get("filters").addEventListener("submit", applyFilters);
  get("filters").addEventListener("reset", () => setTimeout(() => { get("order").value = "recent"; applyFilters(); }, 0));
  get("order").addEventListener("change", applyFilters);
  get("previous").addEventListener("click", () => { page -= 1; renderPage(); });
  get("next").addEventListener("click", () => { page += 1; renderPage(); });
}

get("filters").addEventListener("submit", (event) => event.preventDefault());
init().catch((error) => {
  get("status").textContent = "Das Register konnte nicht geladen werden. Lade die Seite neu oder verwende die CSV.";
  console.error(error);
});
