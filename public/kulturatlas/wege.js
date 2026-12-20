import {$,esc,fmt,icon,date,year,art,point,download,external,clamp} from './shared.js'

const kind={
 direkt:['Bezug belegt','Der Pfeil steht für eine nachweisbare Übernahme, Bearbeitung oder Auseinandersetzung mit einem Werk. Zwischenstationen bleiben ausgeblendet.'],
 tradition:['Gemeinsame Tradition','Die gestrichelte Linie verbindet Werke über eine Form, eine Praxis, ihre Urheber oder einen Handelsweg. Eine direkte Übernahme bleibt offen.'],
 parallel:['Unabhängig entwickelt','Die beiden Entwicklungen sind unabhängig voneinander belegt. Die Karte verbindet sie deshalb nicht mit einem Pfeil.'],
 offen:['Verbindung offen','Beide Werke sind belegt. Ob zwischen ihnen eine direkte Verbindung bestand, bleibt offen.'],
 gleichzeitig:['Zeitgleich beobachtet','Die beiden Orte gehören zum selben Ereignis. Die Karte stellt keine direkte Weitergabe zwischen ihnen dar.']
}
const coords=x=>[x.lon,x.lat]
const distance=d=>d3.geoDistance(...d.ends.map(coords))*6371
const approximate=d=>d.ends.some(x=>x.where==='Ungefähre Zuordnung'||x.where==='Herkunftsregion'||x.where.includes('Schauplatz'))
const rounded=d=>{
 const km=distance(d),unit=km<100?1:km<1000?10:100
 return Math.round(km/unit)*unit
}
const tagName=x=>({ 'Suma de geographia':'Sevilla','Druckwerkstatt von Juan Pablos':'Mexiko-Stadt','Beobachtung des Venusdurchgangs auf Tahiti':'Tahiti','Beobachtung des Venusdurchgangs in Norriton':'Norriton','Stadt und Wegenetz der Wari':'Wari','Codex Dresdensis':'Yucatán','Sarkophag des Ahiram · Inschrift':'Byblos','Amarna-Briefe':'Amarna'}[x.title]||x.place)
const option=(v,s,on)=>`<option value="${esc(v)}"${on?' selected':''}>${esc(s)}</option>`
const color=['#9c4027','#174f51']

// Fit just the two documented locations. The line expresses a relation, not a reconstruction of a voyage.
function diagram(d,geo){
 const canvas=$('#pair-map')
 if(!canvas)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const ctx=canvas.getContext('2d'),ratio=Math.min(devicePixelRatio||1,2.4)
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
 ctx.setTransform(ratio,0,0,ratio,0,0)
 const pair=d.ends.map(coords),small=w<465
 const middle=pair[0][0]+((pair[1][0]-pair[0][0]+540)%360-180)/2
 const p=d3.geoEqualEarth().rotate([-middle,0]).translate([0,0]).scale(1)
 const [a,b]=pair.map(x=>p(x)),wide=Math.abs(a[0]-b[0]),tall=Math.abs(a[1]-b[1])
 const k=Math.min((w-2*(small?54:96))/Math.max(.0005,wide),(h-2*(small?64:77))/Math.max(.0005,tall))
 const km=distance(d)
 const zoom=Math.min(k*(km<48?.46:km<145?.75:1),Math.max(w,h)*111)
 p.scale(zoom).translate([w/2-zoom*(a[0]+b[0])/2,h/2-zoom*(a[1]+b[1])/2]).clipExtent([[-4,-4],[w+4,h+4]]).precision(.32)
 const pts=pair.map(x=>p(x))
 const bg=ctx.createLinearGradient(0,0,w,h)
 bg.addColorStop(0,'#e1ece9');bg.addColorStop(1,'#c7ddde')
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
 const path=d3.geoPath(p,ctx)
 function layer(obj,fill,line,width){
  ctx.beginPath();path(obj)
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke()}
 }
 ctx.lineJoin='round'
 const step=zoom>20000?.25:zoom>6500?.5:zoom>1500?2:zoom>620?5:zoom>280?10:20
 let grid
 if(step<2){
  const bb=[p.invert([0,h]),p.invert([w,0])]
  grid=d3.geoGraticule().extent([[bb[0][0]-step*4,bb[0][1]-step*4],[bb[1][0]+step*4,bb[1][1]+step*4]]).step([step,step]).precision(step/3)()
 }else grid=d3.geoGraticule().step([step,step])()
 layer(geo.land,null,'#8ba9a532',5)
 layer(geo.land,'#f8f4e9','#839e97',1.05)
 layer(geo.lakes,'#d4e4e6','#9dbab4',.62)
 layer(geo.rivers,null,'#7ba7b68c',Math.min(1.45,.65*Math.pow(zoom/210,.23)))
 layer(grid,null,'#5a7b772d',.62)
 const [x0,y0]=pts[0],[x1,y1]=pts[1]
 const dist=Math.hypot(x1-x0,y1-y0),dx=(x1-x0)/dist,dy=(y1-y0)/dist
 if(d.kind==='direkt'||d.kind==='tradition'){
  const bend=clamp(dist*.19,20,Math.min(w,h)*.23)*(dx<0?-1:1)
  const mx=(x0+x1)/2+dy*bend,my=(y0+y1)/2-dx*bend
  const hard=d.kind==='direkt'
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx,my,x1,y1)
  ctx.strokeStyle='#fffff6bf';ctx.lineWidth=5;ctx.stroke()
  ctx.setLineDash(hard?[]:[6,5]);ctx.strokeStyle=hard?color[0]:color[1];ctx.lineWidth=hard?2.45:1.9;ctx.stroke();ctx.setLineDash([])
  if(hard){
   const f=.54
   const x=x0*(1-f)**2+2*(1-f)*f*mx+x1*f*f,y=y0*(1-f)**2+2*(1-f)*f*my+y1*f*f
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2((my-y0)*(1-f)+(y1-my)*f,(mx-x0)*(1-f)+(x1-mx)*f))
   ctx.beginPath();ctx.moveTo(-8,-7);ctx.lineTo(9,0);ctx.lineTo(-8,7);ctx.lineTo(-5,0);ctx.closePath()
   ctx.fillStyle=color[0];ctx.fill();ctx.restore()
  }
 }
 // The inset keeps local comparisons readable when the two places are close.
 const r=small?25:38
 const corners=[[r+14,h-r-14],[w-r-14,h-r-14],[r+14,r+14],[w-r-14,r+14]]
 const score=([x,y])=>Math.min(...pts.map(([xx,yy])=>Math.hypot(xx-x,yy-y)))
 const [cx,cy]=corners.sort((a,b)=>score(b)-score(a))[0]
 const mid=d3.geoInterpolate(...pair)(.5)
 const inset=d3.geoOrthographic().rotate([-mid[0],-mid[1]]).scale(r).translate([cx,cy]).precision(.65)
 const lens=d3.geoPath(inset,ctx)
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle='#bad0d0';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#ffffffca';ctx.stroke();ctx.clip()
 ctx.beginPath();lens(geo.land);ctx.fillStyle='#fff9ed';ctx.fill()
 for(let j=0;j<2;j++){ctx.beginPath();ctx.arc(...inset(pair[j]),small?2:2.7,0,Math.PI*2);ctx.fillStyle=color[j];ctx.fill()}
 ctx.restore()
 for(let i=0;i<2;i++){
  const [x,y]=pts[i],row=d.ends[i]
  const pin=canvas.parentElement.querySelector('[data-pin="'+i+'"]')
  pin.style.left=x+'px';pin.style.top=y+'px'
  const title=tagName(row)
  ctx.font=(small?'600 11px':'600 13px')+' AtlasSans'
  const ww=ctx.measureText(title).width+16,hh=small?23:27
  const left=clamp(x-ww/2,4,w-ww-4),lower=dist>105&&Math.abs(dy)<.28?true:y>=h/2
  const top=clamp(y+(lower?19:-hh-19),5,h-hh-5)
  ctx.beginPath();ctx.roundRect(left,top,ww,hh,4);ctx.fillStyle='#fffff7ef';ctx.fill()
  ctx.strokeStyle='#6b716644';ctx.lineWidth=.8;ctx.stroke()
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color[i]
  ctx.fillText(title,left+ww/2,top+hh/2+.5)
 }
}
export function connections(links,find,geo,save){
 const all=links.map(d=>{
  const ends=d.ids.map(find)
  if(ends.some(x=>!x))throw Error('Fehlender Ort '+d.key)
  return {...d,ends,when:Math.max(...ends.map(x=>x.end))}
 }).sort((a,b)=>a.when-b.when)
 const counts=Object.entries(kind).map(([v,[s]])=>[v,s+' ('+all.filter(d=>d.kind===v).length+')'])
 let selected=all.find(d=>d.key==='mexiko')||all[0],filter='',listener
 const shown=()=>all.filter(d=>!filter||d.kind===filter)
 const choices=()=>shown().map(d=>option(d.key,year(d.when)+' · '+d.title,d===selected)).join('')
 const linked=x=>all.filter(t=>t.ids.includes(x.id))
 const related=x=>{
  const pairs=linked(x)
  if(!pairs.length)return ''
  return `<div class="detail-trails"><h3>Wissenstransfer im Vergleich</h3>${pairs.map(r=>{
   const other=r.ends.find(o=>o.id!==x.id)
   return `<button data-pair="${r.key}"><span><b>${esc(r.title)}</b><small>${esc(other.place)} · ${kind[r.kind][0]}</small></span>${icon('arrow-right',16)}</button>`
  }).join('')}</div>`
 }
 const spot=(x,i)=>`<button class="pair-spot" data-open="${x.id}">${art(x,true)}
  <span><small><b>${i?'B':'A'}</b>${date(x)}</small><strong>${esc(x.title)}</strong><small>${esc(point(x))}</small></span>${icon('arrow-up-right',16)}</button>`
 const timeline=()=>`<div class="way-slider">
   <button class="toolbtn" data-way-step="-1" aria-label="Voriger Fall">${icon('chevron-left')}</button>
   <div><label for="way-range"><b id="way-count"></b><span>Chronologisch nach dem späteren Beleg</span></label>
   <input id="way-range" type="range" min="0" max="${shown().length-1}" value="${shown().indexOf(selected)}" aria-label="Fälle in zeitlicher Folge"></div>
   <button class="toolbtn" data-way-step="1" aria-label="Nächster Fall">${icon('chevron-right')}</button>
  </div>`
 function sheet(){
  const d=selected
  return `<div class="way-board">
   <div class="way-places">
    <div class="way-map"><canvas id="pair-map" role="img" aria-label="${esc(d.ends.map(x=>point(x)).join(' und '))}. ${kind[d.kind][0]}."></canvas>
     ${d.ends.map((x,i)=>`<button data-pin="${i}" data-open="${x.id}" aria-label="${esc(x.title)} öffnen">${i?'B':'A'}</button>`).join('')}</div>
    <div class="pair-sites">${d.ends.map(spot).join('')}</div>
    <button class="duo-review" data-duo="${d.ids[0]}" data-with="${d.ids[1]}">${icon('scale',18)}${d.key==='quadrate'?'Zahlenquadrate ausprobieren':'Beide Werke nebeneinander'} ${icon('arrow-right',16)}</button>
   </div>
   <article class="way-facts" aria-live="polite">
    <div><p class="kicker">${kind[d.kind][0]}</p><h3>${esc(d.title)}</h3></div>
    <div><h4>${esc(d.fact)}</h4><p>${esc(d.text)}</p></div>
    <p class="way-scope">${esc(d.scope)}</p>
    <div class="way-sources">${d.sources.map(([label,url])=>external(url,label)).join('')}</div>
   </article>
  </div>
  <div class="way-key"><span class="sample ${d.kind}" aria-hidden="true">${d.kind==='direkt'?'⟶':d.kind==='tradition'?'┄┄':'•　•'}</span><p>${kind[d.kind][1]}</p>${approximate(d)?'<span class="way-distance">Orte zur Orientierung</span>':`<span class="way-distance" title="Abstand der beiden Kartenpunkte">Luftlinie ca. ${fmt(rounded(d))} km</span>`}</div>`
 }
 const cards=()=>shown().map(d=>`<button data-way-item="${d.key}" aria-pressed="${d===selected}">
   <span><small>${year(d.when)} · ${kind[d.kind][0]}</small><b>${esc(d.title)}</b><span>${esc(d.ends.map(tagName).join(' · '))}</span></span>${icon('arrow-up-right',16)}
   </button>`).join('')
 function render(){
  return `<section id="paths"><div class="comparison-title"><div><p class="kicker">Wissenstransfer · ${all.length} Vergleiche</p><h2>Wie gelangte Wissen von Ort zu Ort?</h2></div>
   <p>Wer griff ein Bild, ein Argument oder eine Technik auf? Wo bleibt die Verbindung offen? Blättere durch die Jahrhunderte. Die Punkte A und B öffnen die beiden Einträge.</p></div>
   <div class="way-tools">
    <label>Zusammenhang<select id="way-filter">${option('','Alle Fälle ('+all.length+')',!filter)}${counts.map(([v,s])=>option(v,s,v===filter)).join('')}</select></label>
    <label>Fall auswählen<select id="way-choice">${choices()}</select></label>
    ${timeline()}
   </div>
   <div id="way-sheet">${sheet()}</div>
   <div class="way-heading"><h3>Fälle im Zeitverlauf</h3><button data-ways-export class="under">${icon('download',16)}CSV</button></div>
   <div id="way-selection">${cards()}</div></section>`
 }
 let raf=0
 function paint(){
  cancelAnimationFrame(raf)
  raf=requestAnimationFrame(()=>diagram(selected,geo))
 }
 function off(){if(listener)listener.disconnect();cancelAnimationFrame(raf)}
 function mount(){
  off()
  const canvas=$('#pair-map')
  if(!canvas)return
  diagram(selected,geo)
  listener=new ResizeObserver(paint);listener.observe(canvas)
  document.fonts.ready.then(paint)
  const list=shown(),n=list.indexOf(selected)
  $('#way-range').max=list.length-1
  $('#way-range').value=n
  $('#way-range').disabled=list.length<2
  $('#way-range').setAttribute('aria-valuetext',`${n+1} von ${list.length}, ${selected.title}`)
  $('#way-count').textContent=`${n+1} / ${list.length} · ${year(selected.when)}`
  $('#way-choice').value=selected.key
  $('[data-way-step="-1"]').disabled=n===0
  $('[data-way-step="1"]').disabled=n===list.length-1
  for(const node of document.querySelectorAll('[data-way-item]'))node.setAttribute('aria-pressed',String(node.dataset.wayItem===selected.key))
 }
 function change(d,rebuild=false,commit=true){
  if(!d)return
  selected=d
  if(rebuild){$('#way-choice').innerHTML=choices();$('#way-selection').innerHTML=cards()}
  $('#way-sheet').innerHTML=sheet();mount()
  if(commit)save()
 }
 const el=$('#compare')
 el.addEventListener('change',e=>{
  if(e.target.id==='way-filter'){
   filter=e.target.value
   change(shown().includes(selected)?selected:shown()[0],true)
  }
  if(e.target.id==='way-choice')change(shown().find(d=>d.key===e.target.value))
  if(e.target.id==='way-range')save()
 })
 el.addEventListener('input',e=>{
  if(e.target.id==='way-range')change(shown()[+e.target.value],false,false)
 })
 el.addEventListener('click',e=>{
  const node=e.target.closest('button')
  if(!node)return
  if(node.dataset.wayStep){
   const list=shown()
   change(list[list.indexOf(selected)+Number(node.dataset.wayStep)])
   if(node.disabled)$('#way-range').focus({preventScroll:true})
  }
  if(node.dataset.wayItem){
   change(shown().find(d=>d.key===node.dataset.wayItem))
   $('#way-choice').focus({preventScroll:true});$('.way-tools').scrollIntoView({block:'start'})
  }
  if('waysExport'in node.dataset)download('Kulturatlas-Wissenstransfer.csv',[
   ['Vergleich','Zusammenhang','Eintrag A','Ort A','Von A','Bis A','Eintrag B','Ort B','Von B','Bis B','Luftlinie gerundet (km, bei ungefähren Gebieten leer)','Einordnung','Befund','Grenzen','Quellen','Link'],
   ...shown().map(d=>[d.title,kind[d.kind][0],...d.ends.flatMap(x=>[x.title,point(x),x.start,x.end]),approximate(d)?'':rounded(d),d.fact,d.text,d.scope,d.sources.map(s=>s[1]).join(' | '),'https://biest.com/kulturatlas?ansicht=vergleich&thema=wege&fall='+d.key])
  ])
 })
 function open(key){
  filter=''
  selected=all.find(d=>d.key===key)||all.find(d=>d.ids.includes(key))||all.find(d=>d.key==='mexiko')||all[0]
 }
 return {render,open,off,mount,related,has:x=>linked(x).length>0,
  params(p){p.set('fall',selected.key);if(filter)p.set('bezug',filter)},
  restore(p){open(p.get('fall')||p.get('beispiel'));const f=p.get('bezug')
   if(counts.some(([k])=>k===f)){filter=f;if(!shown().includes(selected))selected=shown()[0]}
  }
 }
}
