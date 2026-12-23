import {$,$$,fmt,lo,hi,year,span,clamp,yr,ord,cat,categories,icon,at,count,assessed,limitedReview} from './shared.js'
export const ranges={all:[lo,hi],early:[lo,-3000],bronze:[-2999,-999],ancient:[-999,0],roman:[1,500],um500:[450,549],med:[501,1000],um1000:[950,1049],hi:[1001,1400],ab1200:[1200,1400],late:[1401,1500],weg41:[1700,2000],um1800:[1750,1850],earlynew:[1501,1800],bis1800:[lo,1800],neunzehn:[1801,1900],zwanzig:[1901,2000]}
const axis=[lo,-9999,-4999,-2999,-1999,-999,-499,1,500,1000,1250,1500,1600,1700,1800,1900,2000]
const density=[0,.08,.157,.226,.277,.342,.397,.475,.55,.65,.709,.764,.811,.86,.906,.952,1]
export function makeScale(start=lo,end=hi,linear=false) {
 if(linear)return d3.scaleLinear([start,end],[0,1]).clamp(true)
 const raw=d3.scaleLinear(axis,density)
 const inRange=axis.filter(v=>v>start&&v<end)
 const dates=[start,...inRange,end],a=raw(start),b=raw(end)
 return d3.scaleLinear(dates,dates.map(y=>(raw(y)-a)/(b-a))).clamp(true)
}
export function timeControl(state,refresh) {
 const brush=$('#brush'),bars=$('#bars'),ticks=$('#ticks'),sel=$('#sel-time'),hud=$('#time-tip')
 const grip=$$('[data-grip]'),button=$('#play'),mode=$('#walk'),sc=$('#scale'),zoom=$('#zoom-time'),preset=$('#preset')
 let domain=state.source==="moderne"&&state.a>=1700?[1650,hi]:[lo,hi],scale,locked,run=0,memo='',occupancy=[],bounds=[],shape=0,items=[],context=[],frame=0,lastPaint=0
 const toYear=p=>Math.round(scale.invert(clamp(p,0,1)))
 const pixel=e=>clamp((e.clientX-brush.getBoundingClientRect().left)/brush.clientWidth,0,1)
 function resetScale(){
  if(state.walk==='bis')state.a=lo
  if(state.a<domain[0]||state.b>domain[1])domain=[lo,hi]
  scale=makeScale(...domain,state.linear)
 }
 function update(data,pool=context){
  items=data;context=pool
  resetScale()
  const w=brush.clientWidth
  if(!w)return
  const hash=[domain,state.linear,w,shape,data.length,state.peak,context.length].join('/')
  if(memo!==hash){memo=hash;paint(data,w)}
  let [from,to]=[scale(state.a),scale(state.b)]
  sel.style.left=(100*from)+'%'
  sel.style.width=(100*(to-from))+'%'
  sel.classList.toggle('tight',(to-from)*w<40)
  sel.classList.toggle('movable',state.walk!=='bis'&&(from>0||to<1))
  $('#earlier').disabled=state.walk==='bis'?state.b===lo:state.a===lo
  $('#later').disabled=state.b===hi
  const by=state.walk==='bis'?100:state.b-state.a+1
  for(const [id,dir] of [['earlier','früher'],['later','später']]){
   const b=$('#'+id)
   b.title=fmt(by)+(by===1?' Jahr ':' Jahre ')+dir
   b.setAttribute('aria-label',b.title)
  }
  sel.classList.toggle('cumulative',state.walk==='bis')
  $('#year-label').textContent=span(yr(state.a),yr(state.b))
  grip[0].setAttribute('aria-valuemin',domain[0])
  grip[0].setAttribute('aria-valuemax',state.b)
  grip[1].setAttribute('aria-valuemin',state.a)
  grip[1].setAttribute('aria-valuemax',domain[1])
  grip.forEach((g,i)=>{const v=i?state.b:state.a;g.setAttribute('aria-valuenow',v);g.setAttribute('aria-valuetext',year(yr(v)))})
  grip[0].tabIndex=state.walk==='bis'?-1:0
  mode.value=state.walk
  sc.querySelector('span').textContent=state.linear?'Linear':'Gedehnt'
  sc.setAttribute('aria-pressed',String(state.linear))
  const zoomed=domain[0]!==lo||domain[1]!==hi
  zoom.setAttribute('aria-pressed',String(zoomed))
  zoom.disabled=!zoomed&&state.a===lo&&state.b===hi
  zoom.title=zoomed?'Ganze Zeitachse':'Zeitraum auf der Achse vergrößern'
  zoom.setAttribute('aria-label',zoom.title)
  if(zoom.dataset.on!==String(zoomed)){zoom.innerHTML=icon(zoomed?'zoom-out':'zoom-in');zoom.dataset.on=String(zoomed)}
  preset.value=Object.entries(ranges).find(([,v])=>v[0]===state.a&&v[1]===state.b)?.[0]||'custom'
  $('#axes').textContent=state.linear?'Gleiche Abstände pro Jahr':'Jüngere Epochen sind breiter dargestellt'
 }
 function paint(data,w){
  const n=Math.min(Math.max(28,Math.round(w/6)),domain[1]-domain[0]+1)
  const dpr=Math.min(window.devicePixelRatio||1,2.5),h=bars.clientHeight
  const ctx=bars.getContext('2d')
  bars.width=Math.ceil(w*dpr);bars.height=Math.ceil(h*dpr);ctx.scale(dpr,dpr)
  occupancy=Array.from({length:n},()=>({total:0,all:0,reviewed:0,partial:0}));bounds=[]
  const shown=state.peak?new Set(data):null
  for(const x of context){
   if(x.timeOpen)continue
   const y=state.dating==='ende'?x.to:at(x)
   if(y<domain[0]||y>domain[1])continue
   const j=Math.min(n-1,Math.floor(scale(y)*n)),col=occupancy[j]
   col.all++
   if(assessed(x))col.reviewed++
   else if(limitedReview(x))col.partial++
   if(shown&&!shown.has(x))continue
   col.total++;col[x.g]=(col[x.g]||0)+1
  }
  const max=Math.max(1,...occupancy.map(v=>v.total))
  for(let i=0;i<n;i++){
   let bin=occupancy[i],y=h-5
   const unit=(h-8)/max
   if(bin.all){
    const left=i*w/n+.6,width=w/n-1.2
    ctx.fillStyle='#ccc7bd';ctx.fillRect(left,h-3,width,3)
    ctx.fillStyle='#b78438';ctx.fillRect(left,h-3,width*(bin.reviewed+bin.partial)/bin.all,3)
    ctx.fillStyle='#22756b';ctx.fillRect(left,h-3,width*bin.reviewed/bin.all,3)
   }
   for(const g of categories){
    const val=bin[g]||0
    if(!val)continue
    ctx.fillStyle=cat[g].color
    y-=unit*val
    ctx.fillRect(i*w/n+.6,y,w/n-1.2,unit*val)
   }
   const a=Math.ceil(scale.invert(i/n)-1e-8)
   const b=i===n-1?domain[1]:Math.ceil(scale.invert((i+1)/n)-1e-8)-1
   bounds.push([a,Math.max(a,b)])
  }
  paintTicks(w)
  $('#bar-info').textContent=(state.topic.startsWith('messung-')?'Balken nach Bezugsjahr':state.dating==='ende'?'Balken nach Datierungsende':state.dating==='bau'?'Balken nach Bauabschluss':'Balken nach Beginn bzw. Vollendung')+(data.length?' · bis '+count(max)+' je Abschnitt':'')
  $('#bar-info').insertAdjacentHTML('beforeend','<span class="coverage-key" title="Anteile pro Zeitabschnitt">Unterkante <i></i>Werkurteil <i></i>Teilurteil <i></i>offen</span>')
 }
 function paintTicks(w) {
  const formatT=y=>year(yr(y),y===1)
  const ends=domain.slice()
  let values=state.linear||domain[1]-domain[0]<2300?d3.ticks(...domain,Math.max(3,Math.floor(w/90))).map(v=>v<0?v+1:v||1):[1,1000,-2999,1500,-999,-9999,500,1700,-4999,-499,1250,1600,-1999]
  const space=v=>Math.min(96,formatT(v).length*6.2+5)
  let occupied=[[0,space(ends[0])],[w-space(ends[1]),w]]
  for(const y of values) {
   if(y<=domain[0]||y>=domain[1])continue
   const pos=w*scale(y),len=space(y)/2
   if(occupied.some(([a,b])=>pos-len-10<b&&pos+len+10>a))continue
   ends.push(y);occupied.push([pos-len,pos+len])
  }
  ticks.innerHTML=ends.map((v,i)=>`<span style="left:${scale(v)*100}%;transform:translateX(${i===0?0:i===1?-100:-50}%)">${formatT(v)}</span>`).join('')
 }
 function hint(p,txt){
  hud.hidden=false
  hud.textContent=txt
  hud.style.left=clamp(p*brush.clientWidth,hud.offsetWidth/2,brush.clientWidth-hud.offsetWidth/2)+'px'
 }
 function change(a,b,commit=false){
  state.a=state.walk==='bis'?lo:Math.round(clamp(a,...domain))
  state.b=Math.round(clamp(b,state.a,domain[1]))
  refresh(false,commit)
 }
 function drag(e){
  const p=pixel(e)
  if(!locked){
   if(e.pointerType==='touch'||!bounds.length)return
   const i=Math.min(bounds.length-1,Math.floor(p*bounds.length)),[a,b]=bounds[i]
   hint(p,span(yr(a),yr(b))+' · '+count(occupancy[i].total)+' · '+fmt(occupancy[i].reviewed)+' Werkurteile · '+fmt(occupancy[i].partial)+' Teilurteile · '+fmt(occupancy[i].all-occupancy[i].partial-occupancy[i].reviewed)+' offen')
   return
  }
  if(locked.type==='move'){
   const width=locked.b-locked.a
   const a=clamp(toYear(p)-locked.offset,domain[0],domain[1]-width)
   change(a,a+width)
   hint(p,span(yr(state.a),yr(state.b)))
  }else if(locked.type==='start'){
   change(Math.min(state.b,toYear(p)),state.b)
   hint(scale(state.a),year(yr(state.a)))
  }else{
   change(state.a,Math.max(state.a,toYear(p)))
   hint(scale(state.b),year(yr(state.b)))
  }
 }
 brush.addEventListener('pointerdown',e=>{
  if(e.button!==0||!scale)return
  stop()
  const p=pixel(e),a=scale(state.a),b=scale(state.b)
  let type=e.target.closest('#time-pan')?'move':e.target.dataset.grip
  if(state.walk==='bis')type='end'
  if(!type){
   const canMove=a>0||b<1
   type=canMove&&p>a&&p<b?'move':Math.abs(p-a)<Math.abs(p-b)?'start':'end'
  }
  locked={type,a:state.a,b:state.b,offset:toYear(p)-state.a}
  brush.setPointerCapture(e.pointerId)
  brush.classList.add('drag');drag(e)
 })
 brush.addEventListener('pointermove',drag)
 brush.addEventListener('pointerleave',()=>{if(!locked)hud.hidden=true})
 for(const event of ['pointerup','pointercancel','lostpointercapture'])brush.addEventListener(event,()=>{
  if(!locked)return
  locked=null;hud.hidden=true;brush.classList.remove('drag');refresh(false,true)
 })
 for(const g of grip)g.addEventListener('keydown',e=>{
  const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageUp:100,PageDown:-100}
  if(!(e.key in steps)&&!['Home','End'].includes(e.key))return
  e.preventDefault();stop()
  const handle=g.dataset.grip==='start',v=handle?state.a:state.b
  const to=e.key==='Home'?domain[0]:e.key==='End'?domain[1]:v+steps[e.key]*(e.shiftKey?10:1)
  if(handle)change(Math.min(state.b,to),state.b,true);else change(state.a,Math.max(state.a,to),true)
 })
 function stop(commit=false){
  if(!run)return
  cancelAnimationFrame(frame);run=0;button.innerHTML=icon('player-play-filled');button.title='Zeitreise starten';button.setAttribute('aria-label',button.title)
  if(commit)refresh(false,true)
 }
 button.onclick=()=>{
  if(run){stop(true);return}
  if(!items.length)return
  let full=state.a===domain[0]&&state.b===domain[1],cum=state.walk==='bis'
  const width=state.b-state.a
  let p=state.b===domain[1]?0:scale(cum?state.b:state.a)
  const initial=p,first=performance.now()
  run=1;button.innerHTML=icon('player-pause-filled');button.title='Zeitreise anhalten';button.setAttribute('aria-label',button.title)
  function step(now){
   if(!run)return
   p=Math.min(1,initial+(now-first)/39000)
   const end=cum?toYear(p):full?toYear(Math.min(p+.106,1)):Math.min(domain[1],toYear(p)+width)
   if(now-lastPaint>95||end===domain[1]){lastPaint=now;change(cum?lo:full?toYear(p):end-width,end)}
   if(end===domain[1]){stop(true)}else frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 function select(a,b){
  stop();domain=(a===1700&&b===2000||a===1750&&b===1850)?[1650,hi]:[lo,hi];state.walk='fenster'
  change(a,b,true)
 }
 function shift(direction){
  stop()
  const width=state.b-state.a
  const a=clamp(state.a+direction*(width+1),lo,hi-width)
  const b=state.walk==='bis'?clamp(state.b+100*direction,lo,hi):a+width
  if(domain[0]>a||domain[1]<b)domain=[lo,hi]
  change(a,b,true)
 }
 $('#earlier').onclick=()=>shift(-1)
 $('#later').onclick=()=>shift(1)
 preset.onchange=()=>select(...ranges[preset.value])
 sc.onclick=()=>{stop();state.linear=!state.linear;refresh(false,true)}
 mode.onchange=()=>{
  stop();state.walk=mode.value;domain=[lo,hi]
  if(state.walk==='bis')state.a=lo
  else if(state.a===lo)state.a=Math.max(lo,state.b-99)
  refresh(false,true)
 }
 zoom.onclick=()=>{
  stop(true)
  if(domain[0]!==lo||domain[1]!==hi)domain=[lo,hi]
  else if(state.b-state.a<40)domain=[state.walk==='bis'?lo:Math.max(lo,state.a-25),Math.min(hi,state.b+25)]
  else domain=[state.a,state.b]
  if(domain[1]<=domain[0])domain=[lo,hi]
  update(items)
 }
 const dlg=$('#year-dialog')
 $('#year-open').onclick=()=>{
  stop(true);$('#year-error').textContent=''
  $('#y1').value=yr(state.a);$('#y2').value=yr(state.b)
  dlg.showModal();$('#y1').focus();$('#y1').select()
 }
 $('#years').onsubmit=e=>{
  e.preventDefault()
  const a=+$('#y1').value,b=+$('#y2').value
  if(!a||!b||b<a){$('#year-error').textContent='Bitte einen gültigen Zeitraum ohne Jahr null wählen.';return}
  dlg.close();select(ord(a),ord(b))
 }
 new ResizeObserver(()=>{memo='';update(items)}).observe(brush)
 return {update,select,stop,reset(){domain=[lo,hi];stop();shape++},invalidate(){shape++},active:()=>!!locked||!!run}
}
