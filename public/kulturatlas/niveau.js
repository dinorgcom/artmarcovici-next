import {$,fmt,esc,at,lo,hi,year,span,yr,cat,categories,icon,art,point,place,date,external,download,count,assessed,limitedReview,undecided,reviewStatus,processName,basis32,basis31,verdicts,broad,broadInfo,dateWidth,wideFrom} from './shared.js'

import {detailTrail,trailFields,trailColumns} from './spuren.js'
// A work has one editorial decision. Changing the visible pool must never promote a local maximum.
export const honours={
 R:['Messbare Spitze','Ein Maß erreicht im damaligen Vergleich einen herausragenden Wert. Wir benennen, was gemessen wurde und wie gut der Vergleich trägt. Eine große Glocke kann beim Abkühlen reißen. Ihre Masse bleibt messbar, ihr Klang bleibt unbekannt.'],
 T:['Neues Verfahren oder Erkenntnis','Ein begründeter Schritt verändert, wie man ein Problem löst, etwas beobachtet oder erklärt. Wir fragen, was sich gegenüber früheren Lösungen ändert. Eine Erstnennung allein reicht dafür nicht.'],
 P:['Technische Meisterleistung','Das Verfahren kann bereits bekannt sein. Entscheidend ist, wie weit das Werk die Möglichkeiten bei Material, Konstruktion, Präzision oder Ausführung ausreizt. Die Begründung nennt das konkrete Merkmal.'],
 G:['Gestaltung oder Argument','Hier zählen eine eigenständige Form, eine neue Erzählweise oder ein genau formulierter Gedankengang. Welche Lösungen besonders weit reichen, ist ein begründetes Urteil. Dieser Teil lässt sich separat betrachten oder ausblenden.']
}
const kinds={t:'Typvergleich',k:'Katalogbeleg',e:'Frühes Zeugnis',b:'Prinzip bereits belegt',v:'Variante oder Anpassung',s:'Entwicklungsschritt',g:'Gestaltung oder Gedanke',d:'Überlieferung oder Fortführung',o:'Einordnung offen'}
const geography={ort:'Lokalisierter Ort',raum:'Regionale Zuordnung',erweitert:'Ergänzte Region',bezug:'Anderer Ortsbezug'}
const kindName=x=>x.level.scope30==='grenze'?'Ohne Wertung':(x.level.scope32||x.level.scope31||x.level.scope30||x.level.scope28||x.level.scope27||x.level.scope26)==='werk'?kinds[x.level.type]:limitedReview(x)?reviewStatus(x):x.level.scope26==='offen'?'Urteil offen':x.model?.kind||kinds[x.level.type]
const peakName=x=>x.level.peer42?'Spitzengruppe':axisNames[x.level.axis37]||honours[x.level.peak]?.[0]||''
const newCriteria={gruppe51:'Neu in der Spitzengruppe',stand50:'Vor dieser Ausgabe',gruppe50:'Moderne · Spitze',stand49:'Vor den Paaren der Moderne',gruppe49:'Frühe und moderne Paare · Spitze',stand48:'Vor dem Epochenvergleich',gruppe48:'Technik · Spitzengruppe',stand47:'Vor dem Technikvergleich',gruppe47:'Geschichte und Moderne · Spitzengruppe',stand46:'Vor Geschichte und Moderne',gruppe46:'Epochenvergleich · Spitzengruppe',stand45:'Vor den neuen Werken',gruppe45:'Aufnahmen der Quellenprüfung',stand44:'Vor der Quellenprüfung',gruppe44:'Neuaufnahmen der Nachprüfung',stand43:'Vor der Nachprüfung',gruppe43:'Zweite Erweiterung',stand42:'Vor der zweiten Erweiterung',gruppe42:'Erste Erweiterung',stand41:'Ursprüngliche Auswahl',neu39:'Neue Werke · Wissen und Technik',pruefung38:"Bildprüfung · neu bestätigt","zuwachs": "Neu bestätigt", "technik37": "Neu · Technik", "form37": "Neu · Gestaltung", "idee37": "Neu · Konzepte"}
const axisNames={"T": "Technischer Durchbruch", "F": "Gestalterischer Durchbruch", "K": "Konzeptioneller Durchbruch"}
const criterionName=k=>newCriteria[k]||(k==='bisher'?'Aus früherer Kernauswahl':k==='neu'?'Aus früherer Erweiterung':honours[k]?.[0]||(k==='technik'?'Technik und Wissen':k==='kern'?'Messwerte und neue Ansätze':'Weltspitze · alle'))
export const earlier=x=>x.level.relation==='gleich'
export const millennial=x=>earlier(x)&&x.level.gap[0]>=1000
export const areaOf=x=>x.level.region||x.reg
export const extended=x=>x.level.geo==='erweitert'
export const eligible=(x,s)=>x.level.geo!=='bezug'&&!(s?.direct&&extended(x))
export const within=(x,s)=>!x.timeOpen&&x.from>=s.a&&x.to<=s.b
const meets=(peak,added,k)=>!!peak&&(k==='bisher'?!added:k==='neu'?!!added:k==='alle'||(k==='technik'?peak!=='G':k==='kern'?['R','T'].includes(peak):peak===k))
export const qualifies=(x,s)=>{
 const e=x.level,k=s.criterion
 if(!e.peak)return false
 if(k==='gruppe51')return x.set==='neu51'
 if(k==='stand50')return x.set!=='neu51'
 if(x.set==='neu51'&&['stand49','stand48','stand47','stand41','stand42','stand43','stand44','stand45','stand46','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe50')return x.set==='neu50'
 if(k==='stand49')return x.set!=='neu50'
 if(x.set==='neu50'&&['stand48','stand47','stand41','stand42','stand43','stand44','stand45','stand46','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe49')return x.set==='neu49'||!!x.rechecked49
 if(k==='stand48')return x.set!=='neu49'&&!x.rechecked49
 if(x.set==='neu49'&&['stand47','stand41','stand42','stand43','stand44','stand45','stand46','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe48')return x.set==='neu48'
 if(k==='stand47')return x.set!=='neu48'
 if(x.set==='neu48'&&['stand41','stand42','stand43','stand44','stand45','stand46','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe47')return x.set==='neu47'
 if(k==='stand46')return x.set!=='neu47'
 if(x.set==='neu47'&&['stand41','stand42','stand43','stand44','stand45','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='gruppe46')return x.set==='neu46'
 if(k==='stand45')return x.set!=='neu46'
 if(x.set==='neu46'&&['stand41','stand42','stand43','stand44','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='stand41')return !e.peer42
 if(k==='gruppe42')return !!e.peer42&&!e.round43
 if(k==='gruppe43')return !!e.peer42&&e.review43&&!e.round44
 if(k==='gruppe45')return !!e.peer42&&e.round45
 if(k==='stand44')return !e.round45
 if(k==='gruppe44')return !!e.peer42&&e.round44&&!e.round45
 if(k==='stand43')return !e.round44
 if(k==='stand42')return !e.round43
 if(e.peer42&&['neu39','pruefung38','zuwachs','form37','idee37','technik37'].includes(k))return false
 if(k==='neu39')return x.set==='neu39'
 if(k==='pruefung38')return !!e.global32?.review&&e.global32.ok
 if(k==='zuwachs')return !!e.axis37&&e.round37
 if(['form37','idee37','technik37'].includes(k))return e.axis37===({form37:'F',idee37:'K',technik37:'T'})[k]
 if(e.axis37&&(k==='bisher'||k==='neu'))return false
 return meets(e.peak,e.add30,k)
}
export const formerly=(x,s)=>meets(x.level.peak31,x.level.add31,newCriteria[s.criterion]?'alle':s.criterion)
export const awardSources=['spitze31','kern30','neu30','spitze28','spitze27','spitze26']
export const geoMatch=(x,filter,s)=>filter==='regional'?eligible(x,s):filter==='erweitert'?extended(x):filter==='eindeutig'?x.level.geo==='ort':filter==='indirekt'&&!eligible(x)
export const seesEffect=(x,review)=>!!(x.level.out?.length||x.level.effect||review.get(x)&&review.get(x).impact!=='offen')
export const levelSource=(x,k,review)=>k==='vorher'&&earlier(x)||k==='tausend'&&millennial(x)||k==='offen'&&x.level.type==='o'||k==='wirkung'&&seesEffect(x,review)
export const rationale=(x,d)=>x.level.reason||[d?.novelty,d?.benchmark].filter(Boolean).join(' ')
// An award always comes with the reasoning that confirmed it, never with the one from the earlier selection.
export const statement=(x,d)=>x.level.peak?x.level.global32.reason:rationale(x,d)
export const outcome=x=>(x.neu60||x.nach60||x.neu59||x.pruefung59)&&!x.level.peak?(x.level.global32?.stage==='G'?"Tragweite offen":"Kein Durchbruch belegt"):x.neu58&&!x.einzeln58?"Automatischer Katalogvergleich":x.level.round43&&!x.level.peak?(x.level.whole43?'Mit dem Gesamtwerk gewertet':x.level.wait42?'Vergleich offen':'Nicht bestätigt'):x.level.wait42?'Vorschlag · Belege offen':['neu41','neu46','neu47','neu48','neu49','neu50','neu51'].includes(x.set)&&!x.level.peak?(x.level.global32?.stage==='G'?'Tragweite offen':'Kein Durchbruch belegt'):x.level.global32?.review&&!x.level.peak?(x.level.global32.stage==='G'?'Tragweite offen':'Kein Durchbruch belegt'):!x.level.peak31||x.level.peak?'':x.level.global32?'Früher ausgewählt · nicht bestätigt':verdicts.ready?'Früher ausgewählt · Entscheidung fehlt':'Früher ausgewählt · Prüfung nicht geladen'
const proofLinks=(x,compact=false)=>(x.level.global32?.urls||[]).map((url,i,all)=>external(url,compact?'Beleg '+(i+1):(x.level.global32.ok?'Fachbeleg':'Quelle')+(all.length>1?' '+(i+1):'')+' · '+new URL(url).hostname.replace(/^www\./,''))).join('')
const picture60=x=>{if(x.nach63)return external(x.photo63,{"werk":"Werkansicht geprüft","detail":"Detailansicht geprüft","gruppe":"Gruppenaufnahme geprüft","vergleich":"Vergleichsabbildung"}[x.bild63]+(x.photo63.startsWith("https://coimages.sciencemuseumgroup.org.uk/")?" · Science Museum Group":""));if(x.nach62)return external(x.photo62,{"werk":"Werkansicht geprüft","detail":"Detailansicht geprüft","zubehoer":"Nur Umschlag geprüft","vergleich":"Vergleichsabbildung","modell":"Modellansicht","kontext":"Bild aus demselben Fundkontext"}[x.bild62]+(x.photo62.startsWith("https://coimages.sciencemuseumgroup.org.uk/")?" · Science Museum Group":""));if(x.nach61)return external(x.photo61,{"werk":"Werkansicht geprüft","detail":"Detailansicht geprüft","zubehoer":"Nur Zubehör oder Verpackung","vergleich":"Vergleichsabbildung"}[x.bild61]+(x.photo61.startsWith("https://coimages.sciencemuseumgroup.org.uk/")?" · Science Museum Group":""));if(!x.nach60)return "";const label={"werk":"Werkabbildung geprüft","modell":"Abbildung desselben Modells","vergleich":"Vergleichsabbildung","text":"Fachquellen geprüft · Bild offen"}[x.bild60];return x.photo60?external(x.photo60,label):"<small>"+esc(label)+"</small>"}
export function verdictBrief(x){
 if(x.level.wait42)return ''
 if(!x.neu60&&!x.nach60&&!x.neu59&&!x.pruefung59&&!x.neu58&&!x.pruefung58&&!x.level.peak31&&!x.level.peak&&!x.level.global32?.review&&!['neu41','neu46','neu47','neu48','neu49','neu50','neu51'].includes(x.set))return ''
 const d=x.level.global32,links=proofLinks(x,true)
 return `<div class="world-why${d?.ok?'':' former'}"><strong>${d?.ok?icon('crown',14)+'Warum Weltspitze?':esc(outcome(x))}</strong>${d?'<p title="'+esc(d.reason)+'">'+esc(d.reason)+'</p>':''}${links?'<div class="proof-links">'+picture60(x)+links+'</div>':''}</div>`
}
function evidence38(x){
 const r=x.level.global32?.review
 if(!r)return ''
 return `<div class="evidence38">
  <div><strong>${esc(r.pictureLabel)}</strong>${r.seen?'<p>'+esc(r.seen)+'</p>':''}</div>
  <div><strong>${esc(r.sourceLabel)}</strong>${r.fact?'<p>'+esc(r.fact)+'</p>':''}</div>
 </div>`
}
function verdict(x){
 const former=honours[x.level.peak31]?.[0],d=x.level.global32
 if(x.level.peer42&&d?.ok){
  const peer=esc(x.level.peer42)
  const groupName=x.level.round45?'Aufnahmen der Quellenprüfung':x.level.round44?'Neuaufnahmen der Nachprüfung':x.level.review43?'Zweite Erweiterung':'Erste Erweiterung'
  const place=x.level.peerId?`<a href="?objekt=${esc(x.level.peerId)}">${peer}</a>`:peer
  return `<section class="world-verdict" tabindex="-1" aria-labelledby="verdict-title">
   <p class="kicker">${groupName} · ${({T:'Technik',K:'Konzept',F:'Gestaltung'})[d.stage]}</p>
   <h3 id="verdict-title">${icon('crown',19)}Weltspitze</h3>
   <p><strong>Vergleichswerk</strong><br>${place}</p><p>${esc(d.reason)}</p>
   <div class="proof-links">${proofLinks(x)}</div>
  </section>`
 }
 if(x.level.round43&&d&&!d.ok){
  const peer=x.level.compare43
  return `<section class="world-verdict former" tabindex="-1" aria-labelledby="verdict-title">
   <p class="kicker">${x.level.round45?'Erneute Quellenprüfung':'Einzelprüfung'}</p>
   <h3 id="verdict-title">${esc(outcome(x))}</h3>
   ${peer?'<p><strong>Vergleich</strong><br>'+esc(peer)+'</p>':''}
   <p>${esc(d.reason)}</p>
   ${x.level.whole43?'<p><a href="?objekt='+encodeURIComponent(x.level.whole43)+'">Zum Gesamtwerk</a></p>':''}
   ${d.urls.length?'<div class="proof-links">'+picture60(x)+proofLinks(x)+'</div>':''}
  </section>`
 }
 if(x.level.wait42)return `<section class="world-verdict former"><strong>Vorschlag · Belege offen</strong><p>Die Sichtung legt einen näheren Vergleich nahe. Das Werk zählt vorerst nicht zur bestätigten Auswahl.</p></section>`
 if(x.set==='katalog41'||!former&&!d)return ''
 const links=proofLinks(x)
 if(d?.stage)return `<section class="world-verdict${d.ok?'':' former'}" tabindex="-1" aria-labelledby="verdict-title">
  <p class="kicker">Weltweiter Vergleich · ${d.ok?axisNames[d.stage]:'Tragweite'}</p>
  <h3 id="verdict-title">${d.ok?icon('crown',19)+'Weltspitze':d.stage==='G'?'Tragweite offen':'Kein Durchbruch belegt'}</h3>
  <p>${esc(d.reason)}</p>
  ${x.level.comparison46?'<p><strong>Vergleichswerk</strong><br>'+(x.level.pair47?'<a href="?objekt='+encodeURIComponent(x.level.pair47)+'">'+esc(x.level.comparison46)+'</a>':esc(x.level.comparison46))+'</p>':''}
  ${['neu48','neu49','neu50','neu51'].includes(x.set)&&x.level.pair47?'<p><a href="/kulturatlas/paare.html#'+encodeURIComponent(x.id)+'">Werke nebeneinander ↗</a></p>':''}
  ${evidence38(x)}
  ${broad(x)?'<small>Die Zeitspanne ist breit. Für ein bestimmtes Jahr reicht der Beleg nicht aus.</small>':''}
  ${links?'<div class="proof-links">'+picture60(x)+links+'</div>':''}
 </section>`
 return `<section class="world-verdict${d?.ok?'':' former'}" tabindex="-1" aria-labelledby="verdict-title">
  <p class="kicker">${'Strenge Prüfung'}</p>
  <h3 id="verdict-title">${d?.ok?icon('crown',19)+'Weltspitze':d?'Nicht als Weltspitze bestätigt':'Weltspitze ungeklärt'}</h3>
  <p class="verdict-claim">${d?.ok?'Nachgewiesen im internationalen Spitzenfeld desselben Fachs zur Entstehungszeit.':'Früher ausgewählt unter „'+esc(former)+'“. '+(d?'Der weltweite Rang dieser Leistung ist damit nicht nachgewiesen. Das wertet das Werk nicht ab.':verdicts.ready?'Eine Entscheidung der strengen Prüfung liegt für dieses Werk nicht vor.':'Die Entscheidung der strengen Prüfung konnte nicht geladen werden.')}</p>
  ${d?'<p>'+esc(d.reason)+'</p>':''}
  ${broad(x)?'<small>'+'Die Datierung umfasst '+fmt(dateWidth(x))+' Jahre. Ein genaues Entstehungsjahr ist damit nicht belegt.'+'</small>':''}
  ${links?'<div class="proof-links"><strong>'+(d.ok?'Zusätzliche Fachbelege':'Quellen zur Entscheidung')+'</strong>'+links+'</div>':''}
 </section>`
}
export const badge=(x,short=false)=>{
 const k=x.level.peak
 if(x.level.round43&&!x.level.peak)return '<span class="judgement">'+esc(outcome(x))+'</span>'
 if(x.level.wait42)return '<span class="judgement">Vorschlag · Belege offen</span>'
 return `<span class="judgement${k?' honour':''}" data-merit="${k||''}">${k?icon('crown',14)+'<span>'+(short?'':'Weltspitze · ')+peakName(x)+'</span>':kindName(x)}</span>`
}
const period=s=>span(yr(s.a),yr(s.b))
const none='Eine spätere Wirkung ist im Atlas bisher nicht geprüft.'
const gapText=(e,approximate)=>{
 const [a,b]=e.gap
 if(a<=0)return 'Die Datierungen überschneiden sich. Die Reihenfolge bleibt offen.'
 const range=a===b?fmt(a):fmt(a)+' bis '+fmt(b)
 return (approximate?'Ungefährer Abstand · ':'Abstand laut Datierung · ')+range+(b===1?' Jahr':' Jahre')
}
const detailsHref='https://biest.com/kulturatlas?objekt='


const terms={t:'Verfahren',b:'Konstruktion',f:'Form und Motiv',m:'Werkstoff',z:'Funktion',w:'Wissen und Schrift',s:'Anordnung'}
const pathwayNames={direkt:'Bezug belegt',tradition:'Gemeinsame Tradition',offen:'Verbindung offen',parallel:'Unabhängig entwickelt',gleichzeitig:'Zeitgleich beobachtet'}
const pastGroups={...terms,wege:'Bezug geprüft',direkt:'Bezug belegt'}
const matchesFeature=(x,k)=>k==='wege'?!!x.level.path:k==='direkt'?x.level.pathKind==='direkt':x.level.featureType===k
const pathwayButton=e=>e.path?`<button class="path-check" data-pair="${e.path}" title="Belege zum Verhältnis der beiden Werke öffnen">${icon('route',15)}${pathwayNames[e.pathKind]}${icon('arrow-right',14)}</button>`:''
export const priorView=s=>['vorher','tausend','typ','fern'].includes(s.source)
export const priorMatch=(x,s)=>!priorView(s)||s.source==='typ'||s.source==='fern'||((s.source==='tausend'?millennial(x):earlier(x))&&(!s.feature||matchesFeature(x,s.feature)))
const featureText=x=>terms[x.level.featureType]||''
export function configurePast(s,changed){
 const box=$('#precedents'),selector=$('#shared-feature'),reset=$('[data-previous="alle"]')
 selector.innerHTML='<option value="">Alle Merkmale</option>'+Object.entries(pastGroups).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')
 selector.onchange=()=>{s.feature=selector.value;changed()}
 box.onclick=e=>{
  const k=e.target.closest('[data-previous]')?.dataset.previous
  if(!k)return
  s.source=s.source===k?'alle':k
  if(s.source==='alle')s.feature=''
  $('#source').value=s.source
  changed()
 }
 return function updatePast(pool){
  if(s.source==='typ'||s.source==='fern'){box.hidden=true;return}
  const show=priorView(s)
  if(!show&&s.source!=='alle'){box.hidden=true;return}
  const a=pool.filter(x=>earlier(x)&&(!s.peak||qualifies(x,s))&&dated(x,s))
  const visible=s.feature&&show?a.filter(x=>matchesFeature(x,s.feature)):a
  box.hidden=!show&&!visible.length
  reset.hidden=$('#precedent-type').hidden=$('#prior-note').hidden=!show
  selector.value=s.feature
  for(const el of box.querySelectorAll('button:not(.quiet)')){
   const k=el.dataset.previous
   const n=k==='vorher'?visible.length:visible.filter(millennial).length
   el.querySelector('b').textContent=fmt(n)
   el.disabled=!n&&k!==s.source
   marked(el,s.source===k)
  }
  if(show){
   const pool=s.source==='tausend'?a.filter(millennial):a
   for(const opt of selector.options){
    const c=opt.value?pool.filter(x=>matchesFeature(x,opt.value)).length:pool.length
    const name=opt.value?pastGroups[opt.value]:'Alle Merkmale'
    opt.textContent=name+' ('+fmt(c)+')'
    opt.disabled=!!opt.value&&c===0&&opt.value!==s.feature
   }
  }
 }
}
export function juxtaposed(row,lookup){
 const x=lookup(row.id),e=x.level,y=lookup(e.other)
 const item=(o,prior)=>`<button data-open="${o.id}" class="past-thumb">
   <span class="thumb">${art(o)}</span>
   <span class="past-title"><span class="tiletime">${date(o)}</span><b>${esc(o.title)}</b>${place(o)}${o.caption?`<span class="depiction">Bild · ${esc(o.caption)}</span>`:''}${prior?'':badge(o,true)}</span>
  </button>`
 const gap=e.gap[0]
 return `<article class="paired" aria-label="${esc(e.feature26||e.feature)}">
   <div class="past-copy"><div class="past-context"><p class="kicker">${e.relation==='hinweis'?'Suchhinweis · unbestätigt':e.side26?'Ergänzender Vergleich · automatisch':e.method==='typ'?'Typvergleich · automatisch':featureText(x)}</p>${pathwayButton(e)}</div><h3>${esc(e.feature26||e.feature)}</h3></div>
   <div class="side-pair">${item(y,true)}${item(x,false)}</div>
   <button class="compare-two" data-duo="${y.id}" data-with="${x.id}" aria-label="${esc(y.title)} und ${esc(x.title)} vergleichen">
   <span>${e.gap[1]>gap?'Mindestens ':''}${fmt(gap)} ${gap===1?'Jahr':'Jahre'} früher${x.time==='Näherung'||y.time==='Näherung'?' *':''}</span>
   <b>Vergleichen ${icon('arrow-right',16)}</b></button></article>`
}

export function assessment(entries,find,review,links){
 const paths=new Map(links.map(d=>[d.key,d]))
 const outgoing=x=>(x.level.out||[]).map(k=>paths.get(k))
 const act=(x,d)=>x.level.effect||d?.effect||outgoing(x).map(r=>r.title).join(' · ')||none
 const fields=['Werk-ID','Art des Beitrags im Kurzvergleich','Spitze der Zeit','Spitzenkriterium','Begründung im Zeitvergleich','Vergleichswerk','Link zum Vergleichswerk','Beziehung im Zeitvergleich','Kleinster Abstand in Jahren','Größter Abstand in Jahren','Merkmal mindestens 1000 Jahre früher','Regionaler Status','Zusätzliche Nachweise zum Kurzvergleich','Spätere Wirkung im Kurzvergleich','Nachweise zur weiteren Verwendung','Gemeinsames Merkmal','Bereich des Merkmals','Region im erweiterten Vergleich','Region im engen Vergleich','Begründung zur Region','Quelle zur Region','Prüfung des Bezugs zum Vergleichswerk','Link zur Prüfung des Bezugs','Quellen zum Bezug der Werke','Spitzenauswahl · Gruppe','Nachprüfung · Ergebnis','Begründung vor Nachprüfung','Nachprüfung der Teilurteile','Grundlage des neuen Werkurteils','Bisheriges Teilurteil','Bild- und Quellenprüfung','Grundlage der Bild- und Quellenprüfung','Befund vor der Bildprüfung',...trailFields]
 function columns(x){
  const e=x.level,p=review.get(x),y=find(e.other)
  const prior=e.gap?.[0]>0
  return [x.id,kindName(x),['neu39','neu41','katalog41','neu46','neu47','neu48','neu49','neu50','neu51'].includes(x.set)?'Neuer Eintrag':e.peak31?'Ja':e.scope30==='grenze'?'Ohne Wertung':assessed(x)?'Nicht ausgewählt':limitedReview(x)?'Teilurteil':'Offen',honours[e.peak31]?.[0],rationale(x,p),y?.title,y?detailsHref+y.id:'',y?e.side26?'Ergänzender Merkmalsvergleich · automatisch':e.relation==='hinweis'?'Suchhinweis':earlier(x)?'Merkmal früher belegt':prior?'Älterer Vergleich':'Überschneidung':'',prior?e.gap[0]:'',prior?e.gap[1]:'',earlier(x)?millennial(x)?'Ja':'Nein':'',geography[e.geo],[...(e.sources||[]),...(e.source31?[e.source31]:[]),...(e.source32?[e.source32]:[])].map(t=>t[1]).join(' | '),act(x,p),outgoing(x).flatMap(r=>r.sources.map(t=>t[1])).join(' | '),e.feature26||e.feature,featureText(x),eligible(x)?areaOf(x):'',eligible(x,{direct:true})?areaOf(x):'',e.areaReason,e.areaSource,pathwayNames[e.pathKind],e.path?'https://biest.com/kulturatlas?ansicht=vergleich&thema=wege&fall='+e.path:'',paths.get(e.path)?.sources.map(t=>t[1]).join(' | '),e.peak31?(e.add31?'Neu aufgenommen':'Bisherige Auswahl'):'',e.scope30?(e.scope30==='bezug'?(x.model?'Vorlage belegt':'Merkmal belegt'):reviewStatus(x)):'',e.before30,e.scope31?(e.before31?'Neues Werkurteil':'Weiterhin Teilurteil'):'',basis31(x),e.before31,e.scope32?(e.before32?'Neues Werkurteil':'Weiterhin Teilurteil'):'',basis32(x),e.before32,...trailColumns(x)]
 }
 function postscript(x){
  const e=x.level,p=review.get(x),y=find(e.other),peer=e.peer28&&find(e.peer28)
  const paths=outgoing(x)
  const head=x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58?"Prüfumfang":e.peer42||e.round43?'Bisheriger Werkbefund':e.before32||e.before31?'Werkurteil':e.scope30==='grenze'?'Ohne Wertung':e.peak31?'Frühere Einordnung':limitedReview(x)?'Teilurteil':e.type==='o'?'Urteil offen':'Zeitvergleich'
  const connect=y?e.side26?'Ergänzender Merkmalsvergleich · automatisch':e.relation==='hinweis'?'Suchhinweis · unbestätigt':e.method==='typ'?'Älterer Typvergleich':earlier(x)?'Merkmal früher belegt':e.gap[0]>0?'Früheres Vergleichswerk':'Zeitlich überlappender Vergleich':''
  const location=x.unplaced?'Ohne gesicherten Ort. Nur in Chronik und Zeitreihe erfasst.':extended(x)?'Ergänzte Zuordnung für '+areaOf(x)+'. Kartenpunkt · '+x.where+'.':e.geo==='ort'?'Im Regionalvergleich am angegebenen Ort erfasst.':e.geo==='raum'?'Nur der Raum geht in den Regionalvergleich ein. Die genaue Werkstatt oder der Arbeitsort kann offen sein.':'Dieser Kartenpunkt dient der Orientierung und zählt im Regionalvergleich nicht mit.'
  const note=e.source32?[...(e.sources||[]),e.source32]:e.source31?[...(e.sources||[]),e.source31]:e.sources||[]
  return `<section class="study" tabindex="-1" aria-label="Einordnung zur eigenen Zeit">
   <div class="study-head"><h3>${head}</h3><button data-criteria class="quiet" title="Wie die Einordnung zustande kommt">${icon('info-circle',16)}Maßstäbe</button></div>
   <div class="study-verdict">${x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58?"":e.peak31?'<span class="judgement">Frühere Auswahl · '+honours[e.peak31][0]+'</span>'+(e.type!=='g'?'<span> · '+kindName(x)+'</span>':''):badge(x,true)+(assessed(x)?'<span> · Nicht in der früheren Spitzenauswahl</span>':'')}</div>
   ${x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58||x.note&&x.note===rationale(x,p)?'':'<p>'+esc(rationale(x,p))+'</p>'}
   ${e.peak31?'<small class="review-method">Diese Begründung stammt aus der früheren Auswahl. Sie belegt die Entscheidung der strengen Prüfung nicht.</small>':''}
   ${x.neu60||x.nach60||x.neu59||x.pruefung59||x.neu58||x.pruefung58?'<small class="review-method">'+(x.nach63?"Geprüft mit Museumskatalogen und ergänzenden Fachquellen. Die Bildangabe unterscheidet Werkansicht, Detail, Gruppenaufnahme und Vergleichsbild.":x.nach62?"Geprüft mit Museumskatalogen und ergänzenden Fachquellen. Die Bildangabe unterscheidet Werkansicht, Detail, Modell, Umschlag, Vergleich und Fundkontext.":x.nach61?"Geprüft anhand von Museumskatalogen und ergänzenden Quellen. Der Bildlink unterscheidet Werkansicht, Detail, Zubehör und Vergleichswerk.":x.nach60?"Vertiefter Werkvergleich anhand der angegebenen Quellen. Die Bildangabe zeigt, welches Motiv geprüft wurde.":x.pruefung59&&!x.level.peak?"Einzelprüfung anhand der Katalogdaten. Ein Vergleich nach Zeit, Typ oder Material belegt für sich keine direkte Entwicklungslinie.":x.einzeln58?"Einzelprüfung anhand der verlinkten Belege und des zeitlichen Vergleichs.":"Zeit und Merkmale zweier Katalogeinträge wurden abgeglichen. Dieser Vergleich enthält kein Rangurteil über das gesamte Werk.")+'</small>':e.scope26||e.add31?`<small class="review-method">${esc(processName(x))}${limitedReview(x)?' · Kein Rangurteil über das Gesamtwerk.':''}</small>`:e.method?`<small class="review-method">${e.recheck?'KI-Einzelbewertung nach den Museumskatalogen · Luna, gegengeprüft mit Astra 6.3.'+(e.featureType==='m'?' Der automatische Vergleich unten betrifft nur den Werkstoff.':''):x.addition==='sammlung23'?'Einzelbewertung nach dem verlinkten Museums- oder Ausstellungsbeleg.':x.addition?'Einzelbewertung anhand der verlinkten Fachliteratur und Fundberichte.':'Einzelprüfung anhand der Museumsangaben'}</small>`:''}
   ${e.dateConflict29?'<small class="review-method">'+esc(e.dateConflict29)+'</small>':e.redated29?'<small class="review-method">Datierung nach Katalog korrigiert · '+esc(x.original)+'</small>':''}
   ${e.before32||e.before31?`<details class="visual-prior"><summary>Bisheriges Teilurteil</summary><p>${esc(e.before32||e.before31)}</p></details>`:''}
   ${e.before30?`<details class="visual-prior"><summary>${e.add31?'Bisherige Einordnung':'Befund vor der Nachprüfung'}</summary><p>${esc(e.before30)}</p></details>`:''}
   ${detailTrail(x)}
   ${peer?`<div class="preceding visual-twin"><strong>Direkter Bildvergleich</strong><p>${esc(e.pairText28)}</p>
    <div><button data-related="${peer.id}">${art(peer)}<span><b>${esc(peer.title)}</b><small>${date(peer)} · ${esc(point(peer))}</small></span></button>
    <button class="match-btn" data-duo="${x.id}" data-with="${peer.id}" title="Beide Bilder nebeneinander" aria-label="Mit ${esc(peer.title)} vergleichen">${icon('scale',18)}<span>Vergleichen</span></button></div></div>`:''}
   ${e.previous28?`<details class="visual-prior"><summary>Was war vor der Bildprüfung offen?</summary><p>${esc(e.previous28)}</p></details>`:''}
   ${e.group28?`<small class="review-method">Kategorie nach Bildprüfung · ${esc(cat[e.group28].name)} → ${esc(cat[x.g].name)}</small>`:''}
   ${e.group27?`<small class="review-method">Katalogzuordnung korrigiert · ${esc(cat[e.group27].name)} → ${esc(cat[x.g].name)}</small>`:''}
   ${e.cohort26?`<div class="geo-evidence"><strong>Vergleichsgruppe · ${esc(e.cohort26[0])}</strong><p>${fmt(e.cohort26[1])} weitere Katalogeinträge derselben Sparte im Prüflos mit gleicher Bezeichnung. Davon ${fmt(e.cohort26[2])} sicher früher und ${fmt(e.cohort26[3])} mit überlappender Datierung. Die Bezeichnung kann sehr weit gefasst sein.</p></div>`:''}
   ${y?`<div class="preceding">
    <strong>${x.trail?'Bisheriger Vergleich · ':''}${connect}</strong>${e.feature?`<span class="common-feature">${esc(e.feature26||e.feature)}</span>`:''}
    <div><button data-related="${y.id}">${art(y)}<span><b>${esc(y.title)}</b><small>${date(y)} · ${esc(y.place)}</small></span></button>
    <button class="match-btn" data-duo="${x.id}" data-with="${y.id}" title="Beide Werke nebeneinander" aria-label="Mit ${esc(y.title)} vergleichen">${icon('scale',18)}<span>Vergleichen</span></button></div>
    <small>${gapText(e,x.time==='Näherung'||y.time==='Näherung')}${earlier(x)&&!e.path?'. Der Abstand allein belegt keine Übernahme.':''}</small>
    ${pathwayButton(e)}
   </div>`:x.model||x.wave||e.scope28?'':'<small>Für diese Frage fehlt ein passender Vergleich im Atlas.</small>'}
   <div class="study-effect"><strong>Spätere Wirkung</strong>
    ${e.effect||p||!paths.length?'<p>'+esc(act(x,p))+'</p>':''}
    ${paths.map(r=>`<button class="under" data-pair="${r.key}">${esc(r.title)}${icon('arrow-right',15)}</button>`).join('')}
   </div>
   <small class="study-geo">${icon('map-pin',15)}${esc(location)}</small>
   ${e.areaReason?`<div class="geo-evidence"><p>${esc(e.areaReason)}</p>${e.areaSource?external(e.areaSource,'Regionaler Bezug · '+new URL(e.areaSource).hostname.replace(/^www\./,'')):''}</div>`:''}
   ${note.length?`<div class="study-sources"><strong>Weitere Belege zum Vergleich</strong>${note.map(([k,u])=>external(u,k)).join('')}</div>`:''}
   ${p?`<button class="under" data-profile="${p.key}">Ausführliche Prüfung und Belege${icon('arrow-right',15)}</button>`:''}
   <button class="under small-sources" data-jump="sources">Zum Quellennachweis des Werks${icon('chevron-down',15)}</button>
  </section>`
 }
 return {fields,columns,postscript,verdict}
}

export function strictIntro(rows){
 const former=rows.filter(x=>x.level.peak31),confirmed=rows.filter(x=>x.level.peak&&!x.level.peer42),recent=rows.filter(x=>x.level.round37)
 const peers=rows.filter(x=>x.level.peer42),waiting=rows.filter(x=>x.level.wait42)
 const current=rows.filter(x=>x.level.round45),fresh=current.filter(x=>x.level.peak),openNow=current.filter(x=>x.level.wait42)
 const parts=current.filter(x=>x.level.whole43).length
 const wave=rows.filter(x=>x.set==='neu51'),leaders=wave.filter(x=>x.level.peak),prior=rows.filter(x=>x.set==='neu50'&&x.level.peak)
 const total=confirmed.length+peers.length
 const accepted=recent.filter(x=>x.level.peak&&!x.level.peer42),pending=recent.filter(x=>(x.level.old42||x.level.global32)?.stage==='G').length
 const loose=confirmed.filter(broad).length
 const latest=confirmed.filter(x=>x.set==='neu39')
 const additions=rows.filter(x=>x.set==='neu41'),catalogue=rows.filter(x=>x.set==='katalog41')
 const modernPeaks=additions.filter(x=>x.level.peak&&!x.level.peer42)
 const earlierCount=confirmed.length-accepted.length-latest.length-modernPeaks.length-leaders.length-prior.length
 const checked=recent.filter(x=>(x.level.old42||x.level.global32)?.review).map(x=>x.level.old42?{...x,level:{...x.level,global32:x.level.old42,peak:null}}:x),added=checked.filter(x=>x.level.peak)
 const im=checked.filter(x=>x.level.global32.review.img==='B').length
 const evidenceStats=k=>checked.filter(x=>x.level.global32.review.img===k).length
 const invent=checked.filter(x=>x.level.global32.review.kind==='m').length
 const incomplete=checked.filter(x=>x.level.global32.review.kind==='c').length
 if(!verdicts.ready)return '<p role="alert">Die Entscheidungen konnten nicht geladen werden.</p>'
 return `<p><strong>${fmt(confirmed.length+peers.length)} Werke</strong> gehören zur Weltspitze. Mehrere Werke derselben Zeit können eine vergleichbare Leistung erreichen. Das früheste Werk oder ein Rekord hat keinen Vorrang.</p>
 <p>Der <a href="/kulturatlas/paare.html?feld=neu51">Zeitvergleich von 1750 bis 2000</a> umfasst <a href="?bestand=neu51&amp;ansicht=chronik">${fmt(wave.length)} neue Werke</a> aus Industrie, Verkehr, Medizin, Kommunikation und Wissenschaft. <a href="?auswahl=spitze&amp;kriterium=gruppe51&amp;ansicht=chronik">${fmt(leaders.length)} erreichen die Spitzengruppe</a>. Die <a href="?auswahl=spitze&amp;kriterium=stand50&amp;ansicht=chronik">vorige Auswahl</a> umfasste ${fmt(total-leaders.length)} Spitzenwerke. Je nach Befund können beide Werke eines Paars, eines oder keines zur Weltspitze zählen. Die gezielte Auswahl ist keine repräsentative Stichprobe.</p>
 <p>Bei der Prüfung vergleichen wir zeitnahe Werke anhand einer konkreten Leistung. Die Quellen stützen die Sachangaben. Ob beide Werke zur Weltspitze ihrer Zeit gehören, ist ein redaktionelles Urteil. Mehrere Werke derselben Epoche können dazugehören. Bei den Neuaufnahmen zählen wir erkannte Teilansichten mit dem Gesamtwerk. Die Zahlen beziehen sich auf Katalogeinträge.</p>
 <h4>Was ergab die Nachprüfung?</h4>
 <p>Von <a href="?bestand=runde44&amp;ansicht=chronik">198 Einzelprüfungen</a> führten zunächst 60 zur Aufnahme, 66 zur Ablehnung und zwei Einträge wurden als Teile eines Paars gewertet.</p>
 <p>Für die <a href="?bestand=runde45&amp;ansicht=chronik">verbleibenden ${fmt(current.length)} Fälle</a> haben wir die Quellen erneut geprüft. ${fmt(fresh.length)} Werke zählen jetzt zur Spitzengruppe. Bei <a href="?bestand=ab45&amp;ansicht=chronik">${fmt(current.length-fresh.length-openNow.length-parts)} Werken</a> reichen die belegten Leistungen für die Aufnahme nicht aus. <a href="?bestand=pruefliste42&amp;ansicht=chronik">${fmt(waiting.length)} Vergleiche bleiben offen</a>. Die Begründung beim Werk benennt die jeweilige Lücke.</p>
 <p>Am Anfang stand eine Sichtung der Kurzbefunde zu 25.619 Werken durch Claude Opus 5.6. Von 1.690 ausgewählten Kandidaten wurden zunächst 461 geprüft und 319 aufgenommen. Dazu kam das Aquädukt von Zaghouan. Die <a href="?bestand=runde43&amp;ansicht=chronik">zweite Runde</a> brachte 1.050 weitere Aufnahmen. Aus beiden Runden blieben 198 Fälle für die vertiefte Prüfung. In der zweiten Runde zählten vier Teilansichten beim jeweiligen Gesamtwerk mit.</p>
<p>Im Grundbestand mit 24.419 Einträgen stieg die Zahl der Spitzenwerke von 554 auf 1.350. Die Gesamtzahl im Atlas enthält zusätzlich die spätere Erweiterung.</p> <h4>Wie entstand die bisherige Auswahl?</h4>
 <p>Vor der Erweiterung um moderne Werke waren <a href="?bestand=altbestand&amp;auswahl=spitze&amp;kriterium=stand41&amp;ansicht=chronik">298 von 24.419 Werken</a> bestätigt. Bei 21.198 war im weltweiten Vergleich nur eine gleichlautende Absage dokumentiert. Die neue Sichtung ergab darin 229 besonders aussichtsreiche Fälle. Diese 229 wurden einzeln geprüft. 118 kamen hinzu, 42 wurden abgelehnt, 69 blieben damals offen.</p>
 <p>Aus dem früheren Kreis von ${fmt(former.length)} Kandidaten blieben ${fmt(earlierCount)}. Weitere ${fmt(accepted.length)} folgten aus der Sichtung von ${fmt(recent.length)} Werken, ${fmt(latest.length)} aus der Ergänzung zu Wissen und Technik und ${fmt(modernPeaks.length)} aus den ${fmt(additions.length)} Einzelprüfungen der Moderne. Der ergänzende Katalog mit ${fmt(catalogue.length)} Werken basiert auf Wikidata und verlangt Artikel in deutscher und englischer Sprache. Diese Auswahl ist geografisch ungleich verteilt.</p>
<p>Entscheidend ist die konkrete Leistung. In Kunst, Musik und Literatur kann das ein neues Darstellungsverfahren sein, in der Philosophie ein Begriff oder eine Argumentationsform. Auch spätere Lösungen auf vergleichbarem Niveau zählen. Wir beurteilen jeweils die datierte Fassung.</p>
 <p>Vier Fragen leiten den Vergleich.</p>
  <ol class="strict-rules"><li><strong>Leistungsniveau</strong> Welche technische, gestalterische oder gedankliche Aufgabe löst das Werk auf oder nahe dem höchsten Niveau seiner Zeit?</li><li><strong>Konkreter internationaler Vergleich</strong> Welches führende Werk seiner Zeit löst eine vergleichbare Aufgabe? Wie nah kommt ihm das untersuchte Werk?</li><li><strong>Fachbeleg</strong> Eine Fachquelle, etwa von einem Museum oder einer Hochschule, belegt genau diese Leistung. Der bloße Nachweis des Objekts genügt nicht.</li><li><strong>Tragfähige Datierung</strong> Zeit und Zuschreibung sind so weit gesichert, wie der Rang davon abhängt.</li></ol>
 <p>Schönheit, Berühmtheit, kostbares Material, Größe ohne Vergleich, gute Erhaltung und spätere Wirkung genügen allein nicht. Für Regionen und Epochen gibt es keine Quoten. Verglichen werden einzelne Leistungen innerhalb eines Fachs. Eine Rangfolge von Kulturen lässt sich daraus nicht ableiten. Eine fehlende Bestätigung wertet das Werk nicht ab.</p>
 <h4>Was ergab die Einzelprüfung?</h4>
 <p>Die erste Sichtung durch Claude Opus 5.6 und die Gegenprüfung mit Astra 6.3 führten nach 276 vertieften Vergleichen zu 37 Aufnahmen. Anschließend wurden <a href="?bestand=bild38&amp;ansicht=chronik">alle ${fmt(checked.length)} damals offenen Einträge</a> einzeln anhand der verfügbaren Abbildungen und Quellen geprüft. Davon wurden <a href="?auswahl=spitze&amp;kriterium=pruefung38">${fmt(added.length)} weitere Werke bestätigt</a>. <a href="?bestand=offen38&amp;ansicht=chronik">${fmt(pending)} Fälle bleiben offen</a>. Bei ${fmt(checked.length-pending-added.length)} ist kein Durchbruch belegt.</p>
 <p>Für ${fmt(invent)} Museumsobjekte wurden die originalen Inventardaten aus Cleveland und dem Metropolitan Museum abgeglichen. Für ${fmt(im)} Fälle liegen Werkansichten vor. Bei ${fmt(evidenceStats('D'))} weiteren Fällen wurden Text- oder Notenbelege abgebildet. In ${fmt(evidenceStats('U'))} Fällen zeigt das Bild nur den Kontext oder eine spätere Darstellung. ${fmt(evidenceStats('X'))} Abbildungen fehlen. In einem Fall widerspricht das Bild dem Inventar. Bei Texten, Musik und philosophischen Argumenten kann die Originalfassung aussagekräftiger sein als eine Abbildung. Ein Porträt, ein späterer Nachbau oder eine Gesamtansicht belegt keine Einzelheit am Original. Bei ${fmt(incomplete)} Fällen liegen nur indirekte Quellen vor. Die Prüfung umfasst Katalogdaten, Forschungsberichte, Editionen und Digitalisate. Bild und Quellenlage stehen beim jeweiligen Werk.</p>
 <p>Die KI-gestützten Urteile können sich mit der Quellenlage ändern.</p>
 ${confirmed.length?'<p>Im Zeitverlauf verzerren weite Datierungen das Bild. '+fmt(loose)+' der '+fmt(confirmed.length)+' bestätigten Werke '+(loose===1?'hat':'haben')+' eine Datierungsspanne von mehr als '+fmt(wideFrom)+' Jahren und '+(loose===1?'erscheint':'erscheinen')+' deshalb in vielen Zeitfenstern. Ein Treffer beim Jahr 500 ist kein Beleg genau für dieses Jahr. Mit „Ganz im Fenster“ zählt nur, was vollständig im gewählten Zeitraum liegt.</p>':''}`
}
export function standards(rows){
 const peaks=rows.filter(x=>x.level.peak)
 const total=fmt(rows.length),n=fmt(peaks.length)
 const analogue=fmt(rows.filter(millennial).length)
 return `<p>Der Atlas enthält ${total} Einträge. ${fmt(rows.filter(assessed).length)} haben ein Werkurteil. Für ${fmt(rows.filter(limitedReview).length)} liegt ein Teilurteil zu Form, Technik, Material oder Vorlage vor. Bei ${fmt(rows.filter(undecided).length)} verzichten wir nach Prüfung auf eine Wertung. Im Gesamtbestand stehen ${n} Werke unter „Weltspitze“. Ein älteres Vergleichsstück schließt eine besondere Neuleistung in einem anderen Aspekt nicht aus.</p>
 <p>Der Schieber zählt Einträge. Teile eines größeren Werks können eigene Einträge haben. Die Kartenorte umfassen auch Fundorte, Aufführungen oder Verlagsorte. Für einen regionalen Vergleich gelten engere Kriterien. Besonders nach 1800 ist der Bestand lückenhaft.</p>
 <p>Die vier Gruppen ordnen die bestätigten Leistungen ein. Gestalterische und philosophische Durchbrüche stehen unter „Gestaltung oder Argument“. Die neuen Aufnahmen lassen sich zusätzlich nach Technik, Gestaltung und Konzepten filtern.</p>
 <div class="standards-grid">${Object.entries(honours).map(([k,[name,why]])=>`<div data-merit="${k}"><strong>${name} <span>${fmt(peaks.filter(x=>x.level.peak===k).length)}</span></strong><p>${why}</p></div>`).join('')}</div>
 <p>Bei den 3.300 Museumsobjekten der Erweiterung unterscheiden wir Einzelprüfungen und automatische Vergleiche der Katalogangaben. Für 1.389 zuvor offene Werke wurde eine KI-Einzelbewertung mit einem zweiten Modell überprüft. In die frühere Spitzenauswahl kamen nur einzeln geprüfte Werke. Die Prüfung ist noch ungleich verteilt. Aus der Anzahl der Werke unter „Weltspitze“ lässt sich deshalb keine Rangfolge der Kulturen ableiten.</p>
 <p>Unter <a href="?bestand=spitze31">Frühere Auswahl</a> bleiben die früheren Kandidaten zugänglich. <a href="?bestand=neu37&amp;ansicht=chronik">Aufnahmen der damaligen Runde ansehen</a></p>
 <p>Wir vergleichen die konkrete Aufgabe mit Werken aus derselben oder einer früheren Zeit. Eine Stufenplattform kann auf einer alten Bauform beruhen, während ihre Wasserführung eine eigene technische Prüfung verdient. Ein bekanntes Prinzip schließt eine herausragende Ausführung also nicht aus. Ein großer Aufwand allein genügt dafür ebenso wenig wie ein späterer Ruhm.</p>
 <p>„Technik und Wissen“ verbindet die ersten drei Kriterien. Die engere Auswahl „Messwerte und neue Ansätze“ umfasst die ersten beiden. Keine der Gruppen verlangt, dass das Werk das allererste seiner Art war. Unter „Alle Bestände“ zeigt „Mind. 1.000 Jahre früher“ ${analogue} Fälle, in denen ein vergleichbares Merkmal schon mindestens ein Jahrtausend früher belegt ist. Dafür vergleichen wir das Ende der älteren Datierung mit dem Anfang der jüngeren. Bei Angaben mit „um“ gilt der eingetragene Näherungswert. Ähnlichkeit beweist keinen Wissenstransfer. Bei ${fmt(rows.filter(x=>earlier(x)&&x.level.path).length)} der insgesamt ${fmt(rows.filter(earlier).length)} älteren Parallelen untersuchen wir zusätzlich, wie die Werke miteinander verbunden sind. Mit „Bezug belegt“ findest du gezielt die dokumentierten Verbindungen.</p>
 <h4>Was die Karte zählt</h4>
 <p>Jeder Eintrag zählt einmal in seinem Hauptbereich. Für den Regionalvergleich verwenden wir Bauorte, Entstehungsorte und zuordenbare Wirkungsräume. Das ist bei ${fmt(peaks.filter(x=>eligible(x,{direct:true})).length)} der ${n} bestätigten Werke schon anhand des Ortsbezugs möglich.</p>
 <p>Bei weiteren ${fmt(peaks.filter(extended).length)} bestätigten Werken lässt sich der größere Raum aus dem Werkzusammenhang und den Quellen begründen. „Ergänzte Regionen einbeziehen“ schaltet diese Fälle zu oder ab. So zählt ein in Boston entstandener und in London gedruckter Gedichtband in der regionalen Auswertung zu Nordamerika. Unter „Orte“ bleibt sein Druckort zu sehen. Bei ${fmt(peaks.filter(x=>!eligible(x)).length)} bestätigten Werken bleibt der Raum offen. Der Regionsfilter folgt dem Raum, der Länderfilter dem Kartenpunkt.</p>
 <p>Die dunklen Balken zählen Werke, deren gesamte eingetragene Datierung im Zeitfenster liegt. Schraffierte Abschnitte ergänzen überlappende Zeitspannen. „Ort &amp; Zeit eingrenzen“ zeigt auf der Karte nur die erste Gruppe. Ungefähre Jahreszahlen bleiben Näherungen. Die Datierung kann auch eine Überlieferung, einen Druck oder die erste Aufführung betreffen. Das angesetzte Ereignis steht im jeweiligen Eintrag. Messreihen verwenden ihr jeweiliges Bezugsjahr.</p>
 <p>Der Schalter für ungefähre Datierungen gilt für Karte, Chronik und Auswertung. Er blendet alle ausdrücklich mit „um“ markierten Datierungen ein oder aus. Auch die übrigen Angaben können unsicher sein. In der Bereichstabelle weisen wir darauf hin, wenn sich die Region mit den meisten Belegen durch das Weglassen von „um“-Angaben oder die Einbeziehung längerer Zeitspannen ändert.</p>
 <p>„Orte“ bündelt nahe Kartenpunkte. Dabei kann ein Kreis mehrere Regionen umfassen. „Regionen“ zeigt die Summen an festen Positionen, unabhängig von den Abständen zwischen den Orten. Sind im Bestand mindestens zwei Regionen für den Vergleich vertreten, markiert Rot die höchste Anzahl. Bei Gleichstand sind mehrere Werte rot. Mit einem Plus gekennzeichnete Datierungen überlappen das Zeitfenster nur teilweise.</p>
 <p>Unter „Schwerpunkte“ zeigt jedes Feld die Region mit den meisten Belegen zu einem Bereich und Zeitabschnitt. Die Zahl gehört zur jeweiligen Region. Bei einem geteilten Höchstwert nennt das Gleichheitszeichen die Zahl der beteiligten Regionen. Eine neutrale Zelle mit Kürzel steht für eine allein vertretene Region. Alle Zahlen lassen sich bis zum Werk zurückverfolgen.</p>
 <p>Die Regionen sind unterschiedlich groß und ungleich dokumentiert. Die meisten Belege im Atlas können auf dichte Überlieferung oder Schwerpunkte der Sammlung zurückgehen. Eine leere Zelle lässt offen, was andernorts geleistet wurde.</p>`
}

const marked=(button,t)=>button.setAttribute('aria-pressed',String(t))
const closeMarkup=`<button class="toolbtn" type="button" data-close title="Schließen" aria-label="Schließen">${icon('x')}</button>`
const displayReg=r=>r.replace('Afrika südlich der Sahara','Subsahara-Afrika')
const regionOrder=(rows,include,all)=>[...new Set(all.map(areaOf))].map(reg=>{
 const total=all.filter(x=>areaOf(x)===reg)
 const works=rows.filter(x=>areaOf(x)===reg)
 const core=works.filter(include)
 return {reg,total,works,core,n:core.length}
}).sort((a,b)=>b.n-a.n||b.works.length-a.works.length||a.reg.localeCompare(b.reg,'de'))
const subjects=(s)=>categories.filter(k=>!s.g.size||s.g.has(k))
const showPeriod=s=>period(s)+(s.topic.startsWith('messung-')?' · Bezugsjahr':'')
const inTime=(x,s)=>within(x,s)?x.time==='Näherung'&&!x.ms?'Näherung im Fenster':'Im Zeitfenster':'Überlappt das Zeitfenster'
const writing=(x,s)=>!eligible(x,s)?x.where+(extended(x)?' · Ergänzung ausgeblendet':' · kein regionaler Beleg'):inTime(x,s)+(extended(x)?' · Ergänzte Region '+areaOf(x):x.level.geo==='raum'?' · Region zugeordnet':'')
const titleFor=(s)=>s.g.size?subjects(s).map(g=>cat[g].label).join(', '):'Alle Bereiche'
const shortCat=k=>({F:'Waffen',A:'Weitere Kunst'}[k]||cat[k].label)

// A comparison changes only with an explicit choice. These notes test two
// alternative boundaries against the same works without reclassifying any.
const approximate=x=>!x.ms&&x.time==='Näherung'
const noCirca=s=>s.dating.endsWith('ohne')
const bounded=s=>s.dating==='innen'||s.dating==='innen-ohne'
const dateCaption=s=>s.topic.startsWith('messung-')?'Bezugsjahr':$('#date-kind').selectedOptions[0].textContent
function sensitivity(baseline,selected,s,register){
 const enough=rows=>new Set(rows.map(areaOf)).size>1
 const whole=x=>within(x,s)
 const keep=x=>!approximate(x)
 const leaders=(base,rows)=>{
  if(!rows.length||!enough(base))return {key:'',name:'',best:0}
  const by=new Map()
  for(const x of rows)by.set(areaOf(x),(by.get(areaOf(x))||0)+1)
  const best=Math.max(...by.values())
  const top=[...by.keys()].filter(k=>by.get(k)===best).sort()
  return {key:top.join('|'),name:top.length>3?fmt(top.length)+' Regionen':top.map(displayReg).join(' und '),n:top.length,best}
 }
 const order=x=>x.n===1?`kommen die meisten Belege aus ${esc(x.name)} (${fmt(x.best)})`:`haben ${esc(x.name)} gleich viele Belege (je ${fmt(x.best)})`
 const info=[]
 const base=s.loose?baseline:baseline.filter(whole),shown=s.loose?selected:selected.filter(whole)
 const main=leaders(base,shown)
 if(!main.key&&!selected.length)return ''
 if(!noCirca(s)&&shown.some(approximate)&&main.key){
  const reduced=shown.filter(keep),data=base.filter(keep),alternative=leaders(data,reduced)
  const amount=shown.length-reduced.length
  const scope=amount===1?'Ohne einen mit „um“ datierten Eintrag':'Ohne die '+fmt(amount)+' mit „um“ datierten Einträge'
  if(alternative.key&&alternative.key!==main.key){
   info.push(`<button data-toggle-circa>${scope}</button> ${order(alternative)}.`)
  }else if(!reduced.length){
   info.push(`<button ${register('counted-circa','Mit „um“ datiert',shown)}>${amount===1?'Der einzige Beleg ist':'Alle '+fmt(amount)+' Belege sind'} mit „um“ datiert.</button>`)
  }else if(!enough(data)){
   info.push(`<button data-toggle-circa>${scope}</button> bleibt nur eine Region im Vergleich.`)
  }
 }
 if(selected.some(x=>!whole(x))){
  const alt=leaders(s.loose?baseline.filter(whole):baseline,s.loose?selected.filter(whole):selected)
  if(alt.key&&alt.key!==main.key){
   const label=s.loose?'Nur mit Datierungen ganz im Fenster':'Mit allen zeitlichen Überschneidungen'
   info.push(`<button data-widen>${label}</button> ${order(alt)}.`)
  }else if(s.loose&&main.key&&!alt.key&&!selected.some(whole)){
   info.push('Alle ausgewählten Datierungen reichen über die Grenzen dieses Zeitfensters hinaus.')
  }
 }
 return info.length?`<span class="recheck">${info.join(' ')}</span>`:''
}

export function dated(x,s){
 if(x.timeOpen)return s.a===lo&&s.b===hi&&s.dating==='alle'
 if(s.dating==='alle'||s.dating==='ohne')return x.from<=s.b&&x.to>=s.a
 if(bounded(s))return within(x,s)
 const date=s.dating==='ende'?x.to:at(x)
 return date>=s.a&&date<=s.b
}

// Work in continuous ordinals. The next interval after -1 v. Chr. starts at 1 n. Chr.
export function timeSlices(s){
 const spanSize=s.b-s.a+1
 const slots=[]
 if(s.periods==='auto'&&spanSize<=1500&&s.walk==='fenster'){
  const first=Math.max(-7,-Math.floor((s.a-lo)/spanSize))
  const last=Math.min(first+14,Math.floor((hi-s.b)/spanSize))
  for(let i=Math.max(last-14,-Math.floor((s.a-lo)/spanSize));i<=last;i++){
   slots.push({a:s.a+i*spanSize,b:s.b+i*spanSize})
  }
 }else{
  const w=s.periods==='auto'?(s.a>=1?100:s.a>=-2999?300:1000):Number(s.periods)
  const start=w===100?1:w===300?-2999:lo
  for(let a=start;a<=hi;a+=w)slots.push({a,b:Math.min(hi,a+w-1)})
 }
 return slots.map(t=>({...s,...t}))
}
function evolution(source,s){
 const spans=timeSlices(s),base=source.filter(x=>eligible(x,s)&&(!s.peak||!!x.level.global32))
 const slots=spans.map(t=>{
  const pool=base.filter(x=>dated(x,t))
  const scope=s.loose?pool:pool.filter(x=>within(x,t))
  const hits=s.peak?scope.filter(x=>qualifies(x,s)):scope
  const byRegion=new Map()
  for(const x of scope){
   const cell=byRegion.get(areaOf(x))||{count:0,works:[]}
   cell.count++
   if(!s.peak||qualifies(x,s))cell.works.push(x)
   byRegion.set(areaOf(x),cell)
  }
  const max=Math.max(0,...[...byRegion.values()].map(v=>v.works.length))
  const high=byRegion.size<2?[]:[...byRegion].filter(([_,v])=>max&&v.works.length===max).map(([name])=>name)
  return {t,scope,hits,byRegion,max,high}
 })
 const allReg=[...new Set(base.map(areaOf))]
 const groups=allReg.map(reg=>{
  const cells=slots.map(d=>d.byRegion.get(reg)||{count:0,works:[]})
  const size=new Set(cells.flatMap(d=>d.works.map(x=>x.id))).size
  return {reg,cells,size}
 }).sort((a,b)=>b.size-a.size||a.reg.localeCompare(b.reg,'de'))
 return {groups,slots}
}
function exportPeriods(grid,s){
 const header=['Von','Bis','Auswahl','Zeitspannen','Region','Bereiche',s.peak?'Regionale Werke mit einer Entscheidung zur Weltspitze':'Regionale Werke im Bestand','Davon in der Auswahl','Höchste Anzahl','Gleichstand','Werk-IDs','Raumbezug','Davon ergänzt','Datierungsfilter','Davon mit „um“ datiert']
 const lines=grid.slots.flatMap(({t,high},i)=>grid.groups.map(({reg,cells})=>{
  const cell=cells[i]
  return [yr(t.a),yr(t.b),s.peak?criterionName(s.criterion):'Alle Werke',s.loose?'Auch Überlappungen':'Ganz im Zeitfenster',reg,titleFor(s),cell.count,cell.works.length,high.includes(reg)?'Ja':'',high.includes(reg)&&high.length>1?'Ja':'',cell.works.map(x=>x.id).join(' | '),s.direct?'Eng':'Mit Ergänzungen',cell.works.filter(extended).length,dateCaption(s),cell.works.filter(approximate).length]
 }))
 download('Kulturatlas-Zeitverlauf.csv',[header,...lines])
}
// One cell per field and time interval. The pool before the merit filter
// is kept so that a single represented region is never declared a winner.
const palette={
 'Europa':['EUR','#245655'],'Nordafrika':['NAF','#945616'],'Afrika südlich der Sahara':['SSA','#903e68'],
 'West- & Zentralasien':['WZA','#6a5296'],'Südasien':['SAS','#8f421f'],'Ostasien':['OAS','#a63228'],'Südostasien':['SOA','#526823'],
 'Nordamerika':['NAM','#23658a'],'Mittelamerika & Karibik':['MAK','#6d522e'],'Südamerika':['SAM','#4556a3'],'Ozeanien':['OZE','#006c79'],'Antarktis':['ANT','#40758d'],'Antarctica':['ANT','#40758d']
}
function distribution(d,k){
 const pool=d.scope.filter(x=>x.g===k),hits=d.hits.filter(x=>x.g===k)
 const totals=new Map()
 for(const x of pool){
  const reg=areaOf(x)
  if(!totals.has(reg))totals.set(reg,{reg,all:0,n:0})
  totals.get(reg).all++
 }
 for(const x of hits)totals.get(areaOf(x)).n++
 const rows=[...totals.values()].sort((a,b)=>b.n-a.n||a.reg.localeCompare(b.reg,'de'))
 const best=rows[0]?.n||0
 const top=best&&rows.length>1?rows.filter(v=>v.n===best):[]
 return {t:d.t,k,rows,best,pool,hits,top}
}
function highlights(grid,s){
 return subjects(s).map(k=>({k,cells:grid.slots.map(slot=>distribution(slot,k))}))
}
const conclusion=d=>!d.rows.length?'Kein Werk im Bestand':!d.best?'Kein Treffer für das gewählte Kriterium':!d.top.length?'Nur eine Region im Bestand':d.top.length>1?'Gleichstand':'Die meisten Belege'
function shortReading(d,s){
 const start=cat[d.k].label+' · '+period(d.t)+' · '
 const title=conclusion(d)+' · '
 const report=d.rows.map(r=>r.reg+' '+fmt(r.n)+(s.peak?' von '+fmt(r.all):'')).join(', ')
 return start+title+report
}
function exportHighlights(grid,s){
 const header=['Von','Bis','Bereich','Auswahl','Zeitspannen','Raumbezug','Vergleich','Regionen im Bestand','Werke im Bestand','Werke in der Auswahl','Regionen mit Höchstwert','Höchstwert je Region','Anzahl je Region (Auswahl von Bestand)','Werk-IDs der Auswahl','Werk-IDs im Bestand','Datierungsfilter','Davon mit „um“ datiert']
 const lines=highlights(grid,s).flatMap(({k,cells})=>cells.map(d=>[
  yr(d.t.a),yr(d.t.b),cat[k].label,s.peak?criterionName(s.criterion):'Alle Werke',s.loose?'Auch Überlappungen':'Ganz im Zeitfenster',s.direct?'Eng':'Mit Ergänzungen',conclusion(d),
  d.rows.length,d.pool.length,d.hits.length,d.top.map(r=>r.reg).join(' | '),d.top.length?d.best:'',
  d.rows.map(r=>r.reg+' '+r.n+' von '+r.all).join(' | '),d.hits.map(x=>x.id).join(' | '),d.pool.map(x=>x.id).join(' | '),dateCaption(s),d.hits.filter(approximate).length]))
 download('Kulturatlas-Schwerpunkte.csv',[header,...lines])
}
function drawHighlights(grid,s,register,table,legend,reading,words){
 const rows=highlights(grid,s),cells=rows.flatMap(r=>r.cells),rated=cells.filter(d=>d.top.length)
 const comparable=rated.length,shared=rated.filter(d=>d.top.length>1).length
 const solo=cells.filter(d=>d.rows.length===1&&d.best).length
 const relevant=new Set(cells.flatMap(d=>d.rows.map(c=>c.reg)))
 const badges=Object.entries(palette).filter(([reg])=>relevant.has(reg)).map(([reg,[code,color]])=>`<span><b style="--area:${color}">${code}</b>${esc(displayReg(reg))}</span>`).join('')
 const lead=s.peak?'bestätigte Werke':'Werke'
 const leadCount=s.peak?'Zahl der bestätigten Werke':'Zahl der Werke'
 const note=`Je Feld zählt die ${leadCount} eines Bereichs im selben Zeitabschnitt. Die Zahl beim Kürzel gilt für diese Region. ${s.loose?'Datierungen können in mehrere Abschnitte fallen.':'Die gesamte Datierung muss in einen Abschnitt passen.'}${s.direct?' Ergänzte Regionen sind ausgeblendet.':''} Klick auf ein Feld öffnet die einzelnen Werke und die Verteilung auf alle vertretenen Regionen. Die Häufigkeit in der Auswahl hängt auch von der Überlieferung ab.`
 const sentence=comparable?`In <strong>${comparable===1?'einem Feld':fmt(comparable)+' Feldern'}</strong> gibt es Treffer und mindestens zwei Regionen im Bestand.${shared?' In '+(shared===1?'einem':fmt(shared))+' davon liegen mehrere Regionen gleichauf.':''}`:solo?'Für jedes Feld mit Treffern ist nur eine Region im Bestand vertreten.':cells.some(d=>d.pool.length)?'Für diese Abschnitte gibt es zum gewählten Kriterium kein bestätigtes Werk.':'Für diese Abschnitte gibt es keine regional zuordenbaren Werke im Bestand.'
 reading.innerHTML=`${sentence} <span>${grid.slots.length} Zeitabschnitte mit ${words}.</span>`
 legend.innerHTML=`<div class="area-legend">${badges}</div>
  <div class="lead-legend"><span><i class="lead-sample"></i> Meiste ${lead}</span><span><i class="lead-sample pale"></i> Einzelnachweis</span><span><i class="lead-sample even">=</i> Gleichstand</span><span><i class="lead-sample alone"></i> Nur eine Region vertreten</span>${s.peak?'<span>· &nbsp; Kein bestätigtes Werk</span>':''}<span>– &nbsp; Kein Werk im Bestand</span></div>`
 $('#land-note').textContent=note
 table.setAttribute('aria-label','Regionen mit den meisten Belegen je Bereich und Zeitabschnitt')
 function cell(d,i,j){
  if(!d.pool.length)return '<td class="absent">–</td>'
  const one=d.rows[0],refs=d.top.length?d.top:[one]
  const [code,colour]=palette[one.reg]
  const tied=refs.length>1,empty=!d.best,alone=!d.top.length
  const cls=empty?'empty':alone?'alone':tied?'even':d.best===1?'pale':'strong'
  const title=empty?'·':tied?'= '+refs.length:code
  const score=empty?'':(tied?'je ':'')+fmt(d.best)
  const hint=shortReading(d,s)
  return `<td><button class="focus-cell ${cls}" style="--area:${colour}" aria-label="${esc(hint)}" title="${esc(hint)}" ${register('lead'+i+'-'+j,cat[d.k].label,empty?d.pool:d.hits,d.t,d)}>
   <span>${title}</span>${score?`<small>${score}</small>`:''}</button></td>`
 }
 return rows.map(({k,cells},i)=>`<tr><th scope="row"><button title="Zeitverlauf für ${esc(cat[k].label)}" data-subject="${k}" style="--cat:${cat[k].color}">${icon(cat[k].icon,16)}${esc(shortCat(k))}</button></th>${cells.map((d,j)=>cell(d,i,j)).join('')}</tr>`).join('')
}
function summaryPanel(d,view,switchTo,showAll){
 const status=conclusion(d)
 const scope=view.peak?'Weltspitze':'Werke'
 const high=d.top.map(r=>r.reg)
 const chart=d.rows.map(({reg,all,n})=>{
  const [code,color]=palette[reg]
  return `<li class="${high.includes(reg)?'first-place':''}" style="--area:${color}">
   <span><b>${code}</b> ${esc(displayReg(reg))}</span><span class="rank-line"><i style="width:${100*n/Math.max(1,d.best)}%"></i></span>
   <span>${fmt(n)}${view.peak?' <small>von '+fmt(all)+'</small>':''}</span></li>`
 }).join('')
 return `<section class="summary-choice"><h3>${status}${high.length?' · '+esc(high.map(displayReg).join(', ')):''}</h3>
   <p>${view.peak?count(d.pool.length)+' · davon '+fmt(d.hits.length)+' bestätigt':count(d.pool.length)} · ${fmt(d.rows.length)} ${d.rows.length===1?'Region':'Regionen'} im Bestand</p>
   <ul aria-label="${scope} nach Region">${chart}</ul>
   ${view.peak&&d.hits.length&&d.hits.length!==d.pool.length?`<button class="under" data-moreproof="${switchTo}">${showAll?'Nur bestätigte Werke ('+fmt(d.hits.length)+')':'Gesamten Bestand ansehen ('+fmt(d.pool.length)+')'}${icon('switch-horizontal',16)}</button>`:''}
   </section>`
}

function drawPeriods(grid,s,register,table,legend,reading){
 const {groups,slots}=grid
 const start=slots[0].t,last=slots.at(-1).t
 const w=start.b-start.a+1
 const partial=last.b-last.a+1!==w
 const chosen=slots.findIndex(d=>d.t.a===s.a&&d.t.b===s.b)
 const distinct=new Set(slots.flatMap(d=>d.hits.map(x=>x.id))).size
 const n=slots.filter(d=>d.hits.length).length
 const haveTies=slots.filter(d=>d.high.length>1).length
 const words=w===1?'je einem Jahr':'je '+fmt(w)+' Jahren'
 const summary=s.peak?'bestätigte Werke':'Werke'
 $('#land-period').textContent=span(yr(start.a),yr(last.b))+' · '+(s.peak?criterionName(s.criterion):'Alle Werke')+' · '+titleFor(s)
 $('#land-save').disabled=!groups.length
 reading.innerHTML=`<strong>${slots.length} Abschnitte</strong> mit ${words}${partial?' (zuletzt '+fmt(last.b-last.a+1)+' Jahre)':''}. ${n?'In '+n+' davon gibt es passende Belege'+(haveTies?', in '+haveTies+' einen Gleichstand':'')+'.':'Für diesen Zeitraum gibt es keine passenden Belege.'} ${s.loose?'Überlappende Datierungen können in mehreren Spalten vorkommen.':'Die gesamte Datierung muss in einen Abschnitt passen.'}`
 $('#land-note').textContent='Jede Spalte vergleicht Regionen im selben Zeitabschnitt. Die Summen unter der Tabelle zählen '+summary+' pro Abschnitt. '+(s.peak?'Die Zeile „Bestand“ zählt die regional und zeitlich passenden Werke mit einer Entscheidung zur Weltspitze. ':'')+'Im Verlauf sind '+fmt(distinct)+' verschiedene Werke in der Auswahl. Die Überlieferung ist regional ungleich.'+(s.dating==='alle'||s.dating==='innen'?'':' Der gewählte Zeitbezug gilt auch hier.')
 legend.innerHTML=`<span><i class="lead-block"></i> Höchste Zahl im Abschnitt</span>${s.peak?'<span>· &nbsp; Kein bestätigtes Werk</span>':''}<span>– &nbsp; Kein Werk im Bestand</span><span>Höchstwerte ab zwei Regionen im Bestand</span><span>Jahre öffnen die Karte, Zahlen die Werke</span>`
 table.setAttribute('aria-label','Anzahl der Werke nach Region und Zeitabschnitt')
 table.classList.remove('all-comparison')
 if(!groups.length){table.innerHTML='';return}
 function head({t},i){
  const first=yr(t.a),last=yr(t.b)
  const label=first===last?year(first):Math.sign(first)===Math.sign(last)?Math.abs(first)+'<br>'+Math.abs(last):year(first)+'<br>'+year(last,true)
  const name=period(t)+' auf der Karte anzeigen'
  return `<th scope="col" class="epoch-head${i===chosen?' current-period':''}"><button data-window="${t.a},${t.b}" title="${esc(name)}" aria-label="${esc(name)}" ${i===chosen?'aria-current="true"':''}>${label}</button></th>`
 }
 function cell(r,i,c,j){
  const {t,max,high}=slots[j]
  const n=c.works.length
  const name=period(t)+' · '+r.reg+' · '+fmt(n)+(s.peak?' von '+fmt(c.count):'')+(high.includes(r.reg)?high.length>1?' · Höchstwert, geteilt':' · Höchstwert':'')
  if(!n)return `<td class="absent" title="${esc(name)}" aria-label="${esc(name)}">${c.count?'·':'–'}</td>`
  return `<td><button class="heat${high.includes(r.reg)?' best':''}" style="--strength:${Math.round(11+45*n/max)}%" title="${esc(name)}" aria-label="${esc(name)}" ${register('epoch'+i+'-'+j,r.reg,c.works,t)}>${fmt(n)}</button></td>`
 }
 const epochs=[]
 for(const {t}of slots){
  const era=t.b<=0?'v. Chr.':t.a>0?'n. Chr.':'Jahreswechsel'
  if(epochs.at(-1)?.era!==era)epochs.push({era,size:0})
  epochs.at(-1).size++
 }
 const years=epochs.map(d=>`<th class="era" scope="colgroup" colspan="${d.size}">${d.era==='Jahreswechsel'?'':d.era}</th>`).join('')
 const body=s.shifts?drawHighlights(grid,s,register,table,legend,reading,words+(partial?' (zuletzt '+fmt(last.b-last.a+1)+' Jahre)':'')):groups.map((r,i)=>`<tr><th scope="row">${esc(r.reg)}</th>${r.cells.map((c,j)=>cell(r,i,c,j)).join('')}</tr>`).join('')
 const foot=slots.map(({t,hits},i)=>`<td>${hits.length?`<button class="read-works" title="${period(t)} · ${count(hits.length)}" ${register('epoch-total-'+i,'Alle Regionen',hits,t)}>${fmt(hits.length)}</button>`:'–'}</td>`).join('')
 const key=[slots.length,start.a,w,chosen,s.shifts].join('/')
 const center=key!==table.dataset.active
 table.dataset.active=key
 table.innerHTML=`<table class="epoch-table${s.shifts?' shifts':''}" style="--columns:${slots.length}"><thead><tr><th scope="col" rowspan="2">${s.shifts?'Bereich':'Region'}</th>${years}</tr><tr>${slots.map(head).join('')}</tr></thead>
  <tbody>${body}</tbody><tfoot><tr><th scope="row">${s.peak?'Weltspitze':'Werke'}</th>${foot}</tr>${s.peak?`<tr><th scope="row">Bestand</th>${slots.map(d=>'<td>'+fmt(d.scope.length)+'</td>').join('')}</tr>`:''}</tfoot></table>`
 if(center){
  const periodCell=table.querySelector('.current-period')
  if(periodCell)table.scrollLeft+=periodCell.getBoundingClientRect().left-table.getBoundingClientRect().left-table.clientWidth*.55
  else table.scrollLeft=0
 }
}

export function geographyPanel(s,entries,review,ops){
 const list=$('#members'),explain=$('#standards'),land=$('#landscape')
 const all=$('#mode-all'),peak=$('#mode-peak'),pick=$('#criterion'),strict=$('#limits'),example=$('#example')
 const scope=$('#regions'),card=$('#feature'),more=$('#broader'),info=$('#r-summary'),bars=$('#r-bars'),message=$('#r-caveat')
 const reading=$('#land-reading'),table=$('#land-table'),legend=$('#land-scale')
 const dictionary=new Map()
 let matrix=[],keys=[],sorted='',restoreFilter=null,openRows=[],grid
 const evidence=$('#include-area'),circa=$('#include-circa')
 function changeCirca(){
  if(!['alle','innen','ohne','innen-ohne'].includes(s.dating)||measure())return
  const tight=bounded(s)
  s.dating=noCirca(s)?(tight?'innen':'alle'):(tight?'innen-ohne':'ohne')
  if(restoreFilter&&restoreFilter.topic===s.topic&&['alle','ohne'].includes(restoreFilter.date))restoreFilter.date=noCirca(s)?'ohne':'alle'
  if(list.open)list.close()
  ops.fields();ops.changed()
 }
 circa.onchange=changeCirca
 evidence.onchange=()=>{s.direct=!evidence.checked;ops.changed()}
 const fields=$('#land-field'),duration=$('#land-preset'),epochs=$('#by-epoch'),breakdown=$('#by-field')
 fields.innerHTML='<option value="">Alle Bereiche</option><option hidden value="multi">Mehrere Bereiche</option>'+categories.map(k=>`<option value="${k}">${esc(cat[k].label)}</option>`).join('')
 fields.onchange=()=>{
  s.g.clear();if(categories.includes(fields.value))s.g.add(fields.value)
  ops.changed()
 }
 const shifts=$('#by-shift')
 const toggleEpochs=(yes,mixed=false)=>{
  ops.stop();s.shifts=mixed
  s.periods=yes?s.periods||'auto':''
  ops.update()
 }
 breakdown.onclick=()=>toggleEpochs(false)
 epochs.onclick=()=>toggleEpochs(true)
 shifts.onclick=()=>toggleEpochs(true,true)
 duration.onchange=()=>{ops.stop();s.periods=duration.value;ops.update()}
 const measure=()=>s.topic.startsWith('messung-')
 const limited=()=>s.geoKind==='regional'&&(bounded(s)||measure())
 function changeMode(yes){
  s.peak=yes
  if(!yes&&!s.areas){s.loose=false;s.direct=false}
  ops.changed()
 }
 $('#areas-mode').onclick=()=>{ops.stop();s.areas=true;ops.update()}
 $('#points-mode').onclick=()=>{ops.stop();s.areas=false;if(!s.peak){s.loose=false;s.direct=false;ops.changed()}else ops.update()}
 all.onclick=()=>changeMode(false)
 peak.onclick=()=>changeMode(true)
 pick.onchange=()=>{s.criterion=pick.value;changeMode(true)}
 example.onclick=()=>ops.example()
 strict.onclick=()=>{
  if(limited()){
   const old=restoreFilter?.topic===s.topic?restoreFilter:null
   s.geoKind=old?.geo||'alle';s.dating=old?.date||(noCirca(s)?'ohne':'alle')
   restoreFilter=null
  }else{
   restoreFilter={geo:s.geoKind,date:s.dating,topic:s.topic}
   s.geoKind='regional';s.dating=measure()?'alle':noCirca(s)?'innen-ohne':'innen'
  }
  s.loose=false
  ops.fields();ops.changed()
 }
 const scrollToTable=(yes,mixed=false)=>{
  toggleEpochs(yes,mixed)
  $('#land-title').focus({preventScroll:true})
  land.scrollIntoView({block:'start'})
 }
 $('#r-map').onclick=()=>$('#selection').scrollIntoView({block:'start'})
 $('#r-more').onclick=()=>scrollToTable(false)
 $('#r-epochs').onclick=()=>scrollToTable(true)
 $('#r-shift').onclick=()=>scrollToTable(true,true)
 function widen(){if(!bounded(s)&&!measure()){ops.stop();s.loose=!s.loose;ops.update()}}
 more.onclick=widen
 function register(q,title,rows,view=s,comparison=null){
  dictionary.set(q,{title,rows,view,comparison})
  return 'data-gather="'+esc(q)+'"'
 }
 function openResults(id,showAll=false){
  ops.stop()
  const record=dictionary.get(id)
  if(!record?.rows.length)return
  const {view,comparison:d}=record
  const pool=showAll&&d?d.pool:record.rows
  const rank=new Map(d?.rows.map((r,i)=>[r.reg,i])||[])
  const works=pool.slice().sort((a,b)=>(d?rank.get(areaOf(a))-rank.get(areaOf(b)):0)||Number(within(b,view))-Number(within(a,view))||a.from-b.from||a.to-b.to)
  openRows=works
  list.innerHTML=`<div class="modal-head"><div><p class="kicker">${count(works.length)} · ${showPeriod(view)}</p><h2 id="members-title">${esc(record.title)}</h2></div>${closeMarkup}</div>
   ${view!==s?`<button class="under period-jump" data-window="${view.a},${view.b}" data-field="${d?.k||''}">${d?esc(cat[d.k].label)+' · ':''}${showPeriod(view)} auf der Karte anzeigen${icon('arrow-right',16)}</button>`:''}
   ${id==='circa'&&!circa.parentElement.hidden?`<button class="under period-jump" data-toggle-circa>Ansicht ohne „um“-Angaben öffnen${icon('arrow-right',16)}</button>`:''}
   ${d?summaryPanel(d,view,id,showAll):''}
   <div class="works-list">${works.map(x=>`<button type="button" data-open="${x.id}">${art(x)}
    <span><span class="member-year">${d?esc(areaOf(x))+' · ':''}${date(x)}${x.event?' · '+esc(x.event):''} · ${x.level.areaReason?esc(x.where)+' · ':''}${esc(point(x))}</span>
     <b>${esc(x.title)}</b>${badge(x,true)}
     <span class="why">${esc(statement(x,review.get(x)))}</span>
     <small>${esc(writing(x,view))}${broadInfo(x)?' · '+esc(broadInfo(x)):''}</small>
     ${x.level.areaReason?`<small class="where-reason">${esc(x.level.areaReason)}</small>`:''}</span>${icon('chevron-right',17)}</button>`).join('')}</div>`
  if(!list.open)list.showModal()
  list.scrollTop=0
 }
 function showStandards(){
  ops.stop()
  if(!explain.childElementCount)explain.innerHTML=`<div class="modal-head"><div><p class="kicker">Kulturatlas · Maßstäbe</p><h2 id="standards-title">Was war damals möglich?</h2></div>${closeMarkup}</div><div class="how"><h3>Weltspitze</h3>${strictIntro(entries)}<h3>Bestand und Zählweise</h3>${standards(entries)}<a class="under" data-nav="quellen" href="?ansicht=quellen">Alle Quellen und Methoden${icon('arrow-right',16)}</a></div>`
  explain.showModal();explain.scrollTop=0
 }
 document.addEventListener('click',e=>{
  const target=e.target.closest('button,a')
  if(!target||e.metaKey||e.ctrlKey||e.shiftKey)return
  if('criteria' in target.dataset)showStandards()
  if(target.dataset.window){
   if(list.open)list.close()
   const [a,b]=target.dataset.window.split(',').map(Number)
   ops.range(a,b,target.dataset.field)
  }
  if('widen' in target.dataset)widen()
  if('toggleCirca' in target.dataset)changeCirca()
  if(target.dataset.gather)openResults(target.dataset.gather)
  if(target.dataset.moreproof){
   const key=target.dataset.moreproof,d=dictionary.get(key)?.comparison
   if(!d)return
   openResults(key,openRows.length!==d.pool.length)
   list.querySelector('[data-moreproof]')?.focus({preventScroll:true})
  }
  if(target.dataset.subject){
   s.g=new Set([target.dataset.subject]);s.shifts=false;ops.changed()
   $('#land-title').focus({preventScroll:true});land.scrollIntoView({block:'start'})
  }
  if(target.dataset.column){
   ops.stop()
   const f=target.dataset.column
   sorted=f===sorted?'':f
   ops.update()
   table.querySelector('[data-column="'+f+'"]')?.focus({preventScroll:true})
  }
  if(explain.open&&target.dataset.nav)explain.close()
 })
 bars.addEventListener('pointerover',e=>ops.highlight(e.target.closest('[data-area]')?.dataset.area))
 bars.addEventListener('pointerleave',()=>ops.highlight())
 bars.addEventListener('focusin',e=>ops.highlight(e.target.closest('[data-area]')?.dataset.area))
 bars.addEventListener('focusout',()=>ops.highlight())
 const strictNote=$('#strict-note')
 function drawStrict(){
  strictNote.hidden=!s.peak
  if(strictNote.childElementCount)return
  strictNote.classList.toggle('failed',!verdicts.ready)
  strictNote.innerHTML=verdicts.ready?'<p><strong data-peer-count></strong> Mehrere Werke können zur selben Zeit führend sein. Auch eine vergleichbare Leistung ohne neuen Rekord zählt.'+(verdicts.missing?' Es fehlen '+fmt(verdicts.missing)+' Entscheidungen.':'')+'</p><button data-criteria>So wurde geprüft</button><button data-former>Frühere Auswahl</button>'
   :'<p role="alert"><b>Weltspitze derzeit nicht verfügbar.</b> Die Entscheidungen der strengen Prüfung konnten nicht geladen werden. Die frühere Auswahl gilt nicht als Ersatz.</p><button data-reload>Erneut laden</button><button data-former>Frühere Auswahl</button>'
  const again=strictNote.querySelector('[data-reload]')
  if(again)again.onclick=()=>location.reload()
  strictNote.querySelector('[data-former]').onclick=()=>{
   if(!verdicts.ready){const source=$('#source');source.value='spitze31';source.dispatchEvent(new Event('change'));return}
   s.criterion=s.criterion==='stand50'?'alle':'stand50'
   if(['neu51','industrie51','verkehr51','medizin51','kommunikation51','forschung51','neu50','maschinen50','strom50','bau50','wissen50','film50','kunst50','neu49','frueh49','modern49','pruefung49','bauen49','wissen49','kunst49','bauwerk49','forschung49','formen49','ideen49','neu48','kern48','maschinen48','strom48','stoffe48','medizin48','verkehr48','neu47','frueh47','modern47','neu46','gruppe45','runde45','ab45','gruppe44','runde44','ab44','gruppe43','runde43','gruppe42','pruefliste42'].includes(s.source)){
    s.source='alle'
    $('#source').value='alle'
   }
   changeMode(true)
  }
 }
 function setOptions(pool,picked){
  marked(all,!s.peak);marked(peak,s.peak)
  all.querySelector('b').textContent=fmt(pool.length)
  peak.querySelector('b').textContent=verdicts.ready?fmt(picked.length):'–'
  drawStrict()
  const subtotal=strictNote.querySelector('[data-peer-count]')
  const previous=strictNote.querySelector('[data-former]')
  if(previous&&verdicts.ready)previous.textContent=s.criterion==='stand50'?'Ganze Spitzengruppe':'Bisherige Auswahl'
  if(subtotal)subtotal.textContent=fmt(picked.filter(x=>x.set==='neu51'&&x.level.peak).length)+' neu in der Spitzengruppe.'
  const added=pool.reduce((a,x)=>a+Number(!!x.level.add30),0)
  const total=pool.reduce((a,x)=>a+Number(!!x.level.peak),0)
  for(const [key,name,n] of [['alle','Alle bestätigten Werke',total],['bisher','Frühere Kernauswahl',total-added-pool.filter(x=>x.level.axis37).length],['neu','Frühere Erweiterung',added]]){
   const opt=pick.querySelector('option[value="'+key+'"]'),title=name+' · '+fmt(n)
   if(opt.textContent!==title)opt.textContent=title
  }
  for(const [key,name] of Object.entries(newCriteria))pick.querySelector('option[value='+key+']').textContent=name+' · '+fmt(pool.filter(x=>qualifies(x,{criterion:key})).length)
  pick.value=s.criterion
  pick.closest('.field').classList.toggle('has-choice',s.criterion!=='alle')
  marked(example,s.a===950&&s.b===1049)
  marked(strict,limited())
  strict.title=limited()?'Zeit- und Ortsfilter wieder öffnen':'Nur regional zuordenbare Werke mit vollständig im Zeitfenster liegender Datierung'
  strict.setAttribute('aria-label',strict.title)
  document.body.classList.toggle('atlas-peaks',s.peak)
  marked($('#areas-mode'),s.areas);marked($('#points-mode'),!s.areas)
  scope.hidden=!s.areas;card.hidden=s.areas
  land.hidden=(!s.areas&&!s.peak)||s.tab!=='karte'
  $('#r-name').textContent=s.peak?'Weltspitze nach Region':'Werke nach Region'
 }
 function strictReading(){
  if(!verdicts.ready)reading.textContent='Die Entscheidungen der strengen Prüfung sind nicht geladen. Eine Auswertung der Weltspitze ist deshalb nicht möglich.'

 }
 function refresh(pool,shortlist,skipTable,source){
  const picked=s.peak?shortlist:pool
  setOptions(pool,shortlist)
  if(land.hidden){dictionary.clear();return}
  // When the comparison is visible the active window and the grid must agree, even during playback.
  if(skipTable&&land.getBoundingClientRect().top<innerHeight)skipTable=false
  const allRegion=pool.filter(x=>eligible(x,s)&&(!s.peak||!!x.level.global32)),local=picked.filter(x=>eligible(x,s)),core=local.filter(x=>within(x,s))
  const extra=local.filter(x=>!within(x,s)),context=picked.filter(x=>!eligible(x))
  const supplemental=picked.filter(extended)
  const partial=extra.length
  const allowed=x=>s.loose||within(x,s)
  const ranked=regionOrder(local,allowed,allRegion)
  const counted=s.loose?local:core
  const rounded=counted.filter(approximate)
  const placeRows=ranked.filter(r=>r.works.length)
  const show=rows=>s.loose?rows:rows.filter(allowed)
  const high=Math.max(1,...placeRows.map(r=>r.works.length))
  const comparable=ranked.filter(r=>r.total.some(allowed)).length>1
  const chosen=comparable?ranked[0]?.n||0:0
  if(s.areas)ops.pins(placeRows,chosen)
  if(!skipTable)dictionary.clear()
  $('#r-time').textContent=showPeriod(s)
  info.innerHTML=`<div>${core.length?`<button ${register('full','Ganz im Zeitfenster',core)}><b>${fmt(core.length)}</b> ganz im Fenster</button>`:'<span><b>0</b> ganz im Fenster</span>'}
   ${partial?`<button ${register('extra','Datierung überschneidet das Zeitfenster',extra)} class="r-extra"><b>+${fmt(partial)}</b> überlappend</button>`:''}</div>`
  bars.innerHTML=placeRows.map(({reg,works,n},i)=>{
   const main=works.filter(x=>within(x,s)).length,plus=works.length-main
   const label=reg+' · '+count(main)+' ganz im Zeitfenster'+(plus?', '+fmt(plus)+' überlappend':'')
   return `<button type="button" data-area="${esc(reg)}" ${register('r'+i,reg,works)} title="${esc(label)}" aria-label="${esc(label)}" class="r-line${n===chosen&&n>0?' highest':''}">
     <span>${esc(displayReg(reg))}</span><span class="r-track"><i style="width:${100*main/high}%"></i>${plus?`<i class="extension" style="width:${100*plus/high}%"></i>`:''}</span>
     <span class="r-fig">${s.loose?fmt(works.length):main?fmt(main):''}${plus&&!s.loose?'<small>+'+fmt(plus)+'</small>':''}</span></button>`
  }).join('')||`<div class="r-empty">${picked.length?'Für die sichtbaren Werke fehlen zuordenbare Entstehungsorte oder Wirkungsräume.':s.peak&&pool.length&&!pool.some(assessed)?'In dieser Auswahl liegt kein Urteil zum ganzen Werk vor.':s.peak?(verdicts.ready?'Keine bestätigten Werke in dieser Auswahl.':'Die Entscheidungen der strengen Prüfung sind nicht geladen.'):'Keine Werke in dieser Auswahl.'}</div>`
  bars.style.setProperty('--rows',Math.max(1,placeRows.length))
  scope.classList.toggle('many-bars',placeRows.length>8)
  message.innerHTML=`${partial?`<button data-widen aria-pressed="${s.loose}">${s.loose?'Nur ganz im Fenster':'Überlappungen mitzählen'}</button>`:''}
   ${noCirca(s)?'<button data-toggle-circa>„um“-Angaben einblenden</button>':rounded.length?`<button ${register('circa','Mit „um“ datiert',rounded)}>${fmt(rounded.length)} ${rounded.length===1?'Näherung':'Näherungen'}</button>`:''}
   ${supplemental.length?`<button ${register('extended','Ergänzte Regionen',supplemental)}>${fmt(supplemental.length)} ${supplemental.length===1?'Ergänzung':'Ergänzungen'}${s.direct?' ausgeblendet':''}</button>`:''}
   ${context.length?`<button ${register('context','Andere Ortsbezüge',context)}>${fmt(context.length)} ${context.length===1?'anderer Ortsbezug':'andere Ortsbezüge'}</button>`:''}
   <p>${!comparable&&counted.length?'Nur eine Region im Vergleich. ':''}${!counted.length&&partial?'Für diese Auswahl gibt es nur zeitliche Überschneidungen. ':''}Anzahl der Belege im Atlas${s.peak?', keine Rangfolge von Kulturen':''}. Die Überlieferung ist regional ungleich.</p>`
  if(skipTable)return
  circa.checked=!noCirca(s)
  circa.parentElement.hidden=measure()||!['alle','innen','ohne','innen-ohne'].includes(s.dating)||(!noCirca(s)&&!source.some(approximate))
  evidence.checked=!s.direct
  evidence.parentElement.hidden=!s.direct&&!source.some(extended)
  fields.value=s.g.size===0?'':s.g.size===1?[...s.g][0]:'multi'
  marked(epochs,!!s.periods&&!s.shifts);marked(shifts,s.shifts);marked(breakdown,!s.periods)
  $('#land-length').hidden=!s.periods
  $('#land-title').textContent=s.shifts?'Schwerpunkte im Wandel':s.periods?'Regionen im Zeitverlauf':'Regionen und Bereiche'
  table.classList.toggle('period-history',!!s.periods)
  more.hidden=bounded(s)||measure()||(!partial&&!s.loose&&!s.periods)
  more.textContent=s.loose?'Nur ganz im Fenster':'Überlappungen mitzählen'
  marked(more,s.loose)
  if(s.periods){
   duration.value=s.periods
   grid=evolution(source,s)
   drawPeriods(grid,s,register,table,legend,reading)
   if(s.peak)strictReading()
   return
  }
  if(table.dataset.active){table.removeAttribute('data-active');table.scrollLeft=0}
  const groups=subjects(s)
  if(!groups.includes(sorted))sorted=''
  keys=groups
  const allCounted=show(allRegion)
  const summary=ranked.filter(r=>r.total.length>0).map(r=>{
   const cover=show(r.total)
   const cells=groups.map(k=>({k,rows:r.core.filter(x=>x.g===k),total:cover.filter(x=>x.g===k).length}))
   return {...r,cover,cells}
  })
  matrix=summary
  $('#land-period').textContent=showPeriod(s)+' · '+(s.peak?criterionName(s.criterion):'Alle Werke')+(s.g.size?' · '+titleFor(s):'')
  $('#land-save').disabled=!summary.length
  const inPeriod=s.loose?'einschließlich überlappender Zeitspannen':'mit vollständig im Fenster liegender Datierung'
  const head=s.peak?`<strong>${fmt(counted.length)} von ${fmt(allCounted.length)}</strong> ${allCounted.length===1?'Werk mit Ortsbezug':'Werken mit Ortsbezug'} ${inPeriod} ${counted.length===1?'gehört':'gehören'} zur bestätigten Auswahl „Weltspitze“.`:`<strong>${count(counted.length)}</strong> mit regionalem Bezug ${inPeriod}.`
  reading.innerHTML=allCounted.length?head:'Für diese Eingrenzung sind keine Werke regional und zeitlich zuordenbar.'
  const omitted=show(picked.filter(x=>!eligible(x,s))).length
  if(omitted)reading.innerHTML+=' Ohne hinreichende regionale Zuordnung für diesen Vergleich · '+fmt(omitted)+'. Fund- oder Druckort allein belegen den Entstehungsraum nicht.'
  if(chosen&&summary.length>1){
   const top=summary.filter(r=>r.n===chosen)
   if(top.length<=3){
    const names=top.map(r=>esc(r.reg))
    const label=names.length===1?names[0]:names.slice(0,-1).join(', ')+' und '+names.at(-1)
    reading.innerHTML+=` Die meisten Belege ${top.length===1?'hat':'haben'} <strong>${label}</strong> (${top.length>1?'je ':''}${fmt(chosen)}).`
   }else reading.innerHTML+=' '+fmt(top.length)+' Regionen haben gleich viele Belege.'
  }
  if(!measure()&&['alle','ohne','innen','innen-ohne'].includes(s.dating))reading.innerHTML+=sensitivity(allRegion,local,s,register)
  $('#land-note').textContent=s.peak?'Jeder Eintrag zählt einmal. „Bestand“ zählt die regional und zeitlich passenden Werke mit einer Entscheidung zur Weltspitze vor der strengen Auswahl. Unterschiedliche Sammlungsschwerpunkte und große Datierungsspannen beeinflussen die Zahlen. Eine Lücke bedeutet, dass hier ein Beleg fehlt.':'Jeder Eintrag zählt einmal, in seinem Hauptbereich. Leere Felder verweisen auf eine Lücke in der Auswahl. Die Überlieferung ist regional ungleich.'
  if(s.peak)strictReading()
  if(!summary.length){
   table.innerHTML='';legend.innerHTML='';return
  }
  const maxima=groups.map((_,j)=>Math.max(0,...summary.map(r=>r.cells[j].rows.length)))
  const contest=groups.map((_,j)=>summary.filter(r=>r.cells[j].total>0).length>1)
  const totalRows=groups.map((k,j)=>summary.flatMap(r=>r.cells[j].rows))
  if(sorted){
   const col=groups.indexOf(sorted)
   matrix.sort((a,b)=>b.cells[col].rows.length-a.cells[col].rows.length||b.n-a.n||a.reg.localeCompare(b.reg,'de'))
  }
  legend.innerHTML=`<span><i class="ramp"></i> Wenige bis viele pro Spalte</span><span><i class="outline"></i> Höchstwert im Bereich</span>${s.peak?'<span><b>·</b> Kein bestätigtes Werk</span>':''}<span>– &nbsp; Kein Werk im Bestand</span><span>Höchstwerte ab zwei Regionen im Bestand</span><span>Zahl anklicken und Werke ansehen</span>`
  function cell(r,i,c,j){
   const n=c.rows.length,k=c.k
   const what=esc(r.reg+' · '+cat[k].label)
   const hint=what+' · '+fmt(n)+' von '+fmt(c.total)+(contest[j]&&n&&n===maxima[j]?' · Höchstwert':c.total&&!contest[j]?' · Nur eine Region vertreten':'')
   if(!n)return `<td class="absent" title="${hint}" aria-label="${hint}">${c.total?'·':'–'}</td>`
   const tone=n/Math.max(1,maxima[j])
   const style=`--strength:${Math.round(9+48*Math.sqrt(tone))}%`
   return `<td><button class="heat${contest[j]&&tone===1?' best':''}" style="${style}" aria-label="${hint}" title="${hint}" ${register('c'+i+'-'+j,r.reg+' · '+cat[k].label,c.rows)}>${fmt(n)}</button></td>`
  }
  function chooseRows(id,title,rows){
   if(!rows.length)return '–'
   return `<button class="read-works" title="${esc(title)} · Werke öffnen" aria-label="${esc(title)} · ${count(rows.length)}" ${register(id,title,rows)}>${fmt(rows.length)}</button>`
  }
  table.classList.toggle('all-comparison',!s.peak)
  table.setAttribute('aria-label',s.peak?'Anzahl der bestätigten Werke nach Bereich und Region':'Anzahl der Werke nach Bereich und Region')
  table.innerHTML=`<table><thead><tr><th scope="col">Region</th><th scope="col" title="${s.peak?'Werke mit einer Entscheidung zur Weltspitze':'Alle Werke im Vergleich'}">Bestand</th><th scope="col">${s.peak?'Weltspitze':'Werke'}</th>
    ${groups.map(k=>`<th scope="col" class="col" ${sorted===k?'aria-sort="descending"':''}><button data-column="${k}" title="Nach ${esc(cat[k].label)} sortieren" aria-label="Nach ${esc(cat[k].label)} sortieren" style="--cat:${cat[k].color}">${icon(cat[k].icon,16)}<span>${shortCat(k)}</span></button></th>`).join('')}</tr></thead>
   <tbody>${summary.map((r,i)=>`<tr><th scope="row">${esc(r.reg)}</th><td>${fmt(r.cover.length)}</td><td>${chooseRows('t'+i,r.reg,r.core)}</td>${r.cells.map((c,j)=>cell(r,i,c,j)).join('')}</tr>`).join('')}</tbody>
   <tfoot><tr><th scope="row">Gesamt</th><td>${fmt(allCounted.length)}</td><td>${chooseRows('sum','Alle Regionen',counted)}</td>${totalRows.map((rows,i)=>`<td>${chooseRows('all-'+i,cat[groups[i]].label,rows)}</td>`).join('')}</tr></tfoot></table>`
 }
 $('#land-save').onclick=()=>{
  ops.stop()
  if(s.shifts){exportHighlights(grid,s);return}
  if(s.periods){exportPeriods(grid,s);return}
  const header=['Von','Bis','Kriterium','Zeitspannen','Region',...(s.peak?['Bestand','Weltspitze']:['Werke']),...keys.map(k=>cat[k].label),'Raumbezug','Davon ergänzt','Datierungsfilter','Davon mit „um“ datiert']
  const lines=matrix.map(r=>[yr(s.a),yr(s.b),s.peak?criterionName(s.criterion):'Alle Werke',s.loose?'Auch Überlappungen':'Ganz im Zeitfenster',r.reg,...(s.peak?[r.cover.length]:[]),r.n,...r.cells.map(c=>c.total?c.rows.length:''),s.direct?'Eng':'Mit Ergänzungen',r.core.filter(extended).length,dateCaption(s),r.core.filter(approximate).length])
  download('Kulturatlas-Regionen.csv',[header,...lines])
 }
 return {refresh,openGroup:()=>list.open?openRows:null}
}
