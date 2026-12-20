import {vector,motion} from './kurve.js?v=1'

// Geographic reference layer shared with BIEST's existing globe. No location is taken from a patent.
const radians=Math.PI/180
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const turn=x=>((x+180)%360+360)%360-180
const vectorAt=(lat,lon)=>[Math.cos(lat*radians)*Math.cos(lon*radians),Math.sin(lat*radians),Math.cos(lat*radians)*Math.sin(lon*radians)]
function gridLines(){
  const lines=[]
  for(let lat=-75;lat<=75;lat+=15){
    const row=[]
    for(let lon=-180;lon<=180;lon+=2)row.push(vectorAt(lat,lon))
    lines.push(row)
  }
  for(let lon=-180;lon<180;lon+=15){
    const col=[]
    for(let lat=-90;lat<=90;lat+=2)col.push(vectorAt(lat,lon))
    lines.push(col)
  }
  return lines
}
function scale(root){
  const defs=vector('defs')
  for(const [key,a,b]of [['eu','#ffe0a2','#ee9d49'],['asia','#85f4dc','#25b6be'],['other','#beb2ff','#9182df']]){
    const gradient=vector('linearGradient',{id:'orbit-'+key,x1:'.15',y1:'0',x2:'.86',y2:'1'})
    gradient.append(vector('stop',{offset:'0','stop-color':a}),vector('stop',{offset:'1','stop-color':b}))
    defs.append(gradient)
  }
  root.append(defs)
  for(const r of [190,222])root.append(vector('circle',{cx:240,cy:240,r,fill:'none',stroke:'#c3ddd7','stroke-opacity':.23,'stroke-width':.8}))
  for(let i=0;i<200;i++){
    const major=i%10===0,mid=i%2===0
    root.append(vector('line',{x1:240,y1:16,x2:240,y2:major?5:mid?10:13,stroke:major?'#d3d9d4':'#9ab0b3','stroke-width':major?1.5:1,'stroke-opacity':major?.86:mid?.59:.33,transform:'rotate('+(i*1.8)+' 240 240)'}))
  }
}
export function planet(canvas,ticks,file){
  scale(ticks)
  const ctx=canvas.getContext('2d',{alpha:true})
  const grid=gridLines()
  const dotColors=Array.from({length:256},(_,i)=>{
    const light=i/255
    return `rgb(${Math.round(54+166*light)},${Math.round(84+151*light)},${Math.round(91+131*light)})`
  })
  let dots=[],lon=57,lat=35,drag=null,anim=0,vel=0,home=true
  function render(){
    const width=canvas.width,center=width/2,r=center*.981
    ctx.clearRect(0,0,width,width)
    ctx.save()
    ctx.translate(center,center)
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip()
    const base=ctx.createRadialGradient(-r*.36,-r*.55,0,0,0,r)
    base.addColorStop(0,'#2d4d53');base.addColorStop(.55,'#1a363e')
    base.addColorStop(.9,'#0e2029');base.addColorStop(1,'#183b43')
    ctx.fillStyle=base;ctx.fillRect(-r,-r,r*2,r*2)
    const a=lon*radians,b=lat*radians,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b)
    ctx.beginPath()
    for(const row of grid){
      let visible=false
      for(const [u,v,w]of row){
        const dz=u*ca+w*sa
        if(dz*cb+v*sb<0){visible=false;continue}
        const x=(w*ca-u*sa)*r,y=(dz*sb-v*cb)*r
        if(visible)ctx.lineTo(x,y)
        else ctx.moveTo(x,y)
        visible=true
      }
    }
    ctx.strokeStyle='rgba(152,206,210,.16)';ctx.lineWidth=.85;ctx.stroke()
    for(const [u,v,w]of dots){
      const dz=u*ca+w*sa,z=dz*cb+v*sb
      if(z<=0)continue
      const x=w*ca-u*sa,y=dz*sb-v*cb
      const illumination=.3+.65*z-.29*y-.17*x
      const tone=Math.round(clamp(illumination*216,8,255))
      const size=r*.0069*(.38+.62*Math.sqrt(z))
      ctx.fillStyle=dotColors[tone]
      ctx.beginPath();ctx.arc(x*r,y*r,size,0,Math.PI*2);ctx.fill()
    }
    const shade=ctx.createLinearGradient(-r,-r,r,r)
    shade.addColorStop(0,'rgba(70,216,206,.21)');shade.addColorStop(.53,'rgba(0,26,34,0)')
    shade.addColorStop(.9,'rgba(3,10,15,.5)')
    ctx.fillStyle=shade;ctx.fillRect(-r,-r,r*2,r*2)
    const glow=ctx.createRadialGradient(0,0,r*.91,0,0,r)
    glow.addColorStop(0,'rgba(107,216,232,0)');glow.addColorStop(.96,'rgba(107,216,232,.12)');glow.addColorStop(1,'rgba(208,238,238,.46)')
    ctx.fillStyle=glow;ctx.fillRect(-r,-r,r*2,r*2)
    ctx.restore()
    canvas.setAttribute('aria-valuenow',Math.round(turn(lon)))
    canvas.setAttribute('aria-valuetext',Math.abs(Math.round(turn(lon)))+' Grad '+(turn(lon)<0?'West':'Ost'))
  }
  function spin(x,y){
    cancelAnimationFrame(anim)
    const start=performance.now(),from=lon,elevation=lat,distance=turn(x-from)
    function tick(now){
      const t=motion()?Math.min(1,(now-start)/710):1
      const eased=1-Math.pow(1-t,3)
      lon=from+distance*eased;lat=elevation+(y-elevation)*eased
      render()
      if(t<1)anim=requestAnimationFrame(tick)
    }
    tick(start)
  }
  canvas.title='Globus drehen · Doppelklick zum Zurücksetzen'
  canvas.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return
    cancelAnimationFrame(anim)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.timeStamp}
    canvas.setPointerCapture(e.pointerId);vel=0
  }
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return
    const scale=145/canvas.clientWidth
    const delta=scale*(e.clientX-drag.x)
    lon-=delta;lat=clamp(lat+scale*(e.clientY-drag.y),-75,75)
    vel=clamp(-delta*16/Math.max(4,e.timeStamp-drag.last),-8,8)
    drag.x=e.clientX;drag.y=e.clientY;drag.last=e.timeStamp
    home=false;render()
  }
  canvas.onlostpointercapture=e=>{
    if(drag&&motion()&&e.timeStamp-drag.last<80)spin(lon+vel*9,lat)
    drag=null
  }
  canvas.ondblclick=()=>{home=true;spin(57,35)}
  canvas.onkeydown=e=>{
    if(!['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault();cancelAnimationFrame(anim);home=false
    if(e.key==='Home')lon=-180
    else if(e.key==='End')lon=179.99
    else lon=turn(lon+(['ArrowRight','ArrowUp'].includes(e.key)?10:-10))
    render()
  }
  render()
  file('blick/land.bin').then(data=>{
    dots=data.map(([a,b])=>vectorAt(a,b))
    render()
  }).catch(()=>{canvas.title='Kartengitter · Globus drehen'})
  return area=>{
    if(!home||drag)return
    if(area==='eu')spin(24,46)
    else if(area==='asia')spin(105,33)
    else spin(57,35)
  }
}
