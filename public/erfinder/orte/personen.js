import {read,num,pct,csv} from "./daten.js?v=4";

const get=id=>document.getElementById(id);
const methods=["","Erfinder-ID","EPA-Eintrag","Teamabgleich","Name und Ort","Einzelbeleg"];
const explanations=["","Erfinderkennung von PatentsView","Namens- und Adresseintrag beim Europäischen Patentamt",
  "Übereinstimmender Name oder Schreibvariante mit gemeinsamen Miterfindern","Vollständiger Name mit demselben Ort","Keine weitergehende Zusammenführung"];
function make(tag,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function source(doc,gb){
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
      const [name,doc,cc,method,gb]=records[refs[i]];
      const n=votes[i];
      if(!rows.length||n!==votes[i-1])rank=rows.length+1;
      rows.push({name,doc,cc,method,n,rank,url:source(doc,gb)});
    }
    return {rows,eligible:counts[lo],profiles:sizes[lo]&0x7fffffff,tied:!!(sizes[lo]>>>31)};
  };
}

export class Leaders{
  constructor(meta,countryName,toYear,stop){
    this.countryName=countryName;
    this.countries=meta.countries;
    this.topics=meta.topics.map(t=>t[0]);
    this.origins=["alle","europa","asien","afrika","amerika","ozeanien","mehrere","uebergreifend","offen","fehlend",
      ...Object.keys(meta.names.meta).sort()];
    this.years=new Map();
    get("leaders-year").replaceChildren(...meta.annual.map(([year])=>new Option(year,year)));
    get("leaders-year").onchange=e=>toYear(e.target.selectedIndex);
    get("leaders-prev").onclick=()=>toYear(this.selection.period-1);
    get("leaders-next").onclick=()=>toYear(this.selection.period+1);
    get("to-top10").onclick=stop;
    this.stop=stop;
    get("csv-leaders").onclick=()=>this.download();
    this.near=false;
    this.observer=new IntersectionObserver(([entry])=>{
      this.near=entry.isIntersecting;
      if(this.near&&this.pending)this.schedule();
    },{rootMargin:"400px 0px"});
    this.observer.observe(get("top10"));
  }
  message(text,action,label){
    const status=get("leaders-status");
    status.replaceChildren(text);
    if(action){
      const b=make("button",label);
      b.type="button";b.onclick=action;status.append(" ",b);
    }
    status.hidden=false;
    get("leaders-list").hidden=true;
    get("leaders-list").replaceChildren();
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
    get("leaders-origin").hidden=origin.id==="alle";
    clearTimeout(this.timer);
    this.pending=false;
    this.result=null;
    get("leaders-body").setAttribute("aria-busy","false");
    if(this.loading&&(this.loading.y!==y||playing||!count)){
      this.loading.controller.abort();this.loading=null;
    }
    if(!count){
      this.message("Für diese Auswahl gibt es "+y+" keine verorteten Nennungen.");
    }else if(playing){
      this.message("Die Zeitreihe läuft.",this.stop,"Anhalten und Top 10 ansehen");
    }else if(this.years.has(y)){
      this.render();
    }else{
      this.pending=true;
      this.message("Die Erfinderrangliste für "+y+" wird geladen …");
      get("leaders-body").setAttribute("aria-busy","true");
      if(this.near)this.schedule();
    }
  }
  schedule(){
    clearTimeout(this.timer);
    this.timer=setTimeout(()=>this.fetchYear(),175);
  }
  async fetchYear(){
    if(!this.pending||this.loading)return;
    const {y}=this.selection,request={y,controller:new AbortController()};
    this.loading=request;
    try{
      const data=await read("top/"+y,request.controller.signal);
      if(this.loading!==request)return;
      this.years.set(y,unpack(data,y));
      if(this.years.size>2)this.years.delete(this.years.keys().next().value);
      this.render();
    }catch(error){
      if(this.loading!==request)return;
      this.message("Die Rangliste ist gerade nicht verfügbar.",()=>this.update(this.selection),"Erneut versuchen");
      console.warn(error);
    }finally{
      if(this.loading===request){
        this.loading=null;this.pending=false;
        get("leaders-body").setAttribute("aria-busy","false");
      }
    }
  }
  render(){
    const {y,country,topic,origin,count,weighted}=this.selection;
    const code=country.id==="welt"?255:this.countries.indexOf(country.id);
    const key=this.topics.indexOf(topic.id)*65536+this.origins.indexOf(origin.id)*256+code;
    const result=this.years.get(y)(key);
    if(!result){
      this.message(num(count)+(count===1?" verortete Nennung.":" verortete Nennungen.")+" Kein Personenname hat die Namensprüfung bestanden.");
      return;
    }
    this.result=result;
    const {rows,eligible,tied,profiles}=result;
    const sum=rows.reduce((a,b)=>a+b.n,0);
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
  row({name,doc,cc,method,n,rank,url}){
    const item=make("li");
    item.value=rank;
    const place=make("span",rank+".","leader-rank");
    place.setAttribute("aria-label","Platz "+rank);
    const person=make("div",null,"person");
    const label=make("strong",name);
    label.dir="auto";
    const note=make("span",this.countryName(cc)+" · "+methods[method]);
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
      r.n,methods[r.method],r.doc,r.url]);
    csv(["biest-erfinder",y,country.id,topic.id,origin.id].join("-"),
      ["Jahr","Fachgebiet","Namensfilter","Gebiet","Rang","Erfindername","Land der Patentadresse","Nennungen","Zuordnung","Beispielbeleg","Quelle"],rows);
  }
}
