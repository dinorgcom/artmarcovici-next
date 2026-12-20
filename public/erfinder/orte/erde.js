// Equal Earth projection. Both the coastline and the city markers use this path.
const rad=Math.PI/180,M=Math.sqrt(3)/2,A=1.340264,B=-.081106,C=.000893,D=.003796;
const S=1000*M*A/(2*Math.PI);
export function xy(lon,lat){
  const t=Math.asin(M*Math.sin(rad*lat)),a=t*t,b=a*a*a;
  return [S*rad*lon*Math.cos(t)/(M*(A+3*B*a+b*(7*C+9*D*a))),-S*t*(A+B*a+b*(C+D*a))];
}
const bound=(a,l,h)=>Math.max(l,Math.min(h,a));
const safe=s=>s==="New York City"?"New York":s;
function shape(polys){
  const path=new Path2D(),box=[Infinity,Infinity,-Infinity,-Infinity];
  let main;
  for(const polygon of polys){
    for(const ring of polygon){
      for(let i=0;i<ring.length;i+=2){
        const [x,y]=xy(ring[i]/100,ring[i+1]/100);
        if(i===0)path.moveTo(x,y);else path.lineTo(x,y);
        box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);
        box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);
      }
      path.closePath();
    }
    if(!main)main=box.slice();
  }
  return {path,box,main};
}
function grid(){
  const path=new Path2D();
  for(let lon=-180;lon<=180;lon+=15){
    for(let lat=-66;lat<=90;lat+=2){
      if(lat===-66)path.moveTo(...xy(lon,lat));
      else path.lineTo(...xy(lon,lat));
    }
  }
  for(let lat=-60;lat<=90;lat+=15){
    path.moveTo(...xy(-180,lat));path.lineTo(...xy(180,lat));
  }
  return path;
}
const boundaries={
  US:[-126,24,-66,50],CA:[-141,41,-52,80],RU:[27,41,180,77],CN:[73,17,135,54],
  FR:[-5.5,41,9.7,51.2],GB:[-8.6,49.5,2.1,59],NO:[4.2,57.8,31.2,71.5],
  JP:[128,29,146,46],AU:[112,-44,155,-10],ID:[95,-12,141,6],NZ:[166,-48,179,-34],
  DK:[8,54,13,58],ES:[-10,35,5,44],PT:[-10,37,-6,42],CL:[-77,-56,-66,-17],
  IN:[67,6,98,36],IT:[6,36,19,47.5],MY:[99,.7,120,7.5],PH:[116,4,127,21],
};
const stops=[[22,54,65],[29,69,79],[37,97,106],[46,131,135],[59,176,166],[112,223,191]];
function shade(val){
  if(!(val>0))return "#23333d";
  const z=bound(1+4*Math.log(val*1e4)/Math.log(5000),0,4.999);
  const x=Math.floor(z),q=z-x;
  return "rgb("+stops[x].map((c,i)=>Math.round(c+(stops[x+1][i]-c)*q)).join(",")+")";
}
function viewportBox([l,d,r,u]){
  const pts=[];
  for(const a of [l,r])for(const b of [d,u,bound(0,d,u)])pts.push(xy(a,b));
  const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]);
  return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
}
function sizeCanvas(c,w,h,ratio){
  const width=Math.round(w*ratio),height=Math.round(h*ratio);
  if(c.width!==width||c.height!==height){c.width=width;c.height=height}
}
function markerImage(){
  const sprite=document.createElement("canvas");
  sprite.width=sprite.height=96;
  const c=sprite.getContext("2d"),grad=c.createRadialGradient(48,48,0,48,48,48);
  for(const [x,a]of [[0,1],[.19,.95],[.34,.81],[.4,.32],[.55,.16],[1,0]])grad.addColorStop(x,"rgba(255,176,82,"+a+")");
  c.fillStyle=grad;c.fillRect(0,0,96,96);
  c.beginPath();c.arc(48,48,19,0,Math.PI*2);c.fillStyle="#4a281e66";c.fill();
  c.beginPath();c.arc(48,48,15,0,Math.PI*2);c.fillStyle="#ffbf62";c.fill();
  c.strokeStyle="#ffeac1";c.lineWidth=2.7;c.stroke();
  c.beginPath();c.arc(48,48,6,0,Math.PI*2);c.fillStyle="#fff6d8";c.fill();
  return sprite;
}
export class Earth{
  constructor(canvas,geometry,events){
    this.canvas=canvas;this.c=canvas.getContext("2d");
    this.cache=document.createElement("canvas");
    this.g=this.cache.getContext("2d");this.sprite=markerImage();
    this.events=events;
    this.land=new Map(Object.entries(geometry).map(([cc,rings])=>[cc,shape(rings)]));
    this.grid=grid();
    this.state={countries:new Map(),den:0,focus:"welt",dots:[],active:null};
    this.target=this.eye={x:0,y:-16,z:1};
    this.marks=[];this.hot=null;
    this.motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    this.input();
    this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(canvas);
    this.resize();
  }
  resize(){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(window.devicePixelRatio||1,2.5);
    this.w=w;this.h=h;this.d=d;
    sizeCanvas(this.canvas,w,h,d);sizeCanvas(this.cache,w,h,d);
    this.pad=w<535&&h<390?16:0;
    this.fit=Math.min((w-10)/1000,(h-18-2*this.pad)/442);
    this.hide();this.draw();
  }
  set(p){
    this.state=p;this.hot=null;
    this.marks=[];this.events.inspect(null);
    this.draw();
  }
  project(x,y){
    return [(x-this.eye.x)*this.scale+this.w/2,(y-this.eye.y)*this.scale+this.h/2+this.pad];
  }
  inverse(x,y){
    return [(x-this.w/2)/this.scale+this.eye.x,(y-this.h/2-this.pad)/this.scale+this.eye.y];
  }
  goto(cc,immediate=false){
    if(cc==="welt"||!this.land.has(cc)){this.move({x:0,y:-16,z:1},immediate);return}
    const s=this.land.get(cc),bounds=boundaries[cc]?viewportBox(boundaries[cc]):s.box;
    const [l,t,r,b]=(bounds[2]-bounds[0]>560&&!boundaries[cc])?s.main:bounds;
    const z=bound(Math.min(.81*this.w/(r-l),.73*this.h/(b-t))/this.fit,1.36,74);
    this.move({x:(l+r)/2,y:(t+b)/2,z},immediate);
  }
  limit(p){
    const z=bound(p.z,1,86);
    if(z<=1.0001)return {x:0,y:-16,z:1};
    return {x:bound(p.x,-505,505),y:bound(p.y,-246,210),z};
  }
  move(p,instant=false){
    cancelAnimationFrame(this.animation);
    p=this.limit(p);this.target=p;
    this.hot=null;this.events.inspect(null);
    if(instant||this.motion.matches){this.eye=p;this.draw();return}
    const start=this.eye,begin=performance.now();
    const update=now=>{
      const pct=bound((now-begin)/390,0,1),t=1-(1-pct)**3;
      this.eye={x:start.x+(p.x-start.x)*t,y:start.y+(p.y-start.y)*t,z:start.z*(p.z/start.z)**t};
      if(pct>=1)this.eye=p;
      this.draw(pct<1);
      if(pct<1)this.animation=requestAnimationFrame(update);
    };
    this.animation=requestAnimationFrame(update);
  }
  zoom(f,center=[this.w/2,this.h/2+this.pad],instant=false){
    const z=this.target.z*f,[x,y]=this.inverse(...center),q=this.eye.z/z;
    this.move({x:x+(this.eye.x-x)*q,y:y+(this.eye.y-y)*q,z},instant);
  }
  panCity(row){
    const [x,y]=xy(row.lon,row.lat);
    this.move({x,y,z:Math.max(this.eye.z,16)});
  }
  backdrop(){
    const {w,h,d,eye,g,fit,state}=this;
    const k=eye.z*fit;this.scale=k;
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
    g.save();g.translate(w/2,h/2+this.pad);g.scale(k,k);g.translate(-eye.x,-eye.y);
    g.lineWidth=.6/k;g.strokeStyle="#3c596763";g.stroke(this.grid);
    const [x0,y0]=this.inverse(0,0),[x1,y1]=this.inverse(w,h);
    const focused=this.land.has(state.focus),visible=[];
    for(const [cc,s] of this.land){
      const [l,t,r,b]=s.box;
      if(r<x0||l>x1||b<y0||t>y1)continue;
      visible.push([cc,s]);const v=state.countries.get(cc)||0;
      g.fillStyle=shade(state.den?v/state.den:0);
      if(focused&&cc!==state.focus)g.globalAlpha=.46;
      g.fill(s.path,"evenodd");g.globalAlpha=1;
    }
    this.visible=visible;
    g.lineWidth=(w>650?.64:.43)/k;g.strokeStyle="#11262fb9";g.lineJoin="round";
    for(const [,s]of visible)g.stroke(s.path);
    if(focused){g.strokeStyle="#c5fff3";g.lineWidth=1.25/k;g.stroke(this.land.get(state.focus).path)}
    g.restore();
  }
  draw(lite=false){
    if(!this.w)return;
    this.backdrop();
    const {g,d,eye,w,h,state}=this;
    this.canvas.classList.toggle("zoomed",eye.z>1.003);
    this.events.zoom(eye.z);
    const used=new Set(),marks=[],rows=state.dots;
    const gridSize=eye.z>8?3:w>620?5:3.75;
    const touch=this.w<550;
    for(const a of rows){
      if(state.focus!=="welt"&&a.cc!==state.focus)continue;
      a.xy??=xy(a.lon,a.lat);
      const [x,y]=this.project(...a.xy);
      if(x<0||x>w||y<0||y>h)continue;
      const key=Math.floor(x/gridSize)+65536*Math.floor(y/gridSize);
      if(used.has(key)&&a.id!==state.active)continue;
      used.add(key);
      const r=Math.max(rows.length<25?2.45:.65,(.63+Math.log10(1+a.v)*.98)*(touch?.73:1)*bound(.84+eye.z*.075,.94,2.1));
      marks.push({x,y,r,a});
    }
    this.marks=marks;
    g.setTransform(d,0,0,d,0,0);
    for(let i=marks.length-1;i>=0;i--){
      const {x,y,r}=marks[i];
      if(r<1.6){
        g.fillStyle=r>1?"#ffd799cf":"#ffe0ab9e";g.fillRect(x-.59,y-.59,1.18,1.18);
      }else{
        const size=r*2.85;
        g.drawImage(this.sprite,x-size,y-size,size*2,size*2);
      }
    }
    if(!lite)this.placeLabels(g,marks);
    this.over();
  }

  placeLabels(g,marks){
    const small=this.w<550,n=small?3:this.w<750?5:7;
    const rects=[[0,0,small?170:160,small?41:96],[this.w-(small?140:60),0,this.w,small?46:178],[0,this.h-44,140,this.h]];
    const selected=[];
    const intersects=([l,t,r,b])=>rects.some(([xl,yt,xr,yb])=>xl<=r&&xr>=l&&yt<=b&&yb>=t);
    g.font=`550 ${small?10:12}px system-ui, sans-serif`;
    g.textBaseline="middle";
    const active=marks.find(z=>z.a.id===this.state.active);
    const candidates=marks.slice(0,70);
    if(active)candidates.unshift(active);
    for(const {a,r,x,y}of candidates){
      if(selected.length>=n)break;
      if(selected.some(p=>Math.hypot(p.x-x,p.y-y)<(small?36:55)))continue;
      let text=safe(a.name);
      const width=g.measureText(text).width;
      if(width>this.w*.28)continue;
      const east=x<this.w*.63?1:-1;
      for(const [sign,side]of [[east,-1],[-east,-1],[east,1],[-east,1]]){
        const gap=(small?10:16)+r,dy=(small?13:19)+r;
        const tx=x+sign*gap,ty=y+side*dy,l=sign<0?tx-width:tx,t=ty-9;
        const rect=[l-5,t-3,l+width+5,t+21];
        if(l<6||l+width>this.w-8||t<6||ty>this.h-13||intersects(rect))continue;
        if(candidates.slice(0,12).some(m=>m.x>rect[0]&&m.x<rect[2]&&m.y>rect[1]&&m.y<rect[3]))continue;
        rects.push(rect);selected.push({x,y});
        g.beginPath();g.moveTo(x,y);g.lineTo(tx-sign*5,ty);g.lineTo(tx-sign,ty);g.lineWidth=.85;g.strokeStyle="#ffe7bdcc";g.stroke();
        g.textAlign=sign<0?"right":"left";g.strokeStyle="#091922dd";g.lineWidth=3.5;g.lineJoin="round";
        g.strokeText(text,tx,ty);g.fillStyle="#fff6e3";g.fillText(text,tx,ty);break;
      }
    }
  }
  over(){
    const {w,h,c,d,scale:k,hot,eye}=this;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,this.canvas.width,this.canvas.height);c.drawImage(this.cache,0,0);
    c.setTransform(d,0,0,d,0,0);
    const row=hot?.row||this.marks.find(m=>m.a.id===this.state.active)?.a;
    const cc=hot?.cc;
    if(cc&&this.land.has(cc)&&!row){
      c.save();c.translate(w/2,h/2+this.pad);c.scale(k,k);c.translate(-eye.x,-eye.y);
      c.fillStyle="#97f5dc24";c.fill(this.land.get(cc).path,"evenodd");c.strokeStyle="#c7fff5";c.lineWidth=1.35/k;c.stroke(this.land.get(cc).path);c.restore();
    }
    if(row){
      const [x,y]=this.project(...xy(row.lon,row.lat));
      c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.strokeStyle="#fff1ce";c.lineWidth=1.7;c.stroke();
    }
  }
  highlight(key,row){
    this.hot=key||row?{cc:key,row}:null;this.over();
  }
  hide(){
    this.hot=null;this.events.inspect(null);
    if(this.w)this.over();
  }
  find(x,y,tap){
    let best=null,near=Infinity;
    for(const m of this.marks){
      const dist=Math.hypot(m.x-x,m.y-y);
      if(dist<near&&dist<Math.max(tap?11:5,1.35*m.r)){near=dist;best=m}
    }
    if(best)return {cc:best.a.cc,row:best.a,x,y};
    const [lon,lat]=this.inverse(x,y);
    this.c.save();this.c.resetTransform();
    let code=null;
    for(const [cc,s] of this.visible){
      const [l,t,r,b]=s.box;
      if(lon<l||lon>r||lat<t||lat>b)continue;
      if(this.c.isPointInPath(s.path,lon,lat,"evenodd")){code=cc;break}
    }
    this.c.restore();
    return code?{cc:code,x,y}:null;
  }
  hover(x,y,tap){
    this.hot=this.find(x,y,tap);this.over();
    this.canvas.style.cursor=this.hot?"pointer":this.eye.z>1?"grab":"crosshair";
    this.events.inspect(this.hot);
    return this.hot;
  }
  input(){
    const c=this.canvas;
    const pos=e=>{const box=c.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]};
    let anchor=null,hoverTimer=0,touch=new Map(),gesture=null;
    const touchDist=()=>{const [a,b]=[...touch.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
    c.addEventListener("pointerdown",e=>{
      if(e.button!==0)return;
      cancelAnimationFrame(this.animation);cancelAnimationFrame(hoverTimer);
      const [x,y]=pos(e);
      touch.set(e.pointerId,[x,y]);
      if(touch.size===2){
        gesture={distance:touchDist(),eye:this.eye};
        anchor=null;
      }else anchor={x,y,eye:this.eye,move:false};
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener("pointermove",e=>{
      const [x,y]=pos(e);
      if(touch.has(e.pointerId))touch.set(e.pointerId,[x,y]);
      if(gesture&&touch.size===2){
        const z=gesture.eye.z*touchDist()/Math.max(1,gesture.distance);
        this.move({...gesture.eye,z},true);return;
      }
      if(anchor){
        if(!anchor.move&&Math.hypot(x-anchor.x,y-anchor.y)<5)return;
        anchor.move=true;
        if(this.eye.z<=1)return;
        c.classList.add("drag");c.style.cursor="grabbing";
        this.move({z:anchor.eye.z,x:anchor.eye.x-(x-anchor.x)/this.scale,y:anchor.eye.y-(y-anchor.y)/this.scale},true);
      }else if(!touch.size&&e.pointerType!=="touch"){
        cancelAnimationFrame(hoverTimer);hoverTimer=requestAnimationFrame(()=>this.hover(x,y,false));
      }
    });
    const up=e=>{
      c.classList.remove("drag");touch.delete(e.pointerId);
      if(anchor&&!anchor.move&&!gesture&&e.type==="pointerup"){
        const hit=this.hover(...pos(e),e.pointerType==="touch");
        if(hit)this.events.pick(hit);
        else this.hide();
      }
      if(touch.size<2)gesture=null;
      anchor=null;
    };
    c.addEventListener("pointerup",up);c.addEventListener("pointercancel",up);
    c.addEventListener("pointerleave",e=>{cancelAnimationFrame(hoverTimer);if(!anchor&&e.pointerType!=="touch")this.hide()});
    c.addEventListener("wheel",e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey)return;
      e.preventDefault();this.zoom(Math.exp(-bound(e.deltaY,-90,90)*.005),pos(e),true);
    },{passive:false});
    c.addEventListener("keydown",e=>{
      const step=45/this.scale;
      if(["+","="].includes(e.key))this.zoom(1.7);
      else if(e.key==="-")this.zoom(.59);
      else if(e.key==="Home")this.events.home();
      else if(e.key.startsWith("Arrow")){
        const x=step*((e.key==="ArrowRight")-(e.key==="ArrowLeft")),y=step*((e.key==="ArrowDown")-(e.key==="ArrowUp"));
        this.move({x:this.eye.x+x,y:this.eye.y+y,z:this.eye.z},true);
      }else return;
      e.preventDefault();
    });
  }
}
