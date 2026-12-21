import {num,pct,fetchBytes} from "./daten.js?v=20";

const get=id=>document.getElementById("py-"+id);
const set=(id,value)=>{get(id).textContent=value};
const labels={amt:"Chinesisches Patentamt",ort:"Andere Ämter · Ortsland China",rest:"Übrige Nennungen"};
const span=(text,tag="span")=>Object.assign(document.createElement(tag),{textContent:text});

function originalNames(data,level){
  const [docs,n,found]=data.random;
  const [extra,,extraMatches]=data.extra;
  const [jun,verified,forms]=data.jun;
  const result=data.methods[level];
  const setHz=(id,text)=>{document.getElementById("hz-"+id).textContent=text};
  setHz("size","In "+num(docs)+" Veröffentlichungen des chinesischen Patentamts stehen "+num(n)+" Nennungen im Register. Bei "+num(found)+" davon ist der Originalname eindeutig verknüpft. Die Balken zeigen, welcher Anteil aller "+num(n)+" Nennungen jeweils schätzbar ist.");
  const chart=document.getElementById("hz-chart");
  chart.replaceChildren();
  for(const [key,label] of [["prev","Bisherige Zeitreihe"],["pyhit","Pinyin-Test"],["hhit","Originalzeichen allein"],["revised","Kombination"]]){
    const count=result[key],row=document.createElement("div"),bar=span("","i");
    bar.style.width=count*100/n+"%";
    row.append(span(label),span(num(count)+" · "+pct(count,n),"b"),span("","div"));
    row.lastChild.append(bar);
    chart.append(row);
  }
  const pp=x=>(100*x).toLocaleString("de-DE",{maximumFractionDigits:1,minimumFractionDigits:1});
  const plus=result.revised-result.pyhit;
  setHz("delta",(plus>0?"+":"")+pp(plus/n)+" Prozentpunkte");
  setHz("net",num(result.gain)+" Nennungen kommen hinzu, "+num(result.loss)+" bisherige Zuordnungen entfallen. Insgesamt sind "+num(result.revised)+" schätzbar, "+num(n-result.revised)+" bleiben offen.");
  setHz("interval","95-%-Intervall der Differenz von "+pp(result.bounds[0])+" bis "+pp(result.bounds[1])+" Prozentpunkten.");
  const [nP,cP,nC,cC]=result.check;
  setHz("check","Gegenprobe an 50.720 Forschenden · Von den schätzbaren Fällen stimmen mit Pinyin "+pct(cP,nP)+" der "+num(nP)+" Zuordnungen mit der Referenz überein, in der Kombination "+pct(cC,nC)+" der "+num(nC)+". Die tatsächliche Trefferquote bei Patentnennungen ist unbekannt.");
  setHz("spellings","Mit "+num(extra)+" gezielt ergänzten Dokumenten haben wir "+num(jun)+" wiederaufgenommene Jun-Nennungen überprüft. Bei "+num(verified)+" konnten wir die Originalzeichen verbinden. Allein für den Vornamen fanden sich "+num(forms)+" verschiedene Schreibweisen.");
  setHz("selection","Von "+num(data.frame)+" Veröffentlichungen des chinesischen Amts im Jahr 2024 wurden "+num(data.requested)+" vorab per Zufall ausgewählt. Bis zur Begrenzung des Abrufs durch Google Patents ließen sich "+num(docs)+" davon auswerten. Zusammen mit "+num(extra)+" gezielt geprüften Dokumenten sind "+num(found+extraMatches)+" Originalnamen im Register verknüpft.");
}

// Data are year-level aggregates. The map and its person lists keep their
// original series. The only shared input is the selected year.
export async function study(onYear){
  const payload=await fetchBytes(new URL("./publikationen/pinyin.json?v=2",import.meta.url));
  const {reference,years,hanzi}=JSON.parse(new TextDecoder().decode(payload));
  const panel=document.getElementById("vornamencheck");
  const select=get("year"),cutoff=get("cutoff");
  for(const year of Object.keys(years).reverse())select.add(new Option(year,year));
  const hz=document.getElementById("schriftzeichen");
  const hzLevel=document.getElementById("hz-cutoff");
  select.onchange=()=>onYear(+select.value);
  hzLevel.onchange=()=>{cutoff.value=hzLevel.value;cutoff.onchange()};
  const showTrial=({all,matched,rules})=>{
    hz.hidden=select.value!=="2024";
    if(!hz.hidden){
      hzLevel.value=cutoff.value;
      originalNames(hanzi,cutoff.value);
    }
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
  if(location.hash==="#vornamencheck"||location.hash==="#schriftzeichen"){
    panel.open=true;
    requestAnimationFrame(()=>(location.hash==="#schriftzeichen"&&!hz.hidden?hz:panel).scrollIntoView({behavior:"instant"}));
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
