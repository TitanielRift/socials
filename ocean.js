(()=>{
'use strict';
const $=q=>document.querySelector(q), all=q=>document.querySelectorAll(q);
let paused=false;
const sea=$('#water'),ctx=sea.getContext('2d'),reef=$('.reef');
let w,h,last=0,clock=0,frame,light,tilt=0,follow=0;
function resize(){
 w=sea.width=innerWidth;h=sea.height=innerHeight;
 light=ctx.createRadialGradient(0,0,0,0,0,1);light.addColorStop(0,'#acfaff');light.addColorStop(1,'#23e5ff00')
}
resize();addEventListener('resize',resize)
const motes=Array.from({length:135},(_,i)=>[Math.random(),Math.random(),Math.random(),i%8===0]);
function animal(x,y,size,phase,big){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(.06*Math.sin(phase));
 ctx.fillStyle=big?'#00101f99':'#001a29bd';
 // A single outline keeps the translucent fins and body at exactly the same opacity.
 if(big){
  const swing=Math.sin(phase*2.35), tip=.53+.026*swing, bend=.024*swing;
  ctx.beginPath();
  ctx.moveTo(-.525,.001);
  ctx.bezierCurveTo(-.503,-.04,-.345,-.099,-.164,-.093);
  ctx.bezierCurveTo(-.09,-.092,-.069,-.195,.044,-.222);
  ctx.bezierCurveTo(.021,-.177,-.003,-.097,.045,-.081);
  ctx.bezierCurveTo(.15,-.065,.258,-.021,.336,-.019+bend);
  ctx.bezierCurveTo(.392,-.017+bend,.44,-.152+bend,tip,-.181+bend);
  ctx.quadraticCurveTo(.461,-.067+bend,.452,bend);
  ctx.quadraticCurveTo(.453,.058+bend,tip-.034,.114+bend);
  ctx.bezierCurveTo(.424,.106+bend,.4,.016+bend,.336,.017+bend);
  ctx.bezierCurveTo(.248,.018,.112,.066,-.025,.075);
  ctx.bezierCurveTo(-.056,.08,-.021,.162,.059,.211);
  ctx.bezierCurveTo(-.069,.207,-.16,.125,-.202,.097);
  ctx.bezierCurveTo(-.233,.078,-.27,.089,-.352,.068);
  ctx.bezierCurveTo(-.42,.051,-.538,.026,-.525,.001);
  ctx.closePath();ctx.fill();
 }else{
 ctx.beginPath();ctx.moveTo(-.52,0);ctx.quadraticCurveTo(-.23,-.19,.33,-.029);
 let tail=.49+.052*Math.sin(phase*3)
 ctx.lineTo(tail,-.135);ctx.lineTo(.45,0);ctx.lineTo(tail,.14);ctx.lineTo(.33,.029);
 ctx.quadraticCurveTo(-.16,.19,-.52,0);ctx.fill();
 }
 ctx.restore()
}
function seaFrame(t){
 ctx.clearRect(0,0,w,h);
 reef.style.transform='translateY('+(-Math.min(2.6,scrollY*.0017))+'%)';
 for(const [a,b,z,bubble] of motes){
  const x=a*w+13*Math.sin(t*.42+z*28),y=h-((b*h+t*(4+z*13)+scrollY*z*.09)%h);
  ctx.globalAlpha=.22+.36*z+.12*Math.sin(t*1.6+a*62);
  if(bubble){ctx.strokeStyle='#89e7ff88';ctx.beginPath();ctx.arc(x,y,1+z*3,0,7);ctx.stroke()}
  else{ctx.save();ctx.translate(x,y);let r=1+z**4*4;ctx.scale(r,r);ctx.fillStyle=light;ctx.fillRect(-1,-1,2,2);ctx.restore()}
 }
 ctx.globalAlpha=.64;
 let x=w*1.1-(t%38)/19*(w*1.3);
 for(let i=0;i<6;i++)animal(x+i*21,h*.174+14*Math.sin(i*4+t*.6),15+i*2,i+t*2,false);
 let k=(t+69)%91;
 if(k<18)animal(w*1.6-k/18*w*2.2,h*.38,Math.min(h*1.52,Math.max(500,w*.81)),t*.72,true);
}
const a=new Image(),owls=[];
function mount(button){

const c=button.querySelector('canvas'),g=c.getContext('2d'),pi=Math.PI,S=Math.sin,C=Math.cos
function draw(time,blinkIdle=0,turn=0){
// Keep the V4 entrance and exit, insert a separate second sip and a pause.
const elapsed=time<4.4?time:time<7?4.4:time-2.6
const t=elapsed<2.5?elapsed*.6:elapsed<6.0?elapsed-1:elapsed<8.5?5+(elapsed-6)*.52:6.3+(elapsed-8.5)*.85
const u=time<4.4?t:time<7?time-1:t+2.6
function smooth(a,b){let v=Math.min(1,Math.max(0,(u-a)/(b-a)));return v*v*(3-2*v)}
function beat(a,b,c,d){return smooth(a,b)-smooth(c,d)}
const rest=beat(3.38,4.05,5.08,5.74),level=smooth(3,3.35)+smooth(5.88,6.32)
g.setTransform(1.11,0,0,1.11,158,90);g.clearRect(-160,-110,820,820)
function easeLid(b){return Math.max(0,Math.min(1,(b-.84)/.16))}function ease(x,y){let u=Math.max(0,Math.min(1,(t-x)/(y-x)));return u*u*(3-2*u)}
const pulse=(a,b,c,d)=>ease(a,b)-ease(c,d), lift=pulse(1.42,2.38,4.17,5.01), sip=beat(2.44,2.99,3.38,3.94)+beat(5.14,5.73,6.4,6.78), up=pulse(.48,1.42,5.03,5.83), kick=pulse(5.62,5.86,6.63,7.44), blink=blinkIdle+pulse(.15,.23,.27,.39)+beat(4.06,4.38,5.34,5.66)+beat(5.78,5.95,6.45,6.8)+pulse(5.28,5.53,5.61,5.74)+pulse(7.14,7.24,7.26,7.4), gulp=beat(3,3.18,3.2,3.44)+beat(5.92,6.1,6.16,6.38),nod=13*pulse(.22,.62,1.3,1.98)+8*lift-13*sip-6*gulp+10*pulse(5.08,5.48,5.58,5.78)-13*kick+3*S(t*pi/2), h=kick*Math.exp(-3*(t-5.62))*S((t-5.62)*22), dark='#070d24',gold='#ffb836'
function save(){g.save()}function end(){g.restore()}
function path(d,f,s,w=4){let p=typeof d=='string'?new Path2D(d):d;if(f){g.fillStyle=f;g.fill(p)}if(s){g.lineJoin='round';g.lineCap='round';g.strokeStyle=s;g.lineWidth=w;g.stroke(p)}return p}
function oval(x,y,r,b,...args){let p=new Path2D();p.ellipse(x,y,r,b,0,0,2*pi);return path(p,...args)}
function grad(x,y,u,v,...colors){let p=g.createLinearGradient(x,y,u,v);colors.forEach((color,i)=>p.addColorStop(i/(colors.length-1),color));return p}
function sprite(d){save();g.clip(new Path2D(d));g.drawImage(a,0,0);end()}
function mirror(i){save();g.translate(268,0);g.scale(i,1);g.translate(-268,0)}
function glow(x,y,r,color){let k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,color);k.addColorStop(1,'#ffb30000');oval(x,y,r,r,k)}
const reach=pulse(.12,.79,5.53,6.15),sweep=pulse(.8,1.56,4.92,5.56),back=t<.8||t>5.56
const x=268-277*(reach-sweep), size=.59+.16*reach+.21*sweep+.065*sip
const tilt=.32-.765*sip-.065*gulp, k=S(tilt),co=C(tilt)
const y=341+85*rest+12*level*(1-sip)*sweep+47*reach-31*sweep+21*S(pi*sweep)-lift*(357-258-nod-Math.max(0,-k)*18)
const follow=pulse(1.09,1.53,4.93,5.33)
const blue='#00e6ff'
const hold=pulse(.27,.53,5.84,6.03)
function grasp(){
save();g.translate(x,y);g.scale(size,size*co)
const ink=grad(-158,70,-96,45,'#13224c','#354e91','#243770')
save()
g.translate(-131,66);g.rotate(-.53*(1-hold));g.scale(hold,hold);g.translate(131,-66)
path('M-125 91 Q-157 89 -151 57 Q-145 33 -118 39 Q-99 41 -101 56 Q-103 69 -115 72 Q-110 54 -127 61 Q-138 73 -125 91Z',ink,dark,5)
path('M-148 57 Q-143 37 -118 41 Q-139 46 -148 57M-105 50 Q-99 55 -112 68 L-110 59Z',blue)
path('M-148 71 Q-141 54 -124 57 Q-101 58 -103 75 L-112 84 Q-119 73 -127 79 Q-135 91 -148 71Z',ink,dark,4)
path('M-132 83 Q-116 64 -108 77 L-112 81 Q-121 71 -132 83',blue)
end();end()}
if(back){arm(1,true);if(reach>0)mug();if(hold)grasp()}
path('M157 280 Q268 307 379 280 L372 394 Q386 484 352 510 L183 510 Q144 470 157 280','#18234b',dark,5);const wing=grad(82,340,155,470,'#33569a','#24346b','#111936')
path('M169 313 Q60 514 206 524 L330 524 Q476 514 367 313Z','#1b2850',dark,6);sprite('M204 292 L334 292 347 337 363 406 403 503 410 578 126 578 131 505 174 395 190 326Z')
glow(268,399,48+kick*42,'#fff37c99')
save();g.translate(268,310+nod);g.rotate(turn-.092*pulse(.28,.92,1.28,2.1)-.017*sip+.036*h);g.translate(-268,-310)
if(kick)for(let i of [1,-1]){mirror(i);save();g.translate(145,140);g.rotate((kick+.4*h)*.24);g.translate(-145,-140);sprite('M42 0H212L226 120 108 171 30 157Z');end();end()}
sprite('M0 0 H536 V287 L402 302 Q382 310 344 303 Q291 345 208 311 L186 302 145 307 0 295Z')
for(let i of [1,-1]){
mirror(i)
let eye='M143 197 Q180 151 221 178 Q251 193 242 238 Q225 276 179 260 Q148 247 151 201Z'
if(blink>.001||kick>0){
save();g.clip(new Path2D('M137 193 Q186 146 228 174 Q254 196 243 247 L224 267 167 265 137 233Z'))
let y=162+70*blink, b=24*blink
if(kick>0){
oval(199,216,51,51,'#f7e6cc')
save();g.translate(199,218);g.scale(1+.19*kick,1+.19*kick);g.translate(-199,-218);sprite('M142 166H243V267H142Z');end()
oval(216,220,21*kick,23*kick,'#2a1005');oval(213,198,12*kick,12*kick,'white');oval(227,217,3*kick,3*kick,'white')
}
if(blink>0){
path('M130 142H254V'+y+' Q204 '+(y+b)+' 141 '+(y-12)+'Z',grad(0,165,0,249,'#e5c4aa','#ffefd7'))
save();g.globalAlpha=easeLid(blink);path('M139 276V'+(y-12)+' Q204 '+(y+b)+' 252 '+y+' V276Z','#f8e6d2');end()
path('M144 '+(y-12)+' Q197 '+(y+b+5)+' 239 '+y,null,'#151326',8)
}
end()}
end()}
end()
function arm(i,rear){
mirror(i)
const left=i===1, w=left?pulse(.16,.52,5.84,6.11):pulse(.96,1.52,4.96,5.42)
const grip=left?sweep:w, curl=left?pulse(.91,1.53,4.96,5.46):w
const mix=(a,b,u)=>a+(b-a)*u
let X=left?mix(106,x-size*137,w):mix(106,258,w)
let Y=mix(524,y+size*(left?66*co:137*co+Math.abs(k)*58),w)
let tuck=S(pi*grip),ex=119-9*w+16*grip-10*tuck,ey=390-22*w+34*tuck-9*lift
if(left){ex-=w*(35+16*lift);ey+=w*(21-3*lift)}else{ey+=w*43;ex+=w*8}
let arc=left?-78*w*Math.min(1,Math.max(0,(ex-X-40)/104)):0;let lag=5*S(2*pi*grip)
let angle=mix(1.69,2.38,w)-2.34*curl-.26*lift
if(left)angle=mix(1.69,2.61-2.95*sweep-.35*lift,w);else angle=mix(1.69,.06,w)-.26*lift
let s=S(angle),d=C(angle)
save()
g.translate(154,317);g.rotate(.15*kick+.09*h);g.translate(-154,-317)
if(!rear)oval(ex+24,ey-23,47,38,grad(ex,ey-53,ex,ey+17,'#24396b','#112044'),dark,5)
function feather(bx,by,tx,ty,width,bend,tint){
let vx=tx-bx,vy=ty-by,l=Math.max(1,Math.hypot(vx,vy)),nx=-vy/l,ny=vx/l
function at(u,v){return [bx+vx*u+nx*v,by+vy*u+ny*v].join(' ')+' '}
function leaf(w,a=0,b=1){return 'M'+at(a,0)+'C'+at(a+.18,w+bend)+at(.75,w*.79+bend)+at(b,0)+'C'+at(.74,-w*.61+bend)+at(.12,-w+bend)+at(a,0)+'Z'}
let p=path(leaf(width),grad(bx,by,tx,ty,'#172448','#243669','#375994'),dark,5)
save();g.clip(p)
path('M'+at(.48,width*1.12+bend)+'Q'+at(.82,width*.27+bend)+at(.87,bend*.35)+'Q'+at(.8,-width*.30+bend)+at(.54,-width*.85+bend)+'L'+at(1.12,-width)+at(1.1,width)+'Z',tint)
path('M'+at(.15,0)+'Q'+at(.42,-width*.71+bend)+at(.79,bend*.5)+'Q'+at(.5,bend)+at(.15,0),'#101e474d')
end()
}
const tip=(u,v)=>[X+u*d-v*s,Y+u*s+v*d+lag]
let f=tip(-49+32*w,-37+13*w),p=tip(-67+48*w,39-16*w)
save();if(left&&back&&!rear)g.globalAlpha=1-w
feather(ex+40-33*grip,ey-32+7*grip+17*lift,...f,42-9*w,4-arc,blue)
feather(ex+13-16*grip,ey-34+4*grip+16*lift,X,Y,59-18*w,11-9*w-arc,blue)
feather(ex+2-8*grip,ey-45+18*grip+16*lift,...p,46-11*w,4-arc,blue)
end()
if(!rear){
let jointX=ex+13-12*grip,jointY=ey+4-18*grip-6*lift
feather(173-15*grip,319,jointX-38+3*lift,jointY-16,40-2*lift,8,blue)
feather(183-18*grip,322,jointX+12+2*lift,jointY+5,43-2*lift,-7,blue)
}end();end()}
function mug(){
save();g.translate(x,y);g.scale(size,size)
let b=135*co,top=90*k,base=60*k
save();g.scale(-1,co)
path('M73 33 C156 -4 150 100 72 105',null,dark,28)
path('M73 33 C156 -4 150 100 72 105',null,gold,17)
end()
let body=grad(-90,0,90,0,'#11213e','#336486','#193a60','#101836')
path('M-90 0 A90 '+Math.max(.01,Math.abs(top))+' 0 0 1 90 0 Q87 '+b+' 60 '+b+' Q0 '+(b+2*Math.abs(base))+' -60 '+b+' Q-87 '+b+' -90 0Z',body,dark,5)
function band(v,r,d,color){
let z=v*co,curve=r*k
path('M'+(-r)+' '+z+' Q0 '+(z+2*curve)+' '+r+' '+z+' l-3 '+d+' Q0 '+(z+d+2*curve)+' '+(3-r)+' '+(z+d)+'Z',color)}
band(89,80,12*co,'#00e6ff');band(114,72,5*co,gold)
if(k>0){
oval(0,0,90,top,'#ffca65',dark,4)
save();g.clip(oval(0,0,81,top*.86,grad(0,-top,0,top,'#935739','#ffe3ad')))
g.translate(0,(3+12*level)*co)
oval(0,0,81,top*.86,grad(0,-top,0,top,'#321208','#783311'),'#d98742',2)
path('M-54 -3 Q-19 '+(-top*.72)+' 26 -6 T62 -5',null,'#f2ae62',2)
end()
}else{
oval(0,b,60,-base,'#12223e',dark,4);oval(0,b,49,-base*.78,'#203c55','#e6ac58',3);oval(0,b,39,-base*.57,'#101d36')
}
path('M-90 0 A90 '+Math.max(.01,Math.abs(top))+' 0 0 '+(top>0?0:1)+' 90 0',null,'#ffce69',7)
save();g.translate(0,87*k);g.scale(1,co)
path('M-22 49L0 28 22 49 13 79H-13Z','#ffd574',dark,4)
path('M0 39L10 56 0 70 -10 56Z','#ff9200')
glow(0,55,26,'#ffeb6d99')
for(let j=-1;j<=1;j++){
save();g.globalAlpha=reach*.65*(1-.82*lift);let z=36*j;path('M'+z+' -10 c'+(28*S(4*t+j))+' -30 '+(-29*C(4*t+j))+' -44 0 -87',null,grad(0,-10,0,-98,'#fff4d8','#fff4d800'),7);end()}
end();end()}
if(!back){arm(1);mug();grasp()}else arm(1,false);arm(-1)
}
let start=null,cups=0,clear,old;
const say=button.querySelector('.speech')
button.onclick=()=>{
 const t=performance.now();
 if(start===null){start=t;cups++;button.classList.add('drinking');say.textContent=['Kaffee an!','Noch einer?','Jetzt bin ich wach!'][(cups-1)%3]}
 else say.textContent='Erst austrinken!'
 clearTimeout(clear);clear=setTimeout(()=>say.textContent='',2100)
 if(paused){start=null;button.classList.remove('drinking')}
}
owls.push((now,t)=>{
 let elapsed=start===null?0:(now-start)/1000;
 if(elapsed>=13.1||paused){start=null;elapsed=0;button.classList.remove('drinking')}
 const blink=paused||elapsed?0:Math.max(0,1-Math.abs(t%5.8-3.1)*9)
 const angle=paused||elapsed?0:Math.round((Math.sin(t*1.6)*.042+follow)*110)/110;
 const key=[elapsed,blink,angle].join(':');
 if(key!==old){draw(elapsed,blink,angle);old=key}
})
draw(0)
}
a.onload=()=>all('.owl').forEach(mount)
a.src='assets/lumo-titaniel.webp'
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')tilt=(e.clientX/innerWidth-.5)*.24})
function loop(now){
 if(!paused)frame=requestAnimationFrame(loop)
 if(!paused && now-last<32)return
 if(!paused)clock+=Math.min(.08,(now-last)/1000)
 last=now;follow+=(tilt-follow)*.15;
 seaFrame(clock);for(const owl of owls)owl(now,clock)
}
function motion(){
 cancelAnimationFrame(frame);if(paused)document.getAnimations().forEach(effect=>effect.finish && effect.effect?.getTiming().iterations===1 && effect.cancel());document.documentElement.classList.toggle('still',paused)
 const label=paused?'Animationen starten':'Animationen pausieren'
 $('#still').title=label;$('#still').setAttribute('aria-label',label);$('#still').textContent=paused?'▶':'Ⅱ'
 loop(performance.now())
}
$('#still').onclick=()=>{paused=!paused;motion()};motion();
const reveal=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting){
 if(!paused)r.target.animate([{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
 reveal.unobserve(r.target)
}},{threshold:.04})
all('.platform,.clip-card,.lumo-card,.poster,.schedule-list').forEach(el=>reveal.observe(el))
let movie=$('#cinema'),video=$('video')
const loading=$('#loading'),download=movie.querySelector('a');
let controller;
async function trailer(e){
 e.preventDefault();movie.showModal();
 if(!video.src){
  const job=controller=new AbortController();
  const parts=Array(31);let next=0,done=0;
  loading.textContent='Trailer lädt …';
  async function readParts(){
   while(next<parts.length){
    const i=next++;
    const response=await fetch('assets/film/teil-'+String(i).padStart(2,'0')+'.bin',{signal:job.signal});
    if(!response.ok)throw Error();
    parts[i]=await response.arrayBuffer();
    if(parts[i].byteLength!==(i===30?19504:735000))throw Error();
    if(job.signal.aborted)return;
    loading.textContent='Trailer lädt · '+Math.floor(++done/31*100)+' %';
   }
  }
  try{
   await Promise.all(Array.from({length:6},readParts));
   if(job.signal.aborted)return;
   const file=new Blob(parts,{type:'video/mp4'});
   video.src=download.href=URL.createObjectURL(file);
   download.hidden=false;loading.textContent='';
  }catch{
   if(!job.signal.aborted){job.abort();loading.textContent='Laden fehlgeschlagen. Bitte schließen und noch einmal öffnen.'}
   return
  }
 }
 if(movie.open)video.play().catch(()=>{loading.textContent='Zum Starten auf Play tippen. '})
}
video.onplaying=()=>loading.textContent='';
all('[data-play]').forEach(el=>el.onclick=trailer)
movie.querySelector('button').onclick=()=>movie.close();
movie.onclose=()=>{controller?.abort();video.pause()};
movie.onclick=e=>{if(e.target===movie)movie.close()}
let enabled=false,seq=0,timer,live='',error=false,checked=false
const consent=$('#consent'),sync=$('#sync'),when=$('#when'),status=$('#status');
const dt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
function display(){
 const now=new Date(),date=dt.format(now).replace(' ','T')
 let label='Geplant · '+nextMorning(now)+' Uhr';
 if(date<'2027-01-06T08:00' && date>='2026-12-22T00:00')label='Geplant · '+(date.slice(11)<'08:00'?'heute':'morgen')+' ca. 8 Uhr'
 status.textContent=live?'LIVE · '+live+' ↗':(error?'Status unbekannt · ':checked?'Offline · ':'')+label;
 when.href=live?'https://www.twitch.tv/titanielde':'#streamplan';when.classList.toggle('live',!!live);
}
async function read(path){
 const res=await fetch('https://decapi.me/twitch/'+path+'/titanielde',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8500)})
 if(!res.ok)throw Error();return (await res.text()).trim()
}
async function update(){
 clearTimeout(timer);const current=++seq;
 if(!enabled||document.hidden)return
 let game='',failed=false
 try{
  const result=await read('uptime')
  if(/\d+\s*(seconds?|minutes?|hours?|days?)/i.test(result)){
   game='Auf Twitch zuschauen'
   if(current===seq){const title=await read('game').catch(()=>'');if(title&&title.length<70&&!/error|unknown|not found|offline/i.test(title))game=title}
  }else if(!/^(?:titanielde is )?offline[.!]?$/i.test(result))throw Error()
 }catch{failed=true}
 if(current!==seq)return
 live=game;error=failed;checked=true;sync.textContent='Stopp';display();timer=setTimeout(update,120000)
}
sync.onclick=()=>{if(!enabled){consent.returnValue='';consent.showModal();return}
 enabled=false;clearTimeout(timer);seq++;checked=false;error=false;live='';sync.textContent='Live-Status prüfen';display()}
consent.onclose=()=>{if(consent.returnValue==='yes'){enabled=true;sync.textContent='Prüfe …';update()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){display();if(enabled)update()}})
display();setInterval(display,30000)
})()
