import {csv,plain} from "./orte/daten.js?v=6";
const get=id=>document.getElementById(id);
function tag(t,text,cls){
  const n=document.createElement(t);
  if(text!=null)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
const pretty=date=>date.split("-").reverse().join(".");
const site=s=>s.city+" ("+s.country+")";
const listed=r=>r.teamSites.map(site).join(", ");
const titleOf=r=>r.date.slice(0,4)+" · "+r.title;
const stages={proof:"Neuer Beweis",partial:"Teilfortschritt",formal:"Formalisierung",pending:"Beweisvorschlag",sim:"Simulation",lab:"Laborversuch",field:"Einsatz gemeldet"};
function article(r){
  const d=tag("details",null,"item");
  d.id=r.id.toLowerCase();
  d.dataset.sector=r.sector;
  const s=tag("summary");
  const stamp=tag("div",null,"stamp");
  const date=tag("time",pretty(r.date));date.dateTime=r.date;
  stamp.append(date,tag("span",r.sector));
  const lead=tag("div",null,"subject");
  lead.append(tag("h3",r.title),tag("p",r.focus));
  const kind=tag("span",r.label,"result");
  const point=tag("i");point.setAttribute("aria-hidden","true");
  s.append(stamp,lead,kind,point);
  const body=tag("div",null,"case");
  const info=tag("dl");
  const rows=[["Ereignis",r.event+" · "+r.project],["Verfahren",r.method],["KI-Beitrag",r.role],["Maschine",r.machine],["Menschen",r.human],["Prüfstand",r.proof]];
  if(r.sector==="Technik")rows.push(["Anwendung",r.practice]);
  if(r.teamSites.length)rows.push(["Institutsorte",listed(r)]);
  if(r.testSite)rows.push(["Versuchsort",site(r.testSite)]);
  for(const [k,v]of rows)info.append(tag("dt",k),tag("dd",v));
  const links=tag("div",null,"evidence");
  links.append(tag("h4","Einordnung"),tag("p",r.narrative));
  if(r.updates.length){
    links.append(tag("h4","Spätere Belege"));
    for(const entry of r.updates){
      const p=tag("p",null,"update");
      const at=tag("time",pretty(entry.date));
      at.dateTime=entry.date;
      p.append(at," · "+entry.event);
      links.append(p);
    }
  }
  links.append(tag("h4","Belege"));
  for(const src of r.sources){
    const a=tag("a",src.label+" ↗");a.href=src.url;a.target="_blank";a.rel="noopener noreferrer";links.append(a);
  }
  const link=tag("a",r.id+" · Direktlink","permalink");
  link.href="#"+d.id;link.title="Direktlink zu "+titleOf(r);
  links.append(link);
  body.append(info,links);
  d.append(s,body);
  return d;
}
function start(data){
  const records=data.entries;
  if(!records.length||new Set(records.map(r=>r.id)).size!==records.length)throw Error("Ungültiges Register");
  const nodes=records.map(article);
  const years=[...new Set(records.map(r=>r.date.slice(0,4)))].sort();
  const search=get("search"),role=get("contribution"),stage=get("stage");
  for(const name of [...new Set(records.map(r=>r.role))].sort())role.add(new Option(name,name));
  for(const [key,name]of Object.entries(stages))stage.add(new Option(name,key));
  const url=new URL(location.href),args=url.searchParams;
  const buttons=[...get("tools").querySelectorAll("[data-sector]")];
  const yearButtons=[],marks=new Map();
  let sector=buttons.find(b=>b.dataset.sector===args.get("fach"))?.dataset.sector||"";
  let year=years.includes(args.get("jahr"))?args.get("jahr"):"";
  for(const [el,key]of [[stage,"stand"],[role,"beitrag"]]){
    if([...el.options].some(o=>o.value===args.get(key)))el.value=args.get(key);
  }
  search.value=args.get("suche")||"";
  for(const y of years){
    const b=tag("button");b.type="button";b.dataset.year=y;
    const dots=tag("span",null,"dots");dots.setAttribute("aria-hidden","true");
    const rows=records.filter(r=>r.date.startsWith(y));
    for(const r of rows){
      const dot=tag("i",null,r.sector==="Technik"?"tech":"math");
      dot.title=r.title;dots.append(dot);marks.set(r.id,dot);
    }
    b.setAttribute("aria-label",y+" auswählen, "+rows.length+(rows.length===1?" Fall":" Fälle"));
    b.append(dots,tag("b",y));
    b.onclick=()=>{year=year===y?"":y;draw()};
    get("years").append(b);yearButtons.push(b);
  }
  const results=get("records");
  results.append(...nodes);
  const empty=tag("p","Kein Fall entspricht der Auswahl. Mit „Alle anzeigen“ lassen sich die Filter zurücksetzen.","no-match");
  results.append(empty);
  let shown=[];
  const strings=records.map(r=>plain(Object.values(r).filter(x=>typeof x==="string").concat(listed(r),r.updates.map(u=>u.event),r.sources.map(s=>s.label+" "+s.url)).join(" ")));
  function draw(){
    const tokens=plain(search.value.trim()).split(/\s+/);
    shown=records.filter((r,i)=>{
      const visible=(!sector||r.sector===sector)&&(!year||r.date.startsWith(year))&&(!role.value||r.role===role.value)&&(!stage.value||r.stage===stage.value)&&tokens.every(t=>strings[i].includes(t));
      nodes[i].hidden=!visible;
      marks.get(r.id).classList.toggle("inactive",!visible);
      return visible;
    });
    for(const b of buttons)b.setAttribute("aria-pressed",String(sector===b.dataset.sector));
    for(const b of yearButtons)b.setAttribute("aria-pressed",String(year===b.dataset.year));
    get("all-years").setAttribute("aria-pressed",String(!year));
    const filters={jahr:year,fach:sector,beitrag:role.value,stand:stage.value,suche:search.value.trim()};
    get("reset").hidden=!Object.values(filters).some(Boolean);
    get("count").textContent=shown.length+" von "+records.length+" Fällen"+(year?" · "+year:"");
    get("export").disabled=!shown.length;empty.hidden=shown.length>0;
    const u=new URL(location.href);
    for(const [k,v]of Object.entries(filters)){
      if(v)u.searchParams.set(k,v);
      else u.searchParams.delete(k);
    }
    if(nodes.some(d=>"#"+d.id===u.hash&&d.hidden))u.hash="";
    history.replaceState(null,"",u);
  }
  function reset(){
    sector=year=role.value=stage.value=search.value="";draw();
  }
  function go(){
    const detail=nodes.find(d=>"#"+d.id===location.hash);
    if(!detail)return;
    if(detail.hidden)reset();
    detail.open=true;
    requestAnimationFrame(()=>detail.scrollIntoView({block:"start",behavior:"instant"}));
  }
  for(const b of buttons)b.onclick=()=>{sector=b.dataset.sector;draw()};
  get("all-years").onclick=()=>{year="";draw()};
  role.onchange=stage.onchange=search.oninput=draw;
  get("reset").onclick=reset;
  get("export").onclick=()=>{
    csv("biest-ki-register-"+data.revision,
      ["Kennung","Datum","Ereignis","Fall","Gebiet","Projekt","Verfahren","Beitrag","Maschine","Menschen","Ergebnis","Prüfstand","Anwendung","Einordnung","Institutsorte","Versuchsort","Patentstatus","Auswahl","Spätere Belege","Belege","Stand"],
      shown.map(r=>[r.id,r.date,r.event,r.title,r.sector,r.project,r.method,r.role,r.machine,r.human,r.result,r.proof,r.practice,r.narrative,listed(r),r.testSite?site(r.testSite):"",r.patentStatus,r.sample,r.updates.map(u=>u.date+" "+u.event+" "+u.source).join(" | "),r.sources.map(s=>s.url).join(" | "),data.revision]));
  };
  get("revision").textContent="Stand "+pretty(data.revision);
  get("tools").hidden=get("export").hidden=false;
  window.addEventListener("hashchange",go);
  for(const d of nodes)d.addEventListener("toggle",()=>{
    if(!d.open&&location.hash==="#"+d.id)history.replaceState(null,"",location.pathname+location.search);
  });
  const hash=location.hash;
  draw();
  if(hash&&hash!==location.hash)history.replaceState(null,"",location.pathname+location.search+hash);
  go();
}
try{
  const res=await fetch("/erfinder/ki-register.json?v=1");
  if(!res.ok)throw Error(String(res.status));
  start(await res.json());
}catch(e){
  console.warn(e);
  const a=tag("a","Erneut versuchen");a.href=location.href;
  get("count").replaceChildren("Das Register konnte nicht geladen werden. ",a);
}
