import {$,esc,fmt,art,point,cat,date,span,yr,icon,count,assessed,limitedReview,undecided,reviewStatus,verdicts,broad,broadInfo,dateWidth,wideFrom,lo,hi,year} from './shared.js'
import {badge,earlier,millennial,statement,formerly,outcome,within} from './niveau.js'

import {trailModes,shortTrail,focusTrail,trailGroups} from './spuren.js'
// The selected set follows the mode. Coverage and catalogue context always refer to the full window.
const thousand=x=>x.model?.gap?.[0]>=1000
const priorDistance=x=>x.model?.gap?.[0]??x.level.gap?.[0]??-1
const maxDistance=(x,y)=>priorDistance(y)-priorDistance(x)
const placed=x=>!!x&&!x.unplaced
const amount=(n,s,p)=>fmt(n)+' '+(n===1?s:p)
const briefPlace=x=>x.unplaced?'Ort offen':x.place
const timeGap=gap=>!gap?'Abstand offen':(gap[1]===gap[0]?'ca. ':'mind. ')+fmt(gap[0])+(gap[0]===1?' Jahr':' Jahre')
export function reference(x,lookup,key=''){
 const match=focusTrail(x,key)
 if(match&&key!=='earlier'&&key!=='vorher'&&key!=='tausend'&&key!=='typ'&&key!=='fern'&&(!x.model||trailModes.includes(key)&&key!=='vorlage29'))return shortTrail(match)
 const e=x.level,m=x.model,y=e.other&&lookup(e.other)
 if(m)return {key:m.kind,label:m.label,when:m.start?span(m.start,m.end):'Datierung offen',gap:timeGap(m.gap)}
 if(!y||!e.gap||e.gap[0]<=0||e.relation==='hinweis'||e.scope26==='offen')return null
 return {key:e.side26?'Ergänzender Vergleich · automatisch':limitedReview(x)?'Katalogvergleich':e.method==='typ'?'Typvergleich · automatisch':e.method==='regel'?'Katalogvergleich':earlier(x)?'Merkmal früher belegt':'Älterer Vergleich',label:(e.feature26||e.feature||y.title)+' · '+briefPlace(y),when:date(y),gap:timeGap(e.gap)}
}
export function timeBrief(s,lookup,review,ops){
 const strip=$('#time-brief'),dialog=$('#window-read'),selector=$('#window-group'),places=$('#window-country'),list=$('#window-list')
 const small=matchMedia('(max-width:600px)')
 small.addEventListener('change',()=>{if(selection)update(windowRows,visible,selection)})
 const slots=['judged','places','spuren29','earlier','model','type']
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
  let checked=0,olderT=0,olderG=0,olderBoth=0,partialReviews=0,long=0,remote=0,ancient=0,inside=0,unknown=0
  for(const x of all){
   if(assessed(x))evaluation++
   else if(limitedReview(x))partialReviews++
   if(x.trail){
    checked++
    if(x.trail?.t)olderT++
    if(x.trail?.g)olderG++
    if(x.trail?.first)olderBoth++
   }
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
  proof.title=(s.peak?'Weltspitze':'Alle Werke')+' · '+count(shown.length)+' · Werke nach Datierung anzeigen'
  set('judged','Werkurteile',fmt(evaluation)+' von '+fmt(all.length),small.matches?fmt(partialReviews)+' Teilurteile':fmt(partialReviews)+' Teilurteile · '+fmt(open)+' ungewertet')
  set('places',small.matches?'Kartenorte':s.peak?'Orte der Weltspitze':'Kartenorte nach Gebiet',ranked.slice(0,small.matches||innerWidth<1470?1:2).map(([k,n])=>k+' '+fmt(n)).join(' · ')||'Kein Kartenpunkt',off?small.matches?fmt(off)+' ohne Ort':fmt(mapped.length)+' mit Ort · '+fmt(off)+' offen':amount(ranked.length,'Gebiet','Gebiete')+' · '+fmt(mapped.length)+' mit Ort')
  set('spuren29','Technik & Form',fmt(olderBoth)+' mit Beleg',s.peak?'Geprüfte Werke':small.matches?fmt(checked)+' geprüft':fmt(olderT)+' Technik · '+fmt(olderG)+' Form')
  parts.spuren29.title='Frühere Beispiele zu '+fmt(olderBoth)+' von '+fmt(checked)+' geprüften Werken im gesamten Zeitfenster. Davon '+fmt(olderT)+' zur Technik und '+fmt(olderG)+' zur Gestaltung.'
  set('earlier',s.peak?'Mit Parallelen':'Grundvergleich',amount(older.length,'Vergleich','Vergleiche'),fmt(ancient)+' ab 1.000 Jahren')
  set('model','Vorbild & Werk',amount(models.length,'Beleg','Belege'),s.peak?'Alle im Zeitraum':fmt(long)+' ab 1.000 Jahren')
  parts.type.dataset.inspect=s.peak?'peaks':'type'
  if(s.peak){
   const former=all.filter(x=>formerly(x,s)).length
   set('type','Weltspitze',verdicts.ready?amount(selection.length,'Werk','Werke'):'Nicht geladen','von '+fmt(former)+' früheren')
   parts.type.title='Bestätigte Werke im Zeitfenster öffnen · '+fmt(selection.length)+' von '+fmt(former)+' früher ausgewählten'
  }else set('type',small.matches?'Typen · autom.':'Typvergleich',amount(types.length,'Paar','Paare'),s.peak?'Alle im Zeitraum':fmt(remote)+' überregional')
  for(const el of document.querySelectorAll('#legend button')){
   const k=el.dataset.cat,n=k==='all'?shown.length:byKind[k]||0
   const num=el.querySelector('b')
   if(num&&num.textContent!==fmt(n))num.textContent=fmt(n)
   el.title=(k==='all'?'Alle':cat[k].label)+' · '+count(n)+' in der Auswahl'
  }
  dateNotice(shown,partial)
 }
 // Broad ranges reappear in many windows. The figures follow the visible selection and the existing date filter.
 function dateNotice(shown,partial){
  const note=$('#date-note'),chip=$('#map-dating'),tight=$('#date-tight'),series=s.topic.startsWith('messung-')
  const wide=series?[]:shown.filter(broad),full=s.a===lo&&s.b===hi,bounded=s.dating.startsWith('innen')
  const longest=wide.reduce((n,x)=>Math.max(n,dateWidth(x)),0),rough=series||full?0:shown.filter(x=>x.time==='Näherung').length
  note.hidden=series||!shown.length||!wide.length&&!partial&&!bounded
  chip.hidden=!wide.length
  if(!note.hidden){
   const [head,text]=note.querySelectorAll('span')
   head.textContent=wide.length?fmt(wide.length)+' von '+fmt(shown.length)+(shown.length===1?' Treffer ist':' Treffern sind')+' weit datiert.':partial?fmt(partial)+' von '+fmt(shown.length)+(shown.length===1?' Treffer reicht':' Treffern reichen')+' über das Zeitfenster hinaus.':'Nur Datierungen ganz im Zeitfenster.'
   text.textContent=(wide.length?'Mehr als '+fmt(wideFrom)+' Jahre, höchstens '+fmt(longest)+'. Solche Einträge erscheinen in vielen Zeitfenstern. ':'')
    +(full?'Ein Treffer in einem engen Zeitfenster belegt dann kein genaues Entstehungsjahr.':partial?s.a===s.b?'Ein Treffer beim Jahr '+year(yr(s.a))+' ist kein Beleg genau für dieses Jahr.':'Ein überlappender Treffer ist kein Beleg genau für diesen Zeitraum.':'Alle Treffer liegen mit ihrer gesamten Datierung in diesem Zeitraum.')
    +(rough?' '+fmt(rough)+(rough===1?' Angabe ist eine Näherung':' Angaben sind Näherungen')+' („um“).':'')
   tight.textContent=bounded?'Auch überlappende Datierungen zeigen':'Nur Datierungen ganz im Zeitfenster'
   $('#date-wide').hidden=!wide.length
   tight.hidden=full||!bounded&&!['alle','ohne'].includes(s.dating)
  }
  if(!chip.hidden){
   chip.textContent=fmt(wide.length)+' von '+fmt(shown.length)+' weit datiert'
   chip.title='Datierungsspanne über '+fmt(wideFrom)+' Jahre · Werke anzeigen'
  }
 }
 function empty(){
  if(!s.peak||!windowRows.length||visible.length)return null
  const button='Alle '+fmt(windowRows.length)+' anzeigen',former=windowRows.filter(x=>x.level.peak31).length
  if(!verdicts.ready)return {title:'Weltspitze nicht verfügbar',note:'Die Entscheidungen der strengen Prüfung konnten nicht geladen werden. Deshalb ist hier kein Werk ausgewiesen.',button}
  if(!former)return {title:'Keine Weltspitze ausgewiesen',note:'Keines der Werke in diesem Ausschnitt gehörte zur früheren Auswahl. Nur sie wurde streng geprüft.',button}
  if(windowRows.some(x=>x.level.peak))return {title:'Kein Treffer für dieses Kriterium',note:'Es gibt hier bestätigte Werke, aber keines unter dem gewählten Kriterium.',button}
  return {title:'Keine Weltspitze bestätigt',note:former===1?'Hier liegt ein früher ausgewähltes Werk. Die strenge Prüfung hat es nicht bestätigt.':'Hier liegen '+fmt(former)+' früher ausgewählte Werke. Die strenge Prüfung hat keines davon bestätigt.',button}
 }
 function groups(){
  const timing='Die Gruppen „Ganz im Zeitraum“ und „Überlappend“ trennen die Datierungen. Eine breite Zeitspanne erlaubt keine Zuordnung zu einem genauen Jahr.'
  return {
   visible:['Aktuelle Auswahl',visible,timing],
   inside:['Ganz im Zeitraum',visible.filter(x=>within(x,s)),'Die gesamte Datierung liegt im gewählten Zeitfenster. Geschätzte Datierungen bleiben Näherungswerte.'],
   partial:['Überlappend',visible.filter(x=>!x.timeOpen&&!within(x,s)),'Ein Teil der Datierung liegt vor oder nach dem gewählten Zeitfenster.'],
   unknown:['Ohne Datierung',visible.filter(x=>x.timeOpen),'Zeitlich offene Stücke erscheinen nur in der Gesamtansicht.'],
   all:['Alle Werke',windowRows,'Alle Werke im gewählten Zeitraum mit den gesetzten Filtern.'],
   judged:['Werkurteile',windowRows.filter(assessed),'Einzelurteile bewerten den Beitrag des ganzen Werks. Die frühere Spitzenauswahl entstand aus dieser Gruppe.'],
   werk32:['Neu mit Werkurteil',windowRows.filter(x=>x.level.scope32==='werk'),'Bei diesen Werken lässt sich erklären, wie die einzelnen Merkmale zusammenwirken. Öffne ein Werk, um die neue Begründung und das frühere Teilurteil zu lesen.'],
   ...trailGroups(windowRows),
   runde30:['Nachprüfung der 53 Fälle',windowRows.filter(x=>x.level.scope30),'Nachprüfung der zuvor offenen Einträge. Auch eine begründete Grenze der Beurteilbarkeit ist hier dokumentiert.'],
   former:['Frühere Auswahl',windowRows.filter(x=>formerly(x,s)),'Die frühere Spitzenauswahl im Zeitfenster. Sie beruhte auf weiter gefassten Maßstäben. Unter jedem Werk steht das Ergebnis der strengen Prüfung.'],
   unconfirmed:['Früher ausgewählt, nicht bestätigt',windowRows.filter(x=>formerly(x,s)&&!x.level.peak),verdicts.ready?'Für diese Werke ist der weltweite Rang nicht nachgewiesen. Die Begründung nennt den Grund.':'Die Entscheidungen der strengen Prüfung konnten nicht geladen werden.'],
   kern30:['Frühere Kernauswahl',windowRows.filter(x=>formerly(x,s)&&!x.level.add31),'Die frühere Spitzenauswahl vor ihrer Erweiterung. Das gewählte Kriterium gilt auch hier.'],
   neu30:['Frühere Erweiterung',windowRows.filter(x=>formerly(x,s)&&x.level.add31),'Die Werke, die später zur früheren Spitzenauswahl hinzukamen.'],
   limited:['Teilurteile',windowRows.filter(limitedReview),'Belegt ist eine bestimmte Form, eine Technik oder ein Vorbild. Aus diesem Befund ergibt sich noch kein Rang des Werks.'],
   images:['Bildprüfung',windowRows.filter(x=>x.level.scope28),'Die 2.509 zuvor offenen Einträge im gewählten Zeitraum. Im Detail lässt sich das neue Urteil mit der früheren Begründung vergleichen.'],
   pairedImages:['Direkte Bildvergleiche',windowRows.filter(x=>x.level.peer28),'Öffne ein Werk und wähle „Vergleichen“. Die beiden Abbildungen und ihre Besonderheiten stehen dann nebeneinander. Das Vergleichsstück kann außerhalb des Zeitfensters liegen.'],
   imagePeaks:['Frühere Spitze nach Bildprüfung',windowRows.filter(x=>formerly(x,s)&&x.level.scope28&&!x.level.add31),'Diese Werke erfüllten damals nach dem Abgleich von Bild und Quellen ein Spitzenkriterium.'],
   objects:['Einzelprüfung · Objekte und Skulpturen',windowRows.filter(x=>x.level.scope27),'Die zuvor offenen Objekte und Skulpturen im Zeitfenster. Die Begründung erklärt, wie weit die Katalogangaben ein Urteil erlauben.'],
   newPeaks:['Frühere Spitze der Einzelprüfung',windowRows.filter(x=>formerly(x,s)&&x.level.scope27==='werk'&&!x.level.add31),'Damals neu ausgewählte Werke aus der Einzelprüfung von 4.486 Objekten und Skulpturen. Zeitraum und Spitzenkriterium gelten auch hier.'],
   round:['Vorherige Prüfung',windowRows.filter(x=>x.level.scope26),'Alle Einträge aus der Prüfung von 20.560 Werken im Zeitfenster. Die Liste zeigt das aktuelle Urteil.'],
   pending:['Ohne Wertung',windowRows.filter(undecided),'Die verfügbaren Belege reichen für ein Urteil nicht aus. Die Einträge erläutern die jeweilige Grenze.'],
   peaks:['Weltspitze',selection,verdicts.ready?'Nachgewiesen im internationalen Spitzenfeld desselben Fachs zur Entstehungszeit. Die Begründung nennt den Vergleich. Fachbelege stehen beim Werk.':'Die Entscheidungen der strengen Prüfung konnten nicht geladen werden.'],
   wide:['Weit datiert',visible.filter(broad),'Die Datierung umfasst mehr als '+fmt(wideFrom)+' Jahre. Solche Werke erscheinen in vielen Zeitfenstern. Ein Treffer belegt kein genaues Entstehungsjahr. Die längsten Spannen stehen oben.'],
   places:['Mit Kartenpunkt',mapped,'Die Ortsangabe kann die Herstellung, den Fund, eine Aufführung oder eine Vorlage bezeichnen. Die Rangfolge zählt die Einträge je heutigem Gebiet.'],
   unplaced:['Ohne Kartenpunkt',visible.filter(x=>x.unplaced),'Die Quelle erlaubt keine eindeutige geografische Zuordnung.'],
   earlier:['Merkmal früher belegt',older,'Der bisherige Vergleich umfasst auch ähnliche Werktypen und Werkstoffe. Für einzelne Verfahren und Motive wähle „Frühere Beispiele“.'],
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
  if(key==='judged'&&s.source==='werk32'&&evaluation)key='werk32'
  if(key==='spuren29')key=trailModes.includes(s.source)?s.source:records[key][1].length?key:'studien29'
  selector.value=key==='judged'&&!evaluation?(windowRows.some(limitedReview)?'limited':'pending'):key==='places'&&!mapped.length?'unplaced':key
  select()
  dialog.showModal()
  dialog.scrollTop=0
 }
 const tabs=$('#trail-tabs')
 tabs.onclick=e=>{const key=e.target.closest('[data-trace]')?.dataset.trace;if(key){selector.value=key;select()}}
 function distance(x){
  if(!trailModes.includes(mode)||mode==='vorlage29')return priorDistance(x)
  if(mode==='technik29'||mode==='form29')return focusTrail(x,mode)?.min??-1
  return x.trail.rows[0]?.min??-1
 }
 function select(){
  mode=selector.value;location='';page=0
  const [name,rows,note]=records[mode]
  const followsMode=['visible','inside','partial','unknown','places','unplaced','earlier','peaks','wide'].includes(mode)
  $('#window-mode').textContent=(followsMode&&s.peak?'Weltspitze':'Gesamtes Zeitfenster')+' · '+name
  $('#window-note').textContent=note
  const traced=trailModes.includes(mode)
  const awards=['peaks','former','unconfirmed'].includes(mode)
  const reviews=['judged','werk32','limited','pending'].includes(mode)
  tabs.hidden=!(traced||awards||reviews)
  tabs.innerHTML=traced?[['spuren29','Früher'],['technik29','Technik'],['form29','Gestaltung'],['beide29','Beides'],['kombi29','Am selben Werk'],['ohne29','Ohne Treffer']].map(([key,title])=>'<button data-trace="'+key+'" aria-pressed="'+(mode===key)+'">'+title+' <b>'+fmt(records[key][1].length)+'</b></button>').join(''):''
  if(awards)tabs.innerHTML=[['peaks','Weltspitze'],['former','Früher ausgewählt'],['unconfirmed','Nicht bestätigt']].map(([key,title])=>'<button data-trace="'+key+'" aria-pressed="'+(mode===key)+'">'+title+' <b>'+fmt(records[key][1].length)+'</b></button>').join('')
  if(reviews)tabs.innerHTML=[['judged','Werkurteile'],['werk32','Davon neu'],['limited','Teilurteile'],['pending','Ohne Wertung']].map(([key,title])=>'<button data-trace="'+key+'" aria-pressed="'+(mode===key)+'">'+title+' <b>'+fmt(records[key][1].length)+'</b></button>').join('')
  group=rows.slice()
  if(traced)group.sort((x,y)=>Number(!!y.trail.note&&y.trail.noteKey===focusTrail(y,mode)?.k)-Number(!!x.trail.note&&x.trail.noteKey===focusTrail(x,mode)?.k)||distance(y)-distance(x))
  if(['model','forms','type','remote','earlier'].includes(mode))group.sort(maxDistance)
  if(mode==='wide')group.sort((a,b)=>dateWidth(b)-dateWidth(a))
  const countries=new Map()
  for(const x of group)if(placed(x))countries.set(x.country,(countries.get(x.country)||0)+1)
  places.hidden=!countries.size
  places.innerHTML='<option value="">Alle Gebiete</option>'+[...countries].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'de')).map(([name,n])=>'<option value="'+esc(name)+'">'+esc(name)+' · '+fmt(n)+'</option>').join('')
  $('#window-lag').hidden=!(traced&&!['ohne29','vorlage29'].includes(mode))&&!['model','forms','type','remote','earlier'].includes(mode)
  $('#window-millennium').checked=false
  fill()
 }
 function fill(){
  const long=$('#window-millennium').checked
  matches=group.filter(x=>(!location||placed(x)&&x.country===location)&&(!long||distance(x)>=1000))
  const start=page*12
  list.innerHTML=matches.slice(start,start+12).map(x=>{
   if(trailModes.includes(mode)&&mode!=='vorlage29'){
    const primary=focusTrail(x,mode),r=long&&primary?.min<1000?x.trail.rows[0]:primary
    const desc=mode==='kombi29'?x.trail.t.label+' · '+x.trail.g.label+' · '+timeGap([r.min,r.max])+' früher':r?(r.k==='t'?'Technik':'Gestaltung')+' · '+r.label+' · '+(r.min===r.max?'':'mind. ')+fmt(r.min)+(r.min===1?' Jahr':' Jahre')+' früher':x.trail.tWhy===x.trail.gWhy?x.trail.tWhy:'Technik · '+x.trail.tWhy+' Gestaltung · '+x.trail.gWhy
    const hint=r?'Früher · '+date(r.y)+' · '+esc(point(r.y)):'Katalogabgleich'
    return `<div class="read-row trace-row"><button data-open="${x.id}">${art(x)}<span><small>${date(x)} · ${esc(point(x))}</small><b>${esc(x.title)}</b><span>${esc(desc)}</span><small>${hint}</small></span></button>${r?`<button class="read-prior" data-duo="${x.id}" data-with="${r.y.id}" title="${esc(r.y.title)}" aria-label="Mit ${esc(r.y.title)} vergleichen">${art(r.y)}<small>Vergleichen</small></button>`:''}</div>`
   }
   const r=reference(x,lookup,'earlier'),a=!x.model&&x.level.other&&lookup(x.level.other)
   const past=['former','unconfirmed','kern30','neu30','imagePeaks','newPeaks'].includes(mode),decided=past&&x.level.global32?.reason
   const meaning=decided?decided:mode!=='earlier'&&(x.level.scope31||x.level.scope28||x.level.scope27||assessed(x)||undecided(x))?statement(x,review.get(x))||x.note:r?r.key+' · '+r.label+' · '+r.when+' · '+r.gap:x.level.reason||x.note||'Urteil offen'
   const label=past&&outcome(x)?'<span class="judgement">'+esc(outcome(x))+'</span>':assessed(x)?badge(x,true):'<span class="judgement">'+reviewStatus(x)+'</span>'
   return '<div class="read-row"><button data-open="'+x.id+'">'+art(x)+'<span><small>'+date(x)+(broadInfo(x)?' · '+esc(broadInfo(x)):'')+' · '+esc(x.unplaced?'Ort offen':point(x))+' · '+esc(x.where)+'</small><b>'+esc(x.title)+'</b><span>'+esc(meaning)+'</span>'+label+'</span></button>'+(a&&(r||mode==='type'||mode==='remote')?'<button class="read-prior" data-open="'+a.id+'" title="Älteres Werk öffnen">'+art(a)+'<small>'+(x.level.relation==='hinweis'?'Suchhinweis':'Früher')+' · '+date(a)+'</small></button>':'')+'</div>'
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
