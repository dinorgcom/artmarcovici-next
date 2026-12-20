import {$,cat,icon,esc,fmt,clamp,art,point,date,count} from './shared.js'
export function globe(geo,state,pick,restrict) {
 const box=$('#map'),canvas=$('#earth'),ctx=canvas.getContext('2d',{alpha:false})
 const layer=document.createElement('canvas'),pencil=layer.getContext('2d',{alpha:false})
 const tool=$('#tiptile'),tray=$('#cluster'),inview=$('#inview')
 const project=d3.geoEqualEarth().rotate([-8,0]).precision(.3)
 const trace=d3.geoPath(project,pencil),grid=d3.geoGraticule().step([20,20])(),sphere={type:'Sphere'}
 let trans=d3.zoomIdentity,w=0,h=0,ratio=1,scheduled=false,dirty=true,rows=[],focus=null,places=[],hover=null,hoverKey='',bounds=null,visible=false,auto=false
 const col='#163f42'
 const defaultSize=()=>Math.min(w/990,h/443)
 const zoom=d3.zoom().scaleExtent([1,125]).clickDistance(5).duration(360)
  .filter(e=>e.type==='wheel'?e.ctrlKey||document.fullscreenElement||box.closest('.large-map')||document.activeElement===canvas:!e.button)
  .on('start',()=>{canvas.classList.add('pan');hint(null);hideTray()})
  .on('zoom',e=>{
   trans=e.transform;dirty=true
   if(!auto)inview.hidden=trans.k<1.01&&!state.scope
   render()
  }).on('end',()=>{canvas.classList.remove('pan');auto=false;inview.hidden=trans.k<1.01&&!state.scope})
 const ctrl=d3.select(canvas).call(zoom)
 function screen(pos){return trans.apply(project(pos))}
 function fit(){
  const ww=box.clientWidth,hh=box.clientHeight
  if(!ww||!hh||ww===w&&hh===h)return
  const center=w?project.invert(trans.invert([w/2,h/2])):null
  w=ww;h=hh;visible=true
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
  dirty=true;render()
 }
 function paint(){
  const t=trans,s=t.k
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
  if(s<3.1){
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
   if(p.row===focus)found.selected=true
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
   c.values.sort((a,b)=>a.start-b.start||a.end-b.end)
   c.key=c.values[0].id
   c.hot=c.selected?focus:c.values.find(r=>r.star&&r.pic)||c.values.find(r=>r.pic)||c.values[0]
  }
  return clusters.sort((a,b)=>Number(!!a.selected)-Number(!!b.selected)||a.r-b.r)
 }
 function disc(x,y,r,fill,line,width=1){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()
  if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke()}
 }
 function marker(c){
  let x=c.x,y=c.y,r=c.r+(c.key===hoverKey?1.8:0),n=c.values.length
  if(n>1){
   disc(x,y,r+2,'rgba(35,58,47,.11)')
   disc(x,y,r,c.selected?'#a44229':col,'#fbf8ee',1.45)
   ctx.fillStyle='#fffef9';ctx.font='650 '+(n>99?11.2:n>9?10.7:10.1)+'px AtlasSans'
   ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(fmt(n),x,y+.4)
  }else{
   disc(x,y,r+1.6,'rgba(47,43,38,.10)')
   disc(x,y,r,cat[c.hot.g].color,'#fffdf4',1.3)
  }
  if(c.selected){
   disc(x,y,r+3,'transparent','#a44229',1.65)
   if(w>540||trans.k>1.5){
    const label=focus.title.length>32?focus.title.slice(0,30)+'…':focus.title
    ctx.font='600 12px AtlasSans'
    const len=ctx.measureText(label).width+18
    const left=clamp(x-len/2,6,w-len-6),above=y>r+44
    const top=above?y-r-41:y+r+16
    ctx.fillStyle='#883724';ctx.shadowColor='rgba(36,43,29,.19)';ctx.shadowBlur=6;ctx.shadowOffsetY=2
    ctx.beginPath();ctx.roundRect(left,top,len,25,4);ctx.fill()
    ctx.shadowColor='transparent'
    ctx.beginPath();ctx.moveTo(x-5,top+(above?24:1));ctx.lineTo(x,top+(above?30:-5));ctx.lineTo(x+5,top+(above?24:1));ctx.fill()
    ctx.font='600 12px AtlasSans';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#fff'
    ctx.fillText(label,left+9,top+13);c.label=[left,top,len,25]
   }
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
   places=groups()
   for(const c of places)marker(c)
  })
 }
 function hint(c,e){
  if(!c){hover=null;hoverKey='';tool.hidden=true;return}
  if(!tray.hidden)return
  if(hoverKey!==c.key||tool.hidden){
   const x=c.hot
   const set=new Set(c.values.map(v=>v.place))
   tool.innerHTML=`${x.pic?art(x,true):''}<div><b>${esc(c.values.length>1?count(c.values.length):x.title)}</b><span>${c.values.length>1?esc([...set].slice(0,3).join(' · '))+(set.size>3?' …':''):esc(point(x))+' · '+date(x)}</span></div>`
  }
  hover=c;hoverKey=c.key;tool.hidden=false
  const tx=c.x+20+tool.offsetWidth<w?c.x+20:c.x-20-tool.offsetWidth
  tool.style.left=clamp(tx,5,w-5-tool.offsetWidth)+'px'
  tool.style.top=clamp(c.y-35,5,h-tool.offsetHeight-5)+'px'
 }
 function hit(e){
  const [x,y]=d3.pointer(e,canvas)
  return places.slice().reverse().find(c=>Math.hypot(x-c.x,y-c.y)<c.r+(e.pointerType==='touch'?6:3)||(c.label&&x>=c.label[0]&&x<c.label[0]+c.label[2]&&y>=c.label[1]&&y<=c.label[1]+25))
 }
 function hideTray(){tray.hidden=true}
 function showTray(c){
  const onePlace=new Set(c.values.map(x=>x.place)).size===1
  tray.innerHTML=`<div class="tray-head"><b>${onePlace?esc(c.hot.place):'Im Umkreis'} · ${fmt(c.values.length)}</b><button class="toolbtn" title="Schließen" aria-label="Schließen" data-dismiss>${icon('x')}</button></div>
  <div class="tray-scroll">${c.values.map(x=>`<button data-choose="${x.id}">${art(x)}<span><b>${esc(x.title)}</b><small>${date(x)} · ${esc(x.place)}</small></span></button>`).join('')}</div>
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
  if(e.pointerType==='touch'||canvas.classList.contains('pan'))return
  const p=hit(e);canvas.style.cursor=p?'pointer':'grab'
  if((p?.key||'')!==hoverKey){hint(p,e);render()}
 })
 canvas.addEventListener('pointerleave',()=>{hint(null);render()})
 canvas.addEventListener('click',e=>{
  if(e.defaultPrevented)return
  const c=hit(e);hint(null);hideTray()
  if(!c)return
  if(c.values.length===1){pick(c.hot);return}
  showTray(c)
 })
 const time=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?0:450
 function move(t){
  ctrl.interrupt()
  const constrained=zoom.constrain()(t,[[0,0],[w,h]],zoom.translateExtent())
  ctrl.transition().duration(time()).call(zoom.transform,constrained)
 }
 function frame(list,min=1){
  if(!w||!list.length)return
  const projected=list.map(x=>project([x.lon,x.lat]))
  const [x0,x1]=d3.extent(projected,d=>d[0]),[y0,y1]=d3.extent(projected,d=>d[1])
  const z=clamp(Math.min((w-100)/Math.max(x1-x0,1),(h-90)/Math.max(y1-y0,1)),Math.min(125,min),min>1?125:18)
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
  const t=trans,dim=[w,h],pr=project.copy?.()||d3.geoEqualEarth().scale(project.scale()).translate(project.translate()).rotate(project.rotate())
  restrict(x=>{
   const [a,b]=t.apply(pr([x.lon,x.lat]))
   return a>=0&&b>=0&&a<=dim[0]&&b<=dim[1]
  })
 }
 canvas.onkeydown=e=>{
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
 return {update(r,f){
  if(rows!==r||f!==focus){hint(null);hideTray()}
  rows=r;focus=f
  $('#map-empty').hidden=!!rows.length
  inview.setAttribute('aria-pressed',String(!!state.scope));inview.innerHTML=icon(state.scope?'x':'focus-2',15)+(state.scope?'Ausschnitt lösen':'Im Ausschnitt')
  inview.hidden=trans.k<1.01&&!state.scope
  render()
 },frame,back,fit,show(f){
  if(!w)return
  const [x,y]=screen([f.lon,f.lat])
  if(x<10||x>w-10||y<10||y>h-10)move(d3.zoomIdentity.translate(w/2,h/2).scale(trans.k).translate(...project([f.lon,f.lat]).map(v=>-v)))
 }}
}
