import {$,esc,fmt,icon,date,year,art,point,ord,yr,clamp,hi,lo,span} from './shared.js'
import {makeScale} from './time.js'
export function knowledge(trails,measures,find,save){
 const scale=makeScale()
 let cut=1450
 const moments=t=>t.ids.map(find).sort((a,b)=>a.to-b.to||a.from-b.from)
 const button=(x,cls='')=>`<button class="moment ${cls}" data-open="${x.id}">${art(x)}<span><small>${date(x)} · ${esc(x.place)}</small><b>${esc(x.title)}</b></span>${icon('arrow-up-right',16)}</button>`
 function results(){
  const enough=measures.map(d=>[d,d.rows.filter(x=>!x.skip&&x.y<=cut)])
  const top=enough.filter(([d,x])=>x.length).map(([d,list])=>{
   const high=list.reduce((a,b)=>a.num>b.num?a:b)
   return `<button data-measure="${high.id}" class="topvalue">
   <small>${esc(d.label)} · ${esc(d.metric)}</small>
   <b>${fmt(high.num,2)} m ${icon('arrow-up-right',20)}</b>
   <span>${esc(high.title)} · ${esc(high.location)} · ${esc(high.label)}</span>
   <small>${list.length} ${list.length===1?'Vergleichswert':'Vergleichswerte'} bis ${year(cut)}</small></button>`
  }).join('')
  const seq=trails.map((t,i)=>{
   const path=moments(t),same=path.filter(x=>x.end<=cut).reverse()
   if(!same.length)return ''
   return `<article class="strand"><h3>${esc(t.name)}</h3>
   ${button(same[0])}
   <div class="strand-bottom"><button class="under" data-trail="${i}" data-until="${cut}">Auf der Karte ${icon('arrow-right',15)}</button>
   ${same.length>1?`<button data-older aria-expanded="false">${same.length-1} frühere ${icon('chevron-down',14)}</button>`:''}</div>
   <div class="older" hidden>${same.slice(1).map(x=>button(x)).join('')}</div>
   </article>`
  }).join('')
  return `${top?`<section class="peaks"><h3>Höchste dokumentierte Werte in der Auswahl</h3><div>${top}</div></section>`:''}
   ${seq?`<section class="stand-list"><h3>Letztes erfasstes Beispiel je Thema</h3><div>${seq}</div></section>`:'<div class="no"><b>Bis zu diesem Jahr liegen in den Themenreihen noch keine Beispiele vor.</b><p>Verschiebe die Grenze nach rechts.</p></div>'}`
 }
 function render(){
  return `<div class="comparison-title"><div><p class="kicker">Technikstand</p><h2>Was war bis <span id="stand-year">${year(cut)}</span> belegt?</h2></div>
  <p>Die Auswahl zeigt Bauleistungen und technische Verfahren aus verschiedenen Weltregionen. Bei Datierungsspannen zählt hier das Ende, bei Näherungen das angegebene Jahr. Ein früherer Beleg bedeutet keine nachgewiesene Übertragung.</p></div>
  <div class="stand-control">
   <button class="toolbtn" title="Eine Station zurück" aria-label="Eine Station zurück" data-stand-step="-1">${icon('chevron-left')}</button>
   <div><input id="stand-range" aria-label="Technikstand bis zum Jahr" type="range" min="0" max="100000" value="${Math.round(scale(ord(cut))*100000)}" aria-valuetext="${year(cut)}"><span><small>20.000 v. Chr.</small><small>1 n. Chr.</small><small>1800</small></span></div>
   <button class="toolbtn" title="Eine Station weiter" aria-label="Eine Station weiter" data-stand-step="1">${icon('chevron-right')}</button>
   <label>Jahr<input type="number" min="-20000" max="1800" value="${cut}" aria-label="Bezugsjahr, vor Christus mit Minus" id="stand-number"></label>
  </div>
  <div id="stand-results">${results()}</div>`
 }
 const events=[...new Set([-20000,1800,...trails.flatMap(t=>moments(t).map(x=>x.end)),...measures.flatMap(d=>d.rows.map(r=>r.y))])].sort((a,b)=>a-b)
 function change(y,commit=true){
  cut=y
  const el=$('#stand-range')
  if(!el)return
  $('#stand-year').textContent=year(cut)
  el.value=Math.round(scale(ord(cut))*100000);el.setAttribute('aria-valuetext',year(cut))
  $('#stand-number').value=cut
  $('#stand-results').innerHTML=results()
  if(commit)save()
 }
 $('#compare').addEventListener('input',e=>{
  if(e.target.id!=='stand-range')return
  change(yr(Math.round(scale.invert(e.target.value/100000))),false)
 })
 $('#compare').addEventListener('change',e=>{
  if(e.target.id==='stand-range')save()
  if(e.target.id==='stand-number')change(Number(e.target.value)&&e.target.checkValidity()?+e.target.value:cut)
 })
 $('#compare').addEventListener('keydown',e=>{
  if(e.target.id==='stand-number'&&e.key==='Enter')e.target.blur()
  if(e.target.id==='stand-range'&&/Arrow/.test(e.key)){
   e.preventDefault();change(yr(clamp(ord(cut)+(/Left|Down/.test(e.key)?-1:1)*(e.shiftKey?10:1),lo,hi)))
  }
 })
 $('#compare').addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.standStep)change((b.dataset.standStep==='1'?events.find(y=>y>cut):events.filter(y=>y<cut).at(-1))||cut)
  if('older'in b.dataset){
   const wrap=b.closest('.strand').querySelector('.older')
   wrap.hidden=!wrap.hidden;b.setAttribute('aria-expanded',String(!wrap.hidden))
  }
 })
 return {render,year:()=>cut,set(y){cut=Number.isInteger(y)&&y&&y>=-20000&&y<=1800?y:1450}}
}
