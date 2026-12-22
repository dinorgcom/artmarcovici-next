import {fmt,esc,span,date,point,art,icon,external} from './shared.js'

// Each axis has a catalogue finding, or one of three explicit reasons for a missing comparison.
const axis={t:'Technique',g:'Design'}
const names={o:'Original title',b:'Title',m:'Material and technique',s:'Met subject keyword',n:'Object name',c:'Technique',d:'Description',u:'Object type'}
const missing={n:'No specific feature recorded for comparison.',z:'Similar works overlap in date. None is clearly earlier.',e:'No earlier work with this feature found in the original category.'}
export const trailModes=['spuren29','technik29','form29','beide29','kombi29','weit29','ohne29','vorlage29','studien29','beispiele29']
const keys=['t','g']
const site='https://biest.com/kulturatlas/en?'
export function connectTrails(entries,find,data){
 for(const x of entries){
  const row=data[x.id]
  if(!row)continue
  const trail={rows:[],note:row.note,noteKey:row.noteKey}
  for(const k of keys){
   const rec=row[k]
   if(!Array.isArray(rec)){trail[k]=null;trail[k+'Why']=missing[rec];continue}
   const [id,label,field,sample,otherField,otherSample,n]=rec,y=find(id)
   if(!y||y.to>=x.from||(y.g29??y.g)!==(x.g29??x.g))throw Error('Date comparison error '+x.id)
   const r={k,label,field,sample,otherField,otherSample,n,y,min:x.from-y.to,max:x.to-y.from}
   trail.rows.push(r);trail[k]=r
  }
  trail.rows.sort((a,b)=>b.min-a.min)
  trail.first=trail[trail.noteKey]||trail.rows[0]
  trail.long=trail.rows.some(r=>r.min>=1000)
  x.trail=trail
 }
}
export function fitsTrail(x,key){
 const t=x.trail
 if(!t)return false
 switch(key){
  case 'studien29':return true
  case 'spuren29':return !!t.first
  case 'technik29':return !!t.t
  case 'form29':return !!t.g
  case 'beide29':return !!(t.t&&t.g)
  case 'kombi29':return !!t.t&&t.t.y===t.g?.y
  case 'weit29':return t.long
  case 'ohne29':return !t.first
  case 'vorlage29':return !!x.model
  case 'beispiele29':return !!t.note
  default:return false
 }
}
export const focusTrail=(x,k)=>k==='technik29'?x.trail?.t:k==='form29'?x.trail?.g:k==='weit29'?x.trail?.rows[0]:x.trail?.first
const period=r=>fmt(r.min)+(r.min===r.max?'':'–'+fmt(r.max))+(r.max===1?' year':' years')
export function shortTrail(r){
 return {key:'Earlier '+axis[r.k].toLowerCase(),label:r.label+' · '+point(r.y),when:date(r.y),gap:period(r)}
}
const proof=(f,s)=>names[f]+' · “'+s+'”'
const compare=(i,j)=>site+'ansicht=vergleich&thema=werke&a='+i+'&b='+j
const statement='The dates refer to the works. They establish neither borrowing nor priority of invention.'
export function detailTrail(x){
 const t=x.trail
 if(!t)return ''
 const part=k=>{
  const r=t[k]
  if(!r)return '<small class="trace-no"><b>'+axis[k]+'</b> · '+esc(t[k+'Why'])+'</small>'
  const {y}=r
  return `<article class="preceding trail-hit" data-axis="${k}">
   <strong>${axis[k]} · ${esc(r.label)}</strong>
   <div><button data-related="${y.id}">${art(y)}<span><b>${esc(y.title)}</b><small>${date(y)} · ${esc(point(y))}</small></span></button>
   <button class="match-btn" data-duo="${x.id}" data-with="${y.id}" aria-label="${esc('Compare '+axis[k].toLowerCase()+' with '+y.title)}">${icon('scale',18)}<span>Compare</span></button></div>
   <small>${period(r)} earlier · ${fmt(r.n)} ${r.n===1?'earlier match':'earlier matches'} in the original category</small>
   <details><summary>View catalogue evidence</summary><p>${external(x.ref,'This work')} · ${esc(proof(r.field,r.sample))}</p><p>${external(y.ref,'Earlier work')} · ${esc(proof(r.otherField,r.otherSample))}</p></details>
  </article>`
 }
 return `<section class="trail-block"><h4>Technique and design over time</h4>
  ${t.note?'<p>'+esc(t.note)+'</p>':''}
  ${keys.filter(k=>t[k]).map(part).join('')}${keys.filter(k=>!t[k]).map(part).join('')}
  <small>${t.first?'Automated catalogue comparison by original category. '+statement:'The automated comparison covers selected features only. A missing match does not imply innovation.'}${x.model?' The model cited by the museum is listed separately.':''}</small></section>`
}
export function pairedTrail(pair){
 const x=pair.find((a,i)=>a.trail?.rows.some(r=>r.y===pair[1-i]))
 if(!x)return ''
 const links=x.trail.rows.filter(r=>pair.includes(r.y))
 return links.map(r=>`<div class="duo-visual duo-trail"><b>${axis[r.k]} · ${esc(r.label)} · ${period(r)} apart</b>${x.trail.note&&x.trail.noteKey===r.k?'<p>'+esc(x.trail.note)+'</p>':''}
 <div>${pair.map(a=>`<span>${external(a.ref,(a===x?'Later':'Earlier')+' work')}<br>${esc(a===x?proof(r.field,r.sample):proof(r.otherField,r.otherSample))}</span>`).join('')}</div>
 <small>${statement}</small></div>`).join('')
}
export const trailFields=['Comparison of partial assessments',...keys.flatMap(k=>['Finding','Earlier work · ID','Earlier work · title','Earlier date','Minimum interval','Maximum interval','Catalogue evidence for this work','Earlier catalogue evidence','Earlier source','Open comparison','Number of earlier matches'].map(label=>axis[k]+' · '+label)),'Comment on the pair']
export function trailColumns(x){
 const t=x.trail
 if(!t)return trailFields.map(()=>'')
 return [t.first?'Earlier feature':'No clear earlier feature',...keys.flatMap(k=>{
  const r=t[k]
  if(!r)return [t[k+'Why'],...Array(10).fill('')]
  const {y}=r
  return [r.label,y.id,y.title,span(y.start,y.end),r.min,r.max,proof(r.field,r.sample),proof(r.otherField,r.otherSample),y.ref,compare(x.id,y.id),r.n]
 }),t.note||'']
}
export function trailGroups(rows){
 const note='The filter applies to the later work. The earlier example may fall outside the period. '
 const definitions={
  spuren29:['Earlier examples',note+'Each work reviewed at the time counts once. Click the older image to open both works.'],
  technik29:['Technique',note+'This includes explicit combinations of medium and support. The technique may apply to only part of the work.'],
  form29:['Design',note+'The catalogues describe the same shape, format or motif.'],
  beide29:['Both fields',note+'The evidence may come from different works. Choose “Both features in one work” to find a single precedent. Open the later work to see both comparisons.'],
  kombi29:['Both features in one work',note+'The same earlier piece shows both the technique and the design. “Compare” displays both findings side by side.'],
  weit29:['At least 1,000 years',note+'In at least one field, the shortest possible interval is 1,000 years or more.'],
  ohne29:['No earlier match','No clearly earlier work in this field matched the specific feature. Other comparisons, such as genre or model, remain available separately.'],
  vorlage29:['With a dated model','These partial assessments cover reproductions and facsimiles. The model cited in the museum catalogue has its own date.'],
  studien29:['All works reviewed at the time','The systematic catalogue comparison looks for earlier techniques, forms and motifs in the original category. '+statement],
  beispiele29:['Pairs studied in depth','We also checked the sources for both works. '+statement]
 }
 return Object.fromEntries(trailModes.map(k=>[k,[definitions[k][0],rows.filter(x=>fitsTrail(x,k)),definitions[k][1]]]))
}
export function trailIntro(rows){
 const count=k=>fmt(rows.filter(x=>fitsTrail(x,k)).length)
 const link=(k,s)=>'<a href="?bestand='+k+'&amp;ansicht=chronik">'+count(k)+' '+s+'</a>'
 return `<section class="m-row" id="spuren"><h3>Technique and design</h3><div class="how">
 <p>For ${link('studien29','earlier partial assessments')} we looked for earlier examples in the original category. ${link('spuren29','works')} have at least one match. For ${link('technik29','works')} the match concerns a technique or a combination of medium and support, and for ${link('form29','works')} a shape, format or motif. ${link('beide29','works')} count in both groups. For ${link('kombi29','of these works')} both features point to the same earlier piece.</p>
 <p>On the map, “Technique &amp; form” opens the list for the selected period. The filter applies to the later work. The date range of the older example must end before the earliest date of the later one. For ${link('weit29','works')} the gap is at least 1,000 years. The calculation skips year zero and preserves uncertainty in catalogue dates.</p>
 <p>The <a href="?ansicht=vergleich&amp;thema=werke&amp;a=met-309326&amp;b=met-309508">two vessels from Peru</a> both have a stirrup spout. A similar feature proves neither a direct model nor the transmission of a technique. ${link('vorlage29','reproductions and facsimiles')} with dated models are also available separately.</p>
 <p>The AI-assisted search uses titles, material and technique descriptions and subject keywords. Luna and Claude Opus 5.6 developed the search rules. Astra 6.3 checked and extended them and reviewed samples. Automated checks verified catalogue references and dates for all pairs. Only for the ${link('beispiele29','pairs studied in depth')} did we also review the selection described here individually.</p>
 <p>Specific features and additional similarities take priority. For general techniques such as glazing, we also consider the material group. All else being equal, we prefer the example whose date range ends first. We selected each pair studied in depth individually. This search does not trace global origins. The ${link('ohne29','works')} without matches may reflect gaps in the collection or descriptions. The basic comparison also includes matches by genre and material. You can view the <a href="?bestand=datum29&amp;ansicht=chronik">corrected dates</a> directly.</p>
 </div></section>`
}