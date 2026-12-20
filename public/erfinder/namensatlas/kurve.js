// An identical time axis for the global comparison and the family-name profile.
const integer=new Intl.NumberFormat('de-DE')
const compact=new Intl.NumberFormat('de-DE',{maximumFractionDigits:2})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export const motion=()=>!reduced.matches
export function element(tag,text,cls){
  const node=document.createElement(tag)
  if(text!=null)node.textContent=text
  if(cls)node.className=cls
  return node
}
export function vector(tag,attrs={},text){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [key,value]of Object.entries(attrs))node.setAttribute(key,value)
  if(text!=null)node.textContent=text
  return node
}
export function setRange(input,year,min=1837){
  input.min=min
  input.value=year
  input.style.setProperty('--pos',(year-min)*100/(Number(input.max)-min)+'%')
}
const round=v=>Math.round(v*100)/100
function topTick(peak,unit){
  if(!peak)return 1
  const p=10**Math.floor(Math.log10(peak))
  const ceil=([1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*p>=peak)||10)*p
  if(unit==='count')return peak<4?peak:Math.ceil(ceil/4)*4
  return unit==='percent'?Math.min(100,ceil):ceil
}
function tick(v,unit,max){
  if(!v)return '0'+(unit==='percent'?' %':'')
  if(unit==='count'){
    if(max>=1e6)return compact.format(v/1e6)+' Mio.'
    if(max>=10000)return compact.format(v/1000)+' Tsd.'
    return integer.format(Math.round(v))
  }
  return v.toLocaleString('de-DE',{maximumSignificantDigits:4})+(unit==='percent'?' %':'')
}
let diagramId=0
export function timePlot(container,choose){
  const id='atlas-plot-'+(++diagramId)
  let current,options,chart,drag=null,touch,queued,frame=0,lastWidth,lastHeight
  const draw=()=>{
    if(!options||!container.clientWidth||!container.clientHeight)return
    const width=lastWidth=container.clientWidth,height=lastHeight=container.clientHeight
    const {years,series,unit,description}=options
    const first=years[0],last=years.at(-1),mobile=width<570
    const max=topTick(Math.max(0,...series.flatMap(line=>line.values)),unit)
    const ticks=unit==='count'&&max<4?Array.from({length:max+1},(_,i)=>i):[0,.25,.5,.75,1].map(n=>n*max)
    const minMargin=container.id==='world-plot'?(mobile?49:60):31
    const left=Math.max(minMargin,Math.ceil(Math.max(...ticks.map(v=>tick(v,unit,max).length))*(mobile?5.9:6.9)+11))
    const right=width-(mobile?16:21),top=17,bottom=height-(mobile?26:33),inner=right-left
    container.parentElement.style.setProperty('--plot-left',left-10+'px')
    container.parentElement.style.setProperty('--plot-right',width-right-10+'px')
    const x=y=>round(left+inner*(y-first)/(last-first))
    const py=n=>round(bottom-(bottom-top)*n/max)
    const root=vector('svg',{viewBox:`0 0 ${width} ${height}`,width,height,'aria-label':description,role:'img'})
    const defs=vector('defs')
    root.append(defs)
    const tail=x(2022.5)
    root.append(vector('rect',{x:tail,y:top,width:right-tail,height:bottom-top,fill:'#caa88b','fill-opacity':.10}))
    for(const n of ticks){
      const y=py(n)
      root.append(vector('line',{x1:left,x2:right,y1:y,y2:y,class:'y-grid'}),vector('text',{x:left-9,y:y+4,'text-anchor':'end',class:'tick-label'},tick(n,unit,max)))
    }
    const step=first>=1990?(mobile?10:5):first>=1950?(mobile?20:10):first>=1900?(mobile?30:20):(mobile?50:20)
    const gap=mobile?35:44,dates=[first]
    for(let y=Math.ceil(first/step)*step;y<last;y+=step){
      if(x(y)-x(dates.at(-1))>=gap&&right-x(y)>=gap)dates.push(y)
    }
    dates.push(last)
    for(const y of dates){
      const px=x(y)
      root.append(vector('line',{x1:px,x2:px,y1:top,y2:bottom,class:'x-grid'}),
        vector('text',{x:px,y:height-6,'text-anchor':'middle',class:'tick-label'},y))
    }
    const fills=vector('g'),strokes=vector('g')
    root.append(fills,strokes)
    for(const [index,line] of series.entries()){
      const grad=id+'-g'+index,gradient=vector('linearGradient',{id:grad,x1:'0%',x2:'0%',y1:'0%',y2:'100%'})
      gradient.append(vector('stop',{offset:'0%','stop-color':line.color,'stop-opacity':series.length===1?.4:.27}),vector('stop',{offset:'100%','stop-color':line.color,'stop-opacity':.015}))
      defs.append(gradient)
      for(const dashed of [false,true]){
        let points=[]
        const flush=()=>{
          if(!points.length)return
          const d='M'+points.map(p=>p.join(',')).join(' L')
          if(points.length===1)strokes.append(vector('circle',{cx:points[0][0],cy:points[0][1],r:2,fill:line.color}))
          else {
            fills.append(vector('path',{d:`${d} L${points.at(-1)[0]},${bottom} L${points[0][0]},${bottom}Z`,fill:'url(#'+grad+')',opacity:dashed?.45:1}))
            strokes.append(vector('path',{d,fill:'none',stroke:line.color,'stroke-width':mobile?1.85:2.55,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dashed?'3 4':'none','data-line':line.key}))
          }
          points=[]
        }
        for(const [j,y]of years.entries()){
          if(dashed?y<2022:y>2022)continue
          const v=line.values[j]
          if(!Number.isFinite(v))flush()
          else points.push([x(y),py(v)])
        }
        flush()
      }
    }
    const cursor=vector('g',{'pointer-events':'none'})
    cursor.append(vector('line',{y1:top-7,y2:bottom+1,class:'chart-needle'}))
    const points=series.map(l=>{
      const g=vector('g')
      g.append(vector('circle',{r:10,fill:l.color,opacity:.18}),vector('circle',{r:4.7,fill:l.color,stroke:'#101719','stroke-width':1.8}))
      cursor.append(g)
      return g
    })
    root.append(cursor)
    chart={points,cursor,x,py,left,right,first,last,width}
    container.replaceChildren(root)
    point(current)
  }
  const point=year=>{
    current=year
    if(!chart)return
    const {x,py,first,last,cursor,points}=chart
    cursor.setAttribute('visibility',year>=first&&year<=last?'visible':'hidden')
    cursor.setAttribute('transform','translate('+x(year)+' 0)')
    points.forEach((g,i)=>{
      const v=options.series[i].values[year-first]
      g.setAttribute('visibility',Number.isFinite(v)?'visible':'hidden')
      if(Number.isFinite(v))g.setAttribute('transform','translate(0 '+py(v)+')')
    })
  }
  function move(e,now=false){
    if(!chart)return
    const {left,right,first,last,width}=chart
    const rect=container.getBoundingClientRect()
    const offset=(e.clientX-rect.left)*width/rect.width
    queued=Math.max(first,Math.min(last,Math.round(first+(last-first)*(offset-left)/(right-left))))
    if(frame)cancelAnimationFrame(frame)
    const select=()=>{frame=0;if(queued!==current)choose(queued)}
    if(now)select()
    else frame=requestAnimationFrame(select)
  }
  container.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||!chart)return
    drag=e.pointerId
    container.setPointerCapture(drag)
    touch=e.pointerType==='touch'?{x:e.clientX,y:e.clientY}:null
    if(!touch)move(e,true)
  })
  // Vertical swipes scroll the page without selecting a random year on the chart.
  container.addEventListener('pointermove',e=>{
    if(drag!==e.pointerId)return
    if(touch){
      const dx=Math.abs(e.clientX-touch.x),dy=Math.abs(e.clientY-touch.y)
      if(Math.max(dx,dy)<7)return
      if(dy>dx){drag=null;return}
      touch=null
    }
    move(e)
  })
  container.addEventListener('pointerup',e=>{if(drag===e.pointerId){move(e,true);drag=null}})
  container.addEventListener('lostpointercapture',()=>{drag=null;touch=null})
  new ResizeObserver(()=>{
    if(container.clientWidth!==lastWidth||container.clientHeight!==lastHeight)draw()
  }).observe(container)
  return {draw:config=>{options=config;current=config.year;draw()},point}
}
