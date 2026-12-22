// Orthographic projection. The same 3D triangles are used by WebGL and the
// software renderer. Axes are time, fraction of the displayed maximum, depth.
const rgb=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16))
const css=(v,l=1)=>'rgb('+v.map(n=>Math.round(n*l)).join(',')+')'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const path=(c,p,color,stroke=0)=>{
  c.beginPath()
  p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function webgl(el){
  const gl=el.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})
  if(!gl)return null
  const p=gl.createProgram()
  for(const [kind,source] of [[gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 color;
    uniform vec4 xaxis, yaxis;
    out vec3 shade;
    void main(){
      vec4 v=vec4(position,1.);
      gl_Position=vec4(dot(v,xaxis),dot(v,yaxis),0.,1.);
      shade=color;
    }`],[gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 shade;
    out vec4 pixel;
    void main(){ pixel=vec4(shade,1.); }`]]){
    const sh=gl.createShader(kind)
    gl.shaderSource(sh,source)
    gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))return null
    gl.attachShader(p,sh)
    gl.deleteShader(sh)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null
  gl.useProgram(p)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  for(const i of [0,1]){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
  }
  const ux=gl.getUniformLocation(p,'xaxis'),uy=gl.getUniformLocation(p,'yaxis')
  return (X,Y,triangles,w,h)=>{
    gl.viewport(0,0,el.width,el.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform4f(ux,2*X[0]/w,0,2*X[2]/w,2*X[3]/w-1)
    gl.uniform4f(uy,-2*Y[0]/h,-2*Y[1]/h,-2*Y[2]/h,1-2*Y[3]/h)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(triangles),gl.DYNAMIC_DRAW)
    gl.drawArrays(gl.TRIANGLES,0,triangles.length/6)
  }
}
function model(parent,w,h,data,flat,angle,tilt){
  const small=w<560
  const {lanes,series,dates,limit}=data
  const count=dates.length-1,span=lanes.length
  const left=flat?44:small?35:85,right=small?16:34
  const width=w-left-right
  const top=small?24:29, bottom=h-(small?32:42)
  const height=bottom-top
  const rot=angle*Math.PI/180,elev=tilt*Math.PI/180
  const zSpan=width*(small?.24:.34)
  const shift=flat?0:Math.sin(rot)*zSpan
  const rise=flat?0:Math.sin(rot)*Math.sin(elev)*height*.67
  const depth=flat?0:(height-Math.abs(rise))*clamp(Math.sin(elev)*.91,.25,.79)
  const high=height-depth-Math.abs(rise)
  const X=[width-Math.abs(shift),0,-shift,left+Math.max(0,shift)]
  const Y=[rise,-high,depth,top+high+Math.max(0,-rise)]
  const P=(x,y,z)=>[x*X[0]+z*X[2]+X[3],x*rise-y*high+z*depth+Y[3]]
  const Z=i=>(i+.5)/span
  const pos=(k,i,z)=>P(i/count,series[k][i]/limit,z)
  const rgbByKey=Object.fromEntries(lanes.map(k=>[k,rgb(data.color(k))]))
  const thick=.145/span
  const base=parent.base
  base.clearRect(0,0,w,h)
  base.font=(small?'10':'12')+'px system-ui'
  base.textBaseline='middle'
  base.textAlign='center'
  if(!flat)path(base,[P(0,0,0),P(1,0,0),P(1,0,1),P(0,0,1)],'#202e36')
  const steps=count>=150?20:count>45?10:5
  const ticks=dates.map((y,i)=>[y,i]).filter(([y,i])=>i===0||i===count||(!(y%(small?steps*2:steps))&&Math.min(i,count-i)*X[0]/count>(small?28:43)))
  for(const [y,i] of ticks){
    const [x,b]=P(i/count,0,1)
    path(base,[[x,b+5],P(i/count,flat?1:0,0)],'#a5c5ce38',1)
    base.fillStyle='#b8c5c7'
    base.fillText(y,x,b+17)
  }
  if(flat){
    base.textAlign='right'
    for(let i=0;i<=4;i++){
      const v=i/4,[x,b]=P(0,v,0)
      base.fillStyle='#b3c2ca'
      base.fillText(data.formatTick?data.formatTick(limit*v):+(limit*v).toFixed(4)+'%',x-6,b,38)
      path(base,[[x,b],P(1,v,0)],'#bdd1df33',1)
    }
  }else{
    for(let i=0;i<=span;i++)path(base,[P(0,0,i/span),P(1,0,i/span)],'#c0d0dc29',1)
    for(let i=0;i<span;i++){
      const z=Z(i)
      base.save()
      base.shadowBlur=15;base.shadowColor='#03070b'
      path(base,[P(0,0,z),P(1,0,z),P(1,0,z+thick*1.6),P(0,0,z+thick*1.6)],'#03070ba0')
      base.restore()
    }
  }
  // Painter's order is exact for these disjoint parallel extruded ribbons.
  const triangles=[]
  function quad(a,b,c,d,co,al,bl,cl,dl){
    if(parent.gpu){
      for(const [v,l] of [[a,al],[b,bl],[c,cl],[a,al],[c,cl],[d,dl]])
        triangles.push(...v,co[0]*l/255,co[1]*l/255,co[2]*l/255)
    }else{
      const pts=[a,b,c,d].map(v=>P(...v))
      const [x,y]=pts[0],[x2,y2]=pts[3]
      const grad=base.createLinearGradient(x,y,x2,y2)
      grad.addColorStop(0,css(co,al));grad.addColorStop(1,css(co,dl))
      path(base,pts,grad);path(base,[...pts,pts[0]],grad,.65)
    }
  }
  for(const [row,k] of lanes.entries()){
    const color=data.color(k),co=rgbByKey[k],z=Z(row)
    if(flat){
      const xy=dates.map((_,i)=>pos(k,i,z))
      path(base,[P(0,0,0),...xy,P(1,0,0)],color+'0b')
      path(base,xy,color,2)
      continue
    }
    const a=z-thick,b=z+thick,values=series[k].map(v=>v/limit)
    for(let j=0;j<count;j++){
      const i=shift>=0?j:count-j-1
      const x=i/count,t=(i+1)/count,l=values[i],r=values[i+1]
      const slope=Math.atan((r-l)*high/(X[0]/count))
      const light=1.02+.18*Math.sin(slope)+.09*Math.cos(slope)
      const glint=(i%5===0?.97:1)
      // Front, subtle ruled contours and illuminated crown.
      quad([x,0,b],[t,0,b],[t,r,b],[x,l,b],co,.21,.21,(.8+.1*r)*glint,(.8+.1*l)*glint)
      for(let m=.2;m<Math.min(l,r);m+=.2){
        quad([x,m,b],[t,m,b],[t,m+.004,b],[x,m+.004,b],co,.91,.91,.91,.91)
      }
      quad([x,l,b-(b-a)*clamp(l*24,.08,1)],[t,r,b-(b-a)*clamp(r*24,.08,1)],[t,r,b],[x,l,b],co,light*.86,light*.86,light,light)
      const edge=.012
      quad([x,l,b],[t,r,b],[t,Math.max(0,r-edge),b],[x,Math.max(0,l-edge),b],co,1.38,1.38,.99,.99)
    }
    const end=shift>=0?1:0,m=values[end*count]
    quad([end,0,a],[end,0,b],[end,m,b],[end,m,a],co,.18,.27,.68,.58)
  }
  if(parent.gpu)parent.gpu(X,Y,triangles,w,h)
  const leftLabels=lanes.map((k,i)=>[k,...P(0,0,Z(i)+Math.sign(shift)*thick)])
  function pointer(x,y){
    if(flat)return clamp(Math.round(count*(x-X[3])/X[0]),0,count)
    // Pick the closest lit ridge first. Fall back to the projected floor.
    let best=Infinity,year=0
    for(let row=span-1;row>=0;row--){
      const z=Z(row),k=lanes[row]
      const raw=(x-X[3]-z*X[2])/X[0]
      const i=clamp(Math.round(count*raw),0,count)
      const [px,py]=pos(k,i,z)
      const offset=Math.hypot(x-px,y-py)
      if(offset<best){best=offset;year=i}
    }
    if(best<16)return year
    const z=clamp(((y-Y[3])*X[0]-(x-X[3])*rise)/(depth*X[0]-X[2]*rise),0,1)
    return clamp(Math.round(count*(x-X[3]-z*X[2])/X[0]),0,count)
  }
  function mark(i){
    const c=parent.ink
    c.clearRect(0,0,w,h)
    c.textAlign='right';c.textBaseline='middle'
    if(!flat)for(const [k,x,y] of leftLabels){
      c.font='600 '+(small?10:12)+'px system-ui'
      c.fillStyle=data.color(k)
      let s=data.label(k)
      if(small)s=s.length>5?s.slice(0,3).toUpperCase():s
      else if(c.measureText(s).width>left-9)s=s.slice(0,9)+'…'
      c.fillText(window.inventorText?.(s) ?? s,x-7,y,Math.max(26,x-9))
    }
    const u=i/count
    const front=P(u,0,1),back=P(u,0,0)
    if(!flat){
      path(c,[back,P(u,1,0),P(u,1,1),front],'#d2f3ff0e')
      path(c,[front,back],'#dee9ef75',1)
    }
    c.setLineDash([3,5])
    path(c,[P(u,1,0),back],'#f4eddd88',1)
    c.setLineDash([])
    const [tx,ty]=P(u,1,0)
    c.font='bold 12px monospace';c.textAlign='center'
    c.fillStyle='#fff4d8';c.fillText(dates[i],clamp(tx,20,w-20),ty-12)
    for(const [j,k] of lanes.entries()){
      const z=Z(j)
      const [x,y]=pos(k,i,z)
      const color=data.color(k)
      if(!flat)path(c,[[x,y],P(u,0,z)],color+'b0',1.4)
      c.beginPath();c.arc(x,y,small?3.5:4.7,0,Math.PI*2)
      c.fillStyle=color;c.strokeStyle='#14191b';c.lineWidth=1.5
      c.shadowColor=color;c.shadowBlur=9;c.fill();c.shadowBlur=0;c.stroke()
      c.beginPath();c.arc(x,y,1.5,0,Math.PI*2);c.fillStyle='white';c.fill()
    }
  }
  return {mark,pointer}
}
export function createChart(pick,change){
  const el=document.getElementById('plot'),[ground,relief,ink]=el.querySelectorAll('canvas')
  const parent={base:ground.getContext('2d'),gpu:webgl(relief),ink:ink.getContext('2d')}
  let flat=false,angle=19,tilt=37,scene,data,index,grab,raf=0
  function draw(){
    raf=0
    if(!data)return
    const w=el.clientWidth,h=el.clientHeight
    if(!w||!h)return
    const ratio=Math.min(devicePixelRatio||1,2)
    for(const canvas of [ground,relief,ink]){
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
        canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
      }
    }
    for(const ctx of [parent.base,parent.ink])ctx.setTransform(ratio,0,0,ratio,0,0)
    scene=model(parent,w,h,data,flat,angle,tilt)
    scene.mark(index)
    el.dataset.renderer=flat?'2d':parent.gpu?'webgl2':'cpu'
  }
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(draw)}
  function orbit(x,y){
    angle=clamp(x,-56,56);tilt=clamp(y,18,60);schedule()
  }
  el.onpointerdown=e=>{
    if(!scene||!e.isPrimary||e.button!==0)return
    grab={x:e.clientX,y:e.clientY,a:angle,b:tilt,drag:false}
    el.setPointerCapture(e.pointerId)
  }
  el.onpointermove=e=>{
    if(!grab||!e.isPrimary)return
    const x=e.clientX-grab.x,y=e.clientY-grab.y
    if(Math.hypot(x,y)>4)grab.drag=true
    if(grab.drag&&!flat)orbit(grab.a+x*.22,grab.b+y*.2)
  }
  el.onpointerup=e=>{
    if(!grab||!e.isPrimary)return
    if(!grab.drag||flat){
      const rect=el.getBoundingClientRect()
      pick(scene.pointer(e.clientX-rect.x,e.clientY-rect.y))
    }
    grab=null
  }
  el.onpointercancel=()=>{grab=null}
  el.onkeydown=e=>{
    const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
    const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
    if(!dx&&!dy)return
    e.preventDefault()
    if(e.shiftKey&&!flat)orbit(angle+dx*4,tilt+dy*3)
    else pick(index+dx-dy)
  }
  relief.addEventListener('webglcontextlost',e=>{e.preventDefault();parent.gpu=null;schedule()})
  relief.addEventListener('webglcontextrestored',()=>{parent.gpu=webgl(relief);schedule()})
  new ResizeObserver(schedule).observe(el)
  return {
    show(d,i){data=d;index=i;schedule()},
    select(i){index=i;if(scene&&!raf)scene.mark(i)},
    reset(){orbit(19,37)},
    toggle(){flat=!flat;schedule();change(flat)}
  }
}
