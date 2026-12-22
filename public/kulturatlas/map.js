import {$,cat,icon,esc,fmt,clamp,art,point,date,count,broadInfo} from './shared.js'
import {within,eligible,areaOf,extended,honours} from './niveau.js'
// Store shared viewports in projection coordinates independent of screen size and catalogue order.
export function area(box){
 const [x0,y0,x1,y1]=box
 const proj=d3.geoEqualEarth().rotate([-8,0]).scale(1).translate([0,0])
 return row=>{
  if(row.unplaced)return false
  const [x,y]=proj([row.lon,row.lat])
  return x>=x0&&x<=x1&&y>=y0&&y<=y1
 }
}
export function globe(geo,state,pick,restrict) {
 const box=$('#map'),canvas=$('#earth'),ctx=canvas.getContext('2d',{alpha:false})
 const layer=document.createElement('canvas'),pencil=layer.getContext('2d',{alpha:false})
 const tool=$('#tiptile'),tray=$('#cluster'),inview=$('#inview')
 const project=d3.geoEqualEarth().rotate([-8,0]).precision(.3)
 const trace=d3.geoPath(project,pencil),grid=d3.geoGraticule().step([20,20])(),sphere={type:'Sphere'}
 let trans=d3.zoomIdentity,w=0,h=0,ratio=1,scheduled=false,dirty=true,rows=[],focus=null,places=[],hover=null,hoverKey='',bounds=null,visible=false,auto=false
 const col='#163f42'
 let highlightRegion=null
 const counted=x=>eligible(x,state)&&!extended(x)&&(state.loose||within(x,state))
 const clue=x=>!state.peak?'':extended(x)?x.where+' · '+(state.direct?'Region ausgeblendet':'Vergleich für '+areaOf(x)):!eligible(x,state)?'Anderer Ortsbezug':!within(x,state)?'Überlappende Zeitspanne':honours[x.level.peak]?.[0]||''
 const legend=document.createElement('div')
 legend.className='pin-key';legend.hidden=true;box.append(legend)

 // Symbol positions are schematic and independent of the countries represented in a selection.
 const anchors={
  'Nordamerika':[-105,46],'Mittelamerika & Karibik':[-87,10],'Südamerika':[-59,-24],
  'Europa':[5,56],'Nordafrika':[3,21],'Afrika südlich der Sahara':[21,-14],
  'West- & Zentralasien':[49,41],'Südasien':[77,11],'Ostasien':[119,43],
  'Südostasien':[117,-7],'Ozeanien':[151,-34]
 }
 const regional=$('#regional-pins')
 let mode=false,distribution=[],leader=0
 const shortName=name=>name.replace('Afrika südlich der Sahara','Subsahara-Afrika')
 function placePins(){
  for(const pin of regional.children){
   const xy=anchors[pin.dataset.area]
   if(!xy)continue
   const [x,y]=project(xy)
   pin.style.left=x+'px';pin.style.top=y+'px'
  }
 }
 function pins(items,best){
  distribution=items;leader=best
  regional.innerHTML=items.map(({reg,works,core,n},index)=>{
   const extra=works.length-n,only=!n,first=n&&n===best
   const title=reg+' · '+count(n)+(extra?', '+extra+' weitere mit Zeitüberschneidung':'')
   const height=21+3.1*Math.log2((n||extra)+1)
   return `<button type="button" class="regional-point${first?' leading':''}${only?' uncertain':''}" data-area="${esc(reg)}" data-gather="r${index}" title="${esc(title)}" aria-label="${esc(title)}" style="--diameter:${height.toFixed(2)}px">
    <strong>${only?'+'+fmt(extra):fmt(n)}</strong><span>${esc(shortName(reg))}${extra&&!only?` <em>+${fmt(extra)}</em>`:''}</span></button>`
  }).join('')
  placePins()
 }
 function colour(){
  for(const node of regional.children)node.classList.toggle('dim',Boolean(highlightRegion&&highlightRegion!==node.dataset.area))
 }
 const zoom=d3.zoom().scaleExtent([1,125]).clickDistance(5).duration(360)
  .filter(e=>!state.areas&&(e.type==='wheel'?e.ctrlKey||document.fullscreenElement||box.closest('.large-map')||document.activeElement===canvas:!e.button))
  .on('start',()=>{canvas.classList.add('pan');hint(null);hideTray()})
  .on('zoom',e=>{
   trans=e.transform;dirty=true
   if(!auto)inview.hidden=(state.areas||trans.k<1.01)&&!state.scope
   render()
  }).on('end',()=>{canvas.classList.remove('pan');auto=false;inview.hidden=(state.areas||trans.k<1.01)&&!state.scope})
 const ctrl=d3.select(canvas).call(zoom)
 function screen(pos){return trans.apply(project(pos))}
 function fit(){
  const ww=box.clientWidth,hh=box.clientHeight
  if(!ww||!hh||ww===w&&hh===h)return
  const center=w?project.invert(trans.invert([w/2,h/2])):null
  w=ww;h=hh;visible=true
  // On wide but shallow maps, the height limits label space as much as the width.
  const extent=Math.min(w,2.1*h)
  box.classList.toggle('tight-map',w<950&&h<430)
  regional.style.setProperty('--pin-scale',clamp(extent/915,.72,1).toFixed(3))
  regional.style.setProperty('--unit',(extent*.01).toFixed(3)+'px')
  ratio=Math.min(2.5,window.devicePixelRatio||1)
  for(const s of [canvas,layer]){s.width=Math.ceil(w*ratio);s.height=Math.ceil(h*ratio)}
  // Fit coastlines rather than the uninhabited polar caps.
  const pad=w<650?6:14
  project.scale(1).translate([0,0])
  let [[x,y],[u,v]]=trace.bounds(geo.land)
  const k=Math.min((w-2*pad)/(u-x),(h-2*pad-12)/(v-y))
  project.scale(k).translate([(w-k*(u+x))/2,(h-12-k*(v+y))/2])
  zoom.extent([[0,0],[w,h]]).translateExtent([[-.1*w,-.2*h],[1.1*w,1.2*h]])
  let t=d3.zoomIdentity
  if(center&&trans.k>1.02){
   const [cx,cy]=project(center)
   t=t.translate(w/2,h/2).scale(trans.k).translate(-cx,-cy)
  }
  ctrl.interrupt().call(zoom.transform,t)
  if(state.areas)placePins()
  dirty=true;render()
 }
 function paint(){
  const t=state.areas?d3.zoomIdentity:trans,s=t.k
  pencil.setTransform(ratio,0,0,ratio,0,0)
  const bg=pencil.createLinearGradient(0,0,w*.5,h)
  bg.addColorStop(0,'#e1e9e5');bg.addColorStop(.58,'#dae5e3');bg.addColorStop(1,'#d4e0df')
  pencil.fillStyle=bg;pencil.fillRect(0,0,w,h)
  pencil.save();pencil.translate(t.x,t.y);pencil.scale(s,s)
  function shape(obj,fill,line,width){
   pencil.beginPath();trace(obj)
   if(fill){pencil.fillStyle=fill;pencil.fill()}
   if(line){pencil.strokeStyle=line;pencil.lineWidth=width/s;pencil.stroke()}
  }
  pencil.lineJoin='round'
  shape(grid,null,'rgba(63,100,100,.145)',.62)
  shape(geo.land,null,'rgba(112,147,146,.115)',6)
  shape(geo.land,'#f8f4e8','#8eaaa6',.96)
  shape(grid,null,'rgba(107,99,81,.08)',.48)
  shape(geo.rivers,null,'rgba(101,151,154,.54)',Math.min(1.7,.45*Math.pow(s,.34)))
  shape(geo.lakes,'#d6e5e3','#a7c7c3',.48)
  if(state.borders){
   pencil.setLineDash([2.4/s,1.7/s]);shape(geo.borders,null,'rgba(71,81,73,.56)',.7)
   pencil.setLineDash([])
  }
  pencil.restore()
  if(s<3.1&&!state.areas){
   pencil.textAlign='center'
   for(const [name,lon,lat,continental]of [
     ['NORDAMERIKA',-107,56,1],['SÜDAMERIKA',-57,-17,1],['AFRIKA',17,12,1],['ASIEN',85,53,1],['EUROPA',22,60,1],['OZEANIEN',138,-27,1],
     ['Pazifik',-134,-11],['Atlantik',-31,7],['Indischer Ozean',78,-26],['Pazifik',158,16]
   ]){
    const [a,b]=screen([lon,lat])
    if((w<610&&s<1.6)&&(!continental||name==='EUROPA'||name==='SÜDAMERIKA'))continue
    pencil.font=continental?'600 '+clamp(w/102,8,11)+'px AtlasSans':'italic '+clamp(w/72,11,16)+'px AtlasSerif'
    pencil.fillStyle=continental?'rgba(75,73,55,.52)':'rgba(54,99,102,.57)'
    pencil.letterSpacing=continental?(w<690?.45:1.55)+'px':'0.6px';pencil.fillText(name,a,b)
   }
   pencil.letterSpacing='0px'
  }
  if(w>650){
   const nx=w-31,ny=33
   pencil.fillStyle='#496664';pencil.textAlign='center';pencil.font='600 10px AtlasSans'
   pencil.fillText('N',nx,ny-10)
   pencil.fillStyle='#405956';pencil.beginPath();pencil.moveTo(nx,ny-6);pencil.lineTo(nx+5.5,ny+15);pencil.lineTo(nx,ny+10);pencil.lineTo(nx-5.5,ny+15);pencil.closePath();pencil.fill()
   pencil.fillStyle='#f9faf3';pencil.beginPath();pencil.moveTo(nx,ny-3);pencil.lineTo(nx,ny+9);pencil.lineTo(nx-4,ny+13);pencil.fill()
  }
  dirty=false
 }
 function groups(){
  const points=[]
  for(const row of rows){
   const [x,y]=screen([row.lon,row.lat])
   if(x< -8||y< -8||x>w+8||y>h+8)continue
   points.push({x,y,row})
  }
  // Aggregate in screen coordinates. A zoom splits groups into the underlying objects.
  const d=w<580?18:22,clusters=[],cells=new Map()
  for(const p of points.sort((a,b)=>a.x-b.x||a.y-b.y)){
   if(p.row===focus)continue
   const a=Math.floor(p.x/d),b=Math.floor(p.y/d)
   let found=null,dist=d*d
   for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
    const c=cells.get(i+'-'+j)
    if(!c)continue
    const v=(p.x-c.ax)**2+(p.y-c.ay)**2
    if(v<dist){found=c;dist=v}
   }
   if(!found){
    found={ax:p.x,ay:p.y,x:0,y:0,values:[],r:4}
    cells.set(a+'-'+b,found);clusters.push(found)
   }
   found.values.push(p.row);found.x+=p.x;found.y+=p.y
  }
  const radius=n=>n===1?(w<580?4.1:4.7):Math.min(w<580?14:17,6.6+Math.log2(n)*1.35)
  for(const c of clusters){c.x/=c.values.length;c.y/=c.values.length}
  // Merge visually colliding markers, retaining a weighted geographic centre.
  let again=true
  while(again){
   again=false
   for(let i=0;i<clusters.length;i++){
    const a=clusters[i]
    for(let j=i+1;j<clusters.length;j++){
     const b=clusters[j],n=a.values.length,m=b.values.length
     if(Math.hypot(a.x-b.x,a.y-b.y)>=radius(n)+radius(m)+3)continue
     a.x=(a.x*n+b.x*m)/(n+m);a.y=(a.y*n+b.y*m)/(n+m)
     a.values.push(...b.values);a.selected||=b.selected
     clusters.splice(j,1);again=true;j--
    }
   }
  }
  for(const c of clusters){
   const n=c.values.length
   c.r=radius(n)
   if(state.peak)c.included=c.values.reduce((t,x)=>t+Number(counted(x)),0)
   c.values.sort((a,b)=>a.start-b.start||a.end-b.end)
   c.key=c.values[0].id
   c.hot=c.selected?focus:c.values.find(r=>r.star&&r.pic)||c.values.find(r=>r.pic)||c.values[0]
  }
  const target=points.find(p=>p.row===focus)
  if(target){
   const {x,y,row}=target
   const groups=clusters.filter(c=>Math.hypot(x-c.x,y-c.y)<c.r+14)
   for(const c of groups){
    const angle=Math.atan2(c.y-y,c.x-x)
    let best=Infinity,rhythm
    for(let i=0;i<24;i++){
     const a=angle+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/12
     const px=x+Math.cos(a)*(c.r+15),py=y+Math.sin(a)*(c.r+15)
     const score=clusters.reduce((n,z)=>n+(c===z?0:Math.max(0,c.r+z.r+3-Math.hypot(px-z.x,py-z.y))),0)
         +(px<c.r+3||px>w-c.r-3||py<c.r+3||py>h-c.r-3?80:0)
     if(score<best){rhythm=[px,py];best=score}
     if(!score)break
    }
    ;[c.x,c.y]=rhythm
   }
   clusters.push({x,y,values:[row],r:w<580?5:6,selected:true,key:row.id,hot:row})
  }
  return clusters
 }
 function disc(x,y,r,fill,line,width=1){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()
  if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke()}
 }
 function marker(c){
  let x=c.x,y=c.y,r=c.r+(c.key===hoverKey?1.8:0),n=c.values.length
  const open=state.peak&&c.included===0
  if(n>1){
   disc(x,y,r+2,'rgba(35,58,47,.11)')
   disc(x,y,r,open?'#fffdf4':c.selected?'#a44229':col,open?col:'#fbf8ee',open?1.8:1.45)
   if(state.peak&&!open&&c.included<n){
    ctx.beginPath();ctx.arc(x,y,r+1.3,-Math.PI/2,Math.PI*(1.5-2*c.included/n))
    ctx.lineWidth=2;ctx.strokeStyle='#ad5c2c';ctx.stroke()
   }
   ctx.fillStyle=open?col:'#fffef9';ctx.font='650 '+(n>99?11.2:n>9?10.7:10.1)+'px AtlasSans'
   ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(fmt(n),x,y+.4)
  }else{
   disc(x,y,r+1.6,'rgba(47,43,38,.10)')
   disc(x,y,r,open?'#fffdf4':cat[c.hot.g].color,open?cat[c.hot.g].color:'#fffdf4',open?2:1.3)
  }
  if(c.selected){
   disc(x,y,r+3,'transparent','#a44229',1.8)
   disc(x,y,2.4,'#fffdf4')
   const small=w<540
   const words=focus.ms?(small?focus.ms.text:focus.ms.title+' · '+focus.ms.text):small&&focus.title.length>18?focus.place:focus.title
   const label=words.length>(small?18:32)?words.slice(0,small?16:30)+'…':words
   ctx.font=(small?'650 10.5px':'600 12px')+' AtlasSans'
   const len=ctx.measureText(label).width+16,lh=small?21:25
   const margins=small?4:8
   // Keep the selected point anchored to its own coordinates at every zoom level.
   const seen=[...box.querySelectorAll('button:not([hidden])')].filter(k=>k.offsetWidth)
   const busy=seen.map(k=>[k.offsetLeft,k.offsetTop,k.offsetWidth,k.offsetHeight])
   const opts=[[-.5,-1],[-.5,1],[0,0],[-1,0],[.1,1],[-1.1,1],[.1,-1],[-1.1,-1],[.32,1],[.32,-1],[.36,0],[-1.42,0],[.2,2],[.2,-2],[-.16,2],[-.16,-2],[-.5,2],[-.5,-2],[-.05,3],[-.05,-3],[.42,2],[.42,-2],[-1.4,2],[-1.4,-2]]
   let best=Infinity,chosen
   for(const [f,v]of opts){
    const l=clamp(x+f*len+(v===0?(f>=0?16:-16):0),margins,w-len-margins)
    const t=clamp(y+(v===0?-lh/2:v<0?-17-lh+(v+1)*20:17+(v-1)*20),margins,h-lh-margins)
    const cost=places.reduce((sum,z)=>{
     const r=z.r+(z.selected?10:4)
     return sum+(z.x>=l-r&&z.x<l+len+r&&z.y>=t-r&&z.y<t+lh+r?(z.selected?200:z.values.length>1?6:3):0)
    },0)+busy.reduce((n,[p,q,a,b])=>n+(l<p+a&&l+len>p&&t<q+b&&t+lh>q?80:0),0)
    if(cost<best){best=cost;chosen=[l,t,len,lh]}
    if(!cost)break
   }
   const [left,top]=chosen
   ctx.save()
   const u=clamp(x,left+5,left+len-5),v=clamp(y,top+3,top+lh-3)
   const d=Math.hypot(u-x,v-y)||1
   ctx.beginPath();ctx.moveTo(x+(u-x)/d*(r+3),y+(v-y)/d*(r+3));ctx.lineTo(u,v)
   ctx.lineWidth=1.5;ctx.strokeStyle='#923c23';ctx.stroke()
   ctx.fillStyle='#883724';ctx.shadowColor='rgba(36,43,29,.19)';ctx.shadowBlur=6;ctx.shadowOffsetY=2
   ctx.beginPath();ctx.roundRect(left,top,len,lh,4);ctx.fill()
   ctx.shadowColor='transparent'
   ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#fff'
   ctx.fillText(label,left+8,top+lh/2+.5);c.label=chosen
   ctx.restore()
  }
 }
 function render(){
  if(scheduled||!w)return
  scheduled=true
  requestAnimationFrame(()=>{
   scheduled=false
   if(dirty)paint()
   ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(layer,0,0)
   ctx.setTransform(ratio,0,0,ratio,0,0)
   places=state.areas?[]:groups()
   for(const c of places){
    if(highlightRegion&&state.peak&&!c.values.some(x=>areaOf(x)===highlightRegion&&eligible(x,state)))ctx.globalAlpha=.16
    marker(c);ctx.globalAlpha=1
   }
  })
 }
 function hint(c,e){
  if(!c){hover=null;hoverKey='';tool.hidden=true;return}
  if(!tray.hidden)return
  if(hoverKey!==c.key||tool.hidden){
   const x=c.hot
   const set=new Set(c.values.map(v=>v.place))
   const context=state.peak?(c.values.length>1?fmt(c.included)+' mit direktem Ortsbezug im Zeitraum':clue(x)):''
   tool.innerHTML=`${x.pic?art(x,true):''}<div><b>${esc(c.values.length>1?count(c.values.length):x.title)}</b><span>${c.values.length>1?esc([...set].slice(0,3).join(' · '))+(set.size>3?' …':''):esc(point(x))+' · '+date(x)+(broadInfo(x)?' · '+esc(broadInfo(x)):'')+(x.ms?' · '+esc(x.ms.text):'')}</span>${context?'<small>'+esc(context)+'</small>':''}${state.peak&&c.values.length===1&&x.level.global32?'<span class="why-short">'+esc(x.level.global32.reason)+'</span>':''}</div>`
  }
  hover=c;hoverKey=c.key;tool.hidden=false
  const tx=c.x+20+tool.offsetWidth<w?c.x+20:c.x-20-tool.offsetWidth
  tool.style.left=clamp(tx,5,w-5-tool.offsetWidth)+'px'
  tool.style.top=clamp(c.y-35,5,h-tool.offsetHeight-5)+'px'
 }
 function hit(e){
  const [x,y]=d3.pointer(e,canvas)
  return places.slice().reverse().find(c=>Math.hypot(x-c.x,y-c.y)<c.r+(e.pointerType==='touch'?6:3)||(c.label&&x>=c.label[0]&&x<c.label[0]+c.label[2]&&y>=c.label[1]&&y<=c.label[1]+c.label[3]))
 }
 function hideTray(){tray.hidden=true}
 function showTray(c){
  const onePlace=new Set(c.values.map(x=>x.place)).size===1
  tray.innerHTML=`<div class="tray-head"><b>${onePlace?esc(c.hot.place):'Im Umkreis'} · ${fmt(c.values.length)}</b><button class="toolbtn" title="Schließen" aria-label="Schließen" data-dismiss>${icon('x')}</button></div>
  <div class="tray-scroll">${c.values.map(x=>`<button data-choose="${x.id}">${art(x)}<span><b>${esc(x.title)}</b><small>${date(x)}${broadInfo(x)?' · '+esc(broadInfo(x)):''} · ${esc(x.place)}${x.ms?' · '+esc(x.ms.text):''}</small>${state.peak?'<small>'+esc(clue(x))+'</small>'+(x.level.global32?'<span class="why-short">'+esc(x.level.global32.reason)+'</span>':''):''}</span></button>`).join('')}</div>
  ${trans.k<100&&!onePlace?' <button class="tray-zoom">'+icon('zoom-in',16)+'Orte vergrößern</button>':''}`
  tray.hidden=false
  const x=c.x+24+tray.offsetWidth<w?c.x+24:c.x-24-tray.offsetWidth
  tray.style.left=clamp(x,5,w-tray.offsetWidth-5)+'px';tray.style.top=clamp(c.y-tray.offsetHeight/2,5,h-tray.offsetHeight-5)+'px'
  tray.querySelector('[data-dismiss]').onclick=hideTray
  const action=tray.querySelector('.tray-zoom')
  if(action)action.onclick=()=>frame(c.values,2.1)
  tray.querySelectorAll('[data-choose]').forEach(b=>b.onclick=()=>{
   hideTray();pick(c.values.find(x=>x.id===b.dataset.choose))
  })
 }
 canvas.addEventListener('pointermove',e=>{
  if(state.areas||e.pointerType==='touch'||canvas.classList.contains('pan'))return
  const p=hit(e);canvas.style.cursor=p?'pointer':'grab'
  if((p?.key||'')!==hoverKey){hint(p,e);render()}
 })
 canvas.addEventListener('pointerleave',()=>{hint(null);render()})
 canvas.addEventListener('click',e=>{
  if(e.defaultPrevented||state.areas)return
  const c=hit(e);hint(null);hideTray()
  if(!c)return
  if(c.values.length===1){pick(c.hot,!!c.selected);return}
  showTray(c)
 })
 const time=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?0:450
 function move(t){
  ctrl.interrupt()
  const constrained=zoom.constrain()(t,[[0,0],[w,h]],zoom.translateExtent())
  ctrl.transition().duration(time()).call(zoom.transform,constrained)
 }
 function frame(list,min=1){
  list=list.filter(x=>!x.unplaced)
  if(!w||!list.length)return
  const projected=list.map(x=>project([x.lon,x.lat]))
  const [x0,x1]=d3.extent(projected,d=>d[0]),[y0,y1]=d3.extent(projected,d=>d[1])
  const z=clamp(Math.min((w-(w<540?122:152))/Math.max(x1-x0,1),(h-112)/Math.max(y1-y0,1)),Math.min(125,min),min>1?125:18)
  const t=d3.zoomIdentity.translate(w/2,h/2).scale(z).translate(-(x0+x1)/2,-(y0+y1)/2)
  move(t)
 }
 function back(){move(d3.zoomIdentity)}
 function zoomBy(k){ctrl.interrupt().transition().duration(time()/2).call(zoom.scaleBy,k)}
 $('#plus').onclick=()=>zoomBy(1.75)
 $('#minus').onclick=()=>zoomBy(1/1.75)
 $('#home-map').onclick=()=>{back();if(state.scope)restrict(null)}
 $('#border').onclick=()=>{
  state.borders=!state.borders;$('#border').setAttribute('aria-pressed',String(state.borders));dirty=true;render()
 }
 $('#big').onclick=()=>{
  const large=$('#explore').classList.toggle('large-map')
  $('#big').innerHTML=icon(large?'arrows-minimize':'arrows-maximize')
  $('#big').setAttribute('aria-pressed',String(large));$('#big').title=large?'Verkleinern':'Karte vergrößern'
  if(large)box.scrollIntoView({block:'start'})
 }
 inview.onclick=()=>{
  if(state.scope){restrict(null);return}
  const pixelToUnit=p=>trans.invert(p).map((u,i)=>(u-project.translate()[i])/project.scale())
  const box=[...pixelToUnit([0,0]),...pixelToUnit([w,h])].map(v=>+v.toFixed(7))
  restrict(area(box),box.join(','))
 }
 canvas.onkeydown=e=>{
  if(state.areas)return
  const d={ArrowLeft:[75,0],ArrowRight:[-75,0],ArrowUp:[0,75],ArrowDown:[0,-75]}[e.key]
  if(d){e.preventDefault();move(trans.translate(d[0]/trans.k,d[1]/trans.k))}
  if(e.key==='Home'){e.preventDefault();back()}
  if(e.key==='+'||e.key==='=')zoomBy(1.6)
  if(e.key==='-')zoomBy(1/1.6)
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){hideTray();if($('#explore').classList.contains('large-map')&&!$('dialog[open]'))$('#big').click()}})
 new ResizeObserver(fit).observe(box)
 document.fonts.ready.then(()=>{dirty=true;render()})
 fit()
 return {update(r,f,empty=null){
  if(rows!==r||f!==focus||mode!==state.areas){hint(null);hideTray()}
  rows=r.filter(x=>!x.unplaced);focus=f?.unplaced?null:f;highlightRegion=null
  if(mode!==state.areas){
   mode=state.areas;dirty=true
   box.classList.toggle('by-area',mode);regional.hidden=!mode;canvas.tabIndex=mode?-1:0
   if(mode){canvas.setAttribute('aria-hidden','true');canvas.style.cursor='default'}
   else{canvas.removeAttribute('aria-hidden');canvas.style.cursor='grab'}
  }
  if(mode){
   const full=leader>0
   const extra=distribution.some(x=>x.works.length>x.n)
   legend.hidden=!full&&!extra
   legend.innerHTML=(full?'<i class="lead"></i>Höchstwert':'')+(extra?'<em>+</em> Überlappend':'')
  }else{
   legend.hidden=!state.peak||!r.some(x=>!counted(x))
   if(!legend.hidden)legend.innerHTML='<i></i>Direkt im Vergleich <i></i>Weitere Punkte'
  }
  $('#map-empty').hidden=mode?!!distribution.length:!!rows.length
  if(!$('#map-empty').hidden){
   $('#map-empty strong').textContent=empty?.title||(r.length?(mode?'Keine regionale Zuordnung':'Kein zuordenbarer Ort'):'Keine Treffer')
   $('#empty-note').textContent=empty?.note||''
   $('#empty-note').hidden=!empty
   $('#empty-all').hidden=!empty
   $('#empty-all').textContent=empty?.button||''
   $('#empty-filter').hidden=!!empty||!!r.length
   $('#empty-places').hidden=!r.length
   $('#empty-places').dataset.overview=state.peak?'peaks':'all'
  }
  inview.setAttribute('aria-pressed',String(!!state.scope));inview.innerHTML=icon(state.scope?'x':'focus-2',15)+(state.scope?'Ausschnitt lösen':'Im Ausschnitt')
  inview.hidden=(state.areas||trans.k<1.01)&&!state.scope
  render()
 },pins,highlight(region=null){if(region!==highlightRegion){highlightRegion=region;colour();render()}},frame,back,fit,show(f){
  if(!w||!f||f.unplaced)return
  const [x,y]=screen([f.lon,f.lat])
  if(x<10||x>w-10||y<10||y>h-10)move(d3.zoomIdentity.translate(w/2,h/2).scale(trans.k).translate(...project([f.lon,f.lat]).map(v=>-v)))
 }}
}
