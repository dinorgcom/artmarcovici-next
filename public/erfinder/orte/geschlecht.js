import {load,num,pct,csv,publications} from "./daten.js?v=20";

import {vergleich} from "./anteil.js?v=3";
import {compare} from "./schrift.js?v=1";

const el=id=>document.getElementById("est-"+id);
const set=(id,value)=>{el(id).textContent=value};
const source=publications?"Internationale Stichprobe":"Hauptreihe";

export class Estimates {
  constructor(onYear){
    this.root=document.getElementById("geschlecht");
    this.root.hidden=false;
    this.onYear=onYear;
    el("open").hidden=publications;
    if(publications){
      this.share=vergleich(onYear);
      el("new").href="#frauenanteil";
    }
    this.slider=el("slider");
    this.slider.oninput=()=>onYear(+this.slider.value);
    this.slider.onpointermove=e=>this.preview(e);
    this.slider.onpointerleave=this.slider.onpointerdown=()=>{el("hover").hidden=true};
    el("only").onchange=()=>this.draw();
    this.knownOnly=false;
    for(const mode of ["known","all"])el(mode).onclick=()=>{
      this.knownOnly=mode==="known";
      el("known").setAttribute("aria-pressed",String(this.knownOnly));
      el("all").setAttribute("aria-pressed",String(!this.knownOnly));
      set("mode-note",this.knownOnly?"Diagramm ohne unklare Fälle ab 30 schätzbaren Nennungen. Die Zahlen oben beziehen sich weiter auf alle.":"Im Diagramm siehst du alle drei Anteile.");
      this.key=null;
      this.draw();
    };
    el("csv").onclick=()=>this.download();
    set("basis",publications?
      "Internationale Stichprobe ab 1960. Alle Erfindernennungen des Registers sind einbezogen. Für einen Ländervergleich zählt ausschließlich das dokumentierte Ortsland. 2025 endet am 23. Oktober.":
      "Hauptreihe ab 1836. Die Auswertung nutzt Erfinderfelder aus PatentCity, CIPO, EPO, PatentsView und den historischen Ergänzungen aus Google Patents ab 1850. Ältere Zusatzregister mit uneinheitlichen Rollen fehlen hier. Die jüngsten Jahrgänge sind unvollständig.");
    this.fetchSeries();
    if(publications){
      import("./pinyin.js?v=3").then(async({study})=>{
        this.check=await study(onYear);
        if(this.state)this.check(this.state.y);
      }).catch(error=>console.warn("Datenprüfung nicht geladen",error));
    }
  }
  async fetchSeries(){
    try{
      this.data=await load("geschlecht");
    }catch{
      const retry=document.createElement("button");
      retry.textContent="Erneut laden";
      retry.onclick=()=>this.fetchSeries();
      el("wait").replaceChildren("Die Vornamenschätzung ist gerade nicht verfügbar. ",retry);
      return;
    }
    if(publications){
      try{
        const layer=await load("schrift");
        this.compare=compare(layer,this.onYear);
        this.adjusted=layer.bins;
        this.plus=true;
        el("study").hidden=false;
        for(const mode of ["plus","wipo"])el(mode).onclick=()=>{
          this.plus=mode==="plus";
          el("plus").setAttribute("aria-pressed",String(this.plus));
          el("wipo").setAttribute("aria-pressed",String(!this.plus));
          this.key=null;
          this.draw();
        };
      }catch(error){
        console.warn("Originalzeichen",error);
        el("fallback").hidden=false;
      }
    }
    const all=this.data.bins.alle_welt;
    this.first=all[0][0];
    this.last=all.at(-1)[0];
    this.slider.min=this.first;
    this.slider.max=this.last;
    set("source","Vornamenschätzung · "+source+" · "+this.first+"–"+this.last);
    const step=publications?20:50;
    const years=[this.first];
    for(let i=Math.ceil(this.first/step)*step;i<this.last;i+=step)
      if(i-this.first>=step*.48&&this.last-i>=step*.48)years.push(i);
    years.push(this.last);
    for(const y of years){
      const label=document.createElement("span");
      label.textContent=y;
      label.style.left=this.position(y);
      el("axis").append(label);
    }
    el("wait").hidden=true;
    el("content").hidden=false;
    this.draw();
    if(location.hash==="#geschlecht")this.root.scrollIntoView({behavior:"instant"});
    if(["#vornamencheck","#schriftzeichen","#frauenanteil"].includes(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:"instant"});
  }
  position(y){
    return 100*(y-this.first+.5)/(this.last-this.first+1)+"%";
  }
  update(y,cc,place,topic,field){
    this.state={y,cc,place,topic,field};
    this.check?.(y);
    if(publications)this.share(y);
    else el("new").href="?quelle=publikationen&jahr="+(y<1960?2024:y)+"#frauenanteil";
    this.draw();
  }
  draw(){
    if(!this.data||!this.state)return;
    const {y,cc,place,topic,field}=this.state;
    this.compare?.(y);
    if(!publications)el("open").href="?quelle=publikationen&jahr="+(y<1985?2024:y)+"#schriftzeichen";
    const scope=cc==="welt"&&el("only").checked?"ort":cc;
    const key=topic+"_"+scope;
    if(this.key!==key){
      this.key=key;
      this.place=cc!=="welt"?place:scope==="ort"?"Weltweit mit Ortsland":"Weltweit, auch ohne Ortsland";
      el("loc").hidden=cc!=="welt";
      set("scope",this.place+" · "+field+" · Alle Nennungen vor Namensfilter und Patentgewichtung");
      const base=this.data.bins[key]||[];
      this.base=new Map(base.map(row=>[row[0],row]));
      const updates=new Map((this.adjusted?.[key]||[]).map(row=>[row[0],row]));
      this.rows=base.map(row=>{
        const [year,n]=row,update=updates.get(year);
        return this.plus&&update?[year,n,...update.slice(1)]:row;
      });
      this.byYear=new Map(this.rows.map(row=>[row[0],row]));
      el("csv").disabled=!this.rows.length;
      const bars=document.createDocumentFragment();
      for(let year=this.first;year<=this.last;year++){
        const row=this.byYear.get(year);
        const bar=document.createElement("i");
        if(row&&(!this.knownOnly||row[2]+row[3]>=this.data.cutoff)){
          const [,n,f,m]=row;
          const base=this.knownOnly?f+m:n;
          bar.style.setProperty("--women",100*f/base+"%");
          bar.style.setProperty("--known",100*(f+m)/base+"%");
        }else bar.className="est-missing";
        bars.append(bar);
      }
      el("bars").replaceChildren(bars);
      el("hover").hidden=true;
    }
    const row=this.byYear.get(y);
    this.slider.value=Math.max(y,this.first);
    this.slider.setAttribute("aria-valuetext",this.description(y,row));
    this.current?.classList.remove("est-current");
    this.current=el("bars").children[y-this.first];
    this.current?.classList.add("est-current");
    set("year",y);
    set("total",row?num(row[1])+" Nennungen":"Keine Auswertung");
    const [,n,f,m,d,combined=0,linked=0]=row||[y,0,0,0,0];
    if(this.adjusted){
      const before=this.base.get(y);
      const old=before?n-before[2]-before[3]:0;
      set("impact",!row?"":!this.plus?"WIPO-Vergleich ohne chinesische Originalzeichen.":linked?
        num(linked)+" Nennungen mit Originalzeichen · Unklar mit WIPO "+pct(old,n)+" · Mit Originalzeichen "+pct(n-f-m,n)+" · Schwelle 95 %":
        "Für diese Auswahl gibt es keine verknüpften Originalzeichen. Es gelten die WIPO-Werte.");
    }
    for(const [id,count] of [["f",f],["m",m],["u",n-f-m]]){
      set(id,row?pct(count,n):"–");
      set(id+"n",row?num(count):"");
    }
    const known=f+m;
    set("method-count",row?y+" · "+num(d)+" Nennungen mit Ländereintrag und "+num(known-d-combined)+" mit länderübergreifender Zuordnung."+(linked?" Weitere "+num(combined)+" mit der Kombination für chinesische Namen.":""):"");
    if(!row){
      set("ratio",y<this.first?"Die Zeitreihe beginnt "+this.first+". Wähle im Diagramm ein späteres Jahr.":
        "Für diese Auswahl gibt es "+y+" keine Daten oder weniger als "+this.data.cutoff+" Nennungen.");
      set("caveat",this.rows.length?"":"Wähle ein größeres Gebiet oder ein anderes Fachgebiet.");
      return;
    }
    const value=document.createElement("b");
    value.textContent=pct(f,known);
    if(known)el("ratio").replaceChildren(value," Frauen unter ",num(known)," schätzbaren Nennungen");
    else set("ratio","Kein Vorname ist für diese Auswahl eindeutig genug.");
    let warning=known<n/2?"Weniger als die Hälfte ist schätzbar. Die Quote kann stark verzerrt sein.":
      "Die Abdeckung unterscheidet sich nach Sprache und Jahr. Vergleiche deshalb auch den Anteil „Unklar“.";
    if(!publications&&y>=2023)warning="Dieser Jahrgang der Hauptreihe ist lückenhaft. "+warning;
    if(publications&&y===2025)warning="Teiljahr bis 23. Oktober 2025. "+warning;
    if(this.knownOnly&&known<this.data.cutoff)warning="Für dieses Jahr sind weniger als "+this.data.cutoff+" Nennungen schätzbar. "+warning;
    if(this.plus&&linked)warning+=" Im Kontrolltest bleiben Frauen häufiger unklar als Männer.";
    if(this.plus&&y===2025)warning="Originalzeichen nur bis Februar 2025. "+warning;
    if(this.plus&&(y===2006||y===2007))warning="Unvollständige Namen erschweren den Abgleich. "+warning;
    set("caveat",warning);
  }
  description(y,row){
    if(y<this.first)return "Ab "+this.first;
    if(!row)return y+" · Keine Auswertung";
    const [,n,f,m]=row;
    if(this.knownOnly&&f+m<this.data.cutoff)return y+" · Weniger als "+this.data.cutoff+" schätzbare Nennungen";
    const base=this.knownOnly?f+m:n;
    return y+" · Frauen "+pct(f,base)+" · Männer "+pct(m,base)+(this.knownOnly?"":" · Unklar "+pct(n-f-m,n));
  }
  preview(event){
    if(event.buttons||event.pointerType!=="mouse")return;
    const rect=this.slider.getBoundingClientRect();
    const y=this.first+Math.min(this.last-this.first,Math.max(0,Math.floor((event.clientX-rect.left)/rect.width*(this.last-this.first+1))));
    const row=this.byYear.get(y),tip=el("hover");
    tip.textContent=this.description(y,row);
    tip.style.left="clamp(0px, calc("+this.position(y)+" - 175px), 100% - 350px)";
    tip.hidden=false;
  }
  download(){
    csv("vornamenschaetzung-"+(this.plus?"originalzeichen-":publications?"wipo-":"")+(publications?"stichprobe":"hauptreihe")+"-"+this.key,
      ["Jahr","Reihe","Gebiet","Fachgebiet","Nennungen","Frauen (Schätzung)","Männer (Schätzung)","Unklar","Mit Ländereintrag geschätzt","Länderübergreifend geschätzt",...(publications?["Chinesische Namen kombiniert geschätzt","Mit Originalzeichen geprüft","Verfahren"]:[]),"Frauen unter schätzbaren Nennungen (%)","Abdeckung (%)","Datenstand"],
      this.rows.map(([y,n,f,m,d,combined=0,linked=0])=>[y,source,this.place,this.state.field,n,f,m,n-f-m,d,f+m-d-combined,...(publications?[combined,linked,this.plus?"WIPO und Originalzeichen (95 %) · Hongwei Liu 2025, Shi und Tong":"WIPO"]:[]),f+m?100*f/(f+m):"",100*(f+m)/n,publications&&y===2025?(this.plus?"bis 23.10.2025, CN-Originale bis Februar":"bis 23.10.2025"):!publications&&y>=2023?"lückenhaft":""]));
  }
}
