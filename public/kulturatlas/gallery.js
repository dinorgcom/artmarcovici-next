import {$,esc,icon,art,point,date,caption} from './shared.js'

const viewer=$('#lightbox')
let zoom=1,drag=null,observer
function resize(next=1,anchor){
 const panel=viewer.querySelector('.viewer-stage'),image=panel.querySelector('img')
 if(!viewer.open||!image?.naturalWidth)return
 const bounds=panel.getBoundingClientRect(),width=panel.clientWidth,height=panel.clientHeight
 const at=anchor||[bounds.x+width/2,bounds.y+height/2]
 const pos=image.getBoundingClientRect()
 const factor=(val,d)=>Math.min(1,Math.max(0,val/Math.max(1,d)))
 const fx=factor(at[0]-pos.x,pos.width),fy=factor(at[1]-pos.y,pos.height)
 zoom=Math.max(1,Math.min(next,6))
 const ratio=Math.min(width/image.naturalWidth,height/image.naturalHeight)*zoom
 const w=Math.round(image.naturalWidth*ratio),h=Math.round(image.naturalHeight*ratio)
 image.style.width=w+'px';image.style.height=h+'px'
 panel.scrollLeft=w*fx-at[0]+bounds.x;panel.scrollTop=h*fy-at[1]+bounds.y
 panel.classList.toggle('magnified',zoom>1)
 viewer.querySelector('[data-zoom="-1"]').disabled=zoom===1
 viewer.querySelector('[data-zoom="1"]').disabled=zoom===6
 viewer.querySelector('[data-zoom="0"]').textContent=Math.round(100*zoom)+' %'
}
export function magnify(x){
 if(!x||!x.pic&&!x.schema)return
 const full=x.pic?.large?{...x,pic:{...x.pic,src:x.pic.large}}:x
 viewer.innerHTML=`<div class="viewer-toolbar">
  <div><b>${esc(x.title)}</b><small>${date(x)} · ${esc(point(x))}</small></div>
  <div class="viewer-buttons">
   <button class="toolbtn" data-zoom="-1" aria-label="Verkleinern" disabled>−</button>
   <button data-zoom="0" aria-label="Ganzes Bild einpassen" title="Ganzes Bild einpassen">100 %</button>
   <button class="toolbtn" data-zoom="1" aria-label="Vergrößern">+</button>
   <button class="toolbtn" data-close title="Schließen" aria-label="Bildansicht schließen" autofocus>${icon('x')}</button>
  </div>
 </div>
 <figure>
  <div class="viewer-stage" tabindex="0" aria-label="Bildausschnitt. Zum Vergrößern doppelklicken oder die Plustaste drücken.">${art(full,true)}</div>
  ${caption(x)}
 </figure>`
 viewer.showModal()
 const panel=viewer.querySelector('.viewer-stage'),image=panel.querySelector('img')
 image.draggable=false
 if(x.pic?.large)image.onerror=()=>{image.onerror=null;image.src='/kulturatlas/bilder/'+x.pic.src}
 zoom=1
 if(image.complete)resize()
 else image.onload=()=>{if(image.isConnected&&viewer.open)resize()}
 observer?.disconnect()
 observer=new ResizeObserver(()=>{if(viewer.open)resize(zoom)})
 observer.observe(panel)
 panel.addEventListener('dblclick',e=>resize(zoom>1?1:2.5,[e.clientX,e.clientY]))
 panel.addEventListener('pointerdown',e=>{
  if(zoom===1||e.pointerType!=='mouse'||e.button!==0)return
  drag={x:e.clientX+panel.scrollLeft,y:e.clientY+panel.scrollTop}
  panel.setPointerCapture(e.pointerId)
 })
 panel.addEventListener('pointermove',e=>{
  if(!drag||!panel.hasPointerCapture(e.pointerId))return
  panel.scrollTo(drag.x-e.clientX,drag.y-e.clientY)
 })
 panel.addEventListener('lostpointercapture',()=>{drag=null})
}
viewer.addEventListener('close',()=>{observer?.disconnect();drag=null})
viewer.addEventListener('click',e=>{
 const b=e.target.closest('[data-zoom]')
 if(b)resize(b.dataset.zoom==='0'?1:zoom*1.5**Number(b.dataset.zoom))
})
viewer.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(['-','+','=','0'].includes(e.key)){
  e.preventDefault();resize(e.key==='0'?1:e.key==='-'?zoom/1.5:zoom*1.5)
 }
 if(e.key.startsWith('Arrow')){
  e.preventDefault()
  const step={ArrowUp:[0,-90],ArrowDown:[0,90],ArrowLeft:[-90,0],ArrowRight:[90,0]}
  viewer.querySelector('.viewer-stage').scrollBy(...step[e.key])
 }
})
