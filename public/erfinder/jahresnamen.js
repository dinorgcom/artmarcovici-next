import {adjusted,stand,root} from "./bereinigung.js?v=2";
const number = new Intl.NumberFormat("de-DE");
const select = document.querySelector("#year");
const previous = document.querySelector("#previous-year");
const next = document.querySelector("#next-year");
const status = document.querySelector("#year-status");
const table = document.querySelector("#year-ranking");
const rows = document.querySelector("#year-ranking-rows");

const levels = {
  fachquelle: "Fachquelle",
  historisch: "Historisches Wörterbuch",
  hinweis: "Wörterbuchhinweis",
};

function node(tag, value) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  return element;
}

function link(label, url) {
  const element = node("a", label);
  element.href = url;
  return element;
}

function renderOrigin(entries) {
  if (!entries?.length) {
    const empty = node("span", "Herkunft offen");
    empty.className = "origin-open";
    return empty;
  }
  const details = node("details");
  details.className = "origin-details";
  const labels = [...new Set(entries.map(entry => entry.language || entry.region).filter(Boolean))];
  const summary = node("summary", labels.slice(0, 3).join(" · ") || "Herleitung in der Quelle");
  if (labels.length > 3) summary.append(` +${labels.length - 3}`);
  summary.append(" ", node("span", levels[entries[0].tier]));
  const list = node("ul");
  for (const entry of entries) {
    const item = node("li");
    const tradition = /aschkenas|ashkenaz/i;
    if (tradition.test(`${entry.language} ${entry.region}`)) {
      const label = /möglich/i.test(entry.language) ? "Mögliche aschkenasische Namenstradition" : "Aschkenasische Namenstradition";
      const marker = node("p", label);
      marker.className = "name-tradition";
      item.append(marker);
    }
    if (entry.region && !tradition.test(entry.region)) item.append(node("p", entry.region));
    if (entry.note) item.append(node("p", entry.note));
    item.append(link(entry.source, entry.source_url));
    list.append(item);
  }
  details.append(summary, list);
  return details;
}

function render(data, index) {
  const current = data.years[index];
  const summary = current.names.map(entry => data.origins.get(entry[1])?.[0]?.tier);
  const supported = summary.filter(tier => tier === "fachquelle" || tier === "historisch").length;
  const clues = summary.filter(tier => tier === "hinweis").length;
  const unassigned = current.names.length - supported - clues;
  select.value = String(current.year);
  previous.disabled = index === 0;
  next.disabled = index === data.years.length - 1;

  document.querySelector("#atlas-year").href="/erfinder/namensatlas?stand="+stand+"&jahr="+current.year+"#rang";
  status.textContent = `${number.format(current.patents)} verschiedene Patentdokumente · ${supported} Namen mit Fach- oder historischen Quellen · ${clues} Hinweise · ${unassigned} offen`;
  rows.replaceChildren(...current.names.map(([name, key, mentions, uncertain], position) => {
    const row = node("tr");
    const nameCell = node("td");
    const text=node("strong", name);
    if(adjusted){
      const profile=link("", "/erfinder/namensatlas?stand="+stand+"&jahr="+current.year+"&name="+encodeURIComponent(key)+"#rang");
      profile.append(text);
      profile.title="Einzelprofil mit Jahreswerten und Quellen";
      nameCell.append(profile);
    }else nameCell.append(text);
    const countCell = node("td", number.format(mentions));
    if (uncertain) {
      const count = node("span", `${number.format(uncertain)} Kandidaten`);
      count.className = "subline";
      countCell.append(count);
    }
    const origin = node("td");
    origin.append(renderOrigin(data.origins.get(key)));
    row.append(node("td", String(position + 1)), nameCell, countCell, origin);
    return row;
  }));
  table.hidden = false;
}

try {
  const [data, clues] = await Promise.all(["jahresnamen-daten.json", "jahresnamen-hinweise.json"].map(async file => {
    const response = await fetch(`/erfinder/${file}`);
    if (!response.ok) throw new Error(`${file} HTTP ${response.status}`);
    return response.json();
  }));
  data.origins = new Map([...Object.entries(data.origins), ...Object.entries(clues.origins)]);
  if(adjusted){
    const [res,evidence]=await Promise.all([fetch("/erfinder/namensatlas/"+root+"top100.json?v=2"),fetch("/erfinder/namensatlas/detail/jahresquellen.json?v=1")]);
    if(!res.ok||!evidence.ok)throw Error(!res.ok?res.status:evidence.status);
    for(const [key,entries] of Object.entries(await evidence.json()))data.origins.set(key,entries);
    const top=await res.json(),names=new Set();
    for(const row of data.years){
      row.names=top[row.year].map(([k,n,uncertain])=>{
        names.add(k);
        return [k.toUpperCase(),k,n,uncertain];
      });
    }
    data.unique_names=names.size;
    data.sourced_names=[...names].filter(k=>["fachquelle","historisch"].includes(data.origins.get(k)?.[0]?.tier)).length;
  }
  const version=document.querySelector("#stand");
  version.value=stand;
  version.onchange=()=>{
    const url=new URL(location.href);
    url.searchParams.set("stand",version.value);
    location.assign(url);
  };
  document.querySelector("#year-count").textContent = number.format(data.years.length);
  document.querySelector("#name-count").textContent = number.format(data.unique_names);
  document.querySelector("#origin-count").textContent = number.format(data.sourced_names);
  for (const item of data.sources) document.querySelector("#year-source-links").append(link(item.label, item.url));
  const examples = Object.entries(data.examples || {}).sort(([first], [second]) => first.localeCompare(second, "de"));
  document.querySelector("#name-examples").replaceChildren(...examples.map(([name, entries]) => {
    const block = node("div");
    const description = node("dd");
    description.append(renderOrigin(entries));
    block.append(node("dt", name), description);
    return block;
  }));
  document.querySelector("#namensformen").hidden = !examples.length;
  select.replaceChildren(...data.years.map(entry => {
    const option = node("option", String(entry.year));
    option.value = String(entry.year);
    return option;
  }));
  const url = new URL(location.href);
  const requested = data.years.findIndex(entry => String(entry.year) === url.searchParams.get("jahr"));
  let index = requested >= 0 ? requested : data.years.length - 1;
  const update = position => {
    index = position;
    render(data, index);
    url.searchParams.set("jahr", String(data.years[index].year));
    history.replaceState(null, "", url);
  };
  select.disabled = false;
  select.addEventListener("change", () => update(select.selectedIndex));
  previous.addEventListener("click", () => update(index - 1));
  next.addEventListener("click", () => update(index + 1));
  render(data, index);
} catch (error) {
  status.textContent = "Die Jahresranglisten konnten nicht geladen werden.";
  console.error(error);
}
