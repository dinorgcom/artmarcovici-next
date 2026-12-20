import {element,timePlot,setRange} from './kurve.js?v=1'

const get=id=>document.getElementById(id)
const num=v=>v.toLocaleString('de-DE',{maximumFractionDigits:2})
const rate=v=>v>0&&v<.01?'< 0,01':num(v)
export function installFamilies({data,people,years,query,readProfile,openName,onHistory,onPeriod,key,cap}){
  const params=query.searchParams,term=get('term'),slider=get('family-slider')
  const plot=timePlot(get('family-line'),y=>seek(y))
  const focus=get('family-focus'),message=get('message')
  let state,current,active='',pending='',version=0,stamp='',timer=null
  let relative=params.get('skala')==='rate'
  let selected=years.includes(Number(params.get('punkt')))?Number(params.get('punkt')):null
  const suggestions=get('suggestions')
  const names=people.map(r=>r[0]).sort((a,b)=>a.localeCompare(b,'de'))
  let initialized=false
  function history(){
    if(state?.tab==='familien'){
      if(active)params.set('familie',active)
      else params.delete('familie')
      if(relative)params.set('skala','rate')
      else params.delete('skala')
      if(state.whole&&selected)params.set('punkt',selected)
      else params.delete('punkt')
      onHistory()
    }
  }
  function showPoint(y){
    selected=y
    setRange(slider,y)
    plot.point(y)
    if(!current)return
    const n=current.values.get(y)||0,q=n*100000/data.years[y].n
    get('family-point').replaceChildren(element('b',y),element('strong',relative?rate(q)+' je 100.000':num(n)+(n===1?' Nennung':' Nennungen')),
      element('span',relative?num(n)+(n===1?' Nennung':' Nennungen'):rate(q)+' je 100.000'))
  }
  function seek(y){
    showPoint(y)
    clearTimeout(timer)
    if(!state.whole)timer=setTimeout(()=>onPeriod(false,y),95)
    else history()
  }
  function render(){
    if(!current||state?.tab!=='familien')return
    const {values,total,peak,first}=current
    const mode=active+'/'+relative
    if(stamp!==mode){
      stamp=mode
      get('family-name').textContent=cap(active)
      const stats=[['Nennungen gesamt',num(total)],['Erster Eintrag',first],['Höchststand',num(peak[1])+' · '+peak[0]]]
      get('family-stats').replaceChildren(...stats.map(([label,value])=>{
        const item=element('div')
        item.append(element('dt',label),element('dd',value))
        return item
      }))
      get('family-abs').setAttribute('aria-pressed',String(!relative))
      get('family-norm').setAttribute('aria-pressed',String(relative))
      const scale=relative?'Je 100.000 Patentnennungen im jeweiligen Jahr':'Nennungen pro Jahr'
      get('family-window').textContent=scale+' · ab 100 Dokumenten pro Jahr'
      const points=years.map(y=>(values.get(y)||0)*(relative?100000/data.years[y].n:1))
      plot.draw({years,series:[{key:'name',color:'#ffc371',values:points}],unit:relative?'rate':'count',
        description:cap(active)+' · '+scale+' · 1837–2025',year:selected})
      for(const b of get('family-picks').children)b.setAttribute('aria-pressed',String(b.dataset.name===active))
    }
    showPoint(selected)
  }
  async function choose(input,scroll=false){
    const k=key(input),n=++version
    if(!k){pending='';message.textContent='Bitte gib einen Nachnamen ein.';focus.setAttribute('aria-busy','false');return}
    pending=k
    if(scroll)get('rang').scrollIntoView({block:'start'})
    message.textContent='Nennungen für '+cap(k)+' werden geladen …'
    focus.setAttribute('aria-busy','true')
    try{
      const row=await readProfile(k)
      if(n!==version)return
      if(!row||!row[1]){
        message.textContent=row?'Für diese Schreibweise gibt es im gewählten Datenstand keine Nennungen.':'„'+cap(k)+'“ fehlt in den Gesamt- und Jahreslisten. Bitte prüfe die genaue Schreibweise samt Akzenten und Leerzeichen.'
        return
      }
      const series=row[12],values=new Map()
      let y=1616
      for(let j=0;j<series.length;j+=2){y+=series[j];values.set(y,series[j+1])}
      const peak=[...values].sort((a,b)=>b[1]-a[1])[0]
      current={total:row[1],values,peak,first:1616+series[0]}
      active=k
      term.value=cap(k)
      focus.hidden=false
      message.textContent=''
      render()
      history()
    }catch(error){
      if(n===version)message.textContent='Die Jahreswerte konnten nicht geladen werden. Bitte versuche es erneut.'
      console.error(error)
    }finally{
      if(n===version){
        pending=''
        focus.setAttribute('aria-busy','false')
      }
    }
  }
  function update(selection){
    clearTimeout(timer)
    state=selection
    if(state.tab!=='familien'){
      for(const k of ['familie','skala','punkt'])params.delete(k)
      return
    }
    if(!initialized){
      initialized=true
      suggestions.replaceChildren(...names.map(k=>new Option('',cap(k))))
      focus.hidden=true
    }
    if(!state.whole||!selected)selected=state.year
    if(!current&&!pending)choose(params.get('familie')?.slice(0,80)||'kim')
    else if(current){render();history()}
  }
  for(const name of ['kim','lee','wang','smith','suzuki','schmidt','müller','rossi']){
    const b=element('button',cap(name))
    b.type='button'
    b.dataset.name=name
    b.onclick=()=>choose(name)
    get('family-picks').append(b)
  }
  term.addEventListener('focus',()=>term.select())
  get('lookup').onsubmit=e=>{e.preventDefault();choose(term.value)}
  slider.oninput=()=>seek(+slider.value)
  get('family-profile').onclick=()=>openName(active)
  get('family-abs').onclick=()=>{relative=false;render();history()}
  get('family-norm').onclick=()=>{relative=true;render();history()}
  return {update,choose,cursor:()=>selected}
}
