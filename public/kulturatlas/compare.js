import {knowledge} from './stand.js'
import {$,esc,icon,art,fmt,date,place,year,point,download,external,at,ord,yr,span,clamp} from './shared.js'
const florence='kuppel-von-santa-maria-del-fiore'
const cases=[
 {id:'hang',name:'Um 1450',q:'Was war um 1450 möglich?',detail:'Zwei Bauaufgaben derselben Zeit. Der Vergleich mit älteren Lösungen zeigt, welche Probleme die Bauleute jeweils bewältigten.',items:[
  [florence,'45,5 m','Inneres Kuppelmaß','Neue Bauausführung','In Florenz mussten die Maurer eine offene, achteckige Vierung hoch über dem Kirchenboden schließen. Brunelleschi kombinierte zwei Schalen mit einem Mauerverband, der während des Baus Stabilität gab.','Eine große Weite war bereits in Rom erreicht. Die Größe allein erklärt den Unterschied der Bauverfahren nur teilweise.','https://duomo.firenze.it/en/discover/dome','Domwerk Florenz'],
  ['machu-picchu','749 m','Länge des Versorgungskanals','Anpassung an den Standort','Die Inka führten Quellwasser im natürlichen Gefälle über einen schmalen Berghang zu einer Folge von 16 Brunnen. Terrassen und Entwässerung waren für den Umgang mit Niederschlägen entscheidend.','Für einen Vergleich mit anderen Wassersystemen bräuchte man auch Durchfluss, Höhenunterschied und die Zahl der Versorgten. Die Länge allein lässt den Rang offen.','https://ascelibrary.com/doi/abs/10.1061/%28ASCE%290733-9429%281997%29123%3A10%28838%29','Wright, Kelly & Valencia Zegarra · ASCE']
 ],other:['pantheon','wasserversorgung-von-machu-picchu','wasserspeicher-von-dholavira','feldterrassen-und-wasserkanale-von-tiwanaku']},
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
 {id:'wege',name:'Wissenstransfer',q:'Wie gelangte eine Idee an einen anderen Ort?',detail:'Quellen können eine Anregung, die Arbeit an einem vorhandenen Objekt oder eine unabhängige Entwicklung belegen. Ähnlichkeit allein gibt die Richtung nicht vor.',items:[
  ['galileis-fernrohre','Den Haag · Padua','Fernrohr, 1608–1609','Anregung belegt','Die Nachricht vom niederländischen Fernrohr erreichte Galilei. Er baute eigene Instrumente und setzte sie für astronomische Beobachtungen ein.','Die Überlieferung stützt einen Wissenstransfer auch ohne einen überlieferten Austausch von Bauplänen.','https://catalogue.museogalileo.it/multimedia/TelescopeBis.html','Museo Galileo'],
  ['godfreys-spiegelquadrant','Philadelphia · London','Spiegelquadrant, um 1730','Unabhängig entwickelt','Der Glaser Thomas Godfrey und der Mathematiker John Hadley lösten fast zeitgleich dasselbe Problem. Zwei Spiegel ließen Seeleute ein Gestirn und den Horizont gleichzeitig anpeilen.','Die Berichte über die ersten Instrumente und ihre Erprobung sprechen für eine unabhängige Entwicklung. Beide Orte sind einzeln auf der Karte verzeichnet.','https://www.usni.org/magazines/proceedings/1936/november/evolution-sextant','U.S. Naval Institute'],
  ['getrennter-kondensator','Glasgow','Dampfmaschine, 1765','Weiterentwicklung belegt','James Watt hatte an einem Modell der Newcomen-Maschine gearbeitet. Mit der Kondensation in einem getrennten Gefäß vermied er das wiederholte Abkühlen des Zylinders.','Der Zusammenhang mit der Vorgängertechnik lässt sich über ein konkretes Gerät und die dokumentierte Arbeit daran erschließen.','https://blog.sciencemuseum.org.uk/james-watt-and-the-separate-condenser/','Science Museum'],
  ['jikji','Cheongju · Mainz','Druck mit Metalllettern','Zusammenhang offen','Die erhaltenen Drucke zeigen, dass ein ähnliches Grundprinzip in weit voneinander entfernten Werkstätten eingesetzt wurde.','Ob und auf welchem Weg Wissen zwischen den Orten weitergegeben wurde, bleibt offen.','https://blogs.loc.gov/preservation/2023/05/jikji-gutenberg/','Library of Congress']
 ],other:['oktant-fur-die-navigation','patentantrag-fur-ein-fernrohr','spiegelteleskop-newtons','atmospharische-dampfmaschine','erste-kommerzielle-watt-dampfmaschinen','gutenberg-bibel']}
]
export function comparison(entries,measures,find,save,trails){
 const el=$('#compare')
 let current='hang',selected='',matched=new Map()
 for(const d of cases)for(const item of d.items){
  if(!matched.has(item[0]))matched.set(item[0],{key:d.id,str:item[3],number:item[1]+' · '+item[2]})
 }
 matched.set('oktant-fur-die-navigation',{key:'wege',str:'Unabhängig entwickelt',number:'Philadelphia und London · um 1730'})
 matched.set('wasserversorgung-von-machu-picchu',{key:'hang',str:'Wassertechnik am Hang',number:'749 m · Versorgungskanal'})
 for(const set of measures){
  let peak=0,record=null
  set.rows=set.data.map(([id,y,num,title,location,reason,url,source,label,kind])=>{
   const prev=peak,leader=record,skip=!!kind
   if(!skip&&num>peak){peak=num;record=id}
   const x=find(id)
   if(!x)throw Error('Fehlender Messpunkt '+id)
   const row={x,y,num,title,location,reason,url,source,label:label||year(y),kind,skip,prev,peak,leader,id}
   matched.set(id,{key:set.key,str:set.metric,number:fmt(num,2)+' m',row})
   return row
  })
 }
 const now=knowledge(trails,measures,find,save)
 function keyLabel(k){return k==='stand'?'Zeitstand':measures.find(s=>s.key===k)?.label||cases.find(v=>v.id===k)?.name}
 function choose(id){
  const m=matched.get(id)
  if(m){selected=id;current=m.key}
 }
 function summary(x){
  const m=matched.get(x.id)
  if(!m)return ''
  let text=m.number
  if(m.row?.prev&&!m.row.skip)text+=' · '+fmt(m.row.num/m.row.peak*100,1)+' % des bis dahin größten Werts im Atlas'
  return `<button class="metric-link" data-measure="${x.id}"><span><small>${m.str}</small>${esc(text)}</span>${icon('arrow-right')}</button>`
 }
 function story(d){
  return `<div class="comparison-title"><div><p class="kicker">Technik im Kontext</p><h2>${d.q}</h2></div><p>${d.detail}</p></div>
  <div class="stories ${d.items.length%2===0?'two':''}">${d.items.map(([id,val,metric,status,fact,meaning,url,source])=>{
   const x=find(id)
   return `<article class="story" data-for="${id}">
     <button class="story-img" data-open="${id}" aria-label="${esc(x.title)} öffnen">${art(x,true)}<span>${date(x)}</span></button>
     <div class="story-info">
      <button class="story-link" data-open="${id}">${esc(x.title)} ${icon('arrow-up-right',19)}</button>
      ${place(x)}
      <div class="stat"><strong>${val}</strong><span>${metric}</span></div>
      <p>${fact}</p>
      <h3>${status}</h3>
      <p>${meaning}</p>
      <div class="story-foot">${external(url,source)}<button class="under" data-around="${id}">Zeitumfeld${icon('arrow-right',16)}</button></div>
     </div></article>`
  }).join('')}</div>
  <section class="relate"><h3>Zum Weitervergleichen</h3><div>${d.other.map(find).filter(Boolean).map(x=>`<button data-open="${x.id}">${art(x)}<span><small>${date(x)}</small>${esc(x.title)}</span>${icon('chevron-right',16)}</button>`).join('')}</div></section>`
 }
 function score(x){
  if(x.skip)return x.kind==='mittel'?['Mittlere Höhe','Ein Mittelwert eignet sich hier nur zur Orientierung. Für die Vergleichslinie zählt die volle Höhe eines Baukörpers.']:['Erhaltener Bestand','Das veröffentlichte Maß beschreibt den erhaltenen Bau. Für die ursprüngliche Höhe fehlt hier ein eigener Messwert.']
  if(!x.prev)return ['Erster Wert der Reihe','Es fehlt ein früherer Vergleichswert in dieser Auswahl.']
  const change=100*(x.num/x.prev-1),delta=fmt(Math.abs(change),1)
  return [x.num>x.prev?'Neuer Höchstwert in der Auswahl':x.num===x.prev?'Gleicher Höchstwert in der Auswahl':fmt(x.num/x.peak*100,1)+' % des bisherigen Höchstwerts',
   change>0?delta+' % über dem früheren Höchstwert.':'']
 }
 function reference(d,x){
  if(x.skip||!x.prev)return ''
  const prior=d.rows.filter(r=>!r.skip&&r.y<x.y)
  const local=prior.filter(r=>r.x.reg===x.x.reg)
  function bar(list,where){
   if(!list.length)return `<div class="no-ref">${esc(where)} · kein früheres Vergleichsmaß</div>`
   const z=list.reduce((a,b)=>a.num>b.num?a:b),diff=x.num-z.num
   const age=ord(x.y)-ord(z.y),delta=Math.abs(100*(x.num/z.num-1))
   const count=fmt(list.length)+' '+(list.length===1?'früherer Wert':'frühere Werte')
   const time=age===1?'1 Jahr zuvor':fmt(age)+' Jahre zuvor'
   return `<div class="precedent">
    <small>${esc(where)} · ${count}</small>
    <button data-row="${z.id}" aria-label="Früheren Höchstwert öffnen, ${esc(z.x.title)}">
    ${art(z.x)}<span><b>${esc(z.title)} · ${fmt(z.num,2)} m</b><small>${esc(z.label)} · ${esc(z.location)}</small></span>${icon('arrow-up-right',16)}</button>
    <div><b>${diff?(diff>0?'+':'−')+fmt(delta,1)+' %':'Gleiches Maß'}</b><span>${z.label.includes('um ')||x.label.includes('um ')||!/^\d+$/.test(z.label+x.label)?'ca. ':''}${time}</span></div>
   </div>`
  }
  return `<div class="references">${bar(prior,'Gesamte Auswahl')}${local.length===prior.length?'':bar(local,x.x.reg)}</div>`
 }
 function measure(d){
  let chosen=d.rows.find(x=>x.id===selected)||d.rows.find(x=>x.id===d.default)
  selected=chosen.id
  const mx=Math.max(...d.rows.map(v=>v.num))
  const [label,statement]=score(chosen)
  return `<div class="comparison-title"><div><p class="kicker">Messreihe · ${d.rows.length} Beispiele</p><h2>${d.metric}</h2></div><p>${d.info}</p></div>
  <div class="measurement"><div class="graph">
   <div class="graph-key"><span>Messwert</span><span>Bisheriger Höchstwert</span><button class="toolbtn" title="Messwerte als CSV" aria-label="Messwerte als CSV" data-csv>${icon('download',17)}</button></div>
   <div class="measure-rows">${d.rows.map(x=>`<button class="measure-row ${x.skip?'out':''} ${x.y>chosen.y?'future':''}" data-row="${x.id}" aria-pressed="${x===chosen}">
    <span class="bar-title"><b>${x.title}</b><small>${x.label}</small></span>
    <span class="bar-space"><span style="width:${x.num/mx*100}%"></span>${!x.skip&&x.prev?`<i style="left:${x.prev/mx*100}%"></i>`:''}</span>
    <strong>${fmt(x.num,2)} m</strong></button>`).join('')}
   </div>
   <div class="graph-info">Wähle ein Bauwerk. Spätere Beispiele bleiben zum Vergleich abgeblendet. Der Strich markiert den höchsten früheren Messwert dieser Reihe.${d.key==='pyramiden'?' Die Schraffur markiert Bestandsmaße und Mittelwerte.':''}</div>
  </div><article class="story metric-card">
   <button class="story-img" data-open="${chosen.id}" aria-label="${esc(chosen.x.title)} öffnen">${art(chosen.x,true)}<span>${chosen.label}</span></button>
   <div class="story-info"><button class="story-link" data-open="${chosen.id}">${esc(chosen.x.title)} ${icon('arrow-up-right',18)}</button>${place(chosen.x)}
    <div class="reading"><strong>${fmt(chosen.num,2)} m</strong><h3>${label}</h3></div>
    ${reference(d,chosen)}
    ${statement?'<p>'+statement+'</p>':''}<p>${chosen.reason}</p>
    <div class="story-foot">${external(chosen.url,chosen.source)}<button data-around="${chosen.id}" class="under">Zeitumfeld${icon('arrow-right',16)}</button></div>
   </div></article></div>`
 }
 function render(){
  const set=measures.find(d=>d.key===current)
  el.innerHTML=`<div class="cmp-tools">
   <div><button data-case="stand" aria-pressed="${current==='stand'}">Technikstand</button>${cases.map(t=>`<button data-case="${t.id}" aria-pressed="${current===t.id}">${t.name}</button>`).join('')}</div>
   <div>${icon('ruler',19)}${measures.map(t=>`<button data-case="${t.key}" aria-pressed="${current===t.key}">${t.label}</button>`).join('')}</div></div>
   ${current==='stand'?now.render():set?measure(set):story(cases.find(t=>t.id===current)||cases[0])}
   <div class="caveat">${icon('info-circle',21)}<p>Der Vergleich bezieht sich auf die dokumentierten Beispiele im Atlas. Ein hoher Messwert sagt wenig über die Bedeutung eines Werks, den erfinderischen Anteil oder die Gesellschaft aus, in der es entstand. <a data-nav="quellen" href="?ansicht=quellen">Zur Methode</a></p></div>`
 }
 el.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.case||b.dataset.row){
   if(b.dataset.case){current=b.dataset.case;selected=''}else selected=b.dataset.row
   const prevTop=window.scrollY
   render();save()
   const focus=b.dataset.row?'[data-row="'+selected+'"]':'[data-case="'+current+'"]'
   const node=el.querySelector(focus);node?.focus({preventScroll:true})
   window.scrollTo(0,prevTop)
   if(b.dataset.row){
    const card=el.querySelector('.metric-card'),rect=card.getBoundingClientRect()
    if(rect.top< -90||rect.top>innerHeight*.47||matchMedia('(max-width:780px)').matches)card.scrollIntoView({block:'start'})
   }
  }
  if('csv'in b.dataset){
   const set=measures.find(m=>m.key===current)
   download(set.label+'.csv',[['Objekt','Bezugsjahr','Datierung','Ort',set.metric+' (m)','Höchster früherer Wert (m)','Anteil am Höchstwert bis einschl. Bezugsjahr (%)','Messart','Quelle'],
   ...set.rows.map(r=>[r.x.title,r.y,r.label,r.x.place,r.num,r.prev&&!r.skip?r.prev:'',r.skip||!r.prev?'':Math.round(r.num/r.peak*1000)/10,r.skip?(r.kind==='mittel'?'Mittlere Höhe':'Heutiger Bestand'):'Historischer Vergleich',r.url])])
  }
 }
 return {render,summary,choose,until(year){current='stand';selected='';now.set(year)},has:x=>matched.has(x.id),params(p){p.set('thema',current);if(selected)p.set('beispiel',selected);if(current==='stand')p.set('jahr',now.year())},restore(p){current=keyLabel(p.get('thema'))?p.get('thema'):'hang';selected=find(p.get('beispiel'))?.id||'';now.set(+p.get('jahr'))}}
}
