import {$,esc,fmt,icon,date,year,point,art,tag,cat,norm,external,caption} from './shared.js'
import {badge,statement,outcome} from './niveau.js'

const india='zahlenquadrat-von-khajuraho',print='melencolia-i'
const examples=[
 ['Zwei Quadrate mit der Summe 34',india,print],
 ['Die geflügelte Figur bei Dürer und Cranach',print,'die-melancholie-cranachs-tafel-in-colmar'],
 ['Epos und Abschrift aus Ägypten','odyssee','met-248134'],
 ['Kalypso in Öl und als Radierung','cma-156420','cma-663276'],
 ['Der Prinz Genji in Text und Bild','die-geschichte-vom-prinzen-genji','genji-monogatari-emaki-bildrollen-zum-prinzen-genji'],
 ['Marmor in Bewegung','david-des-michelangelo','apollo-und-daphne'],
 ['Schilde aus Rinde und Bronze','rindenschild-von-enderby','bronzeschild-von-chertsey'],
 ['Die Speere und der Schild von Kamay','vier-speere-der-gweagal-von-kamay','ein-rindenschild-bei-der-begegnung-in-kamay'],
 ['Goldkronen aus Korea und den Anden','goldkrone-aus-dem-nordhugel-von-hwangnam','met-21698'],
 ['Kuppeln in Rom und Florenz','pantheon','kuppel-von-santa-maria-del-fiore'],
 ['Die Domkuppel und ihre Weihe in Florenz','kuppel-von-santa-maria-del-fiore','nuper-rosarum-flores'],
 ['Zwei Vertonungen des Orpheus-Stoffs','lorfeo','orfeo-ed-euridice'],
 ['Descartes und der Einwand Elisabeths','descartes-gewissheit-im-zweifel','elisabeth-von-der-pfalz-wie-bewegt-denken-den-korper'],
 ['Zeitmessung auf See','schiffsuhr-h1','marinezeitmesser-h4']
]
const grids={
 [india]:[7,12,1,14,2,13,8,11,16,3,10,5,9,6,15,4],
 [print]:[16,3,2,13,5,10,11,8,9,6,7,12,4,15,14,1]
}
const positions=['oben links','oben in der Mitte','oben rechts','Mitte links','in der Mitte','Mitte rechts','unten links','unten in der Mitte','unten rechts']
function cells(pos){
 const k=4*Math.floor(pos/3)+pos%3
 return [k,k+1,k+4,k+5]
}
const sum=(values,pos)=>cells(pos).reduce((a,i)=>a+values[i],0)
const square=(x,pos)=>{
 const values=grids[x.id],chosen=cells(pos)
 const count=positions.filter((_,n)=>sum(values,n)===34).length
 const formula=chosen.map(i=>values[i]).join(' + ')+' = '
 return `<section class="sq-table">
  <h4>${x.id===india?'Khajuraho':'Dürer'}</h4>
  <div class="sq-cells" aria-label="${x.id===india?'Inschrift':'Kupferstich'}">${values.map((v,i)=>`<span class="${chosen.includes(i)?'marked':''}">${v}</span>`).join('')}</div>
  <span class="sq-sum">${formula}<b>${sum(values,pos)}</b></span>
  <span class="sq-hits">${count} von 9 Blöcken ergeben 34</span>
 </section>`
}
const trial=(pair,pos)=>`<section class="trial" aria-labelledby="sq-title">
 <div class="trial-intro"><p class="kicker">Rechenprobe</p><h3 id="sq-title">Wo ergibt die Summe 34?</h3>
  <p>Alle Zeilen, Spalten und beide Hauptdiagonalen ergeben 34. Was geschieht, wenn du vier Zahlen in einem kleinen Quadrat addierst?</p>
  <div class="trial-picker">
   <div role="group" aria-label="Position des Zweierblocks">${positions.map((t,i)=>`<button data-square="${i}" aria-label="Block ${t}" aria-pressed="${pos===i}"><span></span></button>`).join('')}</div>
   <div><b id="sq-label">Block ${positions[pos]}</b><span>Wähle eine der neun Positionen.</span></div>
  </div>
 </div>
 <div class="sq-grids">${pair.map(x=>square(x,pos)).join('')}</div>
 <div id="sq-readout" class="sr" role="status">${verbal(pair,pos)}</div>
 <div class="trial-foot"><p>In der untersten Zeile von Dürers Stich bilden die 15 und die 14 die Jahreszahl. Die Rechenprobe vergleicht eine Eigenschaft der Anordnung. Ein Übertragungsweg zwischen Indien und Nürnberg ist unbekannt.</p>
  <div>${external(pair.find(x=>x.id===india).links[0][1],'Indische Zahlentafel')}${external('https://sites.math.washington.edu/~mathcircle/mathhour/archive/talks_2012/slides-04-15-2012.pdf#page=17','Dürers Zahlentafel')}</div></div>
</section>`
function verbal(pair,pos){return 'Block '+positions[pos]+'. '+pair.map(x=>x.title+' ergibt '+sum(grids[x.id],pos)).join('. ')}
function distance(pair){
 const [a,b]=pair.slice().sort((x,y)=>x.from-y.from||x.to-y.to)
 if(a.to>=b.from){
  if(a.from===b.from&&a.to===b.to&&a.from===a.to)return 'Gleiche Jahresangabe · '+year(a.end)
  return 'Die Datierungszeiträume überschneiden sich'
 }
 const min=b.from-a.to,max=b.to-a.from
 const span=min===max?fmt(max):fmt(min)+'–'+fmt(max)
 return span+(max===1?' Jahr':' Jahre')+' zwischen den Datierungen'
}
function chooser(i,name){
 const id='duo-find-'+i
 return `<div class="duo-search">
 <label for="${id}">${i?'Zweites':'Erstes'} Werk</label>
 <div>${icon('search',16)}<input type="search" id="${id}" data-find="${i}" role="combobox" aria-controls="duo-hits-${i}" aria-autocomplete="list" aria-expanded="false" aria-label="${i?'Zweites':'Erstes'} Werk wechseln, aktuell ${esc(name)}" placeholder="Titel, Ort oder Name" autocomplete="off"></div>
 <div class="duo-results" id="duo-hits-${i}" role="listbox" aria-label="Treffer" hidden></div></div>`
}
const face=x=>`<header>
 <div>${tag(x)}<time>${date(x)}</time></div>
 <button data-open="${x.id}">${esc(x.title)} ${icon('arrow-up-right',16)}</button>
 <small>${esc(x.where)} · ${esc(point(x))}</small>
</header>`
const picture=x=>`<figure><button data-magnify="${x.id}" aria-label="Bild vergrößern · ${esc(x.title)}">
 ${art(x,true)}<span class="hero-caption">${icon('arrows-maximize',16)}</span></button>${caption(x)}</figure>`
const fallback=x=>x.set==='b'?'Datierung aus dem Baukatalog. Sie kann eine frühere Bauphase bezeichnen.':[x.origTitle,x.original,x.collection,x.objectNo].filter(Boolean).join(' · ')
const textCard=(x,review)=>{
 const d=review.get(x)
 return `<div class="duo-text">
 <h4>${esc(x.event||(x.time==='Bauzeit'?'Bauzeit':cat[x.g].label))} · ${date(x)}</h4>
 <p>${esc(x.note||fallback(x))}</p>
 <section class="duo-level">${badge(x)}${outcome(x)?'<small>'+esc(outcome(x))+'</small>':''}<p>${esc(outcome(x)&&x.level.global32?.reason||statement(x,d))}</p></section>
 ${x.by?`<small>${esc(x.by)}</small>`:''}
 <div><button class="under" data-open="${x.id}">${x.audio?icon('headset',16)+'Anhören':'Zum Eintrag'}${icon('arrow-right',16)}</button>
 ${d?`<button class="under" data-profile="${d.key}">Was war neu?${icon('arrow-right',16)}</button>`:''}</div>
 </div>`
}
import {pairedTrail} from './spuren.js'
export function juxtapose(entries,find,review,save,matches){
 const el=$('#compare')
 const presets=examples.filter(([,a,b])=>find(a)&&find(b))
 let pair,block,active=-1
 const defined=()=>presets.findIndex(([,a,b])=>pair[0].id===a&&pair[1].id===b)
 const numeric=()=>pair.every(d=>Object.hasOwn(grids,d.id))
 function open(a,b,n=1){
  const one=find(a),two=find(b)
  pair=one&&two&&one!==two?[one,two]:presets[0].slice(1).map(find)
  block=Number.isInteger(n)&&n>=0&&n<9?n:1
 }
 function render(){
  const m=defined(),calc=numeric(),visual=pair.find((x,i)=>x.level.peer28===pair[1-i].id)?.level.pairText28
  return `<section id="duo">
    <div class="comparison-title">
     <div><p class="kicker">Direkter Vergleich</p><h2>Zwei Werke nebeneinander</h2></div>
     <p>Wähle ein Beispiel oder suche zwei Werke aus der Sammlung. Ein Klick auf das Bild öffnet die Großansicht.</p>
    </div>
    <div class="duo-tools">
     <label>Werkpaar<select id="duo-presets" aria-label="Werkpaar auswählen">${m<0?'<option disabled selected>Eigene Auswahl</option>':''}${presets.map(([label],i)=>`<option value="${i}"${m===i?' selected':''}>${esc(label)}</option>`).join('')}</select></label>
     <span id="duo-time" aria-live="polite">${icon('timeline',17)}${distance(pair)}</span>
     <div>${calc?`<button class="under" data-trial>Zur Rechenprobe ${icon('chevron-down',16)}</button>`:''}<button class="toolbtn" data-swap title="Seiten tauschen" aria-label="Seiten tauschen">${icon('arrows-horizontal',17)}</button><button class="toolbtn" data-copy title="Vergleich verlinken" aria-label="Link zum Vergleich kopieren">${icon('link',17)}</button></div>
    </div>
    <div class="duo-works">
     <div class="duo-choose">${pair.map((x,i)=>chooser(i,x.title)).join('')}</div>
     <div class="duo-faces">${pair.map(face).join('')}</div>
     <div class="duo-photos">${pair.map(picture).join('')}</div>
     ${pairedTrail(pair)}
     ${visual?'<div class="duo-visual"><b>Bildvergleich</b><p>'+esc(visual)+'</p></div>':''}
     ${calc?trial(pair,block):''}
     <div class="duo-notes">${pair.map(x=>textCard(x,review)).join('')}</div>
    </div>
   </section>`
 }
 function refresh(focus){
  $('#duo').outerHTML=render();save()
  if(focus)$(focus)?.focus({preventScroll:true})
 }
 function setBlock(i){
  if(i<0||i>8||!numeric())return
  block=i
  for(const a of el.querySelectorAll('[data-square]'))a.setAttribute('aria-pressed',String(+a.dataset.square===block))
  $('#sq-label').textContent='Block '+positions[block]
  $('.sq-grids').innerHTML=pair.map(x=>square(x,block)).join('')
  $('#sq-readout').textContent=verbal(pair,block)
  save()
 }
 function dismiss(){
  for(const b of el.querySelectorAll('[data-find]')){
   b.setAttribute('aria-expanded','false');b.removeAttribute('aria-activedescendant')
   $('#duo-hits-'+b.dataset.find).hidden=true
  }
  active=-1
 }
 function results(input){
  dismiss()
  const i=+input.dataset.find,query=norm(input.value)
  if(!query)return
  const filter=matches(query)
  const score=x=>{
   const title=norm(x.title),author=norm(x.by||'')
   if(title===query)return 0
   if(title.startsWith(query))return 1
   if(title.includes(query))return 2
   if((' '+author+' ').includes(' '+query+' '))return 3
   return author.includes(query)?4:5
  }
  const found=entries.filter(x=>x!==pair[1-i]&&filter.every(test=>test(x.search)))
  const options=found.map(x=>[score(x),x]).sort((a,b)=>a[0]-b[0]).slice(0,12)
  const list=$('#duo-hits-'+i)
  list.innerHTML=options.map(([,x],n)=>`<button tabindex="-1" id="duo-hit-${i}-${n}" role="option" aria-selected="false" data-side="${i}" data-pickwork="${x.id}">
    ${art(x)}<span><b>${esc(x.title)}</b><small>${date(x)} · ${esc(x.place)} · ${cat[x.g].label}</small></span></button>`).join('')||
   '<span class="duo-none">Kein weiteres Werk gefunden</span>'
  if(found.length>12)list.insertAdjacentHTML('beforeend',`<span class="duo-none">12 von ${fmt(found.length)} Treffern. Suche genauer, um die Liste einzugrenzen.</span>`)
  list.hidden=false;list.scrollTop=0;input.setAttribute('aria-expanded','true')
 }
 function mark(input,step){
  const buttons=Array.from($('#duo-hits-'+input.dataset.find).querySelectorAll('[data-pickwork]'))
  if(!buttons.length)return
  active=active===-1?(step===1?0:buttons.length-1):(active+step+buttons.length)%buttons.length
  buttons.forEach((b,i)=>b.setAttribute('aria-selected',String(i===active)))
  const b=buttons[active]
  input.setAttribute('aria-activedescendant',b.id);b.scrollIntoView({block:'nearest'})
 }
 open()
 el.addEventListener('change',e=>{
  if(e.target.id!=='duo-presets')return
  const [,a,b]=presets[+e.target.value]
  open(a,b);refresh('#duo-presets')
 })
 el.addEventListener('input',e=>{if(e.target.matches('[data-find]'))results(e.target)})
 el.addEventListener('focusin',e=>{if(e.target.matches('[data-find]')&&e.target.value)results(e.target)})
 el.addEventListener('focusout',e=>{
  const box=e.target.closest('.duo-search')
  if(box&&!box.contains(e.relatedTarget))dismiss()
 })
 el.addEventListener('keydown',e=>{
  const input=e.target
  if('square'in input.dataset&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault()
   const to={ArrowUp:block-3,ArrowDown:block+3,ArrowLeft:block-1,ArrowRight:block+1,Home:0,End:8}
   setBlock(to[e.key]);$('[data-square="'+block+'"]').focus({preventScroll:true})
  }
  if(!input.matches('[data-find]'))return
  if(e.key==='Escape'){e.preventDefault();input.value='';dismiss();return}
  if(!input.value)return
  if(['ArrowDown','ArrowUp','Enter'].includes(e.key)){
   e.preventDefault()
   if(input.getAttribute('aria-expanded')!=='true')results(input)
   if(e.key==='Enter')$('#duo-hit-'+input.dataset.find+'-'+Math.max(0,active))?.click()
   else mark(input,e.key==='ArrowDown'?1:-1)
  }
 })
 el.addEventListener('mousedown',e=>{if(e.target.closest('[data-pickwork]'))e.preventDefault()})
 el.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.pickwork){
   const i=+b.dataset.side
   pair[i]=find(b.dataset.pickwork);block=1
   refresh('#duo-find-'+i)
  }
  if('swap'in b.dataset){pair.reverse();refresh('[data-swap]')}
  if('trial'in b.dataset){
   $('.trial').scrollIntoView({block:'center'})
   $('[data-square="'+block+'"]').focus({preventScroll:true})
  }
  if('square'in b.dataset)setBlock(+b.dataset.square)
 })
 return {render,open,params(p){
  p.set('a',pair[0].id);p.set('b',pair[1].id);if(numeric()&&block!==1)p.set('feld',block+1)
 },restore(p){open(p.get('a'),p.get('b'),Number(p.get('feld'))-1)}}
}
