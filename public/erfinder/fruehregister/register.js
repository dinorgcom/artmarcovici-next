import {fetchBytes,csv} from "../orte/daten.js?v=13";

const $=id=>document.getElementById(id);
const fmt=new Intl.NumberFormat("de-DE");
const num=x=>fmt.format(x);
const german=new Intl.Collator("de",{sensitivity:"base"});
const pct=new Intl.NumberFormat("de-DE",{style:"percent",minimumFractionDigits:1,maximumFractionDigits:1});
const fold=s=>(s||"").toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/ß/g,"ss").replace(/[’'.,-]/g,"").replace(/ø/g,"o").replace(/ł/g,"l").replace(/æ/g,"ae").replace(/œ/g,"oe").replace(/\s+/g," ").trim();
const yearsLabel=(a,b)=>a===b?String(a):a+"–"+b;
const unresolved=new Set(["Mehrere Regionen","Ohne Hinweis","Gebietsübergreifend"]);
const regionCode={eu:"europa",asia:"asien",africa:"afrika",americas:"amerika",oceania:"ozeanien",multi:"mehrere",transregional:"uebergreifend",open:"offen",absent:"fehlend"};
const colors=["#ffc371","#83d7ca","#b2b9f4","#e3997b","#8bbbe7","#b7cf92"];
const params=new URLSearchParams(location.search);
const alias=s=>fold(s.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue"));
const dateLabel=s=>s.split("-").reverse().join(".");
const isAuthor=r=>r.role==="Urhebervermerk"||r.role==="Erfindernennung";
const controls=["raum","rolle","quelle","land","fach","sort"];
const nrNames=12,nrDocs=5;
const gp=k=>"https://patents.google.com/patent/"+encodeURIComponent(k)+"/en";
const timeHint={cpc:"Patentklasse · angenähert",historisch:"Textschätzung",offen:"Fach offen"};
function el(tag,txt,cls){
  const n=document.createElement(tag);
  if(txt!==undefined)n.textContent=txt;
  if(cls)n.className=cls;
  return n;
}
function link(text,url){
  const n=el("a",text);
  if(!url.startsWith("https://"))throw Error("Ungültige Quellenadresse");
  n.href=url;n.target="_blank";n.rel="noopener noreferrer";return n;
}
function btn(label,fn,cls){
  const n=el("button",label,cls);
  n.type="button";n.onclick=fn;return n;
}
function option(id,key,title){$(id).add(new Option(title,key))}
function pager(id,count,size,current,update){
  const box=$(id);box.replaceChildren();box.hidden=count<=size;
  if(box.hidden)return;
  const pages=Math.ceil(count/size);
  const a=btn("←",()=>update(current-1)),b=btn("→",()=>update(current+1));
  const tag=id==="seiten"?"Namen":"Belege";
  a.disabled=current===0;b.disabled=current===pages-1;
  a.setAttribute("aria-label",tag+" · Vorherige Seite");b.setAttribute("aria-label",tag+" · Nächste Seite");
  const input=el("input");input.type="number";input.value=current+1;input.min=1;input.max=pages;
  input.inputMode="numeric";input.setAttribute("aria-label",tag+" · Seite");
  input.onchange=()=>update(Math.min(pages-1,Math.max(0,Math.round(+input.value||1)-1)));
  input.onkeydown=e=>{if(e.key==="Enter")input.blur()};
  box.append(a,input,el("span","von "+num(pages)),b);
}
function start(data){
  const {first,last,topics,langs,countries,places,sources,reasons,estimated}=data;
  const names=data.names.map(([s,group,region,method,note,links,variant,tags],key)=>({
    s,key,group,region,method,note,links,variant,tags,estimated:estimated.includes(method),
    codes:[regionCode[tags[0]],...tags.slice(1).filter(t=>t&&t!=="multi")],
    open:unresolved.has(region)
  }));
  const rows=data.rows.map(([y,k,full,id,src,cc,city,date,proof,field,how,url,alt,google,note,spelling,title,tech,extra=[],dateKind,associated=[],surnameOnly=false,variants=[]])=>{
    const f=names[k],sn=spelling||f.s;
    const archiveIds=src==="gbarchiv"?extra.flatMap(([label])=>label.match(/\bGB\d{9}A(?:-[12])?\b/g)||[]):[];
    const role=proof==="Urhebervermerk"?proof:sources[src][1];
    const kind=dateKind||(google&&src==="gbarchiv"?"Veröffentlichung":sources[src][2]);
    return {y,k,f,full,id,src,cc,city,date,proof,field,how,url,alt,google,note,sn,title,tech,role,kind,extra,surnameOnly,associated,variants,
      search:fold([full,sn,city,id,google,...associated,...archiveIds,...variants,...variants.map(alias),alias(full),alias(sn)].join(" "))};
  });
  const calendar=Array.from({length:last-first+1},(_,i)=>i+first);
  const covered=new Set(rows.map(r=>r.y));
  const firstPlace=rows.find(r=>r.cc!=="ZZ").y;
  const groups=[...new Set(names.map(x=>x.group))].sort(german.compare);
  const typeNames=new Map(topics.map(([k,,ar])=>[k,new Set(ar)]));
  const groupCode=g=>"g:"+g;
  const sortedKeys=o=>Object.keys(o).sort((a,b)=>german.compare(o[a],o[b]));
  option("raum","bekannt","Regional eingeordnet");
  option("raum","unklar","Offen oder mehrdeutig");
  for(const g of groups)option("raum",groupCode(g),g);
  for(const [k,v]of Object.entries(sources))option("quelle",k,v[0]);
  for(const cc of sortedKeys(countries).filter(k=>k!=="ZZ"))option("land",cc,countries[cc]);
  option("land","ZZ","Ohne Ortsland");
  for(const [k,l]of [...topics.slice(38),...topics.slice(1,38)])option("fach",k,l);
  const code=params.get("gebiet");
  if(code){
    const labels={europa:"Europa",asien:"Asien",afrika:"Afrika",amerika:"Amerika",ozeanien:"Ozeanien",mehrere:"Mehrere Regionen",uebergreifend:"Gebietsübergreifend",offen:"Ohne Hinweis",fehlend:"Ohne Familiennamen"};
    if(Object.hasOwn(labels,code)||Object.hasOwn(langs,code)){
      option("raum","m:"+code,"Karte · "+(labels[code]||langs[code]));
      $("raum").value="m:"+code;
    }
  }
  for(const id of controls){
    const v=params.get(id);
    if(v&&Array.from($(id).options).some(o=>o.value===v))$(id).value=v;
  }
  if(params.get("land")&&!$("land").value&&Object.hasOwn(places,params.get("land"))){
    const cc=params.get("land");
    option("land",cc,places[cc]);$("land").value=cc;
  }
  let exact=params.get("name")?.slice(0,100)||"";
  const wanted=exact||params.get("auswahl");
  $("suche").value=(exact||params.get("q")||"").slice(0,100);
  $("streng").checked=params.get("ohneform")==="1";
  $("log").checked=params.get("skala")!=="linear";
  let year=+params.get("jahr"),chosen=names.find(f=>f.s.toLowerCase()===wanted?.toLowerCase())?.key;
  if(!Number.isInteger(year)||year<first||year>last)year=0;
  let strict,universe,annual,shown,rank,active,page=0,leaf=0,openList=false;
  const masked=f=>strict&&f.estimated;
  const group=f=>masked(f)?"Ohne Hinweis":f.group;
  const open=f=>masked(f)||f.open;
  const fit=(f,v)=>{
    if(!v)return true;
    if(v==="bekannt")return !open(f);
    if(v==="unklar")return open(f);
    if(v.startsWith("m:"))return masked(f)?v==="m:offen":f.codes.includes(v.slice(2));
    return groupCode(group(f))===v;
  };
  function query(){
    const text=fold($("suche").value),other=alias($("suche").value),lang=$("raum").value,role=$("rolle").value;
    const src=$("quelle").value,cc=$("land").value,tech=$("fach").value,set=typeNames.get(tech);
    strict=$("streng").checked;
    universe=rows.filter(r=>(!cc||r.cc===cc)&&(!src||(src==="google"?!!r.google:src==="vor1616"?r.y<1616:r.src===src))&&
      (!tech||(tech==="offen"?!r.tech.length:r.tech.some(t=>set.has(t))))&&
      (!role||(role==="nachname"?r.surnameOnly:role==="mitvorname"?!r.surnameOnly:isAuthor(r)===(role==="urheber")))&&fit(r.f,lang)&&(exact?r.f.s.toLowerCase()===exact.toLowerCase():!text||r.search.includes(text)||r.search.includes(other)));
    annual=new Uint32Array(calendar.length);
    for(const r of universe)annual[r.y-first]++;
    drawChart();render();
  }
  function updateURL(){
    const mapYear=year&&covered.has(year)?year:universe.find(r=>r.cc!=="ZZ")?.y||firstPlace;
    const args=new URLSearchParams(),map=new URLSearchParams({jahr:mapYear});
    if(document.documentElement.lang==="en")args.set("lang","en");
    if(year)args.set("jahr",year);
    for(const id of controls){
      const v=$(id).value;
      if(!v||v==="anzahl")continue;
      if(id==="raum"&&v.startsWith("m:")){
        args.set("gebiet",v.slice(2));map.set("name",v.slice(2));
      }else args.set(id,v);
      if(id==="fach"||id==="land"&&v!=="ZZ")map.set(id,v);
    }
    if(exact)args.set("name",exact);
    else if($("suche").value.trim())args.set("q",$("suche").value.trim());
    if(strict)args.set("ohneform","1");
    if(!$("log").checked)args.set("skala","linear");
    if(!exact&&active&&chosen!=null)args.set("auswahl",active.f.s);
    if(leaf)args.set("blatt",leaf+1);
    const href=location.pathname+(args.size?"?"+args:"")+location.hash;
    if(location.pathname+location.search+location.hash!==href)history.replaceState(null,"",href);
    const available=year&&covered.has(year);
    $("karte").href=$("jahrkarte").href="/erfinder/weltkarte?"+map;
    $("jahrkarte").textContent=available?"Karte "+year+" ↗":"Karte ab "+mapYear+" ↗";
    $("jahrkarte").title="Öffnet das Kartenjahr mit Ortsland und Fachgebiet. Weitere Registerfilter gelten nur hier.";
    $("copyfallback").hidden=true;
  }
  function drawChart(){
    const high=Math.max(...annual),peak=annual.indexOf(high)+first;
    $("peak").textContent=high?"· Höchstwert "+num(high)+" im Jahr "+peak:"· Keine Treffer";
    const scale=$("log").checked?Math.log1p:x=>x;
    const bars=[];
    for(const [i,y]of calendar.entries()){
      const n=annual[i],h=n?Math.max(3,106*scale(n)/scale(high)):covered.has(y)?2:3;
      const style=!covered.has(y)?"gap":n?"early-bar":"zero";
      bars.push('<rect class="'+style+'" x="'+(4*i+.4)+'" y="'+(109-h)+'" width="3.2" height="'+(h||2)+'"/>');
    }
    $("jahre").setAttribute("viewBox","0 0 "+4*calendar.length+" 112");
    $("jahre").innerHTML=bars.join("")+'<path id="marker" stroke="#fff1d2" stroke-width="2"/>';
    $("jahre").setAttribute("aria-label","Nennungen von "+first+" bis "+last+". "+$("peak").textContent);
    mark();
  }
  function nextYear(direction){
    for(let i=year?year-first+direction:direction>0?0:annual.length-1;i>=0&&i<annual.length;i+=direction){
      if(annual[i])return first+i;
    }
    return 0;
  }
  function mark(){
    const x=(year-first)*4+2;
    $("marker").setAttribute("d",year?"M"+x+" 0V112":"");
    $("jahr").value=year||"";
    $("zurueck").disabled=!nextYear(-1);$("vor").disabled=!nextYear(1);
    $("alle").setAttribute("aria-pressed",String(!year));
    $("schieber").value=year||first;
    const here=year?annual[year-first]:0;
    const yearsWithHits=annual.reduce((n,v)=>n+(v>0),0);
    const selection=year?year+" · "+(!covered.has(year)?"ohne Beleg":here?num(here)+(here===1?" Nennung":" Nennungen"):"keine Treffer"):
      yearsWithHits===1?"1 Jahr mit Treffern":num(yearsWithHits)+" Jahre mit Treffern";
    $("abdeckung").textContent=selection;
    $("abdeckung").classList.toggle("single-year",Boolean(year));
    $("schieber").setAttribute("aria-valuetext",year?selection:"Gesamter Zeitraum · "+selection);
    $("schieber").classList.toggle("inactive",!year);
    for(const item of $("ticks").children)item.classList.toggle("tick-now",+item.textContent===year);
  }
  function counts(){
    const panel=$("bilanz");
    const docs=new Set(shown.map(r=>r.id)).size;
    const known=shown.reduce((n,r)=>n+!open(r.f),0);
    const loc=shown.reduce((n,r)=>n+(r.cc!=="ZZ"),0);
    const metric=(title,x)=>{
      const entry=el("div");entry.append(el("strong",num(x)),el("span",title));return entry;
    };
    panel.replaceChildren(metric("Nennungen · "+(year||yearsLabel(first,last)),shown.length),metric("Dokumente oder Gruppen",docs),
      metric("Familiennamen",rank.length),metric("Mit regionalem Hinweis*",known),metric("Mit Ortsland",loc));
    const hint=$("hinweis"),authors=shown.reduce((n,r)=>n+Number(isAuthor(r)),0);
    hint.replaceChildren();
    if(shown.length){
      if(!$("rolle").value&&authors){
        const filter=btn(num(authors)+(authors===1?" ausdrückliche Erfindernennung":" ausdrückliche Erfindernennungen")+" anzeigen",()=>{
          $("rolle").value="urheber";chosen=null;query();
        },"author-filter");
        hint.append(filter," · ");
      }else if($("rolle").value==="urheber"){
        hint.append(btn("Alle Rollen anzeigen",()=>{$("rolle").value="";chosen=null;query()},"author-filter")," · ");
      }
      hint.append(year&&year>=1830&&year<=1836?
        "Die frühen US-Listen sind lückenhaft. 1836 beginnt die neue Nummerierung.":
        (year&&year<1616)||$("quelle").value==="vor1616"?
          "Vor 1616 liegen Einzelbelege aus 55 Jahren vor. Die ältesten Namen können Beinamen sein. Der erste belegte Wohnort ist Venedig 1469.":
        $("quelle").value==="usstate"?
        "Einzelne Privilegien der Kolonien und späterer US-Bundesstaaten. Das Schutzgebiet allein ergibt keinen Wohnort.":
        $("quelle").value==="espriv"?
          "In Spanien zählt das Anmeldejahr. Die Anmelderfelder nennen auch Rechteinhaber. Ergänzende Belege stehen bei den einzelnen Namen.":
        "Die Quellen stammen vor allem aus Europa und den USA. Namen geben sprachliche Hinweise. Die persönliche Herkunft bleibt offen.");
    }
    $("csv").disabled=!shown.length;
    return known;
  }
  function breakdown(known){
    const section=$("verteilung");section.hidden=!shown.length;
    if(!shown.length)return;
    const counter=new Map();
    for(const {f}of shown)if(!open(f))counter.set(group(f),(counter.get(group(f))||0)+1);
    const groups=[...counter].sort((a,b)=>b[1]-a[1]||german.compare(a[0],b[0]));
    const out=$("gruppen");out.replaceChildren();out.hidden=!groups.length;
    for(const [i,[g,n]]of groups.slice(0,openList?groups.length:5).entries()){
      const b=btn(undefined,()=>{
        $("raum").value=$("raum").value===groupCode(g)?"":groupCode(g);chosen=null;query();
      });
      const p=n/known;
      const mark=el("i");mark.style.setProperty("--amount",p*100+"%");mark.style.setProperty("--tone",colors[i%colors.length]);
      b.append(el("span",g),el("b",num(n)),el("span",p<.0005?"< 0,1 %":pct.format(p),"pct"),mark);
      b.setAttribute("aria-pressed",String($("raum").value===groupCode(g)));
      out.append(b);
    }
    $("mehr").hidden=groups.length<=5;$("mehr").textContent=openList?"Weniger anzeigen":"Alle "+num(groups.length)+" anzeigen";
    $("mehr").setAttribute("aria-expanded",String(openList));
    $("basis").textContent=known?
      "* Anteile bezogen auf "+num(known)+(known===1?" eingeordnete Nennung":" eingeordnete Nennungen")+" ("+pct.format(known/shown.length)+" der Auswahl). "+num(shown.length-known)+" offen oder mehrdeutig.":
      shown.length===1?"* Diese Nennung ist regional offen oder mehrdeutig.":"* Alle "+num(shown.length)+" Nennungen sind regional offen oder mehrdeutig.";
    $("unklar").hidden=shown.length===known;
    $("unklar").textContent=known?"Offene Fälle ansehen":"Alle Namensräume zeigen";
  }
  function render(){
    mark();
    shown=year?universe.filter(r=>r.y===year):universe;
    const grouped=new Map();
    for(const r of shown){
      if(!grouped.has(r.k))grouped.set(r.k,{f:r.f,list:[]});
      grouped.get(r.k).list.push(r);
    }
    const alpha=(x,y)=>german.compare(x.f.s,y.f.s)||x.f.key-y.f.key;
    const order=$("sort").value;
    rank=Array.from(grouped.values()).sort((x,y)=>y.list.length-x.list.length||alpha(x,y));
    let position=0;
    for(const [i,s]of rank.entries()){
      if(i===0||s.list.length!==rank[i-1].list.length)position=i+1;
      s.pos=position;
    }
    if(order==="abc")rank.sort(alpha);
    if(order==="alt")rank.sort((x,y)=>x.list[0].y-y.list[0].y||alpha(x,y));
    const typed=$("suche").value.trim().toLowerCase();
    const precise=typed?rank.find(s=>s.f.s.toLowerCase()===typed):null;
    active=grouped.get(chosen)||precise||rank[0];
    if(!grouped.has(chosen))chosen=null;
    page=active?Math.floor(rank.indexOf(active)/nrNames):0;
    leaf=0;
    const known=counts();breakdown(known);
    $("treffer").hidden=!active;$("leer").hidden=!!active;
    if(active){list();detail()}
    else{
      $("leertext").textContent=year&&!covered.has(year)?
        "Für "+year+" fehlt ein ausgewerteter Registereintrag. Das Jahr bleibt in der Zeitachse sichtbar.":
        (year?"Für "+year+" gibt es":"Es gibt")+" bei diesen Filtern keinen Treffer. "+(year&&universe.length?num(universe.length)+" Nennungen liegen in anderen Jahren.":"");
    }
    updateURL();
  }
  function scrollToArea(id,always=false){
    const elem=$(id),r=elem.getBoundingClientRect();
    if(always||r.top<0||r.top>innerHeight*.8)elem.scrollIntoView({block:"start"});
  }
  function list(){
    const box=$("namen");box.replaceChildren();
    const start=page*nrNames,end=start+nrNames;
    const max=Math.max(...rank.map(s=>s.list.length));
    for(const s of rank.slice(start,end)){
      const b=btn(undefined,()=>{
        active=s;chosen=s.f.key;leaf=0;
        for(const row of box.children)row.setAttribute("aria-pressed",String(row===b));
        detail();updateURL();
        if(matchMedia("(max-width: 800px)").matches){
          $("akte").focus({preventScroll:true});scrollToArea("akte",true);
        }
      });
      const value=el("span",num(s.list.length),"freq");
      value.style.setProperty("--portion",(100*s.list.length/max)+"%");
      const name=el("span");name.append(el("b",s.f.s),el("small",group(s.f)));
      b.append(el("span",s.pos,"pos"),name,value);
      b.setAttribute("aria-pressed",String(s===active));
      box.append(b);
    }
    pager("seiten",rank.length,nrNames,page,p=>{
      page=p;active=rank[p*nrNames];leaf=0;chosen=active.f.key;
      list();detail();updateURL();scrollToArea("rangtitel");
    });
  }
  function detail(){
    const {f,list:records}=active,box=$("detail");
    const start=records[0].y,end=records.at(-1).y;
    box.replaceChildren();
    const head=el("div",undefined,"detail-head");
    head.append(el("h2",f.s),el("span",yearsLabel(start,end)));
    const subtitle=el("div",undefined,"clue");
    subtitle.append(el("b",group(f)),el("span",masked(f)?"Schwacher Hinweis ausgeblendet":reasons[f.method]));
    box.append(head,subtitle);
    if(!masked(f)&&(f.note||f.variant))box.append(el("p",[f.note,f.variant?"Verglichene Form „"+f.variant+"“.":""].filter(Boolean).join(" ")));
    if(!masked(f)&&f.links.length){
      const sources=el("div",undefined,"ref-links");
      const labels=f.links.map(([href,title])=>{
        if(f.links.filter(([,t])=>t===title).length===1)return title;
        const url=new URL(href);
        const host=url.hostname.replace(/^www\./,"");
        if(host.endsWith(".wiktionary.org"))return "Wiktionary · "+host.split(".")[0].toUpperCase();
        if(host==="archive.org"){
          const book=url.pathname.split("/")[2];
          const author={adictionaryengl00goog:"Bardsley",cu31924092512635:"Harrison",britishfamilynam01barb:"Barber",patronymicabrita00lowerich:"Lower",diedeutschenfam00cascgoog:"Heintze",irishnamessurnam00woul:"Woulfe"}[book];
          if(author)return "Namenbuch · "+author;
          if(book.startsWith("calendarofpatent"))return "Patent Rolls";
        }
        return host;
      });
      f.links.forEach(([href],i)=>{
        const title=labels[i]+(labels.indexOf(labels[i])!==labels.lastIndexOf(labels[i])?" · "+(i+1):"");
        sources.append(link(title+" ↗",href));
      });
      box.append(sources);
    }
    const foot=el("div",undefined,"record-count");
    const total=records.length,nDocs=new Set(records.map(r=>r.id)).size;
    foot.append(el("span",num(total)+(total===1?" Nennung":" Nennungen")+" · "+num(nDocs)+(nDocs===1?" Dokument":" Dokumente oder Gruppen")));
    const nameSearch=btn("Nur diesen Namen",()=>{
      $("suche").value=f.s;exact=f.s;chosen=f.key;query();scrollToArea("suche");
    });
    if(exact&&fold(exact)===fold(f.s)){
      nameSearch.textContent="Namensfilter lösen";
      nameSearch.onclick=()=>{$("suche").value="";exact="";chosen=null;query()};
    }
    foot.append(nameSearch);box.append(foot);
    documents();
  }
  function documents(){
    const {list:records}=active,box=$("dokumente");box.replaceChildren();
    for(const r of records.slice(leaf*nrDocs,(leaf+1)*nrDocs)){
      const section=el("article"),date=el("time",dateLabel(r.date));
      date.dateTime=r.date;date.title=r.kind;
      const body=el("div"),title=el("div",undefined,"record-title");
      const place=[r.city,r.cc!=="ZZ"?countries[r.cc]:"Ort offen"].filter(Boolean).join(" · ");
      title.append(el("h3",r.full),el("span",place));body.append(title);
      const what=el("div",undefined,"source-type");
      what.append(el("span",r.role,isAuthor(r)?"author":""),el("span",sources[r.src][0]));
      if(r.surnameOnly)what.append(el("span","Nur Familienname"));
      body.append(what);
      const refs=el("div",undefined,"ref-links");
      const firstLabel=r.src==="privilege"?"Historischer Beleg":r.src==="usstate"?"Privileg oder Bericht":r.src==="gbroll"?"Historische Quelle":r.src==="espriv"?"Google Patents · "+r.id:r.src==="brpriv"?"Buch 2 · Nr. "+r.id.slice(5):
        r.src==="usindex"?"Register · "+r.id:r.src==="tuwien"?"TU Wien · "+r.id:
        r.src==="frinpi"?"Archives INPI · "+r.id.slice(2):
        r.id.startsWith("GBE")?"Britischer Band · "+r.id:r.id;
      if(r.google&&r.url!==gp(r.google))refs.append(link("Google Patents · "+r.google+" ↗",gp(r.google)));
      refs.append(link((r.src==="gbarchiv"&&r.google?"Archivzeile":firstLabel)+" ↗",r.url));
      if(r.alt&&r.alt!==r.url)refs.append(link("Zweitbeleg ↗",r.alt));
      for(const [caption,url] of r.extra)refs.append(link(caption+" ↗",url));
      body.append(refs);
      const d=el("details");d.append(el("summary","Fundstelle und Prüfung"));
      d.append(el("p",r.kind+" · "+dateLabel(r.date)+" · "+r.proof));
      if(r.variants.length)d.append(el("p","Auch belegt als "+r.variants.join(" · ")));
      if(r.note)d.append(el("p",r.note));
      if(r.field)d.append(el("p",r.field+" · "+timeHint[r.how]));
      if(r.title)d.append(el("p","Registerauszug, teils automatische Texterkennung"),el("blockquote",r.title));
      body.append(d);section.append(date,body);box.append(section);
    }
    pager("blatt",records.length,nrDocs,leaf,p=>{leaf=p;documents();updateURL();scrollToArea("akte")});
  }
  function download(){
    const columns=["Jahr","Datum","Datumsart","Name","Familienname","Namensraum","Region","Namensmethode","Quellenrolle","Bestand","Schlüssel","Ortsland","Stadt","Technik","Fachmethode","Abgleich","Anmerkung","Quelle","Weitere Quelle","Google Patents","Namensbeleg 1","Namensbeleg 2","Nur Familienname","Weitere Google-Nummern","Weitere Belege","Weitere belegte Schreibweisen","Namensbeleg 3"];
    const values=shown.map(r=>[r.y,r.date,r.kind,r.full,r.sn,group(r.f),masked(r.f)?"Ohne Hinweis":r.f.region,
      masked(r.f)?"Schwacher Hinweis ausgeblendet":reasons[r.f.method],r.role,sources[r.src][0],r.id,countries[r.cc],r.city,
      r.field,timeHint[r.how],r.proof,r.note,r.url,r.alt,r.google?gp(r.google):"",...Array.from({length:2},(_,i)=>masked(r.f)?"":r.f.links[i]?.[0]||""),r.surnameOnly?"ja":"nein",r.associated.join(" | "),r.extra.map(a=>a[1]).join(" | "),r.variants.join(" | "),masked(r.f)?"":r.f.links[2]?.[0]||""]);
    csv("BIEST-Fruehregister-"+(year||first+"-"+last),columns,values);
  }
  function setYear(y){
    year=y?Math.min(last,Math.max(first,Math.round(y))):0;
    render();
  }
  function reset(){
    for(const name of controls)$(name).selectedIndex=0;
    $("streng").checked=false;$("suche").value="";exact="";year=0;chosen=null;openList=false;query();
  }
  const pos=e=>{
    const rect=$("plot").getBoundingClientRect();
    return Math.max(0,Math.min(calendar.length-1,Math.floor((e.clientX-rect.left)*calendar.length/rect.width)));
  };
  $("plot").onpointermove=e=>{
    const i=pos(e),hint=$("tooltip");
    hint.textContent=calendar[i]+" · "+(covered.has(calendar[i])?num(annual[i])+(annual[i]===1?" Nennung":" Nennungen"):"Erfassungslücke");
    hint.hidden=false;
    hint.style.left="clamp(0px, calc("+(i+.5)*100/calendar.length+"% - "+hint.offsetWidth/2+"px), calc(100% - "+hint.offsetWidth+"px))";
  };
  $("plot").onpointerleave=()=>{$("tooltip").hidden=true};
  $("plot").onclick=e=>{setYear(calendar[pos(e)]);$("tooltip").hidden=true};
  $("vor").onclick=()=>setYear(nextYear(1));
  $("zurueck").onclick=()=>setYear(nextYear(-1));
  $("alle").onclick=()=>setYear(0);
  $("jahr").onchange=()=>setYear(+$("jahr").value);
  $("jahr").onkeydown=e=>{if(e.key==="Enter")$("jahr").blur()};
  let frame=0;
  $("schieber").oninput=e=>{
    const next=+e.target.value;
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>setYear(next));
  };
  $("schieber").onchange=e=>{cancelAnimationFrame(frame);setYear(+e.target.value)};
  $("schieber").onclick=e=>{if(!year)setYear(+e.target.value)};
  for(const y of [first,1500,1561,1616,1700,1790,last]){
    const b=btn(String(y),()=>setYear(y));b.style.left=(y-first)*100/(last-first)+"%";
    $("ticks").append(b);
  }
  $("log").onchange=()=>{drawChart();updateURL()};
  $("mehr").onclick=()=>{openList=!openList;breakdown(shown.reduce((n,r)=>n+!open(r.f),0))};
  $("unklar").onclick=()=>{$("raum").value=shown.some(r=>!open(r.f))?"unklar":"";chosen=null;query()};
  $("reset").onclick=reset;$("loesen").onclick=reset;
  $("csv").onclick=download;
  let delay;
  $("suche").oninput=()=>{clearTimeout(delay);chosen=null;exact="";delay=setTimeout(query,90)};
  $("suche").onkeydown=e=>{if(e.key==="Enter"){clearTimeout(delay);query()}};
  for(const id of [...controls,"streng"])$(id).onchange=()=>{if(id!=="sort")chosen=null;query()};
  $("teilen").onclick=async()=>{
    updateURL();
    try{
      await navigator.clipboard.writeText(location.href);
      $("teilen").textContent="Link kopiert";setTimeout(()=>$("teilen").textContent="Link kopieren",1800);
    }catch{
      const input=$("copyfallback");input.hidden=false;input.value=location.href;input.select();
    }
  };
  $("register").hidden=false;
  query();
  if(active&&Number.isInteger(+params.get("blatt"))&&+params.get("blatt")>1){
    leaf=Math.min(Math.ceil(active.list.length/nrDocs),+params.get("blatt"))-1;
    documents();updateURL();
  }
  $("status").hidden=true;
  const anchor=location.hash.slice(1);
  if(["akte","treffer","methode","suche","quelle","rangtitel","verteilung"].includes(anchor)){
    requestAnimationFrame(()=>$(anchor).scrollIntoView({block:"start",behavior:"instant"}));
  }
}
async function init(){
  const label=$("status");
  label.hidden=false;label.textContent="Die historischen Register werden geladen …";
  try{
    let bytes=await fetchBytes(new URL("./daten.bin?v=6",import.meta.url));
    if(new Uint8Array(bytes)[0]===31){
      if(!globalThis.DecompressionStream)throw Error("Bitte einen aktuellen Browser mit Gzip-Unterstützung verwenden.");
      bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    }
    const data=JSON.parse(new TextDecoder().decode(bytes));
    if(data.version!==6||!data.names.length||!data.rows.length)throw Error("Unvollständige Registerdaten.");
    start(data);
  }catch(e){
    console.error(e);
    $("register").hidden=true;label.hidden=false;
    label.replaceChildren("Die Registerdaten konnten nicht geladen werden. ",btn("Erneut versuchen",()=>location.reload()));
  }
}
init();
