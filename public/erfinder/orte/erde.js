// Equal Earth remains available for area comparisons.
const rad=Math.PI/180,M=Math.sqrt(3)/2,A=1.340264,B=-.081106,C=.000893,D=.003796;
const S=1000*M*A/(2*Math.PI);
function equalEarth(lon,lat){
  const t=Math.asin(M*Math.sin(rad*lat)),a=t*t,b=a*a*a;
  return [S*rad*lon*Math.cos(t)/(M*(A+3*B*a+b*(7*C+9*D*a))),-S*t*(A+B*a+b*(C+D*a))];
}
// A continuous lens, centred on 12° E, 49° N. It widens the North Atlantic
// neighbourhood gradually so there is no seam between Europe and its neighbours.
// The same transform is used for edges, the graticule, labels, picking and dots.
export function europe(lon,lat){
  const u=(lon-12)*2.77,v=(lat-49)*2.88;
  const lens=.68*Math.exp(-((u/138)**2+(v/104)**2));
  return [lon*2.77*(1-.32*(lat/90)**2)+u*lens,32-2.35*lat-37*Math.tanh((lat-39)/24)-v*lens];
}
const projections={
  europa:{xy:europe,mid:-7,height:435},
  welt:{xy:equalEarth,mid:-22,height:447}
};
const bound=(a,l,h)=>Math.max(l,Math.min(h,a));
// Invert just the camera centre when switching projection during a manual zoom.
function geographic(xy,x,y){
  let lon=0,lat=0;
  for(let i=0;i<10;i++){
    const [x0,y0]=xy(lon,lat),[x1,y1]=xy(lon+.001,lat),[x2,y2]=xy(lon,lat+.001);
    if(Math.hypot(x0-x,y0-y)<1e-5)break;
    const a=x1-x0,b=x2-x0,c=y1-y0,d=y2-y0,det=a*d-b*c;
    if(Math.abs(det)<1e-10)break;
    lon=bound(lon+.001*((x-x0)*d-(y-y0)*b)/det,-180,180);
    lat=bound(lat+.001*((y-y0)*a-(x-x0)*c)/det,-66,85);
  }
  return [lon,lat];
}
const safe=s=>s==="New York City"?"New York":s;
function shape(polys,xy){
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
function grid(xy){
  const path=new Path2D();
  for(let lon=-180;lon<=180;lon+=15){
    for(let lat=-66;lat<=90;lat+=2){
      if(lat===-66)path.moveTo(...xy(lon,lat));
      else path.lineTo(...xy(lon,lat));
    }
  }
  for(let lat=-60;lat<=90;lat+=15){
    path.moveTo(...xy(-180,lat));
    for(let lon=-178;lon<=180;lon+=2)path.lineTo(...xy(lon,lat));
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
// Fixed anchors across all years, countries and filters. The key uses these
// exact same sRGB stops, with one power of ten per interval.
const scales={
  count:[[40,66,79],[39,81,94],[37,101,111],[33,124,130],[34,153,151],[67,198,181],[169,247,205]],
  share:[[40,66,79],[37,93,105],[33,130,134],[54,179,164],[144,240,201]]
};
export function ramp(mode){
  return "linear-gradient(to right,"+scales[mode].map(rgb=>"rgb("+rgb.join(",")+")").join(",")+")";
}
export function shade(val,total,mode){
  if(!(val>0))return "#23333d";
  const stops=scales[mode];
  const z=bound(Math.log10(mode==="share"?1e4*val/total:val),0,stops.length-1);
  const x=Math.min(Math.floor(z),stops.length-2),q=z-x;
  return "rgb("+stops[x].map((c,i)=>Math.round(c+(stops[x+1][i]-c)*q)).join(",")+")";
}
function viewportBox([l,d,r,u],xy){
  const pts=[];
  // The lens also bends parallels. Sample each edge when fitting a country.
  for(let i=0;i<=24;i++){
    const a=l+(r-l)*i/24,b=d+(u-d)*i/24;
    pts.push(xy(a,d),xy(a,u),xy(l,b),xy(r,b));
  }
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
  constructor(canvas,geometry,events,view){
    this.canvas=canvas;this.c=canvas.getContext("2d");
    this.cache=document.createElement("canvas");
    this.g=this.cache.getContext("2d");this.sprite=markerImage();
    this.events=events;
    this.geometry=geometry;
    this.views=new Map();
    this.state={countries:new Map(),den:0,focus:"welt",dots:[],active:null,color:"count"};
    this.useView(view);
    this.marks=[];this.hot=null;
    this.motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    this.input();
    this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(canvas);
    this.resize();
  }
  useView(view){
    const manual=this.eye?.z>1.001&&!this.autoFit;
    const centre=manual&&geographic(this.plane.xy,this.eye.x,this.eye.y);
    cancelAnimationFrame(this.animation);
    if(!this.views.has(view)){
      const {xy,mid,height}=projections[view];
      this.views.set(view,{
        xy,mid,height,grid:grid(xy),coords:new WeakMap(),
        land:new Map(Object.entries(this.geometry).map(([cc,rings])=>[cc,shape(rings,xy)]))
      });
    }
    this.plane=this.views.get(view);
    this.land=this.plane.land;
    const [x,y]=manual?this.plane.xy(...centre):[0,this.plane.mid];
    this.target=this.eye={x,y,z:manual?this.eye.z:1};
    this.autoFit=!manual;
    if(this.w)this.resize();
  }
  point(row){
    const {coords,xy}=this.plane;
    let p=coords.get(row);
    if(!p){p=xy(row.lon,row.lat);coords.set(row,p)}
    return p;
  }
  resize(){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(!w||!h)return;
    // Both the map and its hover buffer are rendered at this resolution.
    // Keep a full-screen map within canvas limits on very large HiDPI screens.
    const d=Math.min(window.devicePixelRatio||1,2.5,8192/Math.max(w,h),Math.sqrt(12e6/(w*h)));
    this.w=w;this.h=h;this.d=d;
    sizeCanvas(this.canvas,w,h,d);sizeCanvas(this.cache,w,h,d);
    this.pad=w<535&&h<390?16:0;
    this.fit=Math.min((w-10)/1000,(h-16-2*this.pad)/this.plane.height);
    if(this.autoFit)this.goto(this.state.focus,true);
    else{this.hide();this.draw()}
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
    if(cc==="welt"||!this.land.has(cc)){this.move({x:0,y:this.plane.mid,z:1},immediate,true);return}
    const s=this.land.get(cc),bounds=boundaries[cc]?viewportBox(boundaries[cc],this.plane.xy):s.box;
    const [l,t,r,b]=(bounds[2]-bounds[0]>560&&!boundaries[cc])?s.main:bounds;
    const z=bound(Math.min(.81*this.w/(r-l),.73*this.h/(b-t))/this.fit,1.36,74);
    this.move({x:(l+r)/2,y:(t+b)/2,z},immediate,true);
  }
  limit(p){
    const z=bound(p.z,1,86);
    if(z<=1.0001)return {x:0,y:this.plane.mid,z:1};
    return {x:bound(p.x,-505,505),y:bound(p.y,-255,245),z};
  }
  move(p,instant=false,autoFit=false){
    cancelAnimationFrame(this.animation);
    this.autoFit=autoFit;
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
  zoom(f,center,instant=false){
    const z=bound(this.target.z*f,1,86);
    if(!center){
      // The first + in the European view centres on the enlarged region.
      // Wheel and pinch gestures always use the point chosen by the visitor.
      const start=this.target.z===1&&this.plane.xy===europe&&this.state.focus==="welt";
      const [x,y]=start?europe(12,49):[this.target.x,this.target.y];
      this.move({x,y,z},instant);
      return;
    }
    const [x,y]=this.inverse(...center),q=this.eye.z/z;
    this.move({x:x+(this.eye.x-x)*q,y:y+(this.eye.y-y)*q,z},instant);
  }
  panCity(row,instant=false){
    const [x,y]=this.point(row);
    this.move({x,y,z:Math.max(this.eye.z,16)},instant);
  }
  backdrop(){
    const {w,h,d,eye,g,fit,state}=this;
    const k=eye.z*fit;this.scale=k;
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
    g.save();g.translate(w/2,h/2+this.pad);g.scale(k,k);g.translate(-eye.x,-eye.y);
    g.lineWidth=.6/k;g.strokeStyle="#3c596763";g.stroke(this.plane.grid);
    const [x0,y0]=this.inverse(0,0),[x1,y1]=this.inverse(w,h);
    const focused=this.land.has(state.focus),visible=[];
    for(const [cc,s] of this.land){
      const [l,t,r,b]=s.box;
      if(r<x0||l>x1||b<y0||t>y1)continue;
      visible.push([cc,s]);const v=state.countries.get(cc)||0;
      g.fillStyle=shade(v,state.den,state.color);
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
      const [x,y]=this.project(...this.point(a));
      if(x<0||x>w||y<0||y>h)continue;
      const key=Math.floor(x/gridSize)+65536*Math.floor(y/gridSize);
      if(used.has(key)&&a.id!==state.active)continue;
      used.add(key);
      const strength=bound(Math.log10(Math.max(1,a.v)),0,5);
      const r=(1.42+strength*.94)*(touch?.8:1)*bound(.88+eye.z*.09,.97,2);
      marks.push({x,y,r,a,strength});
    }
    this.marks=marks;
    g.setTransform(d,0,0,d,0,0);
    for(let i=marks.length-1;i>=0;i--){
      const {x,y,r,strength}=marks[i];
      if(strength<1){
        g.fillStyle="#ffcc89";g.globalAlpha=.7+.12*strength;
        g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
      }else{
        g.globalAlpha=Math.min(1,.41+.16*strength);
        const size=r*2.85;
        g.drawImage(this.sprite,x-size,y-size,size*2,size*2);
      }
    }
    g.globalAlpha=1;
    if(!lite)this.placeLabels(g,marks);
    this.over();
  }

  placeLabels(g,marks){
    const small=this.w<550,n=small?3:this.w<750?5:this.w<1170?7:this.w<1750?10:14;
    const rects=[[0,0,small?170:160,small?41:96],[this.w-(small?140:60),0,this.w,small?46:178],[0,this.h-52,188,this.h]];
    const selected=[];
    const intersects=([l,t,r,b])=>rects.some(([xl,yt,xr,yb])=>xl<=r&&xr>=l&&yt<=b&&yb>=t);
    g.font=`550 ${small?10:bound(Math.round(this.w/100),12,16)}px system-ui, sans-serif`;
    g.textBaseline="middle";
    const active=marks.find(z=>z.a.id===this.state.active);
    const candidates=marks.slice(0,70);
    // Reserve one label for the strongest visible European cluster on this view.
    // Dot size and the underlying order remain purely volume-based.
    if(this.plane.xy===europe&&this.eye.z<1.6&&this.state.focus==="welt"){
      const local=candidates.findIndex(m=>m.a.lon>=-11&&m.a.lon<33&&m.a.lat>36&&m.a.lat<=71);
      if(local>0)candidates.unshift(...candidates.splice(local,1));
    }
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
      const [x,y]=this.project(...this.point(row));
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
    const midpoint=()=>{const [a,b]=[...touch.values()];return [(a[0]+b[0])/2,(a[1]+b[1])/2]};
    c.addEventListener("pointerdown",e=>{
      if(e.button!==0)return;
      cancelAnimationFrame(this.animation);cancelAnimationFrame(hoverTimer);this.target=this.eye;
      const [x,y]=pos(e);
      touch.set(e.pointerId,[x,y]);
      if(touch.size===2){
        gesture={distance:touchDist(),eye:this.eye,point:this.inverse(...midpoint())};
        anchor=null;
      }else anchor={x,y,eye:this.eye,move:false};
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener("pointermove",e=>{
      const [x,y]=pos(e);
      if(touch.has(e.pointerId))touch.set(e.pointerId,[x,y]);
      if(gesture&&touch.size===2){
        const z=bound(gesture.eye.z*touchDist()/Math.max(1,gesture.distance),1,86);
        const [mx,my]=midpoint(),[px,py]=gesture.point;
        this.move({x:px-(mx-this.w/2)/(z*this.fit),y:py-(my-this.h/2-this.pad)/(z*this.fit),z},true);return;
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
