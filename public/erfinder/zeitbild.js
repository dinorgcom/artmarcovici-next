import {load, spelling, nameSeries} from "./namensvergleich.js?v=zeit2";

const el = id => document.getElementById("time-" + id);
const canvas = el("view"), ctx = canvas.getContext("2d");
const nf = new Intl.NumberFormat("de-DE", {maximumFractionDigits:2});
const n = v => v == null ? "–" : nf.format(v);
const factorFormat = new Intl.NumberFormat("de-DE", {minimumFractionDigits:2,maximumFractionDigits:2});
const factor = v => v == null ? "–" : (v>0 && v<.01 ? "< 0,01" : factorFormat.format(v))+"×";
const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
function scale(f){
  const log = clamp(Math.log2(Math.max(1/64,f)), -6,6);
  return Math.sign(log)*Math.log1p(Math.abs(log))/Math.log(7);
}
function color(f) {
  if (f == null) return "#252322";
  const t = scale(f), rgb = t<0 ? [70,132,188] : [250,193,97];
  return "rgb("+[66,63,57].map((x,i)=>Math.round(x+Math.abs(t)*(rgb[i]-x))).join(",")+")";
}
let data, index, years=[], rows=[], selected=0, year=2020, depth=false, points=[], seq=0, drag;
const examples = el("names").value;
const irish = "Murphy, Kelly, Burke, McCarthy, Ryan, O'Brien, Walsh, Doyle, Kennedy, Fitzgerald";
const ref = () => el("ref").value;
const ma = () => ref()==="ma";
const groupView = () => el("set").value==="groups";
function reference(y) {
  if(ma())return y===1940||y===1950 ? "Abschrift Massachusetts "+y : "Massachusetts, zwischen 1940 und 1950 geschätzt";
  if(ref()==="constant")return "Fester US-Census 2000 für alle Jahre";
  if(y<1990)return "Feste US-Stichprobe 1990";
  if(y===1990)return "Gerundete US-Stichprobe 1990";
  if(y>2020)return "Fester US-Census 2020";
  if(y%10===0)return "US-Census "+y;
  const from=y-y%10;
  return "Zwischen "+from+" und "+(from+10)+" geschätzt";
}
function population(a,y) {
  const anchors = ma() ? [[1940,a[4]],[1950,a[5]]] : [[1990,a[0]],[2000,a[1]],[2010,a[2]],[2020,a[3]]];
  if(ref()==="constant")return a[1]||null;
  if(y<=anchors[0][0])return anchors[0][1]||null;
  if(y>=anchors.at(-1)[0])return anchors.at(-1)[1]||null;
  const i=anchors.findIndex(pair=>pair[0]>=y);
  if(anchors[i][0]===y)return anchors[i][1]||null;
  const [start,left]=anchors[i-1], [end,right]=anchors[i];
  return left && right ? left+(right-left)*(y-start)/(end-start) : null;
}
async function extra(name) {
  if(data.names[name])return;
  const key=name[0].toLowerCase();
  const [late,early,sample,hist]=await Promise.all([load("namen-"+key),load("frueh-"+key),load("stichprobe-1990"),load("massachusetts-"+key)]);
  const modern=nameSeries(late[name]), before=nameSeries([[],early[name]]), regional=nameSeries(hist[name]);
  const [count,density]=sample[name]||[0,null];
  const a=[density,...index.census.map((c,i)=>modern.anchors[i]/c.total*1e5||null),...index.massachusetts.census.map((c,i)=>regional.anchors[i]/c.total*1e5||null)];
  const counts=data.years.map(y=>y===1990?count:regional.counts.get(y)||before.counts.get(y)||modern.counts.get(y)||0);
  data.names[name]={a,counts};
}
function rowFor(label,members) {
  const cells=years.map(y=>{
    const col=data.years.indexOf(y);
    let count=0, pop=0;
    for(const key of members){
      const entry=data.names[key], value=population(entry.a,y);
      count+=entry.counts[col];
      if(value==null)pop=null;
      else if(pop!==null)pop+=value;
    }
    const total=ma()?index.massachusetts.mentions[y]:index.inventors[y];
    const rate=1e5*count/total;
    return {count,total,rate,pop,f:pop?rate/pop:null};
  });
  return {label,members,cells,sum:cells.reduce((s,c)=>s+c.count,0)};
}
async function rebuild(){
  const request=++seq;
  el("custom").hidden=el("set").value!=="personal";
  el("rule-box").hidden=!groupView();
  el("status").textContent="Die Zeitreihen werden geladen …";
  const previous=rows[selected]?.label;
  const range=data.years.filter(y=>ma()?y<1976:y>=1976);
  let entries=[];
  if(groupView()){
    const buckets=new Map();
    for(const [name,item] of Object.entries(data.names)){
      if(!item.group || !(ma() ? item.a.slice(4) : item.a.slice(0,4)).every(value=>value>0))continue;
      const code=el("rule").value==="wide" && item.wide?"wide":item.group;
      if(!buckets.has(code))buckets.set(code,[]);
      buckets.get(code).push(name);
    }
    entries=[...buckets].map(([key,v])=>[data.labels[key],v.sort()]);
  }else{
    const text=({examples,irish,personal:el("names").value})[el("set").value];
    const keys=[...new Set(text.split(/[,;\n]/).map(spelling).filter(Boolean))].slice(0,10);
    if(!keys.length){el("status").textContent="Bitte mindestens einen Nachnamen in lateinischer Schreibweise eingeben. Die bisherige Grafik bleibt sichtbar.";return;}
    await Promise.all(keys.map(extra));
    if(request!==seq)return;
    entries=keys.map(k=>[k,[k]]);
  }
  years=range;
  rows=entries.map(([key,members])=>rowFor(key,members));
  if(groupView())rows.sort((a,b)=>b.sum-a.sum || a.label.localeCompare(b.label,"de"));
  selected=Math.max(0,rows.findIndex(r=>r.label===previous));
  year=years.includes(year)?year:ma()?1950:2020;
  el("row").replaceChildren(...rows.map((r,i)=>new Option(r.label,i)));
  el("slide").min=years[0]; el("slide").max=years.at(-1);
  el("extent").textContent=years[0]+"–"+years.at(-1);
  const populationNote=ma()?"US-Patentnennungen im Vergleich mit Massachusetts. Nur 1940 und 1950 sind Abschriften.":"Weltweite Erfinder auf US-Patenten gegenüber der US-Bevölkerung. Hohe Faktoren können durch Patente aus dem Ausland entstehen.";
  const referenceNote=ref()==="moving"?" Bis 1990 gilt die Stichprobe 1990, danach wird zwischen den Zensusjahren geschätzt. Ab 2021 gilt der Census 2020.":"";
  const setNote=groupView()?" "+n(rows.reduce((s,r)=>s+r.members.length,0))+" durchgehend vergleichbare Schreibweisen in "+rows.length+" Gruppen.":el("set").value==="irish"?" Zehn Beispiele aus der irischen Gegenprüfung.":"";
  el("status").textContent=populationNote+referenceNote+setNote;
  update();
}
function update(){
  if(!rows.length)return;
  const current=rows[selected], col=years.indexOf(year), cell=current.cells[col];
  el("row").value=selected;el("year").textContent=year;el("slide").value=year;
  el("back").disabled=col===0;el("forward").disabled=col===years.length-1;
  el("unit").textContent=ma()?"Nennungen je 100.000":"Erfinder je 100.000";
  el("patent").textContent=n(cell.rate);el("pop").textContent=n(cell.pop);el("factor").textContent=factor(cell.f);
  const amount=ma()?"Nennungen":"Erfinder-IDs";
  el("readout").textContent=year+" · "+current.label+" · "+n(cell.count)+" von "+n(cell.total)+" "+amount+" · "+reference(year)+". "+(cell.f==null?"Kein belastbarer Bevölkerungswert.":(cell.count<10?"Weniger als zehn Fälle. ":"")+(groupView()?n(current.members.length)+" Schreibweisen.":""));
  if(groupView() && current.members.length<10)el("readout").textContent+=" Sehr kleine Auswahl von Namen.";
  el("members").textContent=current.label+" · "+current.members.join(", ");
  el("rows").replaceChildren(...rows.map(r=>{
    const tr=document.createElement("tr"), c=r.cells[col];
    for(const value of [r.label,n(c.count),n(c.pop),factor(c.f)]){
      const td=document.createElement("td");td.textContent=value;tr.append(td);
    }
    return tr;
  }));
  paint();
}
function paint(){
  if(!rows.length)return;
  const width=canvas.clientWidth;
  if(!width)return;
  const compact=width<620;
  const rowHeight=compact?29:32;
  const height=depth?(compact?425:520):rows.length*rowHeight+64;
  const dpr=window.devicePixelRatio || 1;
  canvas.style.height=height+"px";canvas.width=width*dpr;canvas.height=height*dpr;
  ctx.scale(dpr,dpr);ctx.font=(compact?"11":"12")+"px system-ui";ctx.textBaseline="middle";
  const col=years.indexOf(year);
  points=[];
  function label(txt,x,y,align="left",ink="#dbcdb9",max=300){
    ctx.textAlign=align;ctx.fillStyle=ink;ctx.fillText(window.inventorText?.(txt) ?? txt,x,y,max);
  }
  if(!depth){
    const l=compact?99:Math.min(188,width*.22), r=compact?50:76, dx=(width-l-r)/years.length;
    label("Faktor",width-7,16,"right","#ccc1ae",r-9);
    if(groupView())label("Gruppe · Namen",8,16,"left","#ccc1ae",l-12);
    const marks=years.filter(y=>y===years[0]||y===years.at(-1)|| (ma()?y===1945:y%(compact?10:5)===0));
    let last=-40;
    for(const y of marks){
      const x=l+(years.indexOf(y)+.5)*dx;
      if(x-last<34 || (y!==years.at(-1)&&width-r-x<29))continue;
      label(y,x,16,"center");last=x;
    }
    rows.forEach((row,i)=>{
      const y=30+i*rowHeight, center=y+rowHeight/2, active=i===selected;
      label(row.label+(groupView()?" · "+row.members.length:""),8,center,"left",active?"#ffcf80":"#ebdfce",l-15);
      row.cells.forEach((c,j)=>{
        const x=l+j*dx;
        ctx.fillStyle=color(c.f);ctx.fillRect(x,y+1,Math.max(1,dx-(dx<6?0:1)),rowHeight-3);
        points.push({x:x+dx/2,y:center,i,j});
      });
      label(factor(row.cells[col].f),width-7,center,"right",active?"#ffcf80":"#ebdfce",r-9);
      if(active){ctx.strokeStyle="#fce0ac";ctx.strokeRect(l-1,y,width-l-r+1,rowHeight-1);}
    });
    ctx.strokeStyle="#fff6de";ctx.strokeRect(l+col*dx,29,dx,height-62);
    label(year,l+(col+.5)*dx,height-16,"center","#ffcf80");
  } else {
    const a=+el("yaw").value*Math.PI/180, b=+el("pitch").value*Math.PI/180;
    const cos=Math.cos(a),sin=Math.sin(a);
    const visible=Math.min(compact?4:6,rows.length);
    const first=clamp(selected-Math.floor(visible/2),0,rows.length-visible);
    const W=width-(compact?106:210), H=height-110;
    function project(u,v,z){
      const x=u-.5, y=(v-.5)*.85;
      return [(compact?83:170)+W/2+(x*cos-y*sin)*W/(cos+.85*sin),
        height/2+((x*sin+y*cos)*Math.sin(b)-z*.28*Math.cos(b))*H/((sin+.85*cos)*Math.sin(b)+.56*Math.cos(b))];
    }
    function path(coords,fill,stroke){
      ctx.beginPath();coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
    }
    path([project(0,0,0),project(1,0,0),project(1,1,0),project(0,1,0)],"#28251f","#766951");
    const dx=1/(years.length-1);
    years.forEach((y,j)=>{
      if(j===0||j===years.length-1||y%10===0&&j>5&&j<years.length-5){
        path([project(j*dx,0,0),project(j*dx,1,0)],null,"#5a5144");
        const [x,t]=project(j*dx,1,0);label(y,x,t+15,"center");
      }
    });
    const order=Array.from({length:visible},(_,i)=>i+first).filter(i=>i!==selected);
    for(const i of [...order,selected]){
      const v=(i-first+.5)/visible, row=rows[i], active=i===selected;
      const [x,y]=project(0,v,0);
      path([[compact?69:149,y],[x,y]],null,"#645538");
      label(row.label,6,y,"left",active?"#ffcf80":"#d4c7b3",compact?70:141);
      points.push({x:compact?37:80,y,i,j:col,axis:true});
      path([project(0,v,0),project(1,v,0)],null,active?"#dcc096":"#686052");
      row.cells.forEach((c,j)=>{
        if(c.f==null)return;
        const u=j*dx, z=scale(c.f);
        const point=project(u,v,z);
        const next=row.cells[j+1];
        if(next?.f!=null){
          const q=project(u+dx,v,scale(next.f));
          ctx.globalAlpha=active ? .85 : .45;
          path([project(u,v,0),point,q,project(u+dx,v,0)],color(c.f));
          ctx.globalAlpha=1;
          ctx.lineWidth=active?2.3:1;
          path([point,q],null,active?"#ffeac9":color(c.f));
          ctx.lineWidth=1;
        }
        points.push({x:point[0],y:point[1],i,j});
      });
    }
    const pt=points.find(p=>!p.axis && p.i===selected && p.j===col);
    if(pt){
      path([project(col*dx,(selected-first+.5)/visible,0),[pt.x,pt.y]],null,"#fff8df");
      ctx.fillStyle="#fff8df";ctx.beginPath();ctx.arc(pt.x,pt.y,4,0,Math.PI*2);ctx.fill();
    }
    label("1×  ·  Grundfläche",10,17);
    label(year+"   ·   "+rows[selected].label+"   ·   "+factor(rows[selected].cells[col].f),width/2,compact?42:19,"center","#ffcf80",width-20);
    label("Zeilen "+(first+1)+"–"+(first+visible)+" von "+rows.length,width-8,17,"right");
    label("Drehen durch Ziehen · Zeile unten wählen",width/2,height-14,"center","#baad98",width-13);
  }
  canvas.setAttribute("aria-label",rows[selected].label+" "+year+" · "+factor(rows[selected].cells[col].f)+" · Pfeiltasten wechseln Jahr und Zeile");
}

function switchView(on){
  depth=on;
  el("flat").setAttribute("aria-pressed",String(!on));el("depth").setAttribute("aria-pressed",String(on));
  canvas.classList.toggle("depth",on);el("angles").hidden=!on;paint();
}
function pick(event){
  const box=canvas.getBoundingClientRect(), x=event.clientX-box.left,y=event.clientY-box.top;
  let best=Infinity, hit;
  for(const p of points){
    const dist=(p.axis && x<p.x*2 ? 0 : (x-p.x)**2)+(y-p.y)**2;
    if(dist<best){best=dist;hit=p;}
  }
  if(hit && (!depth||best<2000)){year=years[hit.j];selected=hit.i;update();}
}
function fail(error){console.error(error);el("status").textContent="Die Daten für diese Auswahl konnten nicht geladen werden.";}
function step(inc){year=clamp(year+inc,years[0],years.at(-1));update();}
try{
  [index,data]=await Promise.all([load("index"),load("zeitbild")]);
  const params=new URLSearchParams(location.search);
  if(["irish","personal","examples"].includes(params.get("gruppe")))el("set").value=params.get("gruppe");
  if(params.get("sicht")==="3d")switchView(true);
  for(const id of ["set","ref","rule"])el(id).onchange=()=>rebuild().catch(fail);
  el("custom").onsubmit=e=>{e.preventDefault();rebuild().catch(fail);};
  el("flat").onclick=()=>switchView(false);el("depth").onclick=()=>switchView(true);
  el("row").onchange=()=>{selected=+el("row").value;update();};
  el("back").onclick=()=>step(-1);el("forward").onclick=()=>step(1);
  el("slide").oninput=()=>{year=+el("slide").value;update();};
  el("yaw").oninput=el("pitch").oninput=paint;
  el("reset").onclick=()=>{el("yaw").value=32;el("pitch").value=35;paint();};
  canvas.onkeydown=event=>{
    if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key))return;
    event.preventDefault();
    selected=clamp(selected+(event.key==="ArrowUp"?-1:event.key==="ArrowDown"?1:0),0,rows.length-1);
    step(event.key==="ArrowLeft"?-1:event.key==="ArrowRight"?1:0);
  };
  canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw:+el("yaw").value,pitch:+el("pitch").value};canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(!drag){
      const box=canvas.getBoundingClientRect();
      const x=e.clientX-box.left,y=e.clientY-box.top;
      let closest=null, min=Infinity;
      for(const point of points){
        const dist=(x-point.x)**2+(y-point.y)**2;
        if(dist<min){closest=point;min=dist;}
      }
      if(closest)canvas.title=rows[closest.i].label+" · "+years[closest.j]+" · "+factor(rows[closest.i].cells[closest.j].f);
      return;
    }
    if(!depth)return;
    el("yaw").value=drag.yaw+(e.clientX-drag.x)*.24;
    el("pitch").value=drag.pitch+(e.clientY-drag.y)*.24;
    paint();
  };
  canvas.onpointercancel=()=>{drag=null;};
  canvas.onpointerup=e=>{
    if(drag && (!depth||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5))pick(e);
    drag=null;
  };
  await rebuild();
  new ResizeObserver(paint).observe(el("scroll"));
  if(["#zeitbild","#vergleich","#rangfolge","#methodik"].includes(location.hash))requestAnimationFrame(()=>document.querySelector(location.hash)?.scrollIntoView({behavior:"instant"}));
}catch(error){fail(error);}
