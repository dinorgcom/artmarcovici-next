import {getData as originData,integrate as originInit} from '/kulturatlas/gruppen72.js'
let provenance=null
import {$,$$,cat,categories,clamp,fmt,year,date,span,ord,yr,lo,hi,esc,icon,art,tag,place,point,count,caption,sets,wiki,norm,external,at,csv,dateInfo,placeType,assessed,limitedReview,undecided,reviewStatus,visualLabel,verdicts,broadInfo} from './shared.js'
import {assessment,geographyPanel,badge,geoMatch,levelSource,qualifies,dated,areaOf,configurePast,priorView,priorMatch,juxtaposed,rationale,verdictBrief,awardSources} from './niveau.js?v=63'
import {area,globe} from './map.js'
import {timeControl} from './time.js?v=41'
import {comparison} from './compare.js'
import {method} from './method.js'
import {magnify} from './gallery.js'
import {connectTrails,fitsTrail} from './spuren.js'
import {timeBrief,reference} from './zeitblick.js'

for(const el of $$('[data-i]'))el.outerHTML=icon(el.dataset.i)
const base='/kulturatlas/'
const wide={feature:'',periods:'',shifts:false,areas:false,peak:false,loose:false,direct:false,criterion:'alle'}
const defaults=()=>({...wide,ax64:'c',g64:'',review66:false,tab:'karte',a:lo,b:hi,q:'',region:'',source:'alle',geoKind:'alle',topic:'',reference:0,dating:'alle',linear:false,walk:'fenster',g:new Set(),scope:null,borders:false,list:false,sort:'asc',s:'kuppeln',id:'',subject:'',focus:'machu-picchu'})
let trails=[],routes=[],trip=0,stages=[],backtrack=[]
const series=()=>routes.find(t=>t.code===state.topic)
let state=defaults(),lookup=new Map(),entries=[],unrestricted=[],past,basePool=[],data=[],filtered=[],guide,regionsView,ordered=[],selected=null,chart,map,compare,years,modal=$('#detail'),loaded=false
let brief,manualFocus='',lastWindow='',cap=24,activeRows=null,renderKey='',toastId,previous
const byId=id=>lookup.get(id)
const option=(v,label)=>`<option value="${esc(v)}">${esc(label)}</option>`
const subtitle=(x)=>x.set==='m'?x.note||[x.collection,x.objectNo,x.by].filter(Boolean).join(' · '):x.set==='b'?x.note||(x.time.startsWith('Katalog')?'Datierung aus dem Baukatalog. Sie kann eine Gründung oder eine frühere Bauphase bezeichnen.':x.level.reason):x.note
function msg(t){clearTimeout(toastId);(modal.open?modal:document.body).append($('#toast'));$('#toast').textContent=t;$('#toast').hidden=false;toastId=setTimeout(()=>$('#toast').hidden=true,3400)}
function urlParams(){
 const s=state,p=new URLSearchParams(),put=(k,v)=>{if(v!==''&&v!=null)p.set(k,v)}
 if(s.tab!=='karte')put('ansicht',s.tab)
 if(['karte','chronik'].includes(s.tab)){
  if(s.a!==lo)put('von',yr(s.a));if(s.b!==hi)put('bis',yr(s.b))
  if(s.review66)put('pruefung',s.review66);if(s.g64||s.ax64!=='c')put('achse',s.ax64);if(s.g64)put('gruppe',s.g64)
  if(s.q)put('suche',s.q)
  if(s.g.size)put('kategorien',[...s.g].join(''))
  if(s.source!=='alle')put('bestand',s.source)
  if(priorView(s)&&s.feature)put('merkmal',s.feature)
  if(s.geoKind!=='alle')put('ortstyp',s.geoKind)
  if(s.dating!=='alle')put('zeitbezug',s.dating)
  if(s.areas)put('karte','regionen')
  if((s.areas||s.peak)&&s.direct)put('raum','eng')
  if((s.areas||s.peak)&&s.periods)put('verlauf',s.periods)
  if((s.areas||s.peak)&&s.periods&&s.shifts)put('schwerpunkte','ja')
  if(s.peak)put('auswahl','spitze')
  if(s.criterion!=='alle')put('kriterium',s.criterion)
  if((s.areas||s.peak)&&s.loose)put('regionen','ueberlappend')
  if(s.topic)put('reihe',s.topic)
  if(series()&&s.reference)put('jahre',s.reference)
  if(s.region)put('ort',s.region)
  if(s.walk==='bis')put('modus','bis')
  if(s.linear)put('achse','linear')
  if(s.sort!=='asc')put('folge',s.sort)
  if(s.list)put('liste','ja')
  if(s.borders)put('grenzen','ja')
  if(!s.areas&&s.focus&&s.focus!=='machu-picchu'&&s.tab==='karte')put('punkt',s.focus)
  if(s.scope&&s.box)put(s.box.includes(',')?'ausschnitt':'bereich',s.box)
 }
 if(s.tab==='vergleich')compare?.params(p)
 put('objekt',s.id)
 return p
}
const language=document.querySelector('.lang-link')
function syncLanguage(){
 const url=new URL(language.href)
 url.search=location.search
 url.hash=location.hash
 language.href=url.pathname+url.search+url.hash
 const local=document.querySelector('#detail .edition-link')
 if(local)local.href=language.href
}
syncLanguage()
window.addEventListener('hashchange',syncLanguage)
language.addEventListener('click',syncLanguage)
function sync(push=false){
 if(!loaded)return
 const q=urlParams().toString()
 const url=location.pathname+(q?'?'+q:'')
 if(location.pathname+location.search!==url)history[push?'pushState':'replaceState']({},'',url)
 syncLanguage()
}
function restore(){
 const p=new URLSearchParams(location.search),readYear=(k,fallback)=>{
  const v=Number(p.get(k));return v&&Number.isInteger(v)?clamp(ord(v),lo,hi):fallback
 }
 for(const key of ['punkt','objekt'])if(p.get(key)==='sarkophag-des-ahiram')p.set(key,'sarkophag-des-ahiram-inschrift')
 Object.assign(state,defaults())
 let s=state
 s.tab=['chronik','vergleich','quellen'].includes(p.get('ansicht'))?p.get('ansicht'):'karte'
 s.a=readYear('von',lo);s.b=readYear('bis',hi);if(s.a>s.b)[s.a,s.b]=[s.b,s.a]
 provenance?.restore(p)
 s.q=(p.get('suche')||'').slice(0,180)
 if([...trails,...routes].some(t=>t.code===p.get('reihe')))s.topic=p.get('reihe')
 if(series())s.reference=compare.scope(+p.get('jahre'))
 s.g=new Set([...(p.get('kategorien')||'')].filter(k=>categories.includes(k)))
 s.walk=p.get('modus')==='bis'?'bis':'fenster';if(s.walk==='bis')s.a=lo
 s.linear=p.get('achse')==='linear';s.list=p.get('liste')==='ja'
 s.borders=p.get('grenzen')==='ja'
 s.peak=p.get('auswahl')==='spitze'
 if([...$('#criterion').options].some(o=>o.value===p.get('kriterium')))s.criterion=p.get('kriterium')
 s.areas=p.get('karte')==='regionen'
 s.direct=(s.areas||s.peak)&&p.get('raum')==='eng'
 if((s.areas||s.peak)&&[...$('#land-preset').options].some(o=>o.value===p.get('verlauf')))s.periods=p.get('verlauf')
 s.shifts=!!s.periods&&p.get('schwerpunkte')==='ja'
 s.loose=(s.peak||s.areas)&&p.get('regionen')==='ueberlappend'
 if(['offen60','offen61','offen62'].includes(p.get('bestand')))p.set('bestand','offen63');if(p.get('bestand')==='wartet62')p.set('bestand','wartet63')
 if(p.get('bestand')==='katalog58')p.set('bestand','pruefung59')
 for(const [k,select,val]of [['region','where','ort'],['source','source','bestand'],['sort','sort','folge'],['geoKind','geo-kind','ortstyp'],['dating','date-kind','zeitbezug']])if([...$('#'+select).options].some(o=>o.value===p.get(val)))s[k]=p.get(val)
 if(priorView(s)&&!typesView(s)&&[...$('#shared-feature').options].some(o=>o.value===p.get('merkmal')))s.feature=p.get('merkmal')
 if(byId(p.get('objekt')))s.id=p.get('objekt')
 s.focus=byId(p.get('punkt'))?.id||s.id||'machu-picchu'
 selected=byId(s.focus)
 manualFocus=p.get('punkt')||s.id||'';lastWindow=''
 if(p.get('ausschnitt')){
  const bounds=p.get('ausschnitt').split(',').map(Number)
  if(bounds.length===4&&bounds.every(Number.isFinite)&&bounds[0]<bounds[2]&&bounds[1]<bounds[3]){
   s.scope=area(bounds);s.box=bounds.join(',')
  }
 }else if(p.get('bereich')){
  const nums=p.get('bereich').split('.').map(Number)
  if(nums.length<=entries.length&&nums.every(i=>entries[i])){const set=new Set(nums.map(i=>entries[i]));s.scope=x=>set.has(x);s.box=p.get('bereich')}
 }
 compare.restore(p)
 fields()
}
function fields(){
 $('#query').value=state.q;$('#where').value=state.region;$('#source').value=state.source;$('#sort').value=state.sort
 $('#border').setAttribute('aria-pressed',String(state.borders))
 $('#geo-kind').value=state.geoKind
 $('#date-kind').value=state.dating
 $('#topic').value=state.topic
}
const typesView=s=>s.source==='typ'||s.source==='fern'
const expeditions=[
 ["auswahl63","Neue Spitzenleistungen"],["nach63","Einzelprüfungen"],["rest63","Davon weiter offen"],["afrika60","Afrika südlich der Sahara"],["ozeanien60","Ozeanien"],
 ['neu51','Industrie und Forschung · 1750–2000'],
 ['neu50','Moderne · 1800–2000'],
 ['neu49','Frühe und moderne Werkpaare'],
 ['neu48','Technik im Zeitvergleich'],
 ['moderne','Wege in die Moderne'],['literatur','Literatur ab 1801'],
 ['vorbild','Vorbild & Werk'],['typ','Typen im Zeitvergleich'],['nil','Ägypten'],['hellas','Griechenland'],['rom','Rom'],['umfeld','Nachbarregionen'],['malerei','Malerei ab 1801'],['klang','Musik ab 1801'],['denken','Philosophie ab 1801']
]
function reviewMatch(x,k){
 const d=x.level.old42||x.level.global32,r=d?.review
 if(!r)return false
 if(k==='bild38')return true
 if(k==='nachweis38')return !['D','B'].includes(r.img)||r.kind==='c'
 if(k==='offen38')return d.stage==='G'
 if(k==='ab38')return d.stage==='N'
 return k==='neu38'&&d.ok
}
const recentWork=x=>x.set==='neu51'||x.set==='neu50'||x.set==='neu49'||x.set==='neu48'||x.set==='neu47'||x.set==='neu46'||x.set==='neu41'||x.set==='katalog41'
const modern=x=>x.start>=1700&&x.end<=2000&&!x.timeOpen
const member=(x,k)=>k==='nach63'?!!x.nach63:k==='bild63'?x.bild63==='werk':k==='teil63'?!!x.nach63&&x.bild63!=='werk':k==='auswahl63'?!!x.auswahl63:k==='rest63'?!!x.nach63&&x.level?.global32?.stage==='G':k==='wartet63'?!!x.pruefung59&&!x.nach63&&!x.nach62&&!x.nach61&&!x.nach60&&x.level?.global32?.stage==='G':k==='offen63'?!!x.pruefung59&&x.level?.global32?.stage==='G':k==='nach62'?!!x.nach62:k==='bild62'?x.bild62==='werk':k==='teil62'?!!x.nach62&&x.bild62!=='werk':k==='auswahl62'?!!x.auswahl62:k==='rest62'?!!x.nach62&&x.level?.global32?.stage==='G':k==='wartet62'?!!x.pruefung59&&!x.nach62&&!x.nach61&&!x.nach60&&x.level?.global32?.stage==='G':k==='offen62'?!!x.pruefung59&&x.level?.global32?.stage==='G':k==='nach61'?!!x.nach61:k==='bild61'?x.bild61==='werk':k==='teil61'?!!x.nach61&&x.bild61!=='werk':k==='auswahl61'?!!x.auswahl61:k==='rest61'?!!x.nach61&&x.level?.global32?.stage==='G':k==='offen61'?!!x.pruefung59&&x.level?.global32?.stage==='G':k==='neu60'?!!x.neu60:k==='afrika60'?x.area60==='af':k==='ozeanien60'?x.area60==='oc':k==='nach60'?!!x.nach60:k==='bild60'?x.bild60==='werk':k==='auswahl60'?!!x.auswahl60:k==='offen60'?!!x.pruefung59&&x.level?.global32?.stage==='G':k==='neu59'?!!x.neu59:k==='afrika59'?x.area59==='af':k==='ozeanien59'?x.area59==='oc':k==='pruefung59'||k==='katalog58'?!!x.pruefung59:k==='auswahl59'?!!x.auswahl59:k==='neu58'?!!x.neu58:k==='pruefung58'?!!x.pruefung58:k==='auswahl58'?!!x.auswahl58:k==='einzel58'?!!x.neu58&&!x.pruefung59:k==='neu51'?x.set==='neu51':k==='frage51'?x.set==='neu51'&&x.level.global32?.stage==='G':k.endsWith('51')?x.set==='neu51'&&x.field51===k:k==='neu50'?x.set==='neu50':k==='frage50'?x.set==='neu50'&&x.level.global32?.stage==='G':k.endsWith('50')?x.set==='neu50'&&x.field50===k:k==='pruefung49'?!!x.rechecked49:k==='neu49'?x.set==='neu49':k==='frueh49'?x.set==='neu49'&&x.start<1750:k==='modern49'?x.set==='neu49'&&x.start>=1750:k==='frage49'?x.set==='neu49'&&x.level.global32?.stage==='G':k.endsWith('49')?x.set==='neu49'&&x.field49===k:k==='neu48'?x.set==='neu48':k==='kern48'?x.set==='neu48'&&x.start>=1800&&x.start<=1950:k==='frage48'?x.set==='neu48'&&x.level.global32?.stage==='G':k.endsWith('48')?x.set==='neu48'&&x.field48===k:k==='neu47'?x.set==='neu47':k==='frueh47'?x.set==='neu47'&&x.start<1750:k==='modern47'?x.set==='neu47'&&x.start>=1750:k==='neu46'?x.set==='neu46':k==='gruppe45'?!!x.level.peer42&&x.level.round45:k==='runde45'?!!x.level.round45:k==='ab45'?x.level.round45&&!x.level.peer42&&!x.level.wait42&&!x.level.whole43:k==='gruppe44'?!!x.level.peer42&&x.level.round44&&!x.level.round45:k==='runde44'?!!x.level.round44:k==='ab44'?x.level.round44&&!x.level.round45&&!x.level.peer42&&!x.level.wait42&&!x.level.whole43:k==='gruppe43'?!!x.level.peer42&&x.level.review43&&!x.level.round44:k==='runde43'?!!x.level.review43:k==='gruppe42'?!!x.level.peer42&&!x.level.round43:k==='pruefliste42'?x.level.wait42:k==='moderne'?modern(x):k==='literatur'?x.g==='L'&&x.start>1800:k==='altbestand'?!recentWork(x):k==='altgrenze'?!recentWork(x)&&(x.level.old42||x.level.global32)?.stage==='G':k==='neu41'||k==='katalog41'?x.set===k:k==='neu39'?x.set==='neu39':k.endsWith('38')?reviewMatch(x,k):k==='runde37'?!!x.level.round37:k==='offen37'?x.level.round37&&(x.level.old42||x.level.global32)?.stage==='G':k==='neu37'?!x.level.peer42&&!!x.level.axis37&&x.level.round37:k==='runde32'?!!x.level.scope32:k==='werk32'?x.level.scope32==='werk':k==='bezug32'?x.level.scope32==='bezug':k==='runde31'?!!x.level.scope31:k==='werk31'?x.level.scope31==='werk':k==='bezug31'?x.level.scope31==='bezug':k==='runde30'?!!x.level.scope30:k==='spitze31'?!!x.level.peak31:k==='kern30'?!!x.level.peak31&&!x.level.add31:k==='neu30'?!!x.level.add31:k.endsWith('29')?k==='datum29'?!!x.level.redated29:fitsTrail(x,k):k==='bild28'?!!x.level.scope28:k==='paar28'?!!x.level.peer28:k==='werk28'?x.level.scope28==='werk':k==='bezug28'?x.level.scope28==='bezug':k==='ungeklaert28'?x.level.scope28==='offen':k==='spitze28'?!!(x.level.scope28&&x.level.peak31&&!x.level.add31):k==='kontext28'?['umfeld','schema','beispiel','gesperrt'].includes(x.level.visual28):k==='wechsel28'?!!x.level.group28:k==='einzel27'?!!x.level.scope27:k==='werk27'?x.level.scope27==='werk':k==='bezug27'?x.level.scope27==='bezug':k==='ungeklaert27'?x.level.scope27==='offen':k==='spitze27'?!!(x.level.scope27==='werk'&&x.level.peak31&&!x.level.add31):k==='wechsel27'?!!x.level.group27:k==='offenstand26'?x.level.scope26==='offen':k==='teilstand26'?x.level.scope26==='bezug':k==='neuwerk26'?x.level.scope26==='werk':k==='werkurteil'?assessed(x):k==='bezug26'?limitedReview(x):k==='ungeklaert26'?undecided(x):k==='runde26'?!!x.level.scope26:k==='einzel26'?x.level.route26==='einzeln':k==='spitze26'?!!(x.level.scope26==='werk'&&x.level.peak31&&!x.level.add31):k==='zugang'?!!x.wave:k==='vorbild'?!!x.model:k==='tausendvorbild'?x.model?.gap?.[0]>=1000:k==='ohnekopie'?x.model&&!['Faksimile','Reproduktion'].includes(x.model.kind):k==='tradition'?['Stilzitat','Formzitat'].includes(x.model?.kind):k==='nachbau'?['Faksimile','Reproduktion'].includes(x.model?.kind):k==='fassung'?x.model?.kind==='Römische Fassung':k==='unlokal'?x.unplaced:k==='katalog'?x.level.old26==='k':k==='typ'||k==='fern'?x.level.method==='typ'&&(k!=='fern'||(!x.unplaced&&!byId(x.level.other).unplaced&&x.reg!==byId(x.level.other).reg)):['klang','denken','malerei'].includes(k)?x.start>1800&&x.g===({klang:'M',denken:'H',malerei:'P'})[k]&&!x.model:['nil','hellas','rom','umfeld'].includes(k)&&x.focus===k
const lag=x=>x.model?.gap?.[0]??x.level.gap?.[0]??-1
const modelSpan=m=>m.start?span(m.start,m.end):'Datierung offen'
const duration=m=>m.gap?(m.gap[0]===m.gap[1]?'ca. '+fmt(m.gap[0]):fmt(m.gap[0])+'–'+fmt(m.gap[1]))+' Jahre':'Abstand offen'
function twoDates(x,brief=false){
 const m=x.model
 if(!m)return ''
 if(brief)return '<span class="time-echo">'+esc(m.kind)+' · '+duration(m)+'</span>'
 return '<section class="two-dates"><span>'+esc(m.kind)+'</span><b>'+esc(m.label)+'</b><div><span>Vorbild<em>'+modelSpan(m)+'</em></span><i></i><span>Werk<em>'+date(x)+'</em></span></div><strong>'+duration(m)+'</strong>'+(m.gap?' zwischen den Datierungen':'')+'</section>'
}
function expInit(){
 $('#expedition').innerHTML='<span class="exp-label">Neu · gesamt</span>'+expeditions.map(([k,t])=>'<button data-exp="'+k+'" title="'+esc(t)+' · Gesamtbestand">'+t+' <b>'+fmt(entries.filter(x=>member(x,k)).length)+'</b></button>').join('')
}
function expUpdate(s){
 const hints={"nach63":"Die nächsten 500 Werke der Prioritätenliste. 234 Werke stammen aus der Science Museum Group, 197 aus dem Art Institute of Chicago, 56 aus dem Met, sieben aus dem Cleveland Museum of Art und sechs aus dem MoMA.","bild63":"Für diese Einträge wurde eine Ansicht des Werks geprüft.","teil63":"Zehn Detailansichten, vier Gruppenaufnahmen und sechs Vergleichsbilder. Die Bildangabe nennt die Art des Belegs.","rest63":"Nach der jüngsten Prüfung bleibt die internationale Bedeutung dieser Werke offen.","auswahl63":"Internationale Spitzenleistungen ihrer Zeit in Technik, Gestaltung oder Konzeption. Bei jedem Werk stehen Begründung und Quellen.","offen63":"Alle noch offenen Katalogvergleiche einschließlich der bereits vertieft geprüften Grenzfälle.","wartet63":"Für diese verbleibenden Katalogvergleiche steht die erste vertiefte Prüfung noch aus.","nach62":"Die nächsten 250 Werke der Prioritätenliste. 103 stammen aus der Science Museum Group, 72 aus dem Art Institute of Chicago, 53 aus dem Met, 21 aus dem MoMA und eines aus Cleveland. Der Bildlink zeigt, welche Ansicht für das Urteil vorlag.","bild62":"Für diese Einträge wurde eine Ansicht des Werks geprüft.","teil62":"Zehn Details, zwei Modelle, ein Umschlag, 17 Vergleichsabbildungen und ein Bild aus demselben Fundkontext. Die Beschriftung nennt die Art des Bildbelegs.","rest62":"Nach der jüngsten Prüfung bleibt die internationale Bedeutung dieser Werke offen.","auswahl62":"Internationale Spitzenleistungen ihrer Zeit in Technik, Gestaltung oder Konzeption. Bei jedem Werk stehen Begründung und Quellen.","offen62":"Alle noch offenen Katalogvergleiche einschließlich der bereits vertieft geprüften Grenzfälle.","wartet62":"Für diese verbleibenden Katalogvergleiche steht die erste vertiefte Prüfung noch aus.","nach61":"250 weitere Werke aus der Prioritätenliste. 235 stammen aus der Science Museum Group. Die Auswahl ist daher stark technikgeprägt. Die Bildangabe am Werk zeigt, was geprüft wurde.","bild61":"Bei diesen Werken lag eine Ansicht des konkreten Objekts vor.","teil61":"Hier war nur ein Detail, Zubehör oder ein Vergleichswerk zu sehen. Der Bildlink nennt die Art des Belegs.","rest61":"Für diese Werke aus der jüngsten Prüfung bleibt die internationale Bedeutung offen.","auswahl61":"Die Auswahl berücksichtigt technische, gestalterische und konzeptionelle Leistungen im internationalen Vergleich ihrer Zeit. Ein Klick öffnet Urteil und Bildbeleg.","offen61":"Alle noch offenen Fälle aus den Katalogvergleichen, einschließlich der jüngsten Prüfungen.","nach60":"Die Bildangabe am Werk unterscheidet Original, Modell oder Vergleichsobjekt. Wo das Bild fehlt, ist die Textprüfung gekennzeichnet.","neu60":"Neue Recherchen aus Afrika südlich der Sahara und Ozeanien. Die Ortsangabe unterscheidet Entstehungsort, Region und indirekten Bezug.","auswahl60":"Neu bestätigte Spitzenleistungen aus den Einzelprüfungen und der regionalen Recherche. Öffne ein Werk für das Urteil und die Quellen.","offen60":"Bei diesen Katalogvergleichen bleibt die internationale Tragweite ungeklärt.","pruefung59":"Jedes Werk hat einen Einzelbefund. Die Quellen reichen von kurzen Katalogdaten bis zu vertieften Fachvergleichen. Offene Fälle bleiben in der Gesamtansicht.","neu59":"Neue Funde aus Afrika südlich der Sahara und Ozeanien. Die Karte unterscheidet Entstehungsorte, Regionen und indirekte Ortsbezüge.","auswahl59":"Acht Spitzenwerke aus der Katalogprüfung und zehn aus der regionalen Recherche. Für jede Auswahl sind die Begründung und die Vergleichsquellen verlinkt.",moderne:'Von 1700 bis 2000. Verschiebe die Griffe oder wähle eine Themenreihe. Verlag und Uraufführung können weit vom Entstehungsort entfernt sein. Werke ohne gesicherten Ort stehen in der Chronik.',tausendvorbild:'Mindestens 1.000 Jahre zwischen dem Ende der älteren Datierung und dem Beginn der jüngeren. Viele dieser Stücke sind moderne Faksimiles.',ohnekopie:'Stil, Form oder Statuentypus sind älter als das vorliegende Werk.',vorbild:'Das Zeitfenster zählt das jüngere Werk. Der Abstand ergibt sich aus der frühesten und spätesten möglichen Datierung.',tradition:'Das Museum nennt eine ältere Form oder einen Stil. Eine bestimmte Einzelvorlage kann offenbleiben.',nachbau:'Die Zeitachse folgt der Herstellung der Nachbildung. Bei Faksimiles bezeichnet die Karte den Ort der Vorlage.',fassung:'Römische Fassungen älterer griechischer Statuentypen. Fundort und Werkstatt können weit auseinanderliegen.',typ:'Die Titel nennen denselben Objekttyp mit mindestens 500 Jahren Abstand. Automatische Zuordnung, kein Beleg für eine Übernahme.',fern:'Die beiden Katalogzuordnungen liegen in unterschiedlichen Regionen. Eine Übernahme ist damit nicht belegt.',nil:'Aus der neuen Auswahl · Antikes Ägypten und moderne Faksimiles. Auf der Karte steht bei Letzteren der Ort der Vorlage.',hellas:'Aus der neuen Auswahl · Griechischer und ägäischer Kulturraum, einschließlich Süditaliens.',rom:'Aus der neuen Auswahl · Römischer Kulturraum. Für die Bezeichnung „römisch“ allein bleibt die Lage offen.',umfeld:'Aus der neuen Auswahl · Fund- und Kulturräume im Umfeld der Antike bis 650, darunter Zypern und Etrurien.',malerei:'Malerei nach 1800 · ohne Faksimiles. Bei den Zeittafeln führt der Quellenlink zum Werk.',klang:'Musik nach 1800 · Das Jahr und der Ort bezeichnen die angegebene Aufführung.',denken:'Philosophie nach 1800 · Das Jahr und der Ort bezeichnen die verlinkte Ausgabe.',zugang:'Die Nachprüfung unterscheidet Werkurteile, belegte Einzelmerkmale und offene Fragen.'}
 for(const el of $$('[data-exp]'))el.setAttribute('aria-pressed',String(s.source===el.dataset.exp))
 const hint=$('#exp-hint'),hintText=hints[s.source]
 const related=s.source==='vorbild'?['fassung','tradition','nachbau','tausendvorbild']:s.source==='typ'?['fern']:s.source==='fern'?['typ']:['fassung','tradition','nachbau','tausendvorbild','ohnekopie'].includes(s.source)?['vorbild']:[]
 const linkNames={tausendvorbild:'Ab 1.000 Jahren',fassung:'Römische Fassungen',tradition:'Stil & Form',nachbau:'Nachbildungen',fern:'Nur über Regionen hinweg',typ:'Alle Typvergleiche',vorbild:'Alle Vorbilder'}
 const formerNote=!awardSources.includes(s.source)?'':s.peak?'Von dieser früheren Auswahl erscheinen unter „Weltspitze“ nur die bestätigten Werke.':'Frühere Auswahl nach weiter gefassten Maßstäben. Eine Krone steht nur bei Werken, die auch die strenge Prüfung bestätigt hat.'
 const content=(formerNote?'<span>'+formerNote+'</span>':'')+(hintText?'<span>'+hintText+'</span>':'')+related.map(k=>'<button data-exp="'+k+'">'+linkNames[k]+'</button>').join('')
 hint.hidden=!content
 if(hint.innerHTML!==content)hint.innerHTML=content
}
let showModern
function initControls(){
 expInit()
 const regions=[...new Set(entries.map(x=>x.reg))].sort((a,b)=>a.localeCompare(b,'de'))
 const countries=[...new Map(entries.filter(x=>!x.unplaced).map(x=>[x.cc,x.country]))].sort((a,b)=>a[1].localeCompare(b[1],'de'))
 $('#where').innerHTML=option('','Alle Regionen')+`<optgroup label="Regionen">${regions.map(k=>option(k,k)).join('')}</optgroup><optgroup label="Heutige Länder und Gebiete am Kartenpunkt">${countries.map(([cc,name])=>option(cc,name)).join('')}</optgroup>`
 $('#query').oninput=e=>{state.q=e.target.value;changed(true)}
 $('#topic').innerHTML=option('','Alle Themen')+'<optgroup label="Themenreihen">'+trails.map(t=>option(t.code,t.name)).join('')+'</optgroup><optgroup label="Technische Messreihen">'+routes.map(t=>option(t.code,t.name)).join('')+'</optgroup>'
 $('#topic').onchange=e=>{state.topic=e.target.value;state.reference=0;selected=null;changed();if(series()&&filtered.length)map.frame(filtered);else map.back()}
 $('#asof').onclick=()=>{compare.until(yr(state.b));go('vergleich')}
 $('#trail-play').onclick=()=>{if(trip)stopTrip();else startTrip()}
 $('#where').onchange=e=>{state.region=e.target.value;state.scope=null;changed(true);if(!state.region)map.back()}
 showModern=()=>{
  stopTrip();chart.stop()
  Object.assign(state,{source:'moderne',a:1700,b:2000,feature:'',topic:'',criterion:'alle',reference:0,walk:'fenster',q:'',scope:null,region:'',g:new Set(),geoKind:'alle',dating:'alle'})
  selected=null;fields();chart.select(1700,2000);changed();map.back()
 }
 $('#source').onchange=e=>{if(e.target.value==='moderne')return showModern();state.source=e.target.value;state.feature='';if(state.source.endsWith('51')&&!entries.some(x=>member(x,state.source)&&x.start<=state.b&&x.end>=state.a)){state.a=1750;state.b=2000}if(state.source.endsWith('50')&&!entries.some(x=>member(x,state.source)&&x.start<=state.b&&x.end>=state.a)){state.a=1800;state.b=2000}if(['neu51','industrie51','verkehr51','medizin51','kommunikation51','forschung51','neu50','maschinen50','strom50','bau50','wissen50','film50','kunst50','neu49','frueh49','modern49','pruefung49','bauen49','wissen49','kunst49','bauwerk49','forschung49','formen49','ideen49','neu48','kern48','maschinen48','strom48','stoffe48','medizin48','verkehr48','neu47','frueh47','modern47','neu46','runde45','ab45','runde44','ab44','runde43','pruefliste42','spitze31','offen37','runde37'].includes(state.source)||state.source.endsWith('38')&&state.source!=='neu38')state.peak=false;if(/(37|38|39|42|43|44|45|46|47|48|49|50|51)$/.test(state.source))state.criterion='alle';changed()}
 for(const k of ['nach63','auswahl63','bild63','teil63','rest63','offen63','wartet63','nach62','auswahl62','bild62','teil62','rest62','nach61','auswahl61','bild61','teil61','rest61','neu60','afrika60','ozeanien60','nach60','bild60','auswahl60','neu59','afrika59','ozeanien59','pruefung59','auswahl59','neu58','auswahl58','pruefung58','einzel58','neu51','industrie51','verkehr51','medizin51','kommunikation51','forschung51','neu50','maschinen50','strom50','bau50','wissen50','film50','kunst50','neu49','frueh49','modern49','pruefung49','bauen49','wissen49','kunst49','bauwerk49','forschung49','formen49','ideen49',"neu48","kern48","maschinen48","strom48","stoffe48","medizin48","verkehr48","neu47","frueh47","modern47","neu46","gruppe45","runde45","ab45","gruppe44","runde44","ab44","gruppe43","runde43","gruppe42","pruefliste42","moderne","literatur","neu41","katalog41","altbestand","altgrenze","neu39","bild38", "neu38", "nachweis38", "offen38", "ab38", "neu37", "offen37", "runde37"])$('#source option[value="'+k+'"]').append(' · '+fmt(entries.filter(x=>member(x,k)).length))
 $('#source option[value="spitze31"]').append(' · '+fmt(entries.filter(x=>member(x,'spitze31')).length))
 $('#geo-kind').onchange=e=>{state.geoKind=e.target.value;if(state.geoKind==='erweitert')state.direct=false;changed()}
 $('#date-kind').onchange=e=>{state.dating=e.target.value;changed()}
 $('#date-tight').onclick=()=>{state.dating=({innen:'alle','innen-ohne':'ohne',ohne:'innen-ohne'})[state.dating]||'innen';fields();changed()}
 $('#sort').onchange=e=>{state.sort=e.target.value;cap=24;catalog();sync()}
 $('#list-mode').onclick=()=>{state.list=!state.list;catalog();sync()}
 $('#export').onclick=()=>{chart.stop(true);csv(ordered,compare.review,guide)}
 $('#share').onclick=share
 $('#clear').onclick=reset
 $('#next-page').onclick=()=>{cap+=36;catalog(true)}
 $('.legend').innerHTML=`<button data-cat="all">Alle<b></b></button>`+categories.map(g=>`<button data-cat="${g}" title="${cat[g].name}" style="--cat:${cat[g].color}"><span></span>${cat[g].label}<b></b></button>`).join('')
 $('.legend').onclick=e=>{
  const g=e.target.closest('button')?.dataset.cat
  if(!g)return
  if(g==='all')state.g.clear()
  else if(state.g.has(g))state.g.delete(g)
  else state.g.add(g)
  if(state.g.size===categories.length)state.g.clear()
  changed()
 }
}
// Word boundaries keep names such as Bach or Locke out of "beobachtet" and "Glocke".
const exactWords=new Set('schild schilde schilder schutzschild speer speere lanze lanzen manis'.split(' '))
function searchTerms(text){
 return norm(text).split(' ').filter(Boolean).map(t=>{
  if(t==='speer'||t==='speere')return s=>s.includes(' speer ')||s.includes(' speere ')
  if(t==='lanze'||t==='lanzen')return s=>s.includes(' lanze ')||s.includes(' lanzen ')
  if(exactWords.has(t))return s=>s.includes(' '+t+' ')||s.includes(' '+t+'s ')
  return s=>s.includes(t)
 })
}
function filter(){
 const s=state,terms=searchTerms(s.q)
 const route=series(),topic=route||trails.find(t=>t.code===s.topic)
 if(route)s.dating='alle'
 else s.reference=0
 if(route||s.dating.startsWith('innen'))s.loose=false
 $('#trail-measure').dataset.years=String(s.reference)
 $('#series-time').textContent=s.reference?'Vergleich je Werk · '+fmt(s.reference)+' Jahre':'Bezugsjahr der Messung'
 $('#date-kind').closest('label').hidden=!!route
 $('#series-time').hidden=!route
 $('#trail-bar').classList.toggle('series-bar',!!route)
 $('#trail-explain').textContent=route?route.metric+' · nach Bezugsjahr':'Die Abfolge zeigt Belege. Ein Wissenstransfer muss gesondert nachgewiesen sein.'
 $('#trail-measure').hidden=!route
 $('#trail-measure').dataset.measure=route?.default||''
 if(!route)$('#date-kind').value=s.dating
 $('#trail-bar').hidden=!topic
 if(topic)$('#trail-title').textContent=topic.name
 basePool=entries.filter(x=>
  (!(s.g64||s.review66)||provenance?.matches(x,s))&&
  (!s.scope||s.scope(x))&&(!s.region||x.cc===s.region||areaOf(x)===s.region)
  &&(s.geoKind==='alle'||geoMatch(x,s.geoKind,s)||placeType(x)===s.geoKind||s.geoKind==='entstehung'&&['werk','standort'].includes(placeType(x)))
  &&(!topic||topic.ids.includes(x.id))
  &&(!s.g.size||s.g.has(x.g))
  &&(['alle','innen','ereignis','ende'].includes(s.dating)||s.dating.endsWith('ohne')&&x.time!=='Näherung'||s.dating==='bau'&&x.time==='Bauzeit'&&'BSI'.includes(x.g)||s.dating==='jahr'&&(x.time==='Bauzeit'||x.start===x.end&&x.time!=='Näherung'&&!x.time.startsWith('Katalog')))
  &&(s.source==='alle'||(priorView(s)&&!typesView(s))||member(x,s.source)||x.set===s.source||s.source===x.addition||s.source==='technik23'&&x.addition||x.level.recheck&&(s.source==='nachpruefung'||s.source==='offen23'&&x.level.wasOpen26||s.source==='geklaert23'&&!x.level.wasOpen26)||s.source===x.batch||s.source==='neu'&&x.batch||s.source==='vertieft'&&x.batch&&x.level.method==='einzeln'||s.source==='abgleich'&&x.level.method==='regel'||s.source==='zeitoffen'&&x.timeOpen||s.source==='haupt'&&x.set!=='b'||s.source==='star'&&x.star||s.source==='audio'&&x.audio||s.source==='paare'&&x.connections?.length||s.source==='mess'&&compare.has(x)||s.source==='cma'&&x.id.startsWith('cma-')||s.source==='met'&&x.id.startsWith('met-')||s.source.startsWith('bezug-')&&x.eventGroup===s.source.slice(6)||levelSource(x,s.source,compare.review)||compare.review.match(x,s.source))
  &&terms.every(test=>test(x.search))
 )
 if(route){
  const values=route.points(s.reference)
  basePool=basePool.map(x=>values.get(x.id)).sort((a,b)=>a.to-b.to)
 }
 unrestricted=basePool
 if(priorView(s))basePool=basePool.filter(x=>priorMatch(x,s))
 data=s.peak?basePool.filter(x=>qualifies(x,s)):basePool
 if(selected)selected=data.find(x=>x.id===selected.id)||null
 for(const b of $$('[data-cat]')){
  const g=b.dataset.cat
  b.setAttribute('aria-pressed',g==='all'?String(!s.g.size):String(s.g.has(g)))
  b.classList.toggle('muted',!!s.g.size&&g!=='all'&&!s.g.has(g))
 }
}
function reset(){
 const tab=state.tab
 Object.assign(state,defaults(),{tab:tab==='chronik'?tab:'karte'})
 manualFocus=lastWindow='';selected=byId(state.focus);fields();chart.reset();map.back();changed()
}
function stopTrip(){
 if(trip)clearInterval(trip)
 trip=0;$('#trail-play').innerHTML=icon('player-play-filled',16)+'Stationen zeigen'
}
function startTrip(){
 chart.stop(true)
 stages=filtered.filter(x=>!x.unplaced).sort((a,b)=>a.to-b.to||a.from-b.from)
 if(!stages.length)return
 if(state.areas||state.tab==='chronik'){
  state.areas=false;if(!state.peak){state.direct=false;state.loose=false}
  go('karte')
 }
 if(series())map.frame(stages)
 else map.back()
 let j=0
 function next(){
  const stage=stages[j++]
  if(!stage){stopTrip();return}
  pick(stage);$('#trail-play').innerHTML=icon('player-pause-filled',16)+'Anhalten · '+j+' / '+stages.length
 }
 next();trip=setInterval(next,3600)
}
function changed(fit=false){
 stopTrip()
 chart.stop();update(true,true)
 if(fit&&filtered.length&&state.tab==='karte'){
  if(state.q||state.region||state.g64||state.review66)map.frame(filtered)
  else map.back()
 }
}
function exampleFor(items,s){
 // Prefer a dated example close to the moving window, or the latest one in cumulative mode.
 const reach=s.b-s.a+1,target=s.walk==='bis'?s.b:(s.a+s.b)/2
 let best=null,high=-Infinity
 for(const x of items){
  const mid=(x.from+x.to)/2
  const dist=s.walk==='bis'?Math.abs(s.b-x.to):Math.abs(target-mid)
  let score=-dist/Math.max(1,s.walk==='bis'?Math.min(50,reach):reach)
  if(x.unplaced)score-=.45
  if(x.timeOpen)score-=3
  if(x.from>=s.a&&x.to<=s.b)score+=.42
  if(x.star)score+=.31
  if(x.level.peak)score+=.20
  if(x.model||x.level.method==='typ')score+=.14
  if(x.wave==='werke'&&s.b>1800)score+=.35
  if(x.highlight)score+=.09
  if(x.pic&&!x.pic.remote)score+=.04
  if(score>high){high=score;best=x}
 }
 return best
}
function update(filters=false,commit=true){
 const compareLink=$('#pair-open')
 compareLink.hidden=!/(48|49|50|51)$/.test(state.source)&&!['gruppe48','gruppe49','gruppe50','gruppe51'].includes(state.criterion)
 if(!compareLink.hidden)compareLink.querySelector('a').href='/kulturatlas/paare.html?feld='+encodeURIComponent(['gruppe51','gruppe50','gruppe49','gruppe48'].includes(state.criterion)?state.criterion:state.source)
 const s=state
 if(filters){filter();chart.invalidate()}
 const windowItems=basePool.filter(x=>dated(x,s))
 const now=windowItems.filter(x=>qualifies(x,s))
 filtered=s.peak?now:windowItems
 regionsView.refresh(windowItems,now,chart.active()&&!commit,basePool)
 const periodKey=s.a+'/'+s.b+'/'+s.walk
 const moved=periodKey!==lastWindow
 lastWindow=periodKey
 if(!filtered.includes(selected)||moved&&selected?.id!==manualFocus){
  manualFocus=''
  selected=s.a===lo&&s.b===hi&&filtered.includes(byId('machu-picchu'))?byId('machu-picchu'):exampleFor(filtered,s)
 }
 brief.update(windowItems,filtered,now)
 s.focus=selected?.id||''
 $('.time-title').dataset.total=count(filtered.length)
 $('#total').innerHTML=`<strong>${fmt(filtered.length)}</strong>${filtered.length===entries.length?' Einträge':' von '+fmt(entries.length)}`
 $('#clear').hidden=!(s.review66||s.g64||s.areas||s.peak||s.criterion!=='alle'||s.q||s.region||s.g.size||s.source!=='alle'||s.a!==lo||s.b!==hi||s.scope||s.dating!=='alle'||s.geoKind!=='alle'||s.topic)
 provenance?.sync()
 $('#asof').title='Kultur und Technik bis '+year(yr(s.b))
 $('#trail-play').disabled=!filtered.some(x=>!x.unplaced)
 expUpdate(s)
 chart.update(data,basePool)
 if(s.tab==='karte'){map.update(filtered,s.areas?null:selected,brief.empty());feature()}
 $('#export').disabled=!filtered.length
 if(!chart.active()||commit||s.tab==='chronik'){
  past(unrestricted);cap=24;catalog()
 }
 if(commit)sync()
}
function pick(x,show=false){
 if(!x)return
 manualFocus=x.id;selected=x;state.focus=x.id;feature()
 map.update(filtered,x);map.show(x)
 if(show)detail(byId(x.id))
 else sync()
}
const geoHint=x=>x.marker==='Land'?'Landesmarkierung':x.where==='Ungefähre Zuordnung'?'Ungefähre Region':x.where==='Standort'?'':x.where
function feature(){
 const el=$('#feature'),x=selected
 if(series())$('#trail-measure').dataset.measure=x?.id||series().default
 if(state.areas)return
 if(!x&&brief.empty()){
  const info=brief.empty()
  el.innerHTML='<div class="no no-review"><span class="kicker">'+span(yr(state.a),yr(state.b))+'</span><h2>'+info.title+'</h2><p>'+info.note+'</p><button class="under" data-overview="all">Werke im Zeitraum '+icon('arrow-right',16)+'</button></div>'
  renderKey='';return
 }
 if(!x){el.innerHTML=`<div class="no"><b>Dieser Ausschnitt ist leer.</b><p>Verschiebe die Zeitgrenzen oder löse einen Filter.</p><button class="under" data-reset>Alles zeigen</button></div>`;renderKey='';return}
 const review=!x.ms&&state.source.startsWith('profil')?compare.review.get(x):null
 const key=x.id+'|'+state.source+'|'+state.peak+'|'+(x.ms?.text||'')+'|'+state.reference+'|'+(review?.key||'')
 if(renderKey===key&&el.querySelector('[data-open]')){
  $('#where-in').textContent=fmt(filtered.indexOf(x)+1)+' / '+fmt(filtered.length)
  for(const b of $$('[data-step]'))b.disabled=filtered.length<2
  return
 }
 renderKey=key
 const prior=reference(x,byId,state.source)
 const desc=state.peak||x.level.before32||x.level.before31||x.level.add31||x.level.scope30||x.level.scope26&&!prior?rationale(x,compare.review.get(x)):review?.headline||x.note||x.medium||subtitle(x)
 const status=assessed(x)||x.level.peak?'':reviewStatus(x)
 const why=x.nach63||x.nach62||x.nach61||x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58||x.level.peak||x.set==='neu51'||x.set==='neu50'||x.set==='neu49'||x.set==='neu48'||x.set==='neu47'||x.set==='neu46'||x.level.round44||x.level.peer42||state.peak||x.set==='neu41'||x.set==='neu39'||x.level.global32?.review||state.source==='neu37'||awardSources.includes(state.source)?verdictBrief(x):''
 const detail=[x.by,x.wave==='werke'?x.event:x.culture].filter(Boolean).join(' · ')
 el.innerHTML=`<button class="hero-photo" data-open="${x.id}" aria-label="${esc(x.title)} öffnen">${art(x,true)}
 ${x.level.visual28?'<span class="visual-proof">'+(x.level.visual28==='foto'?'Bildprüfung':visualLabel(x))+'</span>':''}<span class="hero-caption">${icon('arrows-maximize',16)}</span></button>
 <div class="feature-text">
 <div class="intro">${x.ms?'<button class="map-read" data-years="'+state.reference+'" data-measure="'+x.id+'">'+esc(x.ms.text)+icon('arrow-up-right',15)+'</button>':tag(x)}<span>${date(x)}${dateInfo(x)?' · '+esc(dateInfo(x)):''}${broadInfo(x)?' · <span class="wide-date">'+esc(broadInfo(x))+'</span>':''}</span></div>
 <h2 class="${x.title.length>35?'long':''}"><button data-open="${x.id}">${esc(x.title)}</button></h2>
 <div class="location-line">${x.unplaced?'<span class="place">Ort offen</span>':place(x)}${geoHint(x)&&!x.unplaced?'<span class="time-kind">'+esc(x.model?x.where:geoHint(x))+'</span>':''}</div>
 ${detail?'<div class="work-by" title="'+esc(detail)+'">'+esc(detail)+'</div>':''}
 ${x.ms?'<p><b>'+esc(x.ms.status)+'</b> · '+esc(x.ms.info)+'</p>':why||prior&&!state.peak?'':'<p title="'+esc(desc)+'">'+esc(desc)+'</p>'}
 ${why}
 ${prior&&!why?'<button class="feature-before" data-check="'+x.id+'" title="'+esc(prior.key+' · '+prior.label)+'"><span>'+esc(prior.key)+' · '+esc(prior.label)+'</span><b>'+esc(prior.when)+' <i>·</i> '+esc(prior.gap)+'</b></button>':''}
 <button class="feature-verdict" data-check="${x.id}" ${why?'data-part="verdict" title="Zur strengen Prüfung"':'title="Zum Zeitvergleich"'}>${status?esc(status):badge(x,true)}${icon('arrow-right',14)}</button>
 <div class="feature-foot">${review?`<button class="under" data-profile="${review.key}">Was war neu?${icon('arrow-right',16)}</button>`:`<button class="under" data-open="${x.id}">${x.audio?icon('headset',16)+'Anhören':'Details'}${icon('arrow-right',16)}</button>`}
 <div class="pager"><span id="where-in">${fmt(filtered.indexOf(x)+1)} / ${fmt(filtered.length)}</span>
 <button class="toolbtn" title="Vorheriger Eintrag" aria-label="Vorheriger Eintrag" data-step="-1" ${filtered.length<2?'disabled':''}>${icon('chevron-left',17)}</button>
 <button class="toolbtn" title="Nächster Eintrag" aria-label="Nächster Eintrag" data-step="1" ${filtered.length<2?'disabled':''}>${icon('chevron-right',17)}</button></div></div></div>`
}
const asc=(a,b)=>(state.dating==='ende'?a.to-b.to:at(a)-at(b))||a.to-b.to||a.title.localeCompare(b.title,'de')
const sTitle=k=>expeditions.find(([key])=>key===k)?.[1]||({tausendvorbild:'Mindestens 1.000 Jahre Abstand',fassung:'Römische Fassungen',tradition:'Stil und Form',nachbau:'Nachbildungen',fern:'Typvergleich über Regionen',spitze31:'Frühere Spitzenauswahl'})[k]
function echoChart(rows,s){
 const box=$('#ages'),typ=typesView(s)
 if(s.tab!=='chronik'||!(typ||['vorbild','tradition','nachbau','fassung','tausendvorbild','ohnekopie'].includes(s.source))||!rows.length){box.hidden=true;return}
 const items=[],used=new Set()
 for(const x of rows.slice().sort((a,b)=>lag(b)-lag(a))){
  if(lag(x)<=0)continue
  const y=typ?byId(x.level.other):x.model
  const label=typ?x.level.feature:y.label.startsWith('Vorlage · ')?x.origTitle:y.label
  const family=typ?label:y.kind==='Faksimile'?'Faksimile':y.kind==='Reproduktion'&&x.id.startsWith('met-32')?'Abformung':label
  if(used.has(family))continue
  used.add(family)
  items.push({x,y,label})
 }
 box.hidden=!items.length
 if(!items.length)return
 const min=Math.min(...items.map(d=>ord(d.y.start))),max=Math.max(...items.map(d=>d.x.to))
 const step=[50,100,200,250,500,1000,2000,5000].find(x=>(max-min)<=7*x)||5000
 const a=Math.floor((min-1)/step)*step,b=Math.min(hi,Math.ceil(max/step)*step)
 const tick=y=>y<0?String(-y)+' v. Chr.':y===0?'1 n. Chr.':String(y)
 const pct=y=>100*(y-a)/(b-a)
 const segment=(aa,bb,c)=>'<i class="'+c+'" style="left:'+pct(aa)+'%;width:'+Math.max(.7,pct(bb)-pct(aa))+'%"></i>'
 const axis=Array.from({length:Math.round((b-a)/step)+1},(_,i)=>'<small style="left:'+pct(a+step*i)+'%">'+tick(a+step*i)+'</small>').join('')
 const line=({x,y,label})=>{
  const link=typ?'data-duo="'+y.id+'" data-with="'+x.id+'"':'data-open="'+x.id+'"'
  const context=typ?y.place+' / '+x.place:x.unplaced?x.place:x.model.kind+' · '+x.place
  return '<button '+link+' class="age-row" title="'+esc(span(y.start,y.end)+' · '+date(x))+'"><span><b>'+esc(label)+'</b><small>'+esc(context)+'</small></span><span class="age-scale">'+segment(ord(y.end),x.from,'age-line')+segment(ord(y.start),ord(y.end),'age-old')+segment(x.from,x.to,'age-new')+'</span><strong>'+fmt(lag(x))+' J. '+icon('arrow-right',14)+'</strong><span class="sr">'+esc(span(y.start,y.end))+' / '+date(x)+'</span></button>'
 }
 box.innerHTML='<div class="age-top"><h3>Wie viel Zeit liegt dazwischen?</h3><span><i></i>'+(typ?'Älterer Beleg':'Vorbild')+'<i></i>Späteres Werk</span></div><div class="age-row age-axis"><span>'+(typ?'Je Objekttyp ein Paar':'Ausgewählte Bezüge')+'</span><span class="age-scale">'+axis+'</span><span>Abstand ab</span></div>'+items.slice(0,6).map(line).join('')+(items.length>6?'<details><summary>Weitere '+fmt(items.length-6)+' einblenden</summary>'+items.slice(6).map(line).join('')+'</details>':'')+'<p>Die Balken zeigen Datierungsspannen. Rechts steht der kleinste Abstand in Jahren. '+(typ?'Je Typ erscheint das Paar mit dem größten Mindestabstand. Die Ortsangaben bezeichnen die beiden Katalogzuordnungen.':'Ähnliche Serien sind hier zusammengefasst. Das Zeitfenster filtert nach dem jüngeren Werk.')+' Alle Einträge folgen darunter.</p>'
}
function catalog(more=false){
 const x=state,listMode=x.list
 ordered=filtered.slice().sort(x.sort==='abstand'?(a,b)=>lag(b)-lag(a)||asc(a,b):x.sort==='asc'?asc:x.sort==='desc'?(a,b)=>asc(b,a):(a,b)=>a.title.localeCompare(b.title,'de'))
 if(!more)echoChart(ordered,x)
 const t=$('#catalog')
 const isChron=x.tab==='chronik'
 $('#listing-title').textContent=priorView(x)?'Werke im Zeitvergleich':sTitle(x.source)|| (isChron?'Chronik':'Im Zeitfenster')
 $('#listing-sub').textContent=count(ordered.length)+' · '+span(yr(x.a),yr(x.b))
 $('#list-mode').innerHTML=icon(listMode?'layout-grid':'list')
 $('#list-mode').setAttribute('aria-pressed',String(listMode))
 $('#list-mode').title=listMode?'Als Bildraster anzeigen':'Als Liste anzeigen'
 t.className=priorView(x)?listMode?'pair-index compact':'pair-index':listMode?'rows':'tiles'
 if(!ordered.length){
  $('#next-page').hidden=true;const info=brief.empty();t.innerHTML='<div class="no"><b>'+(info?info.title:'Keine Treffer in diesem Zeitraum')+'</b>'+(info?'<p>'+info.note+'</p>':'')+'<button class="under" data-reset>Alle Einträge anzeigen</button></div>';return
 }
 const rowHtml=ordered.slice(more?Math.max(0,cap-36):0,cap).map(o=>priorView(x)?juxtaposed(o,byId):`<button class="tile" data-open="${o.id}">
 <span class="thumb">${art(o)}${o.audio?' <span class="listen-badge" title="Mit Hörbeispiel">'+icon('headset',14)+'<span class="sr">Mit Hörbeispiel</span></span>':''}</span>
 <span class="tiletext"><span class="tiletime">${date(o)}${o.ms?' · '+esc(o.ms.text):dateInfo(o)?' · '+esc(dateInfo(o)):''}${broadInfo(o)?' · '+esc(broadInfo(o)):''}</span><b>${esc(o.title)}</b>${place(o)}${twoDates(o,true)}<span class="tile-badges">${tag(o)}${badge(o,true)}</span></span></button>`).join('')
 if(more)t.insertAdjacentHTML('beforeend',rowHtml)
 else t.innerHTML=rowHtml
 $('#next-page').hidden=cap>=ordered.length
 $('#next-page').innerHTML='Weitere '+fmt(Math.min(36,Math.max(0,ordered.length-cap)))+' anzeigen'+icon('chevron-down')
}
function go(tab,push=true,scroll=true) {
 stopTrip()
 if(!['karte','chronik','vergleich','quellen'].includes(tab))return
 chart.stop();state.tab=tab
 brief.close()
 for(const d of $$('dialog[open]:is(#members,#standards,#year-dialog)'))d.close()
 const target=tab==='karte'?$('#exp-bottom'):$('#exp-top')
 if(!target.children.length)target.append($('#expedition'))
 if(modal.open)close(false)
 document.body.dataset.tab=tab
 for(const a of $$('nav [data-nav]')){
  if(a.dataset.nav===tab)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 $('#atlas').hidden=!['chronik','karte'].includes(tab)
 $('#compare').hidden=tab!=='vergleich';$('#sources').hidden=tab!=='quellen'
 if(tab==='vergleich')compare.render()
 if(!$('#atlas').hidden){
  $('#explore').classList.remove('large-map');$('#big').setAttribute('aria-pressed','false');$('#big').innerHTML=icon('arrows-maximize')
  update(true,false)
  if(tab==='karte'){map.fit();if(selected&&!state.areas)map.show(selected)}
 }
 sync(push)
 if(scroll)window.scrollTo(0,0)
}
function sources(x){
 const list=[]
 if(x.ref&&x.set!=='katalog41')list.push(external(x.ref,x.heritage?'UNESCO · '+x.heritage:x.addition==='sammlung23'?'Objektnachweis · '+new URL(x.ref).hostname.replace(/^www\./,''):x.collection?'Museum · Originalkatalog':new URL(x.ref).hostname.replace(/^www\./,'')))
 for(const [name,url] of x.links||[])list.push(external(url,name))
 if(x.de)list.push(external(wiki(x.de,'de'),'Wikipedia · '+x.de))
 if(x.wiki)list.push(external(wiki(x.wiki),'Wikipedia EN · '+x.wiki))
 if(x.q&&x.set==='katalog41')list.push(external(x.ref,'Wikidata · '+x.q+' · '+x.event))
 else if(x.q)list.push(external('https://www.wikidata.org/wiki/'+x.q+(x.set==='b'?'#P571':''),'Wikidata · '+x.q+(x.set==='b'?' · Zeitangabe':'')))
 return list.join('')
}
function topicLinks(x){
 const rows=trails.map((t,i)=>({t,i})).filter(({t})=>t.ids.includes(x.id))
 if(!rows.length)return ''
 return '<div class="detail-trails"><h3>In der Themenreihe erkunden</h3>'+rows.map(({t,i})=>{
  const stages=t.ids.map(byId)
  const before=stages.filter(y=>y.to<x.from).length
  const timeline=before===0?'Keine früher datierte Station':before===1?'1 früher datierte Station':before+' früher datierte Stationen'
  return `<button data-trail="${i}" data-until="2000" data-at="${x.id}">
    <span><b>${esc(t.name)}</b><small>${timeline} · ${fmt(t.ids.length)} insgesamt</small></span>${icon('arrow-right',16)}</button>`
 }).join('')+'</div>'
}
function shortcuts(x){
 const profile=compare.review.get(x)
 const n=x.connections?new Set(x.connections.flatMap(g=>g.ids)).size-1:0
 return `<nav class="work-shortcuts" aria-label="Direkt zum Abschnitt">
   <button data-jump="niveau">Zeitvergleich${icon('chevron-down',14)}</button>
   ${n?`<button data-jump="related">${n===1?'Verwandtes Werk':'Verwandte Werke ('+n+')'}${icon('chevron-down',14)}</button>`:''}
   ${profile?`<button data-profile="${profile.key}">Was war neu?${icon('arrow-up-right',14)}</button>`:''}
   <button data-jump="sources">Quellen${icon('chevron-down',14)}</button>
  </nav>`
}
function relations(x){
 const list=x.connections
 if(!list?.length)return ''
 const used=new Set([x.id])
 return list.map(g=>{
  const items=g.ids.filter(id=>!used.has(id)).map(byId)
  if(!items.length)return ''
  for(const a of items)used.add(a.id)
  return `<section class="detail-trails related"><h3>${esc(g.name)}</h3>
   ${items.map(r=>`<div class="related-item"><button data-related="${r.id}">${art(r)}
     <span><b>${esc(r.title)}</b><small>${date(r)} · ${esc(r.place)}</small></span>${icon('arrow-right',16)}</button>
     <button class="match-btn" data-duo="${x.id}" data-with="${r.id}" title="Beide Werke nebeneinander" aria-label="Mit ${esc(r.title)} vergleichen">${icon('scale',18)}<span>Vergleichen</span></button></div>`).join('')}</section>`
 }).join('')
}
function stopAudio(){modal.querySelector('audio')?.pause()}
function sample(a){
 if(!a)return ''
 return `<section class="listening">
  <div>${icon('headset',16)}Hörbeispiel · ${a.seconds} Sek.</div>
  <strong>${esc(a.title)}</strong>
  <p>${esc(a.note)}</p>
  <audio controls preload="metadata" aria-label="Hörbeispiel · ${esc(a.title)}" src="/kulturatlas/klang/${a.src}"></audio>
  <small>${esc(a.artist)} · ${external(a.url,'Original')} · ${a.link?external(a.link,a.license):esc(a.license)}</small>
  <small>MP3-Ausschnitt mit angepasster Lautstärke und Ausblendung am Ende.${a.license.startsWith('CC BY')?' Der Ausschnitt steht unter derselben Lizenz.':''}</small>
 </section>`
}
function detail(x,push=true,link=false){
 if(!link)backtrack=[]
 stopAudio()
 if(!x)return
 stopTrip()
 chart.stop(true)
 const isOpen=modal.open
 if(!isOpen)previous=document.activeElement
 if(modal.contains($('#toast')))document.body.append($('#toast'))
 state.id=x.id
 const isArch=x.set==='b'&&x.time.startsWith('Katalog'),met=x.set==='m'
 const related=compare.summary(x,series()?state.reference:0)
 const clickMap=x.origin53?x.level.geo==='ort'?'Arbeitsort':'Entstehungsregion':x.where==='Standort'?'Standort':x.where
 const attr=(k,v)=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`
 const position=`${fmt(Math.abs(x.lat),3)}° ${x.lat<0?'S':'N'} · ${fmt(Math.abs(x.lon),3)}° ${x.lon<0?'W':'O'}`
 const times=x.periodNote?x.periodNote:x.timeOpen?'Zeitbezug':x.event?x.event:x.time==='Bauzeit'?'Bauzeit bis zur Vollendung':isArch?'Gründung oder frühe Bauphase':x.time==='Näherung'?'Ungefähre Datierung':x.start===x.end?'Jahr des Eintrags':'Datierungszeitraum'
 const group=brief.active()||regionsView.openGroup()
 const active=state.tab==='vergleich'?entries:(group||ordered).map(item=>byId(item.id))
 activeRows=active.includes(x)?active:entries
 const index=activeRows.indexOf(x)
 modal.innerHTML=`<div class="detail-body">
 <div class="detail-controls"><a class="toolbtn edition-link" href="/kulturatlas/en" hreflang="en" lang="en">English</a>
 ${backtrack.length?`<button class="toolbtn back-link" data-prior title="Zurück zu ${esc(byId(backtrack.at(-1)).title)}">${icon('arrow-left',16)}Zum vorigen Werk</button>`:''}
 <button class="toolbtn" title="Link zum Eintrag kopieren" data-copy aria-label="Link zum Eintrag kopieren">${icon('link')}</button>
 <button class="toolbtn" title="Schließen" aria-label="Schließen" data-close>${icon('x')}</button></div>
 <figure>${x.pic||x.schema?`<button data-magnify="${x.id}" aria-label="Bild vergrößern" title="Bild vergrößern">${art(x,true)}<span class="hero-caption">${icon('arrows-maximize',16)}</span></button>`:art(x,true)}${caption(x)}</figure>
 <div class="detail-info">
  <div class="intro">${tag(x)}<span>${esc(sets[x.set])}${x.addition==='sammlung23'?' · Sammlungsstücke':x.addition?' · Technik und Fundorte':x.batch==='pilot'?' · Pilot':x.batch?' · Erweiterung':''}</span></div>
  <h2 id="detail-title">${esc(x.title)}</h2>
  <div class="hero-date">${date(x)}${dateInfo(x)?'<span> · '+esc(dateInfo(x))+'</span>':''}${broadInfo(x)?'<span> · '+esc(broadInfo(x))+'</span>':''}</div>
  ${twoDates(x)}
  ${shortcuts(x)}
  ${guide.verdict(x)}
  ${['zahlenquadrat-von-khajuraho','melencolia-i'].includes(x.id)?`<button class="square-entry" data-duo="zahlenquadrat-von-khajuraho" data-with="melencolia-i">${icon('scale',17)}Khajuraho und Dürer · Rechenprobe ${icon('arrow-right',15)}</button>`:''}
  ${((x.neu60||x.neu59||x.neu58)&&x.set==='a')||met&&!x.note?'':`<p>${esc(subtitle(x))}</p>`}
  ${sample(x.audio)}
  <dl>${x.wave==='werke'?attr('Zeitlicher Bezug',x.event):''}${attr(clickMap,point(x))}${attr(x.level.region?'Region des Kartenpunkts':'Region',x.reg)}${x.level.region?attr('Region im Vergleich',x.level.region):''}
  ${attr(times,date(x))}${attr(isArch?'Architektur':'Beteiligte',x.by||'Keine gesicherte Angabe im Eintrag')}
  ${x.wave==='museum'&&x.periodNote?attr('Datierungsgrenze',x.periodNote):''}
  ${x.origin53?attr(x.origin53.role,x.locNote)+attr('Bisheriger Ortsbezug',x.origin53.previous)+'<div><dt>Ortsquelle</dt><dd>'+x.origin53.urls.map((u,j)=>external(u,esc(new URL(u).hostname.replace(/^www\./,'')))).join(' · ')+'</dd></div>':x.locNote?attr(x.set==='neu39'||x.set==='neu41'||x.set==='neu51'||x.set==='neu50'||x.set==='neu49'||x.set==='neu48'||x.set==='neu47'||x.set==='neu46'?'Ortsbeleg':'Ortsangabe im Katalog',x.locNote):''}
  ${x.addition==='sammlung23'?attr('Sammlung',[x.collection,x.objectNo].filter(Boolean).join(' · '))+(x.medium?attr('Material',x.medium):'')+(x.dimensions?attr('Maße',x.dimensions):''):''}
  ${met?attr('Originaltitel',x.origTitle)+attr('Katalogdatum',x.original)+(x.medium?attr('Material laut Museum',x.medium):'')+(x.dimensions?attr('Maße laut Museum',x.dimensions):'')+(x.culture?attr('Katalogzuordnung',x.culture):'')+attr('Sammlung',x.collection+' · '+x.objectNo):''}
  </dl>
  ${provenance?.show(x)||''}
  <span class="coord">${icon('map-pin',15)}${x.unplaced?'Ohne Kartenpunkt':x.marker==='Land'?'Landesmarkierung · Die Lage innerhalb des Landes ist offen.':x.marker?'Orientierungspunkt · '+esc(x.place):position+' · '+(x.where==='Standort'?'Kartenpunkt':'Orientierungspunkt')}</span>
  ${x.where==='Fundort'?'<small class="note">Der Fundort kann weit von der Werkstatt entfernt liegen.</small>':x.where==='Ungefähre Zuordnung'?'<small class="note">Der Punkt steht für eine mögliche Region. Der genaue Entstehungsort ist offen.</small>':x.where==='Bezugspunkt'?'<small class="note">Der Punkt bezeichnet einen Ort der Tätigkeit, Anwendung oder Überlieferung.</small>':''}
  <div class="detail-buttons">
   <button class="primary" ${x.unplaced?'hidden':''} data-locate="${x.id}">${icon('focus-2',17)}Auf der Karte</button>
   <button class="secondary" ${x.timeOpen?'hidden':''} data-around="${x.id}">${icon('timeline',17)}Zur selben Zeit</button>
  </div>
  ${guide.postscript(x)}
  ${compare.review.link(x)}
  ${related}
  ${relations(x)}
  <button class="asof-detail" data-asof="${x.end}">${icon('timeline',17)}Kultur und Technik bis ${year(x.end)}${icon('arrow-right',16)}</button>
  ${compare.related(x)}
  ${topicLinks(x)}
  <div class="source-list"><h3>Quellen &amp; Einordnung</h3>${sources(x)}${x.credit?`<small>${esc(x.credit)}</small>`:''}</div>
  <div class="switcher"><button data-skip="-1">${icon('arrow-left',16)}Zurück</button><span>${fmt(index+1)} / ${fmt(activeRows.length)}</span><button data-skip="1">Weiter${icon('arrow-right',16)}</button></div>
 </div></div>`
 if(!isOpen)modal.showModal()
 document.body.classList.add('modal')
 modal.scrollTop=0;modal.querySelector('.detail-info').scrollTop=0
 modal.querySelector(link&&backtrack.length?'[data-prior]':'[data-close]').focus({preventScroll:true})
 sync(push&&!isOpen)
}
function close(update=true){
 if($('#lightbox').open)$('#lightbox').close()
 backtrack=[]
 stopAudio()
 if(modal.contains($('#toast'))){$('#toast').hidden=true;document.body.append($('#toast'))}
 modal.close();document.body.classList.remove('modal');state.id=''
 if(update)sync()
 if(previous?.isConnected)previous.focus({preventScroll:true})
}
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
for(const el of $$('dialog'))el.addEventListener('click',e=>{
 if(e.target!==el)return
 const b=el.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)el===modal?close():el.close()
})
function advance(i){
 const list=modal.open?activeRows:filtered
 if(!list?.length)return
 const current=modal.open?byId(state.id):selected
 const x=list[(list.indexOf(current)+i+list.length)%list.length]
 if(modal.open)detail(x,false);else pick(x)
}
async function share(){
 chart.stop(true);sync()
 const uri=location.href
 try{await navigator.clipboard.writeText(uri);msg('Link kopiert')}catch{window.prompt('Link zur Ansicht',uri)}
}
function nearby(x){
 const mid=x.time==='Bauzeit'?x.to:Math.round((x.from+x.to)/2)
 const d=mid< -4000?500:mid< -500?100:mid<1200?50:25
 return [Math.max(lo,mid-d),Math.min(hi,mid+d)]
}
function gotoMap(x,around=false){
 if(!x)return
 manualFocus=x.id
 if(!around&&filtered.some(y=>y.id===x.id)&&state.tab==='karte'){
  close(false);brief.close();$('#members').close();state.areas=false;selected=filtered.find(y=>y.id===x.id);fields();update(true,true);map.frame([x]);return
 }
 close(false);state.tab='karte'
 Object.assign(state,{...wide,geoKind:'alle',a:lo,b:hi,q:'',region:'',source:'alle',topic:'',dating:'alle',g:new Set(),scope:null,walk:'fenster',focus:x.id})
 if(around)[state.a,state.b]=nearby(x)
 selected=x;fields();chart.reset();go('karte')
 if(around)map.back()
 else map.frame([x])
}
function listeners(){
 document.addEventListener('pointerdown',e=>{if(trip&&!e.target.closest('#trail-play'))stopTrip()})
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,a[data-nav]')
  if(!b||e.metaKey||e.ctrlKey||e.shiftKey)return
  const p=b.dataset
  if(p.nav){e.preventDefault();go(p.nav)}
  if(p.overview)brief.open(p.overview)
  if(p.open)detail(byId(p.open))
  if(p.magnify)magnify(byId(p.magnify))
  if(p.check)detail(byId(p.check))
  if(p.jump||p.check){
   const section=p.part==='verdict'&&modal.querySelector('.world-verdict')||modal.querySelector(p.check||p.jump==='niveau'?'.study':p.jump==='related'?'.related':'.source-list')
   section?.scrollIntoView({block:'start'})
   const aim=p.part==='verdict'?section:section?.querySelector('button,a')
   aim?.focus({preventScroll:true})
  }
  if(p.related){
   if(backtrack.at(-1)===p.related)backtrack.pop()
   else backtrack.push(state.id)
   detail(byId(p.related),false,true)
  }
  if('prior'in p&&backtrack.length)detail(byId(backtrack.pop()),false,true)
  if(p.step)advance(+p.step)
  if(p.skip)advance(+p.skip)
  if('reset'in p)reset()
  if('close'in p)b.closest('dialog')===modal?close():b.closest('dialog')?.close()
  if('copy'in p)share()
  if(p.locate||p.around)gotoMap(byId(p.locate||p.around),!!p.around)
  if(p.measure){compare.choose(p.measure,+p.years||0);go('vergleich')}
  if(p.pair){compare.openPair(p.pair);go('vergleich')}
  if(p.duo){compare.openDuo(p.duo,p.with);go('vergleich')}
  if(p.profile){
   const fromList=state.tab!=='vergleich'&&state.source.startsWith('profil')
   const f=fromList&&state.source.startsWith('profil-')?state.source.slice(7):''
   compare.openProfile(p.profile,f,fromList?[...state.g].join(''):'');go('vergleich')
  }
  if('studyMap'in p){
   const q=compare.review.mapState()
   Object.assign(state,defaults(),{source:q.source,focus:q.work.id,g:q.g})
   selected=q.work;fields();chart.reset();go('karte');map.back()
  }
  if(p.asof){compare.until(+p.asof);go('vergleich')}
  if(p.series){
   const route=routes.find(t=>t.key===p.series)
   if(route){
    const reference=compare.scope(+p.years)
    Object.assign(state,{...wide,geoKind:'alle',a:ord(+p.since||-20000),b:ord(+p.until||2000),topic:route.code,source:'alle',q:'',region:'',g:new Set(),scope:null,walk:reference?'fenster':'bis',dating:'alle',reference})
    selected=byId(p.at)||byId(route.default);fields();chart.reset();go('karte')
    if(filtered.length)map.frame(filtered)
   }
  }
  if('trail'in p){
   const route=trails[+p.trail]
   const start=ord(+p.since||-20000)
   Object.assign(state,{...wide,geoKind:'alle',a:start,b:ord(+p.until),topic:route.code,source:'alle',q:'',region:p.region||'',g:new Set(),scope:null,walk:start===lo?'bis':'fenster',dating:'ende'})
   selected=byId(p.at)||route.ids.map(byId).filter(x=>x.to>=state.a&&x.to<=state.b&&(!p.region||x.reg===p.region)).sort((a,b)=>b.to-a.to)[0]
   chart.reset();fields();go('karte');if(p.region&&filtered.length)map.frame(filtered);else map.back()
  }
  if(p.exp){
   if(p.exp==='moderne'&&state.source!=='moderne'){showModern();return}
   if(state.tab==='karte'){
    state.source=state.source===p.exp?'alle':p.exp
    if(state.source.endsWith('51')){state.a=1750;state.b=2000}
    if(state.source==='neu50'){state.a=1800;state.b=2000}
    if(state.source==='neu49'&&!entries.some(x=>x.set==='neu49'&&x.start<=state.b&&x.end>=state.a)){state.a=lo;state.b=hi}
    if(state.source==='neu48'&&(state.b<1783||state.a>1993)){state.a=1783;state.b=1993}
    state.feature='';selected=null
    fields();changed();$('#selection').scrollIntoView({block:'start'});return
   }
   if(b.closest('#exp-hint')){
    state.source=p.exp;state.feature=''
    fields();go('chronik');return
   }
   stopTrip();chart.stop()
   const source=p.exp===state.source?'alle':p.exp
   Object.assign(state,defaults(),{source,sort:source==='typ'||source==='fern'?'abstand':'asc'})
   selected=null;fields();chart.reset();go('chronik')
  }
  if(p.viewset){
   Object.assign(state,{...wide,geoKind:'alle',source:p.viewset,q:'',region:'',scope:null,a:lo,b:hi,g:new Set(),dating:'alle',topic:''})
   fields();chart.reset();go('chronik')
  }
 })
 document.addEventListener('keydown',e=>{
  if($('#lightbox').open||$('#standards').open||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA|AUDIO/.test(e.target.tagName))return
  if(modal.open&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
  if(e.key==='/'&&!$('dialog[open]')){
   e.preventDefault();if($('#atlas').hidden)go('karte')
   $('#query').focus()
  }
 })
 window.addEventListener('popstate',()=>{
  for(const d of $$('dialog[open]:is(#members,#standards,#year-dialog)'))d.close()
  if(modal.open)close(false)
  chart.reset();restore();const id=state.id
  go(state.tab,false,false)
  if(id)detail(byId(id),false)
 })
}
function aliases(x){
 const t=x.title.toLowerCase(),words=[]
 if(x.g==='P')words.push('Gemälde Gemaelde Malerei Maler Bildende Kunst Bilder')
 if(x.g==='B')words.push('Bauwerk Bauwerke Gebäude Gebaeude Architektur')
 if(x.g==='L')words.push('Literatur Literaturgeschichte Schriftsteller')
 if(x.g==='V')words.push('Textil Textilien Bekleidung Weber Stoffe')
 if(x.g==='K')words.push('Artefakt Artefakte Objekte')
 if(x.g==='A')words.push('Bildende Kunst')
 if(x.g==='D')words.push('Skulpturen Statuen Plastiken Bildhauerei Bildende Kunst')
 if(x.g==='M')words.push('Musikgeschichte Musikstücke Musikstuecke')
 if(x.g==='H')words.push('Philosoph Philosophin Gedanken Argumente')
 if(x.g==='J')words.push('Schmuckstücke Schmuckstuecke')
 if(x.g==='F'||/rundschild|tartsche|pavese/.test(t)){
  if(/schild|tartsche|pavese|rondache|shield|buckler/.test(t+' '+(x.origTitle||'').toLowerCase()))words.push('Schilder Schilde Schutzschild Schild')
  if(/speer|spear|lanze|lance/.test(t+' '+(x.origTitle||'').toLowerCase()))words.push('Speer Speere')
  if(/lanze|lance/.test(t+' '+(x.origTitle||'').toLowerCase()))words.push('Lanze Lanzen')
  if(/rüstung|panzer|harnisch/.test(t))words.push('Rüstung Harnisch Panzerung')
  if(/harpun/.test(t))words.push('Harpunen')
  if(/dolch/.test(t))words.push('Dolche')
  if(/helm/.test(t))words.push('Helme')
  if(/schwert/.test(t))words.push('Schwerter')
 }
 const keys=[
  [/inca|inka|cusco|ollantaytambo|machu picchu|sacsayhuam|pisac|ushnu/,'Inka Inca Anden'],
  [/ushnu/,'Stufenpyramide Steinpyramide Pyramiden Pyramide Inka-Pyramide Usnu Plattformen Vilcas Huamán'],
  [/maya|chichén|kukulc|uxmal|palenque|tikal|codex dresdensis/,'Maya'],
  [/mexica|tenochtitlan|templo mayor/,'Azteken Mexica'],
  [/karaw|islam|moschee|minarett|madrasa/,'Islam islamisch'],
  [/fernrohr|teleskop/,'Teleskop Fernrohr Optik'],[/uhr|zeitmesser|pendel/,'Uhren Zeitmessung Uhr'],
  [/pyramide/,'Pyramiden'],[/druck|lettern|gutenberg|jikji|diamant-sutra/,'Buchdruck Druck'],
  [/brücke|ponte|pont du gard|stari most/,'Brücken'],[/kuppel|pantheon|gol gumbaz|hagia sophia|selimiye/,'Kuppeln'],
  [/amphora|krater|vase|gefäß|kanne|porzellan|keramik/,'Vasen Gefäße Keramik']
 ]
 for(const [p,s]of keys)if(p.test(t+' '+x.place.toLowerCase()+' '+(x.note||'').toLowerCase()))words.push(s)
 if(x.cc==='GR'&&x.start<0)words.push('Griechen Griechenland griechisch')
 if(x.cc==='IT'&&x.start>-700&&x.start<500)words.push('Römer römisch')
 if(x.cc==='EG'&&x.start<0)words.push('Ägypten ägyptisch')
 return words.join(' ')
}
const topicKeywords={
 'Gedichte und Lieder':'Lyrik Gedichte Gedicht Poesie Dichtung',
 'Epen und ihre Fassungen':'Epen Epos Epik Dichtung',
 'Bühne und Schauspiel':'Bühne Theater Schauspiel Drama Dramen',
 'Roman und Erzählkunst':'Erzählungen Erzählkunst Erzählung',
 'Reisen und Lebensberichte':'Reiseberichte Lebensberichte',
 'Musik aufschreiben':'Notenschrift Musiknotation',
 'Oper und Musiktheater':'Musiktheater Bühnenmusik',
 'Rituale und Gesang':'Vokalmusik Gesang',
 'Denken und Beweisen':'Beweis Erkenntnistheorie',
 'Körper und Bewusstsein':'Philosophie des Geistes Körper Bewusstsein',
 'Ethik und Zusammenleben':'Ethik Moral Zusammenleben',
 'Macht und Freiheit':'Macht Freiheit politische Philosophie',
 'Frauen und Bildung':'Frauen Bildung',
 'Bildnisse und Selbstporträts':'Porträt Porträts Bildnisse Portrait',
 'Höfe und Paläste':'Höfe Paläste Palast',
 'Troja und die Heimkehr des Odysseus':'Troja Trojanischer Krieg Homer',
 'Schmuck und Goldschmiedekunst':'Goldschmiedekunst Schmuck',
 'Schifffahrt und Navigation':'Seefahrt Schifffahrt Navigation'
}
// Only a readable confirmation keeps the live award. The former values stay in peak31 and add31.
const proof=value=>{try{const url=new URL(String(value).trim());return url.protocol==='https:'&&!url.username&&!url.password?url.href:''}catch{return ''}}
function tighten(x,decisions){
 const e=x.level
 if(e.peak){e.peak31=e.peak;e.add31=e.add30}
 const record=decisions&&Object.hasOwn(decisions,x.id)?decisions[x.id]:null
 const d=record?.before42||record
 e.wait42=!!record?.candidate42
 e.review43=!!record?.round43
 e.round44=!!record?.round44
 e.round45=!!record?.round45
 e.comparison46=record?.comparison46||''
 e.pair47=record?.pair47||''
 e.round43=e.review43||e.round44
 const axis=['T','K','F'].includes(d?.stage)?d.stage:null
 if(typeof d?.ok==='boolean'&&typeof d.reason==='string'&&d.reason.trim()&&
    (e.peak31||(!d.ok&&['N','G'].includes(d.stage))||(d.ok&&axis))){
  if(!e.peak31&&x.set!=='neu39'&&!recentWork(x))e.round37=true
  e.global32={ok:d.ok,stage:d.stage,review:d.review||null,reason:d.reason.trim(),urls:[...new Set((Array.isArray(d.urls)?d.urls:[]).map(proof).filter(Boolean))]}
  verdicts.ready=true
 }else verdicts.missing++
 if(e.global32?.ok&&!e.global32.urls.length){delete e.global32;verdicts.missing++}
 if(e.round43&&record?.before42&&record.ok===false&&['G','N'].includes(record.stage)&&record.reason?.trim()){
  e.old42=e.global32
  e.whole43=/^[a-z0-9_-]+$/.test(record.whole43||'')?record.whole43:''
  e.compare43=record.compare43||''
  e.global32={stage:record.stage,ok:false,reason:record.reason,urls:[...new Set((record.urls||[]).map(proof).filter(Boolean))]}
  delete e.peak
  delete e.add30
  return
 }
 if(record?.before42&&record.ok===true&&['T','F','K'].includes(record.stage)&&record.peer42&&record.reason?.trim()){
  const urls=[...new Set((record.urls||[]).map(proof).filter(Boolean))]
  if(urls.length>=2){
   e.old42=e.global32
   e.peer42=record.peer42
   e.peerId=record.peerId||''
   e.global32={stage:record.stage,ok:true,reason:record.reason,urls}
   e.axis37=record.stage
   e.peak=record.stage==='T'||record.stage==='K'&&['T','W'].includes(x.g)?'T':'G'
   delete e.add30
   return
  }
  verdicts.missing++
 }
 if(!e.global32?.ok){delete e.peak;delete e.add30}
 else if(record.round63||record.round62||record.round61||record.round60||record.round59||record.round58||record.round57||e.round37||x.set==='neu39'||x.set==='neu41'||x.set==='neu51'||x.set==='neu50'||x.set==='neu49'||x.set==='neu48'||x.set==='neu47'||x.set==='neu46'){
  e.axis37=axis
  e.peak=axis==='T'||axis==='K'&&['T','W'].includes(x.g)?'T':'G'
 }
}
async function start(){
 const load=async name=>{
  const url=base+name+'.json'+(['weltspitze','pruefung','werke','themen'].includes(name)?'?v=63':'')
  for(let attempt=0;;attempt++){
   let response
   try{
    response=await fetch(url,attempt?{cache:'reload'}:{})
    if(response.ok)return await response.json()
    throw Error(name+' · '+response.status)
   }catch(error){
    if(attempt>=2||response&&response.status>=400&&response.status<500)throw error
    await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)))
   }
  }
 }
 const [db,geo,measures,topics,links,profiles,related,ratings,traces,decisions,provenance64]=await Promise.all([

  ...['werke','welt','messwerte','themen','wege','einordnung','bezug','pruefung','spuren'].map(load),
  load('weltspitze').catch(error=>{console.error(error);return null}),
  originData('belege').catch(error=>{console.error(error);return null})
 ])
 if(provenance64)provenance=originInit(provenance64,state,changed,yr)
 else { const warn=$('#origin64');warn.hidden=false;warn.textContent='Kulturangaben konnten nicht geladen werden. Die Karte zeigt alle Gruppen.' }
 entries=db.entries
 for(const x of entries){
  x.from=ord(x.start??x.end??hi+1);x.to=ord(x.end??hi+1)
  x.level=ratings[x.id]
  if(!x.level)throw Error('Fehlender Zeitvergleich '+x.id)
  tighten(x,decisions)
  for(const key of (x.by||'').match(/\p{Lu}[\p{L}\p{M}]{2,}/gu)||[])exactWords.add(norm(key))
  x.search=norm([x.title,x.wiki,x.de,x.place,x.country,x.reg,x.level.region,x.by,x.origTitle,x.note,x.locNote,x.level.feature,x.model?.label,x.model?.kind,x.focus==='hellas'?'Griechenland griechisch ägäisch':x.focus==='rom'?'Rom römisch':'',x.keywords,x.culture,x.collection,x.objectNo,x.medium,x.audio?.title,x.audio?.artist,x.audio?'Hörbeispiel Musik hören Audio':'',x.event,x.periodNote,x.where,dateInfo(x),cat[x.g].name,cat[x.g].label,aliases(x)].filter(Boolean).join(' '))
  if(provenance){const origin=provenance.rows[x.id];if(origin)x.search+=' '+norm(Object.keys(origin.f).map(key=>provenance.get(origin,key)).join(' '))}
  lookup.set(x.id,x)
 }
 if(verdicts.missing)console.warn('weltspitze.json · '+verdicts.missing)
 connectTrails(entries,byId,traces)
 for(const x of entries)if(x.trail?.first)x.search+=' '+norm(x.trail.rows.map(t=>t.label).join(' '))
 for(const g of related)for(const id of g.ids){
  const x=byId(id)
  if(!x)throw Error('Fehlender Eintrag '+id)
  ;(x.connections??=[]).push(g)
  x.search+=' '+norm(g.name)
 }
 trails=topics.map(t=>({...t,code:norm(t.name).replaceAll(' ','-')}))
 for(const t of topics){
  const words=topicKeywords[t.name]
  if(words)for(const id of t.ids)byId(id).search+=' '+norm(words)
 }
 compare=comparison(entries,measures,byId,()=>sync(),trails,links,geo,profiles,searchTerms)
 guide=assessment(entries,byId,compare.review,links)
 $('#source').insertAdjacentHTML('beforeend',compare.review.sourceOptions())
 for(const p of profiles){
  const x=byId(p.id)
  x.search+=' '+norm([p.short,p.fact,p.headline,compare.review.label(x),compare.review.impact(x)].join(' '))
 }
 for(const x of entries)x.search=' '+x.search+' '
 routes=measures.map(d=>{
  function points(n){
   const byId=new Map()
   for(const z of compare.measured(d,n)){
   const status=z.skip?(z.kind==='mittel'?'Mittlere Höhe':'Bestandsmaß'):!z.prev?(n?'Ohne früheren Vergleich':'Erster Wert'):z.num>z.prev?'Neuer Höchstwert der Reihe':z.num===z.prev?'Bisheriger Höchstwert erreicht':fmt(100*z.num/z.prev,1)+(d.unit==='km'?' % der bisher längsten Leitung':' % des bisherigen Höchstwerts')
   const ms={key:d.key,y:z.y,metric:d.metric,unit:d.unit,num:z.num,text:fmt(z.num,3)+' '+d.unit,label:z.label,title:z.title,info:z.reason,status:status+(n?' ('+fmt(n)+' Jahre)':''),url:z.url}
   byId.set(z.id,{...z.x,from:ord(z.y),to:ord(z.y),ms})
   }
   return byId
  }
  return {key:d.key,code:'messung-'+d.key,name:d.label,metric:d.metric,ids:d.rows.map(x=>x.id),points,default:d.default}
 })
 method(entries,measures,profiles,topics,links,related)
 past=configurePast(state,changed)
 initControls();restore()
 $('#status').hidden=true
 $('#atlas').hidden=false
 map=globe(geo,state,(x,show)=>{
  if(state.areas)detail(byId(x.id))
  else pick(x,show)
 },(limit,box)=>{
  state.scope=limit;state.box=limit?box:''
  changed()
 })
 if(state.source==='moderne'&&state.a===lo&&state.b===hi)state.a=1700
 chart=timeControl(state,update)
 brief=timeBrief(state,byId,compare.review,{stop:()=>{stopTrip();chart.stop(true)},download:rows=>csv(rows,compare.review,guide)})
 $('#empty-all').onclick=()=>$('#mode-all').click()
 regionsView=geographyPanel(state,entries,compare.review,{
  fields,changed,update,
  stop:()=>{stopTrip();chart.stop(true)},
  example:()=>{stopTrip();chart.select(950,1049)},
  range:(a,b,k)=>{stopTrip();if(k&&categories.includes(k)){state.g=new Set([k]);chart.stop();filter();chart.invalidate()}chart.select(a,b);$('#selection').scrollIntoView({block:'start'})},
  highlight:reg=>map.highlight(reg),
  pins:(items,chosen)=>map.pins(items,chosen)
 })
 listeners();loaded=true
 const id=state.id,jump=location.hash
 go(state.tab,false,false)
 if(id)detail(byId(id),false)
 else if(['#landscape','#results','#precedents'].includes(jump)&&!$(jump).hidden&&!$('#atlas').hidden){
  requestAnimationFrame(()=>$(jump).scrollIntoView({block:'start'}))
 }
 if(state.tab==='karte'&&(state.q||state.region||state.scope||series())&&filtered.length)map.frame(filtered)
}
start().catch(e=>{
 console.error(e);$('#status').hidden=false
 $('#status').innerHTML='Der Atlas konnte nicht geladen werden. <a href="'+location.href.replace(/[<>"]/g,'')+'">Erneut versuchen</a>'
})
