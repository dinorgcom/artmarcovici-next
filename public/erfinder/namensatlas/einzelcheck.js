// The cohort and its initial categories are fixed. The denominators follow the chosen period.
const bases=['alle','open','transregional','multi']
const shortcuts=['east','south-asian','african','arabic','hebrew','ashkenazi','yiddish']
const compareCodes=['east','southeast','south-asian','african','european','arabic','hebrew','ashkenazi','yiddish']
const periods=['1617–1949','1950–1989','1990–2009','2010–2025']
const axes=[['east','Ostasien'],['south-asian','Südasien'],['african','Afrika'],['european','Europa']]
const flagNames={ocr:'Möglicher Lesefehler',fragment:'Mögliches Namensfragment',role:'Rolle im Dokument prüfen'}
export function setupRound({get,el,number,share,unknown,area,params,select,panel,choose,reset,read,active}){
  const toolbar=get('round-filters'),root=get('tausend'),lang=get('round-language'),status=get('round-status')
  const buttons=Array.from(root.querySelectorAll('button[data-basis]'))
  const check=()=>select.value==='tausend'
  let basis=bases.includes(params.get('ausgang'))?params.get('ausgang'):'alle'
  let language=params.get('sprache')||'alle'
  if(location.hash==='#round-compare'||language.includes(','))get('round-compare').open=true
  let meta,scopeTotal=0
  if(Array.from(status.options).some(o=>o.value===params.get('befund')))status.value=params.get('befund')
  const badge=code=>meta.labels[code]
  const languages=()=>language==='alle'?[]:language.split(',')
  const matchesFilter=v=>language==='alle'||languages().some(c=>has(v,c))
  const has=(v,code)=>code==='alle'||(meta.unions[code]||[code]).some(k=>v.tags.includes(k))
  const labels=v=>v?.tags?.map(badge).join(' · ')||''
  const clear=()=>{language='alle';lang.value='alle';status.value='alle'}
  function pick(code='alle'){
    basis=bases.includes(code)?code:'alle'
    clear()
    select.value='tausend'
    history.replaceState(null,'','#tausend')
    choose()
    root.scrollIntoView({block:'start',behavior:'instant'})
  }
  for(const button of buttons)button.onclick=()=>pick(button.dataset.basis)
  get('round-reset').onclick=()=>{basis='alle';clear();reset(true)}
  status.onchange=()=>reset(false)
  lang.onchange=()=>{language=lang.value;reset(false)}
  function remember(){
    const visible=check()&&!panel.hidden
    for(const [key,value] of [['ausgang',basis],['sprache',language],['befund',status.value]]){
      if(visible&&value!=='alle')params.set(key,value)
      else params.delete(key)
    }
  }
  function mark(){
    const visible=check()&&!panel.hidden
    toolbar.hidden=!visible
    panel.classList.toggle('round-view',visible)
    for(const b of buttons)b.setAttribute('aria-pressed',String(visible&&b.dataset.basis===basis))
    get('audit-left').textContent=visible?'Vor der Prüfung':'Erweiterte Belege'
    get('audit-right').textContent=visible?'Nach der Prüfung':'Breite Schätzung'
    if(!visible){basis='alle';clear()}
  }
  function update(state){
    const [old,forms,n,add,more,counts]=state.data.round
    const before=old+state.missing+state.outside
    get('round-prev').textContent=share(before,state.all)
    get('round-after').textContent=share(before-more,state.all)
    const msg=get('round-summary')
    msg.replaceChildren()
    const where=state.y?`Im Jahr ${state.y}${state.y>=2023?' (lückenhaft)':''}`:'In dieser Auswahl'
    if(forms){
      msg.append(where+' ',forms===1?'steht ':'stehen ',el('strong',number(forms)+(forms===1?' Form':' Formen')),' für ',el('strong',number(n)+(n===1?' Nennung.':' Nennungen.')))
      if(more)msg.append(' Für ',el('strong',number(more)),' davon ergibt sich erstmals eine regionale Lesart (',number(add),add===1?' Form).':' Formen).')
      else msg.append(' Die regionale Summe bleibt hier gleich.')
    }else msg.append(where+' kommt keine der 1.000 geprüften Formen vor.')
    const [direct,rough,kim]=state.data.sensitivity
    const [supported,gainSupported]=state.data.roundSupport
    get('round-impact').hidden=!more
    const cases=get('round-cases')
    cases.replaceChildren()
    if(more){
      const parts=el('span',`Von den ${number(more)} neu eingeordneten Nennungen beruhen ${number(direct)} auf einem regionalen Einzelbeleg und ${number(rough)} auf einer Näherung. `)
      cases.append(parts,'Übernehmen wir nur die regionalen Einzelbelege aus diesem Durchgang, bleiben ',el('strong',share(before-direct,state.all)),' ungeklärt.')
      if(kim)cases.append(' Allein auf Kim entfallen ',el('strong',number(kim)),kim===1?' Nennung.':' Nennungen.',' Bleibt nur diese Schreibweise weiterhin offen, beträgt der ungeklärte Anteil ',el('strong',share(before-more+kim,state.all)),'.')
      if(gainSupported<more){
        const p=el('span',null,'round-support')
        p.append('Bei ',el('strong',number(supported)+' von '+number(n)),' geprüften Nennungen ist die Lesung als Nachname gestützt. Beschränken wir die neuen Zuordnungen auf diese Fälle, gewinnen wir ',el('strong',number(gainSupported)),gainSupported===1?' Nennung.':' Nennungen.',' Ungeklärt bleiben dann ',el('strong',share(before-gainSupported,state.all)),'.')
        cases.append(p)
      }
    }
    for(const [i,b] of buttons.entries()){
      const [m,amt]=i?counts[b.dataset.basis]:[forms,n]
      const numbers=el('span',null,'basis-value')
      numbers.append(el('strong',number(m)),el('span',number(amt)+(amt===1?' Nennung':' Nennungen')))
      b.replaceChildren(b.firstElementChild,numbers)
    }
    root.hidden=false
    mark()
  }
  function compare(chosen,stats,selected){
    const target=get('compare-rows')
    const plot=get('round-compare'),result=get('compare-result')
    plot.hidden=!chosen.length
    result.hidden=selected.length<2||!chosen.length
    const scope=basis==='alle'?'Alle geprüften Formen':'„'+area[basis]+'“'
    get('compare-base').textContent=`${scope} · ${number(chosen.length)} ${chosen.length===1?'Schreibweise':'Schreibweisen'} und ${number(scopeTotal)} ${scopeTotal===1?'Nennung':'Nennungen'} vor Suche und Ergebnisfilter. Wähle eine oder mehrere Zeilen. Die Liste zeigt jeden Treffer nur einmal.`
    const head=el('div',null,'compare-grid compare-label')
    for(const text of ['Hinweis','Formen','Nennungen'])head.append(el('span',text))
    target.replaceChildren(head)
    const cell=(n,base)=>{
      const x=el('span',null,'compare-cell')
      const ruler=el('i')
      ruler.setAttribute('aria-hidden','true')
      ruler.style.setProperty('--v',(base?100*n/base:0)+'%')
      x.append(ruler,el('span',number(n)),el('b',share(n,base)))
      return x
    }
    for(const c of new Set([...compareCodes,...selected])){
      const [forms,n]=stats.get(c)
      if(!forms&&!selected.includes(c))continue
      const row=el('label',null,'compare-grid')
      const label=el('span'),box=el('input')
      box.type='checkbox'
      box.value=c
      box.checked=selected.includes(c)
      box.setAttribute('aria-label',badge(c)+', '+number(forms)+' Schreibweisen, '+number(n)+' Nennungen')
      box.onchange=()=>{
        language=Array.from(target.querySelectorAll('input:checked'),x=>x.value).join(',')||'alle'
        reset(false)
        target.querySelector('input[value="'+c+'"]')?.focus({preventScroll:true})
      }
      label.append(box,el('span',badge(c)))
      row.append(label,cell(forms,chosen.length),cell(n,scopeTotal))
      target.append(row)
    }
    if(!result.hidden){
      const combined=chosen.filter(r=>matchesFilter(meta.manual[r[0]]))
      const n=combined.reduce((sum,r)=>sum+r[1],0)
      result.replaceChildren('Mindestens ein Hinweis aus der Auswahl (',selected.map(badge).join(', '),') · ',el('strong',number(combined.length)+' von '+number(chosen.length)+' Formen ('+share(combined.length,chosen.length)+')'),' · ',el('strong',number(n)+' von '+number(scopeTotal)+' Nennungen ('+share(n,scopeTotal)+')'))
    }
  }
  function apply(rows,metadata){
    meta=metadata
    mark()
    if(!check())return rows
    const chosen=rows.filter(v=>basis==='alle'||meta.manual[v[0]].oldWide===basis)
    scopeTotal=chosen.reduce((n,r)=>n+r[1],0)
    const stats=new Map()
    const codes=['alle',...meta.order]
    const requested=new Set(languages())
    const selected=meta.order.filter(c=>requested.has(c))
    language=selected.join(',')||'alle'
    for(const c of codes){
      let forms=0,n=0
      for(const row of chosen)if(has(meta.manual[row[0]],c)){forms++;n+=row[1]}
      stats.set(c,[forms,n])
    }
    compare(chosen,stats,selected)
    const opts=codes.filter(c=>selected.includes(c)||c==='alle'||stats.get(c)[0]>0)
    lang.replaceChildren(...opts.map(c=>new Option((c==='alle'?'Alle Hinweise':badge(c))+' ('+number(stats.get(c)[0])+')',c)))
    if(selected.length>1)lang.add(new Option('Kombination aus '+selected.length+' Hinweisen',language))
    lang.value=language
    const list=toolbar.querySelector('.round-shortcuts')
    list.replaceChildren(...shortcuts.map(c=>{
      const button=el('button',badge(c)+' · '+number(stats.get(c)[0]))
      button.type='button'
      button.disabled=!stats.get(c)[0]&&!selected.includes(c)
      button.setAttribute('aria-pressed',String(selected.includes(c)))
      button.onclick=()=>{
        language=language===c?'alle':c
        reset(false)
        list.children[shortcuts.indexOf(c)]?.focus({preventScroll:true})
      }
      return button
    }))
    return chosen.filter(row=>{
      const r=meta.manual[row[0]],criteria=status.value
      if(!matchesFilter(r))return false
      const gain=unknown(row[4])&&!unknown(row[5])
      switch(criteria){
        case 'gewinn':return gain
        case 'direkt':return gain&&r.why==='word'
        case 'schaetzung':return gain&&r.why==='pattern'
        case 'sprachlich':return unknown(row[5])&&!!r.tags.length
        case 'ungeklaert':return !r.tags.length
        case 'lesefehler':return !!r.flag
        default:return true
      }
    })
  }
  function renderTags(k,target){
    const review=meta.manual[k]
    if(!review?.roundRank)return
    const txt=labels(review)||flagNames[review.flag]||'Sprachhinweis offen'
    const tag=el('span',txt,'audit-tags')
    target.append(tag)
  }
  function explain(k,target){
    const v=meta.manual[k]
    if(!v?.roundRank)return
    const details=el('p',null,'round-meta')
    details.append('Prüfrang '+number(v.roundRank)+' · Zuvor „'+area[v.oldWide]+'“')
    if(v.flag)details.append(' · '+flagNames[v.flag])
    if(v.tags.length)details.append(el('span',labels(v)))
    target.prepend(details)
  }
  function contextChart(k,y,data=meta){
    const v=data.manual[k]||data.special[k],periodsForKey=data.periods[k]
    if(!v?.tags||!periodsForKey)return null
    const frame=el('section',null,'team-context')
    const axis=el('select')
    axis.setAttribute('aria-label','Region der weiteren Namen')
    for(const [code,label]of axes)axis.add(new Option(label,code))
    const matches=([c])=>(data.unions[c]||[c]).some(key=>v.tags.includes(key))
    const preferred=axes.findIndex(([c])=>languages().includes(c)&&matches([c]))
    const fallback=axes.findIndex(matches)
    axis.selectedIndex=preferred>=0?preferred:Math.max(0,fallback)
    const head=el('div',null,'team-head')
    head.append(el('strong','Weitere Nachnamen im selben Dokument'),axis)
    const plot=el('div',null,'team-plot')
    const legend=el('div',null,'team-legend')
    legend.append(el('span','Mit weiterem Hinweis','team-tick'),el('span','Vergleich bei gleichem Jahr und gleicher Zahl an Nachnamen','team-ref'))
    const summary=el('p',null,'muted')
    let annual
    function draw(){
      const i=axis.selectedIndex
      const region=axes[i][1]
      const numbers=[[...periodsForKey[0], 'Bis 1949'],...periodsForKey.slice(1).map((a,j)=>[...a,periods[j+1]])]
      if(annual)numbers.push([...annual,String(y)])
      const label=el('div',null,'team-line team-cols')
      for(const value of ['Jahre','Mit weiteren Namen','Anteil mit Hinweis','Vergleich'])label.append(el('span',value))
      plot.replaceChildren(label)
      let total=0,n=0,all=0,base=0
      for(const [j,row]of numbers.entries()){
        const [docs,other]=row,freq=row[2+2*i],expected=row[3+2*i],period=row.at(-1)
        if(j<4){all+=docs;total+=other;n+=freq;base+=expected}
        if(!docs)continue
        const part=el('div',null,'team-line'+(j===4?' team-year':''))
        const value=el('span',null,'team-part')
        if(other){
          const ruler=el('i')
          ruler.style.setProperty('--v',(100*freq/other)+'%')
          ruler.style.setProperty('--vref',(100*expected/other)+'%')
          ruler.setAttribute('aria-hidden','true')
          value.append(ruler)
        }
        value.append(el('b',share(freq,other)))
        const caption=number(freq)+' von '+number(other)+' Dokumenten mit weiteren Namen haben einen zusätzlichen Hinweis auf '+region+'. Vergleichswert '+share(expected,other)+'.'
        part.title=caption
        part.setAttribute('aria-label',period+'. '+caption)
        part.append(el('span',period),el('span',number(other)+' / '+number(docs)),value,el('span',share(expected,other)))
        plot.append(part)
      }
      const text=total?`Von ${number(all)} Dokumenten mit ${active(k)} enthalten ${number(total)} noch andere Nachnamen. In ${number(n)} davon (${share(n,total)}) gibt es mindestens einen weiteren Namenshinweis auf ${region}. Der Vergleichswert beträgt ${share(base,total)}.`:`In ${number(all)} Dokumenten findet sich kein weiterer lesbarer Nachname.`
      summary.textContent=text
    }
    axis.onchange=draw
    draw()
    if(y)read('zeitkontext').then(data=>{annual=data[y]?.[k];if(annual)draw()}).catch(()=>{})
    const method=el('details',null,'team-note')
    method.append(el('summary','Wie wird verglichen?'),el('p','Bereinigter Bestand mit allen Namen. Die zweite Spalte zeigt Dokumente mit mindestens einer weiteren Schreibweise im Verhältnis zu allen Dokumenten mit diesem Namen. Nur die erste Zahl steht im Nenner der Prozente. Je Dokument und Bezugsjahr wird die untersuchte Schreibweise einmal gezählt. Der Vergleich zieht für jedes Jahr gleich viele verschiedene Nachnamen pro Dokument heran und gewichtet die Anteile wie bei der ausgewählten Form. Die Hinweise beruhen auf den erweiterten Belegen. Manche Sprachräume sind darin schwächer erfasst. Der Kontext ändert keine Zuordnung.'))
    frame.append(head,summary,legend,plot,method)
    return frame
  }
  return {update,apply,renderTags,explain,labels,contextChart,remember,pick,mark,check,filters:()=>[basis==='alle'?'Alle':area[basis],languages().map(badge).join(' | ')||'Alle',status.selectedOptions[0].textContent],scope:()=>[scopeTotal,basis==='alle'?'der Prüfliste':'der Ausgangsgruppe „'+area[basis]+'“']}
}
