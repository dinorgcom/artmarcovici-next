import {t,l,base,home,nice,pick,esc,$,axes,help,axisOptions,missing,getData,access} from './gruppen74.js'
import {reviewScopes,reviewLabel,reviewFilter} from './gruppen74.js'
const edges=[-20000,-10000,-5000,-3000,-2000,-1000,-500,1,501,1001,1401,1501,1601,1701,1801,1901,1951,1976,2001]
const bins=edges.slice(0,-1).map((a,i)=>[a,edges[i+1]===1?-1:edges[i+1]-1])
const yr=y=>y<0?nice(-y)+t(' v. Chr.',' BCE'):String(y)
const span=(a,b)=>a===b?yr(a):(a<0&&b<0?nice(-a):yr(a))+' – '+yr(b)
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const idx=y=>bins.findIndex(([a,b])=>a<=y&&y<=b)
function coord(y){const i=idx(y),[a,b]=bins[i];return Math.round((i+(y-a)/(b-a+1))*1000)}
function at(x){const i=Math.min(17,Math.floor(x/1000)),[a,b]=bins[i];return Math.min(b,a+Math.round((x/1000-i)*(b-a+1)))}
const norm=v=>v.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ß','ss')
const fmt=v=>Math.abs(v)>9999?nice(v):String(v)
const start=async()=>{
 const [db,pl]=await Promise.all([getData('belege'),getData('fenster')]),api=access(db),cats=pl.cats[l]
 const rows=pl.rows.map(([id,title,y,field,peak,place,first,last])=>({id,title:pick(title),y,field,peak,place:pick(place),first,last,i:y?idx(y):-1,r:db.rows[id]}))
 rows.sort((a,b)=>(a.y??4000)-(b.y??4000)||a.title.localeCompare(b.title))
 const params=new URLSearchParams(location.search)
 let cases=[...Object.keys(reviewScopes),'344','757','49','199','6113'].includes(params.get('pruefung'))?params.get('pruefung'):''
 let ax=Object.hasOwn(axes,params.get('achse'))?params.get('achse'):'c',id=api.ok(ax,params.get('gruppe'))?params.get('gruppe'):''
 let fld=Object.hasOwn(cats,params.get('fach'))?params.get('fach'):'',top=!cases&&params.get('auswahl')==='spitze',more=false,viewportKey=''
 const safe=(n,d)=>clamp(Math.round(Number(n))||d,-20000,2000)
 let from=safe(params.get('von'),-20000),to=safe(params.get('bis'),2000),items=[],max=18,global=[],current=[],tot=0
 if(from>to)[from,to]=[to,from]
 const title=k=>api.val(ax,k)
 const axis=$('#axis64'),group=$('#group64'),field=$('#field64'),mat=$('#matrix64')
 axis.innerHTML=axisOptions
 field.innerHTML='<option value="">'+t('Alle Fachgebiete','All fields')+'</option>'+Object.entries(cats).map(([k,v])=>'<option value="'+k+'">'+esc(v)+'</option>').join('')
 $('#ticks64').innerHTML=[-20000,-3000,1,1401,1801,2000].map(y=>'<span style="left:'+coord(y)/180+'%">'+(y<0?'−':'')+fmt(Math.abs(y))+'</span>').join('')
 const colour=(n,high)=>{if(!n)return '';let weight=Math.log1p(n)/Math.log1p(high);return 'background:hsl(177 37% '+(94-69*weight)+'%);color:'+(weight>.62?'#fff':'#153536')}
 function updateControls(){
  axis.value=ax;field.value=fld
  $('#review66').setAttribute('aria-pressed',String(!!cases))
  $('#credits68').hidden=!cases||cases==='344'
  $('#focus70').hidden=cases==='107'
  $('#sources70').hidden=!String(cases).startsWith('107')
  $('#lit74').hidden=cases==='51'
  $('#lit73').hidden=cases==='93'
  $('#lit72').hidden=cases==='232'
  $('#lit71').hidden=cases==='377'
  $('#pool71').hidden=cases==='4895'
  $('#books68').hidden=cases==='757'
  $('#review66').textContent=cases?t('Zurück zur Gesamtsammlung','Back to the full collection'):t('344 Hinweise auf Beteiligte','344 contributor records')
  for(const node of document.querySelectorAll('[data-scope67]'))node.hidden=node.dataset.scope67!==cases
  $('#all64').parentElement.hidden=!!cases
  $('#all64').parentElement.style.display=cases?'none':''
  if(group.dataset.axis!==ax){group.innerHTML=api.options(ax);group.dataset.axis=ax}
  group.value=id;$('#matrix64').classList.toggle('outcomes',ax==='stand');$('#explain64').textContent=cases&&ax==='stand'?t('Jedes Werk zählt in einer Zeile. Wenn mehrere Angaben vorliegen, hat die Werktradition Vorrang, dann die Gemeinschaft und zuletzt die Person.','Each work counts in one row. A documented cultural context takes precedence over a group credit, then an individual credit.'):help[ax]
  $('#top64').setAttribute('aria-pressed',String(top));$('#all64').setAttribute('aria-pressed',String(!top))
  $('#left64').value=coord(from);$('#right64').value=to===2000?18000:coord(to)
  $('#left64').setAttribute('aria-valuetext',yr(from));$('#right64').setAttribute('aria-valuetext',yr(to))
  $('#left64').style.zIndex=coord(from)>17500?'4':'2'
  $('#from64').value=from;$('#to64').value=to
  $('#fill64').style.left=coord(from)/180+'%';$('#fill64').style.right=(18000-$('#right64').value)/180+'%'
  $('#era64').textContent=span(from,to)
 }
 function links(){
  const p=new URLSearchParams({achse:ax});if(id)p.set('gruppe',id)
  if(from!==-20000)p.set('von',from);if(to!==2000)p.set('bis',to)
  if(cases)p.set('pruefung',cases)
  if(top)p.set('auswahl','spitze');if(fld)p.set('fach',fld)
  const url=home+'?'+p
  if(location.pathname+location.search!==url)history.replaceState(null,'',url)
  $('#lang64').href=$('#lang64').pathname+'?'+p
  if(fld){p.delete('fach');p.set('kategorien',fld)}
  if(from!==-20000||to!==2000)p.set('zeitbezug','ereignis')
  $('#map64').href=$('#view64').href=base+'?'+p
 }
 function distribution(){
  global=rows.filter(x=>(!cases||reviewFilter(x.r,cases))&&(!top||x.peak)&&(!fld||x.field===fld))
  const all=new Map()
  for(const x of global){
   const code=x.r.f[ax]||'offen'
   if(!all.has(code))all.set(code,{code,v:Array(18).fill(0),n:0,total:0})
   const rec=all.get(code);rec.total++;if(x.i>=0)rec.v[x.i]++
  }
  current=[...all.values()]
 }
 function windowed(){
  items=[];const counts=new Map();let covered=0;tot=0
  for(const x of global){
   if(x.y==null?(from!==-20000||to!==2000):(x.y<from||x.y>to))continue
   const k=x.r.f[ax]||'offen';counts.set(k,(counts.get(k)||0)+1);tot++;if(k!=='offen'&&!(ax==='stand'&&k==='open'))covered++
   if(!id||k===id)items.push(x)
  }
  for(const r of current)r.n=counts.get(r.code)||0
  current.sort((a,b)=>b.n-a.n||b.total-a.total||title(a.code).localeCompare(title(b.code)))
  const unresolved=ax==='stand'?'open':'offen'
  const pc=tot?(100*covered/tot).toLocaleString(document.documentElement.lang,{maximumFractionDigits:1})+' %':'—'
  $('#stat64').textContent=t(nice(covered)+' von '+nice(tot)+' Werken zugeordnet · '+pc,nice(covered)+' of '+nice(tot)+' works attributed · '+pc)
  $('#open64').textContent=(id===unresolved?t('Alle anzeigen','Show all'):nice(tot-covered)+' '+t('offen','unresolved'))+' ↗'
  $('#open64').disabled=tot===covered&&id!==unresolved
 }
 function matrix(){
  const known=current.filter(x=>x.code!=='offen'),kmax=more?50:9
  let chosen=known.slice(0,kmax)
  if(id&&!chosen.some(x=>x.code===id)){const pin=current.find(x=>x.code===id);if(pin)chosen=[pin,...chosen.slice(0,kmax-1)]}
  let high=Math.max(1,...known.slice(0,50).flatMap(x=>x.v),...chosen.flatMap(x=>x.v))
  $('#expand64').hidden=known.length<=9;$('#expand64').textContent=more?t('Weniger Zeilen','Fewer rows'):t('Mehr Zeilen','More rows')+' +'
  const dim=i=>bins[i][0]>to||bins[i][1]<from?'faint':''
  const heads=bins.map(([a,b],i)=>'<th scope="col" class="'+dim(i)+'"><button data-period="'+i+'" title="'+span(a,b)+'">'+fmt(a)+'<br>'+fmt(b)+'</button></th>').join('')
  let body=chosen.map(row=>{
   const name=esc(title(row.code)),active=id===row.code
   return '<tr class="'+(active?'active':'')+'"><th scope="row"><button title="'+name+'" data-row="'+row.code+'" aria-pressed="'+active+'">'+name+'</button></th>'+row.v.map((n,i)=>{
    const tip=name+' · '+span(...bins[i])+' · '+nice(n)
    return '<td class="'+dim(i)+'">'+(n?'<button title="'+tip+'" aria-label="'+tip+'" data-cell="'+row.code+'" data-period="'+i+'" style="'+colour(n,high)+'">'+nice(n)+'</button>':'<i></i>')+'</td>'
   }).join('')+'<td class="sum">'+nice(row.n)+'</td></tr>'
  }).join('')
  mat.innerHTML=chosen.length?'<table><thead><tr><th>'+esc(axes[ax])+'</th>'+heads+'<th class="sum">'+t('Fenster','Window')+'</th></tr></thead><tbody>'+body+'</tbody></table>':'<p>'+t('Keine Gruppen in dieser Auswahl belegt.','No documented groups in this selection.')+'</p>'
  const key=[cases,top,fld,id,ax,idx(from),idx(to)].join('/')
  if(key!==viewportKey&&chosen.length&&mat.scrollWidth>mat.clientWidth){
   const active=chosen.find(r=>r.code===id)
   const seen=active?[active]:chosen
   let j=bins.findIndex(([a,b],i)=>b>=from&&a<=to&&seen.some(row=>row.v[i]))
   if(j===-1)j=idx(from)
   const th=mat.querySelectorAll('thead th')
   mat.scrollLeft=Math.max(0,th[j+1].offsetLeft-th[0].offsetWidth-6)
  }
  viewportKey=key
 }
 function catalog(){
  const q=norm($('#find64').value.trim())
  const filtered=q?items.filter(x=>norm([x.title,x.place,api.get(x.r,'a'),x.r.names?.join(' '),x.r.o,api.get(x.r,'named'),x.r.affwho,api.get(x.r,'aff'),pick(x.r.affmulti),api.get(x.r,'m'),api.get(x.r,'c'),api.get(x.r,'s'),x.r.lit68?.citation,(x.r.lit71||x.r.lit70)?.map(b=>b.citation+' '+b.page).join(' '),(x.r.case68||x.r.case66||x.r.case67)?pick(x.r.note):'',x.id].join(' ')).includes(q)):items
  const p=tot?Math.round(items.length*1000/tot)/10:0
  $('#sub64').textContent=span(from,to)+'  ·  '+nice(items.length)+' / '+nice(tot)+(tot?'  ·  '+nice(p)+' %':'')
  $('#chosen64').textContent=id?title(id):reviewLabel(cases)|| (cases==='344'?t('344 Hinweise auf Beteiligte','344 contributor records'):cases==='757'?t('757 Literaturfälle','757 bibliography records'):cases==='6113'?t('6.113 weitere Werke','6,113 other works'):cases?t(cases+' Einzelprüfungen',cases+' individual reviews'):t('Alle Zuordnungen','All records'))
  $('#hits64').textContent=q?t('Suche in der Liste · ','List search · ')+nice(filtered.length)+' / '+nice(items.length):''
  $('#more64').hidden=max>=filtered.length
  $('#list64').innerHTML=filtered.slice(0,max).map(x=>{
   const when=!x.y?t('Datierung offen','Date uncertain'):span(x.first,x.last)
   const brief=[...new Set([api.get(x.r,'m'),api.get(x.r,'named'),api.get(x.r,'c')].filter(Boolean))].join(' · ')||((x.r.case68||x.r.case66||x.r.case67)?missing:api.get(x.r,'a')||missing)
   return '<details data-id="'+esc(x.id)+'"><summary><span>'+esc(when)+'</span><div><b>'+esc(x.title)+'</b><small>'+esc(cats[x.field])+' · '+esc(x.place)+(x.peak?t(' · Spitze der Zeit',' · Highlight'):'')+'</small></div><em>'+esc(brief)+'</em></summary><div class="more-proof"></div></details>'
  }).join('')||'<p>'+t('Keine passenden Werke. Ändere das Zeitfenster oder die Auswahl.','No matching works. Change the time window or selection.')+'</p>'
 }
 $('#list64').addEventListener('toggle',e=>{
  const d=e.target;if(!d.open||!d.dataset.id)return
  const box=d.querySelector('.more-proof')
  if(!box.children.length)box.innerHTML=api.detail(d.dataset.id)+'<a href="'+base+(cases?'?pruefung='+cases+'&amp;objekt=':'?objekt=')+encodeURIComponent(d.dataset.id)+'">'+t('Werk im Atlas öffnen','Open work in atlas')+' ↗</a>'
 },true)
 function draw(all=false,reset=true){
  if(reset){max=18;$('#find64').value=''}
  if(all)distribution()
  updateControls();windowed();matrix();catalog();links()
 }
 function toggle(k){id=id===k?'':k;draw()}
 axis.onchange=()=>{ax=axis.value;id='';more=false;draw(true)}
 group.onchange=()=>{id=group.value;draw()}
 field.onchange=()=>{fld=field.value;draw(true)}
 for(let [selector,value] of [['#all64',false],['#top64',true]])$(selector).onclick=()=>{top=value;draw(true)}
 $('#reset64').onclick=()=>{from=-20000;to=2000;fld=id='';cases='';top=more=false;ax='c';draw(true)}
 $('#review66').onclick=()=>{cases=cases?'':'344';fld=id='';from=-20000;to=2000;top=more=false;ax=cases?'stand':'c';draw(true)}
 $('#open64').onclick=()=>toggle(ax==='stand'?'open':'offen')
 $('#expand64').onclick=()=>{more=!more;matrix()}
 $('#find64').oninput=()=>{max=18;catalog()}
 $('#more64').onclick=()=>{max+=36;catalog()}
 mat.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.row)return toggle(b.dataset.row)
  if(b.dataset.cell)id=b.dataset.cell
  const [a,z]=bins[+b.dataset.period]
  if(a===from&&z===to&&!b.dataset.cell){from=-20000;to=2000}else{from=a;to=z}
  draw()
 }
 let raf
 function drag(side,n){
  if(side==='left')from=Math.min(n,to);else to=Math.max(n,from)
  cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>draw(false,false))
 }
 for(const s of ['left','right']){
  const range=$('#'+s+'64')
  range.oninput=()=>drag(s,at(+range.value))
  range.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault();const step=e.key==='ArrowRight'||e.key==='ArrowUp'?1:-1
   const y=(s==='left'?from:to)+step;drag(s,clamp(y||step,-20000,2000))
  }
  const input=$(s==='left'?'#from64':'#to64')
  input.onchange=()=>drag(s,safe(input.value,s==='left'?from:to))
 }
 $('#track64').onclick=e=>{if(e.target.tagName==='INPUT')return;const box=e.currentTarget.getBoundingClientRect(),x=clamp(18000*(e.clientX-box.left)/box.width,0,18000);drag(Math.abs(x-coord(from))<Math.abs(x-coord(to))?'left':'right',at(x))}
 $('#load64').hidden=true;$('#content64').hidden=false;draw(true)
}
start().catch(e=>{console.error(e);$('#load64').hidden=false;$('#load64').textContent=t('Laden fehlgeschlagen. Bitte die Seite erneut öffnen.','Loading failed. Please reload.')})
