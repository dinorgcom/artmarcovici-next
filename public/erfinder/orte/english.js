import {load,read,choices,chooseTags,trend,rankCities,maskTest,publications as pubs,international as filings} from "./daten.js?v=20";
import {Earth,ramp} from "./erde.js?v=2";
import {unpack} from "./personen.js?v=18";
import {vergleich} from "./anteil.js?v=3";

const fields={"alle":"All fields","f01":"Electrical machinery and energy","f02":"Audiovisual technology","f03":"Telecommunications","f04":"Digital communication","f05":"Communication processes","f06":"Computer technology","f07":"IT for management","f08":"Semiconductors","f09":"Optics","f10":"Measurement","f11":"Analysis of biological materials","f12":"Control","f13":"Medical technology","f14":"Organic fine chemistry","f15":"Biotechnology","f16":"Pharmaceuticals","f17":"Macromolecular chemistry","f18":"Food chemistry","f19":"Basic materials chemistry","f20":"Materials and metallurgy","f21":"Surface technology and coatings","f22":"Microstructures and nanotechnology","f23":"Chemical engineering","f24":"Environmental technology","f25":"Handling","f26":"Machine tools","f27":"Engines, pumps and turbines","f28":"Textile and paper machines","f29":"Other special machines","f30":"Thermal processes and apparatus","f31":"Mechanical elements","verkehr":"Transport","f33":"Furniture and games","f34":"Other consumer goods","bau":"Civil engineering","design":"US design patents","offen":"Unclassified","bio":"Biology","chemie":"Chemistry","it":"Information technology","maschinenbau":"Mechanical engineering","elektro":"Electrical engineering","medizin":"Medicine","messung":"Measurement and control","konsum":"Consumer goods"};
const names={"africa":"African","americas":"Indigenous Americas","arabic":"Arabic","british":"English language (broad)","chinese":"Chinese","dutch":"Dutch and Flemish","east-asia":"Other East Asian forms","east-europe":"Eastern European","french":"French","german":"German language","hebrew":"Hebrew and Yiddish","iberian":"Iberian","irish":"Irish","italian":"Italian","japanese":"Japanese","korean":"Korean","nordic":"Nordic","oceania":"Oceanian","south-asia":"South Asian","south-europe":"Southeastern European","southeast-asia":"Southeast Asian","turkish":"Turkish","west-asia":"West Asian","afrikaans":"Afrikaans","akan":"Akan","albanian":"Albanian","alemannic":"Alemannic","amharic":"Amharic","aragonese":"Aragonese","armenian":"Armenian","assamese":"Assamese","aymara":"Aymara","azerbaijani":"Azerbaijani","basque":"Basque","bavarian":"Bavarian","belarusian":"Belarusian","bengali":"Bengali","bosnian":"Bosnian","breton":"Breton","bulgarian":"Bulgarian","burmese":"Burmese","cantonese":"Cantonese","catalan":"Catalan","cornish":"Cornish","croatian":"Croatian","czech":"Czech","danish":"Danish","english":"English (subgroup)","estonian":"Estonian","finnish":"Finnish","flemish":"Flemish","frisian":"Frisian","galician":"Galician","georgian":"Georgian","greek":"Greek","gujarati":"Gujarati","hakka":"Hakka","hausa":"Hausa","hawaiian":"Hawaiian","hebrew-lang":"Hebrew","hindi":"Hindi","hokkien":"Hokkien","hungarian":"Hungarian","icelandic":"Icelandic","igbo":"Igbo","ilocano":"Ilocano","indonesian":"Indonesian","javanese":"Javanese","kannada":"Kannada","khmer":"Khmer","latvian":"Latvian","lithuanian":"Lithuanian","lowgerman":"Low German","luxembourgish":"Luxembourgish","macedonian":"Macedonian","malay":"Malay","malayalam":"Malayalam","mandarin":"Mandarin","manx":"Manx","marathi":"Marathi","mongolian":"Mongolian","navajo":"Navajo","nepali":"Nepali","norman":"Norman","norse":"Old Norse","norwegian":"Norwegian","occitan":"Occitan","odia":"Odia","persian":"Persian","polish":"Polish","polynesian":"Polynesian","portuguese":"Portuguese","punjabi":"Punjabi","quechua":"Quechua","romanian":"Romanian","russian":"Russian","sami":"Sámi","sanskrit":"Sanskrit","scottish":"Scottish","serbian":"Serbian","serbocroatian":"Serbo-Croatian","sicilian":"Sicilian","sindhi":"Sindhi","sinhala":"Sinhala","slovak":"Slovak","slovenian":"Slovenian","somali":"Somali","sorbian":"Sorbian","spanish":"Spanish","swedish":"Swedish","tagalog":"Tagalog","tamil":"Tamil","telugu":"Telugu","teochew":"Teochew","thai":"Thai","tibetan":"Tibetan","ukrainian":"Ukrainian","urdu":"Urdu","venetian":"Venetian","vietnamese":"Vietnamese","walloon":"Walloon","welsh":"Welsh","xhosa":"Xhosa","yiddish":"Yiddish","yoruba":"Yoruba","zulu":"Zulu"};

Object.assign(names,{alle:"All names",europa:"Europe",asien:"Asia",afrika:"Africa",amerika:"Indigenous Americas",ozeanien:"Oceania",mehrere:"Multiple regions",uebergreifend:"Across regions",offen:"No regional indicator",fehlend:"Missing family name"});
const match={alle:"All first filings",neu:"Unmatched in the atlas",treffer:"Matched in the atlas",direkt:"Location in first filing",gleich:"Direct equivalent",folge:"Later filing"};
const cityNames={Peking:"Beijing",Tokio:"Tokyo",Schanghai:"Shanghai",Köln:"Cologne",München:"Munich",Wien:"Vienna",Warschau:"Warsaw",Warschawa:"Warsaw",Prag:"Prague",Rom:"Rome",Mailand:"Milan",Moskau:"Moscow",Venedig:"Venice",Florenz:"Florence",Turin:"Turin",Neapel:"Naples",Genf:"Geneva",Brüssel:"Brussels",Kopenhagen:"Copenhagen",Zürich:"Zurich",Kiew:"Kyiv",London:"London",Lissabon:"Lisbon",Antwerpen:"Antwerp",Kairo:"Cairo",Danzig:"Gdańsk",Breslau:"Wrocław",Hannover:"Hanover",Bangalore:"Bengaluru",Nürnberg:"Nuremberg",Stuttgart:"Stuttgart",Athen:"Athens",Taipeh:"Taipei","Sankt Petersburg":"Saint Petersburg"};
const labels=new Intl.DisplayNames(["en"],{type:"region"});
const ccName=cc=>({welt:"Worldwide",ZZ:"Unknown",SU:"Soviet Union",DD:"East Germany",CS:"Czechoslovakia",YU:"Yugoslavia",XK:"Kosovo",GB:"United Kingdom"}[cc]||labels.of(cc)||cc);
const $=id=>document.getElementById(id);
const put=(id,t)=>{$(id).textContent=t};
const fmt=new Intl.NumberFormat("en-US",{maximumFractionDigits:2});
const n=v=>fmt.format(v);
const percent=(v,t)=>!t?"–":(100*v/t).toFixed(2)+"%";
const url=new URL(location.href),q=url.searchParams;
const source=pubs?"pubs":filings?"intl":"local";
$(source).setAttribute("aria-current","page");
function fill(id,items,selected){
  const el=$(id);
  for(const [key,name]of items)el.add(new Option(name,key));
  if(items.some(([k])=>String(k)===String(selected)))el.value=String(selected);
}
const renderStudy=vergleich(y=>changeStudy(y));
let follow=null;
function changeStudy(y,fromMap=false){
  if(y<1960||y>2025)return;
  renderStudy(y);
  $("study-de").href="/erfinder/weltkarte?quelle=publikationen&jahr="+y+"#frauenanteil";
  if(!fromMap&&follow)follow(y);
  const u=new URL(location.href);
  u.searchParams.set("studyYear",y);
  history.replaceState(null,"",u);
}
function methods(){
  if(location.hash!=="#fa-test")return;
  $("fa-int").click();
  $("fa-test").open=true;
  $("fa-test").scrollIntoView();
}
window.addEventListener("hashchange",methods);
const requested=Number(q.get("jahr"))||0;
const comparisonYear=Number(q.get("studyYear"))||(requested>=1960&&requested<=2025?requested:2024);
changeStudy(comparisonYear>=1960&&comparisonYear<=2025?comparisonYear:2024,true);
function scrollEntry(){
  if(location.hash==="#study")$("study").scrollIntoView({behavior:"instant"});
  methods();
}
scrollEntry();
async function boot(){
  const [m,geometry]=await Promise.all([load("index"),load("welt")]);
  m.publications=pubs;
  const opts=choices(m);
  const tid=q.get("fach"),group=q.get(filings?"bestand":"name");
  fill("topic",opts.topic.map(t=>[t.id,fields[t.id]||t.id]),tid);
  fill("origin",opts.origin.map(t=>[t.id,(filings?match:names)[t.id]||t.id]),group);
  if(filings)put("origin-label","Source match");
  const places=m.countries.filter(c=>c!=="ZZ").map(cc=>[cc,ccName(cc)]).sort((a,b)=>a[1].localeCompare(b[1],"en"));
  fill("focus",[["welt","Worldwide"],...places],q.get("land"));
  const units=filings?{w:"First filings",n:"Country records"}:{n:"Mentions",w:"Patent fractions"};
  fill("metric",Object.entries(units),q.get("einheit")==="patente"?"w":q.get("einheit")==="faelle"?"n":null);
  const years=m.annual.map(z=>z[0]),initial=requested||(pubs?2024:filings?2005:2019);
  let index=years.reduce((i,y,k)=>Math.abs(y-initial)<Math.abs(years[i]-initial)?k:i,0);
  fill("year",years.map(y=>[y,y]),years[index]);
  $("slide").max=years.length-1;
  $("city").checked=!pubs&&q.get("punkte")!=="0";
  $("city").disabled=pubs;
  $("projection").checked=q.get("karte")!=="welt";
  $("share").checked=q.get("farbe")==="anteil";
  const originKeys=["alle","europa","asien","afrika","amerika","ozeanien","mehrere","uebergreifend","offen","fehlend",...Object.keys(m.names.meta).sort()];
  const view=()=>$("projection").checked?"europa":"welt";
  const topic=()=>$("topic").value,origin=()=>$("origin").value,country=()=>$("focus").value,metric=()=>$("metric").value;
  const year=()=>years[index];
  let frame,tags,series,timer,wait,rev=0,request=0,topAbort,marks=[],countries;
  $("en-explore").hidden=false;
  $("en-loading").hidden=true;
  function select(cc){
    if(cc!=="welt"&&!m.countries.includes(cc))return;
    $("focus").value=cc;
    earth.goto(cc);draw();
  }
  const earth=new Earth($("earth"),geometry,{
    inspect(hit){
      $("hover").hidden=!hit;
      if(!hit||!frame)return;
      const cc=hit.row?.cc||hit.cc;
      const value=hit.row?.v||frame.by[m.countries.indexOf(cc)]||0;
      put("hover",(hit.row?hit.row.name+", ":"")+ccName(cc)+" · "+n(value)+" · "+percent(value,frame.located));
    },
    home:()=>select("welt"),
    zoom(z){$("zoom-plus").disabled=z>=85.999;$("zoom-minus").disabled=z<=1.001},
    pick(hit){stop();const cc=hit.row?.cc||hit.cc;select(country()===cc?"welt":cc)}
  },view());
  function sync(){
    const u=new URL(location.href);
    const params={jahr:year(),fach:topic()==="alle"?"":topic(),[filings?"bestand":"name"]:origin()==="alle"?"":origin(),land:country()==="welt"?"":country(),einheit:filings?(metric()==="n"?"faelle":""):(metric()==="w"?"patente":""),punkte:$("city").checked?"":"0",karte:view()==="welt"?"welt":"",farbe:$("share").checked?"anteil":""};
    for(const [k,v]of Object.entries(params))if(v==="")u.searchParams.delete(k);else u.searchParams.set(k,v);
    history.replaceState(null,"",u);
    u.searchParams.delete("studyYear");
    $("de").href="/erfinder/weltkarte"+u.search;
  }
  function paint(){
    const colour=$("share").checked?"share":"count";
    earth.set({countries:new Map(m.countries.map((cc,i)=>[cc,frame.by[i]])),den:frame.located,focus:country(),dots:$("city").checked?marks:[],active:null,color:colour});
    $("colour").style.backgroundImage=ramp(colour);
    put("colour",colour==="count"?"1                1,000,000":"0.01%               100%");
  }
  function entry(id,title,info,action,url){
    const li=document.createElement("li"),label=document.createElement(action?"button":url?"a":"span"),value=document.createElement("span");
    label.textContent=title;
    if(action){label.type="button";label.onclick=action}
    if(url){label.href=url;label.target="_blank";label.rel="noopener noreferrer"}
    value.textContent=info;li.append(label,value);$(id).append(li);
    return li;
  }
  async function details(stamp,y){
    if((filings||$("city").checked)&&frame.city){
      try{
        const [places,masks,layer]=await Promise.all([load("staedte"),load("masken"),load("jahre/"+y)]);
        if(stamp!==rev)return;
        marks=rankCities(layer,places,maskTest(m,masks,topic()),tags,metric());
        for(const row of marks)row.name=cityNames[row.name]||row.name;
        paint();
      }catch{if(stamp===rev)put("en-warning","City records are unavailable for this selection.")}
    }
    if(filings){
      put("who","Top cities");
      const rows=marks.filter(t=>country()==="welt"||t.cc===country()).slice(0,10);
      put("who-label",rows.length?"Recorded location":"No city records");
      for(const row of rows)entry("people",row.name,n(row.v),()=>earth.panCity(row));
      return;
    }
    if(stamp!==rev)return;
    const i=m.countries.indexOf(country());
    if(!(i<0?frame.located:frame.by[i])){put("who-label","No located mentions");return}
    const key=m.topics.findIndex(t=>t[0]===topic())*65536+originKeys.indexOf(origin())*256+(i<0?255:i);
    try{
      const ctrl=topAbort=new AbortController();
      const bytes=await read("top/"+y,ctrl.signal);
      if(stamp!==rev)return;
      const result=unpack(bytes,y)(key);
      if(!result){put("who-label","No eligible names");return}
      put("who-label",n(result.profiles)+" profiles · mentions"+(result.tied?" · ties":""));
      for(const row of result.rows.slice(0,10))entry("people",row.name,n(row.n),null,row.url);
    }catch{if(stamp===rev)put("who-label","Ranking unavailable")}
  }
  function draw(fromStudy=false){
    if(!series)return;
    topAbort?.abort();clearTimeout(wait);
    const stamp=++rev,y=year();
    frame=series.years[index];marks=[];
    $("year").value=y;$("slide").value=index;
    $("slide").setAttribute("aria-valuetext",String(y));
    $("previous").disabled=!index;$("next").disabled=index===years.length-1;
    put("stamp",y);put("located",n(frame.located)+" located "+units[metric()].toLowerCase());
    put("en-context",n(frame.located)+" of "+n(frame.total)+" "+units[metric()].toLowerCase()+" have a country or territory on record. "+(pubs?"Publication years. The sample has no city layer.":filings?"First filings by priority year.":"Historical sources and patent documents."));
    put("en-warning",pubs&&y===2025?"Partial year through 23 October. Chinese originals through February.":filings&&y>=2012?"China and Japan have incomplete coverage in the later years.":!filings&&!pubs&&y>=2023?"Recent years are incomplete.":y<1960?"Historical records vary in scope and may include rights holders.":"");
    countries=m.countries.map((cc,i)=>[cc,frame.by[i]]).filter(([cc,v])=>v>0&&cc!=="ZZ").sort((a,b)=>b[1]-a[1]);
    $("countries").replaceChildren();$("people").replaceChildren();
    put("rank-label",countries.length?"Share of located records":"No location data");
    for(const [cc,v]of countries.slice(0,10)){
      const item=entry("countries",ccName(cc),percent(v,frame.located),()=>select(cc===country()?"welt":cc));
      item.title=n(v)+" "+units[metric()].toLowerCase();item.classList.toggle("picked",cc===country());
    }
    put("who-label",timer?"Paused during playback":"Loading…");
    if(country()!=="welt")put("located",ccName(country())+" · "+n(frame.by[m.countries.indexOf(country())])+" "+units[metric()].toLowerCase());
    paint();sync();
    if(!fromStudy&&pubs)changeStudy(y,true);
    if(!timer)wait=setTimeout(()=>details(stamp,y),130);
  }
  async function refresh(){
    stop();
    ++rev;clearTimeout(wait);topAbort?.abort();
    const ticket=++request;
    try{
      const layer=await load("themen/"+topic());
      if(ticket!==request)return;
      tags=chooseTags(m,opts.origin.find(t=>t.id===origin()));
      series=trend(m,layer,tags,metric());
      draw();
    }catch(e){put("en-warning","The selected data could not be loaded. Please reload the page.");console.error(e)}
  }
  function stop(){
    if(!timer)return;
    clearInterval(timer);timer=null;put("play","Play");draw();
  }
  function move(i){stop();index=Math.max(0,Math.min(years.length-1,i));draw()}
  $("play").onclick=()=>{
    if(timer){stop();return}
    if(index>=years.length-1)index=0;
    put("play","Pause");
    timer=setInterval(()=>{if(index>=years.length-1){stop();return}index++;draw()},450);
    draw();
  };
  $("slide").oninput=()=>move(+$("slide").value);
  $("year").onchange=()=>move($("year").selectedIndex);
  $("previous").onclick=()=>move(index-1);$("next").onclick=()=>move(index+1);
  $("zoom-plus").onclick=()=>earth.zoom(1.7);$("zoom-minus").onclick=()=>earth.zoom(1/1.7);
  $("reset").onclick=()=>select("welt");
  $("projection").onchange=()=>{earth.useView(view());earth.goto(country(),true);draw()};
  $("focus").onchange=()=>select(country());
  for(const id of ["metric","topic","origin"])$(id).onchange=refresh;
  for(const id of ["share","city"])$(id).onchange=()=>draw();
  $("en-export").onclick=()=>{
    if(!countries)return;
    const records=[["Year","Code","Country or territory","Measure","Field","Group","Value","Share of located total (%)"],...countries.map(([cc,v])=>[year(),cc,ccName(cc),units[metric()],$("topic").selectedOptions[0].text,$("origin").selectedOptions[0].text,v,100*v/frame.located])];
    const csv=records.map(row=>row.map(t=>'"'+String(t).replaceAll('"','""')+'"').join(",")).join("\r\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv"}));a.download="inventors-"+source+"-"+year()+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  if(pubs)follow=y=>{stop();index=years.indexOf(y);draw(true)};
  if(pubs&&years.includes(Number(q.get("studyYear"))))index=years.indexOf(Number(q.get("studyYear")));
  await refresh();
  if(country()!=="welt")earth.goto(country(),true);
  scrollEntry();
}
boot().catch(err=>{console.error(err);$("en-loading").hidden=false;put("en-loading","Map unavailable. Reload to try again. The annual study remains available below.")});
