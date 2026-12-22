const el = id => document.getElementById(id);
const url = new URL(location.href);
const fmt = new Intl.NumberFormat("de-DE");
const decimal = new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const n = v => fmt.format(v);
const dec = v => v > 0 && v < .01 ? "< 0,01" : decimal.format(v);
const factor = v => v === null ? "–" : (v !== 1 && decimal.format(v) === "1" ? (v>1 ? "> 1" : "< 1") : dec(v)) + "×";
const stringKey = v => v.normalize("NFD").toUpperCase().replace(/[^A-Z]/g,"");
const fields = ["Erfinder","Wissenschaft","CEOs","Literatur"];
const node = (tag, text, cls) => {
  const x = document.createElement(tag);
  if (text !== undefined) x.textContent = text;
  if (cls) x.className = cls;
  return x;
};
const controls = ["census","window","study","mode","filter","minimum","order"];
let data, index, population, columns, totals, names, current, list, pageSize, groups;
const name = el("query");
const mode = () => el("mode").value;
const min = () => Number(el("minimum").value);
const cohort = () => el("window").value === "same" ? "1992–2020" : "Alle Jahrgänge";
const field = () => el("study").selectedOptions[0].textContent;
const groupOf = k => data.groups[k]?.[1] ? "wide" : data.groups[k]?.[0];
function save() {
  for (const id of controls) url.searchParams.set(id,el(id).value);
  url.searchParams.set("name",current);
  url.hash = location.hash;
  history.replaceState(null,"",url);
}
function getRow(key) {
  const row = data.names[key];
  const base = row[index];
  const obs = columns.map(c => row[3+c] || 0);
  return {key,base,obs};
}
function summarize(row) {
  const expected = totals.map(t => row.base * t / population);
  const ratios = expected.map((e,i) => e ? row.obs[i]/e : null);
  const above = ratios.filter((r,i) => r>1 && row.obs[i]>=min()).length;
  return {...row,ratios,expected,above};
}
function showName(k, focus = false) {
  if (!Object.hasOwn(data.names,k)) {
    el("feedback").textContent = "Kein Eintrag für diese Schreibweise. Der bisherige Vergleich bleibt sichtbar.";
    return;
  }
  current=k;
  name.value=k;
  const {obs,base,ratios,expected} = summarize(getRow(k));
  el("who").textContent = k;
  el("base").textContent = base ? `${n(base)} Personen im US-Zensus ${el("census").value} · ${dec(base*1000000/population)} je Million` : "Kein veröffentlichter Wert im ausgewählten US-Zensus";
  el("feedback").textContent = groupOf(k) ? "Vergleichsliste · " + data.labels[groupOf(k)] : "Außerhalb der festen Gruppenliste";
  const chart=el("chart");
  chart.replaceChildren();
  const max = Math.max(1,...ratios);
  chart.style.setProperty("--one", (100/max)+"%");
  for (const [i,label] of fields.entries()) {
    const row=node("div",undefined,"series");
    const a=node("div",label);
    a.append(node("small","von "+n(totals[i])));
    const box=node("div",undefined,"ratio-bar");
    const b=node("div",undefined,"rail");
    const fill=node("span");
    fill.style.width = (100*ratios[i]/max)+"%";
    fill.style.backgroundColor = ratios[i]>1 ? "var(--gold)" : "#82bdb4";
    b.append(fill);
    box.append(b,node("small",n(obs[i])+" beobachtet"+(base?" · "+dec(expected[i])+" erwartet":"")));
    const value=node("strong",factor(ratios[i])+(obs[i]>0 && obs[i]<5 ? "*" : ""));
    row.append(a,box,value);
    chart.append(row);
  }
  el("foot").textContent = (base?"Die senkrechte Marke zeigt 1×. ":"") + "* Weniger als fünf Fälle. Kleine Zahlen schwanken stark.";
  save();
  if (focus) {
    el("profile").scrollIntoView({block:"start"});
    el("who").tabIndex=-1;
    el("who").focus({preventScroll:true});
  }
}
function refresh() {
  index = (Number(el("census").value)-2000)/10;
  population=data.base[index];
  columns=[0,Number(el("study").value),1,2].map(i=>i+(el("window").value==="same"?7:0));
  totals=columns.map(c=>data.totals[c]);
  const covered=[0,0,0,0];
  for (const key of names) {
    const row=data.names[key];
    if (row[index]) columns.forEach((c,i)=>covered[i]+=row[c+3]||0);
  }
  el("coverage").textContent="Anteil mit US-Zensuswert · "+fields.map((f,i)=>f+" "+dec(100*covered[i]/totals[i])+" %").join("  ·  ");
  showName(current);
  rank();
}
function rank() {
  const grouped=mode()==="groups", selected=el("filter").value, by=el("order").value;
  el("group-label").hidden=grouped;
  const rows=[];
  if (grouped) {
    for (const [key,members] of groups) {
      const row={key,base:0,obs:[0,0,0,0],size:members.length};
      for (const member of members) {
        const part=getRow(member);
        row.base+=part.base;
        part.obs.forEach((v,i)=>row.obs[i]+=v);
      }
      rows.push(summarize(row));
    }
  } else {
    const keys=selected==="all"?names:groups.get(selected);
    for (const k of keys) {
      const row=getRow(k);
      if (!row.base) continue;
      if (selected==="all" && (by==="all" ? row.obs.filter(v=>v>=min()).length<2 : row.obs[Number(by)]<min())) continue;
      rows.push(summarize(row));
    }
  }
  const score = row => by==="all" ? row.above : row.obs[Number(by)]>=min() ? row.ratios[Number(by)] : -1;
  list=rows.sort((a,b)=>score(b)-score(a) || b.base-a.base || a.key.localeCompare(b.key));
  el("entity").textContent=grouped?"Namensraum":"Nachname";
  const condition=grouped ? "Gruppen aus 1.439 Schreibweisen. Gruppe anklicken, um die Namen zu sehen."
    : selected!=="all" ? "Alle Schreibweisen der gewählten Gruppe."
    : by==="all" ? "Das Minimum gilt für mindestens zwei Bereiche." : "Das Minimum gilt für den sortierten Bereich.";
  el("caption").textContent=`${n(list.length)} Zeilen · ${condition} Unter dem Faktor stehen beobachtete / erwartete Fälle. Gold liegt über 1×, Grün bis 1×. Grau liegt unter dem Minimum und zählt in der letzten Spalte nicht mit. Bei Gleichstand steht der häufigere US-Name zuerst.`;
  pageSize=0;
  el("matrix-rows").replaceChildren();
  more();
  save();
}
function more() {
  const grouped=mode()==="groups";
  for (const r of list.slice(pageSize,pageSize+25)) {
    const tr=node("tr");
    const td=node("td");
    const btn=node("button",grouped?data.labels[r.key]:r.key);
    btn.type="button";
    btn.onclick=()=>{
      if (!grouped) return showName(r.key,true);
      el("filter").value=r.key;
      el("mode").value="names";
      rank();
      el("matrix").scrollIntoView();
    };
    td.append(btn,node("small",grouped?n(r.size)+" Namen":"US · "+n(r.base)));
    tr.append(td);
    for (const [i,f] of r.ratios.entries()) {
      const count=r.obs[i];
      const cell=node("td",factor(f),count<min()?"muted":f>1?"high":"low");
      cell.append(node("small",n(count)+" / "+dec(r.expected[i])));
      cell.title=fields[i]+" · "+n(count)+" beobachtet, "+dec(r.expected[i])+" erwartet";
      tr.append(cell);
    }
    tr.append(node("td",r.above+" / 4"));
    el("matrix-rows").append(tr);
  }
  pageSize+=25;
  el("more").hidden=pageSize>=list.length;
}
function download() {
  const rows=[["US-Zensus","Kohorte","Wissenschaft","Mindestfälle","Name oder Gruppe","US-Anzahl","US-Bevölkerung","Über 1x ab Minimum",...fields.flatMap(f=>["Umfang","Beobachtet","Erwartet","Faktor"].map(s=>f+" "+s))]];
  if(document.documentElement.lang==="en")rows[0]=["US census","Cohort","Research","Minimum cases","Surname or group","US count","US population","Above 1x at minimum",...["Inventors","Researchers","CEOs","Authors"].flatMap(f=>["Size","Observed","Expected","Ratio"].map(s=>f+" "+s))];
  const csvNumber=x=>x.toFixed(6).replace(".",",");
  for (const r of list) rows.push([el("census").value,cohort(),field(),min(),mode()==="groups"?data.labels[r.key]:r.key,r.base,population,r.above,...r.ratios.flatMap((f,i)=>[totals[i],r.obs[i],csvNumber(r.expected[i]),csvNumber(f)])]);
  const link=el("download");
  link.href=URL.createObjectURL(new Blob(["\ufeff",rows.map(r=>r.join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
  const resource=link.href;
  setTimeout(()=>URL.revokeObjectURL(resource),30000);
}
try {
  const res=await fetch("/erfinder/berufe.json?v=1");
  if (!res.ok) throw new Error("Missing cohort data");
  data=await res.json();
  names=Object.keys(data.names);
  groups=new Map();
  for (const k of Object.keys(data.groups)) {
    const code=groupOf(k);
    if (!groups.has(code)) groups.set(code,[]);
    groups.get(code).push(k);
  }
  for (const k of [...groups.keys()].sort((a,b)=>data.labels[a].localeCompare(data.labels[b],"de"))) {
    el("filter").add(new Option(data.labels[k],k));
  }
  const start=stringKey(url.searchParams.get("name")||"LEE");
  current=Object.hasOwn(data.names,start)?start:"LEE";
  for (const id of controls) {
    const input=el(id), value=url.searchParams.get(id);
    if ([...input.options].some(o=>o.value===value)) input.value=value;
    input.onchange=["study","window","census"].includes(id)?refresh:rank;
  }
  el("profile").hidden=false;
  el("more").onclick=more;
  el("find").onclick=()=>showName(stringKey(name.value));
  name.onkeydown=e=>{if(e.key==="Enter") el("find").click()};
  name.oninput=()=>{
    const k=stringKey(name.value);
    const matches=k?names.filter(v=>v.startsWith(k)).sort((a,b)=>data.names[b][index]-data.names[a][index]).slice(0,10):[];
    el("suggest").replaceChildren(...matches.map(v=>new Option(v,v)));
    el("feedback").textContent="";
  };
  el("download").onclick=download;
  refresh();
  if (start!==current) {
    name.value=start;
    showName(start);
  }
} catch (error) {
  el("coverage").textContent="Die Daten konnten nicht geladen werden. Bitte lade die Seite erneut.";
  console.error(error);
}
