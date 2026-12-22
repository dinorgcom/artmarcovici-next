import {fmt,esc,span,date,point,art,icon,external} from './shared.js'

// Each axis has a catalogue finding, or one of three explicit reasons for a missing comparison.
const axis={t:'Technik',g:'Gestaltung'}
const names={o:'Originaltitel',b:'Titel',m:'Material und Technik',s:'Motivschlagwort des Met',n:'Objektname',c:'Technik',d:'Beschreibung',u:'Objektart'}
const missing={n:'Kein spezifisches Merkmal für den Abgleich erfasst.',z:'Ähnliche Werke überschneiden sich zeitlich. Keines ist eindeutig früher datiert.',e:'Kein früheres Vergleichsstück mit diesem Merkmal in der damaligen Sparte gefunden.'}
export const trailModes=['spuren29','technik29','form29','beide29','kombi29','weit29','ohne29','vorlage29','studien29','beispiele29']
const keys=['t','g']
const site='https://biest.com/kulturatlas?'
export function connectTrails(entries,find,data){
 for(const x of entries){
  const row=data[x.id]
  if(!row)continue
  const trail={rows:[],note:row.note,noteKey:row.noteKey}
  for(const k of keys){
   const rec=row[k]
   if(!Array.isArray(rec)){trail[k]=null;trail[k+'Why']=missing[rec];continue}
   const [id,label,field,sample,otherField,otherSample,n]=rec,y=find(id)
   if(!y||y.to>=x.from||(y.g29??y.g)!==(x.g29??x.g))throw Error('Fehler im Zeitabgleich '+x.id)
   const r={k,label,field,sample,otherField,otherSample,n,y,min:x.from-y.to,max:x.to-y.from}
   trail.rows.push(r);trail[k]=r
  }
  trail.rows.sort((a,b)=>b.min-a.min)
  trail.first=trail[trail.noteKey]||trail.rows[0]
  trail.long=trail.rows.some(r=>r.min>=1000)
  x.trail=trail
 }
}
export function fitsTrail(x,key){
 const t=x.trail
 if(!t)return false
 switch(key){
  case 'studien29':return true
  case 'spuren29':return !!t.first
  case 'technik29':return !!t.t
  case 'form29':return !!t.g
  case 'beide29':return !!(t.t&&t.g)
  case 'kombi29':return !!t.t&&t.t.y===t.g?.y
  case 'weit29':return t.long
  case 'ohne29':return !t.first
  case 'vorlage29':return !!x.model
  case 'beispiele29':return !!t.note
  default:return false
 }
}
export const focusTrail=(x,k)=>k==='technik29'?x.trail?.t:k==='form29'?x.trail?.g:k==='weit29'?x.trail?.rows[0]:x.trail?.first
const period=r=>fmt(r.min)+(r.min===r.max?'':'–'+fmt(r.max))+(r.max===1?' Jahr':' Jahre')
export function shortTrail(r){
 return {key:axis[r.k]+' früher',label:r.label+' · '+point(r.y),when:date(r.y),gap:period(r)}
}
const proof=(f,s)=>names[f]+' · „'+s+'“'
const compare=(i,j)=>site+'ansicht=vergleich&thema=werke&a='+i+'&b='+j
const statement='Die Datierungen beziehen sich auf die Werke. Eine Übernahme oder Ersterfindung ist damit nicht belegt.'
export function detailTrail(x){
 const t=x.trail
 if(!t)return ''
 const part=k=>{
  const r=t[k]
  if(!r)return '<small class="trace-no"><b>'+axis[k]+'</b> · '+esc(t[k+'Why'])+'</small>'
  const {y}=r
  return `<article class="preceding trail-hit" data-axis="${k}">
   <strong>${axis[k]} · ${esc(r.label)}</strong>
   <div><button data-related="${y.id}">${art(y)}<span><b>${esc(y.title)}</b><small>${date(y)} · ${esc(point(y))}</small></span></button>
   <button class="match-btn" data-duo="${x.id}" data-with="${y.id}" aria-label="${esc(axis[k]+' mit '+y.title+' vergleichen')}">${icon('scale',18)}<span>Vergleichen</span></button></div>
   <small>${period(r)} früher · ${fmt(r.n)} ${r.n===1?'früherer Treffer':'frühere Treffer'} in der damaligen Sparte</small>
   <details><summary>Katalogbelege ansehen</summary><p>${external(x.ref,'Dieses Werk')} · ${esc(proof(r.field,r.sample))}</p><p>${external(y.ref,'Früheres Werk')} · ${esc(proof(r.otherField,r.otherSample))}</p></details>
  </article>`
 }
 return `<section class="trail-block"><h4>Technik und Gestaltung im Zeitvergleich</h4>
  ${t.note?'<p>'+esc(t.note)+'</p>':''}
  ${keys.filter(k=>t[k]).map(part).join('')}${keys.filter(k=>!t[k]).map(part).join('')}
  <small>${t.first?'Automatischer Katalogabgleich nach damaliger Sparte. '+statement:'Der automatische Abgleich erfasst nur ausgewählte Merkmale. Ein fehlender Treffer ist kein Hinweis auf eine Neuerung.'}${x.model?' Das vom Museum genannte Vorbild ist gesondert ausgewiesen.':''}</small></section>`
}
export function pairedTrail(pair){
 const x=pair.find((a,i)=>a.trail?.rows.some(r=>r.y===pair[1-i]))
 if(!x)return ''
 const links=x.trail.rows.filter(r=>pair.includes(r.y))
 return links.map(r=>`<div class="duo-visual duo-trail"><b>${axis[r.k]} · ${esc(r.label)} · ${period(r)} Abstand</b>${x.trail.note&&x.trail.noteKey===r.k?'<p>'+esc(x.trail.note)+'</p>':''}
 <div>${pair.map(a=>`<span>${external(a.ref,(a===x?'Jüngeres':'Älteres')+' Werk')}<br>${esc(a===x?proof(r.field,r.sample):proof(r.otherField,r.otherSample))}</span>`).join('')}</div>
 <small>${statement}</small></div>`).join('')
}
export const trailFields=['Abgleich der Teilurteile',...keys.flatMap(k=>['Befund','Früheres Werk · ID','Früheres Werk · Titel','Datierung früher','Kleinster Abstand','Größter Abstand','Katalogbeleg hier','Katalogbeleg früher','Quelle früher','Vergleich öffnen','Zahl früherer Treffer'].map(label=>axis[k]+' · '+label)),'Kommentar zum Werkpaar']
export function trailColumns(x){
 const t=x.trail
 if(!t)return trailFields.map(()=>'')
 return [t.first?'Früheres Merkmal':'Kein eindeutiges früheres Merkmal',...keys.flatMap(k=>{
  const r=t[k]
  if(!r)return [t[k+'Why'],...Array(10).fill('')]
  const {y}=r
  return [r.label,y.id,y.title,span(y.start,y.end),r.min,r.max,proof(r.field,r.sample),proof(r.otherField,r.otherSample),y.ref,compare(x.id,y.id),r.n]
 }),t.note||'']
}
export function trailGroups(rows){
 const note='Der Filter gilt für das jüngere Werk. Das frühere Beispiel kann außerhalb des Zeitfensters liegen. '
 const definitions={
  spuren29:['Frühere Beispiele',note+'Jedes damals geprüfte Werk zählt einmal. Ein Klick auf das ältere Bild öffnet beide Werke.'],
  technik29:['Technik',note+'Gemeint sind auch ausdrücklich genannte Kombinationen aus Malmittel und Bildträger. Das Verfahren kann nur einen Teil betreffen.'],
  form29:['Gestaltung',note+'Die Kataloge nennen dieselbe Form, dasselbe Format oder ein gemeinsames Motiv.'],
  beide29:['Beide Bereiche',note+'Die beiden Belege können von verschiedenen Werken stammen. Für ein einzelnes gemeinsames Vergleichswerk wähle „Beide Merkmale am selben Werk“. Öffne das jüngere Werk für beide Vergleiche.'],
  kombi29:['Beide Merkmale am selben Werk',note+'Technik und Gestaltung sind am selben früheren Stück belegt. „Vergleichen“ zeigt beide Befunde nebeneinander.'],
  weit29:['Mindestens 1.000 Jahre',note+'Der kleinste mögliche Abstand beträgt in mindestens einem der beiden Bereiche 1.000 Jahre.'],
  ohne29:['Ohne früheren Treffer','Kein sicher älteres Werk mit passendem Einzelmerkmal im Abgleich der Sparte. Andere Vergleichstypen, etwa zur Gattung oder Vorlage, bleiben separat erhalten.'],
  vorlage29:['Mit datierter Vorlage','Diese Teilurteile beziehen sich auf Reproduktionen und Faksimiles. Die im Museumskatalog genannte Vorlage ist gesondert datiert.'],
  studien29:['Alle damals geprüften Werke','Der systematische Katalogabgleich sucht in der damaligen Sparte nach früheren Verfahren, Formen und Motiven. '+statement],
  beispiele29:['Vertiefte Werkpaare','Die Quellen beider Werke wurden zusätzlich geprüft. '+statement]
 }
 return Object.fromEntries(trailModes.map(k=>[k,[definitions[k][0],rows.filter(x=>fitsTrail(x,k)),definitions[k][1]]]))
}
export function trailIntro(rows){
 const count=k=>fmt(rows.filter(x=>fitsTrail(x,k)).length)
 const link=(k,s)=>'<a href="?bestand='+k+'&amp;ansicht=chronik">'+count(k)+' '+s+'</a>'
 return `<section class="m-row" id="spuren"><h3>Technik und Gestaltung</h3><div class="how">
 <p>Für ${link('studien29','damalige Teilurteile')} haben wir nach früheren Beispielen innerhalb der damaligen Sparte gesucht. ${link('spuren29','Werke')} haben mindestens einen Treffer. Bei ${link('technik29','Werken')} ist es ein Verfahren oder eine Kombination von Malmittel und Träger, bei ${link('form29','Werken')} eine Form, ein Format oder ein Motiv. ${link('beide29','Werke')} zählen in beiden Gruppen. Bei ${link('kombi29','dieser Werke')} führt beides zum selben früheren Stück.</p>
 <p>In der Karte öffnet „Technik &amp; Form“ die Liste zum Zeitfenster. Gefiltert wird das jüngere Werk. Der ältere Beleg muss vor dessen frühestem Datum enden. Bei ${link('weit29','Werken')} liegen mindestens 1.000 Jahre dazwischen. Die Rechnung überspringt das Jahr null und behält die Unsicherheit der Katalogdatierung bei.</p>
 <p>Die <a href="?ansicht=vergleich&amp;thema=werke&amp;a=met-309326&amp;b=met-309508">beiden Gefäße aus Peru</a> zeigen einen Bügelausguss. Ein ähnliches Merkmal belegt weder eine direkte Vorlage noch die Übertragung einer Technik. ${link('vorlage29','Reproduktionen und Faksimiles')} mit datiertem Vorbild sind zusätzlich getrennt abrufbar.</p>
 <p>Die KI-gestützte Suche nutzt Titel, Material- und Technikangaben und Motivschlagworte. Luna und Claude Opus 5.6 erarbeiteten Suchregeln. Astra 6.3 prüfte und ergänzte Regeln und kontrollierte Stichproben. Alle Paare wurden automatisch auf Belegstellen und Datierung geprüft. Nur bei den ${link('beispiele29','vertieften Werkpaaren')} haben wir die hier erläuterte Auswahl zusätzlich einzeln nachgelesen.</p>
 <p>Vorrang haben spezifische Merkmale und weitere Gemeinsamkeiten. Bei allgemeinen Verfahren wie Glasieren wird zusätzlich die Materialgruppe berücksichtigt. Bei sonst gleicher Eignung bevorzugen wir den früher endenden Beleg. Für die vertieften Beispiele wurde das Werkpaar einzeln ausgewählt. Das ist keine Suche nach dem weltweiten Ursprung. ${link('ohne29','Werke')} ohne Treffer können Lücken im Bestand oder in der Beschreibung widerspiegeln. Der Grundvergleich enthält auch Übereinstimmungen bei Gattungen und Werkstoffen. Die <a href="?bestand=datum29&amp;ansicht=chronik">korrigierten Datierungen</a> sind direkt nachzusehen.</p>
 </div></section>`
}
