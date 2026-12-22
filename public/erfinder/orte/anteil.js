import {international,controls} from "./kontrollen.js?v=3";

// Annual counts for the international publication sample. CN refers to the issuing office.
// Year, all, F, M, unclear, CN, linked, previous base, previous F, model base,
// calibrated fraction and two sensitivity scenarios. Null = below publication threshold.
export const series = [
  [1960,6159,50,4696,1413,0,0,0,null,0,null,null,null],
  [1961,6261,57,4923,1281,0,0,0,null,0,null,null,null],
  [1962,5947,65,5119,763,0,0,0,null,0,null,null,null],
  [1963,5204,54,4523,627,0,0,0,null,0,null,null,null],
  [1964,5860,67,5121,672,0,0,0,null,0,null,null,null],
  [1965,6716,74,5843,799,0,0,0,null,0,null,null,null],
  [1966,6695,62,5851,782,0,0,0,null,0,null,null,null],
  [1967,6806,85,5934,787,0,0,0,null,0,null,null,null],
  [1968,7163,96,5872,1195,0,0,0,null,0,null,null,null],
  [1969,9980,91,7831,2058,0,0,0,null,0,null,null,null],
  [1970,11675,114,9024,2537,0,0,0,null,0,null,null,null],
  [1971,11508,121,8823,2564,0,0,0,null,0,null,null,null],
  [1972,9906,130,7224,2552,0,0,0,null,0,null,null,null],
  [1973,10674,81,3940,6653,0,0,0,null,0,null,null,null],
  [1974,10119,67,4344,5708,0,0,0,null,0,null,null,null],
  [1975,10736,127,7406,3203,0,0,0,null,0,null,null,null],
  [1976,20056,205,11339,8512,0,0,0,null,0,null,null,null],
  [1977,18145,323,11142,6680,0,0,0,null,0,null,null,null],
  [1978,17482,609,12298,4575,0,0,0,null,0,null,null,null],
  [1979,17173,650,12429,4094,0,0,0,null,0,null,null,null],
  [1980,19206,791,14148,4267,0,0,0,null,0,null,null,null],
  [1981,21857,895,15582,5380,0,0,0,null,0,null,null,null],
  [1982,33511,1031,20901,11579,0,0,0,null,0,null,null,null],
  [1983,37067,1022,23747,12298,0,0,0,null,0,null,null,null],
  [1984,36454,993,23762,11699,0,0,0,null,0,null,null,null],
  [1985,40474,1187,26377,12910,19,15,7,null,13,null,null,null],
  [1986,44149,1253,29445,13451,381,98,42,5,85,null,null,null],
  [1987,46413,1455,31292,13666,514,207,91,7,181,0.16766485,0.14392564,0.18864462],
  [1988,46127,1449,30499,14179,373,172,66,1,145,0.14696749,0.12409072,0.16727768],
  [1989,47898,1771,32166,13961,500,163,67,6,142,0.17582114,0.14997608,0.19817613],
  [1990,48553,1773,32393,14387,510,214,74,8,186,0.17967016,0.15443909,0.20201471],
  [1991,50092,2082,34421,13589,503,254,101,10,217,0.17355922,0.15057027,0.19370408],
  [1992,52166,2175,35284,14707,558,334,121,19,285,0.19930537,0.17494563,0.22075304],
  [1993,44399,1613,30022,12764,670,399,159,12,344,0.15956788,0.13541703,0.18098086],
  [1994,51345,1982,33671,15692,966,531,215,31,468,0.19757916,0.17317161,0.21895269],
  [1995,53018,2270,35315,15433,1065,509,200,21,459,0.17634747,0.15202577,0.19775104],
  [1996,54691,2436,36248,16007,1531,463,220,13,419,0.14835783,0.12607867,0.16812071],
  [1997,58352,2826,39392,16134,1753,519,210,25,451,0.19940725,0.17403733,0.22144814],
  [1998,65449,2939,44285,18225,1937,533,222,16,476,0.16620904,0.14114356,0.18817495],
  [1999,67988,3170,45780,19038,2165,633,269,31,580,0.17255926,0.14958276,0.19288784],
  [2000,76617,3793,50107,22717,2377,742,313,29,671,0.17471657,0.15155861,0.19509276],
  [2001,76256,3772,48335,24149,3020,1073,471,34,978,0.15484811,0.13283377,0.17431546],
  [2002,88244,4561,56863,26820,3615,1505,628,66,1380,0.17346253,0.15005483,0.19409262],
  [2003,93933,5387,59686,28860,4663,2105,867,70,1922,0.17746876,0.15265173,0.19918606],
  [2004,102952,5662,64627,32663,5742,2244,901,111,2015,0.19086658,0.16645992,0.212224],
  [2005,110561,6476,69274,34811,10377,3861,1579,198,3528,0.19306724,0.16864775,0.21439705],
  [2006,109651,6474,69282,33895,5350,2559,1086,73,2309,0.15540183,0.13216313,0.17597503],
  [2007,112003,6955,70730,34318,7426,3976,1602,162,3574,0.18098981,0.15668135,0.20229168],
  [2008,126734,8055,78225,40454,19534,13363,5168,808,12248,0.20747111,0.1825072,0.22920252],
  [2009,131297,8585,78562,44150,23214,16574,6446,1012,15253,0.2119373,0.18660828,0.23390558],
  [2010,137518,9084,78719,49715,30728,22682,8897,1452,20915,0.21267202,0.18765405,0.23437288],
  [2011,138675,9321,78876,50478,30990,22770,8812,1449,20985,0.21122454,0.18616406,0.23300232],
  [2012,163737,10846,88913,63978,51506,40063,15442,2521,36906,0.20997464,0.18491645,0.23178138],
  [2013,180165,11851,94374,73940,62213,50784,19431,3293,46715,0.21502906,0.18977928,0.23694919],
  [2014,199542,13349,101460,84733,75624,61458,23197,4028,56485,0.21732739,0.19187624,0.23940091],
  [2015,213395,14645,105209,93541,91373,78667,29613,5181,72301,0.21890449,0.19331181,0.24107636],
  [2016,225384,15646,108381,101357,97938,83413,31321,5596,76350,0.22079477,0.19513052,0.24301511],
  [2017,254007,17930,118323,117754,121212,107207,39273,6919,98003,0.21959235,0.19363955,0.24208138],
  [2018,277998,19749,122387,135862,147496,128558,46711,8595,117432,0.22294765,0.19675372,0.2456288],
  [2019,303319,20274,130863,152182,165752,147458,52839,8813,134854,0.21459871,0.18836421,0.23738611],
  [2020,312126,20853,131893,159380,172684,154966,55237,9009,141550,0.21229281,0.18604882,0.23511348],
  [2021,341766,22699,137540,181527,200754,183336,64306,10342,167045,0.21254533,0.18607845,0.23554936],
  [2022,359201,23765,140137,195299,216469,197960,68932,11108,180514,0.2125933,0.18602876,0.23568626],
  [2023,387470,24668,139761,223041,245200,204812,70011,11256,186227,0.21201115,0.18526523,0.23527598],
  [2024,422053,25993,145703,250357,279375,228932,77504,12364,207973,0.2118973,0.18500699,0.23529099],
  [2025,296081,18538,76596,200947,189573,33975,11527,1805,30840,0.20943883,0.18264343,0.23276659]
];

const en=typeof document!=="undefined"&&document.documentElement.lang==="en";
const locale=en?"en-US":"de-DE";
const countriesEn=new Intl.DisplayNames(["en"],{type:"region"});
const fmt=new Intl.NumberFormat(locale);
const share=new Intl.NumberFormat(locale,{style:"percent",minimumFractionDigits:2,maximumFractionDigits:2});
const n=v=>fmt.format(v);
const pct=v=>v==null?"–":share.format(v);
const world=r=>r[2]+r[3]>=30?r[2]/(r[2]+r[3]):null;
const initial=r=>r[8]==null?null:r[8]/r[7];
const model=r=>r[10];
const el=id=>document.getElementById("fa-"+id);
const put=(id,t)=>{el(id).textContent=t};

export function vergleich(onYear){
  const first=series[0][0],last=series.at(-1)[0],year=el("year"),range=el("range");
  let global=true;
  const rows=new Map(),data=new Map(series.map(r=>[r[0],international(r)]));
  const expanded=r=>data.get(r[0])?.plus;
  const fixed=r=>data.get(r[0])?.fixed;
  const chinaHead=el("titles").innerHTML,chinaCaption=el("caption").textContent,chinaIntro=el("intro").textContent;
  const signed=x=>(x*100).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:"exceptZero"});
  for(const r of series.slice().reverse()){
    const [y]=r;
    year.add(new Option(y,y));
    const tr=el("rows").insertRow(),th=document.createElement("th");
    th.scope="row";
    const button=document.createElement("button");
    button.type="button";
    button.textContent=y;
    button.setAttribute("aria-label",en?"Select "+y:"Jahr "+y+" auswählen");
    button.onclick=()=>{onYear(y);document.getElementById("frauenanteil").scrollIntoView()};
    th.append(button);
    tr.append(th);
    rows.set(y,tr);
  }
  year.onchange=()=>onYear(+year.value);
  range.oninput=()=>onYear(+range.value);
  const root=document.getElementById("frauenanteil");
  root.hidden=false;
  let active;
  function switchSeries(showWorld){
    global=showWorld;
    el("int").setAttribute("aria-pressed",String(global));
    el("cn").setAttribute("aria-pressed",String(!global));
    for(const id of ["test","controls"])el(id).hidden=!global;
    el("band-label").hidden=global;
    el("download").href=en?"/erfinder/orte/publikationen/inventors-"+(global?"world":"china")+".csv":"/erfinder/orte/publikationen/frauenanteil"+(global?"-welt":"")+".csv";
    if(en){
      put("intro",global?"The adjustment covers the Chinese patent office and up to 21 other countries in the international sample. We count each appearance on a patent separately.":chinaIntro);
      put("new-label",global?"Partially adjusted":"Adjusted estimate");
      put("legend-old",global?"Previous":"China · previous");
      put("legend-new",global?"Expanded sample":"China · model");
      put("legend-fixed",global?"Model at previous weights":"International · previous");
      put("note","All fields and locations, independent of map filters. "+(global?"The larger sample adds mentions from the Chinese patent office, Japan and India. The dashed line holds each group’s weight at its previous value for that year. Both model estimates are exploratory.":"The Chinese reference group consists of researchers. It remains uncertain how well it represents patent inventors."));
      put("caption",global?"The model adjusts eligible country and year combinations. Other classifiable mentions retain their earlier estimates. A dash indicates insufficient coverage. The 2025 sample is incomplete.":chinaCaption);
      el("titles").innerHTML=global?"<th>Year</th><th>Total</th><th>Previous<br>base</th><th>Previous</th><th>Previous<br>weights</th><th>Expanded<br>share</th><th>Expanded<br>base</th><th>Modelled</th>":chinaHead;
    }else{
    put("intro",global?"Die Schätzung gilt für die auswertbare internationale Stichprobe. Wir können das chinesische Patentamt und bis zu 21 weitere Länder berücksichtigen. Wer in mehreren Patenten steht, zählt mehrfach.":chinaIntro);
    put("new-label",global?"Statistisch teilkorrigiert":"Statistisch korrigiert");
    put("legend-old",global?"Bisher":"China · bisher");
    put("legend-new",global?"Erweiterte Basis":"China · Modell");
    put("legend-fixed",global?"Modell mit bisherigen Gewichten":"International · bisher");
    put("note","Alle Fachgebiete und Orte, unabhängig von den Kartenfiltern. "+(global?
      "Die erweiterte Basis berücksichtigt zusätzliche Nennungen für das chinesische Patentamt, Japan und Indien. Die gestrichelte Linie hält die bisherigen Gewichte des jeweiligen Jahres fest. Beide Modellwerte sind explorativ und gelten nur für die auswertbare Stichprobe.":
      "Die chinesische Referenz beruht auf Forschungsdaten. Ob die Ergebnisse auf Patente übertragbar sind, bleibt offen."));
    put("caption",global?"Die Teilkorrektur umfasst nur geeignete Länderjahre. Die übrigen schätzbaren Nennungen gehen unverändert ein. Bei unzureichender Modellabdeckung steht ein Strich. 2025 ist unvollständig.":chinaCaption);
    el("titles").innerHTML=global?"<th>Jahr</th><th>Gesamt</th><th>Basis<br>bisher</th><th>Bisher</th><th>Bisherige<br>Gewichte</th><th>Erweiterte<br>Basis · Anteil</th><th>Erweiterte<br>Basis · Anzahl</th><th>Davon<br>modelliert</th>":chinaHead;
    }
    for(const r of series){
      const [y,total,f,m,,cn,,old,,base]=r,v=data.get(y),tr=rows.get(y);
      tr.replaceChildren(tr.firstElementChild);
      const vals=global?
        [n(total),n(f+m),pct(world(r)),pct(v?.fixed),pct(v?.plus),v?n(v.mass):"–",v?n(v.extended+v.corrected):"–"]:
        [pct(world(r)),cn?n(cn):"–",pct(initial(r)),cn?n(old):"–",pct(model(r)),cn?n(base):"–",pct(cn?base/cn:null)];
      for(const value of vals)tr.insertCell().textContent=value;
    }
    if(active)render(active[0],true);
  }
  function countries(y,v){
    if(en)put("source",v?y+" · "+v.groups.length+" countries of record with "+n(v.corrected)+" mentions. "+(v.extended?n(v.extended)+" additional mentions come from the Chinese patent office model.":"The Chinese patent office model is unavailable for this year."):"Reference coverage is too low for "+y+".");
    else put("source",v?y+" · "+v.groups.length+" Ortsländer mit "+n(v.corrected)+" Nennungen. "+(v.extended?n(v.extended)+" weitere Nennungen stammen aus dem Modell für das chinesische Patentamt.":"Für das chinesische Patentamt liegt noch kein Modellwert vor."):"Für "+y+" reicht die Abdeckung der Kontrollgruppen nicht aus.");
    const body=el("countries");
    body.replaceChildren();
    const groups=new Map(v?.groups.map(g=>[g.cc,g]));
    const all=Object.entries(controls).sort(([a],[b])=>(groups.get(b)?.size||0)-(groups.get(a)?.size||0)||controls[a][0].localeCompare(controls[b][0],"de"));
    for(const [cc,[name,...counts]] of all){
      const g=groups.get(cc),tr=body.insertRow(),th=document.createElement("th");
      th.scope="row";th.textContent=en?countriesEn.of(cc):name;tr.append(th);
      for(const t of [n(Math.round(counts.reduce((a,b)=>a+b))),g?n(g.size):"–",pct(g?.raw),g?n(g.base):"–",pct(g?.rate)])tr.insertCell().textContent=t;
    }
  }
  el("int").onclick=()=>switchSeries(true);
  el("cn").onclick=()=>switchSeries(false);
  el("controls").ontoggle=()=>{
    if(el("controls").open&&active)countries(active[0],data.get(active[0]));
  };
  switchSeries(true);
  function plot(){
    const w=el("graph").clientWidth,h=el("graph").clientHeight;
    if(!active||!w||!h)return;
    const x=y=>((y-first)*w/(last-first)).toFixed(2);
    const y=v=>Math.round(h*(1-v/.30)*100)/100;
    const point=(r,f)=>x(r[0])+","+y(f(r));
    const path=(data,f)=>data.map(r=>point(r,f)).join(" ");
    const visible=series.filter(r=>r[10]!=null);
    const pick=x(active[0]);
    let svg='<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" overflow="visible">';
    for(const tick of [0,10,20,30]){
      const py=y(tick/100);
      svg+='<path d="M0 '+py+'H'+w+'" stroke="currentColor" opacity=".21"/><text x="-9" y="'+(py+4)+'" text-anchor="end">'+tick+' %</text>';
    }
    for(const t of w<480?[1960,1985,2005,2025]:[1960,1970,1980,1990,2000,2010,2020,2025]){
      const anchor=t===first?"start":t===last?"end":"middle";
      svg+='<text x="'+x(t)+'" y="'+(h+22)+'" text-anchor="'+anchor+'">'+t+'</text>';
    }
    if(!global&&el("band").checked)
      svg+='<polygon points="'+path(visible,r=>r[11])+' '+path(visible.slice().reverse(),r=>r[12])+'" fill="var(--fa-mint)" opacity=".16"/>';
    svg+='<path d="M'+pick+' 0V'+h+'" stroke="#fff" opacity=".7"/>';
    const lines=[[global?fixed:world,"#b5bdcc",true],[global?world:initial,"var(--ef)",false],[global?expanded:model,"var(--fa-mint)",false]];
    for(const [f,color,dash] of lines){
      // A missing model year breaks the line rather than interpolating a value.
      const segments=[];
      let segment=[];
      for(const r of series){
        if(f(r)==null){segment=[];continue}
        if(!segment.length)segments.push(segment);
        segment.push(r);
      }
      for(const segment of segments)
        svg+='<polyline fill="none" stroke="'+color+'" stroke-width="'+(dash?1.8:2.6)+'" stroke-linejoin="round" stroke-dasharray="'+(dash?"5 5":"none")+'" points="'+path(segment,f)+'"/>';
      if(f(active)!=null)
        svg+='<circle cx="'+pick+'" cy="'+y(f(active))+'" r="4.8" stroke="#0a1823" stroke-width="2" fill="'+color+'"/>';
    }
    el("graph").innerHTML=svg+"</svg>";
  }
  function sensitivity(){
    const enabled=!global&&el("band").checked;
    el("scenario").hidden=!enabled;
    if(enabled&&active){
      const [, , , , , , , , , ,v,lo,hi]=active;
      if(en)put("scenario",v==null?"There is no model estimate for this year.":"Changing the odds of a female mention by ±25% in each group gives "+pct(lo)+" to "+pct(hi)+" for "+active[0]+". This range is not a confidence interval.");
      else put("scenario",v==null?"Für dieses Jahr gibt es keine Modellschätzung.":"Szenarien für "+active[0]+" bei ±25 % im Verhältnis Frauen zu Männern je Gruppe ergeben "+pct(lo)+" bis "+pct(hi)+". Das ist kein Konfidenzintervall.");
    }
    plot();
  }
  el("band").onchange=sensitivity;
  new ResizeObserver(plot).observe(el("graph"));
  function render(y,force=false){
    const r=series[y-first];
    if(!r||(!force&&active===r))return;
    if(active)rows.get(active[0]).removeAttribute("aria-current");
    rows.get(y).setAttribute("aria-current","true");
    active=r;
    if(!en)el("english").href="/erfinder/inventors-en.html?quelle=publikationen&jahr="+y+"#study";
    year.value=range.value=String(y);
    range.setAttribute("aria-valuetext",String(y));
    const [,total,f,m,,cn,,old,,base]=r;
    if(en){
      const v=data.get(y);
      const basis=(count,all)=>n(count)+" of "+n(all)+" mentions · "+pct(count/all)+" covered";
      put("old",pct(global?world(r):initial(r)));
      put("before",global?basis(f+m,total):cn?basis(old,cn):"No Chinese office data");
      put("new",pct(global?v?.plus:model(r)));
      put("after",global?(v?basis(v.mass,total):"Insufficient reference coverage"):cn?basis(base,cn):"No Chinese office data");
      let note;
      if(global){
        note=v?y+" · At the previous weights, the model gives "+pct(v.fixed)+". "+n(v.unadjusted)+" mentions retain the original estimate. "+n(v.uncovered)+" remain unresolved.":y+" · Fewer than three eligible countries or less than 10% model coverage.";
        put("world",v?n(v.corrected+v.extended)+" mentions modelled · Adjusting "+v.groups.length+(v.extended?" other countries":" countries")+" changes the share by "+signed(v.impact)+" percentage points.":"Adjustments are available for 1979, 1980 and every year from 1983.");
        if(el("controls").open)countries(y,v);
      }else{
        note=!cn?"Only the international series is available for "+y+". The Chinese office series begins in 1985.":model(r)==null?y+" · The previous estimate requires 30 eligible mentions and the model requires 100.":y+" · "+signed(model(r)-initial(r))+" percentage points with a different sample size. "+n(cn-base)+" mentions remain outside the model.";
        put("world","International "+y+" · "+pct(world(r))+" across "+n(f+m)+" of "+n(total)+" mentions");
      }
      if(y===2025)note+=" Partial year through 23 October. Chinese originals are available only through February.";
      put("status",note);
      sensitivity();
      return;
    }
    if(global){
      const v=data.get(y);
      put("old",pct(world(r)));
      put("before",n(f+m)+" von "+n(total)+" Nennungen · "+pct((f+m)/total)+" erfasst");
      put("new",pct(v?.plus));
      put("after",v?n(v.mass)+" von "+n(total)+" Nennungen · "+pct(v.mass/total)+" erfasst":"Zu wenige Vergleichsdaten");
      let note=v?y+" · Mit den bisherigen Gewichten ergibt das Modell "+pct(v.fixed)+". "+n(v.unadjusted)+" Nennungen gehen unverändert ein, "+n(v.uncovered)+" bleiben offen.":
        y+" · Zu wenige Länder oder weniger als 10 % der auswertbaren Nennungen durch Modelle abgedeckt.";
      if(y===2025)note+=" Teiljahr bis 23. Oktober, chinesische Originaldaten nur bis Februar.";
      put("status",note);
      put("world",v?n(v.corrected+v.extended)+" Nennungen modelliert · Die Korrektur für "+v.groups.length+(v.extended?" weitere Länder":" Länder")+" verändert den Anteil um "+signed(v.impact)+" Prozentpunkte.":"Teilkorrektur für 1979 und 1980 sowie durchgehend ab 1983");
      if(el("controls").open)countries(y,v);
      sensitivity();
      return;
    }
    put("old",pct(initial(r)));
    put("new",pct(model(r)));
    const basis=v=>n(v)+" von "+n(cn)+" Nennungen · "+pct(v/cn)+" erfasst";
    put("before",cn?basis(old):"Keine Daten für China");
    put("after",cn?basis(base):"Keine Daten für China");
    let note="Für "+y+" liegt nur die internationale Schätzung vor. Die chinesische Reihe beginnt 1985.";
    if(cn&&model(r)==null)note="Für "+y+" ist die Basis zu klein. Die bisherige Schätzung benötigt 30, das Modell 100 auswertbare Nennungen.";
    if(model(r)!=null){
      const gap=(model(r)-initial(r))*100;
      const diff=gap.toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:"always"});
      note=y+" · "+diff+" Prozentpunkte bei veränderter Basis. "+n(cn-base)+" Nennungen bleiben außerhalb des Modells.";
    }
    if(y===2025)note+=" Teiljahr bis 23. Oktober, chinesische Originaldaten nur bis Februar.";
    put("status",note);
    put("world","International "+y+" · "+pct(world(r))+" bei "+n(f+m)+" von "+n(total)+" Nennungen");
    sensitivity();
  }
  return y=>render(y);
}
