import {num,pct,publications as pubs} from "./daten.js?v=18";
const get=id=>document.getElementById(id);
function tag(t,text){
  const n=document.createElement(t);
  n.textContent=text;
  return n;
}
export function configure(m){
  document.body.classList.toggle("is-intl",!!m.international);
  if(pubs){
    document.body.classList.add("is-pubs");
    get("local-source").removeAttribute("aria-current");
    get("pub-source").setAttribute("aria-current","page");
    get("archive-jump").textContent="Amtsreihen ↗";
    get("archive-jump").href="/erfinder/patentregister-1960";
    document.querySelector(".mast-stamp").replaceChildren(tag("span",num(m.counts[0])+" Nennungen"),tag("span","1960–2025"));
    get("track-note").textContent="Stichprobe nach Veröffentlichungsjahr · etwa 1 von 32 Dokumenten. Das Land stammt aus dem Erfinderfeld. Der Namensraum beschreibt die Schreibweise.";
    get("historical-roles").firstChild.textContent="Gleicher Name im selben Land und Jahr zählt zusammen. ";
    get("zuordnung").querySelector("summary").textContent="Wie entstehen die Top 10 der Namen?";
  }
  if(!m.international)return;
  get("local-source").removeAttribute("aria-current");
  get("global-source").setAttribute("aria-current","page");
  get("archive-jump").textContent="Dokumentabgleich ↓";
  get("archive-jump").href="#roots";
  get("archive-jump").onclick=()=>get("root-mode").querySelector('[data-value="region"]').click();
  document.querySelector(".mast-stamp").replaceChildren(tag("span",num(m.balance[0])+" Erstanmeldungen"),tag("span","1980–2014"));
  get("origin").querySelector("span").textContent="Datenabgleich";
  get("counts").querySelector('[data-value="n"]').textContent="Länderfälle";
  get("counts").querySelector('[data-value="w"]').textContent="Anteile";
  get("names-tab").textContent="Top 10";
  get("quick-title").textContent="Top 10 Orte";
  get("quick-list").setAttribute("aria-label","Führende Orte mit bestätigtem Stadtpunkt");
  get("to-top10").href="#belege";
  get("to-top10").textContent="Ortsbelege ↓";
  get("to-top10").setAttribute("aria-label","Geprüfte Beispiele aus Originalakten");
  get("roots-title").textContent="Datenabgleich";
  get("root-mode").querySelector('[data-value="region"]').textContent="Treffer";
  get("root-mode").querySelector('[data-value="lang"]').textContent="Ortsquelle";
  get("root-mode").setAttribute("aria-label","Zuordnung prüfen");
  get("csv-qa").textContent="Ortsquellen je Jahr ↓";
}
export function sourceLinks(intl,y,focus,topic,origin){
  const args=new URLSearchParams({jahr:String(intl||y>=1980&&y<=2014?y:2005)});
  if(focus!=="welt")args.set("land",focus);
  if(topic!=="alle"&&topic!=="design")args.set("fach",topic);
  const target=intl?get("local-source"):get("global-source");
  if(!intl)args.set("quelle","international");
  target.href="/erfinder/weltkarte?"+args;
  const alternate=new URLSearchParams(args);
  alternate.set("jahr",y<1960?2024:y);
  if(!intl&&origin!=="alle")alternate.set("name",origin);
  if(!pubs)alternate.set("quelle","publikationen");
  else alternate.delete("quelle");
  get(pubs?"local-source":"pub-source").href="/erfinder/weltkarte?"+alternate;
  const active=get(pubs?"pub-source":intl?"global-source":"local-source");
  active.onclick=e=>{if(!e.metaKey&&!e.ctrlKey)e.preventDefault()};
  if(pubs){
    alternate.delete("name");
    if(origin!=="alle")alternate.set("gebiet",origin);
    for(const id of ["register-link","register-year"]){
      get(id).hidden=false;
      get(id).href="/erfinder/patentregister-1960?"+alternate+"#zeitraum";
      get(id).textContent="Namen "+y+" ↗";
    }
    get("historical-roles").hidden=false;
    get("quick-title").textContent="Top 10 Namen";
    get("top-title").replaceChildren("Top 10 ",tag("em","der Namen"));
    get("names-tab").textContent="Namen";
    get("quick-list").setAttribute("aria-label","Namensformen nach Nennungen");
    get("leaders-list").setAttribute("aria-label","Meistgenannte Namensformen");
    return;
  }
  if(!intl){
    get("archive-jump").href="/erfinder/weltkarte?jahr="+(y<1900?"1469":"1835");
    get("archive-jump").textContent=y<1900?"Erster Ort · 1469":"Karte 1835";
    const reg=new URLSearchParams();
    if(y<1960){
      reg.set("jahr",y);
      if(focus!=="welt")reg.set("land",focus);
      if(topic!=="alle")reg.set("fach",topic);
      if(origin!=="alle")reg.set("gebiet",origin);
    }
    const extension=y>=1850&&y<1960;
    const registerURL=(extension&&y>=1940?"/erfinder/patentregister-1940":extension&&y>=1920?"/erfinder/patentregister-1920":extension&&y>=1900?"/erfinder/patentregister-1900":extension?"/erfinder/patentregister":"/erfinder/fruehregister")+(reg.size?"?"+reg:"");
    get("register-link").href=registerURL;
    get("register-link").textContent=extension?"Neue Akten "+y+" ↗":y<=1849?"Namen "+y+" ↗":"Frühregister ↗";
    get("register-year").hidden=y>=1960;
    get("register-year").href=registerURL;
    get("register-year").textContent=(extension?"Neue Belege ":"Alle Belege ")+y+" ↗";
    const historic=y<1960;
    get("historical-roles").hidden=!historic;
    get("quick-title").textContent=historic?"Top 10 Namen":"Top 10 Erfinder";
    get("top-title").replaceChildren("Top 10 ",tag("em",historic?"der Namen":"der Erfinder"));
    get("names-tab").textContent=historic?"Namen":"Erfinder";
    get("quick-list").setAttribute("aria-label",historic?"Namen im historischen Register":"Erfinder nach Nennungen");
    get("leaders-list").setAttribute("aria-label",historic?"Personen in den historischen Dokumenten":"Meistgenannte Erfinder im gewählten Jahr");
  }
}
export function matchPanel(m,data,state,focus,options,unit,onSelect){
  const bySource=state.roots==="lang";
  const ids=bySource?["direkt","gleich","folge"]:["neu","treffer"];
  const colors=bySource?["#58decf","#ffc371","#b4a1f7"]:["#58decf","#a5afff"];
  const totals=ids.map(()=>0);
  for(let i=0;i<data.year.length;i++){
    if(data.year[i]!==state.period||focus!==-1&&data.cc[i]!==focus)continue;
    const [src,hit]=m.names.keys[data.tag[i]];
    totals[bySource?src-1:+hit]+=data[state.metric][i];
  }
  const total=totals.reduce((a,b)=>a+b,0);
  get("root-list").replaceChildren(...ids.map((id,i)=>{
    const b=tag("button","");
    b.type="button";b.setAttribute("aria-pressed",String(state.origin===id));
    b.style.setProperty("--dot",colors[i]);
    b.style.setProperty("--ratio",total?100*totals[i]/total+"%":"0%");
    b.append(tag("i",""),tag("strong",options.get(id).label),tag("span",num(totals[i])),tag("b",pct(totals[i],total)));
    b.onclick=()=>onSelect(state.origin===id?"alle":id);
    return b;
  }));
  get("root-note").textContent="Alle "+num(total)+" "+unit+" im gewählten Gebiet und Fach, vor dem Datenabgleich. "+(bySource?
    "Ein direkter Ortsbeleg stammt aus der Erstanmeldung. Eine übernommene Adresse kann zeitlich abweichen.":
    "Ein Treffer bedeutet, dass mindestens eine verknüpfte Veröffentlichung im Dokumentenatlas vorkommt. Die beiden Karten werden getrennt gezählt.");
}
export function topPlaces(rows,y,country,loading,failed,select,highlight,metric){
  const list=get("quick-list"),msg=get("quick-status");
  get("quick-place").textContent=y+" · "+country.label;
  document.querySelector(".quick-head>span").textContent=metric==="w"?"Anteile":"Länderfälle";
  get("quick-body").setAttribute("aria-busy",String(loading));
  const top=rows.slice(0,10);
  msg.hidden=!!top.length;list.hidden=!top.length;
  msg.textContent=top.length?"":failed?"Ortsliste konnte nicht geladen werden.":loading?"Ortsliste wird geladen …":country.id==="US"?"US-Ortsangaben bezeichnen oft ein County. Die Vergleichsreihe zeigt für die USA nur Länderwerte.":"Für diese Auswahl gibt es keine gesicherten Stadtpunkte. Länderwerte können trotzdem vorliegen.";
  let rank=0;
  list.replaceChildren(...top.map((r,j)=>{
    if(!j||Math.abs(r.v-top[j-1].v)>1e-8)rank=j+1;
    const li=tag("li",""),a=tag("a","");
    li.value=rank;a.href="#earth";a.title=[r.name,r.region,r.cc,num(r.v)].filter(Boolean).join(" · ");
    a.append(tag("span",rank+"."),tag("strong",r.name),tag("small",country.id==="welt"?r.cc:r.region),tag("em",r.region||r.cc),tag("b",num(r.v)));
    a.onclick=e=>{e.preventDefault();select(r)};
    a.onfocus=a.onmouseenter=()=>highlight(r.cc,r);
    a.onblur=a.onmouseleave=()=>highlight(null,null);
    li.append(a);
    return li;
  }));
}
