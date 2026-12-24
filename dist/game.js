const ink='#102448', snow='#fff', yellow='#ffe24a'
const bundledArt={} // Filled in by build.mjs
function artFile(name){
 const img=new Image()
 img.src=bundledArt[name]||name+'.webp'
 return img
}
const sheets=[0,1,2,3].map(artFile)
const heroes=artFile('heroes'),caseArt=artFile('kukri')
for(const n of suitSheets.slice(1))sheets.push(artFile('suit-'+n))
let arrival=null,slotNoticeUntil=0
let mode='home',run,controls=[],effects=[],bursts=[],banner=0,shake=0,red=0,flash=0,sound=true,ac,mix,high=0,pausedFrom='home',pointer=null,key=0
try{high=+localStorage.surgeRecord||0;sound=localStorage.surgeMute!=='1'}catch{}
function audio(){
 try{if(!ac){
  ac=new (window.AudioContext||window.webkitAudioContext)()
  mix=ac.createGain();mix.gain.value=sound?1:0;mix.connect(ac.destination)
 }if(ac.state==='suspended')ac.resume()}catch{}
}
function beep(f,end,len=.08,vol=.035,type='sine',delay=0){
 if(!sound||!ac)return
 const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(mix);o.start(t);o.stop(t+len+.01)
}
function jingle(win){(win?[392,523,659,784,1046]:[294,220,165,110]).forEach((n,i)=>beep(n,n,.36,.08,'triangle',i*.115))}
function tones(notes,step,duration,volume,type='triangle',delay=0){
 notes.forEach((f,i)=>beep(f,f,duration,volume,type,delay+i*step))
}
function waveCue(wave){
 const titan=wave===5
 if(run.five){
  // Two low drums and a minor call distinguish the island waves.
  for(const d of (titan?[0,.14,.28,.52]:[0,.18]))beep(175,49,.38,.145,'sine',d)
  if(titan){
   tones([196,185,147,98],.18,.67,.09,'sawtooth',.12)
   beep(740,185,1.05,.052,'triangle')
  }else tones([294,349,440,587],.091,.36,.095,'triangle',.17)
 }else if(titan){
  beep(145,37,.95,.14,'sawtooth')
  tones([220,165,110],.19,.54,.106,'triangle')
 }else tones([392,523,659],.098,.31,.094)
}
function beginWave(){
 changeMode('play')
 emit('wave',1)
}
function text(str,x,y,size,col=snow,stroke=null,l=3,extra=0,align='center'){
 c.font='700 '+size+'px LastAdFont,sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round'
 y+=size*.056
 if(stroke){c.strokeStyle=stroke;c.lineWidth=l+extra;c.strokeText(str,x,y)}
 if(extra){c.lineWidth=extra;c.strokeStyle=col;c.strokeText(str,x,y)}
 c.fillStyle=col;c.fillText(str,x,y)
}
function squadTag(n,x,y,k){
 at(x,y,k,()=>{
 const w=30+String(n).length*13
 rect(-w/2,-14,w,27,'#083787',9,ink,4)
 rect(-w/2,-16,w,25,grad(-16,25,'#36aeff','#1463e8'),8,'#b1faff',2)
 poly('#0c4388',-6,12,6,12,0,18)
 oval(-w/2+12,-7,4,4,snow);rect(-w/2+5, -2,14,6,snow,[5,5,1,1])
 text(n,9,-3,19,snow,ink,2,.8)
 })
}
function logo(y,k){
 at(0,y,k,()=>{
 c.transform(1,-.04,-.12,1,0,0)
 for(let j of [-1,1])at(0,0,j,()=>{
  for(let i=0;i<3;i++){
   const x=172-i*14,h=-18+i*16
   poly(ink,90,h-5,x+9,h-5,x-8,h+13,90,h+13)
   poly(i===0?'#fff693':'#ffac13',90,h,x,h,x-9,h+9,90,h+9)
  }
 },1)
 for(let i of [0,1]){
  const yy=i?24:-24
  at(0,yy,1,()=>{
   const word=i?'AD':'LAST'
   for(let z=7;z>=0;z-=7)text(word,0,z,63,z?'#1348ac':snow,ink,12,5)
   text(word,0,4,63,i?'#dc4c0f':'#4097ed',null,0,5)
   text(word,0,0,63,i?grad(-23,44,'#ffff87','#ffdb17','#ff9707'):grad(-22,44,'#fff','#fff','#b5eaff'),null,0,5)
  },1.04)
 }
 })
}
function sprite(kind,frame,x,y,size){
 const a=sheets[kind],r=a.naturalWidth/4
 c.drawImage(a,frame%4*r,floor(frame/4)*r,r,r,x-size/2,y-size*.938,size,size)
}
function enemy(f,home=false){
 const y=floorY(f.z),x=laneX(f.x,y),b=f.boss
 const size=(b?min(217,W*(fiveRoad?.375:.48))*(.54+f.z*.54):min(65,W*.155)*(fiveRoad?.73:1)*(.42+.59*f.z)*(f.heavy?1.42:1))
 let k=floor(clock*(b?7:12)+(f.seed||0))%8
 const hit=f.flash>0
 oval(x+size*.06,y-size*.02,size*.39,size*.12,'#18264655')
 if(b&&f.slam>0){oval(x,y,size*.54,size*.17,'#ff583c77')}
 at(x,y,hit?1.045:1,()=>{
  sprite(b?2:1,k,0,f.slam>0?-sin(f.slam/.24*Math.PI)*23:0,size)
 })
 if(f.hp<f.max&&!b){
  const w=size*.74
  rect(x-w/2,y-size-2,w,5,ink,3)
  rect(x-w/2+1,y-size-1,(w-2)*f.hp/f.max,3,'#ff4745',2)
 }
}
function team(x,n,home){
 if(!n)return
 const tot=min(57,n),cols=home?4:Math.ceil(Math.sqrt(tot*1.34)),rows=Math.ceil(tot/cols)
 let s=min(76,roadSize*.176,roadSize*(home?.49:fiveRoad?.213:.332)/(cols*.62),174/(1+.39*(rows-1)))
 if(n<=3)s=min(81,s)
 const xc=laneX(x,base),yy=base-(rows-1)*s*.21
 if(!home&&(run.backup||run.rush||run.permaRush)){
  const hue=run.backup?'#62f7ff':'#ffad21'
  c.beginPath();c.ellipse(xc,base-s*.33,s*cols*.325+5,s*(.61+rows*.176),0,0,TAU)
  c.fillStyle=hue+'30';c.fill();c.lineWidth=3;c.strokeStyle=hue;c.stroke()
 }
 for(let j=0;j<tot;j++){
  let row=floor(j/cols),count=min(cols,tot-row*cols),y=yy+row*s*.4
  let xx=laneX(x,y)+(j%cols-(count-1)/2)*s*.61
  oval(xx+s*.055,y,s*.306,s*.117,'#16244765')
  sprite(equipped?equipped+3:0,floor(clock*12+j*2.5)%8,xx,y,s)
  if((home||flash>0)&&row===0&&sin(clock*23+j*7)>.13){
   at(xx+s*.222,y-s*.931,s*.014,()=>{
    poly('#ffa419',-5,1,-12,-12,-4,-10,1,-23,5,-9,12,-12,5,1)
    poly('#fffbd2',-4,0,0,-16,5,0)
   })
  }
 }
 squadTag(n,xc,yy+(rows-1)*s*.4+22,home?1.17:1.08)
}
function lockIcon(x,y,k,col){
 at(x,y,k,()=>{
  c.beginPath();c.arc(0,-3,4,Math.PI,TAU);c.lineWidth=2.5;c.strokeStyle=col;c.stroke()
  rect(-6,-3,12,10,col,2);oval(0,1,1.55,1.55,ink)
 })
}
function gate(x,z,type,n,bar,glow=0){
 let y=floorY(z),xx=laneX(x,y),wide=min(176,edge(y)*(fiveRoad?.201:.316)),k=max(wide/130,fiveRoad?.414:.50)
 let [hi,mid,low,aura]=type==='lock'?['#f6c3ff','#b43bff','#6207cd','#e77cff']:n<0?['#ffc6be','#ff4733','#b4072c','#ff7054']:type==='farm'?['#bbffff','#00bcff','#0056cd','#3beeff']:['#d8ffbb','#51e547','#02874e','#70ff57']
 at(xx,y,k,()=>{
 const h=type==='mod'?76:98
 oval(0,-2,68,10,'#0b1b4344')
 rect(-58,-h,116,h-2,grad(-h,h,mid+'ee',low+'df',mid+'85'),5)
 poly('#ffffff25',-55,-h+2,12,-h+2,-44,-4,-56,-4)
 rect(-58,-h,116,5,hi)
 for(let j of [-1,1]){
  at(56*j,0,j,()=>{
   rect(-4,-h-4,11,h+3,low,2,ink,2)
   rect(-3,-h-3,5,h,hi,2)
   rect(2,-h-2,4,h-1,mid,1)
   for(let b of [0,1]){
    const v=b?-h-6:-17
    rect(-7,v,18,19,low,3,ink,2)
    rect(-7,v,18,13,mid,3);rect(-6,v,16,4,hi,2)
    rect(-3,v+6,10,3,hi,1)
   }
  },1)
 }
 rect(-49,-6,98,5,aura,2)
 rect(-47,-5,94,2,snow)
 if(type==='farm'){
  c.beginPath()
  for(let i=0;i<=60;i++){let a=i/60*TAU;c.lineTo(16*sin(a),-h+17+8*sin(a*2))}
  c.strokeStyle=ink;c.lineWidth=9;c.stroke();c.strokeStyle=snow;c.lineWidth=5;c.stroke()
  for(let i=0;i<4;i++)rect(-44+22*i,-20,20,7,i<bar?'#fff881':'#084696',2)
 }
 if(type==='lock'){
  rect(-46,-h+7,92,23,'#321058',6);rect(-44,-h+9,88*bar/1000,19,'#9243c9',4)
  lockIcon(-30,-h+18,1,snow);text(bar,9,-h+18,fiveRoad?23:20,snow,ink,2,.5)
 }
 if(glow)rect(-51,-h+3,102,h-9,'#ffffff39')
 const str=n>0?'+'+n:n
 text(str,0,-h/2+(type==='mod'?0:6),String(str).length===2?49:40,snow,ink,6,2.2)
 },max(k*.93,min(.76,k*1.24)))
}
function tracer(x1,y1,x2,y2,p,s,blue=false){
 const x=x1+(x2-x1)*p,y=y1+(y2-y1)*p
 c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y1,x2-x1)+Math.PI/2)
 rect(-3*s,-7*s,6*s,24*s,blue?'#21eaff':grad(-7*s,24*s,'#fff444','#ff9406','#ff5d0022'),3*s)
 rect(-1.6*s,-7*s,3.2*s,16*s,'#ffffdf',2*s)
 c.restore()
}
function attract(){
 for(let i=0;i<5;i++){
  let z=.025+.063*i
  for(let j=-1;j<=1;j++)enemy({z:z-abs(j)*.021,x:j*.38,seed:i*7+j+3},true)
 }
 gate(0,.347,'mod',-12)
 for(let i=0;i<3;i++){
  let z=.445+.103*i
  for(let j=-1;j<=1;j++){
   if(i===2&&j!==0)continue
   enemy({z:z-abs(j)*.037,x:j*.409,seed:i*3+j+2,heavy:i===2},true)
  }
 }
 gate(-1,.543,'farm',1,floor(clock*3)%5)
 gate(1,.543,'lock',99,1000)
 let k=min(1,roadSize/430)
 for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
  tracer(i*50*k+12,base-69,i*27*k,floorY(.661),(clock*1.6+j/3+i*.08+1)%1,k)
 }
 team(0,7,true)
}
// The fixed gate slides back while a completed bonus comes forward.
function gateDepth(x){
 const pickup=run.gates.find(g=>g.x===x&&g.n===g.limit)
 if(!pickup)return .535
 return .535-.204*clip((pickup.z-.24)*6,0,1)*clip((1-pickup.z)*4,0,1)
}
function pickupChime(){
 // A short coin strike followed by a softer, longer high note.
 for(const [pitch,delay,length] of [[988,0,.15],[1480,.085,.43]]){
  beep(pitch,pitch,length,.069,'sine',delay)
  beep(pitch*2.006,pitch*2,length*.6,.018,'sine',delay)
  beep(pitch*.54,pitch,.033,.028,'triangle',delay)
 }
}
function shatterSound(volume){
 // Brittle attack followed by small, unevenly spaced glass chinks.
 if(ac&&sound){
  const size=Math.ceil(ac.sampleRate*.11),buf=ac.createBuffer(1,size,ac.sampleRate)
  const samples=buf.getChannelData(0)
  let previous=0
  for(let i=0;i<size;i++){
   const n=Math.random()*2-1
   samples[i]=(n-previous)*.095*volume*Math.exp(-i*6/size)
   previous=n
  }
  const src=ac.createBufferSource()
  src.buffer=buf;src.connect(mix);src.start()
 }
 beep(1240,318,.064,.054*volume,'triangle')
 for(const [f,d] of [[2110,0],[3457,.013],[1523,.033],[2786,.056],[4080,.078],[1871,.125],[3221,.175],[2465,.239]]){
  beep(f,f*.953,.112+d*.42,.034*volume*(1-2.3*d),'sine',d)
 }
}
function emit(kind,v){
 if(kind==='arrival'){
  if(!v.caught||v.n>0){
   arrival={...v,at:run.time,z:1}
   if(v.caught)pickupChime()
   else shatterSound(v.n>0?1:.45)
  }
  return
 }
 if((kind==='count'&&v.z===.535)||(kind==='shot'&&['farm','lock'].includes(v.kind)))v.z=gateDepth(v.x)
 if(kind==='full'){
  slotNoticeUntil=run.time+2
  tones([392,523],.09,.21,.065)
  return
 }
 if(kind==='ready'){tones([659,988,1319,1568],.095,.45,.085,'sine');return}
 if(kind==='power'){
  if(v==='rush'){beep(190,1190,.49,.11,'triangle');tones([523,784,1047],.06,.24,.075)}
  else{tones([392,587,784,587],.07,.28,.09);beep(260,640,.38,.054)}
  return
 }
 if(kind==='expire'){tones([659,494,330],.087,.235,.078);return}
 if(kind==='max'){tones([880,1320],.065,.29,.078,'sine');return}
 if(kind==='arrow'){
  beep(710,185,.105,.104,'triangle')
  beep(1690,650,.39,.048,'sine',.028)
  return
 }
 if(kind==='land'){
  beep(308,61,.17,.115,'triangle')
  if(v.hit)beep(145,52,.3,.08,'sawtooth')
  else if(v.clear)tones([660,988],.052,.135,.052,'sine',.03)
  const x=laneX(v.x,base)
  for(let i=0;i<10;i++)effects.push({x,y:base,t:.24,dx:(Math.random()-.5)*180,dy:-140*Math.random(),col:v.hit?'#ff473c':'#ffe1a7'})
  return
 }
 if(kind==='cover'){
  const y=floorY(v.z)
  bursts.push({x:laneX(run.x,base),y:base-72,tx:laneX(v.x,y),ty:y-16,t:0,s:1,blue:true})
  return
 }
 if(kind==='wave'){
  banner=1.25;waveCue(v)
 }else if(kind==='shot'){
  flash=.083
  const yy=floorY(v.z),to=laneX(v.x,yy),from=laneX(run.x,base),sz=min(1,roadSize/440)
  const num=min(8,Math.ceil(run.count/3))
  for(let i=0;i<num;i++){
   let off=((i+.5)/num-.5)*sz
   bursts.push({x:from+off*(fiveRoad?70:124),y:base-64,tx:to+off*(v.boss?100:30),ty:yy-(v.boss?54:22),t:-Math.random()*.04,s:sz})
  }
  beep(192,46,.067,.023,'triangle')
 }else if(kind==='count'){
  const good=v.amount>0
  if(!v.amount)return
  if(!good){shake=.16;red=.18;beep(119,36,.2,.12,'triangle')}
  else if(!v.fromGate&&v.amount!==99)beep(587,880,.135,.055)
  effects.push({txt:(good?'+':'')+v.amount,x:clip(laneX(v.x,floorY(v.z)),-W/2+38,W/2-38),y:floorY(v.z)-(good?95:64),t:.79,col:good?'#9cff6d':'#ff655d'})
 }else if(kind==='flip'){
  beep(530,1230,.18,.07)
 }
 if(['pop','flip','count'].includes(kind)||kind==='shot'&&v.hit){
  const large=kind!=='shot',y=floorY(v.z)-25
  for(let i=0;i<(large?13:3);i++){
   effects.push({x:laneX(v.x,y+25),y,t:.16+Math.random()*(large?.31:.05),dx:(Math.random()-.5)*260,dy:-Math.random()*215,col:kind==='pop'?(i%2?'#ff4d33':'#ffb928'):i%2?'#fff':'#ffde24'})
  }
 }
}
function archer(a){
 const y=floorY(a.z),x=laneX(a.x,y)
 const d=min(64,edge(y)*.212)
 oval(x,y,d*.43,d*.13,'#25194373')
 sprite(3,floor(clock*6+a.seed)%8,x,y,d*(a.flash>0?1.05:1))
 rect(x-d*.41,y-d-5,d*.82,7,ink,4)
 rect(x-d*.41+1,y-d-4,(d*.82-2)*a.hp/a.max,5,'#ff6362',3)
}
function incoming(a,mark){
 const x=laneX(a.target,base),x0=laneX(a.from,floorY(a.z)),y0=floorY(a.z)-14
 const p=a.p,dx=x-x0,dy=base-y0
 let hue=p>.68?'#ff3739':'#ff9220'
 c.save()
 c.setLineDash([6,9]);line('#ffdaa5b0',2,x0,y0,x,base);c.setLineDash([])
 if(mark){
 c.beginPath();c.ellipse(x,base,32+4*sin(clock*13),16,0,0,TAU)
 c.strokeStyle=hue;c.lineWidth=5;c.stroke();c.fillStyle=hue+'64';c.fill()
 at(x,base-111,1,()=>{
  c.beginPath();c.arc(0,-1,22,-Math.PI/2,p*TAU-Math.PI/2);c.lineWidth=4;c.strokeStyle=snow;c.stroke()
  poly(ink,0,-19,-18,12,18,12)
  poly(hue,0,-15,-14,10,14,10)
  text('!',0,1,17,snow,ink,1.8,1)
 })
 }
 at(x0+p*dx,y0+p*dy,1,()=>{
  c.rotate(-Math.atan2(dx,dy))
  line(ink,7,0,-24,0,8);line('#ffdd80',3,0,-24,0,8)
  poly(ink,0,17,-10,-2,10,-2)
  poly(hue,0,13,-6,0,6,0)
  poly('#ff6041',0,-14,-7,-18,-7,-27,0,-23,7,-27,7,-18)
 })
 c.restore()
}
function movingGate(g){
  if(g.n<g.limit)gate(g.x,g.z,'mod',g.n,0,g.flash>0)
  else{
   const y=floorY(g.z),x=laneX(g.x,y),w=clip(edge(y)*(fiveRoad?.185:.29),49,95)
   const cy=y-14
   line('#aaffac',3,x,y,x,cy)
   rect(x-w/2,cy-15,w,30,grad(cy-15,30,'#70fa4d','#008d52'),9,ink,4)
   text('+'+g.n,x,cy,20,snow,ink,3,1)
   line('#82ff82',4,x-w*.36,y,x+w*.36,y)
  }
 }
// The marker sits on the same z=1 line used by the simulation.
function catchLine(g,lane){
 const x=laneX(g.x,base),w=clip(edge(base)*(fiveRoad?.155:.235),40,82)
 const aligned=g.x===lane,good=g.n>0
 const col=good?(aligned?'#6aff94':'#ffe452'):'#ff867c'
 const pulse=g.z>.78?.5+.5*sin(clock*19):0
 at(x,base,1,()=>{
  rect(-w/2,-4,w,8,'#0a2341e8',4)
  rect(-w/2+3,-2,w-6,4,'#6986a2',2)
  rect(-w/2+3,-2,(w-6)*min(1,g.z),4,col,2)
  for(const side of [-1,1]){
   const xx=side*w/2
   line(ink,6,xx-side*2,-7-pulse*3,xx,3,xx-side*5,3)
   line(col,3,xx-side*2,-7-pulse*3,xx,3,xx-side*5,3)
  }
  if(aligned){
   oval(0,0,9,9,ink);oval(0,0,7,7,col)
   if(good)line(ink,2.4,-4,0,-1,3,4,-3)
   else{line(ink,2,-3,-3,3,3);line(ink,2,3,-3,-3,3)}
  }
 })
}
function arrivalFx(g){
 const t=run.time-g.at
 if(t>.56){arrival=null;return}
 const x=laneX(g.x,base),y=base
 const w=clip(edge(y)*(fiveRoad?.185:.29),49,95)
 c.save()
 if(g.caught){
  const p=min(t/.44,1)
  c.globalAlpha=1-p*p
  c.beginPath();c.ellipse(x,y,w*(.32+.34*p),6+12*p,0,0,TAU)
  c.strokeStyle='#caff8d';c.lineWidth=4-3*p;c.stroke()
  for(let i=0;i<7;i++){
   const a=i*TAU/7
   sparkle(x+cos(a)*w*(.32+.25*p),y-12-55*p+sin(a)*21,7-4*p,i%2?'#fff177':'#b8ff91')
  }
 }else{
  // Clip the actual gate or capped bonus along a shared jagged seam.
  const p=clip((t-.062)/.49,0,1)
  const height=g.n===g.limit?30:76*max(.55,min(176,edge(y)*(fiveRoad?.201:.316))/130)
  const cy=y-height*.5,r=min(9,w*.11)
  const seam=[0,-height,-r,-height*.26,r*.6,-height*.13,-r*.7,0,r,height*.16,-r*.2,height*.33,0,height]
  c.globalAlpha=min(1,(1-p)*2)
  for(const side of [-1,1]){
   at(x+side*(2*p+w*.32*p),cy-46*p+120*p*p,1,()=>{
    c.rotate(side*p*.72)
    c.beginPath();c.moveTo(seam[0],seam[1])
    for(let j=2;j<seam.length;j+=2)c.lineTo(seam[j],seam[j+1])
    c.lineTo(side*160,height);c.lineTo(side*160,-height);c.closePath();c.clip()
    c.translate(-x,-cy)
    movingGate(g)
    c.translate(x,cy)
    c.beginPath();c.rect(-120,-height*.5,240,height);c.clip()
    line('#f3ffff',3,...seam)
   })
  }
  for(let i=0;i<12;i++){
   const side=i%2?1:-1
   at(x+side*p*(14+(i*13)%53),cy+110*p*p-p*(23+(i*31)%91),1,()=>{
    c.rotate(i+side*p*8)
    const d=2+(i%4)
    poly(i%3===0?'#ecffff':g.n>0?'#96ffb5':'#ffab9d',-d,-d,d,-.7*d,0,2*d)
   })
  }
 }
 c.restore()
}
function playfield(){
 const lane=round(run.x)
 const span=fiveRoad?.093:.154,center=lane*(fiveRoad?.193:.322)
 const a=edge(164),b=edge(base+35)
 poly(run.rush?'#ffe26038':'#93efff30',(center-span)*a,164,(center+span)*a,164,(center+span)*b,base+35,(center-span)*b,base+35)
 for(const f of run.archers.slice().reverse())archer(f)

  for(let x of [-1,1]){
   let busy=run.gates.some(g=>g.x===x&&g.n<g.limit&&abs(g.z-.535)<.18)
   if(busy)c.globalAlpha=.17
   const depth=gateDepth(x)
   if(x<0)gate(-1,depth,'farm',1,run.charge)
   else if(!run.respawn)gate(1,depth,'lock',99,run.lock)
   else{
    const y=floorY(depth)
    text(Math.ceil(run.respawn)+'s',laneX(1,y),y-20,21,'#e5c7ff',ink,5)
   }
   c.globalAlpha=1
  }
 for(const g of run.gates)movingGate(g)
 if(run.boss)enemy(run.boss)
 for(let f of run.foes.slice().reverse())if(f.z>-.015)enemy(f)
 for(let b of bursts)if(b.t>0)tracer(b.x,b.y,b.tx,b.ty,b.t/.146,b.s,b.blue)
 team(run.x,run.count,false)
 for(const g of run.gates)catchLine(g,lane)
 if(arrival)arrivalFx(arrival)
 for(const a of run.arrows)incoming(a,run.arrows.find(b=>b.target===a.target)===a)
 if(run.five)for(const x of [-2,2]){
  const n=run.archers.filter(a=>a.x===x).length
  if(n>1){
   const y=floorY(.29)+8,xx=laneX(x,y)
   rect(xx-17,y-10,34,20,'#6321aa',8,ink,3)
   text('×'+n,xx,y,15,snow,ink,2,.5)
  }
 }
 for(let p of effects){
  c.globalAlpha=min(1,p.t*5)
  if(p.txt)text(p.txt,p.x,p.y,28,p.col,ink,5,1)
  else at(p.x,p.y,1,()=>{c.rotate(p.t*10);rect(-3,-3,6,6,p.col)})
 }
 c.globalAlpha=1
 if(red>0)rect(-W/2,0,W,H,'rgba(255,0,30,'+red+')')
}
function icon(name,x,y){
 at(x,y,1,()=>{
  c.lineCap='round'
  if(name==='sound'){
   poly(snow,-12,-5,-7,-5,0,-11,0,11,-7,5,-12,5)
   for(let i=0;i<2;i++){
    if(sound){c.beginPath();c.arc(-1,0,7+i*5,-.81,.81);c.strokeStyle=snow;c.lineWidth=2.7;c.stroke()}
    else line(snow,2.7,5,-4+i*8,12,4-i*8)
   }
  }else if(name==='pause'){rect(-9,-10,6.7,20,snow,2);rect(2,-10,6.7,20,snow,2)}
  else text('?',0,0,27,snow,null,0,1.1)
 })
}
function action(label,x,y,w,h,cb){
 controls.push({label,x,y,w,h,cb})
}
function roundButton(name,x,y,cb){
 oval(x,y+3,23,23,'#0b3e78');oval(x,y,23,23,ink);oval(x,y,20.5,20.5,'#88daff')
 oval(x,y+1,19.6,19.6,grad(y-20,40,'#277ce2','#1544a2'))
 icon(name,x,y)
 action(name==='sound'?(sound?'Mute':'Unmute'):name==='pause'?'Pause':'How to play',x,y,51,51,cb)
}
function primary(label,y,cb,small=false){
 let w=small?210:248,h=small?56:66
 at(0,y,1,()=>{
  rect(-w/2,-h/2+8,w,h,'#a04a0d',18,ink,9)
  rect(-w/2,-h/2+5,w,h,'#f68e0c',18,ink,6)
  rect(-w/2,-h/2,w,h,grad(-h/2,h,'#fffa70','#ffdc28','#ffb70b'),18,ink,6)
  rect(-w/2+3,-h/2+3,w-6,h-6,'#0000',15,'#fff789',3)
  rect(-w/2+14,-h/2+6,w*.39,4,'#ffffff8a',3)
  if(label.startsWith('PLAY')){
   poly(ink,-91,-15,-91,15,-68,0)
   text(label,18,0,label.length>10?26:30,ink,null,0,1.5)
  }else text(label,0,0,small?24:label.includes('COINS')?23:27,ink,null,0,1)
 })
 action(label,0,y,w,h+10,cb)
}
function homeHud(){
 wallet(0,topGap+34)
 logo(127+topGap*.72,min(.99,W/469))
 const y=722-botGap*.9
 primary('PLAY  •  '+unlocked,y,()=>start(unlocked))
 const dx=min(86,(W-14)/4),w=dx*2-10
 pill('SECTORS',-dx,y+79,w,openSectors,W>=329)
 const n=caseCount()
 rect(dx-w/2,y+60,w,44,'#461385',13,ink,5)
 rect(dx-w/2,y+57,w,42,grad(y+57,42,'#be67ff','#7525d2'),13,'#f2b5ff',2)
 crate(dx-w*.315,y+76,45)
 text('SHOP',dx+13,y+78,18,snow,ink,3,.6)
 if(n){
  const bx=dx+w/2-9
  oval(bx,y+56,16,16,ink);oval(bx,y+56,13,13,'#fa2657')
  text(n>99?'99+':n,bx,y+56,n>99?11:15,snow,ink,2,.48)
 }
 action('Shop',dx,y+79,w,50,()=>visitSkins())
 if(!saveOK||!lockerSaved)text('Saves unavailable in this browser',0,536,15,snow,ink,4)
}
function hud(){
 let y=topGap+43
 text('S'+run.sector+'   •   WAVE '+run.wave+'/5',0,y-7,min(21,W*.052),snow,ink,5,1)
 rect(-90,y+13,180,12,ink,6,ink,2)
 rect(-88,y+15,176*min(1,run.time/56),8,yellow,4)
 for(let i=1;i<=3;i++)rect(-90+45*i,y+13,3,12,ink)
 text(String(run.score).padStart(5,'0'),0,y+45,21,snow,ink,4,.6)
 if(run.permaRush)text(run.rush?'RUSH STACK  +50%':'PERMA-RUSH  +25%',0,y+65,14,yellow,ink,3,.35)
 if(run.boss){
  text('TITAN  •  '+run.boss.hp+' HP',0,y+85,20,'#ffdc43',ink,6,1)
  rect(-137,y+104,274,17,ink,9)
  rect(-134,y+107,268*run.boss.hp/run.boss.max,11,grad(y+107,11,'#ff8352','#fa204b'),6)
 }
 if(banner>0){
  c.globalAlpha=min(1,banner*3)
  text(run.wave===5?'TITAN INBOUND':'WAVE '+run.wave,0,276,32,yellow,ink,8,2)
  c.globalAlpha=1
 }
 powerHud()
}
function paint(){
 if(inWardrobe())return wardrobe()
 controls=[]
 const home=mode==='home'||mode==='help'&&pausedFrom==='home'||mode==='map'&&returnMode==='home'
 base=home?602-botGap*.88:641-botGap*.97
 c.save()
 if(shake>0)c.translate((Math.random()-.5)*7,(Math.random()-.5)*8)
 road(home?clock*.48:run.time)
 if(home){attract();homeHud();if(mode==='help')controls=[]}else{playfield();hud()}
 c.restore()
 if(mode==='play'||mode==='home'){
  const x=min(W/2-37,414),y=topGap+43
  roundButton('sound',x,y,toggleSound)
  roundButton(home?'help':'pause',-x,y,home?showHelp:pause)
 }else panel()
 sync()
}
let initialScore=0,handle='',startAim=0,dragOrigin=0,moved=false
function sync(){
 let now=controls.map(a=>a.label).join('|')
 if(now===handle)return
 handle=now;document.querySelectorAll('button').forEach(b=>b.remove())
 controls.forEach((a,i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',a.label)
  Object.assign(b.style,{left:(50+100*(a.x-a.w/2)/W)+'%',top:100*(a.y-a.h/2)/H+'%',width:100*a.w/W+'%',height:100*a.h/H+'%'})
  b.onclick=()=>{audio();beep(440,630,.09,.044);a.cb();paint()}
  document.body.appendChild(b)
 })
}
function toggleSound(){
 sound=!sound;if(mix)mix.gain.value=sound?1:0;try{localStorage.surgeMute=sound?'0':'1'}catch{}
 if(sound)beep(500,880,.1)
}
function changeMode(newMode){mode=newMode;key=0;pointer=null;handle=''}
function start(sector=1,score=0){
 if(sector>unlocked)return
 arrival=null;slotNoticeUntil=0;initialScore=score;run=new Run(sector,score,emit);setRoad(run.five);effects=[];bursts=[];flash=shake=red=banner=0
 selection={rush:false,troops:false}
 changeMode('boosts')
}
function pause(){if(mode==='play')changeMode('pause')}
function showHelp(){pausedFrom=mode;changeMode('help')}
function steer(e){
 const dx=(e.clientX-dragOrigin)*H/innerHeight
 if(abs(dx)>6)moved=true
 run.aim=clip(startAim+dx/(roadSize*(run.five?.172:.274)),-run.extent,run.extent)
 if(abs(run.aim)===run.extent){startAim=run.aim;dragOrigin=e.clientX}
}
canvas.onpointerdown=e=>{
 if(mode!=='play'||pointer!==null)return
 pointer=e.pointerId;canvas.setPointerCapture(pointer)
 dragOrigin=e.clientX;startAim=run.aim;moved=false
}
canvas.onpointermove=e=>{if(pointer===e.pointerId)steer(e)}
canvas.onpointerup=e=>{
 if(pointer!==e.pointerId)return
 if(!moved&&abs(e.clientX-dragOrigin)<5&&(e.clientY*H/innerHeight)<735-botGap)run.aim=clip(round((e.clientX-innerWidth*.5)*H/innerHeight/laneX(1,clip(e.clientY*H/innerHeight,255,base))),-run.extent,run.extent)
 else {steer(e);run.aim=round(run.aim)}
 pointer=null
}
canvas.onpointercancel=e=>{if(pointer===e.pointerId){run.aim=round(run.aim);pointer=null}}
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.key==='Escape'||e.key.toLowerCase()==='p'){
  if(mode==='boosts')goHome();else if(inWardrobe())leaveWardrobe();else if(mode==='map')changeMode(returnMode);else if(mode==='pause')changeMode('play');else if(mode==='help')changeMode(pausedFrom);else pause()
 }
 if(mode==='play'){
  if(e.key==='1')run.activate('backup')
  if(e.key==='2')run.activate('rush')
  if(['ArrowLeft','a','A'].includes(e.key))run.aim=max(-run.extent,round(run.aim)-1)
  if(['ArrowRight','d','D'].includes(e.key))run.aim=min(run.extent,round(run.aim)+1)
  if(['ArrowDown','s','S'].includes(e.key))run.aim=0
 }
 if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'){
  e.preventDefault();audio()
  if(mode==='home')start(unlocked)
  else if(mode==='play')pause()
  else if(mode==='boosts')deploy()
  else if(mode!=='map')controls[0]?.cb()
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',pause)
window.addEventListener('resize',()=>{handle='';resize()})
let last=0,lastPaint=''
function loop(now){
 let dt=min(.072,(now-last)/1000);last=now
 if(mode==='home'||mode==='play'||inWardrobe())clock+=dt
 else if(handle&&mode===lastPaint){requestAnimationFrame(loop);return}
 if(mode==='play'){
  let rest=dt
  while(rest>0){run.tick(min(rest,.016));rest-=.016}
  for(let f of [...run.foes,...run.gates,...run.archers,run.boss])if(f){f.flash=(f.flash||0)-dt;f.slam=(f.slam||0)-dt}
  for(let p of effects){p.t-=dt;if(p.txt)p.y-=63*dt;else{p.x+=p.dx*dt;p.dy+=680*dt;p.y+=p.dy*dt}}
  effects=effects.filter(p=>p.t>0)
  bursts=bursts.filter(b=>(b.t+=dt)<.146)
  shake-=dt;red-=dt;flash-=dt;banner-=dt
  if(run.over){
   if(run.over==='won')clearSector(run.sector)
   else loseSector(run)
   changeMode(run.over);jingle(mode==='won')
   high=max(high,run.score);try{localStorage.surgeRecord=high}catch{}
   red=shake=0
  }
 }
 paint();lastPaint=mode;requestAnimationFrame(loop)
}
Promise.all([...[...sheets,heroes,caseArt].map(i=>i.decode()),document.fonts.load('700 30px LastAdFont')]).then(()=>{
 resize();document.querySelector('#loading').remove();requestAnimationFrame(loop)
}).catch(()=>{const loading=document.querySelector('#loading');loading.textContent='Tap to reload Last Ad';loading.onclick=()=>location.reload()})
