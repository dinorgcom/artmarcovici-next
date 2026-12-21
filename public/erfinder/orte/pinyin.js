import {num,pct,fetchBytes} from "./daten.js?v=19";

const get=id=>document.getElementById("py-"+id);
const set=(id,value)=>{get(id).textContent=value};
const labels={amt:"Chinesisches Patentamt",ort:"Andere Ämter · Ortsland China",rest:"Übrige Nennungen"};
const span=(text,tag="span")=>Object.assign(document.createElement(tag),{textContent:text});

// Data are year-level aggregates. The map and its person lists keep their
// original series. The only shared input is the selected year.
export async function study(onYear){
  const payload=await fetchBytes(new URL("./publikationen/pinyin.json?v=1",import.meta.url));
  const {reference,years}=JSON.parse(new TextDecoder().decode(payload));
  const panel=document.getElementById("vornamencheck");
  const select=get("year"),cutoff=get("cutoff");
  for(const year of Object.keys(years).reverse())select.add(new Option(year,year));
  select.onchange=()=>onYear(+select.value);
  const showTrial=({all,matched,rules})=>{
    get("experiment").hidden=!matched;
    get("early").hidden=!!matched;
    if(!matched)return;
    const [n,u]=all;
    const [total,unassigned,,raw,adjusted]=matched;
    const [,,left,added,withdrawn,changed]=rules[cutoff.value];
    set("prev","Bisher unklar · "+pct(u,n));
    set("next","Im Test unklar · "+pct(left,n));
    get("old").style.width=u*100/n+"%";
    get("new").style.width=left*100/n+"%";
    set("moves",num(added)+" Nennungen werden neu zugeordnet, "+num(withdrawn)+" bisherige Zuordnungen entfallen und "+num(changed)+" wechseln die Kategorie. Damit bleiben "+num(left)+" von "+num(n)+" unklar.");
    const [k,w,f,correctF,m,correctM]=reference[cutoff.value];
    const prev=reference.alt;
    set("control","Bei "+num(k)+" Forschenden sind "+pct(w,k)+" Frauen belegt. Unter den schätzbaren Fällen ergibt die bisherige Methode "+pct(prev[2],prev[2]+prev[4])+", die Testregel "+pct(f,f+m)+". Die Testregel erfasst "+pct(correctF,w)+" der Frauen und "+pct(correctM,k-w)+" der Männer richtig.");
    set("precision","Die Testregel erfasst "+pct(f+m,k)+" der Kontrollgruppe. Von den Zuordnungen zu Frauen stimmen "+pct(correctF,f)+" mit der Referenz überein, bei Männern "+pct(correctM,m)+".");
    set("proxy","Für "+num(total)+" Nennungen sind Vergleichsdaten verfügbar, darunter "+num(unassigned)+" bisher unklare. Aus den Namenshäufigkeiten allein ergibt sich für diese Teilgruppe ein geschätzter Frauenanteil von "+pct(raw,1)+". Gewichtet nach den Forschungsdaten sind es "+pct(adjusted,1)+".");
  };
  cutoff.onchange=()=>showTrial(years[select.value]);
  let last;
  panel.hidden=false;
  if(location.hash==="#vornamencheck"){
    panel.open=true;
    requestAnimationFrame(()=>panel.scrollIntoView({behavior:"instant"}));
  }
  return y=>{
    if(last===y)return;
    last=y;
    const row=years[y];
    if(!row)return;
    const [n,u]=row.all;
    select.value=y;
    set("title","Alle "+num(n)+" Nennungen · "+y+(y===2025?" bis 23. Oktober":""));
    set("badge","Gesamte Stichprobe "+y);
    const groups=get("groups");
    groups.replaceChildren();
    for(const [id,label] of Object.entries(labels)){
      const entry=row.groups[id];
      if(!entry)continue;
      const [count,unknown]=entry;
      const section=document.createElement("div");
      section.append(span(label,"h4"),span(pct(unknown,u),"strong"),span("aller unklaren Fälle"),span(num(unknown)+" von "+num(count)+" unklar ("+pct(unknown,count)+")","small"));
      const bar=span("","i");
      bar.style.width=unknown*100/u+"%";
      section.appendChild(bar);
      groups.append(section);
    }
    const office=row.groups.amt;
    set("detail",num(u)+" Nennungen sind unklar ("+pct(u,n)+"). "+(office&&office[2]===office[0]?"Bei allen "+num(office[0])+" Nennungen des chinesischen Amts fehlt das Ortsland.":office?
      "Bei "+num(office[2])+" von "+num(office[0])+" Nennungen des chinesischen Amts fehlt das Ortsland.":
      "Gruppen unter 30 Nennungen werden nicht einzeln ausgewiesen."));
    showTrial(row);
  };
}
