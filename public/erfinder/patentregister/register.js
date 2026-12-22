import {choices, chooseTags, csv, fetchBytes, num, plain} from "../orte/daten.js?v=20";
const $=id=>document.getElementById(id);
const create=(tag,txt,cls)=>{
  const el=document.createElement(tag);
  if(txt!=null)el.textContent=txt;
  if(cls)el.className=cls;
  return el;
};
function button(txt,action,cls="link"){
  const el=create("button",txt,cls);
  el.type="button";el.onclick=action;return el;
}
function link(text,url){
  const a=create("a",text+" ↗");
  a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;
}
const section=document.querySelector(".project-bar").dataset.section;
const recent=section==="patentregister-1960";
if(recent&&location.hash==="#jun")$("jun").open=true;
const modern=recent||/^patentregister-(1900|1920|1940)$/.test(section);
const ranges=[[1960,1979],[1980,1999],[2000,2009],[2010,2014],[2015,2019],[2020,2022],[2023,2025]];
const requested=new URLSearchParams(location.search);
let scrollToProof=recent&&location.hash==="#familie"&&requested.has("beleg");
const point=Number(requested.get("jahr"))||Number(requested.get("ab"));
const segment=ranges.find(([lo,hi])=>lo<=point&&point<=hi)||ranges.at(-1);
const startYear=recent?segment[0]:modern?Number(section.slice(-4)):1850;
const endYear=recent?segment[1]:startYear+(modern?19:49);
const fileCache=new Map();
const liu="https://huggingface.co/datasets/LiuHongwei1992/ChinesePatentsFrom1985to2025";
async function annotate(bytes,rows,year){
  // The parallel array is only meaningful for this exact revision of the register.
  const hash=crypto.subtle.digest("SHA-256",bytes);
  const input=await fetchBytes(new URL("../patentregister-1960/schrift/"+year+".bin?v=1",import.meta.url));
  const [signature,labels]=await new Response(new Blob([input]).stream().pipeThrough(new DecompressionStream("gzip"))).json();
  const actual=Array.from(new Uint8Array(await hash),x=>x.toString(16).padStart(2,"0")).join("");
  if(actual!==signature||labels.length!==rows.length)throw Error("Falscher Stand der Originalnamen");
  labels.forEach((value,i)=>{
    if(!value)return;
    const repaired=value.startsWith("~"),reversed=value.includes("+"),direct=value.includes("*");
    rows[i][6]=value.slice(Number(repaired)+Number(reversed)+Number(direct));
    rows[i][8]=reversed;
    rows[i][10]=repaired;
    rows[i][9]=direct?"Google Patents":"Hongwei Liu (2025)";
  });
}
async function load(path) {
  if(fileCache.has(path))return fileCache.get(path);
  const bytes=await fetchBytes(new URL((modern?"../"+section+"/":"")+(recent&&!["reihen","fruehe-orte"].includes(path)?startYear+"/":"")+path+".bin?v="+(recent?3:1),import.meta.url));
  const data=new Uint8Array(bytes);
  const result=data[0]===31
    ?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))).json()
    :JSON.parse(new TextDecoder().decode(bytes));
  if(recent&&path.startsWith("jahre/")&&+path.slice(6)>=1985){
    try{
      await annotate(bytes,result[1],+path.slice(6));
    }catch(error){
      console.warn("Originalzeichen",error);
      $("schrift-warning").hidden=false;
    }
  }
  if(fileCache.size>=8)fileCache.delete(fileCache.keys().next().value);
  if(recent&&path.startsWith("jahre/"))for(const key of fileCache.keys())if(key.startsWith("jahre/"))fileCache.delete(key);
  if(path.includes("/"))fileCache.set(path,result);
  return result;
}
const reasons={
  lexmatch:"Wörterbuch und Umschrift",recheck:"Zweitprüfung · Formhinweis",
  atlas:"Namensatlas",source:"Quellennachweis",review:"Einzelprüfung",index:"Historisches Namenverzeichnis",
  dictionary:"Namenlexikon",form:"Formhinweis",register:"Registerhinweis",historical:"Historisches Register",
  component:"Namensbestandteil",variant:"Schreibvariante",end:"Namensendung",open:"Ohne Zuordnung",
  uncertain:"Unklar",multi:"Mehrdeutig"
};
const weak=new Set(["recheck","lexmatch","form","variant","register","historical","component","end"]);
const selectors=["jahr","amt","rolle","land","gebiet","fach"];
const params=new URLSearchParams(location.search);
const normalize=s=>plain(s).replace(/[’' .-]+/g,"");
const baseYears=Array.from({length:endYear-startYear+1},(_,i)=>startYear+i);
const sum=arr=>arr.reduce((s,n)=>s+n,0);
const sources={CS:"Tschechoslowakei",DD:"DDR",LU:"Luxemburg",MY:"Malaya",SU:"Sowjetunion",GR:"Griechenland",US:"USA",IE:"Irland",BE:"Belgien",IS:"Island",CY:"Zypern",SE:"Schweden",GB:"Großbritannien",IT:"Italien",JP:"Japan",NL:"Niederlande",AU:"Australien",FR:"Frankreich",CH:"Schweiz",DK:"Dänemark",ES:"Spanien",BR:"Brasilien",DE:"Deutschland",AT:"Österreich",FI:"Finnland"};
const regions=new Intl.DisplayNames(["de"],{type:"region"});
const special={EP:"Europäisches Patentamt",WO:"WIPO",EA:"Eurasisches Patentamt",OA:"OAPI",AP:"ARIPO",MY:"Malaysia",YU:"Jugoslawien"};
const officeName=c=>recent?(special[c]||sources[c]||regions.of(c)||c):sources[c]||c;
function sourceURL(pub,ref){
  if(modern&&/^(IT|JP)\d+$/.test(pub)&&ref.startsWith("https://"))return ref;
  if(!modern&&pub.startsWith("FR"))return "https://archives.inpi.fr/ark:55749/"+ref;
  if(!recent&&pub.startsWith("BR"))return "https://nupep.com.br/base-de-dados/";
  return "https://patents.google.com/patent/"+pub+"/en";
}
const error=e=>{console.error(e);return "Daten konnten nicht geladen werden. Bitte erneut versuchen."};
function setupIntervals(){
  const panel=$("japan");
  if(!panel)return;
  const span=$("jp-span"),query=$("jp-name"),more=$("jp-more"),count=$("jp-count");
  let rows,limit=20,pending=false;
  function show(){
    const term=normalize(query.value.trim());
    const results=rows.filter(([from,to,pub,name,surname])=>
      (!span.value||span.value===from+"–"+to)&&
      (!term||[pub,name,surname].some(value=>normalize(value).includes(term))));
    const docs=new Set(results.map(r=>r[2])).size;
    count.textContent=num(docs)+(docs===1?" Patent · ":" Patente · ")+num(results.length)+(results.length===1?" Nennung":" Nennungen");
    const table=$("jp-results");
    table.replaceChildren();
    for(const [from,to,pub,name,surname,year,url]of results.slice(0,limit)){
      const tr=create("tr");
      for(const value of [from+"–"+to,pub,name,surname])tr.append(create("td",value));
      const evidence=create("td");
      evidence.append(link(year,url));
      tr.append(evidence);
      table.append(tr);
    }
    more.hidden=limit>=results.length;
  }
  async function render(){
    if(!panel.open||pending)return;
    pending=true;
    count.textContent="Lade Preislisten …";
    try{
      rows??=await load("japan");
      limit=20;
      show();
    }catch(e){count.textContent=error(e)}
    finally{pending=false}
  }
  panel.ontoggle=render;
  span.onchange=query.oninput=render;
  more.onclick=()=>{limit+=30;show()};
  const openLink=()=>{
    if(location.hash!=="#japan")return;
    panel.open=true;
    panel.scrollIntoView({block:"start"});
  };
  window.addEventListener("hashchange",openLink);
  openLink();
}
async function init(){
  if(recent)setupModern().catch(e=>{$("volume-stat").textContent=error(e)});
  const [m,[names,data]]=await Promise.all([load("daten"),load("namen")]);
  const entries=m.years.reduce((s,v)=>s+v[2],0);
  const docs=m.years.reduce((s,v)=>s+v[1],0);
  const cn=cc=>cc==="ZZ"?"Ort offen":m.cc[cc]?.[0]||cc;
  const nameKeys=names.map(([sn])=>normalize(sn));
  const [unique,regional,unknown]=m.stats;
  $("umfang").textContent=document.documentElement.lang==="en"?
    (recent?startYear+"–"+endYear+" · ":"")+num(entries)+(recent?" mentions in ":" additional mentions in ")+num(docs)+" records from "+m.offices.length+" patent offices. The map shows "+num(m.years.reduce((s,v)=>s+v[3],0))+" mentions with a recorded country.":
    (recent?startYear+"–"+endYear+" · "+num(entries)+" Nennungen in ":num(entries)+" zusätzliche Nennungen in ")+num(docs)+" Akten aus "+m.offices.length+" Patentämtern. Die Karte zeigt davon "+num(m.years.reduce((s,v)=>s+v[3],0))+" mit Ortsland.";
  $("abdeckung").textContent=num(unique)+" verschiedene Schreibweisen. Bei "+num(regional)+" Nennungen gibt es einen regionalen Hinweis zum Familiennamen. "+num(entries-regional-unknown)+" sind mehrdeutig oder gebietsübergreifend, "+num(unknown)+" bleiben offen.";
  if(recent){
    m.publications=true;
    $("jahr").options[0].textContent="Alle "+baseYears.length+" Jahre";
    $("balken").style.gridTemplateColumns="repeat("+baseYears.length+",minmax(0,1fr))";
    $("ticks").replaceChildren(...baseYears.map(yr=>create("span",yr)));
    $("ticks").style.gridTemplateColumns=$("balken").style.gridTemplateColumns;
  }
  const options=choices(m);
  if(m.focus){
    for(const [cc,prior,extra,docs] of m.focus){
      const tr=create("tr");
      if(!recent){
        for(const value of [officeName(cc),...[prior,extra,prior+extra,docs].map(num)])tr.append(create("td",value));
        $("schwerpunkte").append(tr);
      }
      const b=button(officeName(cc),()=>{
        const field=$("bezug").value;
        const value=$(field).value===cc?defaults[field]:cc;
        $("amt").value=defaults.amt;
        $("land").value=defaults.land;
        $(field).value=value;
        update(true);
      },"country-choice");
      b.dataset.cc=cc;
      $("fokus").append(b);
    }
    $("bezug").onchange=()=>{
      const next=$("bezug").value;
      const prev=next==="land"?"amt":"land";
      const cc=$(prev).value;
      if(m.focus.some(row=>row[0]===cc)){
        $(prev).value=defaults[prev];
        $(next).value=cc;
      }
      update(true);
    };
  }
  const add=(id,text,k)=>$(id).add(new Option(text,k));
  for(const [cc,start,end,...v]of m.offices){
    const tr=create("tr");
    for(const s of [officeName(cc),start===end?start:start+"–"+end,...(recent?v.slice(0,3):v).map(num)])tr.append(create("td",s));
    $("bestände").append(tr);
    add("amt",officeName(cc),cc);
  }
  for(const y of [...baseYears].reverse())add("jahr",y,y);
  m.role.forEach((v,i)=>add("rolle",v,i));
  for(const [id,list]of [["land",options.focus],["gebiet",options.origin],["fach",options.topic]]){
    for(const x of list)add(id,x.label,x.id);
  }
  add("land","Ort offen","ZZ");
  const defaults=Object.fromEntries(selectors.map(id=>[id,$(id).value]));
  for(const id of selectors){
    const value=params.get(id);
    if(value&&[...$(id).options].some(o=>o.value===value))$(id).value=value;
  }
  if(modern&&$("amt").value&&$("land").value==="welt")$("bezug").value="amt";
  $("suche").value=params.get("suche")||"";
  $("streng").checked=params.has("streng");
  let list=[],active=-1,y=0,limit=30,version=0,slot=0,records=[],counts,strict;
  let filterName=null,filterRow=null;
  const tag=i=>strict&&weak.has(m.reasons[names[i][2]])?139:names[i][1];
  const label=i=>m.categories[tag(i)];
  const reason=i=>reasons[m.reasons[names[i][2]]]||"Atlas";
  const setYear=value=>{$("jahr").value=value||"";update(true)};
  function sync(){
    const url=new URL(location.href);
    url.search="";
    if(document.documentElement.lang==="en")url.searchParams.set("lang","en");
    if(recent)url.searchParams.set("ab",startYear);
    for(const id of selectors)if($(id).value!==defaults[id])url.searchParams.set(id,$(id).value);
    if($("suche").value)url.searchParams.set("suche",$("suche").value);
    if(strict)url.searchParams.set("streng",1);
    if(recent&&requested.has("beleg")&&y===point&&$("suche").value===requested.get("suche"))url.searchParams.set("beleg",requested.get("beleg"));
    history.replaceState(null,"",url);
    const target=new URL("/erfinder/weltkarte",url);
    target.searchParams.set("jahr",y||endYear);
    if(recent){
      target.searchParams.set("quelle","publikationen");
      for(const a of $("spans").children){
        const next=new URL(url);
        next.searchParams.set("ab",a.dataset.lo);
        next.searchParams.delete("jahr");
        next.hash="zeitraum";
        a.href=next;
      }
    }
    for(const [s,t]of [["land","land"],["gebiet","name"],["fach","fach"]]){
      if($(s).value!==defaults[s]&&$(s).value!=="ZZ"&&!(strict&&s==="gebiet"))target.searchParams.set(t,$(s).value);
    }
    $("zur-karte").href=target;
    if(recent){
      target.searchParams.delete("name");
      target.hash="geschlecht";
      $("zur-schaetzung").href=target;
    }
    $("zur-karte").textContent="Weltkarte "+(y||endYear)+" ↗";
  }
  const bars=baseYears.map(yr=>{
    const b=button("",()=>setYear(yr),"year-bar");
    b.append(create("span"));
    b.onpointerenter=b.onfocus=()=>{$("wert").textContent=b.title};
    b.onpointerleave=b.onblur=()=>{$("wert").textContent=y?bars[y-startYear].title:"Jahr im Diagramm wählen"};
    $("balken").append(b);
    return b;
  });
  function update(reset=false){
    y=Number($("jahr").value);strict=$("streng").checked;
    const search=normalize($("suche").value.trim()),country=$("land").value,office=$("amt").value,role=$("rolle").value;
    if(modern){
      for(const b of $("fokus").querySelectorAll("button")){
        b.setAttribute("aria-pressed",b.dataset.cc===$($("bezug").value).value);
      }
      const note=$("hinweis");
      const sample=office==="IT"||office==="JP";
      note.hidden=!sample;
      if(recent&&sample){
        note.textContent="Das Patentamt umfasst auch Einträge aus dem Ausland. Für Personen mit Ortsangabe in "+officeName(office)+" oben „Ortsland“ wählen.";
      }else if(startYear===1940&&sample){
        const docs=m.offices.find(o=>o[0]===office)[3];
        note.textContent=office==="JP"
          ?"Japan · "+num(docs)+" Patente von 1956 bis 1959 aus Preislisten. Die Auswahl hat keine Ortsangaben. Frühere Nummern mit Zeitspannen stehen im Download."
          :"Italien · "+num(docs)+" Akten, überwiegend aus dem Archiv Giulio Natta. Für Einträge mit Ort in Italien aus allen Ämtern oben „Ortsland“ wählen.";
      }else if(startYear===1920&&sample){
        const docs=m.offices.find(o=>o[0]===office)[3];
        const description=office==="JP"?"überwiegend aus der Präfektur Miyagi":"überwiegend aus den Archiven Natta und D’Ascanio";
        note.textContent=officeName(office)+" · Stichprobe mit "+num(docs)+" Akten, "+description+". Für Einträge aus allen Ämtern oben „Ortsland“ wählen.";
      }else if(sample)note.textContent=office==="JP"
        ?"Japanisches Amt · 14 Einzelbelege ohne eigenes Ortsland. Für Nennungen mit Ort in Japan oben „Ortsland“ wählen."
        :"Italienisches Amt · 30 Urkunden von 1900 bis 1907. Für Nennungen mit Ort in Italien oben „Ortsland“ wählen.";
    }
    const match=chooseTags(m,options.origin.find(t=>t.id===$("gebiet").value));
    const [topic,,fields]=m.topics.find(t=>t[0]===$("fach").value);
    const classes=Array.from({length:37},(_,i)=>topic==="alle"||(topic==="offen"?i===0:fields.includes(i)));
    const allow=names.map((_,i)=>match[tag(i)]&&(!search||nameKeys[i].includes(search)));
    filterName=i=>allow[i];
    filterRow=(off,r,cc,f)=>(!office||off===office)&&(!role||r===Number(role))&&(country==="welt"||cc===country)&&classes[f];
    const years=new Uint32Array(baseYears.length);
    counts=new Uint32Array(names.length);
    for(let i=0;i<data.length;i+=7){
      const id=data[i],yr=data[i+1];
      if(!filterName(id)||!filterRow(m.offices[data[i+2]][0],data[i+3],m.countries[data[i+4]],data[i+5]))continue;
      years[yr-startYear]+=data[i+6];
      if(!y||yr===y)counts[id]+=data[i+6];
    }
    list=[];
    for(let i=0;i<counts.length;i++)if(counts[i])list.push(i);
    // Show exact family names before partial matches such as Yagi in Miyagi.
    list.sort((a,b)=>(search && Number(nameKeys[b]===search)-Number(nameKeys[a]===search))||counts[b]-counts[a]||a-b);
    const highest=Math.max(1,...years);
    bars.forEach((bar,i)=>{
      const title=baseYears[i]+" · "+num(years[i])+" Nennungen";
      bar.title=title;bar.setAttribute("aria-label",title);
      bar.setAttribute("aria-pressed",y===i+startYear);
      bar.firstChild.style.height=years[i]?Math.max(2,100*years[i]/highest)+"%":"0";
    });
    $("wert").textContent=y?bars[y-startYear].title:"Jahr im Diagramm wählen";
    $("verlauf").textContent="Nennungen pro Jahr";
    $("ergebnis").textContent=num(list.length)+(list.length===1?" Name · ":" Namen · ")+num(sum(counts))+(sum(counts)===1?" Nennung":" Nennungen");
    $("alle").hidden=!y;
    $("csv").disabled=!list.length;
    $("jahr-csv").hidden=!y||!list.length;
    $("jahr-csv").textContent="Belege "+y+" ↓ CSV";
    limit=30;
    if(reset||!counts[active]||list.indexOf(active)>=limit)active=list[0]??-1;
    sync();renderList();detail();
  }
  function renderList(){
    const box=$("liste");
    box.replaceChildren();
    if(!list.length)box.append(create("p",recent?"Keine passenden Namen in diesem Zeitraum. Bitte Zeitraum oder Filter ändern.":"Keine passenden Namen in den Ergänzungen. Die Weltkarte umfasst weitere Quellen."));
    list.slice(0,limit).forEach((id,pos)=>{
      const row=button("",()=>{
        active=id;
        for(const a of box.children)a.setAttribute("aria-pressed",a===row);
        detail();
        $("akte").scrollTop=0;
        if(innerWidth<840)$("familie").focus();
      },"ranking");
      row.setAttribute("aria-pressed",active===id);
      row.append(create("small",pos+1),create("strong",names[id][0]),create("span",num(counts[id])),create("small",label(id)));
      row.style.setProperty("--amount",100*counts[id]/counts[list[0]]+"%");
      box.append(row);
    });
    $("weiter").hidden=limit>=list.length;
  }
  function detail(){
    const token=++version;
    const id=active;
    for(const k of ["beleg","jahreswahl","info","dokumente"])$(k).replaceChildren();
    $("mehr").hidden=true;
    $("familie").textContent=id<0?"Belege":names[id][0];
    $("akte").scrollTop=0;
    if(id<0)return;
    const evidence=create("p","", "evidence");
    $("beleg").append(create("p",label(id)+" · "+reason(id),"classification"),evidence);
    load("belege/"+Math.floor(id/(m.proofSize||1000))).then(proofs=>{
      if(token!==version)return;
      const [note,other,refs]=proofs[id%(m.proofSize||1000)];
      if(note)evidence.append(note+" ");
      if(other)evidence.append("Vergleichsform „"+other+"“. ");
      refs.forEach(([url,text],i)=>evidence.append(link(refs.some(([u,t])=>u!==url&&t===text)?text+" "+(i+1):text,url)," "));
    }).catch(e=>{evidence.textContent=error(e)});
    const years=new Uint32Array(baseYears.length);
    for(let i=0;i<data.length;i+=7)if(data[i]===id&&filterRow(m.offices[data[i+2]][0],data[i+3],m.countries[data[i+4]],data[i+5]))
      years[data[i+1]-startYear]+=data[i+6];
    const yearsWithRows=baseYears.filter(yr=>years[yr-startYear]);
    const yr=y||yearsWithRows.reduce((a,b)=>years[a-startYear]>=years[b-startYear]?a:b);
    for(const v of yearsWithRows){
      const b=button(v+" · "+num(years[v-startYear]),()=>showYear(v),"year-choice");
      $("jahreswahl").append(b);
    }
    async function showYear(year){
      const request=++slot;
      $("mehr").hidden=true;
      $("dokumente").replaceChildren();
      $("info").textContent="Lade Belege für "+year+" …";
      Array.from($("jahreswahl").children).forEach((el,i)=>el.setAttribute("aria-pressed",yearsWithRows[i]===year));
      try{
        const [docs,rows,whys]=await load("jahre/"+year);
        if(token!==version||request!==slot)return;
        records=[];
        for(const [doc,sid,full,cc,town,why,original,restored,reversed,credit,repaired] of rows){
          if(sid!==id)continue;
          const [pub,date,title,ref,fac,role,field]=docs[doc];
          if(!filterRow(pub.slice(0,2),role,cc,field))continue;
          const office=pub.slice(0,2);
          const url=sourceURL(pub,ref);
          records.push({pub,date,title,ref,fac,role,field,full,original,restored,reversed,credit,repaired,cc,town,why:whys[why],url,office});
        }
        if(recent){
          const focus=requested.get("beleg");
          records.sort((a,b)=>Number(b.pub===focus)-Number(a.pub===focus)||Number(!!b.original)-Number(!!a.original)||Number(!!b.restored)-Number(!!a.restored));
        }
        if(records.length!==years[year-startYear])throw Error("Abweichende Zahl der Jahresbelege");
        $("info").replaceChildren(create("b",year+" · "+num(records.length)+(records.length===1?" Nennung":" Nennungen")));
        const map=new URL($("zur-karte").href);
        map.searchParams.set("jahr",year);
        const a=create("a","Zur Karte "+year+" ↗");a.href=map;
        $("info").append(a);
        let cursor=0;
        function more(){
          for(const row of records.slice(cursor,cursor+10)){
            const {pub,date,title,ref,fac,role,field,full,original,restored,reversed,credit,repaired,cc,town,why,url,office}=row;
            const doc=create("article");
            doc.append(create("h3",full||names[id][0]+" · nur Familienname"));
            doc.append(create("p",m.role[role]+" · "+[town,cn(cc)].filter(Boolean).join(", ")));
            if(original){
              const chars=create("p","Originalschrift · ");
              const spelling=create("strong",original);
              spelling.lang="zh-Hans";
              chars.append(spelling);
              if(credit)chars.append(" · ",credit);
              doc.append(chars);
              if(repaired)doc.append(create("p","Die Umschrift enthält einen zusätzlichen Familiennamen aus demselben Team. Der Abgleich verwendet nur den eindeutig passenden Vor- und Familiennamen.","doc-title"));
              if(reversed)doc.append(create("p","Im Register stehen Vor- und Familienname in umgekehrter Reihenfolge. Die Vornamenschätzung berücksichtigt das.","doc-title"));
            }
            if(restored)doc.append(create("p","Nachprüfung · Der Vorname Jun wurde aus dem Erfinderfeld wieder aufgenommen.","doc-title"));
            if(title)doc.append(create("p",title,"doc-title"));
            doc.append(create("small",[date,why,field?m.labels[field]:null].filter(Boolean).join(" · ")));
            const links=create("div","","links");
            links.append(link(officeName(office)+" · "+(!recent&&office==="BR"?ref:pub),url));
            if(pub==="CN1651443A"&&original)links.append(link("Namensbeleg in der Patentschrift","https://patents.google.com/patent/CN1304403C/zh"));
            if(credit==="Hongwei Liu (2025)")links.append(link("Namensquelle",liu));
            if(original||restored)links.append(link("Chinesische Fassung","https://patents.google.com/patent/"+pub+"/zh"));
            if(startYear===1940&&office==="JP"&&role===3)links.append(link("Registerjahr prüfen","https://www.e-stat.go.jp/stat-search/file-download?fileKind=2&statInfId=000031429640#page=1"));
            if(fac)links.append(link("FranceArchives","https://francearchives.gouv.fr/facomponent/"+fac));
            doc.append(links);
            if(ref.startsWith("patents-publications-"))doc.append(create("small",ref,"locator"));
            $("dokumente").append(doc);
          }
          cursor+=10;$("mehr").hidden=cursor>=records.length;
        }
        $("mehr").onclick=more;more();
        if(scrollToProof&&records[0]?.pub===requested.get("beleg")){
          scrollToProof=false;
          requestAnimationFrame(()=>$("familie").scrollIntoView({behavior:"instant",block:"start"}));
        }
      }catch(e){if(token===version&&request===slot)$("info").textContent=error(e)}
    }
    showYear(yr);
  }
  $("csv").onclick=()=>csv("Patentnamen-"+(y||(startYear+"-"+endYear)),
    ["Jahr","Familienname","Nennungen","Namensraum","Hinweis","Patentamt","Rolle","Ortsland","Namensfilter","Fachgebiet","Strenger Modus"],
    list.map(i=>[y||(startYear+"–"+endYear),names[i][0],counts[i],label(i),reason(i),...selectors.slice(1).map(k=>$(k).selectedOptions[0].textContent),strict?"ja":"nein"]));
  $("jahr-csv").onclick=async()=>{
    const versionAtClick=version, year=y;
    const btn=$("jahr-csv");
    btn.disabled=true;
    try{
      const [docs,rows,whys]=await load("jahre/"+year);
      if(versionAtClick!==version)return;
      const records=[];
      for(const [di,i,full,cc,town,wi,original,restored,reversed,credit,repaired] of rows){
        const [pub,date,title,ref,fac,role,field]=docs[di];
        if(!filterName(i)||!filterRow(pub.slice(0,2),role,cc,field))continue;
        records.push([year,date,officeName(pub.slice(0,2)),pub,full,names[i][0],m.role[role],label(i),reason(i),cn(cc),town,whys[wi],
          field?m.labels[field]:"Ohne Fachzuordnung",title,sourceURL(pub,ref),ref,fac?"https://francearchives.gouv.fr/facomponent/"+fac:"",strict?"ja":"nein",...(recent?[original||"",restored?"ja":"nein",reversed?"ja":"",credit||"",repaired?"ja":""]:[])]);
      }
      csv("Patentakten-"+year,
        ["Jahr","Datum","Amt","Kennung","Name mit Vorname oder Initialen","Familienname","Rolle","Namensraum","Hinweis","Ortsland","Stadt","Belegart","Fachgebiet","Titel oder Textauszug","Quelle","Fundstelle","FranceArchives","Strenger Modus",...(recent?["Originalschrift","Jun ergänzt","Umgekehrte Namensfolge","Quelle der Originalschrift","Zusatzname bei Prüfung entfernt"]:[])],records);
    }catch(e){$("info").textContent=error(e)}
    finally{btn.disabled=false}
  };
  $("weiter").onclick=()=>{limit+=30;renderList()};
  $("alle").onclick=()=>setYear(0);
  $("filter").onsubmit=e=>e.preventDefault();
  $("filter").onreset=()=>{setTimeout(()=>{$("streng").checked=false;if(modern)$("bezug").value="land";update(true)},0)};
  $("streng").onchange=()=>update(true);
  for(const k of selectors)$(k).onchange=()=>{
    if(modern&&(k==="amt"||k==="land"))$("bezug").value=k;
    update(true);
  };
  let timer;
  $("suche").oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>update(true),140)};
  $("auswahl").hidden=false;
  update(true);
  if(recent&&["#nachsuche","#zeitraum","#quellen","#vergleich"].includes(location.hash))$(location.hash.slice(1)).scrollIntoView();
}
async function setupModern(){
  for(const [lo,hi]of ranges){
    const a=create("a",lo+"–"+hi);
    a.href="?ab="+lo+"#zeitraum";
    a.dataset.lo=lo;
    if(lo===startYear)a.setAttribute("aria-current","page");
    $("spans").append(a);
  }
  const panel=$("nachsuche");
  const period=$("extra-year"),area=$("extra-country"),term=$("extra-name"),more=$("extra-more");
  for(let yr=1960;yr<=1973;yr++)period.add(new Option(yr,yr));
  let extra,pending=false,limit=20;
  function showExtra(){
    const t=normalize(term.value.trim());
    const list=extra.filter(([y,c,pub,n])=>(!area.value||area.value===c)&&(!period.value||y===+period.value)&&
      (!t||normalize(n).includes(t)||normalize(pub).includes(t)));
    $("extra-count").textContent=num(list.length)+" Nennungen";
    $("extra-rows").replaceChildren(...list.slice(0,limit).map(([y,c,pub,n,sn,group])=>{
      const row=create("tr"),doc=create("td");
      doc.append(link(pub,sourceURL(pub,"")));
      row.append(create("td",y),create("td",officeName(c)),doc,create("td",n),create("td",sn),create("td",group));
      return row;
    }));
    more.hidden=limit>=list.length;
  }
  async function showPanel(){
    if(!panel.open||pending)return;
    pending=true;
    try{
      extra??=await load("fruehe-orte");
      limit=20;
      showExtra();
    }catch(e){$("extra-count").textContent=error(e)}
    finally{pending=false}
  }
  panel.ontoggle=term.oninput=period.onchange=area.onchange=showPanel;
  more.onclick=()=>{limit+=30;showExtra()};
  function checkHash(){
    if(location.hash==="#nachsuche"){
      panel.open=true;showPanel();
      panel.scrollIntoView();
    }
  }
  window.addEventListener("hashchange",checkHash);
  checkHash();
  const rows=await load("reihen");
  const offices=[...new Set(rows.map(r=>r[1]))].sort((a,b)=>officeName(a).localeCompare(officeName(b),"de"));
  for(const c of offices)$("volume-office").add(new Option(officeName(c)+" · "+c,c));
  if(offices.includes(params.get("amt")))$("volume-office").value=params.get("amt");
  function plot(){
    const code=$("volume-office").value;
    const series=Array.from({length:66},(_,i)=>({y:1960+i,n:0,withName:0,sample:0}));
    for(const [yr,office,n,withName,sample]of rows){
      if(code&&office!==code)continue;
      const v=series[yr-1960];v.n+=n;v.withName+=withName;v.sample+=sample;
    }
    const max=Math.max(...series.map(v=>v.n),1);
    const total=sum(series.map(v=>v.n)),named=sum(series.map(v=>v.withName));
    const show=v=>$("volume-stat").textContent=v?v.y+" · "+(v.n?num(v.n)+" Veröffentlichungen · "+num(v.withName)+" mit Erfindereintrag · "+num(v.sample)+" in der Stichprobe":"Keine Reihe erfasst"):num(total)+" Veröffentlichungen · "+num(named)+" mit Erfindereintrag";
    const nodes=series.map(v=>{
      const a=create("a");
      a.href="?jahr="+v.y+(code?"&amt="+code:"")+"#zeitraum";
      a.title=v.y+" · "+num(v.n)+" Veröffentlichungen · "+num(v.withName)+" mit Erfindereintrag";
      a.setAttribute("aria-label",a.title);
      a.style.setProperty("--all",v.n?Math.max(1,100*v.n/max)+"%":"0%");
      a.style.setProperty("--named",v.withName?Math.max(1,100*v.withName/max)+"%":"0%");
      if(v.y===point)a.setAttribute("aria-current","true");
      a.onfocus=a.onpointerenter=()=>show(v);
      a.onblur=a.onpointerleave=()=>show(null);
      return a;
    });
    $("volume").replaceChildren(...nodes);show(null);
  }
  $("volume-office").onchange=plot;
  plot();
}
init().then(setupIntervals).catch(e=>{$("umfang").textContent=error(e)});
