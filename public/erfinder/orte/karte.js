import {load,num,pct,plain,maskTest,choices,chooseTags,trend,origins,rankCities,csv,international as intl,publications as pubs} from "./daten.js?v=20";
import {configure,sourceLinks,matchPanel,topPlaces} from "./quellen.js?v=15";
import {Earth,ramp} from "./erde.js?v=2";
import {Curves} from "./verlauf.js?v=17";
import {Estimates} from "./geschlecht.js?v=7";
import {Leaders} from "./personen.js?v=18";
const get=id=>document.getElementById(id);
function element(tag,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function button(label,fn){
  const b=element("button",label);b.type="button";b.onclick=fn;return b;
}
const nearest=(rows,y)=>rows.reduce((best,row,k)=>Math.abs(y-row[0])<Math.abs(y-rows[best][0])?k:best,0);
const url=new URL(location.href),query=url.searchParams;
const color=["#ffc371","#58decf","#b4a1f7","#89bfff","#ff9477"];
const scopeNames={gpwelt:"Google Patents · Stichprobe",gp22:"Google Patents · Erfinderfeld",gp22r:"Google Patents · Anmelder oder Rechteinhaber",ja22:"Japan · Erfindungspreise JIII",na22:"Italien · Archiv Giulio Natta",gp21:"Google Patents · Erfinderfeld",gp21r:"Google Patents · Anmelder oder Rechteinhaber",jm21:"Japan · Register Miyagi",jp21:"Japan · Einzelbelege",na21:"Italien · Archiv Giulio Natta",it21:"Italien · Archiv D’Ascanio",gp20:"Google Patents · Erfinderfeld",gp20r:"Google Patents · Rechteinhaber",it20:"Italien · Gazzetta Ufficiale",jp20:"Japan · Einzelbelege",fr19:"Frankreich · Anmeldungen INPI",br19:"Brasilien · Begünstigte NUPEP",gp19:"Google Patents · Erfinderfeld",gp19r:"Google Patents · Rechteinhaber",usstate:"Nordamerika · Kolonien und Einzelstaaten",privilege:"Europa · frühe Privilegien",gbroll:"England · Privilegien und Lizenzen",espriv:"Spanien · Privilegien",usnara:"USA · Nationalarchiv",usscan:"USA · Historische Patentblätter",frinpi:"Frankreich · Archives INPI",usregular:"USA · nummerierte Patente",usdigest:"USA · Digest und Burke",gpfrueh:"Finnland und Frankreich · Google Patents",brpriv:"Brasilien · Urhebervermerke",holland:"Staten van Holland",gbarchiv:"Großbritannien · Archiv",usindex:"USA · IP Mall",congress:"USA · Kongresslisten",tuwien:"TU Wien · Privilegien",brasil:"Brasilien · NUPEP",ort1:"Erstanmeldung",ort2:"Direktes Äquivalent",ort3:"Weitere Folgeanmeldung","historische-gb-patente":"Britische Einzelakten",patentcity:"PatentCity",epo:"Europäisches Patentamt",cipo:"Kanadisches Patentamt",patentsview:"US-Patente · PatentsView"};
const sourceNames={wipoIn:"WIPO · PATSTAT",ipc:"IPC",wipo:"PatentsView / WIPO",cpc:"CPC · angenähert",historisch:"Beschreibung · geschätzt",design:"US-Designpatent",offen:"Ohne Fachzuordnung"};
function grouped(id,key){
  for(const b of get(id).querySelectorAll("[data-value]"))b.setAttribute("aria-pressed",String(key===b.dataset.value));
}
function csvLabel(v){return intl?(v==="n"?"Länderfälle":"Erstanmeldungen"):(v==="n"?"Nennungen":"Patentanteile")}
const filterLabel=intl?"Datenabgleich":"Namensraum";
const exportKey=pubs?"biest-publikationen-":intl?"biest-erstanmeldungen-":"biest-";
function init(m,geometry,firstData,firstTopic){
  configure(m);
  const options=choices(m),byId={};
  for(const [key,rows] of Object.entries(options))byId[key]=new Map(rows.map(o=>[o.id,o]));
  const valid=(type,k,fallback)=>byId[type].has(k)?k:fallback;
  const state={
    topic:firstTopic,origin:valid("origin",query.get(intl?"bestand":"name"),"alle"),
    focus:valid("focus",query.get("land"),"welt"),metric:intl?(query.get("einheit")==="faelle"?"n":"w"):(query.get("einheit")==="patente"?"w":"n"),
    dots:!pubs&&query.get("punkte")!=="0",period:nearest(m.annual,Number(query.get("jahr"))||(intl?2005:pubs?2024:2019)),
    list:!pubs&&query.get("liste")==="orte"?"cities":"countries",curve:query.get("kurve")==="zahl"?"count":"percent",
    roots:intl&&["direkt","gleich","folge"].includes(query.get("bestand"))?"lang":"region",view:query.get("karte")==="welt"?"welt":"europa",
    color:query.get("farbe")==="anteil"?"share":"count"
  };
  if(state.list==="cities")state.dots=true;
  const curr=()=>m.annual[state.period];
  const year=()=>curr()[0];
  const field=()=>byId.topic.get(state.topic);
  const family=()=>byId.origin.get(state.origin);
  const area=()=>byId.focus.get(state.focus);
  const cid=()=>m.countries.indexOf(state.focus);
  const ccName=k=>m.cc[k]?.[0]||"Gebiet ohne Daten";
  const unit=()=>csvLabel(state.metric);
  const quantity=v=>num(v)+" "+(Math.abs(v-1)<.00001?(intl?(state.metric==="n"?"Länderfall":"Erstanmeldung"):(state.metric==="n"?"Nennung":"Patentanteil")):unit());
  const labelTown=r=>r.name+(r.region?", "+r.region:"")+" · "+ccName(r.cc);
  const caption=()=>field().label+" · "+family().label;
  let data=firstData,tagTest,series,frame,selectedPlace=null,geo=null,groupKey=null;
  let runId=0,requestId=0,choiceOpen=null,cityTimer,auto=false,playTimer,cityRequest=0,lastSync,failed=false,more=65;
  let points=null,activeHint=null;
  const snapshot=()=>[state.topic,state.origin,state.metric,year()].join("|");
  const map=new Earth(get("earth"),geometry,{
    inspect,home:()=>pickCountry("welt"),
    zoom:z=>{get("in").disabled=z>=85.999;get("out").disabled=z<=1.001},
    pick:hit=>{
      stop();
      if(hit.row)selectPlace(hit.row);
      else if(byId.focus.has(hit.cc))pickCountry(hit.cc===state.focus?"welt":hit.cc);
    }
  },state.view);
  const curves=new Curves(m,i=>toYear(i),cc=>pickCountry(cc));
  const estimates=intl?null:new Estimates(y=>toYear(m.annual.findIndex(r=>r[0]===y)));
  const leaders=intl?null:new Leaders(m,ccName,toYear,stop,cc=>map.highlight(cc,null));
  const compact=matchMedia("(max-width:639px)");
  function showPeople(active){
    get("stage").classList.toggle("show-people",active);
    get("names-tab").setAttribute("aria-pressed",String(active));
    grouped("ranking",active?null:state.list);
  }
  let mentions;
  function locatedMentions(period){
    const row=mentions.years[period];
    return cid()===-1?row.located:row.by[cid()];
  }
  function showLeaders(){
    if(intl){
      topPlaces(citiesHere(),year(),area(),!points&&!!cityTotal()&&!failed,failed,selectPlace,(cc,r)=>map.highlight(cc,r),state.metric);
      return;
    }
    leaders.update({y:year(),period:state.period,country:area(),topic:field(),origin:family(),
      count:locatedMentions(state.period),playing:auto,weighted:state.metric==="w"});
  }
  function sync(force=false){
    clearTimeout(lastSync);
    sourceLinks(intl,year(),state.focus,state.topic,state.origin);
    const apply=()=>{
      const u=new URL(location.href);
      const params={jahr:year(),fach:state.topic!=="alle"&&state.topic,name:!intl&&state.origin!=="alle"&&state.origin,
        bestand:intl&&state.origin!=="alle"&&state.origin,
        land:state.focus!=="welt"&&state.focus,ort:state.dots&&selectedPlace?.id,einheit:intl?(state.metric==="n"&&"faelle"):(state.metric==="w"&&"patente"),
        karte:state.view==="welt"&&"welt",farbe:state.color==="share"&&"anteil",
        punkte:!state.dots&&"0",liste:state.list==="cities"&&"orte",kurve:state.curve==="count"&&"zahl"};
      for(const [k,v]of Object.entries(params)){
        if(v)u.searchParams.set(k,v);
        else u.searchParams.delete(k);
      }
      if(u.href!==location.href)history.replaceState(null,"",u);
      const english=document.querySelector(".en-switch");
      if(english)english.href="/erfinder/inventors-en.html"+u.search;
      get(pubs?"pub-source":intl?"global-source":"local-source").href=u.href;
    };
    if(force)apply();else lastSync=setTimeout(apply,135);
    for(const a of document.querySelectorAll("[data-back]")){
      const y=year()>=1837&&a.dataset.back!=="uebersicht"?"&jahr="+year():"";
      a.href="/erfinder/namensatlas?ansicht="+a.dataset.back+y;
    }
  }
  function status(msg){if(!auto)get("status").textContent=msg}
  function setLabel(id,value){
    const row=byId[id].get(value);get(id+"-label").textContent=row.label;
    get(id).title=row.label;get(id).classList.toggle("filtered",value!=="alle"&&value!=="welt");
  }
  function choicesClose(focus=false){
    if(!choiceOpen)return;
    const b=get(choiceOpen);
    b.setAttribute("aria-expanded","false");get("choices").hidden=true;
    choiceOpen=null;
    if(focus)b.focus();
  }
  function optionsShow(){
    const kind=choiceOpen;if(!kind)return;
    const q=plain(get("search").value).trim().split(/\s+/);
    const matches=options[kind].filter(r=>q.every(t=>plain([r.label,r.id,r.hint,r.extra].join(" ")).includes(t)));
    const needle=q.join(" ");
    if(needle){
      // A direct field or country match must precede its broader parent.
      const score=o=>{
        const s=plain(o.label);
        return (s===needle||plain(o.id)===needle)?0:s.startsWith(needle)?1:s.includes(needle)?2:3;
      };
      matches.sort((a,b)=>score(a)-score(b));
    }
    let last="",fragment=document.createDocumentFragment();
    for(const row of matches){
      if(last!==row.tag&&row.tag){fragment.append(element("span",row.tag));last=row.tag}
      const b=button(row.label,()=>{
        choicesClose(true);
        if(kind==="focus")pickCountry(row.id);
        else if(kind==="topic")setTopic(row.id);
        else setName(row.id);
      });
      const isSel=row.id===state[kind];b.setAttribute("aria-pressed",String(isSel));
      if(isSel||row.hint)b.append(element("small",isSel?"✓":row.hint));
      fragment.append(b);
    }
    if(!matches.length)fragment.append(element("p","Keine Treffer. Versuche einen anderen Suchbegriff."));
    get("matches").replaceChildren(fragment);get("matches").scrollTop=0;
  }
  function dropdown(id){
    if(choiceOpen===id){choicesClose(true);return}
    stop();choicesClose();
    choiceOpen=id;
    const pane=get("choices"),trigger=get(id),search=get("search");
    pane.hidden=false;
    trigger.setAttribute("aria-expanded","true");
    pane.style.left=Math.max(0,Math.min(trigger.offsetLeft,get("filter").clientWidth-pane.offsetWidth))+"px";
    search.value="";
    search.placeholder={origin:intl?"Abgleich oder Ortsquelle suchen …":"Sprache oder Region suchen …",focus:"Land oder Kürzel suchen …",topic:"Fachgebiet oder Technikfeld suchen …"}[id];
    search.setAttribute("aria-label",search.placeholder.replace(" …",""));
    optionsShow();search.focus({preventScroll:true});
  }
  function chooseBindings(){
    for(const id of Object.keys(options))get(id).onclick=()=>dropdown(id);
    get("search").oninput=optionsShow;get("shut").onclick=()=>choicesClose(true);
    get("choices").addEventListener("keydown",e=>{
      const list=[get("search"),...get("matches").querySelectorAll("button")];
      if(e.key==="Escape"){e.preventDefault();e.stopPropagation();choicesClose(true)}
      if(e.key==="Enter"&&e.target===list[0]){e.preventDefault();list[1]?.click()}
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){
        e.preventDefault();list[(list.indexOf(e.target)+(e.key==="ArrowDown"?1:-1)+list.length)%list.length]?.focus();
      }
    });
    document.addEventListener("pointerdown",e=>{if(!e.target.closest("#choices,.picker"))choicesClose()});
    document.addEventListener("focusin",e=>{if(!e.target.closest("#choices,.picker"))choicesClose()});
  }
  function recalc(){
    tagTest=chooseTags(m,family());
    series=trend(m,data,tagTest,state.metric);
    mentions=state.metric==="n"?series:trend(m,data,tagTest,"n");
    curves.main(series,cid(),state.curve==="percent");
    get("change-text").textContent=caption()+" · "+(state.curve==="count"?unit():"Anteil an allen verorteten "+unit());
    get("download-caption").textContent=caption()+" · "+unit();
  }
  function setName(key){
    if(intl&&key!=="alle")state.roots=["direkt","gleich","folge"].includes(key)?"lang":"region";
    stop();state.origin=key;recalc();redraw();
  }
  async function setTopic(key){
    stop();
    const id=++requestId;
    get("topic").removeAttribute("aria-busy");
    get("notice").hidden=true;
    if(key===state.topic){setLabel("topic",key);return}
    get("topic-label").textContent="Lädt …";
    get("topic").setAttribute("aria-busy","true");
    try{
      const next=await load("themen/"+key);
      if(id!==requestId)return;
      state.topic=key;data=next;groupKey=null;
      recalc();redraw();
    }catch(err){
      if(id!==requestId)return;
      get("notice").hidden=false;
      get("notice").replaceChildren("Dieses Fachgebiet konnte nicht geladen werden. ",button("Erneut versuchen",()=>setTopic(key)));
      setLabel("topic",state.topic);
      console.warn(err);
    }finally{if(id===requestId)get("topic").removeAttribute("aria-busy")}
  }
  function pickCountry(key,keepList=false){
    stop();state.focus=key;selectedPlace=null;
    if(!keepList)state.list=intl?"countries":key==="welt"?"countries":state.dots&&frame.towns[cid()]?"cities":"countries";
    get("rank-search").value="";setLabel("focus",key);
    curves.main(series,cid(),state.curve==="percent");curves.draw(state.period);
    present();ranking();namePanel();refreshMap();map.goto(key);showLeaders();
    sync();
  }
  function selectPlace(r){
    stop();
    if(r.cc!==state.focus)pickCountry(r.cc,true);
    selectedPlace=r;
    if(!intl)state.list="cities";
    state.dots=true;
    if(intl){showPeople(false);present()}
    ranking();refreshMap();map.panCity(r);
    showPlace(r);sync();
  }
  function showPlace(r){
    inspect({cc:r.cc,row:r,x:map.w/2,y:map.h/2});
  }
  function inspect(hit){
    const h=get("hint");h.hidden=!hit;
    if(activeHint)activeHint.classList.remove("hot");
    activeHint=null;
    if(!hit||!frame)return;
    const {cc,row}=hit;
    const id=state.list==="cities"?row?.id:cc;
    if(id!=null)activeHint=get("rank-"+id);
    activeHint?.classList.add("hot");
    const count=row?row.v:frame.by[m.countries.indexOf(cc)];
    const denom=row?(cid()>=0?frame.towns[cid()]:frame.city):frame.located;
    h.replaceChildren(element("b",row?labelTown(row):ccName(cc)));
    if(count){
      h.append(element("strong",quantity(count)),element("span",pct(count,denom)+(row?" der Ortswerte":" der Länderwerte")));
      if(row)h.append(element("span","Land insgesamt · "+num(frame.by[m.countries.indexOf(cc)])));
      else h.append(element("span","Davon mit Stadt · "+num(frame.towns[m.countries.indexOf(cc)])));
    }else h.append(element("span","Keine Einträge in dieser Auswahl"));
    const q=m.coverage[year()][cc];
    if(q&&!row)h.append(element("span","Fach bekannt bei "+pct(q[2],q[0])));
    const left=hit.x+h.offsetWidth+20>map.w?hit.x-h.offsetWidth-12:hit.x+12;
    h.style.left=Math.min(map.w-h.offsetWidth-5,Math.max(6,left))+"px";
    h.style.top=Math.max(5,Math.min(map.h-h.offsetHeight-6,hit.y-h.offsetHeight-14))+"px";
  }
  function showKey(){
    grouped("color-mode",state.color);
    const key=get("ramp"),absolute=state.color==="count",unitName=unit();
    const labels=absolute?[state.metric==="w"?"≤ 1":"1","100","10.000","1 Mio."]:["≤ 0,01 %","1 %","100 %"];
    key.style.setProperty("--ramp",ramp(state.color));
    key.replaceChildren(...labels.map(s=>element("span",s)));
    key.title=absolute?unitName+" je Land · feste logarithmische Skala von 1 bis 1.000.000":
      "Anteil an den verorteten Werten · feste logarithmische Skala von 0,01 bis 100 Prozent";
    key.setAttribute("aria-label",key.title);
    get("color-mode").querySelector('[data-value="count"]').title=unitName+" je Land";
    get("projection").value=state.view;
    get("earth").setAttribute("aria-label","Erfinderorte. "+(state.view==="welt"?"Flächentreue Weltkarte. ":"Europa vergrößert. ")+key.title+". Plus und Minus zoomen, Pfeiltasten verschieben. Die Ranglisten enthalten die Werte.");
  }
  function refreshMap(){
    const dots=state.dots&&points?points:[];
    const countries=new Map(m.countries.map((cc,i)=>[cc,frame.by[i]]));
    map.set({countries,den:frame.located,focus:state.focus,dots,active:selectedPlace?.id,color:state.color});
    const empty=get("empty-map");
    let msg="";
    if(!frame.total)msg="Für diese Auswahl gibt es "+year()+" keine Einträge.";
    else if(!frame.located)msg=year()<1616?"Für "+year()+" ist hier kein Wohnort belegt. Die Namen findest du im Frühregister.":"Für "+year()+" ist in dieser Auswahl kein Erfinderort belegt.";
    else if(cid()!==-1&&!frame.by[cid()])msg=area().label+" hat "+year()+" keine Einträge in dieser Auswahl.";
    else if(cid()!==-1&&!map.land.has(state.focus))msg="Für dieses Gebiet gibt es keine eigene heutige Kartenfläche. Der Wert steht in der Rangliste.";
    empty.textContent=msg;empty.hidden=!msg;
    const clear=get("unfocus");
    clear.hidden=cid()===-1;
    clear.textContent=(selectedPlace?selectedPlace.name+" · "+area().label:area().label)+"  ×";
  }

  function citiesHere(){
    return state.focus==="welt"?points||[]:(points||[]).filter(p=>p.cc===state.focus);
  }
  function cityTotal(){return cid()===-1?frame.city:frame.towns[cid()]}
  function rankCountry(){
    return m.countries.map((cc,i)=>({id:cc,cc,name:ccName(cc),v:frame.by[i]}))
      .filter(r=>r.cc!=="ZZ"&&r.v>0).sort((a,b)=>b.v-a.v||a.name.localeCompare(b.name,"de"));
  }
  function ranking(preserve=false){
    grouped("ranking",get("stage").classList.contains("show-people")?null:state.list);
    const el=get("ranks"),foot=get("rank-note"),moreBtn=get("more");
    const isCity=state.list==="cities";
    const seen=isCity?cityTotal():frame.located;
    const search=plain(get("rank-search").value.trim());
    const all=isCity?citiesHere():rankCountry(),max=all[0]?.v||1;
    const top=preserve?el.scrollTop:0;
    moreBtn.hidden=true;
    const msg=!seen?(isCity?"Für diese Auswahl sind keine Städte belegt.":"Keine Länderwerte in diesem Jahr."):isCity&&failed?"Die Stadtpunkte konnten nicht geladen werden.":isCity&&!points?"Die Ortsliste wird geladen …":"";
    if(msg){
      el.replaceChildren(element("p",msg));
      if(isCity&&failed)el.append(button("Erneut versuchen",()=>cities(true)));
      foot.textContent="";return;
    }
    const fragment=document.createDocumentFragment();
    let found=0;
    for(let i=0;i<all.length;i++){
      const r=all[i],label=isCity?labelTown(r):r.name;
      if(search&&!plain(label+" "+r.cc+" "+(isCity?"":m.cc[r.cc][1])).includes(search))continue;
      if(++found>more)continue;
      const b=button("",()=>isCity?selectPlace(r):pickCountry(state.focus===r.cc?"welt":r.cc));
      const selected=isCity?selectedPlace?.id===r.id:state.focus===r.cc;
      b.id="rank-"+r.id;b.classList.toggle("active",selected);b.setAttribute("aria-pressed",String(selected));
      b.title=label+" · "+quantity(r.v)+" · "+pct(r.v,seen);
      b.setAttribute("aria-label",(i+1)+". "+b.title);
      const name=element("b",r.name);
      if(isCity){
        const hint=state.focus==="welt"?r.cc:r.region;
        if(hint)name.append(element("small",hint));
      }
      b.append(element("i",i+1),name,element("span",num(r.v)),element("em",pct(r.v,seen)));
      b.style.setProperty("--bar",Math.max(.45,100*r.v/max)+"%");
      // Relative length shows rank within the selection. Soften tiny absolute counts.
      if(state.color==="count"||isCity)b.style.setProperty("--strength",String(Math.min(.9,.35+.1*Math.log10(Math.max(1,r.v)))));
      b.onmouseenter=b.onfocus=()=>map.highlight(r.cc,isCity?r:null);
      b.onmouseleave=b.onblur=()=>map.highlight(null,null);
      fragment.append(b);
    }
    if(!found)fragment.append(element("p","Keine Treffer für diese Suche."));
    el.style.setProperty("--fill",isCity?"var(--gold)":"var(--asia)");
    el.replaceChildren(fragment);el.scrollTop=top;
    foot.textContent=search?num(found)+" Treffer":isCity?num(all.length)+(all.length===1?" Ort · ":" Orte · ")+quantity(seen):num(all.length)+(all.length===1?" Land oder Gebiet":" Länder und Gebiete");
    moreBtn.hidden=found<=more;
  }
  function present(){
    const a=cid(),total=frame.total,country=a===-1?frame.located:frame.by[a],city=cityTotal();
    get("total-label").textContent=a===-1?(intl?"":"Verortete ")+unit():area().label+" · "+(intl&&state.metric==="w"?"Anteile":unit());
    get("total").textContent=num(country);
    if(intl)get("track-note").textContent="Stichprobe nach Prioritätsjahr. "+(state.metric==="w"?"Jedes beteiligte Land erhält den gleichen Anteil an einer Anmeldung.":"Eine Anmeldung mit mehreren Ländern zählt in jedem Land einmal.")+" Die Erfinderadresse kann eine Firmenanschrift sein.";
    const note=get("total-note");
    note.textContent=a===-1?(total?pct(country,total)+" der Auswahl mit Land":"Keine Einträge"):frame.located?pct(country,frame.located)+" der verorteten "+unit():"Keine Länderangaben";
    if(intl&&a===-1&&total){
      if(state.metric==="w"&&state.origin==="alle"&&state.topic==="alle"){
        const jump=element("a",num(m.ids[year()][1])+" ohne Treffer im Atlas ↓");
        jump.href="#roots";
        jump.onclick=()=>{state.roots="region";namePanel()};
        note.replaceChildren(jump);
      }else note.textContent=pct(city,country)+" mit Stadtpunkt";
    }
    get("coverage").replaceChildren(
      element("b",a===-1?year()+" · "+quantity(total):area().label+" · "+quantity(country)),
      (pubs?(a===-1?" · "+num(country)+" mit Land":""):" · "+num(city)+" mit Stadt · "+num(Math.max(0,country-city))+" nur mit Land")+(a===-1&&!intl?" · "+num(Math.max(0,total-country))+" ohne Land":"")
    );
    baseQuality();
    estimates?.update(year(),state.focus,area().label,state.topic,field().label);
    const warning=get("warning");
    const v=year();
    const message=pubs?(v===2025?"Nur bis 23. Oktober 2025. ":"")+"Viele Publikationen aus Japan und China enthalten kein Ortsland. Die Länderanteile beziehen sich nur auf verortete Einträge.":intl?
      (state.focus==="US"?"Für die USA sind hier nur Länderwerte verfügbar. Die Ortsspalte enthält häufig das County. ":"")+
      "China ist stark untererfasst."+(v>=2012?" Ab 2012 fehlen viele japanische Adressen. Ein Rückgang kann an der Datenlage liegen.":" Die Anteile beziehen sich auf die ausgewertete Stichprobe."):
      v<1616?"Historische Einzelbelege. Wohnorte sind vor 1616 nur für 1469 und 1594 belegt.":
      v<1900?"Historische Auswahl mit Patent- und Privilegieninhabern."+(v<1837?" Die Abstände sind unregelmäßig.":"")+(v>=1830&&v<=1836?" Frühe US-Listen sind lückenhaft.":""):
      v>=1940&&v<1960?"Internationale Auswahl. Krieg und Lücken in den Quellen erschweren den Jahresvergleich. Die italienischen und japanischen Stichproben haben meist keine Ortsangabe.":
      v<1940?"Internationale Auswahl mit Erfindern und Rechteinhabern. Italien und Japan sind in ihren eigenen Registern nur durch Stichproben vertreten.":
      v>=2023?"Unvollständiger Jahrgang. Rückgänge am Ende der Reihe können durch fehlende Patentdaten entstehen.":"";
    warning.hidden=!message;warning.textContent=message;
    get("vintage").textContent=pubs?(v===2025?"Teiljahr":"Stichprobe"):intl?(v>=2012?"Lücken · Japan & China":state.focus==="CN"?"Stark lückenhaft":"Stichprobe"):v<1960?"Register":v>=2023?"Unvollständig":"";
    get("csv-cities").disabled=city<=0;
    get("dots").setAttribute("aria-pressed",String(state.dots));
    get("dot-label").textContent=city?"Stadtpunkte":"Keine Stadtpunkte";
    get("dots").disabled=!city;
    const label=get("town-load");
    label.hidden=!city||!state.dots||!!points;
    if(failed)label.replaceChildren(button("Stadtpunkte erneut laden",()=>cities(true)));
    else label.textContent="Stadtpunkte laden …";
    status(`${year()} · ${caption()} · ${num(country)} verortete ${unit()}`);
  }
  function namePanel(){
    const mode=state.roots;
    grouped("root-mode",mode);
    get("root-place").textContent=year()+" · "+area().label+" · "+field().label;
    if(intl)return matchPanel(m,data,state,cid(),byId.origin,unit(),key=>{
      setName(key);
      get("filter").scrollIntoView({block:"start",behavior:map.motion.matches?"instant":"smooth"});
    });
    const root=origins(m,data,state.period,cid(),state.metric,mode);
    const container=get("root-list");
    const nodes=[];
    for(const [j,[id,count]]of root.rows.entries()){
      const opt=byId.origin.get(id);
      const b=button("",()=>{
        setName(id===state.origin?"alle":id);
        get("filter").scrollIntoView({block:"start",behavior:map.motion.matches?"instant":"smooth"});
      });
      const base=["europa","asien","afrika","amerika","ozeanien"].indexOf(id);
      b.style.setProperty("--dot",color[(base<0?j:base)%color.length]);
      b.setAttribute("aria-pressed",String(id===state.origin));
      b.append(element("i"),element("strong",opt.label),element("span",num(count)),element("b",pct(count,root.eligible)));
      nodes.push(b);
    }
    if(!nodes.length)nodes.push(element("p","In diesem Ausschnitt ist keine Zuordnung möglich."));
    container.replaceChildren(...nodes);
    const all=state.origin==="alle"?"Alle verorteten Namen.":cid()===-1?"Zum Vergleich alle verorteten Namen.":"Zum Vergleich alle Namen dieses Gebiets.";
    get("root-note").textContent=all+" "+quantity(root.eligible)+" mit "+(mode==="lang"?"sprachlicher":"regionaler")+" Zuordnung. "+num(Math.max(0,root.all-root.eligible))+" weitere bleiben außerhalb der Prozentbasis. Die Zuordnung gilt für die Schreibweise des Namens.";
  }
  function loadCities(y){return Promise.all([load("staedte"),load("masken"),load("jahre/"+y)])}
  async function cities(force=false){
    clearTimeout(cityTimer);
    const request=++cityRequest;
    if(!frame.city){points=[];return}
    if(!intl&&!state.dots&&!force&&state.list!=="cities")return;
    if(points&&!failed){refreshMap();return points}
    const y=year(),stamp=snapshot();
    failed=false;
    try{
      const [towns,masks,layer]=await loadCities(y);
      if(request!==cityRequest||stamp!==snapshot())return;
      if(groupKey!==state.topic){geo=maskTest(m,masks,state.topic);groupKey=state.topic}
      points=rankCities(layer,towns,geo,tagTest,state.metric);
      if(state.list==="cities")ranking();
      if(intl)showLeaders();
      get("town-load").hidden=true;
      refreshMap();
      return points;
    }catch(error){
      if(request!==cityRequest)return;
      console.warn(error);failed=true;
      present();ranking();if(intl)showLeaders();
    }
  }
  function showPlaces(){
    clearTimeout(cityTimer);
    if(!points&&frame.city&&(state.dots||intl)){
      if(auto)cities();
      else cityTimer=setTimeout(()=>cities(),80);
    }
  }
  function redraw(){
    const v=year(),index=state.period;
    frame=series.years[index];
    points=null;failed=false;selectedPlace=null;more=65;
    ++cityRequest;
    get("slider").value=index;
    get("slider").setAttribute("aria-valuetext",String(v));
    get("slider").style.setProperty("--pos",100*index/(m.annual.length-1)+"%");
    get("year").value=v;get("year-text").textContent=v;
    get("prev").disabled=index===0;get("next").disabled=index===m.annual.length-1;
    grouped("counts",state.metric);
    for(const key of ["topic","origin","focus"])setLabel(key,state[key]);
    present();refreshMap();ranking();namePanel();curves.draw(index);showPlaces();showLeaders();
    if(get("sources").open)showSources();
    if(get("completeness").open)showCoverage();
    sync();
  }
  function toYear(i,live=false){
    if(!live)stop();
    i=Math.max(0,Math.min(m.annual.length-1,Math.round(i)));
    if(i===state.period)return;
    state.period=i;redraw();
  }
  function stop(){
    const wasPlaying=auto;
    ++runId;auto=false;clearTimeout(playTimer);
    if(wasPlaying)showLeaders();
    get("play").setAttribute("aria-pressed","false");
    get("play").setAttribute("aria-label","Zeitreihe abspielen");get("play").title="Zeitreihe abspielen";
    get("play").querySelector("path").setAttribute("d","M7 4v16l13-8Z");
  }
  function start(){
    if(auto){stop();return}
    const id=++runId;
    auto=true;
    get("play").setAttribute("aria-pressed","true");
    get("play").setAttribute("aria-label","Zeitreihe anhalten");get("play").title="Zeitreihe anhalten";
    get("play").querySelector("path").setAttribute("d","M8 5v14M16 5v14");
    if(state.period===m.annual.length-1)toYear(0,true);
    else showLeaders();
    const step=()=>{
      if(!auto||id!==runId)return;
      const next=state.period+1;
      if(next>=m.annual.length){stop();return}
      // Prepare only the next frame. A missing optional layer must never block the map.
      const frame=series.years[next];
      const preload=Promise.allSettled([
        state.dots&&frame.city?loadCities(frame.y):null,
        !intl&&locatedMentions(next)?leaders.preload(frame.y):null
      ]);
      playTimer=setTimeout(async()=>{
        await Promise.race([preload,new Promise(resolve=>setTimeout(resolve,2400))]);
        if(!auto||id!==runId)return;
        toYear(next,true);step();
      },Number(get("speed").value));
    };
    step();
  }


  function baseQuality(){
    const a=m.coverage[year()][state.focus];
    const box=get("reliability"),link=element("a","Abdeckung nach Land");
    link.href="#completeness";
    link.onclick=()=>{showCoverage();get("completeness").open=true};
    const parts=[];
    if(a?.[0]){
      parts.push(pct(a[2],a[0])+" mit Fachgebiet");
      if(intl)parts.push(pct(a[3],a[0])+" mit direktem Ortsbeleg");
      if(!intl&&state.origin!=="alle"){
        const lang=["Sprachräume","Untergruppen"].includes(family().tag);
        parts.push(pct(a[lang?4:3],a[0])+(lang?" mit Sprachraum":" mit Namensregion"));
      }
    }
    const before=parts.length?`Gesamter Jahrgang ${year()}${cid()===-1?"":" · "+area().label} · ${parts.join(" · ")}. `:"";
    box.replaceChildren(before,link);
    if(m.evidence[year()]){
      const source=element("a","Britische Originaltexte");
      source.href="#sources";
      source.onclick=()=>{showSources();get("sources").open=true};
      box.append(" · ",source);
    }
  }
  function showCoverage(){
    const table=element("table"),d=m.coverage[year()];
    table.append(element("caption",year()+(intl?" · Länderfälle vor der Filterung":" · Alle Nennungen vor der Filterung")));
    const h=table.createTHead().insertRow();
    for(const text of intl?["Land / Gebiet","Länderfälle","Stadt","Fachgebiet","Direkt","Ohne Treffer"]:["Land / Gebiet","Nennungen","Ort","Fachgebiet","Namensregion","Sprachraum"]){
      const cell=element("th",text);cell.scope="col";h.append(cell);
    }
    const body=table.createTBody();
    const codes=Object.keys(d).filter(k=>k!=="welt"&&k!=="ZZ").sort((a,b)=>d[b][0]-d[a][0]);
    if(d.ZZ)codes.push("ZZ");
    codes.unshift("welt");
    for(const cc of codes){
      const r=body.insertRow(),z=d[cc],label=cc==="welt"?("Alle "+csvLabel("n")):ccName(cc);
      const name=element("th");name.scope="row";
      if(cc!=="welt"&&cc!=="ZZ"){
        const b=button(label,()=>{pickCountry(cc);get("filter").scrollIntoView()});name.append(b);
      }else name.textContent=label;
      r.append(name,element("td",num(z[0])));
      for(const v of z.slice(1,5)){
        const td=element("td",pct(v,z[0]));td.title=num(v)+" von "+num(z[0]);
        r.append(td);
      }
    }
    const box=get("coverage-table");box.replaceChildren(table);
    box.scrollTop=0;
  }
  function showSources(){
    const table=element("table"),rows=new Map();
    function row(cells,header=false){
      const tr=element("tr");
      for(const entry of cells)tr.append(element(header?"th":"td",entry));
      table.append(tr);
    }
    const a=curr();
    row([intl?"Ortsquelle "+year():"Quelle "+year(),csvLabel("n"),"Mit Land","Mit Ort","Mit Fach"],true);
    for(const [k,why,n,,loc,ct]of m.methods[year()]){
      const r=rows.get(k)||[0,0,0,0];
      r[0]+=n;r[1]+=loc;r[2]+=ct;
      if(why!=="design"&&why!=="offen")r[3]+=n;
      rows.set(k,r);
    }
    for(const [k,r] of rows)row([scopeNames[k],...r.map(num)]);
    row(["Gesamt",...[a[1],a[3],a[4],a[5]].map(num)],true);
    const panel=get("source-table");
    const title=intl?num(a[2])+" Erstanmeldungen "+year()+" · "+num(m.ids[year()][1])+" ohne Treffer im Atlas":
      num(a[2])+(a[2]===1?" Dokument":" Dokumente")+(year()<1960?" mit Personennennung im Jahr ":" mit Erfindernennung im Jahr ")+year();
    panel.replaceChildren(element("b",title),table);
    if(m.evidence[year()]){
      const list=element("ul");
      for(const [idx,pub,places,tech]of m.evidence[year()]){
        const item=element("li"),link=element("a",pub);
        link.href=pub.startsWith("GBE")?"https://archive.org/download/english-patents-of-inventions-1617/English_Patents_of_Inventions_1617.pdf#page="+Number(idx):
          "https://huggingface.co/datasets/matthewleechen/300YearsOfBritishPatents/viewer/default/train?row="+idx;
        const named=places.map(([k,t])=>t||(!k?"Ortsangabe fehlt":ccName(k)));
        item.append(link," · "+named.join(" / ")+" · "+(tech||"Fach offen"));
        list.append(item);
      }
      panel.append(element("p","Ausgewählte britische Akten dieses Jahres mit Link zum Originaltext. Weitere historische Einträge sind in der Quellenübersicht enthalten. Die Fachgebiete wurden anhand der Beschreibungen geschätzt."),list);
    }
  }
  function information(){
    get("completeness").ontoggle=()=>{if(get("completeness").open)showCoverage()};
    get("csv-coverage").onclick=()=>{
      const rows=[];
      for(const [y,areas]of Object.entries(m.coverage)){
        for(const [k,v]of Object.entries(areas)){
          if(k!=="welt")rows.push([y,k,ccName(k),...v]);
        }
      }
      csv(exportKey+"abdeckung-je-land",["Jahr","Code","Land oder Gebiet",csvLabel("n"),"Mit Stadt","Mit Fachgebiet",...(intl?["Ortsbeleg direkt","Ohne Treffer","Mit Treffer"]:["Mit Namensregion","Mit Sprachraum","US-Designpatente"])],rows);
    };
    showSources();get("sources").ontoggle=()=>{if(get("sources").open)showSources()};
    for(const [k,l,ids] of m.groups){
      const p=element("p");
      const b=button(l,()=>{setTopic(k);get("filter").scrollIntoView()});
      p.append(b,element("span",ids.map(i=>i+" "+m.labels[i]).join(" · ")));
      get("topic-table").append(p);
    }
    function expandAnchor(){
      const node=get(location.hash.slice(1));
      if(node?.tagName==="DETAILS")node.open=true;
    }
    addEventListener("hashchange",expandAnchor);expandAnchor();
    get("csv-history").onclick=()=>{
      stop();
      const rows=[];
      const both=trend(m,data,tagTest,state.metric==="n"?"w":"n");
      for(const [i,z]of series.years.entries()){
        const n=state.metric==="n"?z:both.years[i],w=state.metric==="w"?z:both.years[i];
        let found=false;
        for(const [j,code]of m.countries.entries()){
          if(!n.by[j]&&code!==state.focus)continue;
          found=true;
          rows.push([z.y,field().label,family().label,code,ccName(code),n.by[j],w.by[j],n.towns[j],w.towns[j],n.located&&code!=="ZZ"?100*n.by[j]/n.located:"",w.located&&code!=="ZZ"?100*w.by[j]/w.located:""]);
        }
        if(!found)rows.push([z.y,field().label,family().label,"",intl?"Keine Erstanmeldungen":"Keine Nennungen",0,0,0,0,"",""]);
      }
      csv(exportKey+"laender-"+state.topic+"-"+state.origin,["Jahr","Fachgebiet",filterLabel,"Code","Land oder Gebiet",csvLabel("n"),csvLabel("w"),csvLabel("n")+" mit Stadt",csvLabel("w")+" mit Stadt","Anteil "+csvLabel("n")+" (%)","Anteil "+csvLabel("w")+" (%)"],rows);
    };
    get("csv-cities").onclick=async()=>{
      stop();const stamp=snapshot();
      if(!points)await cities(true);
      if(!points||snapshot()!==stamp)return;
      const rows=citiesHere().map(r=>[year(),field().label,family().label,r.cc,ccName(r.cc),r.name,r.region,r.lat,r.lon,r.v,100*r.v/cityTotal()]);
      csv(`${exportKey}orte-${year()}-${state.focus}-${state.topic}-${state.origin}`,["Jahr","Fachgebiet",filterLabel,"Code","Land oder Gebiet","Ort","Bundesstaat/Provinz","Breite","Länge",unit(),"Anteil an Orten der Auswahl (%)"],rows);
    };
    get("csv-qa").onclick=()=>{
      const rows=[];
      for(const [y,rec]of Object.entries(m.methods))for(const [src,reason,...z]of rec)rows.push([y,scopeNames[src],sourceNames[reason],...z]);
      csv(exportKey+"abdeckung",["Jahr","Quelle","Fachzuordnung",csvLabel("n"),csvLabel("w"),"Mit Land","Mit Stadt",csvLabel("w")+" mit Land",csvLabel("w")+" mit Stadt"],rows);
    };
    get("share").onclick=get("share-mobile").onclick=get("share-leaders").onclick=async e=>{
      const targetButton=e.currentTarget;
      const top10=targetButton.id==="share-leaders";
      stop();sync(true);
      const target=new URL(location.href);target.hash=top10?"top10":"";
      try{
        await navigator.clipboard.writeText(target.href);
        const b=targetButton.querySelector("span")||targetButton;
        b.textContent="Link kopiert";setTimeout(()=>{b.textContent="Link kopieren"},2200);
      }catch{window.prompt(top10?"Link zur Erfinderrangliste":"Link zur Kartenauswahl",target.href)}
    };
  }
  function bind(){
    information();chooseBindings();
    const slider=get("slider");
    slider.max=m.annual.length-1;
    slider.oninput=()=>toYear(+slider.value);
    get("year").replaceChildren(...m.annual.map(([y])=>new Option(y,y)));
    get("year").onchange=e=>toYear(+e.target.selectedIndex);
    get("prev").onclick=()=>toYear(state.period-1);get("next").onclick=()=>toYear(state.period+1);
    get("play").onclick=start;
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
    const bindGroup=(key,fn)=>get(key).querySelectorAll("button").forEach(b=>b.onclick=()=>fn(b.dataset.value));
    bindGroup("counts",key=>{
      if(key===state.metric)return;
      stop();state.metric=key;showKey();recalc();redraw();
    });
    bindGroup("color-mode",key=>{
      if(state.color===key)return;
      state.color=key;showKey();refreshMap();ranking(true);sync();
      status(get("ramp").title);
    });
    get("projection").onchange=e=>{
      state.view=e.target.value;
      map.useView(state.view);
      showKey();sync();
    };
    get("names-tab").onclick=()=>{
      stop();
      if(!get("rank-search").hidden)get("find").click();
      showPeople(true);
      if(get("inventors").getBoundingClientRect().top>innerHeight-400)
        get("timeline").scrollIntoView({block:"start",behavior:map.motion.matches?"instant":"smooth"});
    };
    compact.addEventListener("change",()=>showPeople(false));
    bindGroup("ranking",key=>{
      state.list=key;more=65;
      showPeople(false);
      if(key==="cities")state.dots=true;
      get("rank-search").value="";
      present();ranking();refreshMap();showPlaces();sync();
    });
    bindGroup("curve-unit",key=>{
      state.curve=key;grouped("curve-unit",key);
      recalc();curves.draw(state.period);sync();
    });
    bindGroup("root-mode",key=>{state.roots=key;namePanel()});
    get("dots").onclick=()=>{
      state.dots=!state.dots;
      if(!state.dots){state.list="countries";selectedPlace=null}
      present();ranking();refreshMap();showPlaces();sync();
    };
    get("find").onclick=()=>{
      const s=get("rank-search");s.hidden=!s.hidden;get("find").setAttribute("aria-expanded",String(!s.hidden));
      if(!s.hidden){stop();s.focus()}else{s.value="";ranking()}
    };
    get("rank-search").oninput=()=>ranking();
    get("rank-search").onkeydown=e=>{if(e.key==="Escape")get("find").click()};
    get("more").onclick=()=>{more+=150;ranking(true)};
    get("in").onclick=()=>map.zoom(1.75);
    get("out").onclick=()=>map.zoom(1/1.75);
    get("unfocus").onclick=get("home").onclick=()=>pickCountry("welt");
    get("expand").onclick=()=>{
      const expanded=document.body.classList.toggle("big");
      const t=expanded?"Zur normalen Ansicht":"Karte vergrößern";
      get("expand").setAttribute("aria-pressed",String(expanded));
      get("expand").setAttribute("aria-label",t);get("expand").title=t;
    };
    document.addEventListener("keydown",e=>{
      if(e.key==="Escape"){
        if(document.body.classList.contains("big"))get("expand").click();
        else if(cid()!==-1)pickCountry("welt");
      }
    });
    grouped("curve-unit",state.curve);
  }
  get("explorer").hidden=false;
  get("load-status").hidden=true;
  bind();showKey();recalc();redraw();
  map.resize();map.goto(state.focus,true);
  const cityId=Number(query.get("ort"));
  if(Number.isSafeInteger(cityId)&&cityId>0&&state.dots&&frame.city){
    const stamp=snapshot(),cc=state.focus;
    cities(true).then(rows=>{
      if(!rows||stamp!==snapshot()||cc!==state.focus||!state.dots||selectedPlace)return;
      const place=rows.find(p=>p.id===cityId&&(cc==="welt"||p.cc===cc));
      if(place)selectPlace(place);
    });
  }
  curves.updateTicks();curves.draw(state.period);
  if(location.hash)requestAnimationFrame(()=>get(location.hash.slice(1))?.scrollIntoView({behavior:"instant"}));
}
async function boot(){
  try{
    const [geometry,m]=await Promise.all([load("welt"),load("index")]);
    m.publications=pubs;
    const topic=m.topics.some(t=>t[0]===query.get("fach")&&(!(intl||pubs)||t[0]!=="design"))?query.get("fach"):"alle";
    const data=await load("themen/"+topic);
    init(m,geometry,data,topic);
  }catch(e){
    console.error(e);
    const msg=get("load-status");msg.hidden=false;msg.classList.add("failed");
    get("explorer").hidden=true;
    msg.replaceChildren(element("span","Die Karte konnte nicht geladen werden."),button("Erneut versuchen",()=>location.reload()));
  }
}
boot();
