import {makeComparison,readingContrast} from '../zeitreise/vergleich.js?v=1'
const $=id=>document.getElementById(id)
const num=(n,d=0)=>n.toLocaleString('de-DE',{maximumFractionDigits:d})
const frac=n=>n>0&&n<.00005?'<0,0001 %':num(n,n<.01?5:3)+' %'
const period=(u,y)=>u==='t'?(y-9)+'–'+y:String(y)
const cap=s=>s.replace(/(^|[- '’])\p{L}/gu,v=>v.toUpperCase())
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const txt=(id,s)=>$(id).textContent=s
const csv=n=>n==null?'':n.toFixed(6).replace('.',',')
function longest(years,allowed){
  let seq=[],best=[]
  for(const y of years){
    if(allowed(y))seq.push(y)
    else seq=[]
    if(seq.length>=best.length)best=seq
  }
  return best
}
export async function makeUS({params,change,stop,colors}){
  const picker=await makeComparison({stand:'us',params,change,stop})
  let current,request=0
  function state(enabled){return picker.state(enabled)}
  function reset(){
    picker.draw(null,false)
    $('not-enough').hidden=true
    $('geo-plot').hidden=false
    $('custom-method').hidden=true
    $('pick-export').disabled=false
  }
  function chart(u,z,years){
    const raw=picker.raw()
    const keys=Object.keys(raw)
    const color=k=>colors[keys.indexOf(k)]
    const dates=z<5?years:longest(years,y=>keys.every(k=>raw[k][u+y][0]>=100))
    const series={}
    const absolute=z===1||z===-1
    for(const k of keys)series[k]=dates.map(y=>{
      const v=raw[k][u+y]
      return z===-1?v[0]:z===0?100*v[0]/picker.totals[u+y][0]:v[z]
    })
    const peak=Math.max(0,...Object.values(series).flat())
    const step=peak?Math.max(z===-1?1:1e-10,10**(Math.floor(Math.log10(peak))-1)):1
    const limit=peak?+(Math.ceil(peak/step)*step).toPrecision(8):1
    const formatTick=n=>n>=1e6?num(n/1e6,2)+' M':n>=1000?num(n/1e3,1)+' T':n.toLocaleString('de-DE',{maximumSignificantDigits:3})+(absolute?'':'%')
    const lanes=keys.slice().sort((a,b)=>Math.max(...series[b])-Math.max(...series[a]))
    current={keys,dates,lanes,series,raw,u,z,color,label:picker.label,absolute,limit,formatTick,custom:true}
    picker.draw(current,true)
    const empty=dates.length<2
    if(empty)picker.switchChart(2022,u==='t'?10:1,absolute)
    $('geo-plot').hidden=empty
    $('not-enough').hidden=!empty
    $('custom-method').hidden=false
    $('pick-export').disabled=empty
    if(empty)for(const id of ['geo-desc','balance','sensitivity','custom-method'])txt(id,'')
    return current
  }
  function select(y){
    const {keys,dates,series,raw,u,z,color,label,absolute,limit}=current
    const i=dates.indexOf(y),key=u+y
    picker.switchChart(y,u==='t'?10:1,absolute)
    const [active,docs,top]=picker.totals[key]
    const name=$('variable').selectedOptions[0].textContent
    txt('geoyear',period(u,y))
    txt('geonow',y)
    txt('geolabel',name+' · Δ zu '+period(u,dates[0])+(absolute?'':' in Prozentpunkten'))
    $('georank').innerHTML=keys.slice().sort((a,b)=>series[b][i]-series[a][i]).map(k=>{
      const v=series[k][i],diff=v-series[k][0]
      const text=absolute?num(v,z===1&&v<100?2:0):frac(v)
      const delta=(diff>0?'+':'')+num(diff,absolute?(z===-1?0:1):Math.abs(diff)<.1?4:2)
      const bar=100*v/limit
      return `<button type="button" class="area-row" style="--c:${color(k)};--v:${bar}%" aria-haspopup="dialog" title="Häufigste Nachnamen und Konzentration" data-top="${k}"><span>${label(k)}</span><b>${esc(text)} <small>${delta}</small></b><i></i></button>`
    }).join('')
    const tip=z>=5?'Die Konzentrationswerte beziehen sich auf Patentanteile innerhalb jeder Reihe.':z===3?'An der Spitze stehen hier insgesamt '+num(top)+' Kennungen. Bei Gleichstand wird der letzte Rang anteilig vergeben.':'Ein Patent zählt insgesamt eins und wird gleichmäßig auf die erfassten Teammitglieder verteilt.'
    const constraint=z>=5&&dates.length!==(u==='t'?40:49)?' Gezeigt wird der längste zusammenhängende Zeitraum ab 100 aktiven Kennungen in jeder Gruppe. Bei gleicher Dauer zählt der jüngere Zeitraum.':''
    txt('geo-desc',period(u,y)+' · '+num(active)+' aktive Kennungen auf '+num(docs)+' US-Patenten. '+tip+constraint)
    const small=keys.filter(k=>raw[k][key][0]<100).map(label)
    txt('balance',(small.length?'Unter 100 Kennungen bei '+small.join(', ')+'. ':'')+'Wähle eine Zeile für die häufigsten Nachnamen und die Konzentrationswerte.')
    txt('custom-method',(picker.extra?'Mit weiteren Lesarten. ':'Hauptzuordnung. ')+'Jede Kennung zählt pro Zeitfenster und Gruppe höchstens einmal. Die Reihen können sich überschneiden.')
    txt('sensitivity','Die Detailgruppen nutzen die erweiterten Quellen im Namensatlas. Auch sprachliche Verwendungen und Umschriften können einen Hinweis geben. Die Abdeckung unterscheidet sich nach Sprache.')
  }
  async function detail(k,y){
    stop()
    const {u,raw,label}=current,stamp=++request
    const key=u+y,row=raw[k][key],main=picker.info(k).values[0][key]
    const dialog=$('top-dialog'),body=$('tops-body')
    txt('tops-period','US-Erteilungen · '+period(u,y)+' · '+(picker.extra?'Weitere Lesarten':'Hauptzuordnung'))
    txt('tops-label',label(k))
    body.textContent='Namen werden geladen …'
    dialog.showModal();dialog.scrollTop=0
    try{
      const names=await picker.getNames(k,key)
      if(!dialog.open||stamp!==request)return
      const expanded=(picker.info(k).values[1]?.[key]||main)[0]
      const concentration=row[0]>=100?'Die obersten 1 % dieser Gruppe halten '+frac(row[5])+', die obersten 10 % halten '+frac(row[7])+' ihrer Patentanteile.':'Bei weniger als 100 Kennungen bleibt die Konzentration offen.'
      const tr=names.map(([n,v,f,a],i)=>{
        const title=esc(cap(n))
        const name=f&2?title:`<a href="/erfinder/namensatlas?jahr=${y}&name=${encodeURIComponent(n)}" target="_blank" rel="noopener">${title} ↗</a>`
        return `<tr><td>${i+1}</td><th scope="row">${name}${f&1?' <small>weitere Lesart</small>':''}</th><td>${num(v)}</td><td>${num(a,2)}</td></tr>`
      }).join('')
      body.innerHTML=`<div class="top-sum"><strong>${num(row[0])}</strong> aktive Kennungen · ${num(row[4])} Schreibweisen<div class="top-sub">${num(row[1],2)} Patentanteile · ${esc(frac(row[2]))} aller US-Patente im Fenster</div></div><p>${esc(concentration)}</p>${readingContrast(main[0],expanded,true)}`+(names.length?`<table><caption>Häufigste Namen nach aktiven Kennungen</caption><thead><tr><th>Nr.</th><th>Nachname</th><th>Aktiv</th><th>Anteile</th></tr></thead><tbody>${tr}</tbody></table><p>Aktiv zählt jede Kennung einmal. Die letzte Spalte summiert die anteilig zugerechneten Patente. Die verlinkten Profile führen zum historischen Namensatlas mit eigener Zählweise.</p>`:'<p>Keine aktiven Kennungen im Zeitfenster.</p>')
    }catch(error){body.textContent='Die Namen konnten nicht geladen werden. Öffne die Zeile erneut.';console.error(error)}
  }
  $('pick-export').onclick=()=>{
    stop()
    const {dates,raw,u,keys,label}=current
    const rows=['Fenster ab;Fenster bis;Gruppe;Lesarten;Aktive Kennungen;Alle aktiven Kennungen;Patentanteile;Alle Patente;Anteil an Patenten in Prozent;Anteil an der gesamten Top-1-%-Gruppe in Prozent;Schreibweisen;Patentanteil der oberen 1 % in Prozent;Patentanteil der oberen 10 % in Prozent;Kennungen Hauptzuordnung;Kennungen mit weiteren Lesarten']
    if(document.documentElement.lang==="en")rows[0]='Window start;Window end;Group;Interpretations;Active IDs;All active IDs;Patent credit;All patents;Share of patents (%);Share of the top 1% (%);Spellings;Share of patent credit held by the top 1% (%);Share held by the top 10% (%);IDs with primary classification;IDs with additional interpretations'
    for(const y of dates)for(const k of keys){
      const v=raw[k][u+y],all=picker.totals[u+y]
      const [primary,combined]=picker.info(k).values
      rows.push([u==='t'?y-9:y,y,label(k),picker.extra?'Weitere':'Hauptzuordnung',v[0],all[0],csv(v[1]),all[1],csv(v[2]),csv(v[3]),v[4],csv(v[5]),csv(v[7]),primary[u+y][0],(combined||primary)[u+y][0]].join(';'))
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}))
    a.download='BIEST-US-Namensgruppen-'+(u==='t'?dates[0]-9:dates[0])+'-'+dates.at(-1)+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  return {state,chart,select,detail,reset}
}
