import {stand,adjusted,root,install} from "./bereinigung.js?v=2";
import {installWorlds} from "./namensatlas/weltregionen.js?v=6";
import {installAudit,attachEstimates} from "./namensatlas/lesarten.js?v=7";
import {installCatalog} from "./namensatlas/namensraeume.js?v=1";
import {installFamilies} from "./namensatlas/familien.js?v=1";
let showRepair,profileCache,rare,original,revisions,worlds,inspection;
const get=id=>document.getElementById(id);
const query=new URL(location.href);
const fmt=new Intl.NumberFormat("de-DE");
const pc=new Intl.NumberFormat("de-DE",{style:"percent",maximumFractionDigits:2});
const dec=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const num=v=>fmt.format(v);
const pct=(x,y)=>y?(x>0&&x/y<.0001?"< 0,01 %":pc.format(x/y)):"–";
const cap=k=>k.replace(/(^|[- '’])(\p{L})/gu,(_,p,c)=>p+c.toUpperCase());
const key=s=>s.trim().replace(/\s+/g," ").toLowerCase().normalize("NFC");
const el=(tag,text,cls)=>{
  const e=document.createElement(tag);
  if(text!==undefined)e.textContent=text;
  if(cls)e.className=cls;
  return e;
};
function link(title,url){
  const a=el("a",title);
  if(/^https?:\/\//i.test(url)||url.startsWith("/erfinder/")) a.href=url;
  return a;
}
const file=async name=>{
  const r=await fetch("/erfinder/namensatlas/"+name+"?v="+(name==="lesarten/hinweise.bin"?"4":name.startsWith("lesarten/")?"3":name.startsWith(root)||name==="bereinigt/schritte.json"?"2":"1"));
  if(!r.ok)throw Error(name);
  if(name.endsWith(".bin")){
    const b=await r.blob();
    const prefix=new Uint8Array(await b.slice(0,2).arrayBuffer());
    if(prefix[0]===31&&prefix[1]===139)return new Response(b.stream().pipeThrough(new DecompressionStream("gzip"))).json();
    return JSON.parse(await b.text());
  }
  return r.json();
};
let data,people,years,year,whole,items=[],filtered=[],page=0,token=0,req=0,lastPart;
const limit=()=>get("limit").value;
const slot=()=>data.years[whole?0:year];
const title=()=>whole?"1617–2025":String(year);
const nameLabel=g=>g==="british"&&rule()!=="eng"?"Weiterer englischer Sprachraum":data.labels.spaces[g]||"Offen";
const grade=g=>data.labels.stages[g];
const listName=k=>k==="alle"?"Alle Schreibweisen":(k.startsWith("je")?"Je Jahr · ":"Fest · ")+num(Number(k.replace("je","")));
const size=25;
let yearCache=new Map();
let review,extraRows;
const rule=()=>get("eng").value;
const included=k=>!!review.names[k]?.include||(k==="thomas"&&rule()==="test");
const shifted=(k,g)=>g==="multi"&&rule()!=="eng"&&included(k);
const chosen=(k,g)=>shifted(k,g)?"british":g;
function additions(){
  const [more,thomas]=review.years[whole?0:year][limit()];
  return {more,thomas,delta:rule()==="eng"?0:more+(rule()==="test"?thomas:0)};
}
let regional,omitted;
let full=query.searchParams.get("offen")==="1";
const rg=()=>get("rg").value;
const regionalData=()=>regional.years[whole?0:year][limit()];
const groups=["eu","asia","africa","americas","oceania"];
function showRegions(tag){
  const show=tag==="worlds";
  get("rg-info").hidden=get("rg-label").hidden=!show;
  get("eng-label").hidden=get("eng-result").hidden=show;
  if(!show)return;
  const by=regionalData(),v=slot();
  const total=d=>groups.reduce((s,k)=>s+(d[k]||0),0);
  get("rg-compare").replaceChildren(...[1,0,2,3].filter(i=>get("rg").options[i]).map(i=>{
    const opt=get("rg").options[i];
    const d=by[opt.value],item=el("button"),n=total(d);
    item.type="button";
    item.setAttribute("aria-pressed",String(opt.selected));
    item.onclick=()=>{get("rg").value=opt.value;figures();get("rg-compare").querySelector(".current").focus({preventScroll:true})};
    item.classList.toggle("current",opt.selected);
    item.append(el("small",opt.textContent),el("strong",num(n)+" · "+pct(n,v.n)),el("small","Europa "+num(d.eu||0)+" · Asien "+num(d.asia||0)));
    return item;
  }));
  const bonus=k=>num((by.dest[k]||0)-(by.extended[k]||0));
  const lead=d=>Math.sign((d.eu||0)-(d.asia||0));
  get("rg-shift").textContent=`Die erweiterten Belege ordnen ${num(total(by.extended)-total(by.old))} zusätzliche Nennungen einer Region zu. Schreibmuster und Varianten ergänzen ${bonus("eu")} in Europa und ${bonus("asia")} in Asien.`+(lead(by.extended)*lead(by.dest)<0?" Die Reihenfolge von Europa und Asien hängt hier von der Regel ab.":"");
  if(rg()==="breit"){
    const gain=total(by.breit)-total(by.extended);
    get("rg-shift").textContent="Die breite Schätzung ordnet gegenüber den erweiterten Belegen "+num(gain)+" weitere Nennungen einer Region zu. Die Einzelprüfungen und Modellannahmen stehen bei den Weltregionen.";
  }
  get("rg-time").href="/erfinder/zeitreise?blick=worlds&stufe="+rg()+"&jahr="+(whole?2022:Math.min(year,2022))+"&fenster=1&stand="+stand+(full?"&offen=1":"")+"#zeit";
  get("rg-time").textContent="Zeitverlauf · alle Namen bis 2022 ↗";
}

let detailRefs,handRefs;
function comparing(keys=[],extra=false){
  const u=new URL("/erfinder/zeitreise",location.origin);
  const x={blick:"vergleich",stand,jahr:whole?2022:Math.min(2022,Math.max(1837,year)),fenster:1};
  if(keys.length)x.gruppen=keys.slice(0,5).join(",");
  if(extra)x.lesarten="1";
  u.search=new URLSearchParams(x);
  return u.pathname+"?"+u.searchParams+"#zeit";
}
function showGains(rec){
  const box=get("gains"),values=rec?.slice(7);
  box.hidden=!adjusted||rg()==="breit"||!values||!values[0]?.[0];
  if(box.hidden)return;
  const idx={old:0,extended:1,dest:2}[rg()]??1;
  const label=["Bisherige Einteilung","Erweiterte Belege","Inkl. Schreibmuster"][idx];
  const [all,good,forms,clues,one,change,prior,...by]=values[idx];
  const rows=[
    ["Eine Region",one,"#78d2c3"],["Mehrere Regionen",by[6],"#e3b571"],["Überregional",by[5],"#a4a8d7"],["Regional offen",by[7],"#8c8a83"]
  ];
  get("gain-title").textContent=`Neu lesbare Nachnamen · ${num(one)} von ${num(all)} Nennungen mit einer Region (${pct(one,all)})`;
  get("gain-info").textContent=`${title()} · ${label} für alle Schreibweisen. Bei diesen ${num(all)} Nennungen fehlte im Ausgangsbestand ein lesbarer Nachname. Die Bereinigung ergab ${num(forms)} verschiedene Schreibweisen. Bei ${num(good)} Nennungen ist die Lesung des Nachnamens gestützt.`;
  get("gain-bar").replaceChildren(...rows.map(([t,n,c])=>{
    const bar=el("span");bar.style.width=(100*n/all)+"%";bar.style.background=c;
    return bar;
  }));
  get("gain-list").replaceChildren(...rows.map(([t,n,c])=>{
    const row=el("div"),icon=el("i");icon.style.background=c;
    row.append(icon,el("span",t),el("b",num(n)),el("span",pct(n,all)));
    return row;
  }));
  get("gain-note").textContent=(idx?`Bei ${num(change)} dieser ${num(one)} Nennungen war die Region vor dem zusätzlichen Quellenvergleich offen. `:"")+`Die Zählung bezieht sich auf Namensformen. Mehrere Patente einer Person können mehrfach vorkommen.`;
}
function displayChanges(){
  showGains(revisions?.[whole?0:year]);
  const p=get("data-changes");
  const button=get("detail-chart");
  button.href=comparing(["english","scottish","irish","welsh"]);
  if(!adjusted||!revisions||rg()==="old"||rg()==="breit"){p.hidden=true;return}
  p.hidden=false;
  const [before,after,before2,after2,plus,plus2,ling]=revisions[whole?0:year];
  const pattern=rg()==="dest";
  const open=pattern?after2:after,prev=pattern?before2:before,added=pattern?plus2:plus;
  const txt=pattern?"inklusive Schreibmustern":"mit erweiterten Belegen";
  p.replaceChildren(el("b",title()+" · Quellenabgleich im gesamten Namensbestand. "),
    `${num(ling)} Nennungen erhielten einen ersten Sprachhinweis. Regional offen bleiben ${txt} ${num(open)} von ${num(slot().s)} auswertbaren Nennungen (${pct(open,slot().s)}). Vor dem zusätzlichen Quellenabgleich waren es ${num(prev)}. ${num(added)} dieser Fälle lassen sich jetzt einer einzelnen Region zuordnen.`);
}
// The text indexes use raw scan leaves. BookReader skips covers and loose sheets.
const bookOffsets={"bardsley":[[1,1]],"harrison":[],"barber":[[1,1]],"lower":[[1,1],[13,3],[16,5],[74,7],[128,9],[156,11],[224,13],[326,15],[362,17],[396,19],[454,21]],"heintze":[[1,1]],"woulfe":[[1,1]]};
function bookPage(tag,leaf){
  let offset=0;
  for(const [first,skip] of bookOffsets[tag]||[]){
    if(leaf<first)break;
    offset=skip;
  }
  return leaf-offset;
}
function proofLink(tag,t,value,meta){
  const word=String(value),encoded=encodeURIComponent(word.replaceAll(" ","_"));
  const lang=meta.labels[t]||t;
  if(meta.books[tag]){
    const page=bookPage(tag,Number(word));
    return [meta.books[tag][0]+" · Scan "+(page+1),"https://archive.org/details/"+meta.books[tag][1]+"/page/n"+page+"/mode/1up"];
  }
  if(tag==="primary")return ["Einzelnachweis · "+lang,word];
  if(tag==="cat")return ["Wikipedia · "+lang+" · "+word,"https://en.wikipedia.org/wiki/"+encoded];
  if(tag==="wiktr")return ["Wiktionary · "+lang,"https://en.wiktionary.org/w/index.php?oldid="+encoded];
  if(tag==="wd")return ["Wikidata · "+lang,"https://www.wikidata.org/wiki/"+(word.startsWith("L")?"Lexeme:":"")+encoded];
  if(tag==="gaois")return ["Gaois · "+word,"https://www.gaois.ie/en/surnames/info"];
  if(tag==="jmd")return ["JMnedict · "+word,"https://www.edrdg.org/enamdict/enamdict_doc.html"];
  if(tag==="ced")return ["CC-CEDICT · "+word,"https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=0&wdqb="+encoded];
  if(["enr","enu","enk","dew","rom","frw","rux"].includes(tag)){
    const ed=tag==="dew"?"de":tag==="frw"||tag==="rux"?"fr":"en";
    return ["Wiktionary ("+ed+") · "+lang+" · "+word,"https://"+ed+".wiktionary.org/wiki/"+encoded];
  }
}
async function detailProfile(body,k,info,group){
  const box=el("div",undefined,"rg-profile");
  body.append(box);
  const [,ext,dest,fine,opts,proof]=info;
  const label=t=>data.labels.worlds[t];
  box.append(el("h3","Regionalprüfung"),el("p","Erweiterte Belege · "+label(ext)+(dest!==ext?"\nMit Schreibmustern · "+label(dest):"")));
  try{
    detailRefs??=file("detail/quellen.json");
    const refs=await detailRefs;
    const desc=t=>refs.labels[t]||t;
    const links=new Map();
    const add=(name,url)=>{if(url&&!links.has(url))links.set(url,name)};
    if(fine&&fine!==group)box.append(el("p","Genauerer Sprachhinweis · "+desc(fine)));
    const alt=opts.filter(t=>t!==fine&&t!==group);
    if(alt.length)box.append(el("p","Weitere oder alternative Lesarten · "+alt.map(desc).join(", ")+". Die Belege können auch den Sprachgebrauch beschreiben."));
    if(proof.some(([s])=>s==="manual"||s==="qa"||s==="recheck")){
      handRefs??=file("detail/manuell.bin");
      const check=(await handRefs)[k];
      if(check){
        box.append(el("p",check[0]));
        for(const u of check[1])add(new URL(u).hostname.replace(/^www\./,"")+" ↗",u);
      }
    }
    const broad=review.names[k];
    if(broad?.include&&info[0]==="multi"&&proof.some(([s])=>s==="recheck")){
      box.append(el("p","In der engen Einteilung bleibt diese Schreibweise mehrdeutig. Die weite Einteilung zählt sie zum englischen Sprachraum. Dafür wurde auch die Häufigkeit in Großbritannien geprüft."));
      if(broad.rank)add("Großbritannien 1881 · Rang "+broad.rank+" ↗","https://surnames.fpgenealogy.co.uk/name/"+encodeURIComponent(k));
    }
    for(const [src,t,val] of proof){
      if(src==="pattern"){box.append(el("p","Schreibmuster · "+val));continue}
      if(src==="variant"){box.append(el("p","Ähnliche Form mit abweichenden Akzenten oder Trennzeichen · "+cap(val)));continue}
      const item=proofLink(src,t,val,refs);
      if(item)add(...item);
    }
    if(links.size){
      const p=el("p",undefined,"muted");
      for(const [url,name] of links){
        const a=link(name,url);
        a.target="_blank";a.rel="noopener";
        if(p.childNodes.length)p.append(" · ");
        p.append(a);
      }
      box.append(p);
    }
    const keys=[...new Set([fine||group,...alt].filter(t=>t&&!["multi","open"].includes(t)))];
    if(keys.length)box.append(link((keys.length>1?"Lesarten in 3D vergleichen":"Gruppe im Zeitverlauf ansehen")+(keys.length>5?" · erste fünf":"")+" ↗",comparing(keys,!!alt.length)));
  }catch(e){box.append(el("p","Zusatzquellen konnten nicht geladen werden."));console.error(e)}
}

async function regionalProfile(body,k,rank,initial){
  const box=el("div",undefined,"rg-profile");
  body.append(box);
  try{
    const pack=await file("regionen/e"+Math.min(10,Math.floor((rank-1)/50000))+".bin");
    const base=initial||"open";
    const [more,model,method,ref]=pack[rank]||[base,base,"same",null];
    const label=a=>data.labels.worlds[a];
    const why={
      same:base==="open"?"Kein ausreichender Beleg für eine Region.":"Die regionale Einteilung bleibt in allen drei Varianten gleich.",
      anglo:"Die weite englische Lesart liefert den regionalen Hinweis.",
      branch:"Die konkret benannten Sprachräume liegen in derselben Region. Weitere Lesarten bleiben möglich.",
      also:"Eine regional eingrenzbare Lesart steht neben einer gebietsübergreifenden Alternative.",
      book:"Eine Wörterbuchlesart stützt diese Zuordnung. Andere Herleitungen sind möglich.",
      crossbook:"Das Wörterbuch führt mehrere regionale Lesarten.",
      kaikki:"Wörterbuchhinweis oder Umschrift · "+ref?.replace("|"," · "),
      usage:"Sprachgebrauch im Wörterbuch · "+ref?.replace("|"," · "),
      pattern:"Namensanfang oder Endung „"+ref+"“.",
      suffix:"Form ohne Generationszusatz · "+ref,
      accent:"Mögliche Zeichenvariante von "+ref,
      double:"Zwei Bestandteile mit demselben regionalen Hinweis · "+ref,
      jvar:"Mögliche Variante einer japanischen Umschrift · "+ref,
      slavic:"Slawische Endung und mögliche russische Umschrift · "+ref,
      nl:"Niederländischer Namenszusatz mit Registerbeleg von 1947.",
      bardsley:"Möglicher Stichworttreffer bei Bardsley · Scan "+ref,
      conflict:"Die ergänzenden Hinweise widersprechen sich.",
      flag:"Die Erfassung des Nachnamens ist fraglich.",
      unusual:"Schreibung oder Trennzeichen erfordern eine Einzelprüfung.",
      short:"Die Form ist für eine Zuordnung über Schreibmuster zu kurz.",
      weak:"Schreibmuster und Datengrundlage reichen für eine Zuordnung nicht aus."
    };
    box.append(el("h3","Regionalprüfung"),el("p","Erweiterte Belege · "+label(more)+(model!==more?"\nMit Schreibmustern · "+label(model):"")),el("p",why[method],"muted"));
    if(method==="book"||method==="crossbook"){
      const url=["saxena","krishnamurthy"].includes(k)?"https://www.familysearch.org/en/surname?surname="+k:k==="raghavan"?"https://en.wiktionary.org/wiki/Raghavan":"https://en.geneanet.org/surnames/"+encodeURIComponent(k.toUpperCase());
      box.append(link("Namenseintrag ↗",url));
    }
    if(["kaikki","usage"].includes(method))box.append(link("Wiktionary ↗","https://en.wiktionary.org/wiki/"+encodeURIComponent(ref.split("|").at(-1))));
    if(method==="slavic")box.append(link("Liste der Umschriften ↗","https://huggingface.co/datasets/rustemgareev/russian-surnames"));
  }catch{box.textContent="Die regionale Prüfung konnte nicht geladen werden."}
}
function counts(tag){
  if(tag==="worlds")return regionalData()[rg()];
  const values={...slot()[tag][limit()]};
  const {delta}=additions();
  if(tag==="spaces"&&delta){
    values.british=(values.british||0)+delta;
    values.multi-=delta;
    if(!values.multi)delete values.multi;
  }
  return values;
}
function explainRule(tag){
  showRegions(tag);
  const {more,thomas,delta}=additions(),base=slot().spaces[limit()].british||0;
  const [, , ,hint,multi]=slot().sums[limit()];
  const unit=n=>num(n)+" ("+pct(n,full?slot().n:hint-multi+n-base)+")";
  const test=rule()==="test"?` · Mit Thomas ${unit(base+more+thomas)}`:"";
  get("eng-result").textContent=`Englischer Sprachraum · Anteile ${full?"an allen Nennungen":"jeweils bei zugeordneten Namen"} · Eng ${unit(base)} · Weit ${unit(base+more)}${test}. ${num(delta)} Nennungen wechseln aus „Mehrere Namensräume“.${thomas?" Auf Thomas entfallen "+num(thomas)+" Nennungen.":""}`;
  get("review-names").disabled=!(more+(rule()==="test"?thomas:0));
  get("eng-notes").hidden=tag==="worlds";
}
async function groupRows(y,wide){
  const original=file("g"+Math.floor(y/10)+".bin");
  if(wide&&!extraRows)extraRows=file("englisch.bin").catch(e=>{extraRows=null;throw e});
  const [a,b]=await Promise.all([original,wide?extraRows:null]);
  const all=b?[...a[y],...b[y]].sort((i,j)=>i[3]-j[3]):a[y];
  return all.filter(r=>limit()==="alle"||r[2]<=Number(limit()));
}
async function updatedRows(y) {
  const part=Math.floor(y/10);
  if(!yearCache.has(part))yearCache.set(part,file(root+"h"+part+".bin").catch(e=>{yearCache.delete(part);throw e}));
  return (await yearCache.get(part))[y]||[];
}
function sync(){
  get("to-map").href="/erfinder/weltkarte"+(whole?"":"?jahr="+year);
  query.searchParams.set("jahr",whole?"alle":year);
  query.searchParams.set("liste",limit());
  if(get("level").value==="worlds")query.searchParams.set("region","1");
  else query.searchParams.delete("region");
  if(rule()==="weit")query.searchParams.delete("einteilung");
  else query.searchParams.set("einteilung",rule());
  query.searchParams.set("stufe",rg());
  query.hash=location.hash;
  if(query.href===location.href){clearTimeout(sync.timer);sync.timer=null;return}
  // A continuous scrub can generate more history changes than mobile browsers permit.
  if(get("playback").getAttribute("aria-pressed")==="true"||document.querySelector(".plot:active,input[type=range]:active")){
    clearTimeout(sync.timer);
    sync.timer=setTimeout(sync,350);
    return;
  }
  clearTimeout(sync.timer);
  sync.timer=null;
  history.replaceState(null,"",query);
}
function plot(parent,lines,max=1,selected=0){
  const width=Math.max(240,parent.clientWidth),height=parent.id==="trend"?174:124;
  const svg=(tag,attrs,text)=>{
    const e=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [a,v] of Object.entries(attrs))e.setAttribute(a,v);
    if(text!==undefined)e.textContent=text;
    return e;
  };
  const graph=svg("svg",{viewBox:`0 0 ${width} ${height}`,width:"100%",height,role:"img","aria-label":parent.id==="trend"?"Nennungsanteile je Jahr ab 1837":"Nennungen dieser Schreibweise pro Jahr ab 1837"});
  const x=y=>43+(width-64)*(y-years[0])/(years.at(-1)-years[0]),py=v=>height-24-(height-37)*v/max;
  for(const p of [0,.5,1]){
    graph.append(svg("line",{x1:43,x2:width-21,y1:py(max*p),y2:py(max*p),stroke:"#514b40"}));
    graph.append(svg("text",{x:37,y:py(max*p)+4,"text-anchor":"end"},parent.id==="trend"?pct(p,1):num(Math.round(max*p))));
  }
  for(const y of width>510?[1837,1870,1900,1930,1960,1990,2025]:[1837,1900,1960,2025]){
    graph.append(svg("text",{x:x(y),y:height-4,"text-anchor":"middle"},y));
  }
  for(const [color,f,dashed] of lines){
    const points=years.map(y=>[x(y),py(f(y))].join(",")).join(" ");
    graph.append(svg("polyline",{fill:"none",points,stroke:color,"stroke-width":2,"stroke-linejoin":"round","stroke-dasharray":dashed?"4 5":"none"}));
  }
  if(selected)graph.append(svg("line",{x1:x(selected),x2:x(selected),y1:3,y2:height-24,stroke:"#fff3d4"}));
  parent.replaceChildren(graph);
}
function draw(){
  plot(get("trend"),[...(adjusted?[["#e39577",y=>original[y].s/original[y].n,true]]:[]),["#a29c91",y=>data.years[y].s/data.years[y].n],["#8fb9df",y=>data.years[y].sums[limit()][1]/data.years[y].n],["#e5bf7c",y=>data.years[y].sums[limit()][3]/data.years[y].n]],1,whole?0:year);
}
function figures(){
  showRepair(whole?0:year);
  const selection={whole,year,limit:limit(),stage:rg(),full,tab:view};
  catalog.prepare(selection);
  families.update(selection);
  if(full)query.searchParams.set("offen","1");
  else query.searchParams.delete("offen");
  for(const id of ["world-show","group-show"]){
    const button=get(id);
    button.setAttribute("aria-pressed",String(full));
    button.textContent=full?"Nur zugeordnete anzeigen":"Offene Fälle einblenden";
  }
  worlds.update(selection);
  inspection?.update(selection);
  displayChanges();
  const v=slot(),[f,c,s,l,m,u,flag,lex,known]=v.sums[limit()];
  const rows=[
    [title()+" · Nennungen",num(v.n),num(v.d)+" Originaldokumente"],
    ["Nachname auswertbar",pct(v.s,v.n),num(v.s)+" Nennungen"],
    ["In der Liste",pct(c,v.n),num(f)+" Schreibweisen"],
    ["Mit Sprachhinweis",pct(l,v.n),num(known)+" Schreibweisen"]
  ];
  get("figures").replaceChildren(...rows.map(([t,value,sub])=>{
    const col=el("div");col.append(el("span",t),el("strong",value),el("small",sub));return col;
  }));
  get("comparison").textContent=`${num(c)} Nennungen in der Liste entsprechen ${pct(c,v.s)} der auswertbaren Nachnamen. Für ${num(l)} gibt es einen Sprachhinweis. Die Kurven beziehen sich auf alle Nennungen. Die letzten drei Jahre sind lückenhaft.`;
  const table=get("breakdown");
  table.replaceChildren();
  for(const k of ["1000","50000","500000","alle","je1000","je50000","je500000"]){
    if(!v.sums[k])continue;
    const a=v.sums[k],r=el("div");
    r.append(el("strong",listName(k)),el("span",num(a[0])+" Formen"),el("span",pct(a[1],v.n)+" erfasst"),el("span",pct(a[3],v.n)+" mit Hinweis"));
    table.append(r);
  }
  get("old").hidden=adjusted;
  if(!adjusted)get("old").textContent=`Das bisherige Wörterbuch deckt ${pct(v.m,v.n)} ab, der erweiterte Abgleich über alle Schreibweisen ${pct(v.sums.alle[3],v.n)}. Davon beruhen ${num(v.sums.alle[7])} Nennungen allein auf Sprachgebrauch, Entsprechungen oder Umschriften. Die größere Reichweite bringt zusätzliche Unsicherheit mit sich.`;
  get("older").href="/erfinder/herkunft?basis=names&jahr="+year+"&fenster=1#audit-info";
  const tag=get("level").value;
  explainRule(tag);
  get("link-1905").hidden=whole||year!==1905;
  if(view!=="familien")catalog.render();
  draw();
  sync();
}
async function openGroup(tag,k){
  const y=whole?0:year,id=++req;
  const dialog=get("detail"),body=get("body");
  const audit=k==="audit";
  get("name-title").textContent=audit?"Zusätzliche englische Schreibweisen":tag==="spaces"?nameLabel(k):data.labels[tag][k];
  body.textContent="Nachnamen werden geladen …";
  dialog.showModal();
  dialog.scrollTop=0;
  try{
    const broad=tag==="worlds"&&rg()==="breit";
    const rows=broad?await inspection.group(y,limit(),k):adjusted?(await updatedRows(y)).filter(r=>limit()==="alle"||r[2]<=Number(limit())):tag==="worlds"?(await file("regionen/r"+Math.floor(y/10)+".bin"))[y].filter(r=>limit()==="alle"||r[2]<=Number(limit())):await groupRows(y,audit||rule()!=="eng");
    if(id!==req)return;
    const matches=broad?rows:audit?rows.filter(r=>r[4]==="multi"&&included(r[0])):rows.filter(r=>(tag==="spaces"?chosen(r[0],r[4]):r[{old:4,extended:5,dest:6}[rg()]+Number(adjusted)])===k).slice(0,100);
    const total=audit?additions().more+(rule()==="test"?additions().thomas:0):counts(tag)[k];
    const count=matches.reduce((s,r)=>s+r[1],0);
    body.replaceChildren(el("p",title()+" · "+listName(limit())+" · "+num(total)+" Nennungen","eyebrow"),
      el("p",audit?`${matches.length} Schreibweisen in der Auswahl. Ein Klick öffnet die Begründung und die Belege.${rule()==="eng"?" In der engen Ansicht bleiben diese Namen mehrdeutig.":""}`:`Die ${matches.length} häufigsten Schreibweisen decken ${pct(count,total)} der Gruppe ab. Rechts steht der Anteil innerhalb der Gruppe.`));
    if(broad)body.append(el("p","Breite Schätzung · Die Regionalwerte enthalten sprachliche Näherungen und statistische Vorschläge. Einzelprofile zeigen die bisherigen Belege zur Schreibweise.","muted"));
    if(tag==="worlds"&&inspection&&["open","multi","transregional"].includes(k)){
      const jump=el("button","Einzelcheck der früheren Gruppe mit Quellen und Sprachfiltern →","inspect-group");
      jump.type="button";
      jump.onclick=()=>{dialog.close();inspection.openRound(k)};
      body.append(jump);
    }
    if(tag==="worlds"&&k==="open"){
      if(y===1905)body.append(link("Ursprüngliche Prüfliste 1905 · Die 100 häufigsten offenen Formen aus „Inkl. Schreibmuster“ ↗","/erfinder/pruefung-1905.html"));
      const supported=regional.openSupported[y][limit()][rg()]||0;
      body.append(el("p",num(supported)+" Nennungen haben einen gestützten Nachnamen. Bei den übrigen "+num(total-supported)+" ist die Erfassung unsicher. Darunter können Lesefehler sein.","muted"));
    }
    const list=el("div",undefined,"group-detail");
    for(const [i,[k,n,r,yr]] of matches.entries()){
      const available=broad?matches[i][8]:adjusted?matches[i][12]||(y>0&&yr<=1000):r<=500000||yr<=1000;
      const line=el(available?"button":"div");
      if(available)line.onclick=()=>openName(k);
      line.append(el("span",i+1),el("span",cap(k)+(available?" ↗":"")),el("span",num(n)),el("span",pct(n,total)));
      list.append(line);
    }
    body.append(list);
  }catch(e){body.textContent="Die Gruppenliste konnte nicht geladen werden.";console.error(e)}
}

function renderRows(){
  const start=page*size;
  const box=get("rows"),toggle=get("rank-more");
  const detailed=toggle.getAttribute("aria-pressed")==="true";
  toggle.textContent=detailed?"Zur kompakten Rangliste −":"Weitere Kennzahlen +";
  box.classList.toggle("compact",!detailed);
  get("rank-scope").textContent=detailed?"Ein Klick auf einen Nachnamen öffnet die Jahreskurve.":"Anteil an allen "+num(slot().n)+" Patentnennungen"+(whole?" von 1617 bis 2025.":" im Jahr "+year+".");
  const scale=Math.max(1,...items.map(r=>r.n));
  box.replaceChildren();
  const head=el("div",undefined,"result labels");
  const columns=detailed?["Rang","Nachname","Nennungen",whole?"US-Kennungen":adjusted?"Ausgangsrang":"Gesamtrang","Stärkster Vollname",whole?"US-Faktor":"Gestützt"]:["Rang","Nachname","","Nennungen","Anteil"];
  for(const text of columns)head.append(el("span",text));
  box.append(head);
  for(const r of filtered.slice(start,start+size)){
    const b=el("button",undefined,"result");b.type="button";b.setAttribute("aria-controls","family-focus");
    const label=el("span",cap(r.name));
    label.append(el("small",r.stage==="flag"?"Prüffall":nameLabel(chosen(r.name,r.g))));
    const bar=el("span",null,"rail");
    if(!detailed){
      const fill=el("i");
      fill.style.transform="scaleX("+(r.n/scale)+")";
      bar.setAttribute("aria-hidden","true");
      bar.append(fill);
      b.setAttribute("aria-label","Rang "+num(r.rank)+", "+cap(r.name)+", "+num(r.n)+" Nennungen, "+pct(r.n,slot().n)+". Jahreskurve anzeigen");
    }
    const parts=detailed?[num(r.rank),label,num(r.n),whole?num(r.us):r.r>2000000?"neu":num(r.r),pct(r.peak,r.n),whole?(r.factor!==null?dec.format(r.factor)+"×":"–"):pct(r.s,r.n)]:[num(r.rank),label,bar,num(r.n),pct(r.n,slot().n)];
    parts.forEach((v,i)=>{
      const cell=typeof v==="string"?el("span",v):v;
      cell.dataset.title=head.children[i].textContent;
      if(detailed&&i===4&&r.peak/r.n>=.25)cell.className="alert";
      b.append(cell);
    });
    b.onclick=()=>families.choose(r.name,true);
    box.append(b);
  }
  get("back").disabled=!page;
  get("next").disabled=start+size>=filtered.length;
  get("position").textContent=filtered.length?`${num(start+1)}–${num(Math.min(filtered.length,start+size))} von ${num(filtered.length)}`:"Keine Treffer";
}
function filter(){
  page=0;
  const term=key(get("filter").value),sort=get("sort").value,ev=get("evidence").value;
  if(["factor","people","support","peak"].includes(sort))get("rank-more").setAttribute("aria-pressed","true");
  filtered=items.filter(r=>{
    const g=chosen(r.name,r.g);
    const matches=ev==="all"||ev==="none"&&!g||ev==="multi"&&g==="multi"||ev==="single"&&g&&g!=="multi"||ev==="moved"&&r.g==="multi"&&included(r.name);
    return r.name.includes(term)&&matches&&(sort!=="factor"||r.factor!==null&&r.normal>=100);
  });
  const score=r=>({rank:-r.rank,peak:r.peak/r.n,support:1-r.s/r.n,people:r.us,factor:r.factor})[sort];
  filtered.sort((a,b)=>score(b)-score(a)||a.rank-b.rank);
  renderRows();
}
async function setPeriod(aggregate,y){
  whole=aggregate;
  year=Math.min(years.at(-1),Math.max(years[0],Math.round(y)));
  get("slider").value=get("year").value=year;
  get("yearbox").hidden=whole;
  get("annual").setAttribute("aria-pressed",!whole);
  get("total").setAttribute("aria-pressed",whole);
  get("slider").style.opacity=whole?".6":"1";
  for(const opt of get("sort").options)if(["people","factor"].includes(opt.value))opt.disabled=!whole;
  if(!whole&&get("sort").selectedOptions[0].disabled)get("sort").value="rank";
  figures();
  const curr=++token;
  if(view!=="familien")return;
  get("rank-title").textContent=whole?"Die 1.000 häufigsten Nachnamen":"Die Top 1.000 von "+year;
  get("rows").setAttribute("aria-busy","true");
  get("rank-text").textContent=(whole?"Feste Auswahl der ursprünglichen Gesamtprofile ohne markierte Prüffälle, nach Nennungen im gewählten Datenstand sortiert. US-Kennungen zählen die genaue Schreibweise. Der Faktor vergleicht die normalisierte Schreibweise mit dem US-Zensus 2020.":"Ränge innerhalb dieses Jahres, unabhängig von der oben gewählten Gesamtliste. Gestützt ist ein Nachname aus einem eigenen Feld, einer kuratierten Angabe oder einer Aufteilung am Komma. Bei der Bereinigung kommen Registerabgleich und Einzelprüfung hinzu.")+" Der stärkste Vollname zeigt, welcher Anteil auf dieselbe Namensform entfällt. Eine Zeile öffnet das Profil.";
  try{
    if(adjusted&&!whole){
      const selected=await updatedRows(year);
      if(curr!==token)return;
      items=selected.slice(0,1000).map(([name,n,r,rank,g,,,,s,stage,forms,peak])=>({name,n,s,r,g,stage,forms,peak,rank}));
    }else if(whole)items=people.map(r=>({name:r[0],r:r[1],rank:r[7],n:r[2],s:r[3],stage:r[4],g:r[5],us:r[8],peak:r[17],normal:r[21],factor:r[20]?r[21]*data.jobs[0]/(r[20]*data.jobs[1]):null}));
    else {
      const fileId=Math.floor(year/10);
      if(!yearCache.has(fileId))yearCache.set(fileId,file("y"+fileId+".bin").catch(e=>{yearCache.delete(fileId);throw e}));
      const part=await yearCache.get(fileId);
      if(curr!==token)return;
      items=part[year].map(([name,n,s,r,g,stage,forms,peak],i)=>({name,n,s,r,g,stage,forms,peak,rank:i+1}));
    }
    if(!whole&&(year>=2023||items.length<1000))get("rank-title").textContent=num(items.length)+" Nachnamen · "+year+(year>=2023?" (lückenhaft)":"");
    filter();
  }catch(e){if(token===curr)get("rows").textContent="Die Rangliste ist gerade nicht verfügbar. Bitte lade die Seite erneut.";console.error(e)}
  finally{if(token===curr)get("rows").removeAttribute("aria-busy")}
}
function appendValues(body,pairs){
  const dl=el("dl");
  for(const [k,v] of pairs)dl.append(el("dt",k),el("dd",v));
  body.append(dl);
}
function citations(body,k,source,regs){
  const ul=el("ul");
  function cite(t,href){const li=el("li");li.append(link(t,href));ul.append(li)}
  for(const [name,url] of source.b||[])cite(name,url);
  if(source.f)cite(source.f[1],source.f[0]);
  if(source.d)cite("Wikidata · "+source.d[0]+" · "+source.d[1].join(", "),"https://www.wikidata.org/wiki/"+source.d[0]);
  if(source.w)cite("Wiktionary · "+(source.w[1].length?source.w[1].join(", "):"Eintrag ohne verwendete Herleitung"),"https://en.wiktionary.org/w/index.php?oldid="+source.w[0]);
  if(source.j)cite("EDRDG · JMnedict "+source.j[0]+(source.j[1]?" · "+source.j[1]:"")+" · Umschrift"+(!source.j[1]||k.length<4?" (nicht gewertet)":""),"https://www.edrdg.org/enamdict/enamdict_doc.html");
  if(source.c)cite("CC-CEDICT · "+source.c+" · Umschrift","https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=0&wdqb="+encodeURIComponent(source.c));
  if(source.g)cite("Gaois · "+source.g,"https://www.gaois.ie/en/surnames/info");
  if(ul.children.length)body.append(el("h3",adjusted&&source&&body.querySelector(".rg-profile")?"Weitere Quellen aus dem Ausgangsbestand":"Namensquellen"),ul);
  if(regs){
    const details=el("details",undefined,"checks");
    details.append(el("summary","Registerbelege für die Schreibweise"));
    for(const code of regs.split(" ")){
      const reg=data.registers[code];const p=el("p");p.append(link(reg.name,reg.url));details.append(p);
    }
    body.append(details);
  }
}
function profile(k,row){
  const [rank,n,s,stage,g,region,regs,us,grants,peak,early,late,sequence,source,extra]=row;
  const body=get("body");
  const values=new Map();
  let t=1616;
  for(let i=0;i<sequence.length;i+=2){t+=sequence[i];values.set(t,sequence[i+1])}
  const [best,amount]=[...values].sort((a,b)=>b[1]-a[1])[0];
  body.replaceChildren(el("p",(rank?(adjusted?"Ausgangsrang ":"Gesamtrang ")+num(rank):"Neue Jahresliste")+" · "+num(n)+" Nennungen · "+num(values.size)+" Jahre","eyebrow"));
  if(view!=="familien"){
    const see=el("button","Im Reiter Familien ansehen →","inspect-group");
    see.type="button";
    see.onclick=()=>{
      get("detail").close();
      families.choose(k);
      activate("familien",true);
    };
    body.append(see);
  }
  body.append(el("h3",nameLabel(chosen(k,g))),el("p",grade(stage)+(region?" · Weltregion der engen Ansicht · "+data.labels.worlds[region]:"")+". Die Zuordnung gilt für die Schreibweise."));
  if(inspection){
    const result=el("section",undefined,"profile-inspection");
    result.hidden=true;
    body.append(result);
    inspection.profileHint(k,result);
  }
  const note=review.names[k];
  if(note&&g==="multi"&&!row[15]?.[5]?.some(v=>v[0]==="recheck")){
    const why=note.include?"Eng gefasst bleibt der Name mehrdeutig. Die weite Ansicht zählt ihn zum englischen Sprachraum.":k==="thomas"?"Nur die Testansicht zählt Thomas zum englischen Sprachraum.":"Diese Schreibweise bleibt auch in der weiten Ansicht mehrdeutig.";
    body.append(el("p",note.note+" "+why));
    const links=el("p");
    links.append(link("Dictionary of American Family Names ↗","https://en.geneanet.org/surnames/"+encodeURIComponent(k.toUpperCase())));
    if(note.rank)links.append(" · ",link("Großbritannien 1881 · Rang "+note.rank+" ↗","https://surnames.fpgenealogy.co.uk/name/"+encodeURIComponent(k)));
    body.append(links);
  }
  if(row[15]&&adjusted)detailProfile(body,k,row[15],chosen(k,g));
  else if(rank)regionalProfile(body,k,rank,region);
  const chart=el("div",undefined,"smallchart");
  body.append(chart);
  plot(chart,[["#ddbc7c",y=>values.get(y)||0]],Math.max(1,...years.map(y=>values.get(y)||0)),whole?0:year);
  const stats=[["Erster und letzter Eintrag",sequence[0]+1616+"–"+t],["Höchststand",num(amount)+" im Jahr "+best],["Gestützt",pct(s,n)]];
  if(!whole)stats.unshift(["Nennungen "+year,num(values.get(year)||0)]);
  if(extra&&!adjusted){
    stats.push(["Vollnamensformen",num(extra[0][0])],["Häufigster Vollname",num(extra[0][1])+" · "+pct(extra[0][1],n)]);
  }
  appendValues(body,stats);
  const history=el("details",undefined,"checks");history.append(el("summary","Jahreswerte dieser Schreibweise"));
  const grid=el("div",undefined,"annual-values");
  for(const [y,v] of values)grid.append(el("span",y+" · "+num(v)));
  history.append(grid);body.append(history);
  if(!rank)return;
  body.append(el("h3","US-Erteilungen 1976–2024"));
  if(us){
    appendValues(body,[["Erfinderkennungen",num(us)],["Erste Erteilung vor 2000",num(early)],["Ab 2000",num(late)],["Nennungen dieser Kennungen",num(grants)],["Stärkste einzelne Kennung",num(peak)+" · "+pct(peak,grants)]]);
    if(peak/grants>=.25)body.append(el("p","Eine einzige Kennung vereint mindestens ein Viertel dieser Nennungen. Die Patentzahl kann die Zahl unterschiedlicher Erfinder stark überzeichnen.","alert"));
  }else body.append(el("p","Keine Kennung mit dieser bevorzugten Schreibweise."));
  if(extra&&extra[1][2]>0){
    const a=extra[1];
    body.append(el("h3","Vier Stichproben · US-Zensus 2020"),el("p","Vergleich nach Normalisierung auf A–Z. Die Stichproben sind international unterschiedlich zusammengesetzt."));
    appendValues(body,[["Erfinder",1],["Wissenschaft",4],["CEOs",2],["Literatur",3]].map(([f,i])=>[f,num(a[i+2])+" · "+dec.format(a[i+2]*data.jobs[0]/(data.jobs[i]*a[2]))+"×"+(a[i+2]<5?" · kleine Zahl":"")]));
  }
  if(stage!=="flag"&&/^[a-zA-ZÀ-ž' -]+$/.test(k))body.append(link("Zur Suche im Berufsvergleich ↗","/erfinder/berufsvergleich?name="+encodeURIComponent(k)));
  citations(body,k,source,regs);
  body.append(el("p","Ein gemeinsamer Nachname belegt keine Verwandtschaft. Die Kurve zeigt Nennungen für Jahrgänge ab 100 Dokumenten.","muted"));
}
async function readProfile(k){
  const i=data.bounds.findIndex(([lo,hi])=>lo<=k&&k<=hi);
  if(i!==-1&&lastPart?.i!==i){
    const records=await file("n"+i+".bin");
    lastPart={i,records};
  }
  let row=i===-1?null:lastPart.records[k];
  if(adjusted&&(!row||!Object.hasOwn(lastPart?.records||{},k))){
    rare??=await file(root+"neu.bin");
    row=Object.hasOwn(rare,k)?rare[k]:null;
  }
  if(!Array.isArray(row))return null;
  if(adjusted&&row[0]){
    const part=Math.min(20,Math.floor((row[0]-1)/25000));
    if(profileCache?.part!==part){
      const [records,sources]=await Promise.all([file(root+"e"+part+".bin"),file("detail/q"+part+".bin")]);
      profileCache={part,records,sources};
    }
    const assignment=profileCache.sources[row[0]];
    if(assignment){
      row=[...row];
      row[15]=assignment;
      if(!row[4]&&!assignment[0]&&assignment[1]!=="open")row[3]="reginfo";
      if(assignment[0]&&(!row[4]||assignment[5].some(v=>v[0]==='recheck'))){
        row[4]=assignment[0];
        row[3]=assignment[5].some(v=>v[0]==="manual"||v[0]==="qa"||v[0]==="recheck")?"hand":"detail";
      }
    }
    const update=profileCache.records[row[0]];
    if(update){
      if(!update[0])return [];
      row=[...row];
      [row[1],row[2],row[12]]=update;
    }
  }
  return row;
}
async function openName(input){
  const k=key(input),id=++req;
  const dialog=get("detail");
  get("name-title").textContent=cap(k);
  get("body").textContent="Profil wird geladen …";
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  try{
    const row=await readProfile(k);
    if(id!==req)return;
    if(!row||!row[1]){
      get("body").textContent=row?"Für diese Schreibweise verbleibt im gewählten Datenstand keine Nennung.":"Kein exakter Treffer in den Top 500.000 oder den jährlichen Top 1.000. Akzente und Leerzeichen zählen mit.";
      return;
    }
    profile(k,row);
    query.searchParams.set("name",k);sync();
  }catch(e){get("body").textContent="Profil konnte nicht geladen werden. Bitte erneut versuchen.";console.error(e)}
}
let view,catalog,families;
const tabs=[...get("atlas-tabs").querySelectorAll("[role=tab]")];
function firstTab(){
  const requested=query.searchParams.get("ansicht");
  if(location.hash==="#rang")return "familien";
  if(location.hash==="#world-over-time")return "zeitreihe";
  if(tabs.some(t=>t.dataset.tab===requested))return requested;
  if(query.searchParams.has("familie"))return "familien";
  return query.searchParams.has("verlauf")||Number(query.searchParams.get("jahr"))?"zeitreihe":"uebersicht";
}
function activate(next,scroll=false,initial=false,jump){
  worlds.graph.stop();
  view=next;
  get("zeit").hidden=get("atlas-setup").hidden=view==="familien";
  get("overview").hidden=view!=="uebersicht";
  get("world-over-time").hidden=view!=="zeitreihe";
  get("rang").hidden=view!=="familien";
  document.body.dataset.view=view;
  for(const tab of tabs){
    const active=tab.dataset.tab===view;
    tab.setAttribute("aria-selected",String(active));
    tab.tabIndex=active?0:-1;
  }
  query.searchParams.set("ansicht",view);
  if(!initial&&location.hash)history.replaceState(null,"",location.pathname+location.search);
  const during=initial?query.searchParams.get("jahr"):null;
  const all=view==="uebersicht"||view==="familien"&&(initial?!Number(during):whole);
  const result=setPeriod(all,initial?Number(during)||2022:jump??year);
  if(scroll)get("atlas-nav").scrollIntoView({block:"start"});
  return result;
}
function bindTabs(){
  for(const [i,t] of tabs.entries()){
    t.onclick=()=>activate(t.dataset.tab);
    t.onkeydown=e=>{
      const to={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key];
      if(to===undefined)return;
      e.preventDefault();
      const node=tabs[(to+tabs.length)%tabs.length];
      node.focus({preventScroll:true});
      node.click();
    };
  }
}
function followAnchor(){
  const target=get(location.hash.slice(1));
  if(!target||target.closest("dialog"))return;
  if(target.closest("#rang")&&view!=="familien")activate("familien",false,true);
  else if(target.closest("#zeit")&&view==="familien")activate("uebersicht",false,true);
  for(let node=target;node;node=node.parentElement)if(node.tagName==="DETAILS")node.open=true;
  const tab=["zeit","regionen","world-over-time","rang"].includes(target.id);
  (tab?get("atlas-nav"):target).scrollIntoView({block:"start",behavior:"instant"});
}
try{
  let updates,steps,estimates,details;
  [data,people,review,regional,updates,steps,revisions,estimates,omitted,details]=await Promise.all([
    file("uebersicht.json"),file(adjusted?root+"liste.json":"profile.json"),file("englisch.json"),
    adjusted?null:Promise.all([file("regionen.json"),file("regionen/fruehe-jahre.json")]).then(([raw,early])=>{
      Object.assign(raw.years,early);
      return raw;
    }),adjusted?file(root+"daten.bin"):null,file("bereinigt/schritte.json"),adjusted?file(root+"neuaufteilung.json"):null,
    file("lesarten/"+stand+".bin").catch(e=>{console.warn("Breite Schätzung ist nicht verfügbar.",e);return null}),
    file("auslassungen.bin").then(d=>d[stand]).catch(e=>{console.warn("Zahl verschiedener Schreibweisen fehlt.",e);return null}),
    file("blick/"+stand+".bin").catch(e=>{console.warn("Feinere Namensräume fehlen.",e);return null})
  ]);
  if(adjusted){
    original=data.years;
    get("prior-line").hidden=false;
    data.years=updates.years;
    review.years=updates.english;
    Object.assign(review.names,updates.wide||{});
    regional=updates.regional;
  }
  showRepair=install(steps);
  Object.assign(data.labels.stages,{hand:"Einzelprüfung mit Quellen",detail:"Zusätzlicher Sprachhinweis",reginfo:"Zusätzlicher Regionalbeleg"});
  Object.assign(data.labels.spaces,{oceania:"Namensräume Ozeaniens",eu:"Europäische Namensräume"});
  Object.assign(data.labels.worlds,{open:"Ohne regionalen Hinweis",oceania:"Namensräume Ozeaniens"});
  if(estimates)attachEstimates(regional,estimates);
  else{
    get("rg").querySelector('[value="breit"]').remove();
    get("namenspruefung").hidden=false;
    get("namenspruefung").textContent="Die breite Schätzung ist derzeit nicht verfügbar. Bitte die Seite erneut laden.";
  }
  const stage=query.searchParams.get("stufe");
  get("rg").value=Array.from(get("rg").options).some(o=>o.value===stage)?stage:estimates?"breit":"extended";
  if(["test","eng"].includes(query.searchParams.get("einteilung")))get("eng").value=query.searchParams.get("einteilung");
  years=Object.keys(data.years).map(Number).filter(y=>y&&data.years[y].d>=100);
  get("corpus-count").textContent=num(data.years[0].n)+" Patentnennungen";
  const k=query.searchParams.get("liste");
  if(["1000","50000","500000","alle"].includes(k))get("limit").value=k;
  if(query.searchParams.get("region")==="1")get("level").value="worlds";
  const choice=query.searchParams.get("name");
  catalog=installCatalog({
    data,review,regional,omitted,years,stand,details,file,query,onGroup:openGroup,onName:openName,
    onSeries:(k,world)=>worlds.graph.open(k,world,true),onLeaders:y=>worlds.graph.open("sprachen",true,false,y),onHistory:sync
  });
  families=installFamilies({data,people,years,query,readProfile,openName,onHistory:sync,onPeriod:setPeriod,key,cap});
  worlds=installWorlds({
    catalog,onTab:activate,file,
    annual:data.years,regions:regional.years,years,stand,groups,omitted,onHistory:sync,
    onPeriod:setPeriod,onGroup:k=>openGroup("worlds",k),query,
    onRule:value=>{get("rg").value=value;figures()}
  });
  if(estimates)inspection=installAudit({
    annual:data.years,regional,totals:estimates,stand,file,query,onName:openName,onHistory:sync,
    onRule:value=>{get("rg").value=value;figures()}
  });
  bindTabs();
  document.addEventListener("pointerup",()=>{if(sync.timer)setTimeout(sync,0)});
  if(choice&&firstTab()==="familien"&&!query.searchParams.has("familie"))query.searchParams.set("familie",choice);
  await activate(firstTab(),false,true);
  get("total").onclick=()=>setPeriod(true,year);
  get("annual").onclick=()=>setPeriod(false,families.cursor()??year);
  get("slider").oninput=e=>{
    year=Number(e.target.value);
    if(view==="uebersicht")activate("zeitreihe");
    else setPeriod(false,year);
  };
  get("year").onchange=e=>setPeriod(false,Number(e.target.value)||year);
  get("world-show").onclick=get("group-show").onclick=()=>{full=!full;figures()};
  get("limit").onchange=figures;
  get("rg").onchange=get("level").onchange=figures;
  get("eng").onchange=()=>{figures();if(view==="familien")filter()};
  get("review-names").onclick=()=>openGroup("spaces","audit");
  get("rank-more").onclick=e=>{
    const control=e.currentTarget;
    control.setAttribute("aria-pressed",String(control.getAttribute("aria-pressed")!=="true"));
    renderRows();
  };
  get("filter").oninput=filter;
  get("evidence").onchange=get("sort").onchange=filter;
  for(const [key,delta] of [["next",1],["back",-1]])get(key).onclick=()=>{page+=delta;renderRows();get("rank-start").scrollIntoView()};
  get("detail").onclose=()=>{if(get("detail").open)return;req++;query.searchParams.delete("name");sync()};
  for(const r of Object.values(data.registers)){
    const li=el("li");li.append(link(r.name,r.url)," · "+r.licence);get("registers").append(li);
  }
  new ResizeObserver(draw).observe(get("trend"));
  window.addEventListener("hashchange",followAnchor);
  if(choice)openName(choice);
  else if(location.hash)followAnchor();
}catch(e){
  const message="Die Auswertung konnte nicht geladen werden. Bitte erneut versuchen.";
  get("figures").textContent=message;
  get("world-loading").textContent=message;
  console.error(e);
}
