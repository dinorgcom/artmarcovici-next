import {num,pct} from "./daten.js?v=20";

const el=id=>document.getElementById("cn-"+id);
const set=(id,value)=>{el(id).textContent=value};
const signed=n=>(n>0?"+":"")+num(n);

export function compare({years,control},onYear){
  const rows=Object.values(years);
  const sum=key=>rows.reduce((s,r)=>s+r[key],0);
  set("total",num(sum("linked"))+" von "+num(sum("n"))+" Nennungen ("+pct(sum("linked"),sum("n"))+") sind über alle 41 Jahre eindeutig mit Originalzeichen verknüpft.");
  const select=el("year"),slider=el("slider"),cutoff=el("cutoff");
  const bars=new Map();
  for(const [year,row] of Object.entries(years)){
    select.add(new Option(year,year));
    const bar=document.createElement("i");
    bar.style.setProperty("--share",100*row.linked/row.n+"%");
    el("bars").append(bar);
    bars.set(+year,bar);
  }
  select.onchange=()=>onYear(+select.value);
  slider.oninput=()=>onYear(+slider.value);
  el("jump").onclick=()=>onYear(1985);
  const chart=el("chart");
  const methods=["WIPO · 95 %","Pinyin","Originalzeichen","Kombination"].map(label=>{
    const row=document.createElement("div"),value=document.createElement("b"),track=document.createElement("div"),fill=document.createElement("i");
    track.append(fill);
    row.append(label,value,track);
    chart.append(row);
    return {value,fill};
  });
  let active,last;
  function show(y){
    last=y;
    const r=years[y];
    select.value=y;
    slider.value=Math.max(y,1985);
    active?.classList.remove("current");
    active=bars.get(y);
    active?.classList.add("current");
    el("before").hidden=!!r;
    el("sample").hidden=!r;
    slider.setAttribute("aria-valuetext",r?y+" · "+pct(r.linked,r.n)+" verknüpft":"Ab 1985");
    el("control").hidden=!r?.methods[cutoff.value];
    if(!r)return;
    const {linked,n,docs,records,matched,covered,reverse,jun,junLinked,world}=r;
    set("coverage",pct(linked,n));
    set("count",y+" · "+num(linked)+" von "+num(n)+" Nennungen verknüpft");
    set("docs",num(records)+" von "+num(docs)+" Dokumenten mit Originalquelle, davon "+num(matched)+" mit mindestens einem Treffer. "+num(n-covered)+" Nennungen ohne Quelldokument, "+num(covered-linked)+" ohne eindeutige Entsprechung.");
    set("jun",(reverse?num(reverse)+" Nennungen mit umgekehrter Namensfolge. ":"")+(jun?"Bei "+num(junLinked)+" von "+num(jun)+" ergänzten Jun-Einträgen ist die Schreibweise belegt.":""));
    const data=r.methods[cutoff.value];
    set("gap",!data?"Weniger als 30 verknüpfte Nennungen. Für diesen Jahrgang zeigen wir nur den Abgleich.":y===2025?"Teiljahr. Der Massendatensatz reicht bis Februar, das chinesische Register bis August 2025.":y===2006||y===2007?"Viele Namen sind in diesem Jahr nur bruchstückhaft erfasst. Bei "+num(r.repaired||0)+" Nennungen ließ sich ein zusätzlicher Familienname im Erfinderfeld erkennen und für den Abgleich entfernen.":"");
    el("methods").hidden=!data;
    el("world").hidden=!data;
    if(!data)return;
    methods.forEach(({value,fill},i)=>{
      value.textContent=num(data[i])+" · "+pct(data[i],linked);
      fill.style.width=100*data[i]/linked+"%";
    });
    const [,py,,combined,added,removed]=data;
    set("extra",signed(combined-py)+" Nennungen");
    set("delta",num(added)+" zusätzlich schätzbar, "+num(removed)+" wieder offen.");
    set("unknown",num(linked-combined)+" bleiben unklar ("+pct(linked-combined,linked)+").");
    const [size,women,assigned,correct,estimated,knownWomen]=control[cutoff.value];
    set("control","Gegenprobe an "+num(size)+" Forschenden · Bei der Kombination stimmen "+pct(correct,assigned)+" der "+num(assigned)+" schätzbaren Fälle mit der Referenz überein. Bei Frauen bleiben "+pct(women-knownWomen,women)+" unklar, bei Männern "+pct(size-women-assigned+knownWomen,size-women)+". Unter den schätzbaren Fällen ergibt sich ein Frauenanteil von "+pct(estimated,assigned)+", in der gesamten Kontrollgruppe sind es "+pct(women,size)+".");
    const [total,before,after]=world;
    set("world","Internationale Stichprobe "+y+" · Bei fester Schwelle von 95 % sind mit Originalzeichen "+num(after)+" von "+num(total)+" Nennungen schätzbar. Der Anteil „Unklar“ "+(after===before?"bleibt bei "+pct(total-after,total):(after>before?"sinkt":"steigt")+" von "+pct(total-before,total)+" auf "+pct(total-after,total))+".");
  }
  cutoff.onchange=()=>show(last);
  document.getElementById("schriftzeichen").hidden=false;
  return y=>{if(last!==y)show(y)};
}
