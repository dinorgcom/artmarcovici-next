import {studies} from './einordnung.js'
import {juxtapose} from './gegenueber.js'
import {connections} from './wege.js'
import {knowledge,spans} from './stand.js'
import {$,esc,icon,art,fmt,date,place,year,point,download,external,at,ord,yr,span,clamp} from './shared.js'
const florence='kuppel-von-santa-maria-del-fiore'
const cases=[
 {id:'hang',name:'Um 1450',q:'Was war um 1450 möglich?',detail:'Zwei Bauaufgaben derselben Zeit. Der Vergleich mit älteren Lösungen zeigt, welche Probleme die Bauleute jeweils bewältigten.',items:[
  [florence,'45,5 m','Inneres Kuppelmaß','Neue Bauausführung','In Florenz mussten die Maurer eine offene, achteckige Vierung hoch über dem Kirchenboden schließen. Brunelleschi kombinierte zwei Schalen mit einem Mauerverband, der während des Baus Stabilität gab.','Der Innenraum des Pantheons in Rom misst 43,3 m. Auch zwei Schalen gab es bereits, etwa in Soltanije. Neu war, wie Brunelleschi eine so weite Öffnung in dieser Höhe ohne raumfüllendes Lehrgerüst überwölbte.','https://duomo.firenze.it/en/discover/dome','Domwerk Florenz'],
  ['machu-picchu','749 m','Länge des Versorgungskanals','Anpassung an den Standort','Die Inka führten Quellwasser im natürlichen Gefälle über einen schmalen Berghang zu einer Folge von 16 Brunnen. Terrassen und Entwässerung waren für den Umgang mit Niederschlägen entscheidend.','Gegenüber dem langen Kanal der Alhambra fällt die Strecke kurz aus. Das Gefälle am Hang und die Versorgung der Brunnen waren hier entscheidend. Für einen Leistungsvergleich fehlen einheitliche Durchflusswerte.','https://ascelibrary.com/doi/abs/10.1061/%28ASCE%290733-9429%281997%29123%3A10%28838%29','Wright, Kelly & Valencia Zegarra · ASCE']
 ],other:['pantheon','oldscheitu-mausoleum','moschee-und-madrasa-des-sultans-hasan','wasserversorgung-von-machu-picchu','kathedrale-von-beauvais-erster-chor','wassergarten-von-tipon','westlicher-baray-von-angkor','tempel-iv-von-tikal','acequia-real-der-alhambra','doppelleitung-von-chapultepec']},
 {id:'neu',name:'Was war neu?',items:[]},
 {id:'werke',name:'Zwei Werke',items:[]},
 {id:'druck',name:'Buchdruck',q:'Wann wurde mit einzelnen Lettern gedruckt?',detail:'Drei Zeugnisse aus Asien und Europa. Die Datierung erklärt die Reihenfolge. Eine direkte Verbindung benötigt zusätzliche Quellen.',items:[
  ['bewegliche-lettern-aus-ton','Ton','Bewegliche Zeichen','Schriftlich beschrieben','Shen Kuo beschreibt, wie Bi Sheng Zeichen aus Ton zu wechselnden Druckformen zusammenstellte. Die Beschreibung ist jünger als die berichteten Versuche.','Eine historische Beschreibung erlaubt andere Schlüsse als ein datiertes Druckexemplar.','https://www.getty.edu/news/a-beginners-guide-to-the-renaissance-book/','Getty Museum'],
  ['jikji','Metall','Erhaltener Druck','Objektbeleg','Im Tempel Heungdeok wurde 1377 ein buddhistisches Werk mit beweglichen Metalllettern gedruckt. Ein Band blieb erhalten.','Dieses Exemplar belegt, dass die Technik damals in Korea eingesetzt wurde. Seine Datierung verrät kein exaktes Erfindungsjahr.','https://blogs.loc.gov/preservation/2023/05/jikji-gutenberg/','Library of Congress'],
  ['gutenberg-bibel','Metall','Druck einer umfangreichen Bibel','Übertragung offen','In Mainz griffen Herstellung der Lettern, Satz, Druckfarbe und Presse für einen groß angelegten Buchdruck ineinander.','Ein zeitlicher Vorsprung Koreas ist belegt. Ein direkter Weg von der Werkstatt in Cheongju zu Gutenberg ist bisher nicht nachgewiesen.','https://www.loc.gov/exhibits/bibles/interactives/gutenberg/index.html','Library of Congress']
 ],other:['diamant-sutra-von-dunhuang','papierwerkstatten-in-bagdad','papiermuhlen-von-fabriano']},
 {id:'zeit',name:'Zeitmessung',q:'Was konnte eine Uhr leisten?',detail:'Vom öffentlichen Stundensignal bis zur Navigation auf See. Hier sind Zweck, Prüfverfahren und Zeitspanne für die Einordnung entscheidend.',items:[
  ['turmuhr-von-salisbury','Stundenschlag','Öffentliche Zeitangabe','Mechanische Funktion','Das Werk gab die Stunden akustisch an. Sein frühes Entstehungsjahr wird in der Forschung diskutiert.','Es fehlt eine vergleichbare Messreihe zur täglichen Gangabweichung des ursprünglichen Werks.','https://www.salisburycathedral.org.uk/discover/what-to-see/','Salisbury Cathedral'],
  ['pendeluhr-von-huygens','< 1 min','Fehler pro Tag','Regelmäßiger Takt','Die frühe Pendeluhr von Huygens wich laut NIST um weniger als eine Minute pro Tag ab. Verbesserungen senkten den Fehler auf unter zehn Sekunden täglich.','Der Wert betrifft einen ruhenden Zeitmesser. Schiffsbewegungen verändern die Bedingungen beträchtlich.','https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution','NIST'],
  ['marinezeitmesser-h4','5,1 s','Verlust in 81 Tagen','Seereise von 1761 bis 1762','Harrisons Uhr wurde auf der Fahrt nach Jamaika getestet. Das Seiko Museum nennt eine Gesamtabweichung von 5,1 Sekunden.','Eine einzelne Endabweichung ist kein Maß für die größte tägliche Abweichung. Daher gibt es hier keine gemeinsame Rangzahl.','https://museum.seiko.co.jp/en/knowledge/inventors_02/','Seiko Museum']
 ],other:['wasseruhr-von-karnak','astronomischer-uhrturm-von-kaifeng','elefantenuhr-des-al-dschazari','prager-rathausuhr','schiffsuhr-h1']},
 {id:'wege',name:'Wissenstransfer',items:[]}
]
export function comparison(entries,measures,find,save,trails,links,geo,profiles,matches){
 const el=$('#compare'),ways=connections(links,find,geo,save)
 let current='hang',selected='',horizon=0,matched=new Map()
 for(const d of cases)for(const item of d.items){
  if(!matched.has(item[0]))matched.set(item[0],{key:d.id,str:item[3],number:item[1]+' · '+item[2]})
 }
 matched.set('wasserversorgung-von-machu-picchu',{key:'hang',str:'Wassertechnik am Hang',number:'749 m · Versorgungskanal'})
 for(const set of measures){
  let peak=0,record=null
  set.rows=set.data.map(([id,y,num,title,location,reason,url,source,label,kind])=>{
   const prev=peak,leader=record,skip=!!kind
   if(!skip&&num>peak){peak=num;record=id}
   const x=find(id)
   if(!x)throw Error('Fehlender Messpunkt '+id)
   const row={unit:set.unit,x,y,num,title,location,reason,url,source,label:label||year(y),kind,skip,prev,peak,leader,id}
   matched.set(id,{key:set.key,str:set.metric,number:fmt(num,3)+' '+set.unit,row,set})
   return row
  })
 }
 const review=studies(profiles,find,save,x=>!!matched.get(x.id)?.row)
 const duo=juxtapose(entries,find,review,save,matches)
 const now=knowledge(trails,measures,find,save,entries)
 const scope=n=>spans.includes(n)?n:0
 const lower=(y,n=horizon)=>yr(Math.max(ord(-20000),ord(y)-n+1))
 const precedents=(d,x,n=horizon)=>d.rows.filter(r=>!r.skip&&r.y<x.y&&(!n||r.y>=lower(x.y,n)))
 function measured(d,n=horizon){
  if(!n)return d.rows
  return d.rows.map(x=>{
   const high=precedents(d,x,n).reduce((a,b)=>a&&a.num>=b.num?a:b,null),prev=high?.num||0
   return {...x,leader:high?.id||null,prev,peak:x.skip?prev:Math.max(prev,x.num)}
  })
 }
 function keyLabel(k){return k==='stand'?'Stichtag':measures.find(s=>s.key===k)?.label||cases.find(v=>v.id===k)?.name}
 function choose(id,n=0){
  const m=matched.get(id)
  if(m){selected=id;current=m.key;horizon=scope(n)}
 }
 function summary(x,n=0){
  const m=matched.get(x.id)
  if(!m)return ''
  let text=m.number
  if(n&&m.row){
   const q=measured(m.set,n).find(z=>z.id===x.id)
   text+=' · '+span(lower(q.y,n),q.y)
  }else if(m.row?.prev&&!m.row.skip)text+=' · '+fmt(m.row.num/m.row.peak*100,1)+(m.row.unit==='km'?' % der bis dahin längsten Leitung der Auswahl':' % des bis dahin größten Werts im Atlas')
  return `<button class="metric-link" data-measure="${x.id}" data-years="${n}"><span><small>${m.str}</small>${esc(text)}</span>${icon('arrow-right')}</button>`
 }
 function story(d){
  return `<div class="comparison-title"><div><p class="kicker">Technik im Kontext</p><h2>${d.q}</h2></div><p>${d.detail}</p></div>
  <div class="stories ${d.items.length%2===0?'two':''}">${d.items.map(([id,val,metric,status,fact,meaning,url,source])=>{
   const x=find(id),profile=review.get(id==='machu-picchu'?find('wasserversorgung-von-machu-picchu'):x)
   return `<article class="story" data-for="${id}">
     <button class="story-img" data-open="${id}" aria-label="${esc(x.title)} öffnen">${art(x,true)}<span>${date(x)}</span></button>
     <div class="story-info">
      <button class="story-link" data-open="${id}">${esc(x.title)} ${icon('arrow-up-right',19)}</button>
      ${place(x)}
      <div class="stat"><strong>${val}</strong><span>${metric}</span></div>
      <p>${fact}</p>
      <h3>${status}</h3>
      <p>${meaning}</p>
      <div class="story-foot">${external(url,source)}${profile?`<button class="under" data-profile="${profile.key}">Was war neu? ${icon('arrow-right',15)}</button>`:''}<button class="under" data-around="${id}">Zeitumfeld${icon('arrow-right',16)}</button></div>
     </div></article>`
  }).join('')}</div>
  ${d.id==='hang'?`<aside class="moment-links"><b>Vergleichsmaßstäbe für 1450</b>
   <div><button data-measure="${florence}" class="under">Kuppelweite ${icon('arrow-right',16)}</button><button data-measure="kathedrale-von-beauvais-erster-chor" class="under">Gewölbehöhe ${icon('arrow-right',16)}</button>
   <button data-measure="tempel-iv-von-tikal" class="under">Pyramidenhöhe ${icon('arrow-right',16)}</button>
   <button data-measure="wasserversorgung-von-machu-picchu" class="under">Wasserleitungen ${icon('arrow-right',16)}</button>
   <button data-asof="1450" class="under">Alle Messreihen bis 1450 ${icon('arrow-right',16)}</button>
   <button data-pair="kuppeln" class="under">Soltanije und Florenz ${icon('arrow-right',16)}</button>
   <button data-profile="vilcashuaman" class="under">Stufenbau der Inka ${icon('arrow-right',16)}</button>
   <button data-pair="wari" class="under">Wege der Inka ${icon('arrow-right',16)}</button></div></aside>`:''}
  <section class="relate"><h3>Zum Weitervergleichen</h3><div>${d.other.map(find).filter(Boolean).map(x=>`<button data-open="${x.id}">${art(x)}<span><small>${date(x)}</small>${esc(x.title)}</span>${icon('chevron-right',16)}</button>`).join('')}</div></section>`
 }
 function score(x){
  if(x.skip)return x.kind==='mittel'?['Mittlere Höhe','Ein Mittelwert eignet sich hier nur zur Orientierung. Für die Vergleichslinie zählt die volle Höhe eines Baukörpers.']:['Erhaltener Bestand','Das veröffentlichte Maß beschreibt den erhaltenen Bau. Für die ursprüngliche Höhe fehlt hier ein eigener Messwert.']
  if(!x.prev&&horizon)return ['Ohne früheren Vergleich','Für diesen Zeitraum enthält die Reihe keinen früheren vergleichbaren Messwert.']
  if(!x.prev)return ['Erster Wert der Reihe','Es fehlt ein früherer Vergleichswert in dieser Auswahl.']
  const change=100*(x.num/x.prev-1),delta=fmt(Math.abs(change),1)
  return [x.num>x.prev?'Neuer Höchstwert in der Auswahl':x.num===x.prev?'Gleicher Höchstwert in der Auswahl':fmt(x.num/x.peak*100,1)+(x.unit==='km'?' % der bisher längsten Leitung':' % des bisherigen Höchstwerts'),
   change>0?delta+' % über dem früheren Höchstwert.':'']
 }
 function reference(d,x){
  if(x.skip||!x.prev)return ''
  const prior=precedents(d,x)
  const local=prior.filter(r=>r.x.reg===x.x.reg)
  const combined=local.length&&local.length!==prior.length&&local.some(z=>z.id===x.leader)
  function bar(list,where,joined=false){
   if(!list.length)return `<div class="no-ref">${esc(where)} · kein früheres Vergleichsmaß</div>`
   const z=list.reduce((a,b)=>a.num>=b.num?a:b),diff=x.num-z.num
   const age=ord(x.y)-ord(z.y),delta=Math.abs(100*(x.num/z.num-1))
   const count=fmt(list.length)+' '+(list.length===1?'früherer Wert':'frühere Werte')
   const time=age===1?'1 Jahr zuvor':fmt(age)+' Jahre zuvor'
   return `<div class="precedent">
    <small>${esc(where)} · ${count}${joined?` · davon ${local.length} in ${esc(x.x.reg)}`:''}</small>
    <button data-row="${z.id}" aria-label="Früheren Höchstwert öffnen, ${esc(z.x.title)}">
    ${art(z.x)}<span><b>${esc(z.title)} · ${fmt(z.num,3)} ${esc(d.unit)}</b><small>${esc(z.label)} · ${esc(z.location)}</small></span>${icon('arrow-up-right',16)}</button>
    <div><b>${diff?(diff>0?'+':'−')+fmt(delta,1)+' %':'Gleiches Maß'}</b><span>${[z.label,x.label].some(v=>/um |[–]|Jh\.|Ende|Rekonstruktion/.test(v))?'ca. ':''}${time}</span></div>
   </div>`
  }
  return `<div class="references">${bar(prior,(horizon?fmt(horizon)+' Jahre':'Seit Beginn')+' · alle Regionen',combined)}${combined||local.length===prior.length?'':bar(local,x.x.reg)}</div>`
 }
 function alternative(d,x){
  if(x.skip)return ''
  const n=horizon?0:100,prior=precedents(d,x,n)
  if(!prior.length)return ''
  const z=prior.reduce((a,b)=>a.num>=b.num?a:b)
  if(z.id===x.leader||z.num===x.prev)return ''
  const diff=x.num-z.num,delta=Math.abs(100*(x.num/z.num-1))
  const when=n?'Letzte 100 Jahre':'Seit Beginn'
  return `<button data-horizon="${n}" class="alt-base" title="${when} für die Messreihe wählen">
   <span><small>${when} · alle Regionen · ${prior.length} ${prior.length===1?'früherer Wert':'frühere Werte'}</small>
   <b>${esc(z.title)} · ${fmt(z.num,3)} ${esc(d.unit)}</b></span><strong>${diff?(diff>0?'+':'−')+fmt(delta,1)+' %':'Gleiches Maß'}</strong>${icon('arrow-right',16)}
  </button>`
 }
 function measure(d){
  d={...d,rows:measured(d)}
  let chosen=d.rows.find(x=>x.id===selected)||d.rows.find(x=>x.id===d.default)
  selected=chosen.id
  const mx=Math.max(...d.rows.map(v=>v.num))
  const [label,statement]=score(chosen)
  return `<div class="comparison-title"><div><p class="kicker">Messreihe · ${d.rows.length} Beispiele</p><h2>${d.metric}</h2></div><p>${d.info}</p></div>
  <div class="measurement"><div class="graph ${d.key==='wasser'?'water-chart':''}">
   <div class="window-row">
    <label>Zeitraum<select id="ref-window" aria-label="Vergleichszeitraum pro Werk"><option value="0">Seit Beginn</option>${spans.map(n=>`<option value="${n}" ${n===horizon?'selected':''}>Letzte ${fmt(n)} Jahre</option>`).join('')}</select></label>
    <div><small>${esc(chosen.title)}</small><b>${horizon?span(lower(chosen.y),chosen.y):'bis '+year(chosen.y)}</b></div>
   </div>
   <button class="metric-jump" data-card-jump><span><b>${esc(chosen.title)} · ${fmt(chosen.num,3)} ${esc(d.unit)}</b><small>${label}</small></span>${icon('chevron-down',17)}</button>
   <div class="graph-key"><span>Messwert</span><span>Früherer Höchstwert</span><button class="under graph-map" data-series="${d.key}" data-at="${chosen.id}" data-years="${horizon}" data-since="${horizon?lower(chosen.y):-20000}" data-until="${horizon?chosen.y:1800}" title="Messreihe auf der Karte zeigen" aria-label="Messreihe auf der Karte zeigen">${icon('map-pin',16)}Karte</button><button class="toolbtn" title="Messwerte als CSV" aria-label="Messwerte als CSV" data-csv>${icon('download',17)}</button></div>
   <div class="measure-rows">${d.rows.map(x=>`<button class="measure-row ${x.skip?'out':''} ${x.y>chosen.y||horizon&&x.y<lower(chosen.y)?'future':''}" data-row="${x.id}" aria-pressed="${x===chosen}">
    <span class="bar-title"><b>${esc(x.title).replace('Maxentiusbasilika','Maxentius&shy;basilika')}</b><small>${esc(x.label)}</small></span>
    <span class="bar-space"><span style="width:${x.num/mx*100}%"></span>${!x.skip&&x.prev?`<i style="left:${x.prev/mx*100}%"></i>`:''}</span>
    <strong>${fmt(x.num,3)} ${esc(d.unit)}</strong></button>`).join('')}
   </div>
   <div class="graph-info">${d.unit==='t'?'Wähle eine Glocke.':d.unit==='km'?'Wähle eine Wasserleitung.':'Wähle ein Bauwerk.'} ${horizon?'Abgeblendet sind Beispiele außerhalb des gewählten Zeitraums. Der Strich zeigt für jedes Werk den höchsten Messwert aus den '+fmt(horizon-1)+' Jahren davor.':'Spätere Beispiele sind abgeblendet. Der Strich zeigt für jedes Werk den höchsten früheren Messwert in dieser Reihe.'}${d.key==='pyramiden'?' Die Schraffur markiert Bestandsmaße und Mittelwerte.':''}</div>
  </div><article class="story metric-card">
   <button class="graph-jump" data-graph-jump>${icon('chevron-down',17)}Zurück zur Messreihe</button>
   <button class="story-img" data-open="${chosen.id}" aria-label="${esc(chosen.x.title)} öffnen">${art(chosen.x,true)}<span>${chosen.label}</span></button>
   <div class="story-info"><button class="story-link" data-open="${chosen.id}">${esc(chosen.x.title)} ${icon('arrow-up-right',18)}</button>${place(chosen.x)}
    <div class="reading"><strong>${fmt(chosen.num,3)} ${esc(d.unit)}</strong><h3>${label}</h3></div>
    ${reference(d,chosen)}
    ${statement&&(!chosen.prev||chosen.skip)?'<p>'+statement+'</p>':''}${alternative(d,chosen)}
    <p>${chosen.reason}</p>
    <div class="story-foot">${external(chosen.url,chosen.source)}<button data-around="${chosen.id}" class="under">Zeitumfeld${icon('arrow-right',16)}</button></div>
   </div></article></div>`
 }
 function render(){
  ways.off()
  const set=measures.find(d=>d.key===current)
  el.innerHTML=`<div class="cmp-tools">
   <div><button data-case="stand" aria-pressed="${current==='stand'}">Stichtag</button>${cases.map(t=>`<button data-case="${t.id}" aria-pressed="${current===t.id}">${t.name}</button>`).join('')}</div>
   <div>${icon('ruler',19)}${measures.map(t=>`<button data-case="${t.key}" aria-pressed="${current===t.key}">${t.label}</button>`).join('')}</div></div>
   ${current==='stand'?now.render():current==='wege'?ways.render():current==='neu'?review.render():current==='werke'?duo.render():set?measure(set):story(cases.find(t=>t.id===current)||cases[0])}
   <div class="caveat">${icon('info-circle',21)}<p>${current==='werke'?'Die Bilder sind an die verfügbare Fläche angepasst. Größe und Maßstab können sich unterscheiden. Bei Zeiträumen zeigen wir den kleinsten und den größten möglichen Abstand zwischen den angegebenen Jahren.':current==='neu'?'Die Einordnung beschreibt das ausgewählte Merkmal. Die Beispiele zeigen, was sich belegen lässt. Aus zeitlicher Abfolge allein folgt kein Wissenstransfer.':current==='wege'?'Für die Reihenfolge zählt das spätere Endjahr der beiden Datierungen. Es muss nicht mit dem Zeitpunkt eines Austauschs übereinstimmen.':'Der Vergleich bezieht sich auf die dokumentierten Beispiele im Atlas. Ein hoher Messwert sagt wenig über die Bedeutung eines Werks, den erfinderischen Anteil oder die Gesellschaft aus, in der es entstand.'} <a data-nav="quellen" href="?ansicht=quellen">Zur Methode</a></p></div>`
  if(current==='wege')ways.mount()
 }
 el.addEventListener('change',e=>{
  if(e.target.id!=='ref-window')return
  horizon=scope(+e.target.value)
  render();save();$('#ref-window').focus({preventScroll:true})
 })
 el.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if('horizon'in b.dataset){
   horizon=scope(+b.dataset.horizon)
   render();save()
   const dest=el.querySelector('.metric-card')
   const next=dest.querySelector('.alt-base')||el.querySelector('#ref-window')
   next.focus({preventScroll:true})
   dest.querySelector('.reading').scrollIntoView({block:'center'})
   return
  }
  if('cardJump'in b.dataset||'graphJump'in b.dataset){
   const toCard='cardJump'in b.dataset
   const dest=el.querySelector(toCard?'.metric-card':'.graph')
   dest.scrollIntoView({block:'start'})
   dest.querySelector(toCard?'.graph-jump':'#ref-window').focus({preventScroll:true})
   return
  }
  if(b.dataset.case||b.dataset.row){
   if(b.dataset.case){current=b.dataset.case;selected=''}else selected=b.dataset.row
   const prevTop=window.scrollY
   render();save()
   const focus=b.dataset.row?'[data-row="'+selected+'"]':'[data-case="'+current+'"]'
   const node=el.querySelector(focus);node?.focus({preventScroll:true})
   window.scrollTo(0,prevTop)
   if(b.dataset.row){
    const card=el.querySelector('.metric-card'),rect=card.getBoundingClientRect()
    if(rect.top< -90||rect.top>innerHeight*.47||matchMedia('(max-width:780px)').matches){
     card.scrollIntoView({block:'start'})
     if(matchMedia('(max-width:780px)').matches)card.querySelector('.graph-jump').focus({preventScroll:true})
    }
   }
  }
  if('csv'in b.dataset){
   const set=measures.find(m=>m.key===current)
   download(set.label+'.csv',[['Objekt','Bezugsjahr','Datierung','Ort','Zeitraum in Jahren','Frühester Vergleich ab',set.metric+' ('+set.unit+')','Höchster früherer Wert ('+set.unit+')','Anteil am Höchstwert bis einschl. Bezugsjahr (%)','Messart','Quelle'],
   ...measured(set).map(r=>[r.x.title,r.y,r.label,r.x.place,horizon||'Seit Beginn',horizon?lower(r.y):-20000,r.num,r.prev&&!r.skip?r.prev:'',r.skip||!r.prev?'':Math.round(r.num/r.peak*1000)/10,r.skip?(r.kind==='mittel'?'Mittlere Höhe':'Heutiger Bestand'):'Historischer Vergleich',r.url])])
  }
 }
 return {render,summary,choose,measured,scope,review,related:ways.related,openDuo(a,b){current='werke';selected='';duo.open(a,b)},openProfile(key,filter='',group=''){current='neu';selected='';review.open(key,filter,group)},openPair(key){current='wege';selected='';ways.open(key)},until(year){current='stand';selected='';now.set(year)},has:x=>matched.has(x.id)||ways.has(x)||!!review.get(x),params(p){p.set('thema',current);if(selected)p.set('beispiel',selected);if(current==='stand')now.params(p);else if(current==='wege')ways.params(p);else if(current==='neu')review.params(p);else if(current==='werke')duo.params(p);else if(horizon&&measures.some(x=>x.key===current))p.set('jahre',horizon)},restore(p){ways.restore(p);review.restore(p);duo.restore(p);current=keyLabel(p.get('thema'))?p.get('thema'):'hang';selected=find(p.get('beispiel'))?.id||'';horizon=measures.some(x=>x.key===current)?scope(+p.get('jahre')):0;now.set(+p.get('jahr'),current==='stand'?+p.get('jahre'):0,p.get('gebiet'))}}
}
