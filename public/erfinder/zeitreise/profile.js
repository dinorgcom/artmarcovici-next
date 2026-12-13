const kin={
  FISCHER:['Artur und Klaus Fischer','Artur Fischer gründete 1948 sein Unternehmen. 1980 übergab er die Verantwortung an seinen Sohn Klaus.','Unternehmensgruppe Fischer','https://www.fischer.group/de-de/newsroom/presseinformationen/unternehmensgruppe-fischer/zum-tode-von-prof-artur-fischer'],
  BRAUN:['Max, Artur und Erwin Braun','Artur unterstützte seinen Vater Max bei der Entwicklung des ersten elektrischen Braun-Rasierers. Nach Max’ Tod 1951 übernahmen die Söhne Artur und Erwin die Leitung.','Braun · Biografien, S. 28','https://assets.ctfassets.net/f2uoy79ix7lt/1bNfj9cMtDeUpWdwf6bYQb/6630653f5e584894cc6507926cc6d1b6/Braun-history.pdf#page=28','Firmengeschichte','https://secure-us.braun.com/en-us/design/design-and-innovation'],
  WANG:['An und Frederick Wang','An Wang entwickelte Technik für Magnetkernspeicher. Sein Sohn Frederick wurde 1986 Präsident von Wang Laboratories.','Inventors Hall of Fame','https://www.invent.org/inductees/wang','Los Angeles Times','https://www.latimes.com/archives/la-xpm-1990-03-25-mn-214-story.html'],
  LEE:['Tsung-Dao und James Lee','James Lee, der älteste Sohn des Physikers Tsung-Dao Lee, lehrte Geschichte und Soziologie an der University of Michigan.','T. D. Lee Library · SJTU','https://tdllib.sjtu.edu.cn/en/Tsung_Dao_Lee/Personal_Network.htm'],
  THOMSON:['J. J. und G. P. Thomson','Der Physiker G. P. Thomson untersuchte die Beugung von Elektronen. Louis de Broglie nennt in seinem Nobelvortrag ausdrücklich die Beziehung zu seinem Vater J. J. Thomson.','Nobelvortrag · S. 255','https://www.nobelprize.org/uploads/2016/04/broglie-lecture.pdf#page=12'],
  SUZUKI:['Shunzo und Osamu Suzuki','Osamu Suzuki war der Schwiegersohn des zweiten Firmenpräsidenten Shunzo Suzuki. 1978 wurde auch Osamu Präsident. Hier verbindet eine Heirat die beiden Generationen.','Chuo University','https://www.chuo-u.ac.jp/english/features/2015/06/59883/','Suzuki · Chronik','https://www.globalsuzuki.com/100th/history-en.html']
}
const $=id=>document.getElementById(id)
const num=n=>n.toLocaleString('de-DE',{maximumFractionDigits:2})
const pct=(x,y)=>(100*x/y).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:2})+' %'
const keyOf=s=>s.toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'')
const cap=k=>k[0]+k.slice(1).toLowerCase()
const factor=v=>v===0?'0×':v<.005?'&lt;0,01×':v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:Math.abs(v-1)<.01?5:2})+'×'
function spark(s,base){
  const rates=s.activeYears.map((x,i)=>x/base[i].active*100)
  const peak=Math.max(...rates),best=rates.indexOf(peak)
  const points=rates.map((v,i)=>[i*10,66-60*v/peak])
  return `<p class="profile-note">Anteil an aktiven Kennungen · Höchstwert ${pct(peak,100)} im Jahr ${1976+best}</p>
  <svg viewBox="0 0 480 70" preserveAspectRatio="none" role="img" aria-label="Anteil 1976 bis 2024. Höchstwert im Jahr ${1976+best}.">
  <path d="M0 66H480 M0 36H480 M0 6H480" stroke="#584d3d" stroke-dasharray="2 4"/>
  <path d="M0,66 L${points.join(' ')} L480,66Z" fill="#ddbc7c22"/><polyline points="${points.join(' ')}" fill="none" stroke="#ddbc7c" stroke-width="2"/>
  ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===best?4:2}" fill="${i===best?'#78ddcd':'#ddbc7c'}"><title>${1976+i} · ${num(s.activeYears[i])} · ${pct(rates[i],100)}</title></circle>`).join('')}</svg>`
}
export function profiles(d,plot){
  const all=Object.keys(d.profiles)
  const urlName=new URL(location.href).searchParams.get('name')
  let selected=all.includes(urlName)?urlName:'LUO',windowed=false
  $('families').innerHTML=Object.entries(kin).map(([k,[who,story,src,url,alt,url2]])=>`<article id="linie-${k}"><h3>${who}</h3><p>${story}</p><a href="${url}">${src} ↗</a>${alt?` · <a href="${url2}">${alt} ↗</a>`:''}<br><button data-show="${k}">Namensprofil ${cap(k)} ↑</button></article>`).join('')
  function compare(s){
    const shift=windowed?7:0
    const names=['Erfinder','Forschung','davon US¹','CEOs','Literatur']
    const lines=[0,3,5,1,2].map((ix,i)=>{
      const n=s.j[3+shift+ix],base=d.totals[ix+shift]
      return `<div class="factor"><span>${names[i]}</span><b>${num(n)}</b>${d.census.map((pop,j)=>{
        const f=n/base*pop/s.j[j]
        return `<span class="${f>1?'more':''}" title="${num(n)} von ${num(base)} gegenüber ${num(s.j[j])} von ${num(pop)}">${factor(f)}</span>`
      }).join('')}</div>`
    }).join('')
    const status=!s.eligible?'Mindestzahlen verfehlt':s.narrow>1?'alle neun Faktoren über 1':'mindestens ein Faktor bei oder unter 1'
    $('comparison').innerHTML=`<div class="factor profile-note"><span>Gruppe</span><span>Anzahl</span><span>2000</span><span>2010</span><span>2020</span></div>${lines}
    <p class="profile-note">¹ US-Institution. Die Spalten zeigen den Faktor gegenüber dem jeweiligen US-Zensus. Ein Faktor von 1 entspricht dem Bevölkerungsanteil.</p>
    <p>1992–2020 · ${status}. ${s.eligible?'Kleinster der neun Faktoren <b>'+factor(s.narrow)+'</b>.':'Für die Prüfung braucht es 100 Kennungen und je zehn Forschungsprofile.'}</p>
    <p class="profile-note">Das Zeitfenster filtert nach erster erfasster Patenterteilung, erster Publikation, erstem CEO-Abgang oder erstem Listeneintrag. Die beiden Forschungsgruppen überlappen sich.</p>`
  }
  function portrait(k){
    if(!k){$('portrait').innerHTML='<p>Keine passenden Profile. Ändere die Suche oder die Auswahl.</p>';return}
    const s=d.profiles[k],j=s.j
    const name=cap(k)
    const u=new URL(location.href)
    u.searchParams.set('name',k)
    history.replaceState(null,'',u)
    $('portrait').innerHTML=`<div class="namehead"><h3>${name}</h3><button class="action" id="pin-name">US-Kennungen in 3D ↑</button></div>
      <p class="profile-note">${s.forms.split(' | ').map(x=>cap(x.toUpperCase())).join(' · ')} · US-Erteilungen 1976–2024 ${kin[k]?` · <a href="#linie-${k}">Familienbeleg ↓</a>`:''}</p>
      <p><b>${num(s.people)} Kennungen</b> auf ${num(s.documents)} Dokumenten ergeben ${num(s.mentions)} Paare aus Kennung und Patent. ${num(s.singles)} Kennungen erscheinen nur einmal, ${num(s.prolific)} auf mindestens zehn Patenten. Der Median liegt bei ${num(s.med)}.</p>
      <p>Die stärkste Kennung steht für <b>${num(s.highest)} Patente (${pct(s.highest,s.mentions)})</b>, die ersten zehn zusammen für <b>${pct(s.top10,s.mentions)}</b> der Paare.</p>
      <details><summary>Technische US-Patente · ${num(s.technical)} Kennungen</summary>
      <p>Bei der produktivsten Kennung entfallen ${num(s.first_u)} Patente auf die Kategorie „Utility“ und ${num(s.first_d)} auf „Design“. Über alle Kennungen dieses Namens sind es ${num(s.pairs_u)} technische und ${num(s.pairs_d)} Design-Zuordnungen. Weitere Kategorien sind möglich.</p>
      <p>Beschränkt auf ${num(s.base_u)} Kennungen mit mindestens einem Utility-Patent beträgt der kleinste Faktor gegenüber den drei Zensusjahren <b>${factor(s.technicalMin)}</b>. Im technischen Teilbestand kommt die stärkste Kennung auf ${num(s.highest_u)} Patente.</p></details>
      <p>Ohne die stärkste Kennung beträgt der niedrigste Erfinderfaktor über drei Zensusjahre <b>${factor(s.one)}</b>, ohne die ersten zehn <b>${factor(s.ten)}</b>.</p>
      ${spark(s,d.us)}
      <p class="profile-note">Historische Nennungen ab 1837 · ${s.forms.split(' | ').map(x=>`<button class="action" data-trace="${x}">${cap(x.toUpperCase())} in 3D ↑</button>`).join(' · ')}</p>
      <div class="section-row"><b>Vergleich der Berufsgruppen</b><select id="pwindow" aria-label="Erstes erfasstes Ereignis"><option value="all">Alle Jahre</option><option value="same">1992–2020</option></select></div>
      <div id="comparison"></div>
      <details><summary>Aktive Jahre und Zitationen im Gesamtbestand</summary>
      <p>Bei ${num(s.longrun)} Kennungen liegen zwischen erster und letzter Erteilung mindestens zehn Jahre. ${num(s.early)} traten vor 2000 erstmals auf, ${num(s.late)} ab 2000.</p>
      <p>Die ${num(j[6])} Forschungsprofile kommen zusammen auf ${num(s.cites)} Zitate ohne Selbstzitate. Der Median beträgt ${num(s.cmed)}. ${pct(s.cmax,s.cites)} entfallen auf das stärkste Profil. Fachgebiet und Laufbahndauer sind dabei unberücksichtigt.</p></details>`
    $('pin-name').onclick=()=>plot(k)
    for(const b of $('portrait').querySelectorAll('[data-trace]'))b.onclick=()=>plot(b.dataset.trace,true)
    $('pwindow').value=windowed?'same':'all'
    $('pwindow').onchange=e=>{windowed=e.target.value==='same';compare(s)}
    compare(s)
  }
  const filters={
    all:()=>true,utility:s=>s.technicalMin<=1,ten:s=>s.ten>1,below:s=>s.ten<=1,same:s=>s.eligible&&s.narrow>1,
    weak:s=>s.eligible&&s.narrow<=1,few:s=>!s.eligible,family:(s,k)=>!!kin[k]
  }
  function sortValue(s,key){
    if(key==='highest'||key==='top10')return s[key]/s.mentions
    if(key==='cmax')return s.cmax/s.cites
    if(key==='narrow'&&!s.eligible)return -1
    return s[key]
  }
  function select(k){
    selected=k
    for(const b of $('index').children)b.setAttribute('aria-pressed',String(b.dataset.name===k))
    portrait(k)
  }
  function list(keep=false){
    const order=$('order').value,match=keyOf($('search').value),test=filters[$('subset').value]
    const rows=all.filter(k=>k.includes(match)&&test(d.profiles[k],k)).sort((a,b)=>
      (order!=='az'&&sortValue(d.profiles[b],order)-sortValue(d.profiles[a],order))||a.localeCompare(b))
    $('index').innerHTML=rows.map(k=>{
      const s=d.profiles[k]
      return `<button type="button" class="entry" data-name="${k}"><span>${cap(k)}</span><span>${num(s.people)}</span><span>${pct(s.highest,s.mentions)}</span><span>${pct(s.top10,s.mentions)}</span></button>`
    }).join('')
    const pos=keep&&rows.includes(selected)?rows.indexOf(selected):0
    select(rows[pos])
    $('index').scrollTop=pos*($('index').firstElementChild?.offsetHeight||0)
    $('results').textContent=rows.length+' von 225 Namen · Top 1 und Top 10 zeigen den Anteil der produktivsten Kennungen an allen Kennung-Patent-Paaren des Namens.'
  }
  $('index').onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    select(button.dataset.name)
    if(innerWidth<=900)$('portrait').scrollIntoView()
  }
  $('search').oninput=()=>list()
  $('order').onchange=()=>list()
  $('subset').onchange=()=>{windowed=['weak','few','same'].includes($('subset').value);list()}
  for(const b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{
    $('search').value='';$('subset').value=b.dataset.filter;$('subset').onchange();$('explore').scrollIntoView()
  }
  $('families').onclick=e=>{
    if(!e.target.dataset.show)return
    selected=e.target.dataset.show
    $('search').value='';$('subset').value='family';list(true);location.hash='profile';$('portrait').scrollIntoView()
  }
  list(Boolean(urlName))
}
