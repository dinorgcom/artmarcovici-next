import {$,esc,fmt,art,point,cat,date,span,yr,icon,count,assessed,limitedReview,undecided,reviewStatus} from './shared.js'
import {badge,earlier,millennial,rationale,within} from './niveau.js'

// The selected set follows the mode. Coverage and catalogue context always refer to the full window.
const thousand=x=>x.model?.gap?.[0]>=1000
const priorDistance=x=>x.model?.gap?.[0]??x.level.gap?.[0]??-1
const maxDistance=(x,y)=>priorDistance(y)-priorDistance(x)
const placed=x=>!!x&&!x.unplaced
const amount=(n,s,p)=>fmt(n)+' '+(n===1?s:p)
const briefPlace=x=>x.unplaced?'Ort offen':x.place
const timeGap=gap=>!gap?'Abstand offen':(gap[1]===gap[0]?'ca. ':'mind. ')+fmt(gap[0])+(gap[0]===1?' Jahr':' Jahre')
export function reference(x,lookup){
 const e=x.level,m=x.model,y=e.other&&lookup(e.other)
 if(m)return {key:m.kind,label:m.label,when:m.start?span(m.start,m.end):'Datierung offen',gap:timeGap(m.gap)}
 if(!y||!e.gap||e.gap[0]<=0||e.relation==='hinweis'||e.scope26==='offen')return null
 return {key:e.side26?'Ergänzender Vergleich · automatisch':limitedReview(x)?'Katalogvergleich':e.method==='typ'?'Typvergleich · automatisch':e.method==='regel'?'Katalogvergleich':earlier(x)?'Merkmal früher belegt':'Älterer Vergleich',label:(e.feature26||e.feature||y.title)+' · '+briefPlace(y),when:date(y),gap:timeGap(e.gap)}
}
export function timeBrief(s,lookup,review,ops){
 const strip=$('#time-brief'),dialog=$('#window-read'),selector=$('#window-group'),places=$('#window-country'),list=$('#window-list')
 const small=matchMedia('(max-width:600px)')
 small.addEventListener('change',()=>{if(selection)update(windowRows,visible,selection)})
 const slots=['judged','places','earlier','model','type']
 strip.innerHTML=slots.map(k=>'<button type="button" aria-haspopup="dialog" data-inspect="'+k+'"><span></span><b></b><small></small>'+icon('chevron-right',14)+'</button>').join('')
 const parts=Object.fromEntries(slots.map(k=>[k,strip.querySelector('[data-inspect="'+k+'"]')]))
 let windowRows=[],visible=[],mapped=[],models=[],types=[],older=[],ranked=[],evaluation=0,mode='',location='',page=0,group=[],matches=[],selection=null
 function set(key,name,value,note){
  const button=parts[key]
  ;[name,value,note].forEach((value,i)=>{if(button.children[i].textContent!==value)button.children[i].textContent=value})
  button.title=name+' · '+value+' · '+note
 }
 function update(all,shown,selectionRows){
  windowRows=all;visible=shown;selection=selectionRows
  const byCountry=new Map(),byKind={}
  evaluation=0;mapped=[];models=[];types=[];older=[]
  let partialReviews=0,long=0,remote=0,ancient=0,inside=0,unknown=0
  for(const x of all){
   if(assessed(x))evaluation++
   else if(limitedReview(x))partialReviews++
   if(x.model){models.push(x);if(thousand(x))long++}
   if(x.level.method==='typ'){
    types.push(x)
    const y=lookup(x.level.other)
    if(placed(x)&&placed(y)&&y.reg!==x.reg)remote++
   }
  }
  for(const x of shown){
   if(placed(x)){mapped.push(x);byCountry.set(x.country,(byCountry.get(x.country)||0)+1)}
   if(x.timeOpen)unknown++;else if(within(x,s))inside++
   if(earlier(x)){older.push(x);if(millennial(x))ancient++}
   byKind[x.g]=(byKind[x.g]||0)+1
  }
  ranked=[...byCountry].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'de'))
  const off=shown.length-mapped.length,open=all.length-evaluation-partialReviews
  const partial=shown.length-inside-unknown
  const proof=$('#range-proof')
  proof.children[0].textContent=fmt(inside)+' ganz im Zeitraum'
  proof.children[1].textContent=unknown?fmt(unknown)+' ohne Datierung':fmt(partial)+' überlappend'
  proof.title=(s.peak?'Spitze der Zeit':'Alle Werke')+' · '+count(shown.length)+' · Werke nach Datierung anzeigen'
  set('judged','Werkurteile',fmt(evaluation)+' von '+fmt(all.length),fmt(partialReviews)+' Teilurteile · '+fmt(open)+' offen')
  set('places',s.peak?'Orte der Spitzenwerke':'Kartenorte nach Gebiet',ranked.slice(0,small.matches?1:2).map(([k,n])=>k+' '+fmt(n)).join(' · ')||'Kein Kartenpunkt',off?fmt(mapped.length)+' mit Ort · '+fmt(off)+' offen':amount(ranked.length,'Gebiet','Gebiete')+' · '+fmt(mapped.length)+' mit Ort')
  set('earlier',s.peak?'Mit Parallelen':'Frühe Parallelen',amount(older.length,'Vergleich','Vergleiche'),fmt(ancient)+' ab 1.000 Jahren')
  set('model','Vorbild & Werk',amount(models.length,'Beleg','Belege'),s.peak?'Alle im Zeitraum':fmt(long)+' ab 1.000 Jahren')
  set('type',small.matches?'Typen · autom.':'Typvergleich · automatisch',amount(types.length,'Paar','Paare'),s.peak?'Alle im Zeitraum':fmt(remote)+' überregional')
  for(const el of document.querySelectorAll('#legend button')){
   const k=el.dataset.cat,n=k==='all'?shown.length:byKind[k]||0
   const num=el.querySelector('b')
   if(num&&num.textContent!==fmt(n))num.textContent=fmt(n)
   el.title=(k==='all'?'Alle':cat[k].label)+' · '+count(n)+' in der Auswahl'
  }
 }
 function coverageText(){
  if(!windowRows.length)return 'Für den Zeitraum und diese Filter gibt es keine Einträge.'
  if(!evaluation)return 'Für diese Auswahl gibt es noch keine abgeschlossenen Einzelurteile.'
  if(evaluation===windowRows.length&&s.criterion==='alle')return 'Alle Werke im Zeitfenster sind bewertet. Keines erfüllt ein Spitzenkriterium.'
  if(!selection.length&&s.peak&&s.criterion!=='alle')return 'Kein bewertetes Werk erfüllt das gewählte Spitzenkriterium.'
  return fmt(evaluation)+' von '+fmt(windowRows.length)+' Werken sind einzeln bewertet. Für die übrigen fehlt ein Urteil über das ganze Werk.'
 }
 function empty(){
  if(!s.peak||!windowRows.length||visible.length)return null
  return {title:evaluation?s.criterion!=='alle'?'Kein Treffer für dieses Kriterium':'Keine Spitzenauswahl':'Bewertung noch offen',note:coverageText(),button:'Alle '+fmt(windowRows.length)+' anzeigen'}
 }
 function groups(){
  const timing='Die Gruppen „Ganz im Zeitraum“ und „Überlappend“ trennen die Datierungen. Eine breite Zeitspanne erlaubt keine Zuordnung zu einem genauen Jahr.'
  return {
   visible:['Aktuelle Auswahl',visible,timing],
   inside:['Ganz im Zeitraum',visible.filter(x=>within(x,s)),'Die gesamte Datierung liegt im gewählten Zeitfenster. Geschätzte Datierungen bleiben Näherungswerte.'],
   partial:['Überlappend',visible.filter(x=>!x.timeOpen&&!within(x,s)),'Ein Teil der Datierung liegt vor oder nach dem gewählten Zeitfenster.'],
   unknown:['Ohne Datierung',visible.filter(x=>x.timeOpen),'Zeitlich offene Stücke erscheinen nur in der Gesamtansicht.'],
   all:['Alle Werke',windowRows,'Alle Werke im gewählten Zeitraum mit den gesetzten Filtern.'],
   judged:['Werkurteile',windowRows.filter(assessed),'Einzelurteile bewerten den Beitrag des ganzen Werks. Nur diese Gruppe bildet die Grundlage der Spitzenauswahl.'],
   limited:['Teilurteile',windowRows.filter(limitedReview),'Belegt ist eine bestimmte Form, eine Technik oder ein Vorbild. Aus diesem Befund ergibt sich noch kein Rang des Werks.'],
   images:['Bildprüfung',windowRows.filter(x=>x.level.scope28),'Die 2.509 zuvor offenen Einträge im gewählten Zeitraum. Im Detail lässt sich das neue Urteil mit der früheren Begründung vergleichen.'],
   pairedImages:['Direkte Bildvergleiche',windowRows.filter(x=>x.level.peer28),'Öffne ein Werk und wähle „Vergleichen“. Die beiden Abbildungen und ihre Besonderheiten stehen dann nebeneinander. Das Vergleichsstück kann außerhalb des Zeitfensters liegen.'],
   imagePeaks:['Spitze nach Bildprüfung',selection.filter(x=>x.level.scope28),'Diese Werke erfüllen nach dem Abgleich von Bild und Quellen ein Spitzenkriterium.'],
   objects:['Einzelprüfung · Objekte und Skulpturen',windowRows.filter(x=>x.level.scope27),'Die zuvor offenen Objekte und Skulpturen im Zeitfenster. Die Begründung erklärt, wie weit die Katalogangaben ein Urteil erlauben.'],
   newPeaks:['Spitze der vorherigen Runde',selection.filter(x=>x.level.scope27==='werk'),'Neu ausgewählte Werke aus der Einzelprüfung von 4.486 Objekten und Skulpturen. Zeitraum und Spitzenkriterium gelten auch hier.'],
   round:['Vorherige Prüfung',windowRows.filter(x=>x.level.scope26),'Alle Einträge aus der Prüfung von 20.560 Werken im Zeitfenster. Die Liste zeigt das aktuelle Urteil.'],
   pending:['Urteil offen',windowRows.filter(undecided),'Die verfügbaren Belege reichen für ein Urteil nicht aus. Die Einträge erläutern die jeweilige Grenze.'],
   peaks:['Spitze der Zeit',selection,'Das jeweilige Werk erfüllt das gewählte Spitzenkriterium. Das Kriterium und die Begründung stehen beim Werk.'],
   places:['Mit Kartenpunkt',mapped,'Die Ortsangabe kann die Herstellung, den Fund, eine Aufführung oder eine Vorlage bezeichnen. Die Rangfolge zählt die Einträge je heutigem Gebiet.'],
   unplaced:['Ohne Kartenpunkt',visible.filter(x=>x.unplaced),'Die Quelle erlaubt keine eindeutige geografische Zuordnung.'],
   earlier:['Merkmal früher belegt',older,'Ein ähnliches Merkmal ist früher belegt. Automatische Typvergleiche sind hier mitgezählt. Ähnlichkeit allein belegt keine Übernahme.'],
   model:['Vorbild und Werk',models,'Die Quelle nennt ein Vorbild oder einen älteren Stil. Die Zeitachse folgt dem jüngeren Werk. Datierung und Zeitabstand stehen jeweils beim Beispiel.'],
   forms:['Stil und Form',models.filter(x=>!['Faksimile','Reproduktion'].includes(x.model.kind)),'Ältere Stile, Formen oder Statuentypen ohne die als Reproduktion oder Faksimile geführten Stücke.'],
   type:['Automatischer Typvergleich',types,'Die ursprüngliche Titelsuche umfasst Paare mit mindestens 500 Jahren Abstand. Wo die Nachprüfung den Zusammenhang offenlässt, steht im Werk ein Suchhinweis.'],
   remote:['Typen über Regionen',types.filter(x=>{const y=lookup(x.level.other);return placed(x)&&placed(y)&&x.reg!==y.reg}),'Die Katalogzuordnungen der Vergleichsstücke liegen in unterschiedlichen Regionen. Eine Übernahme ist damit nicht belegt.']
  }
 }
 let records={}
 function open(key){
  ops.stop()
  records=groups()
  selector.innerHTML=Object.entries(records).map(([key,[name,rows]])=>'<option value="'+key+'">'+esc(name)+' · '+fmt(rows.length)+'</option>').join('')
  $('#window-title').textContent=span(yr(s.a),yr(s.b))
  selector.value=key==='judged'&&!evaluation?(windowRows.some(limitedReview)?'limited':'pending'):key==='places'&&!mapped.length?'unplaced':key
  select()
  dialog.showModal()
  dialog.scrollTop=0
 }
 function select(){
  mode=selector.value;location='';page=0
  const [name,rows,note]=records[mode]
  const followsMode=['visible','inside','partial','unknown','places','unplaced','earlier','peaks','newPeaks'].includes(mode)
  $('#window-mode').textContent=(followsMode&&s.peak?'Spitzenauswahl':'Gesamtes Zeitfenster')+' · '+name
  $('#window-note').textContent=note
  group=rows.slice()
  if(['model','forms','type','remote','earlier'].includes(mode))group.sort(maxDistance)
  const countries=new Map()
  for(const x of group)if(placed(x))countries.set(x.country,(countries.get(x.country)||0)+1)
  places.hidden=!countries.size
  places.innerHTML='<option value="">Alle Gebiete</option>'+[...countries].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'de')).map(([name,n])=>'<option value="'+esc(name)+'">'+esc(name)+' · '+fmt(n)+'</option>').join('')
  $('#window-lag').hidden=!['model','forms','type','remote','earlier'].includes(mode)
  $('#window-millennium').checked=false
  fill()
 }
 function fill(){
  const long=$('#window-millennium').checked
  matches=group.filter(x=>(!location||placed(x)&&x.country===location)&&(!long||priorDistance(x)>=1000))
  const start=page*12
  list.innerHTML=matches.slice(start,start+12).map(x=>{
   const r=reference(x,lookup),a=!x.model&&x.level.other&&lookup(x.level.other)
   const meaning=mode!=='earlier'&&(x.level.scope28||x.level.scope27||assessed(x)||undecided(x))?rationale(x,review.get(x))||x.note:r?r.key+' · '+r.label+' · '+r.when+' · '+r.gap:x.level.reason||x.note||'Urteil offen'
   const label=assessed(x)?badge(x,true):'<span class="judgement">'+reviewStatus(x)+'</span>'
   return '<div class="read-row"><button data-open="'+x.id+'">'+art(x)+'<span><small>'+date(x)+' · '+esc(x.unplaced?'Ort offen':point(x))+' · '+esc(x.where)+'</small><b>'+esc(x.title)+'</b><span>'+esc(meaning)+'</span>'+label+'</span></button>'+(a&&(r||mode==='type'||mode==='remote')?'<button class="read-prior" data-open="'+a.id+'" title="Älteres Werk öffnen">'+art(a)+'<small>'+(x.level.relation==='hinweis'?'Suchhinweis':'Früher')+' · '+date(a)+'</small></button>':'')+'</div>'
  }).join('')||'<p class="read-empty">Keine passenden Werke in diesem Zeitraum.</p>'
  $('#window-position').textContent=matches.length?fmt(start+1)+'–'+fmt(Math.min(start+12,matches.length))+' von '+fmt(matches.length):'0 Einträge'
  $('#window-prev').disabled=!page;$('#window-next').disabled=start+12>=matches.length
  $('#window-save').disabled=!matches.length
  list.scrollTop=0
 }
 strip.onclick=e=>{const k=e.target.closest('button')?.dataset.inspect;if(k)open(k)}
 selector.onchange=select
 places.onchange=()=>{location=places.value;page=0;fill()}
 $('#window-millennium').onchange=()=>{page=0;fill()}
 $('#window-prev').onclick=()=>{if(page){page--;fill()}}
 $('#window-next').onclick=()=>{if((page+1)*12<matches.length){page++;fill()}}
 $('#window-save').onclick=()=>ops.download(matches)
 return {update,empty,open,active:()=>dialog.open?matches:null,close:()=>{if(dialog.open)dialog.close()}}
}
