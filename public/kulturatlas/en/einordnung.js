import {tr} from './labels.js'
import {$,esc,fmt,icon,date,year,art,point,download,external,tag} from './shared.js'

const labels={
 beleg:'Early evidence',
 handwerk:'Craftsmanship',
 schritt:'Modified technique',
 kombination:'Combined elements',
 regional:'Regional breakthrough',
 parallel:'Independent development',
 deutung:'New interpretation',
 fassung:'Version and transmission',
 argument:'Philosophical argument',
 vergleich:'Comparison of techniques'
}
const compact={beleg:'Early examples',handwerk:'Execution',schritt:'Technique',kombination:'Combination',regional:'New to the region',parallel:'Independent',deutung:'New interpretation',fassung:'Version',argument:'Argument',vergleich:'Comparison'}
const effects={
 direkt:'Direct link documented',
 tradition:'Tradition continued',
 rezeption:'Reception documented',
 offen:'Impact unknown'
}
const fields=[
 ['bau','Architecture','BSI'],['objekte','Objects','KJVF'],['kunst','Visual arts','PDA'],
 ['musik','Music','MU'],['literatur','Literature','L'],['philosophie','Philosophy','H'],['wissen','Technology & knowledge','TW']
]
const has=(d,k)=>!k||d.kind===k||'wirkung-'+d.impact===k
const scoreLabel=d=>d.x.g==='H'?'How can we test the argument?':['A','P','D','L','M'].includes(d.x.g)?'What can we compare?':'Comparison with contemporaries'
const effectName=x=>effects[x?.impact]||''

const option=(key,name,active)=>`<option value="${esc(key)}"${active?' selected':''}>${esc(name)}</option>`
const byEnd=(a,b)=>a.x.end-b.x.end||a.x.start-b.x.start
const brief=(a)=>a.x.title.length>35?a.short:a.x.title
const thumb=x=>`<button class="study-peer" data-open="${x.id}">${art(x,true)}
  <span><small>For comparison · ${date(x)}</small><b>${esc(x.title)}</b><small>${esc(point(x))}</small></span>${icon('arrow-up-right',17)}</button>`

export function studies(raw,find,save,hasMeasure){
 const all=raw.map(d=>({...d,x:find(d.id),y:find(d.other)})).sort(byEnd)
 const byWork=new Map(all.map(d=>[d.id,d]))
 const counts=Object.entries(labels)
 const impactCounts=Object.entries(effects).map(([v,s])=>['wirkung-'+v,s])
 const areas=fields.map(([id,text,codes])=>({id,text,codes,items:all.filter(d=>codes.includes(d.x.g))})).filter(f=>f.items.length)
 const byField=()=>field?field.items:all
 const groups=()=>[{id:'',text:'All',items:all},...areas].map(({id,text,items})=>
  `<button data-study-group="${id}" aria-pressed="${(field?.id||'')===id}">${text}<span>${items.length}</span></button>`).join('')
 function filters(){
  const list=byField()
  const opts=entries=>entries.map(([key,text])=>{
   const n=list.filter(d=>has(d,key)).length
   return n?option(key,text+' ('+n+')',filter===key):''
  }).join('')
  return option('','All assessments ('+list.length+')',!filter)+
   `<optgroup label="Type of contribution">${opts(counts)}</optgroup><optgroup label="Later impact">${opts(impactCounts)}</optgroup>`
 }
 const first=all.find(d=>d.key==='vilcashuaman')||all[0]
 const subset=()=>!filter?byField():byField().filter(d=>has(d,filter))
 const index=()=>subset().indexOf(current)
 const mapKey=()=>filter?'profil-'+filter:'profil'
 const sourceOptions=()=>`<optgroup label="What was new?">${option('profil','All assessments',false)}${counts.map(([k])=>option('profil-'+k,compact[k],false)).join('')}</optgroup><optgroup label="Later impact">${impactCounts.map(([k])=>option('profil-'+k,effects[k.slice(8)],false)).join('')}</optgroup>`
 const match=(x,k)=>byWork.has(x.id)&&(k==='profil'||k.startsWith('profil-')&&has(byWork.get(x.id),k.slice(7)))
 const link=x=>{
  const d=byWork.get(x.id)
  return d?`<button class="metric-link study-open" data-profile="${d.key}"><span><small>What was new? · ${esc(labels[d.kind])}</small>${esc(d.headline)}</span>${icon('arrow-right',18)}</button>`:''
 }
 let current=first,filter='',field=null
 const choices=()=>subset().map(d=>option(d.key,date(d.x)+' · '+d.x.title,d===current)).join('')
 const choicesList=()=>subset().map(d=>`<button class="study-tile" data-study-item="${d.key}" aria-pressed="${d===current}">${art(d.x)}
   <span><small>${date(d.x)} · ${esc(tr(d.x.country))}</small><b>${esc(brief(d))}</b><small>${esc(labels[d.kind])}</small></span>
   ${icon('arrow-up-right',16)}</button>`).join('')
 function card(){
  const d=current,{x,y}=d
  const heading=y.end>=x.start?'Overlapping dates':d.kind==='argument'?'The earlier position':d.kind==='parallel'?'The other finding':'What was already known?'
  const note=x.caption||(x.schema?'Diagram · '+x.schema.title:'')
  return `<div class="study-gallery">
    <div class="study-caption">
     <div class="intro">${tag(x)}<time>${date(x)}</time></div>
     <button data-open="${x.id}" class="study-name">${esc(x.title)} ${icon('arrow-up-right',18)}</button>
     <span>${esc(tr(x.where))} · ${esc(point(x))}</span>
    </div>
    <button data-open="${x.id}" class="study-image ${x.schema?'chart':''}" aria-label="Open ${esc(x.title)}">
     ${art(x,true)}<span class="hero-caption">${icon('arrows-maximize',16)}</span>
    </button>
    ${note?`<small class="study-note">${esc(note)}</small>`:''}
    ${x.audio?`<button class="study-listen" data-open="${x.id}">${icon('headset',18)}<span><b>Audio sample · ${x.audio.seconds} sec.</b>${esc(x.audio.title)}</span>${icon('arrow-up-right',16)}</button>`:''}
    ${thumb(y)}
    <button class="duo-review" data-duo="${y.id}" data-with="${x.id}">${icon('scale',18)}${d.key==='melencolia'?'Try the number squares':'Both works side by side'} ${icon('arrow-right',16)}</button>
   </div>
   <article class="study-review" aria-live="polite">
    <div><p class="kicker">${esc(labels[d.kind])}</p>
     <h3>${esc(d.headline)}</h3></div>
    ${d.key==='melencolia'?`<button class="square-entry" data-duo="${y.id}" data-with="${x.id}">${icon('scale',17)}Check the nine blocks yourself ${icon('arrow-right',15)}</button>`:''}
    <section><h4>${heading}</h4><p>${esc(d.previous)}</p></section>
    <section><h4>${esc(d.fact)}</h4><p>${esc(d.contribution)}</p></section>
    <div class="dimensions" aria-label="Three questions about the work">
     <section><h4><em>1</em>Novelty in a global context</h4><p>${esc(d.novelty)}</p></section>
     <section><h4><em>2</em>${scoreLabel(d)}</h4><p>${esc(d.benchmark)}</p></section>
     <section><h4><em>3</em>Later impact <span data-impact="${d.impact}">${esc(effectName(d))}</span></h4><p>${esc(d.effect)}</p></section>
    </div>
    <p class="way-scope">${esc(d.limit)}</p>
    <div class="study-actions">
     <button class="under" data-around="${x.id}">${icon('timeline',16)}At the same time</button>
     ${hasMeasure(x)?`<button class="under" data-measure="${x.id}">${icon('ruler',16)}Measurement series</button>`:''}
     ${d.way?`<button class="under" data-pair="${d.way}">Knowledge transfer ${icon('arrow-right',16)}</button>`:''}
    </div>
    <div class="way-sources">${d.sources.map(([label,url])=>external(url,label)).join('')}${d.print?`<span class="study-print">${esc(d.print)}</span>`:''}</div>
   </article>`
 }
 function render(){
  const list=subset()
  return `<section id="studies">
   <div class="comparison-title">
    <div><p class="kicker">Culture and technology · ${all.length} examples</p><h2>What was new about this work?</h2></div>
    <p>What already existed? How can we measure the achievement? Who took up the idea later? Choose a field and filter the examples by contribution or impact.</p>
   </div>
   <div class="study-groups" role="group" aria-label="Field of comparison">${groups()}</div>
   <div class="way-tools study-tools">
    <label>Contribution or impact<select id="study-filter">${filters()}</select></label>
    <label>Work<select id="study-choice">${choices()}</select></label>
    <div class="way-slider">
     <button class="toolbtn" data-study-step="-1" aria-label="Previous assessment" ${index()===0?'disabled':''}>${icon('chevron-left')}</button>
     <div><label for="study-range"><b id="study-count">${counter()}</b><span>By end date</span></label>
     <input type="range" id="study-range" aria-label="Works in chronological order" aria-valuetext="${esc(current.x.title)}" min="0" max="${list.length-1}" value="${index()}" ${list.length<2?'disabled':''}></div>
     <button class="toolbtn" data-study-step="1" aria-label="Next assessment" ${index()===list.length-1?'disabled':''}>${icon('chevron-right')}</button>
    </div>
   </div>
   <div class="study-board">${card()}</div>
   <div class="way-heading"><h3 id="study-heading">${heading()}</h3>
    <div class="study-actions"><button data-study-map class="under">${icon('map-pin',16)}Map</button><button data-study-export class="under">${icon('download',16)}CSV</button></div></div>
   <div id="study-list">${choicesList()}</div>
  </section>`
 }
 function heading(){const n=subset().length;return `${n} ${n===1?'work':'works'} ${filter||field?'in this selection':'over time'}`}
 function counter(){return `${index()+1} / ${subset().length} · ${year(current.x.end)}`}
 function choose(d,rebuild=false,persist=true){
  if(!d)return
  current=d
  const list=subset(),i=index()
  if(rebuild){
   $('#study-choice').innerHTML=choices()
   $('#study-heading').textContent=heading()
   $('#study-list').innerHTML=choicesList()
  }
  $('.study-board').innerHTML=card()
  $('#study-choice').value=d.key
  $('#study-count').textContent=counter()
  $('#study-range').max=list.length-1
  $('#study-range').disabled=list.length<2
  $('#study-range').value=i
  $('#study-range').setAttribute('aria-valuetext',`${i+1} of ${list.length}, ${d.x.title}`)
  $('[data-study-step="-1"]').disabled=i===0
  $('[data-study-step="1"]').disabled=i===list.length-1
  for(const item of document.querySelectorAll('[data-study-item]'))item.setAttribute('aria-pressed',String(item.dataset.studyItem===d.key))
  if(persist)save()
 }
 const el=$('#compare')
 el.addEventListener('change',e=>{
  if(e.target.id==='study-filter'){
   filter=e.target.value
   choose(subset().includes(current)?current:subset()[0],true)
  }
  if(e.target.id==='study-choice')choose(subset().find(d=>d.key===e.target.value))
  if(e.target.id==='study-range')save()
 })
 el.addEventListener('input',e=>{
  if(e.target.id==='study-range')choose(subset()[+e.target.value],false,false)
 })
 el.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if('studyGroup'in b.dataset){
   field=areas.find(f=>f.id===b.dataset.studyGroup)||null
   filter=''
   for(const a of document.querySelectorAll('[data-study-group]'))a.setAttribute('aria-pressed',String(a===b))
   $('#study-filter').innerHTML=filters()
   choose(subset().includes(current)?current:subset()[0],true)
  }
  if(b.dataset.studyStep){
   choose(subset()[index()+Number(b.dataset.studyStep)])
   if(b.disabled)$('#study-range').focus({preventScroll:true})
  }
  if(b.dataset.studyItem){
   choose(subset().find(d=>d.key===b.dataset.studyItem))
   $('#study-choice').focus({preventScroll:true});$('.study-tools').scrollIntoView({block:'start'})
  }
  if('studyExport'in b.dataset)download('Culture-Atlas-Assessments.csv',[
   ['Work','From','To','Location type','Place','Region','Contribution','Claim','Comparison','Comparison from','Comparison to','Comparison location','Finding','Feature','Achievement','Limits','Global novelty','Historical comparison or test','Evidence of impact','Later impact','Sources','Link'],
   ...subset().map(d=>[d.x.title,d.x.start,d.x.end,tr(d.x.where),point(d.x),tr(d.x.reg),labels[d.kind],d.headline,d.y.title,d.y.start,d.y.end,point(d.y),d.previous,d.fact,d.contribution,d.limit,d.novelty,d.benchmark,effectName(d),d.effect,[...d.sources.map(s=>s[1]),d.print].filter(Boolean).join(' | '),'https://biest.com/kulturatlas/en?ansicht=vergleich&thema=neu&werk='+d.key])
  ])
 })
 function open(key,k='',group=''){
  field=areas.find(f=>f.id===group||f.codes===group)||null
  filter=(Object.hasOwn(labels,k)||impactCounts.some(([id])=>id===k))?k:''
  const wanted=all.find(d=>d.key===key||d.id===key)
  if(wanted&&!byField().includes(wanted))field=null
  if(!subset().length||wanted&&!has(wanted,filter))filter=''
  current=wanted||(field||filter?subset()[0]:first)
 }
 return {render,open,link,sourceOptions,match,mapState:()=>({source:mapKey(),work:current.x,g:new Set(field?.codes||'')}),get:x=>byWork.get(x.id),label:x=>labels[byWork.get(x.id)?.kind]||'',impact:x=>effectName(byWork.get(x.id)),
  params(p){p.set('werk',current.key);if(field)p.set('fach',field.id);if(filter)p.set('beitrag',filter)},
  restore(p){open(p.get('werk'),p.get('beitrag')||'',p.get('fach')||'')}
 }
}