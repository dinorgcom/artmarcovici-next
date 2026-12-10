const number = new Intl.NumberFormat("de-DE");
const percentage = new Intl.NumberFormat("de-DE", { style: "percent", maximumFractionDigits: 1 });
const select = document.querySelector("#group");
const sourceYear = document.querySelector("#source-year");
const description = document.querySelector("#coverage-description");
const levels = document.querySelector("#coverage-levels");
const bars = document.querySelector("#coverage-bars");

function item(tag, value) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
}

function count(value) {
  return value == null ? "—" : number.format(value);
}

function renderSources(sources, year) {
  document.querySelector("#source-rows").replaceChildren(...sources.map(source => {
    const row = item("tr");
    const link = item("a", source.name);
    link.href = source.url;
    const name = item("td");
    const detail = item("span", source.detail);
    detail.className = "subline";
    name.append(link, detail);
    const coverage = year ? source.byYear?.[year] ?? { mentions: 0, city: 0, country: 0 } : source;
    const figures = [["Nennungen", coverage.mentions], ["Mit Ort", coverage.city], ["Mit Land", coverage.country]];
    row.append(name, item("td", source.years), ...figures.map(([label, value]) => {
      const cell = item("td", count(value));
      cell.dataset.label = label;
      return cell;
    }));
    return row;
  }));
}

function renderRanking(group) {
  const denominator = group.total ? ` von ${count(group.total)}` : "";
  description.textContent = `${count(group.observations_with_surname)}${denominator} ${group.unit} mit auswertbarem Nachnamen · ${count(group.distinct_surname_spellings)} verschiedene Schreibweisen`;
  levels.replaceChildren(...Object.entries(group.surnames_required).map(([threshold, value]) => {
    const card = item("div");
    card.append(item("dt", `Nachnamen für ${threshold} %`), item("dd", count(value)));
    return card;
  }));
  bars.replaceChildren(...Object.entries(group.top_shares).map(([size, value]) => {
    const row = item("li");
    const meter = item("meter");
    const label = `Top ${count(size)}`;
    meter.max = 1;
    meter.value = value;
    meter.setAttribute("aria-label", label);
    row.append(item("span", label), meter, item("span", percentage.format(value)));
    return row;
  }));
  levels.hidden = false;
  bars.hidden = false;
  document.querySelector("#top-unit").textContent = group.unit;
  document.querySelector("#top-rows").replaceChildren(...group.top_12.map((entry, index) => {
    const row = item("tr");
    row.append(item("td", count(index + 1)), item("td", entry.surname), item("td", count(entry.count)));
    return row;
  }));
}

try {
  const response = await fetch("/erfinder/bestand-daten.json");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { sources, groups } = await response.json();
  document.querySelector("#all-mentions").textContent = count(sources.reduce((sum, source) => sum + source.mentions, 0));
  document.querySelector("#with-country").textContent = count(sources.reduce((sum, source) => sum + (source.country ?? 0), 0));
  const years = [...new Set(sources.flatMap(source => Object.keys(source.byYear ?? {})))].sort((a, b) => Number(b) - Number(a));
  sourceYear.append(...years.map(year => {
    const option = item("option", Number(year) < 0 ? `${-Number(year)} v. Chr.` : year);
    option.value = year;
    return option;
  }));
  sourceYear.disabled = years.length === 0;
  sourceYear.addEventListener("change", () => renderSources(sources, sourceYear.value));
  renderSources(sources, sourceYear.value);
  select.replaceChildren(...Object.entries(groups).map(([id, group]) => {
    const option = item("option", group.label);
    option.value = id;
    return option;
  }));
  select.disabled = false;
  select.addEventListener("change", () => renderRanking(groups[select.value]));
  renderRanking(groups[select.value]);
} catch (error) {
  description.textContent = "Die Bestandsdaten konnten nicht geladen werden.";
  console.error(error);
}
