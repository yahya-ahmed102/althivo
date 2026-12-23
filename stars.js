const LOGO='M18.900 4H29.100L45.500 44H35L24 16.500 13 44H2.500ZM18 37.600 21 32.400H27L30 37.600 27 42.800H21Z';
const Stars=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),TAU=Math.PI*2;
const PICS={
 heart:['M12 20C4 14 3 11 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11 20 14 12 20Z','love, feelings, care, health, relationships','حب قلب صحة مشاعر'],
 house:['M3 11 12 4l9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6','house, home, family, building, moving','بيت منزل عائلة'],
 chart:['M4 4v16h16M7 15l4-5 3 3 5-7M15 6h4v4','money, stocks, finance, business, growth, market','مال أسهم سوق تجارة نمو'],
 code:['M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16','programming, code, software, app, website, bug','برمجة كود تطبيق موقع'],
 cloud:['M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500 4.300 4.300 0 0 1 17.500 18Z','weather, cloud, rain, sky','طقس غيم مطر سماء'],
 sun:['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2','morning, sun, summer, hot, bright day','صباح شمس صيف حر'],
 moon:['M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10Z','night, sleep, moon, dreams, rest','ليل نوم قمر حلم'],
 book:['M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1ZM12 6v14','reading, study, school, learning, homework, story','كتاب دراسة مدرسة تعلم قصة'],
 globe:['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18','world, travel, countries, languages, geography, internet','عالم سفر دول لغات'],
 plane:['M21 4 3 11l6 3 3 6ZM9 14l12-10','flight, travel, trip, holiday, sending a message','طيران رحلة سفر إجازة'],
 clock:['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l4 2','time, schedule, deadline, plan, calendar, week','وقت موعد جدول خطة'],
 bulb:['M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c1 1 1 2 1 4.500h6c0-2.500 0-3.500 1-4.500A6 6 0 0 0 12 3Z','idea, thinking, creativity, invention, name ideas','فكرة إبداع اقتراح'],
 music:['M9 18V6l11-2v12M9 18a3 2.500 0 1 1-6 0 3 2.500 0 0 1 6 0ZM20 16a3 2.500 0 1 1-6 0 3 2.500 0 0 1 6 0Z','music, song, singing, sound','موسيقى أغنية صوت'],
 food:['M4 11h16a8 8 0 0 1-16 0ZM8 21h8M9 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4','food, cooking, dinner, recipe, hungry, eating','طعام طبخ عشاء وصفة أكل'],
 cup:['M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5ZM17 10h1.500a2.500 2.500 0 0 1 0 5H17M9 3v3M13 3v3','coffee, tea, drink, break, relax','قهوة شاي استراحة'],
 game:['M7 8h10a5 5 0 0 1 0 10c-2 0-2.500-2-4-2h-2c-1.500 0-2 2-4 2A5 5 0 0 1 7 8ZM8 11v4M6 13h4M16 12v.01M18 14v.01','games, playing, video game, fun','لعبة ألعاب مرح'],
 ball:['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8l4 3-1.500 4.500h-5L8 11ZM12 3v5M20.500 10 16 11M17 19.500l-2.500-4M7 19.500l2.500-4M3.500 10 8 11','football, sport, match, team','كرة رياضة مباراة فريق'],
 run:['M14 4.500a1.500 1.500 0 1 0 0 .01M6 12l3-4 5 1 2 4 3 1M12 10l-2 5 4 2v5M10 15l-2 3H4','exercise, running, fitness, gym, training','تمرين جري لياقة'],
 car:['M3 16v-4l2.500-6h13L21 12v4ZM3 12h18M5 16v3M19 16v3M7 14v.01M17 14v.01','car, driving, road, traffic','سيارة قيادة طريق'],
 rocket:['M12 2c4 3 5 7 4 13H8C7 9 8 5 12 2ZM8 11l-3 4v3l3-3M16 11l3 4v3l-3-3M10 18l2 4 2-4M12 8v.01','space, rocket, launch, start a new project, startup','فضاء صاروخ إطلاق مشروع'],
 star:['M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8Z','success, favourite, star, congratulations, win','نجاح نجمة مبروك فوز'],
 gift:['M4 10h16v10H4ZM3 7h18v3H3ZM12 7v13M12 7c-5 0-5-4-3-4s3 4 3 4 1-4 3-4 2 4-3 4','gift, birthday, party, celebration','هدية عيد ميلاد حفلة'],
 cart:['M3 4h3l2.500 11h9L20 7H7M9 19v.01M17 19v.01','shopping, buy, shop, price','تسوق شراء متجر سعر'],
 camera:['M4 8h4l1.500-2h5L16 8h4v11H4ZM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z','photo, picture, camera, image, video, film','صورة كاميرا فيديو'],
 mail:['M3 6h18v12H3ZM3 7l9 7 9-7','email, letter, message, write to someone','بريد رسالة إيميل'],
 pen:['M4 20l1-5L16 4l4 4L9 19ZM14 6l4 4','writing, essay, text, edit, draft','كتابة مقال نص تحرير'],
 check:['M4 13l5 5L20 6','done, yes, correct, finished, task list','تم نعم صحيح انتهى مهمة'],
 question:['M8 9a4 4 0 1 1 5.500 3.700C12 13.500 12 14 12 16M12 20v.01','question, why, unknown, confused','سؤال لماذا كيف'],
 shield:['M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6ZM8.500 12l2.500 2.500 4.500-5','security, safety, privacy, protection, password','أمان حماية خصوصية'],
 flask:['M9 3h6M10 3v6L4 19c0 1.500 1 2 2 2h12c1 0 2-.5 2-2L14 9V3M7 15h10','science, chemistry, experiment, medicine','علوم كيمياء تجربة'],
 atom:['M12 11v.01M12 8c6 0 10 2 10 4s-4 4-10 4S2 14 2 12s4-4 10-4ZM8.500 10C11.500 4.800 15.300 2.300 17 3.300s1 5.500-2 10.700-6.800 7.700-8.500 6.700-1-5.500 2-10.700ZM15.500 10C12.500 4.800 8.700 2.300 7 3.300s-1 5.500 2 10.700 6.800 7.700 8.500 6.700 1-5.500-2-10.700Z','physics, artificial intelligence, technology, atom, energy','فيزياء ذكاء اصطناعي تقنية طاقة'],
 math:['M5 7h6M8 4v6M14 7h6M5.500 15.500l5 5M10.500 15.500l-5 5M14 16h6M14 20h6','maths, numbers, calculate, equation, percent','رياضيات حساب أرقام معادلة'],
 paw:['M12 12c-3 0-6 4-5 6.500S10 20 12 20s4 1 5-1.500S15 12 12 12ZM5 9v2M9 5v2.500M15 5v2.500M19 9v2','animals, pets, dog, cat','حيوان قطة كلب'],
 tree:['M12 21v-7M12 14c-5 1-7-2-6-5-1-4 3-6 6-5 3-1 7 1 6 5 1 3-1 6-6 5Z','nature, tree, plants, environment, garden','طبيعة شجرة نبات حديقة'],
 people:['M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM3 19c0-3.500 2.500-5.500 6-5.500s6 2 6 5.500M16 5a3 3 0 0 1 0 6M17.500 14c2.300.8 3.500 2.500 3.500 5','people, friends, team, meeting','ناس أصدقاء فريق اجتماع'],
 work:['M3 8h18v12H3ZM9 8V5h6v3M3 13h18','job, work, office, career, interview, CV','عمل وظيفة مكتب مقابلة'],
 mic:['M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3','voice, speak, listen, talk','صوت تحدث استمع'],
 hand:['M7 12V6a1.500 1.500 0 0 1 3 0v4-6a1.500 1.500 0 0 1 3 0v6-5a1.500 1.500 0 0 1 3 0v6-3a1.500 1.500 0 0 1 3 0v6c0 4-2.500 6-6 6-3 0-4.500-1.500-6-4l-3-5c1-1.500 2.500-1 3 0Z','hello, hi, greeting, goodbye, how are you','مرحبا أهلا سلام']};
const cv0=document.createElement('canvas'),glow=document.createElement('canvas');glow.width=glow.height=32;{const x=glow.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(225,234,255,.75)');g.addColorStop(.45,'rgba(150,180,255,.16)');g.addColorStop(1,'rgba(150,180,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32)}
const sample=(w,h,draw)=>{cv0.width=w;cv0.height=h;const x=cv0.getContext('2d',{willReadFrequently:true});x.fillStyle=x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';draw(x);const d=x.getImageData(0,0,w,h).data,o=[];for(let i=0;i<w*h;i++)if(d[i*4+3]>120)o.push(i);return o};
const pick=(o,w,h,n,k)=>{if(!o.length)return null;const a=[],step=o.length/n;for(let i=0;i<n;i++){const j=o[Math.min(o.length-1,(i*step+Math.random()*step)|0)];a.push([((j%w)+Math.random()-w/2)/k,((j/w|0)+Math.random()-h/2)/k,(Math.random()-.5)*.06])}for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const shape=(name,n)=>{
 if(name==='logo'){const o=sample(400,400,x=>{x.scale(400/52,400/52);x.translate(2,2);x.fill(new Path2D(LOGO))});return pick(o,400,400,n,210)}
 if(name==='brand'){const W=900,H=760,m=Math.round(n*.52),a=sample(W,H,x=>{x.translate(W/2-215,40);x.scale(430/48,430/48);x.fill(new Path2D(LOGO))}),p=pick(a,W,H,m,430),b=sample(W,H,x=>{x.font='118px "Krona One",sans-serif';x.textAlign='center';x.textBaseline='middle';const k=Math.min(1,860/x.measureText('ALTHIVO').width);x.translate(W/2,640);x.scale(k,k);x.fillText('ALTHIVO',0,0)});return[...p,...(pick(b,W,H,n-m,430)||[])]}
 if(name.startsWith('text:')){const s=name.slice(5),W=1000,H=260,o=sample(W,H,x=>{x.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';x.font='600 170px Geist,"IBM Plex Sans Arabic",sans-serif';x.textAlign='center';x.textBaseline='middle';const k=Math.min(1,960/x.measureText(s).width);x.translate(W/2,H/2);x.scale(k,k);x.fillText(s,0,0)});return pick(o,W,H,n,400)}
 if(name.startsWith('mate:'))return Bots.points(name.split(':')[1],n).map(p=>[p[0]*.92,p[1]*.92,(Math.random()-.5)*.1,p[2]?1:2]);
 const p=PICS[name];if(p){const o=sample(360,360,x=>{x.scale(15,15);x.lineWidth=1.15;x.stroke(new Path2D(p[0]))});return pick(o,360,360,n,180)}
 return null};
class Field{
 constructor(cv,{n=1500,sky=170,accent='#9db8ff'}={}){const small=Math.min(innerWidth,innerHeight)<560;this.cv=cv;this.n=small?Math.round(n*.62):n;this.accent=accent;this.volume=0;this.lvl=0;this.prog=null;this.name='free';this.ring=true;this.m=this.n;this.goal=null;this.x=0;this.y=0;this.k=.3;this.cx=.5;this.cy=.42;this.ax=.5;this.ay=.42;this.ak=.3;this.t0=performance.now();this.turn=0;this.mx=0;this.my=0;
  this.P=[...Array(this.n)].map(()=>{const a=Math.random()*TAU,r=.8+Math.random()*2.6;return{x:Math.cos(a)*r,y:Math.sin(a)*r,z:Math.random()*2-1,u:0,v:0,w:0,s:Math.random()**3,p:Math.random()*TAU,b:.6+Math.random()*.4}});
  const g=Math.PI*(3-Math.sqrt(5));this.ball=this.P.map((_,i)=>{const y=1-2*(i+.5)/this.n,r=Math.sqrt(1-y*y);return[Math.cos(g*i)*r,y,Math.sin(g*i)*r]});
  this.sky=[...Array(small?Math.round(sky*.6):sky)].map(()=>[Math.random(),Math.random(),Math.random()**2,Math.random()*TAU]);
  this.move=e=>{this.mx=e.clientX/innerWidth-.5;this.my=e.clientY/innerHeight-.5};addEventListener('pointermove',this.move,{passive:true});this.last=performance.now();const go=now=>{if(!cv.isConnected){removeEventListener('pointermove',this.move);return}this.draw(now);requestAnimationFrame(go)};requestAnimationFrame(go)}
 to(name,{ring=true}={}){if(this.name===name&&this.ring===ring)return this;this.name=name;this.ring=ring;this.hue=name.startsWith('mate:')?Bots.hex(name.split(':')[2]||'cobalt'):null;const m=ring?Math.round(this.n*.74):this.n;this.m=m;this.goal=name==='ball'||name==='free'?null:shape(name,m);for(const p of this.P){const f=.6+Math.random()*1.6;p.u+=(-p.y)*f+(Math.random()-.5);p.v+=p.x*f+(Math.random()-.5);p.w+=(Math.random()-.5)*2}return this}
 at(x,y,k){this.cx=x;this.cy=y;this.k=k;return this}
 progress(p){this.prog=p;return this}
 level(v){this.volume=v;return this}
 draw(now){const cv=this.cv,d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W||document.hidden)return;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
  const x=cv.getContext('2d'),dt=Math.min(.033,(now-this.last)/1000);this.last=now;const t=(now-this.t0)/1000,q=calm.matches,e=1-Math.exp(-dt*5);this.ax+=(this.cx-this.ax)*e;this.ay+=(this.cy-this.ay)*e;this.ak+=(this.k-this.ak)*e;this.lvl+=(this.volume-this.lvl)*(1-Math.exp(-dt*(this.volume>this.lvl?22:7)));this.turn+=dt*(q?0:.28+this.lvl*1.4);
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
  for(const[a,b,c,f]of this.sky){x.globalAlpha=(.16+c*.6)*(q?1:.62+.38*Math.sin(t*(.6+c)+f));x.fillStyle='#fff';const r=.6+c*1.3,px=((a+t*.0016*(1+c*3))%1)*W-this.mx*c*26,py=b*H-this.my*c*26;x.fillRect(px,py,r,r)}
  const G=[],S=Math.min(W,H*1.15)*this.ak,ox=W*this.ax,oy=H*this.ay,ct=Math.cos(this.turn),st=Math.sin(this.turn),A=[[],[],[],[]],K=[],pull=this.name==='free'?0:q?60:26,damp=q?.5:Math.exp(-dt*6.2),lv=this.lvl;
  for(let i=0;i<this.n;i++){const p=this.P[i];let gx,gy,gz=0,lit=1,paint=0;
   if(i<this.m){if(this.goal){const g=this.goal[i%this.goal.length];gx=g[0]*(1+lv*.05);gy=g[1]*(1+lv*.05);gz=g[2];paint=g[3]===2;if(g[3]===1)lit=1.3;const j=q?0:.006+lv*.03;gx+=Math.sin(t*1.7+p.p)*j;gy+=Math.cos(t*1.3+p.p*2)*j}
    else if(this.name==='ball'){const b=this.ball[Math.floor(i*this.n/this.m)],w=1+(q?0:.03*Math.sin(t*1.4+b[1]*4))+lv*.42*Math.abs(Math.sin(b[0]*5+t*5)*Math.cos(b[1]*6-t*4)),X=b[0]*ct-b[2]*st,Z=b[0]*st+b[2]*ct,Y=b[1]*.95-Z*.31,D=b[1]*.31+Z*.95;gx=X*w*.8;gy=Y*w*.8;gz=D;lit=.3+.75*(D+1)/2}
    else{gx=p.x;gy=p.y}}
   else{const j=i-this.m,R=this.n-this.m,o=j%3,a=(j/R)*TAU+this.turn*(o===1?-.7:.45)*(this.prog==null?1:0)+(this.prog==null?0:-TAU/4),r=[1.24,1.33,1.46][o]+(o===2&&j%15<5?.05:0)+lv*.06;gx=Math.cos(a)*r;gy=Math.sin(a)*r;if(this.prog!=null)lit=((j/R)<=this.prog)?1.15:.16;else lit=o===2?.5:.95}
   if(this.name==='free'){p.u+=(Math.sin(p.y*2+t*.4+p.p)*.05-p.x*.01)*dt*8;p.v+=(Math.cos(p.x*2-t*.3+p.p)*.05-p.y*.01)*dt*8;p.x+=p.u*dt;p.y+=p.v*dt;p.u*=.99;p.v*=.99}
   else{p.u=(p.u+(gx-p.x)*pull*dt)*damp;p.v=(p.v+(gy-p.y)*pull*dt)*damp;p.x+=p.u*dt*6.4;p.y+=p.v*dt*6.4}p.z+=(gz-p.z)*e;
   const tw=q?1:.78+.22*Math.sin(t*2.2+p.p*3),al=lit*p.b*tw,sz=(.9+p.s*1.9)*(1+gz*.25)*(this.ak>.24?1.12:1);if(p.s>.55&&al>.35&&!paint)G.push(ox+p.x*S,oy+p.y*S,sz*(3+lv*2),al);if(paint){K.push(ox+p.x*S-sz*.6,oy+p.y*S-sz*.6,sz*1.2,Math.min(1,al*1.15));continue}A[al>.85?3:al>.6?2:al>.32?1:0].push(ox+p.x*S-sz/2,oy+p.y*S-sz/2,sz)}
  [.14,.42,.74,1].forEach((al,b)=>{x.globalAlpha=al;x.fillStyle=b===1?this.accent:'#fff';const l=A[b];for(let i=0;i<l.length;i+=3)x.fillRect(l[i],l[i+1],l[i+2],l[i+2])});
  if(K.length){x.fillStyle=this.hue;for(let i=0;i<K.length;i+=4){x.globalAlpha=K[i+3];x.fillRect(K[i],K[i+1],K[i+2],K[i+2])}}for(let i=0;i<G.length;i+=4){x.globalAlpha=G[i+3]*.8;const r=G[i+2];x.drawImage(glow,G[i]-r,G[i+1]-r,r*2,r*2)}x.globalAlpha=1}
}
return{Field,PICS,names:Object.keys(PICS)}})();
