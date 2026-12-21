import {choices, chooseTags, csv, fetchBytes, num, plain} from "../orte/daten.js?v=14";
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
const fileCache=new Map();
async function load(path) {
  if(fileCache.has(path))return fileCache.get(path);
  const bytes=await fetchBytes(new URL(path+".bin?v=1",import.meta.url));
  const data=new Uint8Array(bytes);
  const result=data[0]===31
    ?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))).json()
    :JSON.parse(new TextDecoder().decode(bytes));
  if(fileCache.size>=8)fileCache.delete(fileCache.keys().next().value);
  if(path.includes("/"))fileCache.set(path,result);
  return result;
}
const reasons={
  atlas:"Namensatlas",source:"Quellennachweis",review:"Einzelprüfung",index:"Historisches Namenverzeichnis",
  dictionary:"Namenlexikon",form:"Formhinweis",register:"Registerhinweis",historical:"Historisches Register",
  component:"Namensbestandteil",variant:"Schreibvariante",end:"Namensendung",open:"Ohne Zuordnung",
  uncertain:"Unklar",multi:"Mehrdeutig"
};
const weak=new Set(["form","variant","register","historical","component","end"]);
const selectors=["jahr","amt","rolle","land","gebiet","fach"];
const params=new URLSearchParams(location.search);
const normalize=s=>plain(s).replace(/[’' .-]+/g,"");
const baseYears=Array.from({length:50},(_,i)=>1850+i);
const sum=arr=>arr.reduce((s,n)=>s+n,0);
const sources={FR:"Frankreich",CH:"Schweiz",DK:"Dänemark",ES:"Spanien",BR:"Brasilien",DE:"Deutschland",AT:"Österreich",FI:"Finnland"};
const officeName=c=>sources[c]||c;
function sourceURL(pub,ref){
  if(pub.startsWith("FR"))return "https://archives.inpi.fr/ark:55749/"+ref;
  if(pub.startsWith("BR"))return "https://nupep.com.br/base-de-dados/";
  return "https://patents.google.com/patent/"+pub+"/en";
}
const error=e=>{console.error(e);return "Daten konnten nicht geladen werden. Bitte erneut versuchen."};
async function init(){
  const [m,[names,data]]=await Promise.all([load("index"),load("namen")]);
  const entries=m.years.reduce((s,v)=>s+v[2],0);
  const docs=m.years.reduce((s,v)=>s+v[1],0);
  const cn=cc=>cc==="ZZ"?"Ort offen":m.cc[cc]?.[0]||cc;
  const nameKeys=names.map(([sn])=>normalize(sn));
  const [unique,regional,unknown]=m.stats;
  $("umfang").textContent=num(entries)+" zusätzliche Nennungen in "+num(docs)+" Akten aus "+m.offices.length+" Patentämtern. Alle sind in der Weltkarte enthalten.";
  $("abdeckung").textContent=num(unique)+" verschiedene Schreibweisen. Bei "+num(regional)+" Nennungen gibt es einen regionalen Hinweis zum Familiennamen. "+num(entries-regional-unknown)+" sind mehrdeutig oder gebietsübergreifend, "+num(unknown)+" bleiben offen.";
  const options=choices(m);
  const add=(id,text,k)=>$(id).add(new Option(text,k));
  for(const [cc,start,end,...v]of m.offices){
    const tr=create("tr");
    for(const s of [officeName(cc),start===end?start:start+"–"+end,...v.map(num)])tr.append(create("td",s));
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
    for(const id of selectors)if($(id).value!==defaults[id])url.searchParams.set(id,$(id).value);
    if($("suche").value)url.searchParams.set("suche",$("suche").value);
    if(strict)url.searchParams.set("streng",1);
    history.replaceState(null,"",url);
    const target=new URL("/erfinder/weltkarte",url);
    target.searchParams.set("jahr",y||1899);
    for(const [s,t]of [["land","land"],["gebiet","name"],["fach","fach"]]){
      if($(s).value!==defaults[s]&&$(s).value!=="ZZ"&&!(strict&&s==="gebiet"))target.searchParams.set(t,$(s).value);
    }
    $("zur-karte").href=target;
    $("zur-karte").textContent="Weltkarte "+(y||1899)+" ↗";
  }
  const bars=baseYears.map(yr=>{
    const b=button("",()=>setYear(yr),"year-bar");
    b.append(create("span"));
    b.onpointerenter=b.onfocus=()=>{$("wert").textContent=b.title};
    b.onpointerleave=b.onblur=()=>{$("wert").textContent=y?bars[y-1850].title:"Jahr im Diagramm wählen"};
    $("balken").append(b);
    return b;
  });
  function update(reset=false){
    y=Number($("jahr").value);strict=$("streng").checked;
    const search=normalize($("suche").value.trim()),country=$("land").value,office=$("amt").value,role=$("rolle").value;
    const match=chooseTags(m,options.origin.find(t=>t.id===$("gebiet").value));
    const [topic,,fields]=m.topics.find(t=>t[0]===$("fach").value);
    const classes=Array.from({length:37},(_,i)=>topic==="alle"||(topic==="offen"?i===0:fields.includes(i)));
    const allow=names.map((_,i)=>match[tag(i)]&&(!search||nameKeys[i].includes(search)));
    filterName=i=>allow[i];
    filterRow=(off,r,cc,f)=>(!office||off===office)&&(!role||r===Number(role))&&(country==="welt"||cc===country)&&classes[f];
    const years=new Uint32Array(50);
    counts=new Uint32Array(names.length);
    for(let i=0;i<data.length;i+=7){
      const id=data[i],yr=data[i+1];
      if(!filterName(id)||!filterRow(m.offices[data[i+2]][0],data[i+3],m.countries[data[i+4]],data[i+5]))continue;
      years[yr-1850]+=data[i+6];
      if(!y||yr===y)counts[id]+=data[i+6];
    }
    list=[];
    for(let i=0;i<counts.length;i++)if(counts[i])list.push(i);
    list.sort((a,b)=>counts[b]-counts[a]||a-b);
    const highest=Math.max(1,...years);
    bars.forEach((bar,i)=>{
      const title=baseYears[i]+" · "+num(years[i])+" Nennungen";
      bar.title=title;bar.setAttribute("aria-label",title);
      bar.setAttribute("aria-pressed",y===i+1850);
      bar.firstChild.style.height=years[i]?Math.max(2,100*years[i]/highest)+"%":"0";
    });
    $("wert").textContent=y?bars[y-1850].title:"Jahr im Diagramm wählen";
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
    if(!list.length)box.append(create("p","Keine passenden Namen in den Ergänzungen. Die Weltkarte umfasst weitere Quellen."));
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
    load("belege/"+Math.floor(id/1000)).then(proofs=>{
      if(token!==version)return;
      const [note,other,refs]=proofs[id%1000];
      if(note)evidence.append(note+" ");
      if(other)evidence.append("Vergleichsform „"+other+"“. ");
      refs.forEach(([url,text],i)=>evidence.append(link(refs.some(([u,t])=>u!==url&&t===text)?text+" "+(i+1):text,url)," "));
    }).catch(e=>{evidence.textContent=error(e)});
    const years=new Uint32Array(50);
    for(let i=0;i<data.length;i+=7)if(data[i]===id&&filterRow(m.offices[data[i+2]][0],data[i+3],m.countries[data[i+4]],data[i+5]))
      years[data[i+1]-1850]+=data[i+6];
    const yearsWithRows=baseYears.filter(yr=>years[yr-1850]);
    const yr=y||yearsWithRows.reduce((a,b)=>years[a-1850]>=years[b-1850]?a:b);
    for(const v of yearsWithRows){
      const b=button(v+" · "+num(years[v-1850]),()=>showYear(v),"year-choice");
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
        for(const [doc,sid,full,cc,town,why] of rows){
          if(sid!==id)continue;
          const [pub,date,title,ref,fac,role,field]=docs[doc];
          if(!filterRow(pub.slice(0,2),role,cc,field))continue;
          const office=pub.slice(0,2);
          const url=sourceURL(pub,ref);
          records.push({pub,date,title,ref,fac,role,field,full,cc,town,why:whys[why],url,office});
        }
        if(records.length!==years[year-1850])throw Error("Abweichende Zahl der Jahresbelege");
        $("info").replaceChildren(create("b",year+" · "+num(records.length)+(records.length===1?" Nennung":" Nennungen")));
        const map=new URL($("zur-karte").href);
        map.searchParams.set("jahr",year);
        const a=create("a","Zur Karte "+year+" ↗");a.href=map;
        $("info").append(a);
        let cursor=0;
        function more(){
          for(const row of records.slice(cursor,cursor+10)){
            const {pub,date,title,ref,fac,role,field,full,cc,town,why,url,office}=row;
            const doc=create("article");
            doc.append(create("h3",full||names[id][0]+" · nur Familienname"));
            doc.append(create("p",m.role[role]+" · "+[town,cn(cc)].filter(Boolean).join(", ")));
            if(title)doc.append(create("p",title,"doc-title"));
            doc.append(create("small",[date,why,field?m.labels[field]:null].filter(Boolean).join(" · ")));
            const links=create("div","","links");
            links.append(link(officeName(office)+" · "+(office==="BR"?ref:pub),url));
            if(fac)links.append(link("FranceArchives","https://francearchives.gouv.fr/facomponent/"+fac));
            doc.append(links);
            if(office!=="FR"&&office!=="BR"&&ref)doc.append(create("small",ref,"locator"));
            $("dokumente").append(doc);
          }
          cursor+=10;$("mehr").hidden=cursor>=records.length;
        }
        $("mehr").onclick=more;more();
      }catch(e){if(token===version&&request===slot)$("info").textContent=error(e)}
    }
    showYear(yr);
  }
  $("csv").onclick=()=>csv("Patentnamen-"+(y||"1850-1899"),
    ["Jahr","Familienname","Nennungen","Namensraum","Hinweis","Patentamt","Rolle","Ortsland","Namensfilter","Fachgebiet","Strenger Modus"],
    list.map(i=>[y||"1850–1899",names[i][0],counts[i],label(i),reason(i),...selectors.slice(1).map(k=>$(k).selectedOptions[0].textContent),strict?"ja":"nein"]));
  $("jahr-csv").onclick=async()=>{
    const versionAtClick=version, year=y;
    const btn=$("jahr-csv");
    btn.disabled=true;
    try{
      const [docs,rows,whys]=await load("jahre/"+year);
      if(versionAtClick!==version)return;
      const records=[];
      for(const [di,i,full,cc,town,wi] of rows){
        const [pub,date,title,ref,fac,role,field]=docs[di];
        if(!filterName(i)||!filterRow(pub.slice(0,2),role,cc,field))continue;
        records.push([year,date,officeName(pub.slice(0,2)),pub,full,names[i][0],m.role[role],label(i),reason(i),cn(cc),town,whys[wi],
          field?m.labels[field]:"Ohne Fachzuordnung",title,sourceURL(pub,ref),ref,fac?"https://francearchives.gouv.fr/facomponent/"+fac:"",strict?"ja":"nein"]);
      }
      csv("Patentakten-"+year,
        ["Jahr","Datum","Amt","Kennung","Name mit Vorname oder Initialen","Familienname","Rolle","Namensraum","Hinweis","Ortsland","Stadt","Belegart","Fachschätzung","Titel oder Textauszug","Quelle","Fundstelle","FranceArchives","Strenger Modus"],records);
    }catch(e){$("info").textContent=error(e)}
    finally{btn.disabled=false}
  };
  $("weiter").onclick=()=>{limit+=30;renderList()};
  $("alle").onclick=()=>setYear(0);
  $("filter").onsubmit=e=>e.preventDefault();
  $("filter").onreset=()=>{setTimeout(()=>{$("streng").checked=false;update(true)},0)};
  $("streng").onchange=()=>update(true);
  for(const k of selectors)$(k).onchange=()=>update(true);
  let timer;
  $("suche").oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>update(true),140)};
  $("auswahl").hidden=false;
  update(true);
}
init().catch(e=>{$("umfang").textContent=error(e)});
