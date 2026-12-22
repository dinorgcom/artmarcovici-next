import {tr} from './labels.js'
import {$,esc,fmt,icon,date,year,art,point,ord,yr,clamp,hi,lo,span} from './shared.js'
import {makeScale} from './time.js'
export const spans=[100,250,500,1000]
export function knowledge(trails,measures,find,save,entries){
 const scale=makeScale()
 let cut=1450
 const moments=t=>t.ids.map(find).sort((a,b)=>a.to-b.to||a.from-b.from)
 const button=(x,cls='')=>`<button class="moment ${cls}" data-open="${x.id}">${art(x)}<span><small>${date(x)} · ${esc(tr(x.place))}</small><b>${esc(x.title)}</b></span>${icon('arrow-up-right',16)}</button>`
 const areas=[...new Set(entries.map(x=>x.reg))].sort((a,b)=>tr(a).localeCompare(tr(b),'en'))
 let period=0,region=''
 function since(){return period?yr(Math.max(lo,ord(cut)-period+1)):-20000}
 function highest(list){return list.reduce((z,x)=>!z||x.num>z.num?x:z,null)}
 const lengthLabel=(d,z)=>fmt(z.num,3)+' '+d.unit
 function results(){
  const start=since(),restricted=period||region
  const filter=y=>y>=start&&y<=cut
  const qualifier=period?span(start,cut):'through '+year(cut)
  const info=esc(tr(region)||'All regions')+' · '+qualifier
  const top=measures.map(d=>{
   const all=d.rows.filter(x=>!x.skip&&x.y<=cut),recent=all.filter(x=>filter(x.y)),local=region?recent.filter(x=>x.x.reg===region):recent
   const high=highest(local),world=highest(recent),ever=highest(all)
   if(!ever)return ''
   const title=`<small>${esc(d.label)} · ${esc(d.metric)}</small>`
   if(!high){
    return `<div class="topvalue no-value">${title}<b>–</b><span>No measurement ${region?'in this region':'in this period'}</span>
    ${world?`<button data-measure="${world.id}" data-years="${period}">Worldwide selection · ${lengthLabel(d,world)} ${icon('arrow-up-right',13)}</button>`:`<button data-measure="${ever.id}">Earlier worldwide · ${lengthLabel(d,ever)} ${icon('arrow-up-right',13)}</button>`}</div>`
   }
   const tied=local.filter(z=>z!==high&&z.num===high.num)
   const baseline=region&&world!==high?`<button data-measure="${world.id}" data-years="${period}">Worldwide selection · ${lengthLabel(d,world)} ${icon('arrow-up-right',13)}</button>`:period&&ever.num>high.num?`<button data-measure="${ever.id}">Earlier worldwide · ${lengthLabel(d,ever)} ${icon('arrow-up-right',13)}</button>`:''
   return `<article class="value-wrap"><button data-measure="${high.id}" data-years="${period}" class="topvalue">
   ${title}
   <b>${lengthLabel(d,high)} ${icon('arrow-up-right',20)}</b>
   <span>${esc(high.title)}${high.location===high.title?'':' · '+esc(tr(high.location))} · ${esc(high.label)}${tied.map(z=>`<br>Also ${esc(z.title)} · ${esc(z.label)}`).join('')}</span>
   <small>${local.length} ${local.length===1?'comparison value':'comparison values'}</small></button>
   ${baseline?'<div class="value-foot">'+baseline+'</div>':''}</article>`
  }).join('')
  const seq=trails.map((t,i)=>{
   const path=moments(t),same=path.filter(x=>filter(x.end)&&(!region||x.reg===region)).reverse()
   if(!same.length)return ''
   return `<article class="strand"><h3>${esc(t.name)}</h3>
   ${button(same[0])}
   <div class="strand-bottom"><button class="under" data-trail="${i}" data-since="${start}" data-until="${cut}" data-region="${esc(region)}">Show on map ${icon('arrow-right',15)}</button>
   ${same.length>1?`<button data-older aria-expanded="false">${same.length-1} earlier ${icon('chevron-down',14)}</button>`:''}</div>
   <div class="older" hidden>${same.slice(1).map(x=>button(x)).join('')}</div>
   </article>`
  }).join('')
  return `<div class="stand-head"><span>${info}</span>${restricted?'<button class="under" data-all-stand>Clear filters '+icon('x',15)+'</button>':''}</div>
   ${top?`<section class="peaks"><h3>Highest recorded values in this selection</h3><div>${top}</div></section>`:''}
   ${seq?`<section class="stand-list"><h3>Latest example by topic</h3><div>${seq}</div></section>`:'<div class="no"><b>No examples from the thematic series match.</b><p>Change the cutoff year or broaden your selection.</p></div>'}`
 }
 function render(){
  return `<div class="comparison-title"><div><p class="kicker">Cutoff year · Culture and technology</p><h2>What was documented by <span id="stand-year">${year(cut)}</span>?</h2></div>
  <p>“From the start” shows everything documented at least once by this date. Choose a shorter period for examples closer to the cutoff. An earlier record tells us little about whether the knowledge was still available later.</p></div>
  <div class="stand-control">
   <button class="toolbtn" title="Previous event" aria-label="Previous event" data-stand-step="-1">${icon('chevron-left')}</button>
   <div><input id="stand-range" aria-label="Cutoff year" type="range" min="0" max="100000" value="${Math.round(scale(ord(cut))*100000)}" aria-valuetext="${year(cut)}"><span><small>20,000 BCE</small><small>1 CE</small><small>2000</small></span></div>
   <button class="toolbtn" title="Next event" aria-label="Next event" data-stand-step="1">${icon('chevron-right')}</button>
   <label>Year<input type="number" min="-20000" max="2000" value="${cut}" aria-label="Reference year, negative for BCE" id="stand-number"></label>
  </div>
  <div class="stand-choice">
   <label>Period<select id="stand-span"><option value="0">From the start</option>${spans.map(n=>`<option value="${n}" ${n===period?'selected':''}>Last ${fmt(n)} years</option>`).join('')}</select></label>
   <label>Region<select id="stand-reg"><option value="">All regions</option>${areas.map(n=>`<option value="${esc(n)}" ${n===region?'selected':''}>${esc(tr(n))}</option>`).join('')}</select></label>
   <p>The cutoff year counts. A blank field means the selection contains no comparable measurement.</p>
  </div>
  <div id="stand-results">${results()}</div>`
 }
 const events=[...new Set([-20000,2000,...trails.flatMap(t=>moments(t).map(x=>x.end)),...measures.flatMap(d=>d.rows.map(r=>r.y))])].sort((a,b)=>a-b)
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
  if(e.target.id==='stand-span'){period=+e.target.value;change(cut)}
  if(e.target.id==='stand-reg'){region=e.target.value;change(cut)}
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
  if('allStand'in b.dataset){
   period=0;region='';$('#stand-span').value='0';$('#stand-reg').value=''
   change(cut);$('#stand-span').focus({preventScroll:true})
  }
  if(b.dataset.standStep)change((b.dataset.standStep==='1'?events.find(y=>y>cut):events.filter(y=>y<cut).at(-1))||cut)
  if('older'in b.dataset){
   const wrap=b.closest('.strand').querySelector('.older')
   wrap.hidden=!wrap.hidden;b.setAttribute('aria-expanded',String(!wrap.hidden))
  }
 })
 return {render,year:()=>cut,
  params(p){p.set('jahr',cut);if(period)p.set('jahre',period);if(region)p.set('gebiet',region)},
  set(y,n=0,r=''){
   cut=Number.isInteger(y)&&y&&y>=-20000&&y<=2000?y:1450
   period=spans.includes(n)?n:0;region=areas.includes(r)?r:''
  }
 }
}