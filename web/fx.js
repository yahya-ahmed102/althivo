const Fx=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),TAU=Math.PI*2;
const fit=cv=>{const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);return[x,w,h]};
const loop=(cv,f)=>{let last=performance.now();const go=now=>{if(!cv.isConnected)return;const dt=Math.min(.033,(now-last)/1000);last=now;if(cv.clientWidth&&!document.hidden)f(now/1000,dt);requestAnimationFrame(go)};requestAnimationFrame(go)};
const LV=[[92,214,164],[120,186,255],[255,190,110],[255,112,92]];
const dial=(cv,get)=>{let at=get();const P=[...Array(200)].map(()=>[Math.random(),Math.random()*2-1,Math.random(),Math.random()*6.3]);
 loop(cv,(t,dt)=>{const[x,w,h]=fit(cv),rtl=document.dir==='rtl',goal=get();at+=(goal-at)*(calm.matches?1:1-Math.exp(-dt*10));const i=Math.min(2,at|0),f=at-i,mx=(a,b)=>a+(b-a)*f,col=LV[i].map((v,j)=>Math.round(mx(v,LV[i+1][j]))),m=calm.matches?0:1;
  x.clearRect(0,0,w,h);x.save();if(rtl){x.translate(w,0);x.scale(-1,1)}
  const R=h*.34,cy=h/2,tx=R+4+(w-2*R-8)*at/3,ink=getComputedStyle(cv).color;
  x.beginPath();x.roundRect(4,cy-R,w-8,2*R,R);x.fillStyle=ink;x.globalAlpha=.09;x.fill();x.globalAlpha=1;x.save();x.clip();
  const g=x.createLinearGradient(0,0,tx,0);g.addColorStop(0,`rgba(${col},.05)`);g.addColorStop(1,`rgba(${col},.55)`);x.fillStyle=g;x.beginPath();x.roundRect(4,cy-R,tx-4+R,2*R,R);x.fill();
  const count=[16,46,96,200],sp=[.035,.1,.3,.95],n=Math.round(mx(count[i],count[i+1])),v=mx(sp[i],sp[i+1]),hot=at/3;
  x.lineCap='round';for(let j=0;j<n;j++){const p=P[j];p[0]+=v*(.5+p[2])*dt*m*(1+p[0]*hot*1.6);if(p[0]>1){p[0]=0;p[1]=Math.random()*2-1}
   const px=p[0]*tx,wv=Math.sin(t*(.6+at*.9)+p[3]+p[0]*7)*(.24-hot*.1),py=cy+(p[1]*(1-hot*.55*p[0]*p[0])*.78+wv)*R,len=v*(.5+p[2])*(8+hot*38),a=Math.min(1,p[0]*6)*(.35+.6*p[2]);
   x.strokeStyle=j%4?`rgba(${col.map(q=>Math.round(q+(255-q)*.45))},${a})`:`rgba(255,255,255,${a})`;x.lineWidth=1.3+p[2]*1.7*(1-hot*.3);x.beginPath();x.moveTo(px-len,py);x.lineTo(px+.1,py);x.stroke()}
  x.restore();const br=1+Math.sin(t*(1.2+at*1.6))*.025*m;x.beginPath();x.arc(tx,cy,(R-4)*br,0,7);x.fillStyle='#fff';x.shadowColor=`rgba(${col},.9)`;x.shadowBlur=10+at*7;x.fill();x.shadowBlur=0;x.beginPath();x.arc(tx,cy,R*.3,0,7);x.fillStyle=`rgb(${col})`;x.fill();x.restore()})};
const KIND={free:'#ffffff',chat:'#4f8bff',memory:'#4fe08f',rule:'#c08bff',cache:'#ffb454'};
const brain=(cv,{shape,on,hover})=>{
 const free=matchMedia('(prefers-color-scheme:light)');let items=[],P=[],hot=null,sel=null,mx=-1e4,my=-1e4,t0=0,W=0,H=0;const small=innerWidth<620,cap=small?620:1000;
 const set=(list,total)=>{const used=list.reduce((a,i)=>a+i.slots,0),k=Math.min(1,cap/Math.max(total,used,1)),old=P,out=Bots.points(shape,cap),next=[];let c=0;
  const seat=()=>{const g=out[c++%out.length];return[g[0],g[1]]};
  for(const it of list){const n=Math.max(1,Math.round(it.slots*k)),[hx,hy]=seat().map(v=>v*.86);next.push({it,big:1,gx:hx,gy:hy,r:3.4+Math.min(5.5,Math.sqrt(it.slots)*.62)});
   for(let i=1;i<n;i++){const a=i*2.4,d=.05+Math.sqrt(i)*.021;next.push({it,big:0,gx:hx+Math.cos(a)*d,gy:hy+Math.sin(a)*d,r:1.1+Math.random()*.9})}}
  const rest=Math.max(0,Math.round((total-used)*k));for(let i=0;i<rest;i++){const[gx,gy]=seat();next.push({it:null,big:0,gx,gy,r:.7+Math.random()**3*2.2})}
  next.forEach((p,i)=>{const o=old[i];p.p=Math.random()*TAU;if(o){p.x=o.x;p.y=o.y;p.u=o.u+(Math.random()-.5)*160;p.v=o.v+(Math.random()-.5)*160}else p.x=null});P=next;items=list;sel=null};
 const at=()=>{let b=null,d=1e9;for(const p of P)if(p.it){const q=Math.hypot(p.x-mx,p.y-my)-p.r;if(q<(p.big?16:5)&&q<d){d=q;b=p.it}}return b};
 const point=e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;const h=at();if(h!==hot){hot=h;cv.style.cursor=h?'pointer':'';hover?.(h,mx,my)}else if(h)hover?.(h,mx,my)};
 cv.addEventListener('pointermove',point);cv.addEventListener('pointerleave',()=>{mx=my=-1e4;hot=null;hover?.(null)});cv.addEventListener('click',e=>{point(e);sel=hot;on(hot)});
 loop(cv,(t,dt)=>{const[x,w,h]=fit(cv);if(!t0)t0=t;W=w;H=h;const age=calm.matches?9:t-t0,pull=Math.max(0,Math.min(1,(age-.35)/1.6)),k=Math.min(w*.36,h*.43),cx=w/2,cy=h/2,dark=getComputedStyle(cv).colorScheme!=='light';x.clearRect(0,0,w,h);
  const flash=sel||hot;for(const p of P){if(p.x==null){const a=Math.random()*TAU,r=Math.max(w,h)*(.55+Math.random()*.4);p.x=cx+Math.cos(a)*r;p.y=cy+Math.sin(a)*r;p.u=p.v=0}
   const dr=calm.matches?0:.013,gx=cx+(p.gx+Math.sin(t*.7+p.p)*dr+Math.sin(p.gy*4+t*.5)*dr)*k,gy=cy+(p.gy+Math.cos(t*.6+p.p*2)*dr+Math.cos(p.gx*4+t*.45)*dr)*k,dx=gx-p.x,dy=gy-p.y,sw=(1-pull);
   if(calm.matches){p.x=gx;p.y=gy}else{const s1=Math.sin((p.y/170)*2+t),s2=Math.cos((p.x/170)*2-t);p.u+=((s1*420*sw-dy*2*sw+dx*(sw*1.2+pull*5.5))-p.u)*Math.min(1,dt*5);p.v+=((s2*420*sw+dx*2*sw+dy*(sw*1.2+pull*5.5))-p.v)*Math.min(1,dt*5);const m=Math.hypot(p.x-mx,p.y-my);if(m<60&&!p.it){p.u+=(p.x-mx)/m*(60-m)*8*dt*6;p.v+=(p.y-my)/m*(60-m)*8*dt*6}p.x+=p.u*dt;p.y+=p.v*dt}
   const kind=p.it?.kind||'free',c=kind==='free'&&!dark?'#8a8f9c':KIND[kind],on=flash&&p.it===flash,a=flash&&!on?.28:kind==='free'?.32+.3*Math.sin(t*1.3+p.p)**2:.92;
   x.globalAlpha=a;x.fillStyle=c;if(p.big){x.shadowColor=c;x.shadowBlur=on?26:14}x.beginPath();x.arc(p.x,p.y,p.r*(on&&p.big?1.35:1)*(p.big?1+.07*Math.sin(t*1.8+p.p):1),0,7);x.fill();x.shadowBlur=0}
  x.globalAlpha=1});
 return{set,clear(){sel=null}}};
return{dial,brain,KIND}})();
