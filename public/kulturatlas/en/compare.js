import {tr} from './labels.js'
import {studies} from './einordnung.js'
import {juxtapose} from './gegenueber.js'
import {connections} from './wege.js'
import {knowledge,spans} from './stand.js'
import {$,esc,icon,art,fmt,date,place,year,point,download,external,at,ord,yr,span,clamp} from './shared.js'
const florence='kuppel-von-santa-maria-del-fiore'
const cases=[
 {id:'hang',name:'Around 1450',q:'What was possible around 1450?',detail:'Two building projects from the same period. Earlier solutions help explain the challenges each group of builders faced.',items:[
  [florence,'45.5 m','Interior span of the dome','A new way to build','In Florence, masons had to cover an open octagonal crossing high above the church floor. Brunelleschi combined two shells with a brickwork pattern that kept the dome stable during construction.','The Pantheon in Rome spans 43.3 m inside. Double shells also existed, for example in Soltaniyeh. Brunelleschi’s innovation was to vault such a wide opening at this height without filling the space with temporary supports.','https://duomo.firenze.it/en/discover/dome','Florence Cathedral Works'],
  ['machu-picchu','749 m','Supply channel length','Adapting to the site','The Inca used the natural slope to carry spring water along a narrow mountainside to a series of 16 fountains. Terraces and drainage were crucial for handling rainfall.','The channel is short compared with the long canal of the Alhambra. Here the gradient and the supply to the fountains mattered most. Comparable flow measurements are lacking.','https://ascelibrary.com/doi/abs/10.1061/%28ASCE%290733-9429%281997%29123%3A10%28838%29','Wright, Kelly & Valencia Zegarra · ASCE']
 ],other:['pantheon','oldscheitu-mausoleum','moschee-und-madrasa-des-sultans-hasan','wasserversorgung-von-machu-picchu','kathedrale-von-beauvais-erster-chor','wassergarten-von-tipon','westlicher-baray-von-angkor','tempel-iv-von-tikal','acequia-real-der-alhambra','doppelleitung-von-chapultepec']},
 {id:'neu',name:'What was new?',items:[]},
 {id:'werke',name:'Two works',items:[]},
 {id:'druck',name:'Printing',q:'When did printers use movable type?',detail:'Three examples from Asia and Europe. The dates establish their sequence. A direct link would require further evidence.',items:[
  ['bewegliche-lettern-aus-ton','Clay','Movable type','Written account','Shen Kuo describes how Bi Sheng assembled clay characters into printing forms that he could rearrange. The account postdates the experiments it describes.','A historical account and a dated print support different conclusions.','https://www.getty.edu/news/a-beginners-guide-to-the-renaissance-book/','Getty Museum'],
  ['jikji','Metal','Surviving print','Physical evidence','In 1377 printers at Heungdeok Temple printed a Buddhist work using movable metal type. One volume survives.','This copy shows that the technique was in use in Korea by then. The exact year of invention remains unknown.','https://blogs.loc.gov/preservation/2023/05/jikji-gutenberg/','Library of Congress'],
  ['gutenberg-bibel','Metal','Printing a large Bible','Transmission uncertain','In Mainz, type production, typesetting, ink and the press came together in a large-scale printing project.','The evidence establishes Korea’s earlier use of the technique. A direct link from the workshop in Cheongju to Gutenberg remains unproven.','https://www.loc.gov/exhibits/bibles/interactives/gutenberg/index.html','Library of Congress']
 ],other:['diamant-sutra-von-dunhuang','papierwerkstatten-in-bagdad','papiermuhlen-von-fabriano']},
 {id:'zeit',name:'Timekeeping',q:'What could a clock do?',detail:'From public hour signals to navigation at sea, performance depends on purpose, testing methods and the time interval measured.',items:[
  ['turmuhr-von-salisbury','Hour strike','Public time signal','Mechanical function','The mechanism sounded the hours. Scholars debate the early date assigned to it.','We lack comparable measurements of how much time the original mechanism gained or lost per day.','https://www.salisburycathedral.org.uk/discover/what-to-see/','Salisbury Cathedral'],
  ['pendeluhr-von-huygens','< 1 min','Daily error','Steady beat','According to NIST, Huygens’s early pendulum clock was accurate to within a minute a day. Improvements reduced the daily error to less than ten seconds.','This figure applies to a stationary clock. A ship’s motion changes conditions considerably.','https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution','NIST'],
  ['marinezeitmesser-h4','5.1 s','Time lost in 81 days','Voyage of 1761–1762','Harrison’s watch underwent a trial on a voyage to Jamaica. The Seiko Museum reports a total error of 5.1 seconds.','The final error tells us little about the largest daily error, so there is no common ranking here.','https://museum.seiko.co.jp/en/knowledge/inventors_02/','Seiko Museum']
 ],other:['wasseruhr-von-karnak','astronomischer-uhrturm-von-kaifeng','elefantenuhr-des-al-dschazari','prager-rathausuhr','schiffsuhr-h1']},
 {id:'wege',name:'Knowledge transfer',items:[]}
]
export function comparison(entries,measures,find,save,trails,links,geo,profiles,matches){
 const el=$('#compare'),ways=connections(links,find,geo,save)
 let current='hang',selected='',horizon=0,matched=new Map()
 for(const d of cases)for(const item of d.items){
  if(!matched.has(item[0]))matched.set(item[0],{key:d.id,str:item[3],number:item[1]+' · '+item[2]})
 }
 matched.set('wasserversorgung-von-machu-picchu',{key:'hang',str:'Managing water on a slope',number:'749 m · Supply channel'})
 for(const set of measures){
  let peak=0,record=null
  set.rows=set.data.map(([id,y,num,title,location,reason,url,source,label,kind])=>{
   const prev=peak,leader=record,skip=!!kind
   if(!skip&&num>peak){peak=num;record=id}
   const x=find(id)
   if(!x)throw Error('Missing measurement '+id)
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
 function keyLabel(k){return k==='stand'?'As of':measures.find(s=>s.key===k)?.label||cases.find(v=>v.id===k)?.name}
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
  }else if(m.row?.prev&&!m.row.skip)text+=' · '+fmt(m.row.num/m.row.peak*100,1)+(m.row.unit==='km'?'% of the longest conduit in the selection to date':'% of the highest value in the atlas to date')
  return `<button class="metric-link" data-measure="${x.id}" data-years="${n}"><span><small>${m.str}</small>${esc(text)}</span>${icon('arrow-right')}</button>`
 }
 function story(d){
  return `<div class="comparison-title"><div><p class="kicker">Technology in context</p><h2>${d.q}</h2></div><p>${d.detail}</p></div>
  <div class="stories ${d.items.length%2===0?'two':''}">${d.items.map(([id,val,metric,status,fact,meaning,url,source])=>{
   const x=find(id),profile=review.get(id==='machu-picchu'?find('wasserversorgung-von-machu-picchu'):x)
   return `<article class="story" data-for="${id}">
     <button class="story-img" data-open="${id}" aria-label="Open ${esc(x.title)}">${art(x,true)}<span>${date(x)}</span></button>
     <div class="story-info">
      <button class="story-link" data-open="${id}">${esc(x.title)} ${icon('arrow-up-right',19)}</button>
      ${place(x)}
      <div class="stat"><strong>${val}</strong><span>${metric}</span></div>
      <p>${fact}</p>
      <h3>${status}</h3>
      <p>${meaning}</p>
      <div class="story-foot">${external(url,source)}${profile?`<button class="under" data-profile="${profile.key}">What was new? ${icon('arrow-right',15)}</button>`:''}<button class="under" data-around="${id}">Around this time${icon('arrow-right',16)}</button></div>
     </div></article>`
  }).join('')}</div>
  ${d.id==='hang'?`<aside class="moment-links"><b>Benchmarks for 1450</b>
   <div><button data-measure="${florence}" class="under">Dome span ${icon('arrow-right',16)}</button><button data-measure="kathedrale-von-beauvais-erster-chor" class="under">Vault height ${icon('arrow-right',16)}</button>
   <button data-measure="tempel-iv-von-tikal" class="under">Pyramid height ${icon('arrow-right',16)}</button>
   <button data-measure="wasserversorgung-von-machu-picchu" class="under">Water conduits ${icon('arrow-right',16)}</button>
   <button data-asof="1450" class="under">All series through 1450 ${icon('arrow-right',16)}</button>
   <button data-pair="kuppeln" class="under">Soltaniyeh and Florence ${icon('arrow-right',16)}</button>
   <button data-profile="vilcashuaman" class="under">Inca stepped platform ${icon('arrow-right',16)}</button>
   <button data-pair="wari" class="under">Inca roads ${icon('arrow-right',16)}</button></div></aside>`:''}
  <section class="relate"><h3>More comparisons</h3><div>${d.other.map(find).filter(Boolean).map(x=>`<button data-open="${x.id}">${art(x)}<span><small>${date(x)}</small>${esc(x.title)}</span>${icon('chevron-right',16)}</button>`).join('')}</div></section>`
 }
 function score(x){
  if(x.skip)return x.kind==='mittel'?['Mean height','The mean is only a guide here. The comparison line uses the full height of a structure.']:['Surviving structure','The published measurement describes the surviving structure. We have no separate figure for its original height.']
  if(!x.prev&&horizon)return ['No earlier comparison','This series has no comparable earlier measurement for the period.']
  if(!x.prev)return ['First value in the series','The selection contains no earlier value for comparison.']
  const change=100*(x.num/x.prev-1),delta=fmt(Math.abs(change),1)
  return [x.num>x.prev?'New high in the selection':x.num===x.prev?'Equal to the high in the selection':fmt(x.num/x.peak*100,1)+(x.unit==='km'?'% of the longest conduit to date':'% of the highest value to date'),
   change>0?delta+'% above the previous high.':'']
 }
 function reference(d,x){
  if(x.skip||!x.prev)return ''
  const prior=precedents(d,x)
  const local=prior.filter(r=>r.x.reg===x.x.reg)
  const combined=local.length&&local.length!==prior.length&&local.some(z=>z.id===x.leader)
  function bar(list,where,joined=false){
   if(!list.length)return `<div class="no-ref">${esc(where)} · no earlier measurement</div>`
   const z=list.reduce((a,b)=>a.num>=b.num?a:b),diff=x.num-z.num
   const age=ord(x.y)-ord(z.y),delta=Math.abs(100*(x.num/z.num-1))
   const count=fmt(list.length)+' '+(list.length===1?'earlier value':'earlier values')
   const time=age===1?'1 year earlier':fmt(age)+' years earlier'
   return `<div class="precedent">
    <small>${esc(where)} · ${count}${joined?` · including ${local.length} in ${esc(tr(x.x.reg))}`:''}</small>
    <button data-row="${z.id}" aria-label="Open previous high, ${esc(z.x.title)}">
    ${art(z.x)}<span><b>${esc(z.title)} · ${fmt(z.num,3)} ${esc(d.unit)}</b><small>${esc(z.label)} · ${esc(z.location)}</small></span>${icon('arrow-up-right',16)}</button>
    <div><b>${diff?(diff>0?'+':'−')+fmt(delta,1)+'%':'Same measurement'}</b><span>${[z.label,x.label].some(v=>/\bc\. |circa|around|approx|[–]|century|late|end|reconstruction/i.test(v))?'approx. ':''}${time}</span></div>
   </div>`
  }
  return `<div class="references">${bar(prior,(horizon?fmt(horizon)+' years':'From the start')+' · all regions',combined)}${combined||local.length===prior.length?'':bar(local,tr(x.x.reg))}</div>`
 }
 function alternative(d,x){
  if(x.skip)return ''
  const n=horizon?0:100,prior=precedents(d,x,n)
  if(!prior.length)return ''
  const z=prior.reduce((a,b)=>a.num>=b.num?a:b)
  if(z.id===x.leader||z.num===x.prev)return ''
  const diff=x.num-z.num,delta=Math.abs(100*(x.num/z.num-1))
  const when=n?'Last 100 years':'From the start'
  return `<button data-horizon="${n}" class="alt-base" title="Use “${when}” for this series">
   <span><small>${when} · all regions · ${prior.length} ${prior.length===1?'earlier value':'earlier values'}</small>
   <b>${esc(z.title)} · ${fmt(z.num,3)} ${esc(d.unit)}</b></span><strong>${diff?(diff>0?'+':'−')+fmt(delta,1)+'%':'Same measurement'}</strong>${icon('arrow-right',16)}
  </button>`
 }
 function measure(d){
  d={...d,rows:measured(d)}
  let chosen=d.rows.find(x=>x.id===selected)||d.rows.find(x=>x.id===d.default)
  selected=chosen.id
  const mx=Math.max(...d.rows.map(v=>v.num))
  const [label,statement]=score(chosen)
  return `<div class="comparison-title"><div><p class="kicker">Measurement series · ${d.rows.length} examples</p><h2>${d.metric}</h2></div><p>${d.info}</p></div>
  <div class="measurement"><div class="graph ${d.key==='wasser'?'water-chart':''}">
   <div class="window-row">
    <label>Period<select id="ref-window" aria-label="Comparison period per work"><option value="0">From the start</option>${spans.map(n=>`<option value="${n}" ${n===horizon?'selected':''}>Last ${fmt(n)} years</option>`).join('')}</select></label>
    <div><small>${esc(chosen.title)}</small><b>${horizon?span(lower(chosen.y),chosen.y):'through '+year(chosen.y)}</b></div>
   </div>
   <button class="metric-jump" data-card-jump><span><b>${esc(chosen.title)} · ${fmt(chosen.num,3)} ${esc(d.unit)}</b><small>${label}</small></span>${icon('chevron-down',17)}</button>
   <div class="graph-key"><span>Measurement</span><span>Previous high</span><button class="under graph-map" data-series="${d.key}" data-at="${chosen.id}" data-years="${horizon}" data-since="${horizon?lower(chosen.y):-20000}" data-until="${horizon?chosen.y:2000}" title="Show series on map" aria-label="Show series on map">${icon('map-pin',16)}Map</button><button class="toolbtn" title="Download measurements as CSV" aria-label="Download measurements as CSV" data-csv>${icon('download',17)}</button></div>
   <div class="measure-rows">${d.rows.map(x=>`<button class="measure-row ${x.skip?'out':''} ${x.y>chosen.y||horizon&&x.y<lower(chosen.y)?'future':''}" data-row="${x.id}" aria-pressed="${x===chosen}">
    <span class="bar-title"><b>${esc(x.title)}</b><small>${esc(x.label)}</small></span>
    <span class="bar-space"><span style="width:${x.num/mx*100}%"></span>${!x.skip&&x.prev?`<i style="left:${x.prev/mx*100}%"></i>`:''}</span>
    <strong>${fmt(x.num,3)} ${esc(d.unit)}</strong></button>`).join('')}
   </div>
   <div class="graph-info">${d.unit==='t'?'Select a bell.':d.unit==='km'?'Select a water conduit.':'Select a structure.'} ${horizon?'Examples outside the selected period are dimmed. For each work, the line marks the highest measurement in the preceding '+fmt(horizon-1)+' years.':'Later examples are dimmed. For each work, the line marks the highest earlier measurement in this series.'}${d.key==='pyramiden'?' Hatching marks surviving dimensions and averages.':''}</div>
  </div><article class="story metric-card">
   <button class="graph-jump" data-graph-jump>${icon('chevron-down',17)}Back to series</button>
   <button class="story-img" data-open="${chosen.id}" aria-label="Open ${esc(chosen.x.title)}">${art(chosen.x,true)}<span>${chosen.label}</span></button>
   <div class="story-info"><button class="story-link" data-open="${chosen.id}">${esc(chosen.x.title)} ${icon('arrow-up-right',18)}</button>${place(chosen.x)}
    <div class="reading"><strong>${fmt(chosen.num,3)} ${esc(d.unit)}</strong><h3>${label}</h3></div>
    ${reference(d,chosen)}
    ${statement&&(!chosen.prev||chosen.skip)?'<p>'+statement+'</p>':''}${alternative(d,chosen)}
    <p>${chosen.reason}</p>
    <div class="story-foot">${external(chosen.url,chosen.source)}<button data-around="${chosen.id}" class="under">Around this time${icon('arrow-right',16)}</button></div>
   </div></article></div>`
 }
 function render(){
  ways.off()
  const set=measures.find(d=>d.key===current)
  el.innerHTML=`<div class="cmp-tools">
   <div><button data-case="stand" aria-pressed="${current==='stand'}">As of</button>${cases.map(t=>`<button data-case="${t.id}" aria-pressed="${current===t.id}">${t.name}</button>`).join('')}</div>
   <div>${icon('ruler',19)}${measures.map(t=>`<button data-case="${t.key}" aria-pressed="${current===t.key}">${t.label}</button>`).join('')}</div></div>
   ${current==='stand'?now.render():current==='wege'?ways.render():current==='neu'?review.render():current==='werke'?duo.render():set?measure(set):story(cases.find(t=>t.id===current)||cases[0])}
   <div class="caveat">${icon('info-circle',21)}<p>${current==='werke'?'Images fit the available space. Sizes and scales may differ. For date ranges we show the smallest and largest possible gaps between the years given.':current==='neu'?'The assessment covers the selected feature. The examples show what the evidence supports. Chronology alone cannot establish knowledge transfer.':current==='wege'?'Cases are ordered by the later of the two end dates. Any exchange may have taken place at another time.':'The comparison covers documented examples in the atlas. A high measurement tells us little about the importance or originality of a work or the society that produced it.'} <a data-nav="quellen" href="?ansicht=quellen">Method</a></p></div>`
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
   download(set.label+'.csv',[['Object','Reference year','Date','Place','Period in years','Earliest comparison year',set.metric+' ('+set.unit+')','Highest previous value ('+set.unit+')','Share of highest value through the reference year (%)','Measurement type','Source'],
   ...measured(set).map(r=>[r.x.title,r.y,r.label,tr(r.x.place),horizon||'From the start',horizon?lower(r.y):-20000,r.num,r.prev&&!r.skip?r.prev:'',r.skip||!r.prev?'':Math.round(r.num/r.peak*1000)/10,r.skip?(r.kind==='mittel'?'Mean height':'Surviving structure'):'Historical comparison',r.url])])
  }
 }
 return {render,summary,choose,measured,scope,review,related:ways.related,openDuo(a,b){current='werke';selected='';duo.open(a,b)},openProfile(key,filter='',group=''){current='neu';selected='';review.open(key,filter,group)},openPair(key){current='wege';selected='';ways.open(key)},until(year){current='stand';selected='';now.set(year)},has:x=>matched.has(x.id)||ways.has(x)||!!review.get(x),params(p){p.set('thema',current);if(selected)p.set('beispiel',selected);if(current==='stand')now.params(p);else if(current==='wege')ways.params(p);else if(current==='neu')review.params(p);else if(current==='werke')duo.params(p);else if(horizon&&measures.some(x=>x.key===current))p.set('jahre',horizon)},restore(p){ways.restore(p);review.restore(p);duo.restore(p);current=keyLabel(p.get('thema'))?p.get('thema'):'hang';selected=find(p.get('beispiel'))?.id||'';horizon=measures.some(x=>x.key===current)?scope(+p.get('jahre')):0;now.set(+p.get('jahr'),current==='stand'?+p.get('jahre'):0,p.get('gebiet'))}}
}