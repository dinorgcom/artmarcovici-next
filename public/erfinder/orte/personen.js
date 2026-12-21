import {read,num,pct,csv} from "./daten.js?v=20";

const get=id=>document.getElementById(id);
const methods=["","Erfinder-ID","EPA-Eintrag","Teamabgleich","Name und Ort","Einzelbeleg","Archiv-ID"];
const explanations=["","Erfinderkennung von PatentsView","Namens- und Adresseintrag beim Europäischen Patentamt",
  "Übereinstimmender Name oder Schreibvariante mit gemeinsamen Miterfindern","Vollständiger Name mit demselben Ort","Keine weitergehende Zusammenführung","Personenkennung aus dem britischen Quellenregister","Gleiche Namensform im selben Land und Jahr. Mehrere Personen können denselben Namen tragen."];
function role(doc){
  if(doc==="ES1H3")return "Urhebervermerk";
  if(/^ES\d+H[1-3]$/.test(doc))return "Anmelder oder Rechteinhaber";
  if(/^[A-Z]{2}HIST\d{4}N/.test(doc))return "Im Privileg genannt";
  if(/^FR1B[AB]/.test(doc))return "Anmeldung · Archives INPI";
  if(doc.startsWith("NARA"))return "US-Nationalarchiv";
  if(doc.startsWith("GBE"))return "In der Akte genannt";
  if(/^USX\d+H?I1$/.test(doc))return "Im Patent genannt";
  if(doc.startsWith("TUA"))return "Im Privilegienregister";
  if(doc==="NLH634"||doc.startsWith("BRP2N"))return "Urhebervermerk";
  if(/^(IPA|USDG|USBU)/.test(doc))return "Patentinhaber";
  if(doc.startsWith("NLH"))return "Person im Octrooien-Register";
  if(doc.startsWith("BRH"))return "Begünstigte Person";
  if(doc.startsWith("USX")||doc.startsWith("USG"))return "Patentinhaber";
  return /^GB1[6-8][0-9]{7}Ai?$/.test(doc)?"In der Akte genannt":"";
}
function make(tag,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function source(doc,gb,google){
  if(/^(JP|IT)\d+$/.test(doc)&&typeof gb==="string"&&/^https:\/\/(?:dl\.ndl\.go\.jp\/pid\/1090474\/1\/|www\.giulionatta\.it\/ITA\/|dgagaeta\.cultura\.gov\.it\/public\/|www\.jpo\.go\.jp\/|www\.shimadzu\.co\.jp\/|www\.tcmit\.org\/|jp-pearl\.com\/)/.test(gb))return gb;
  if(/^IT\d+$/.test(doc)&&typeof gb==="string"&&gb.startsWith("https://www.gazzettaufficiale.it/eli/gu/"))return gb;
  if(/^[A-Z]{2}HIST\d{4}N/.test(doc)){
    if(typeof gb==="string"&&/^https:\/\/(?:copyrighthistory\.org|catalogue\.museogalileo\.it|ifc\.dpz\.es|msa\.maryland\.gov|ipmall\.info|en\.wikisource\.org|upload\.wikimedia\.org|archive\.org|www\.dbnl\.org|adcs\.mijnweb\.site|musee-archeologienationale\.fr)\//.test(gb))return gb;
    return new URL("/erfinder/fruehregister?q="+encodeURIComponent(doc)+"#akte",location.href).href;
  }
  if(/^ES\d+H[1-3]$/.test(doc))return "https://patents.google.com/patent/"+doc+"/en";
  if(google)return "https://patents.google.com/patent/"+encodeURIComponent(google)+"/en";
  if(/^FR1B[AB]/.test(doc))return "https://archives.inpi.fr/ark:55749/"+encodeURIComponent(gb);
  if(doc.startsWith("GBE"))return "https://archive.org/download/english-patents-of-inventions-1617/English_Patents_of_Inventions_1617.pdf#page="+Number(gb);
  if(doc.startsWith("NARA"))return "https://catalog.archives.gov/id/"+Number(gb);
  if(/^USX\d+H?I1$/.test(doc))return "https://patents.google.com/patent/"+encodeURIComponent(doc)+"/en";
  if(doc.startsWith("USDG"))return "https://archive.org/download/digestofpatentsi00unit/digestofpatentsi00unit.pdf#page="+Number(gb);
  if(doc.startsWith("USBU"))return "https://archive.org/download/listpatentsfori00burkgoog/listpatentsfori00burkgoog.pdf#page="+Number(gb);
  if(/^BRP[234]N/.test(doc))return "https://nupep.com.br/base-de-dados/";
  if(doc.startsWith("TUA"))return "https://www.tuwien.at/fileadmin/Assets/dienstleister/universitaetsarchiv/Erfindungsprivilegien_online_mit_Text.pdf#page="+Number(gb);
  if(doc.startsWith("NLH"))return "https://www.nationaalarchief.nl/onderzoeken/index/nt00315/"+encodeURIComponent(gb);
  if(doc.startsWith("BRH"))return "https://nupep.com.br/base-de-dados/";
  if(doc.startsWith("USX")||doc.startsWith("IPA"))return "https://ipmall.info/content/patent-history-materials-index-list-all-us-patents-and-patentees-1790-1829";
  if(doc.startsWith("USG")){
    const volume={"1834":"SERIALSET-00272_00_00-036-0055-0000","1835":"SERIALSET-00288_00_00-007-0064-0000","1836":"SERIALSET-00304_00_00-032-0174-0000"}[doc.slice(3,7)];
    return "https://www.govinfo.gov/content/pkg/"+volume+"/pdf/"+volume+".pdf#page="+Number(gb);
  }
  return gb!=null?
    "https://huggingface.co/datasets/matthewleechen/300YearsOfBritishPatents/viewer/default/train?row="+gb:
    "https://patents.google.com/patent/"+encodeURIComponent(doc)+"/de";
}

// TOP1 has one sorted key per (topic, name filter, country), followed by
// profile counts, eligible mentions, example references and integer scores.
// Country 255 represents the full map. Bit 31 signals a tie across the cutoff.
export function unpack(bytes,year){
  const head=new DataView(bytes);
  const groups=head.getUint32(8,true),entries=head.getUint32(12,true),labels=head.getUint32(16,true);
  if(head.getUint32(0)!==0x544f5031||head.getUint32(4,true)!==year||
     20+groups*12+entries*6>=bytes.byteLength)throw new Error("Ungültige Ranglistendatei");
  let offset=20;
  const col=(Type,n)=>{
    const a=new Type(bytes,offset,n);
    offset+=a.byteLength;
    return a;
  };
  const keys=col(Uint32Array,groups),sizes=col(Uint32Array,groups),counts=col(Uint32Array,groups);
  const refs=col(Uint32Array,entries),votes=col(Uint16Array,entries);
  const start=new Uint32Array(groups+1);
  for(let i=0;i<groups;i++)start[i+1]=start[i]+Math.min(10,sizes[i]&0x7fffffff);
  const records=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,offset)));
  if(records.length!==labels||start[groups]!==entries)throw new Error("Unvollständige Rangliste");
  return key=>{
    let lo=0,hi=groups;
    while(lo<hi){
      const mid=(lo+hi)>>>1;
      if(keys[mid]<key)lo=mid+1;else hi=mid;
    }
    if(keys[lo]!==key)return null;
    const rows=[];
    let rank=0;
    for(let i=start[lo];i<start[lo+1];i++){
      const [name,doc,cc,method,gb,google,sourceRole]=records[refs[i]];
      const n=votes[i];
      if(!rows.length||n!==votes[i-1])rank=rows.length+1;
      rows.push({name,doc,cc,method,n,rank,sourceRole,url:source(doc,gb,google)});
    }
    return {rows,eligible:counts[lo],profiles:sizes[lo]&0x7fffffff,tied:!!(sizes[lo]>>>31)};
  };
}

export class Leaders{
  constructor(meta,countryName,toYear,stop,highlight){
    this.countryName=countryName;
    this.highlight=highlight;
    this.countries=meta.countries;
    this.topics=meta.topics.map(t=>t[0]);
    this.origins=["alle","europa","asien","afrika","amerika","ozeanien","mehrere","uebergreifend","offen","fehlend",
      ...Object.keys(meta.names.meta).sort()];
    this.years=new Map();
    this.requests=new Map();
    get("leaders-year").replaceChildren(...meta.annual.map(([year])=>new Option(year,year)));
    get("leaders-year").onchange=e=>toYear(e.target.selectedIndex);
    get("leaders-prev").onclick=()=>toYear(this.selection.period-1);
    get("leaders-next").onclick=()=>toYear(this.selection.period+1);
    get("to-top10").onclick=stop;
    this.stop=stop;
    get("csv-leaders").onclick=()=>this.download();
    // Both views share one request and the same ranked rows.
    this.near=new Set();
    this.observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting)this.near.add(entry.target);
        else this.near.delete(entry.target);
      }
      if(this.near.size&&this.pending)this.schedule();
    },{rootMargin:"400px 0px"});
    this.observer.observe(get("top10"));
    this.observer.observe(get("inventors"));
  }
  busy(active){
    for(const id of ["leaders-body","quick-body"])get(id).setAttribute("aria-busy",String(active));
  }
  // During playback only the visible side column needs each successive year.
  follow(){
    return this.near.has(get("inventors"))&&!navigator.connection?.saveData;
  }
  request(y){
    if(this.years.has(y))return Promise.resolve(this.years.get(y));
    if(this.requests.has(y))return this.requests.get(y).promise;
    const controller=new AbortController();
    const promise=read("top/"+y,controller.signal).then(data=>{
      if(controller.signal.aborted)return;
      const lookup=unpack(data,y);
      this.years.set(y,lookup);
      if(this.years.size>2)this.years.delete(this.years.keys().next().value);
      return lookup;
    }).finally(()=>{
      if(this.requests.get(y)?.controller===controller)this.requests.delete(y);
    });
    this.requests.set(y,{controller,promise});
    return promise;
  }
  preload(y){
    if(this.follow())return this.request(y).catch(()=>{});
  }
  message(text,action,label){
    for(const prefix of ["leaders","quick"]){
      const status=get(prefix+"-status"),list=get(prefix+"-list");
      status.replaceChildren(text);
      if(action){
        const b=make("button",label);
        b.type="button";b.onclick=action;status.append(" ",b);
      }
      status.hidden=false;
      list.hidden=true;
      list.replaceChildren();
    }
    get("leaders-summary").textContent="";
    get("csv-leaders").disabled=true;
  }
  update(s){
    this.selection=s;
    const {y,period,country,topic,origin,count,playing}=s;
    get("leaders-stamp").textContent=y;
    get("leaders-year").value=y;
    get("leaders-prev").disabled=period===0;
    get("leaders-next").disabled=period===get("leaders-year").length-1;
    const filter=origin.id==="alle"?origin.label:"Namensfilter „"+origin.label+"“";
    get("leaders-context").textContent=[country.label,topic.label,filter].join(" · ");
    const place=get("quick-place");
    place.textContent=y+" · "+country.label;
    place.title=place.textContent+" · "+topic.label+" · "+filter;
    get("leaders-origin").hidden=origin.id==="alle";
    for(const id of ["leaders-summary","leaders-status"])get(id).setAttribute("aria-live",playing?"off":"polite");
    clearTimeout(this.timer);
    this.pending=false;
    this.result=null;
    this.busy(false);
    for(const [key,req] of this.requests){
      if(key!==y||!count){
        req.controller.abort();
        this.requests.delete(key);
      }
    }
    if(!count){
      this.message("Für diese Auswahl gibt es "+y+" keine verorteten Nennungen.");
    }else if(this.years.has(y)){
      this.render();
    }else if(playing&&!this.follow()){
      this.message("Die Zeitreihe läuft.",this.stop,"Anhalten und Top 10 ansehen");
    }else{
      this.pending=true;
      this.message( "Die Rangliste für "+y+" wird geladen …");
      this.busy(true);
      if(this.near.size)this.schedule();
    }
  }
  schedule(){
    clearTimeout(this.timer);
    this.timer=setTimeout(()=>this.fetchYear(),this.selection.playing?0:175);
  }
  async fetchYear(){
    if(!this.pending)return;
    this.pending=false;
    const current=this.selection;
    try{
      await this.request(current.y);
      if(this.selection===current)this.render();
    }catch(error){
      if(this.selection!==current)return;
      this.message("Die Rangliste ist gerade nicht verfügbar.",()=>this.update(this.selection),"Erneut versuchen");
      console.warn(error);
    }finally{
      if(this.selection===current)this.busy(false);
    }
  }
  render(){
    const {y,country,topic,origin,count,weighted}=this.selection;
    const code=country.id==="welt"?255:this.countries.indexOf(country.id);
    const key=this.topics.indexOf(topic.id)*65536+this.origins.indexOf(origin.id)*256+code;
    // Keep the displayed year in cache when stepping back and resuming playback.
    const lookup=this.years.get(y);
    this.years.delete(y);
    this.years.set(y,lookup);
    const result=lookup(key);
    if(!result){
      this.message(num(count)+(count===1?" verortete Nennung.":" verortete Nennungen.")+" Kein Personenname hat die Namensprüfung bestanden.");
      return;
    }
    this.result=result;
    const {rows,eligible,tied,profiles}=result;
    const sum=rows.reduce((a,b)=>a+b.n,0);
    const quick=get("quick-list");
    quick.replaceChildren(...rows.map(row=>this.quickRow(row,country.id==="welt")));
    quick.hidden=false;
    get("quick-status").hidden=true;
    const list=get("leaders-list");
    list.replaceChildren(...rows.map(row=>this.row(row)));
    list.classList.toggle("single",rows.length<=5);
    list.style.setProperty("--lines",rows.length<=5?rows.length:Math.ceil(rows.length/2));
    list.hidden=false;
    get("leaders-status").hidden=true;
    get("csv-leaders").disabled=false;
    const details=[];
    if(profiles>rows.length)details.push("Die zehn angezeigten Einträge umfassen "+num(sum)+" von "+num(eligible)+" auswertbaren Nennungen ("+pct(sum,eligible)+").");
    else if(profiles===1)details.push("Ein Eintrag mit "+num(sum)+(sum===1?" Nennung.":" Nennungen."));
    else details.push("Alle "+num(profiles)+" Einträge mit zusammen "+num(eligible)+" Nennungen.");
    if(rows.length>1&&rows.at(-1).rank===1)details.push("Alle angezeigten Einträge teilen sich Rang 1.");
    if(tied)details.push("Weitere Einträge liegen mit dem letzten Platz gleichauf.");
    const labels=new Set(rows.map(r=>r.cc+" "+r.name.normalize("NFC").toLowerCase().replace(/[.,\s]+/g,"")));
    if(labels.size<rows.length)details.push("Ähnliche oder gleiche Namen bleiben hier getrennt, weil die Belege für eine Zusammenführung fehlen oder einander widersprechen.");
    if(count>eligible)details.push(count-eligible===1?"Eine weitere Nennung entfällt bei der Namensprüfung.":num(count-eligible)+" weitere Nennungen entfallen bei der Namensprüfung.");
    if(weighted)details.push("Die Karte zeigt Patentanteile. Hier zählen ganze Nennungen.");
    get("leaders-summary").textContent=details.join(" ");
  }
  quickRow({name,doc,cc,n,rank,url,sourceRole},world){
    const item=make("li"),link=make("a");
    item.value=rank;
    link.href=url;link.target="_blank";link.rel="noopener noreferrer";
    const label=name+" · "+this.countryName(cc)+ " ("+(sourceRole||role(doc)||"Patentadresse")+") · "+num(n)+(n===1?" Nennung":" Nennungen");
    link.title=label+" · Beleg "+doc+" öffnen";
    link.setAttribute("aria-label","Platz "+rank+" · "+link.title+" (neuer Tab)");
    const title=make("strong",name);
    title.dir="auto";
    link.append(make("span",rank+"."),title);
    if(world)link.append(make("small",cc),make("em",this.countryName(cc)));
    link.append(make("b",num(n)));
    link.onmouseenter=link.onfocus=()=>this.highlight(cc);
    link.onmouseleave=link.onblur=()=>this.highlight(null);
    item.append(link);
    return item;
  }
  row({name,doc,cc,method,n,rank,url,sourceRole}){
    const item=make("li");
    item.value=rank;
    const place=make("span",rank+".","leader-rank");
    place.setAttribute("aria-label","Platz "+rank);
    const person=make("div",null,"person");
    const label=make("strong",name);
    label.dir="auto";
    const note=make("span",this.countryName(cc)+" · "+(sourceRole||role(doc)||methods[method]));
    note.title=explanations[method];
    person.append(label,note);
    const link=make("a",doc);
    link.href=url;link.target="_blank";link.rel="noopener noreferrer";
    link.setAttribute("aria-label","Beispielbeleg "+doc+" für "+name+" öffnen");
    link.title="Beispielbeleg für "+name;
    const mark=make("span"," ↗");mark.setAttribute("aria-hidden","true");link.append(mark);
    const amount=make("b",num(n));
    amount.setAttribute("aria-label",num(n)+(n===1?" Nennung":" Nennungen"));
    item.append(place,person,link,amount);
    return item;
  }
  download(){
    if(!this.result)return;
    const {y,country,topic,origin}=this.selection;
    const rows=this.result.rows.map(r=>[y,topic.label,origin.label,country.label,r.rank,r.name,this.countryName(r.cc),
      r.n,r.sourceRole||role(r.doc)||"Erfindernennung",methods[r.method],r.doc,r.url]);
    csv(["biest-erfinder",y,country.id,topic.id,origin.id].join("-"),
      ["Jahr","Fachgebiet","Namensfilter","Gebiet","Rang","Name","Land der Ortsangabe","Nennungen","Rolle","Zuordnung","Beispielbeleg","Quelle"],rows);
  }
}
