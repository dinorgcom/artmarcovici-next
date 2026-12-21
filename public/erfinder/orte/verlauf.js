import {num,short,pct,publications as pubs} from "./daten.js?v=19";
const colors=["#ffc371","#58decf","#a5afff","#fc957b","#8bc9fb","#d7dd94"];
const get=id=>document.getElementById(id);
function context(el){
  const w=el.clientWidth,h=el.clientHeight;
  const d=Math.min(window.devicePixelRatio||1,2.5);
  if(!w||!h)return null;
  if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){
    el.width=Math.round(w*d);el.height=Math.round(h*d);
  }
  const c=el.getContext("2d");c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
  return {c,w,h};
}
function ticksFor(w,intl){
  if(pubs)return w<300?[1960,1990,2025]:w<560?[1960,1980,2000,2025]:[1960,1970,1980,1990,2000,2010,2025];
  if(intl)return w<300?[1980,2000,2014]:w<560?[1980,1990,2000,2014]:[1980,1985,1990,1995,2000,2005,2010,2014];
  if(w<300)return [1416,1836,2025];
  if(w<475)return [1416,1750,1836,1950,2025];
  if(w<900)return [1416,1700,1750,1836,1900,1950,2025];
  return [1416,1616,1700,1750,1800,1836,1875,1900,1925,1950,1975,2000,2025];
}
function nice(max){
  if(max<=0)return 1;
  const p=10**Math.floor(Math.log10(max));
  return Math.ceil(max/p*2)/2*p;
}
export class Curves{
  constructor(meta,go,focus){
    this.m=meta;this.go=go;this.focus=focus;
    this.years=meta.annual.map(y=>y[0]);
    this.sparkMax=Math.log1p(Math.max(...meta.annual.map(y=>y[3])));
    this.plot=get("plot");this.scrub=get("spark");this.hover=-1;this.highlight=-1;
    this.ro=new ResizeObserver(()=>{this.updateTicks();this.draw()});
    this.ro.observe(this.scrub);this.ro.observe(this.plot);
    const pos=e=>{
      const rect=this.plot.getBoundingClientRect();
      return Math.max(0,Math.min(this.years.length-1,Math.round((e.clientX-rect.left-this.left)/this.dx)));
    };
    this.plot.addEventListener("pointermove",e=>{
      if(!this.dx)return;
      this.hover=pos(e);this.chart();
    });
    this.plot.addEventListener("pointerleave",()=>{this.hover=-1;this.chart()});
    this.plot.addEventListener("click",e=>{if(this.dx)this.go(pos(e))});
    this.updateTicks();
  }
  updateTicks(){
    const ticks=get("ticks");
    ticks.replaceChildren(...ticksFor(ticks.clientWidth,this.m.international).map(y=>{
      const i=this.years.indexOf(y);
      const b=document.createElement("button");
      b.textContent=y;b.style.left=(100*i/(this.years.length-1))+"%";b.type="button";b.dataset.i=i;
      b.onclick=()=>this.go(i);
      return b;
    }));
  }
  main(data,focus,percent){
    this.data=data;this.selected=focus;
    this.pc=percent;
    // Keep comparisons stable while scrubbing. Across the period, select the
    // leading four and one more recent leader, plus the chosen geography.
    const all=[...data.totals.keys()].filter(k=>data.totals[k]).sort((a,b)=>data.totals[b]-data.totals[a]);
    const late=this.m.international?data.years.slice(-5):data.years.slice(-16,-3);
    const recent=all.map(k=>[k,late.reduce((a,r)=>a+r.by[k],0)]).sort((a,b)=>b[1]-a[1]);
    const shown=all.slice(0,4);
    for(const [k,v]of recent)if(shown.length<5&&v&&!shown.includes(k))shown.push(k);
    if(focus!==-1&&!shown.includes(focus))shown.push(focus);
    this.series=shown.map((k,i)=>({k,color:colors[i],cc:this.m.countries[k],name:this.m.cc[this.m.countries[k]][0]}));
    this.values=data.years.map(r=>shown.map(k=>!r.located?null:percent?r.by[k]/r.located:r.by[k]));
    this.sparkValues=data.years.map(r=>focus===-1?r.located:r.by[focus]);
    this.max=nice(Math.max(...this.values.flat().filter(Number.isFinite),0));
    if(percent)this.max=Math.min(1,this.max);
    this.highlight=-1;
    const buttons=this.series.map((s,i)=>{
      const b=document.createElement("button"),dot=document.createElement("i");
      b.type="button";dot.style.setProperty("--dot",s.color);
      b.append(dot,s.name);b.setAttribute("aria-pressed",String(s.k===focus));
      b.onmouseenter=()=>{this.highlight=i;this.chart()};
      b.onmouseleave=()=>{this.highlight=-1;this.chart()};
      b.onclick=()=>this.focus(s.k===focus?"welt":s.cc);return b;
    });
    get("legends").replaceChildren(...buttons);
    get("change-note").textContent=buttons.length?pubs?"Die Linien zeigen die führenden Länder der Stichprobe für die verfügbaren Ortsangaben. 2025 ist unvollständig. Sprünge können durch Veränderungen der Quellen entstehen.":this.m.international?"Die Kurven zeigen führende Länder der Stichprobe und das ausgewählte Gebiet. Ab 2012 sind weniger japanische Adressen erfasst. Der gestrichelte Teil eignet sich nur eingeschränkt für Vergleiche.":"Die Linien zeigen die führenden Länder im Gesamtzeitraum und einen weiteren Spitzenreiter von 2010 bis 2022. Ein ausgewähltes Land kommt hinzu. Frühe Einzelbelege stehen als Punkte, die Jahre ab 2023 sind gestrichelt.":"Für diese Kombination sind keine Länderwerte vorhanden.";
  }
  draw(i=this.i){
    this.i=i;if(!this.data||i===undefined)return;
    const target=context(this.scrub);
    if(!target)return;
    const {w,h,c}=target,z=this.sparkValues,top=this.sparkMax,dx=w/(z.length-1);
    // Keep small cohorts small even if they are the maximum of a narrow filter.
    z.forEach((v,j)=>{
      const height=v?Math.max(1.3,Math.log1p(v)/top*(h-5)):0;
      c.fillStyle=j===i?"#ffeac4":j<i?"#bc905c":"#3f5b69";
      c.fillRect(j*dx-dx*.39,h-height-2,Math.max(1,dx*.78),height);
    });
    c.fillStyle="#ffd188";c.fillRect(Math.min(w-2,i*dx),0,1.8,h-1);
    for(const b of get("ticks").children)b.classList.toggle("current",+b.dataset.i===i);
    this.chart();
  }
  chart(){
    if(!this.data||this.i===undefined)return;
    const target=context(this.plot);if(!target)return;
    const {w,h,c}=target;
    const left=w<415?54:62,right=14,bottom=26,top=10;
    const width=w-left-right,height=h-top-bottom,dx=width/(this.years.length-1);
    this.left=left;this.dx=dx;
    const x=i=>left+dx*i;
    const y=v=>h-bottom-v/this.max*height;
    const end=this.years.indexOf(this.m.international?2011:pubs?2024:2022),begin=pubs||this.m.international?0:this.years.indexOf(1837);
    c.font=`${w>430?11:10}px Consolas, monospace`;c.lineWidth=.75;
    if(begin){c.fillStyle="#68808f12";c.fillRect(left,top,dx*(begin-.5),height)}
    c.fillStyle="#fdb66612";c.fillRect(x(end+.5),top,dx*(pubs ? 0.5 : 2.5),height);
    c.fillStyle="#9fadb7";c.textAlign="right";c.textBaseline="middle";
    for(let j=0;j<=4;j++){
      const v=this.max*j/4;
      c.fillText(this.pc?pct(v,1):short(v),left-9,y(v));
      c.strokeStyle="#33414b";c.beginPath();c.moveTo(left,y(v));c.lineTo(w-right,y(v));c.stroke();
    }
    c.textAlign="center";c.textBaseline="top";
    for(const date of ticksFor(width,this.m.international)){
      const x0=x(this.years.indexOf(date));
      c.fillText(date,x0,h-bottom+9);
    }
    const idx=this.hover>=0?this.hover:this.i;
    c.beginPath();c.moveTo(x(idx),top);c.lineTo(x(idx),h-bottom);c.strokeStyle="#f4e3cf83";c.stroke();
    this.series.forEach((s,j)=>{
      const strong=this.highlight===j||(this.highlight<0&&s.k===this.selected);
      c.globalAlpha=strong?1:this.highlight!==-1?.17:this.selected!==-1?.55:.88;
      c.strokeStyle=c.fillStyle=s.color;c.lineCap="round";c.lineJoin="round";
      c.lineWidth=strong?2.45:1.55;
      const line=(start,finish,dotted)=>{
        c.beginPath();let next=false;
        for(let i=start;i<=finish;i++){
          const v=this.values[i][j];
          if(v===null){next=false;continue}
          if(next)c.lineTo(x(i),y(v));else c.moveTo(x(i),y(v));
          next=true;
        }
        if(dotted)c.setLineDash([2.4,3]);
        c.stroke();c.setLineDash([]);
      };
      for(let i=0;i<begin;i++){
        const v=this.values[i][j];
        if(v>0){c.beginPath();c.arc(x(i),y(v),1.7,0,2*Math.PI);c.fill()}
      }
      line(begin,end,false);line(end,this.years.length-1,true);
      const v=this.values[idx][j];
      if(v>0){c.strokeStyle="#0e151b";c.lineWidth=1.5;c.beginPath();c.arc(x(idx),y(v),3.7,0,Math.PI*2);c.fill();c.stroke()}
    });
    c.globalAlpha=1;
    const hint=get("plot-note");
    hint.hidden=this.hover<0;
    if(hint.hidden)return;
    const title=document.createElement("b");title.textContent=this.years[idx];
    hint.replaceChildren(title);
    for(const [j,s]of this.series.entries()){
      const v=this.values[idx][j];
      const row=document.createElement("span"),a=document.createElement("strong");
      a.textContent=v===null?"–":this.pc?pct(v,1):num(v);
      row.append(s.name,a);row.style.color=s.color;hint.append(row);
    }
    hint.style.top="10px";
    hint.style.left=Math.max(2,Math.min(w-hint.offsetWidth-2,x(idx)>w/2?x(idx)-hint.offsetWidth-8:x(idx)+8))+"px";
  }
}
