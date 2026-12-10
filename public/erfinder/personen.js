const get = (id) => document.getElementById(id);
const endpoint = "/api/erfinder/personen";
const format = new Intl.NumberFormat("de-DE");
const regions = new Intl.DisplayNames("de", { type: "region" });
const filters = ["q", "from", "to", "country", "dataset", "evidence", "order"];
const identityLabels = { source_id: "PatentsView-Personen-ID", biography: "Biografisch belegt", mention: "Einzelnennung" };
let currentPage = 1;
let controller;
let detailRequest;
let timer;

const yearLabel = (year) => year === null || year === undefined ? "Jahr offen" : year < 0 ? `${-year} v. Chr.` : String(year);
const countryLabel = (country) => country === "DD" ? "DDR" : country?.length === 2 ? regions.of(country) : country || "";
const dateLabel = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split("-").reverse().join(".") : date;
const birthLabel = (place) => /\b(possibly|perhaps|möglicherweise|unsicher)\b/i.test(place) ? "Möglicher Geburtsort" : "Geburtsort";

function node(tag, value = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}

function source(url, label = "Quelle ↗") {
  const anchor = node("a", label, "source");
  if (url.startsWith("https://")) anchor.href = url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  return anchor;
}

function placeName({ city, region, country }) {
  return [...new Set([city, region, countryLabel(country)].filter(Boolean))].join(", ");
}

function surnameName(row) {
  return row.surname_countries?.split(/[|;]/).map((text) => text.trim()).filter(Boolean).join(", ") || row.surname_region || row.surname_language || "";
}

function entryRow(row) {
  const result = node("tr");
  const name = node("td");
  const button = node("button", row.name, "record-name");
  button.type = "button";
  button.addEventListener("click", () => openProfile(row.id, row.name));
  const times = row.first_year === row.last_year ? yearLabel(row.first_year) : `${yearLabel(row.first_year)}–${yearLabel(row.last_year)}`;
  name.append(button, node("span", `${identityLabels[row.identity_kind]} · ${times}`, "subline"));
  const location = node("td");
  location.dataset.label = "Ort laut Beleg";
  location.append(node("span", row.residence_place || placeName(row) || "Offen"));
  if (row.residence_place) location.append(node("span", "Biografische Ortsangabe", "subline"));
  else if (row.city) location.append(node("span", `Patentort · ${yearLabel(row.place_year)}`, "subline"));
  else if (row.country) location.append(node("span", `Land laut Patent · ${yearLabel(row.place_year)}`, "subline"));

  const origin = node("td");
  origin.dataset.label = "Persönliche Herkunft";
  if (row.birth_place) origin.append(node("span", row.birth_place), node("span", birthLabel(row.birth_place), "subline"));
  else if (row.citizenship) origin.append(node("span", row.citizenship), node("span", "Staatsangehörigkeit laut Quelle", "subline"));
  else origin.append(node("span", "Offen", "subline"));

  const surname = node("td");
  surname.dataset.label = "Nachname";
  surname.append(node("span", surnameName(row) || "Herkunft offen", surnameName(row) ? "" : "subline"));
  if (row.surname_status === "mehrdeutig") surname.append(node("span", "Mehrdeutige Namensform", "subline"));
  result.append(name, location, origin, surname);
  return result;
}

function appendFacts(root, title, facts, emptyText) {
  root.append(node("h3", title));
  const shown = facts.filter(([, value]) => value);
  if (!shown.length) {
    root.append(node("p", emptyText, "subline"));
    return;
  }
  const details = node("dl");
  for (const [label, value, url] of shown) {
    const data = node("dd", value);
    if (url) data.append(source(url));
    details.append(node("dt", label), data);
  }
  root.append(details);
}

function renderProfile({ profile, observations }) {
  const root = get("detail-content");
  get("detail-title").textContent = profile.name;
  get("detail-meta").textContent = `${identityLabels[profile.identity_kind]} · ${profile.dataset}`;
  root.replaceChildren();
  appendFacts(root, "Orte im Leben und in den Quellen", [
    ["Biografisch belegter Ort", profile.residence_place && [profile.residence_place, profile.residence_date].filter(Boolean).join(" · "), profile.residence_source],
    ["Jüngster erfasster Patentort", profile.city && [placeName(profile), yearLabel(profile.place_year), profile.place_kind].filter(Boolean).join(" · "), profile.place_source],
    ["Land laut Patent", !profile.city && profile.country && [countryLabel(profile.country), yearLabel(profile.place_year)].join(" · "), profile.place_source],
  ], "Für diesen Eintrag ist kein Ort erfasst.");

  appendFacts(root, "Persönliche Herkunft", [
    [birthLabel(profile.birth_place), profile.birth_place, profile.birth_source],
    ["Heutiges Land des Geburtsorts", profile.birth_country, ""],
    ["Staatsangehörigkeit", profile.citizenship && [profile.citizenship, profile.citizenship_kind, profile.citizenship_year ? yearLabel(profile.citizenship_year) : ""].filter(Boolean).join(" · "), profile.citizenship_source],
  ], "Geburtsort und Staatsangehörigkeit sind für diesen Eintrag offen.");

  appendFacts(root, "Herkunft des Nachnamens", [
    ["Namensform", profile.surname, ""],
    ["Mögliche Herkunft", surnameName(profile), profile.surname_source],
    ["Deutung", profile.surname_note, ""],
  ], "Für diesen Eintrag liegt keine Namensdeutung vor.");

  root.append(node("h3", "Datierte Belege"));
  const list = node("ol", "", "profile-observations");
  for (const observation of observations) {
    const item = node("li");
    const heading = [observation.date ? dateLabel(observation.date) : yearLabel(observation.year), observation.date_type, placeName(observation)].filter(Boolean).join(" · ");
    item.append(node("strong", heading), source(observation.source, observation.patent ? `${observation.patent} ↗` : "Beleg ↗"));
    if (observation.place_kind || observation.title) item.append(node("span", [observation.place_role, observation.place_kind, observation.title].filter(Boolean).join(" · "), "subline"));
    list.append(item);
  }
  root.append(list);
  if (profile.bio_note) root.append(node("p", profile.bio_note, "subline"));
}

async function request(params, signal) {
  const response = await fetch(`${endpoint}?${params}`, { signal });
  if (!response.ok) throw new Error(`Register HTTP ${response.status}`);
  return response.json();
}

async function openProfile(id, name = "Personenprofil") {
  detailRequest?.abort();
  detailRequest = new AbortController();
  get("detail-title").textContent = name;
  get("detail-meta").textContent = "Belege werden geladen …";
  get("detail-content").replaceChildren();
  if (!get("detail").open) get("detail").showModal();
  const address = new URL(location.href);
  address.searchParams.set("person", id);
  history.replaceState(null, "", address);
  try {
    renderProfile(await request(new URLSearchParams({ id }), detailRequest.signal));
  } catch (error) {
    if (error.name !== "AbortError") get("detail-meta").textContent = "Das Profil konnte nicht geladen werden.";
  }
}

function syncUrl(params) {
  const address = new URL(location.href);
  for (const id of [...filters, "page"]) address.searchParams.delete(id);
  for (const [name, value] of params) address.searchParams.set(name, value);
  history.replaceState(null, "", address);
}

async function refresh(page = 1) {
  controller?.abort();
  controller = new AbortController();
  const args = new URLSearchParams();
  for (const id of filters) if (get(id).value && !(id === "order" && get(id).value === "recent")) args.set(id, get(id).value);
  if (page > 1) args.set("page", page);
  syncUrl(args);
  get("results").setAttribute("aria-busy", "true");
  try {
    const result = await request(args, controller.signal);
    currentPage = result.page;
    const pages = Math.ceil(result.total / result.pageSize);
    const start = (result.page - 1) * result.pageSize;
    get("results").replaceChildren(...result.records.map(entryRow));
    get("results").removeAttribute("aria-busy");
    get("empty").hidden = result.total > 0;
    get("pagination").hidden = pages <= 1;
    get("previous").disabled = result.page <= 1;
    get("next").disabled = result.page >= pages;
    get("page-label").textContent = `${format.format(result.page)} / ${format.format(pages)}`;
    get("status").textContent = result.total > 1 ? `${format.format(start + 1)}–${format.format(start + result.records.length)} von ${format.format(result.total)} Einträgen` : result.total ? "1 Eintrag" : "0 Einträge";
  } catch (error) {
    if (error.name !== "AbortError") {
      get("results").removeAttribute("aria-busy");
      get("status").textContent = "Das Personenregister ist gerade nicht erreichbar. Lade die Seite neu oder versuche eine andere Suche.";
    }
  }
}

async function init() {
  const address = new URL(location.href);
  try {
    const summary = await request(new URLSearchParams({ summary: "1" }));
    get("observation-count").textContent = format.format(summary.observations);
    get("person-count").textContent = format.format(summary.linked_profiles);
    get("city-count").textContent = format.format(summary.city_profiles);
    for (const value of Object.keys(summary.datasets)) get("dataset").add(new Option(value, value));
    for (const value of [...summary.countries].sort((a, b) => countryLabel(a).localeCompare(countryLabel(b), "de"))) get("country").add(new Option(countryLabel(value), value));
  } catch {
    // The register can still be searched if the introductory summary is temporarily unavailable.
  }
  for (const id of filters) {
    const input = get(id);
    const value = address.searchParams.get(id);
    if (value !== null && (input.tagName !== "SELECT" || Array.from(input.options).some((option) => option.value === value))) input.value = value;
  }
  await refresh(Math.max(1, Number(address.searchParams.get("page")) || 1));
  const person = address.searchParams.get("person");
  if (person && /^[a-f0-9]{24}$/.test(person)) await openProfile(person);
}

get("filters").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => refresh(), 250); });
get("filters").addEventListener("submit", (event) => { event.preventDefault(); clearTimeout(timer); refresh(); });
get("filters").addEventListener("reset", () => { clearTimeout(timer); setTimeout(() => { get("order").value = "recent"; refresh(); }, 0); });
get("order").addEventListener("change", () => refresh());
get("previous").addEventListener("click", async () => { await refresh(currentPage - 1); get("status").scrollIntoView(); });
get("next").addEventListener("click", async () => { await refresh(currentPage + 1); get("status").scrollIntoView(); });
get("detail").addEventListener("close", () => {
  detailRequest?.abort();
  const address = new URL(location.href);
  address.searchParams.delete("person");
  history.replaceState(null, "", address);
});
init();
