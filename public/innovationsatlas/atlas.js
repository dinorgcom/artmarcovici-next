'use strict';
const $=i=>document.getElementById(i), D=JSON.parse($('data').textContent), en=+(document.documentElement.lang==='en'), lang=en?'en-US':'de-DE';
const t=(a,b)=>en?b:a, put=(k,s)=>$(k).innerHTML=s, txt=(k,s)=>$(k).textContent=s,
 esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
 n=(v,d=0)=>v.toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'}),
 pct=v=>!Number.isFinite(v)?'–':v>0&&v<.0005?t('<0,1 %','<0.1%'):n(100*v,1)+t(' %','%'),
 diff=v=>(v>.000499?'+':'')+n(Math.abs(v)<.0005?0:100*v,1)+t(' Pp.',' pp'),
 icon=k=>'<svg width="17" height="17" aria-hidden="true"><use href="/kulturatlas/static/icons.svg#i-'+k+'"></use></svg>',
 country=t('Länder & Gebiete','Countries & areas'),broad=t('Regionen','Regions'),
 S={
 art:[t('Spitzenwerke','Cultural works'),t('Werke','Works'),t('Entstehungsort','Place of creation'),t('/kulturatlas/personen.html','/kulturatlas/en/personen.html'),-20000,2000],
 hist:[t('Historische Register','Historical registers'),t('Nennungen','Mentions'),t('Ortsangabe im Register','Registered location'),'/erfinder/weltkarte',1416,1975],
 us:[t('US-Patente','US patents'),t('Patentanteile','Patent credits'),t('Patentanschrift','Patent address'),'/erfinder/konzentration',1976,2024],
 pub:[t('Internationale Patentstichprobe','International patent sample'),t('Nennungen','Mentions'),t('Länderangabe im Erfinderfeld','Country in inventor field'),'/erfinder/weltkarte?quelle=publikationen',1960,2025],
 sci:[t('Wissenschaftszitate','Research citations'),t('Zitate','Citations'),t('Land der Einrichtung','Institution country'),'https://elsevier.digitalcommonsdata.com/datasets/btchxktzyw/9',2025,2025]
 };
const query=new URLSearchParams(location.search);
let s=Object.hasOwn(S,query.get('quelle'))?query.get('quelle'):'us',level=query.get('ebene')==='region'?1:0,
 full=(query.get('zeit')==='gesamt'||(!query.has('zeit')&&s==='us'))&&s!=='sci',i=/^\d+$/.test(query.get('zeit')||'')?+query.get('zeit'):17,
 current,selected='',timer=null,historySource=s;
const stops=k=>Object.keys(D.series[k]).map(Number).filter(x=>x>=0).sort((a,b)=>a-b);
function fitSource(){
 const valid=stops(s);
 i=Math.min(Math.max(i,valid[0]),valid.at(-1));if(!valid.includes(i))i=valid[0];
 if(s==='sci')full=false
}
fitSource();
const period=(k,j)=>{
 let a=S[k][4],b=S[k][5];if(j!==-1){a=Math.max(a,D.periods[j][0]);b=Math.min(b,D.periods[j][1])}
 const yr=x=>Math.abs(x)>=10000?n(Math.abs(x)):String(Math.abs(x));
 if(a<0&&b>0)return yr(a)+t(' v. Chr. bis ',' BCE to ')+yr(b);
 return (a===b?'':yr(a)+'–')+yr(b)+(b<0?t(' v. Chr.',' BCE'):'')
};
function place(c){return (level?D.regions:D.cc)[c][en]}
function metrics(k,j,l=level){
 const r=D.series[k][j][l], rows=Object.entries(r.z).map(([id,[v,m,top]])=>({id,v,m,top})).filter(x=>x.v>0);
 const total=rows.reduce((s,x)=>s+x.v,0),matched=rows.reduce((s,x)=>s+x.m,0);
 rows.sort((a,b)=>b.v-a.v||a.id.localeCompare(b.id));
 const three=rows.slice(0,3).reduce((s,x)=>s+x.v,0)/total;
 const mRows=rows.filter(x=>x.m>0).sort((a,b)=>b.m-a.m||a.id.localeCompare(b.id));
 const th=mRows[2]?.m||0;
 const num=mRows.filter(x=>x.m>th).length,tied=mRows.filter(x=>x.m===th).length;
 const frac=tied?(3-num)/tied:0;
 const area=mRows.slice(0,3).reduce((s,x)=>s+x.m,0)/matched;
 const people=mRows.reduce((s,x)=>s+x.top,0)/matched;
 const both=mRows.reduce((s,x)=>s+x.top*(x.m>th?1:x.m===th?frac:0),0)/matched;
 return {rows,three,mRows,area,people,both,expect:area*people,delta:both-area*people,total,matched,all:r.all,n:r.n,h:r.h};
}
function sync(){
 const q=new URLSearchParams({quelle:s,zeit:full?'gesamt':String(i),ebene:level?'region':'land'});
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+'?'+q);
 $('lang').href=(en?'/innovationsatlas':'/innovationsatlas/en')+'?'+q
}
function changePeriod(x){
 i=Math.min(18,Math.max(0,x));full=false;
 if(!D.series[s][i])s=i<15?'art':i<18?'us':'sci';
 historySource=s;render()
}
function choose(k,j,focus){
 s=k;full=j===-1&&s!=='sci';i=j===-1?stops(k).at(-1):j;fitSource();historySource=k;render();
 if(focus)$('explore').scrollIntoView({block:'start'})
}
function player(on){
 if(timer){clearInterval(timer);timer=null}
 if(on){
  if(i===18||full)changePeriod(0);
  timer=setInterval(()=>{changePeriod(i+1);if(i===18)player(false)},2500)
 }
 put('play',icon(on?'player-pause-filled':'player-play-filled')+t(on?'Pause':'Abspielen',on?'Pause':'Play'));
 $('play').setAttribute('aria-pressed',String(on))
}
function timeUI(){
 $('slide').value=i;$('slide').setAttribute('aria-valuetext',period(s,full?-1:i));
 $('slide').style.setProperty('--pos',i/18*100+'%');$('slide').classList.toggle('whole',full);$('slide').style.setProperty('--from',stops(s)[0]/18*100+'%');$('slide').style.setProperty('--to',stops(s).at(-1)/18*100+'%');
 $('prev').disabled=!full&&i===0;$('next').disabled=!full&&i===18;
 txt('period',period(s,full?-1:i));$('period').classList.toggle('long',$('period').textContent.length>12);
 $('source').value=s;$('whole').disabled=s==='sci';$('whole').setAttribute('aria-pressed',String(full));
 for(let b of document.querySelectorAll('[data-l]'))b.setAttribute('aria-pressed',String(+b.dataset.l===level));
 let note=t('Gleich breite Schritte zeigen unterschiedlich lange Zeitfenster. Beim Wechsel der Epoche folgt die Quelle dem verfügbaren Bestand.','Equal steps cover different lengths of time. The source follows available records as you move.');
 if(full)note=t('Die rote Strecke zeigt den Zeitraum der Quelle. Ziehe den Regler für eine einzelne Epoche oder starte die Zeitreise ab 20.000 v. Chr.','The red line marks the source period. Drag the slider for a single period or play the timeline from 20,000 BCE.');
 txt('note',note)
}
const paths=[...document.querySelectorAll('[data-cc]')],ccToArea=c=>level?D.region[c]:c;
function paint(){
 const vals=new Map(current.rows.map(x=>[x.id,x.v/current.total]));
 for(const p of paths){
  const key=ccToArea(p.dataset.cc),v=vals.get(key);
  p.setAttribute('class','land v'+(!v?0:v<.01?1:v<.05?2:v<.15?3:v<.3?4:5)+(selected&&selected===key?' selected':''));
  if(v)p.dataset.area=key;else delete p.dataset.area
 }
 $('world').setAttribute('aria-label',S[s][0]+' · '+period(s,full?-1:i)+' · '+current.rows.slice(0,3).map(x=>place(x.id)+' '+pct(x.v/current.total)).join(', '));
 $('tip').hidden=true
}
function hint(ev){
 const k=ev.target.dataset.area,row=k&&current.rows.find(x=>x.id===k),tip=$('tip');
 if(!row){tip.hidden=true;return}
 const rect=$('paper').getBoundingClientRect();tip.hidden=false;
 tip.textContent=place(k)+' · '+pct(row.v/current.total)+' · '+n(row.v,s==='us'?1:0);
 tip.style.top=Math.max(ev.clientY-rect.top-46,0)+'px';tip.style.left=Math.max(0,Math.min(ev.clientX-rect.left+6,rect.width-tip.offsetWidth))+'px'
}
function bar(x,index,wide){
 const share=x.v/current.total;
 return '<button class="row" data-pick="'+x.id+'" aria-pressed="'+(x.id===selected)+'"><span class="index">'+(index+1)+'</span><span class="place">'+esc(place(x.id))+'</span>'+(wide?'<span class="amount">'+n(x.v,s==='us'?1:0)+'</span>':'')+'<b>'+esc(pct(share))+'</b><i style="--v:'+(100*share)+'%"></i></button>'
}
function options(){
 const f=$('filter').value.toLowerCase().trim();
 put('areas',current.rows.map((x,j)=>!f||place(x.id).toLowerCase().includes(f)||x.id.toLowerCase()===f?bar(x,j,true):'').join('')||t('Kein Treffer.','No match.'))
}
function pick(k){
 selected=k===selected?'':k;$('chosen').hidden=!selected;
 if(selected){
  const x=current.rows.find(x=>x.id===k);
  let txt=n(x.v,s==='us'?1:0)+' '+unit(x.v)+' · '+pct(x.v/current.total)+t(' der verorteten Beiträge',' of located contributions');
  if(x.m>0&&current.n>=10)txt+=t('. Auf die führenden 10 % der Personen dieser gesamten Auswahl entfallen hier ','. The leading 10% of people across this selection account for ')+pct(x.top/x.m)+t(' der personell zugeordneten Anteile.',' of this area’s individually credited contributions.');
  put('chosen','<strong>'+esc(place(k))+'</strong><span>'+esc(txt)+'</span><button aria-label="'+t('Auswahl schließen','Clear selection')+'" id="clear">'+icon('x')+'</button>')
 }
 paint();put('ranks',current.rows.slice(0,5).map((x,i)=>bar(x,i,false)).join(''))
}
function unit(v,dative=false){
 if(en)return v===1?({art:'work',hist:'mention',us:'patent credit',pub:'mention',sci:'citation'})[s]:S[s][1].toLowerCase();
 if(v===1)return ({art:'Werk',hist:'Nennung',us:'Patentanteil',pub:'Nennung',sci:'Zitat'})[s];
 return S[s][1]+(dative&&!S[s][1].endsWith('n')?'n':'')
}
function mapView(){
 const a=current,pr=period(s,full?-1:i);
 txt('edition',S[s][0]+' · '+pr);
 $('origin').href=S[s][3]+(s==='hist'?'?jahr='+Math.min(S[s][5],full?1975:D.periods[i][1]):s==='pub'?'&jahr='+(full?2025:D.periods[i][1]):'');
 txt('origin',t('Zur Quelle ↗','View source ↗'));
 txt('firstLabel',t('Anteil der Top 3','Top three share')+' · '+(level?broad:country));
 txt('lead',pct(a.three));
 txt('leadText',n(a.total)+' '+unit(a.total)+' in '+a.rows.length+(a.rows.length===1?(level?t(' Region',' region'):t(' Gebiet',' area')):level?t(' Regionen',' regions'):t(' Gebieten',' areas')));
 txt('allareas',a.rows.length===1?t('Eintrag ansehen ↗','View entry ↗'):t('Alle ','View all ')+a.rows.length+(level?t(' Regionen',' regions'):t(' Gebiete',' areas'))+' ↗');
 selected='';pick('');
 let warning='';
 if(s==='hist')warning=t(' Wechselnde Register, teils mit Rechteinhabern.',' Register coverage varies and includes some rights holders.');
 if(s==='pub')warning=t(' Viele Ortslücken. 2025 ist unvollständig.',' Locations are often missing. 2025 is incomplete.');
 if(s==='us')warning=t(' Das US-Patentamt bildet seinen Heimatmarkt besonders stark ab.',' US grants with inventors worldwide.');
 if(s==='art')warning=t(' Auswahl und Überlieferung beeinflussen die Rangfolge.',' Selection and preservation affect rankings.');
 if(s==='sci')warning=t(' Nur Profile der Scopus-Auswahlliste.',' Selected Scopus profiles only.');
 if(a.total<30||a.rows.length<4)warning+=t(' Sehr kleine Auswahl.',' Very small sample.');
 txt('coverage',S[s][2]+' · '+n(a.total)+t(' von ',' of ')+n(a.all)+' '+unit(a.all,true)+t(' verortet',' located')+' ('+pct(a.total/a.all)+').'+warning)
}
function joint(){
 const a=current;
 const available=a.n>=10&&a.mRows.length>3;
 const h='<h3>'+esc(S[s][0])+' · '+esc(period(s,full?-1:i))+'</h3>';
 const base=n(a.matched)+t(' von ',' of ')+n(a.total)+' '+unit(a.total,true)+t(' mit Orts- und Personenzuordnung.',' with location and individual credit.');
 if(!available){
  put('joint','<div class="blank">'+h+'<p>'+(a.n===null?t('In dieser Reihe lassen sich wiederholte Nennungen keiner beständigen Personenkennung zuordnen. Wir zeigen nur die räumliche Verteilung.','This series has no stable personal IDs for repeat mentions. Only geographical distribution is shown.'):base+' '+t('Für einen Vergleich brauchen wir mindestens zehn Personen in mehr als drei Gebieten.','This comparison requires at least ten people in more than three areas.'))+'</p></div>');return
 }
 const row=(name,v,exp)=>'<div class="jrow"><div><span>'+name+'</span><b>'+esc(pct(v))+'</b></div><div class="rail"><i style="width:'+v*100+'%"></i>'+(exp?'<em style="left:'+exp*100+'%"></em>':'')+'</div></div>';
 const names=a.mRows.slice(0,3).map(x=>esc(place(x.id))).join(' · ');
 const tie=a.mRows[2].m===a.mRows[3]?.m;
 const headline=t('Die drei führenden Gebiete','Three leading areas');
 put('joint','<div class="jointL">'+h+'<p>'+base+' '+n(a.n)+t(' Personen oder Kennungen.',' people or IDs.')+'</p>'+
 row(t('Produktivste 10 %','Most prolific 10%'),a.people)+row(headline,a.area)+row(t('Beide zugleich','Both together'),a.both,a.expect)+
 '<p class="baseline">'+t('Strich bei rechnerischer Unabhängigkeit','Line at statistical independence')+' · '+pct(a.expect)+'</p></div>'+
 '<div class="jointR"><p class="kicker">'+t('Abstand zum Vergleichswert','Difference from reference')+'</p><strong>'+diff(a.delta)+'</strong><p>'+
 t('Gemeinsam erreichen die beiden Gruppen ','The two groups overlap on ')+pct(a.both)+t(' der zugeordneten Anteile. Bei unabhängiger Verteilung wären es ',' of the credited total. Under independence the overlap would be ')+pct(a.expect)+'.</p><p class="names">'+names+(tie?t(' · Gleichstand',' · Tied ranks'):'')+'</p>'+
 (a.n<100||a.matched<50?'<p>'+t('Kleine Fallzahl. Einzelne Werke können das Ergebnis stark verändern.','Small sample. Single works can shift the result substantially.')+'</p>':'')+'</div>')
}
function cross(){
 put('cross',['art','us','sci'].map(k=>{
  const j=k==='sci'?18:-1,a=metrics(k,j);
  return '<tr><td><button class="under" data-src="'+k+'" data-j="'+j+'">'+S[k][0]+' ↗</button><small>'+period(k,j)+'</small></td><td>'+n(a.n)+'</td>'+[a.people,a.area,a.both,a.expect].map(v=>'<td>'+pct(v)+'</td>').join('')+'<td><b>'+diff(a.delta)+'</b></td></tr>'
 }).join(''))
}
function sequence(){
 put('choices',Object.keys(S).map(k=>'<button data-rows="'+k+'" aria-pressed="'+(k===historySource)+'">'+S[k][0]+'</button>').join(''));
 const k=historySource;
 put('history',stops(k).map(j=>{
  const a=metrics(k,j);
  return '<button class="era" data-src="'+k+'" data-j="'+j+'" aria-pressed="'+(k===s&&i===j&&!full)+'"><span>'+period(k,j)+'</span><span>'+a.rows.slice(0,3).map(x=>esc(place(x.id))).join(' · ')+'</span><i><em style="width:'+100*a.three+'%"></em></i><b>'+pct(a.three)+'</b>'+icon('arrow-up-right')+'</button>'
 }).join(''))
}
function render(){
 current=metrics(s,full?-1:i);timeUI();mapView();joint();cross();sequence();sync()
}
function sheet(){
 const head=[t('Quelle','Source'),t('Zeitraum','Period'),level?broad:country,t('Einheit','Unit'),t('Insgesamt','Total'),t('Verortet','Located'),t('Im Gebiet','In area'),t('Anteil (%)','Share (%)'),t('Mit beiden Angaben im Gebiet','With both in area'),t('Davon führende 10 % der Auswahl','From leading 10% of selection')];
 const rows=current.rows.map(x=>[S[s][0],period(s,full?-1:i),place(x.id),S[s][1],current.all,current.total,x.v,100*x.v/current.total,current.n===null?'':x.m,current.n>=10?x.top:'']);
 return [head,...rows].map(r=>r.map(v=>'"'+(typeof v==='number'?v.toFixed(7).replace('.',en?'.':','):v.replaceAll('"','""'))+'"').join(en?',':';')).join('\r\n')
}
function init(){
 put('source',Object.entries(S).map(([k,a])=>'<option value="'+k+'">'+a[0]+' · '+period(k,-1)+'</option>').join(''));
 put('ticks',[[0,t('20.000 v. Chr.','20,000 BCE')],[3,'1'],[6,'1401'],[9,'1901'],[12,'1976'],[15,'2001'],[18,'2025']].map(([j,l])=>'<button data-time="'+j+'" style="left:'+j/18*100+'%">'+l+'</button>').join(''));
 $('slide').oninput=()=>{player(false);changePeriod(+$('slide').value)};
 $('next').onclick=()=>{player(false);changePeriod(full?stops(s)[0]:i+1)};
 $('prev').onclick=()=>{player(false);changePeriod(full?stops(s).at(-1):i-1)};
 $('whole').onclick=()=>{player(false);full=!full;render()};
 $('play').onclick=()=>player(!timer);
 $('source').onchange=()=>{player(false);s=$('source').value;historySource=s;fitSource();render()};
 $('world').onpointermove=hint;$('world').onpointerleave=()=>$('tip').hidden=true;
 $('allareas').onclick=()=>{player(false);txt('listhead',S[s][0]+' · '+period(s,full?-1:i));$('filter').value='';options();$('areas').scrollTop=0;$('list').showModal();$('filter').focus()};
 $('filter').oninput=options;$('close').onclick=()=>$('list').close();
 $('download').onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\uFEFF',sheet()],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='innovation-'+s+'-'+(full?'all':i)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 document.addEventListener('click',ev=>{
  const node=ev.target.closest('button,[data-area]');if(!node)return;const d=node.dataset;
  if(d.l!=null){level=+d.l;render()}
  if(d.area||d.pick){player(false);if($('list').open)$('list').close();pick(d.area||d.pick)}
  if(node.id==='clear')pick('');
  if(d.time!=null){player(false);changePeriod(+d.time)}
  if(d.src){player(false);choose(d.src,+d.j,true)}
  if(d.rows){player(false);historySource=d.rows;sequence()}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)player(false)});
 player(false);render()
}
init();
