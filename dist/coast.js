const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),bg=document.createElement('canvas')
let c=ctx,H=850,W,D,topGap,botGap,roadSize,base,clock=0
const TAU=Math.PI*2, {sin,cos,min,max,abs,floor,round}=Math
const clip=(n,l,h)=>max(l,min(n,h))
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function rect(x,y,w,h,color,r=0,stroke=null,l=1){
 c.beginPath();if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)
 if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
 c.fillStyle=color;c.fill()
}
function oval(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=color;c.fill()}
function poly(color,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=color;c.fill()}
function line(color,w,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function at(x,y,k,fn,sy=k){c.save();c.translate(x,y);c.scale(k,sy);fn();c.restore()}
const edge=y=>roadSize*(fiveRoad?.4+.6*(y-155)/490:.244+.756*(y-155)/490)
const floorY=z=>186+(base-186)*(.70*z+.30*z*z)
let cyberRoad=false,clawRoad=false,guildRoad=false,fiveRoad=false,frozenRoad=false
const laneX=(x,y)=>edge(y)*(fiveRoad?.193:.322)*x
function setRoad(special,frozen=false,guild=false,claw=false,cyber=false){
 if(fiveRoad!==special||frozenRoad!==frozen||guildRoad!==guild||clawRoad!==claw||cyberRoad!==cyber){cyberRoad=cyber;clawRoad=claw;guildRoad=guild;fiveRoad=special;frozenRoad=frozen;handle='';resize()}
}
function resize(){
 const w=innerWidth,h=innerHeight
 W=H*w/h;D=min(2.6,devicePixelRatio*h/H,2500/max(W,H))
 canvas.width=bg.width=round(W*D);canvas.height=bg.height=round(H*D)
 const s=getComputedStyle(document.querySelector('#safe'))
 topGap=parseFloat(s.paddingTop)*H/h;botGap=parseFloat(s.paddingBottom)*H/h
 roadSize=min(W*.946,715)
 c=bg.getContext('2d');c.setTransform(D,0,0,D,W/2*D,0);c.lineJoin='round'
 if(cyberRoad)cyberCity();else if(guildRoad)guildForest();else if(frozenRoad)frostCoast();else coast()
 c=ctx;c.setTransform(D,0,0,D,W/2*D,0);c.lineJoin='round'
}
function palm(x,y,s,k){
 at(x,y,s,()=>{
  c.transform(k,0,0,1,0,0)
  poly('#794345',-6,0,-2,-38,9,-76,16,-88,13,-70,7,-34,6,0)
  poly('#c36f42',-6,0,-2,-38,9,-76,15,-87,3,-36,0,0)
  for(let i=0;i<6;i++)line('#914642',2,-4+i*1.6,-6-i*11,4+i*1.5,-4-i*11)
  for(let i=0;i<8;i++){
   const sign=i%2?1:-1
   at(13,-82,sign,()=>{
    c.rotate([-.9,-.69,-.33,-.2,.14,.26,.77,.84][i])
    const d=[53,53,62,53,64,61,54,47][i]
    poly(i<4?'#008875':'#00726c',-4,0,14,-15,d*.64,-14,d-7,0,d,19,d-12,9,d-20,-1,d-15,9,22,4,17,-2,17,4)
    poly(i<4?'#85d739':'#25bc51',-4,0,11,-14,d*.5,-18,d*.77,-13,d-5,0,d,19,d-12,0,27,-6)
   },1)
  }
  oval(14,-79,6,6,'#834536');oval(5,-80,5,5,'#c27931')
 })
}
function island(x,y,s,k,tower=false){
 at(x,y,s*k,()=>{
  oval(0,8,146,32,'#60e8e8');oval(0,4,137,27,'#ddffff');oval(-4,0,129,25,'#f7b460');oval(-3,-5,126,24,'#ffe58d')
  for(let j=0;j<6;j++){
   const xx=-86+j*31,yy=-13+sin(j*3.4)*6,hh=25+21*cos(j*1.6)
   poly('#5c738b',xx-30,yy,xx-20,yy-hh,xx+9,yy-hh-8,xx+29,yy,xx+9,yy+6)
   poly('#9da1a1',xx-30,yy,xx-20,yy-hh,xx+9,yy-hh-8,xx+1,yy-hh*.54,xx-13,yy+2)
   oval(xx,yy-hh,25,8,'#65bd3d')
  }
  if(tower){
   at(0,-25,.88,()=>{
    poly('#fff8dc',-23,0,-13,-103,13,-103,23,0)
    for(let j=0;j<3;j++)rect(-21+j*2.6,-18-34*j,42-j*5.2,16,'#f15348')
    poly('#63325637',5,0,5,-104,13,-104,23,0)
    rect(-9,-123,18,20,'#ffce38',1,'#143762',5)
    rect(-21,-106,42,7,'#1c456d',2)
    poly('#d72f43',-18,-124,0,-141,18,-124)
    for(let j=0;j<3;j++)rect(-3,-66+j*26,7,11,'#275173',3)
   })
  }else palm(-31,-17,1.35,-1)
  palm(46,-17,.94,1);palm(-77,-27,.77,-1)
  for(let i=0;i<9;i++){
   let xx=-91+i*21,yy=-12+sin(i*4.4)*10
   oval(xx,yy,17,10,'#009972');oval(xx-3,yy-5,13,9,'#6ecf32');oval(xx-6,yy-8,7,4,'#b2e842')
  }
 },s)
}
// Imp Island. The village and the sector postcard share the same silhouette.
function impPennant(x,y,s){
 at(x,y,s,()=>{
  line('#62333d',4,0,0,0,-48)
  poly('#b42343',0,-46,19,-49,39,-43,30,-36,39,-27,19,-31,0,-27)
  poly('#ff4935',0,-46,19,-49,39,-43,15,-44,0,-39)
  poly('#ffe785',5,-41,15,-38,13,-34,7,-36)
  poly('#ffe785',26,-43,16,-38,18,-35,24,-37)
  oval(0,-48,3,3,'#ffcc43')
 })
}
function impHorns(x,y,s){
 at(x,y,s,()=>{
  for(const d of [-1,1])at(0,0,d,()=>{
   poly('#702c40',20,4,31,-1,47,-12,57,-36,58,-11,52,4,38,15,23,16)
   poly('#fcb85a',23,5,47,-9,56,-29,55,-9,49,3,37,12,23,13)
   poly('#fff6be',25,4,46,-11,56,-30,51,-8,38,4,28,8)
  },1)
 })
}
function impHut(x,y,s){
 at(x,y,s,()=>{
  rect(-27,-35,54,36,'#8c4240',6,'#522f46',4)
  rect(-23,-22,46,19,'#ef9543',3)
  rect(-10,-23,20,24,'#43273d',7)
  for(const d of [-1,1])rect(d*18-3,-17,6,9,'#fff492',2)
  poly('#80233e',-39,-23,-20,-52,0,-61,20,-52,39,-23,27,-18,17,-22,6,-18,-6,-21,-24,-17)
  poly('#f63d31',-37,-26,-16,-54,0,-61,17,-51,36,-26,21,-23,12,-27,-9,-23,-18,-26)
  poly('#ff9450',-36,-26,-16,-54,0,-61,-11,-50,-21,-29)
  impHorns(0,-54,.43)
  rect(-8,-66,16,8,'#ffc645',3)
 })
}
function impFort(){
 at(-25,-90,-1,()=>impPennant(0,0,.94),1)
 for(const d of [-1,1])at(0,0,d,()=>{
  poly('#42436b',22,0,29,-66,55,-79,70,-13,84,0)
  poly('#757697',40,-49,55,-79,58,-25,68,-11,43,-4)
  rect(42,-41,10,16,'#342742',4)
  rect(44,-39,5,11,'#ffb729',2)
 },1)
 impHorns(0,-80,1.08)
 poly('#692645',-43,-75,-30,-99,0,-108,30,-99,43,-75,38,-30,26,-18,-26,-18,-38,-30)
 poly('#de2f3a',-39,-75,-28,-96,0,-104,28,-96,39,-75,32,-40,0,-26,-32,-40)
 poly('#ff6242',-38,-76,-28,-96,0,-104,28,-96,4,-94,-22,-86)
 rect(-35,-80,70,38,'#301f40',13)
 for(const d of [-1,1])at(0,0,d,()=>{
  poly('#ffbe17',4,-60,29,-71,24,-54,14,-52)
  poly('#fff685',4,-60,29,-71,22,-61,12,-57)
  poly('#fff9ca',19,-48,30,-48,24,-34)
 },1)
 rect(-34,-32,68,34,'#63343b',4)
 rect(-24,-36,48,38,'#281e39',6,'#ffae38',4)
 for(let j=-2;j<=2;j++)poly('#987063',j*9-3,-34,j*9+3,-34,j*9+3,-23,j*9,-17,j*9-3,-23)
}
function impPort(x,y,s,dir,fort){
 at(x,y,s*dir,()=>{
  oval(0,6,128,27,'#65e7ea');oval(0,3,122,24,'#ecffff')
  oval(0,0,116,22,'#f5a057');oval(0,-5,114,21,'#ffe58d')
  palm(-78,-14,.84,-1);palm(74,-16,.67,1)
  if(fort){
   at(0,-6,1,impFort)
   impHut(69,-1,.74);impHut(-66,-3,.62)
  }else{
   impPennant(8,-30,1.18);impHut(38,-6,.75);impHut(-25,0,1.04)
  }
  for(const d of [-1,1])for(let j=0;j<3;j++){
   const xx=d*(61+j*16),yy=2-j*6
   oval(xx,yy,16,9,'#00866a');oval(xx-2,yy-4,13,8,'#74c934');oval(xx-4,yy-7,7,4,'#b4eb44')
  }
  for(let i=0;i<5;i++)rect(-17-i*1.5,3+i*6,34+i*3,6,'#ed9550',1,'#844037',2)
  for(const d of [-1,1])for(let j=0;j<2;j++){
   const xx=d*(18+j*6),yy=1+22*j
   rect(xx-4,yy,8,15,'#743b34',2);oval(xx,yy,4,2,'#ffe090')
  }
 },s)
}
function clawShip(x,y,s){
 at(x,y,s,()=>{
  oval(0,0,114,10,'#cbffff')
  line('#573047',6,0,-14,0,-133)
  impPennant(0,-118,.74)
  poly('#fff7ca',-49,-118,43,-118,58,-47,-63,-47,-45,-76)
  poly('#ee453e',-49,-118,43,-118,45,-107,-47,-107)
  poly('#ee453e',-60,-53,56,-57,58,-47,-63,-47)
  for(const d of [-1,1])at(0,-77,d,()=>{
   poly('#ba2342',0,15,12,5,8,-5,13,-20,20,-8,29,-20,32,-5,26,5,17,9,9,19)
  },1)
  poly('#5c2e40',-106,-49,37,-44,51,-62,94,-62,81,-10,58,2,-65,2)
  poly('#a14b35',-92,-40,82,-40,74,-17,-70,-17)
  line('#ffc540',6,-104,-48,38,-44,52,-61,96,-61)
  for(let j=-2;j<=2;j++){oval(j*28,-28,9,9,'#ffc165');oval(j*28,-28,6,6,'#27213c')}
 })
}
function coast(){
 let seed=871530
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 rect(-W/2,0,W,H,grad(0,169,'#139efc','#54d7ff','#ffeec4'))
 for(let i=0;i<W/57;i++){
  at((rand()-.5)*W,45+rand()*92,.3+rand()*.82,()=>{
   const col='#ffffffde'
   oval(0,5,78,9,'#cff4ff');oval(0,0,69,9,col);oval(-29,-8,26,14,col);oval(0,-13,24,23,col);oval(20,-11,22,14,col)
  })
 }
 for(let j=0;j<2;j++){
  for(let i=-W/2-40;i<W/2+60;i+=34){
   const h=13+rand()*(j?29:55)
   poly(j?'#4db5cb':'#79cde2',i-56,165,i-16,165-h+9,i+6,165-h,i+60,166)
  }
 }
 rect(-W/2,157,W,H,grad(157,640,'#89f8f2','#04c9e3','#009ad4','#0bbfda'))
 for(let i=0;i<W*1.64;i++){
  let y=rand()*700,xx=(rand()-.5)*W
  oval(xx,y+157,(2+rand()*24)*(.46+y/420),.75+y/441,rand()<.5?'#c3ffff6b':'#1275c939')
  if(i%21===0){
   let yy=y+157
   poly('#f3ffffe0',xx-6,yy,xx-1,yy-1,xx,yy-8,xx+1,yy-1,xx+6,yy,xx+1,yy+1,xx,yy+8,xx-1,yy+1)
  }
 }
 let sp=min(1,W/820)
 const portX=min(W*.387,424)
 impPort(-portX,253,.75*sp,1,true)
 if(clawRoad)clawShip(portX,244,.81*sp)
 else impPort(portX,242,.73*sp,-1,false)
 island(-min(W*.54,643),527,1.28*sp,1)
 island(min(W*.546,587),688,1.68*sp,-1,true)
 if(W>1080){island(W*.481,373,.83,-1);island(-W*.47,839,1.8,1)}
 for(let side of [-1,1]){
  const xx=side*min(W*.413,406),yy=side===1?392:335+max(0,sp*130-81)
  at(xx,yy,sp*side,()=>{
   oval(0,1,46,6,'#cdffff');poly('#174f83',-34,-7,30,-7,19,4,-24,4)
   poly('#ffffff',-30,-12,37,-12,27,-5,-32,-5)
   line('#174f83',2,-2,-12,-2,-85)
   poly('#fffbea',2,-82,2,-17,35,-17);poly('#ff6142',-6,-71,-6,-17,-33,-17)
   poly('#ffbc41',-6,-43,-6,-25,-29,-25,-20,-43)
  },sp)
 }
 if(fiveRoad){
  rect(-W/2,0,W,H,grad(0,H,'#e02d6799','#9338c955','#551eb66b'))
  rect(-W/2,0,W,155,grad(0,155,'#59216ed9','#f16394aa','#ffb7679e'))
 }
 const wide=y=>edge(y)/2
 function strip(a,b,col){
  poly(col,wide(155)*a,155,wide(155)*b,155,wide(855)*b,855,wide(855)*a,855)
 }
 strip(-1.13,1.13,'#09639888')
 strip(-1,1,fiveRoad?grad(155,695,'#9789ae','#696488','#434975'):grad(155,695,'#a4afbd','#8392a9','#6b7d9b'))
 for(let j of [-1,1]){
  if(fiveRoad){strip(.58*j,.945*j,'#6e2bb52e');strip(.18*j,.20*j,'#42316a22')}else strip(.321*j,.345*j,'#26385413')
  strip(.90*j,.93*j,'#ffe07a')
  strip(.96*j,1.08*j,'#425778')
  strip(.99*j,1.075*j,'#c0d9e9')
  strip(1.055*j,1.08*j,'#6486a9')
  strip(.963*j,.99*j,'#ffffff')
  strip(.83*j,.956*j,'#39436921')
 }
 for(let i=0;i<1500;i++){
  const y=159+rand()*700
  rect((rand()-.5)*edge(y)*.93,y,rand()*3,.6+rand(),i%2?'#1d395718':'#ffffff23')
 }
}
function road(t){
 c.drawImage(bg,-W/2,0,W,H)
 if(cyberRoad)return cyberDeck(t)
 if(guildRoad)return guildBridge(t)
 if(frozenRoad)snowfall(clock)
 const phase=t*.87%1
 for(let i=-1;i<=12;i++){
  let u=(i+phase)/12
  if(u<0)continue
  let y=155+335*u+369*u*u,sz=edge(y),k=sz/roadSize
  for(let j of [-1,1]){
   const paint=(a,b,dy,col)=>poly(col,sz*a*j,y,sz*b*j,y,edge(y+dy)*b*j,y+dy,edge(y+dy)*a*j,y+dy)
   if(fiveRoad){
    paint(.091,.101,43*k,'#ffffffab')
    paint(.285,.295,43*k,'#ffdd8f')
   }else paint(.16,.173,44*k,'#ffffffa8')
   paint(.492,.533,32*k,'#34466c')
   paint(.492,.533,19*k,frozenRoad?'#69f6ff':'#ffb92d')
   let x=sz*.513*j
   at(x,y,k*j,()=>{
    rect(-7,-32,14,33,'#395680',2)
    rect(-6,-32,6,31,'#7295b9')
    rect(-8,-34,16,6,'#ecfbff',1)
    if(frozenRoad){
     rect(-5,-25,9,12,'#87ffff',2);rect(-3,-24,5,8,snow,1)
     oval(0,-19,12,13,'#57fbff55')
     poly('#aff3ff',-8,-30,-4,-22,0,-31,5,-28,7,-32)
    }else rect(-5,-25,9,10,'#ffb332',1)
   },k)
  }
 }
 for(let j of [-1,1]){
  let a=edge(155)*.514*j,b=edge(920)*.514*j
  poly('#486490',a,148,b,880,b,890,a,150)
  poly(frozenRoad?'#f4ffff':'#d9efff',a,146,b,874,b,880,a,148)
 }
}

// Frozen Front. The scenery is baked once per viewport and road layout.
// Moving snow and the scrolling bridge share the existing game clock.
function snowPine(x,y,s){
 at(x,y,s,()=>{
  rect(-4,-21,8,22,'#36375d',2)
  for(let i=0;i<3;i++){
   const w=27-i*5,h=-6-i*20
   poly('#163776',-w,h-5,0,h-42,w,h-5,0,h+3)
   poly('#127b9b',-w,h-5,0,h-42,0,h+1)
   poly('#89ceff',-w,h-10,0,h-44,w,h-10,9,h-13,4,h-8,-8,h-14,-16,h-9)
   poly('#f2ffff',-w,h-10,0,h-44,10,h-23,1,h-27,-6,h-16,-11,h-19)
  }
 })
}
function floe(x,y,s,wide=1){
 at(x,y,s*wide,()=>{
  oval(1,12,101,20,'#10489766')
  oval(0,10,96,16,'#93f7ff')
  poly('#338ad5',-87,-5,-39,-16,84,-4,79,11,24,24,-47,20,-82,9)
  poly('#65dafa',-83,0,-46,10,-47,20,-82,9)
  poly('#62caff',26,10,85,-4,79,11,24,24)
  poly('#caf6ff',-87,-6,-53,-19,48,-20,85,-5,75,4,23,15,-46,11,-87,2)
  poly('#fff',-87,-6,-53,-19,48,-20,85,-5,54,-8,21,8,-20,5,-32,9,-68,1)
 },s)
}
function iceberg(x,y,s,dir){
 at(x,y,s*dir,()=>{
  oval(0,6,87,12,'#afffff')
  poly('#3673db',-80,-4,-43,-62,-31,-56,-8,-111,8,-102,42,-35,50,-47,78,-5,33,10,-14,14)
  poly('#89f8ff',-80,-4,-43,-62,-31,-56,-8,-111,-21,-34,-45,3)
  poly('#f5ffff',-80,-4,-43,-62,-31,-56,-8,-111,-21,-52,-29,-45,-42,-48)
  poly('#51caff',-36,4,-8,-111,8,-102,-5,-44,-1,10)
  poly('#438eee',8,-102,34,-49,20,-56,38,7,-1,10)
  poly('#e6ffff',-8,-111,8,-102,18,-81,5,-86,-20,-37)
  poly('#78ddff',25,6,50,-47,78,-5,58,-9,50,7)
  poly('#fff',25,6,50,-47,60,-30,50,-36)
  poly('#c5fbff',-81,-5,-38,0,-20,6,0,-1,24,6,64,-6,79,-5,35,10,-15,14,-55,6)
 },s)
}
function chalet(x,y,s){
 floe(x,y,s,1.26)
 at(x,y,s,()=>{
  snowPine(-77,-6,1.1);snowPine(-54,-10,1.42);snowPine(72,-12,1.15)
  rect(35,-85,13,39,'#763d5a',2);rect(33,-88,17,6,snow,2)
  for(let i=0;i<4;i++)oval(41+i*6,-96-11*i,6+i,6+i,'#ffffff78')
  rect(-34,-45,88,42,'#773548',3)
  poly('#bc5838',-39,-4,-39,-43,-10,-72,20,-43,20,-4)
  for(let j=0;j<5;j++)line('#934029',2,-38,-9-7*j,20,-9-7*j)
  poly('#a52e44',-11,-83,32,-83,65,-40,21,-36)
  poly('#a5d9ff',-10,-83,32,-83,65,-45,38,-46,21,-40)
  line('#4f2952',13,-45,-40,-10,-81,24,-40,61,-40)
  line('#e8ffff',10,-46,-46,-10,-86,24,-46,61,-46)
  rect(-18,-29,16,25,'#522844',2)
  for(const xx of [-28,7,36]){
   rect(xx-7,-33,14,16,'#ffb315',2,'#572741',3)
   rect(xx-5,-31,10,9,'#fff7a0');line('#85434e',1.8,xx,-33,xx,-17)
   rect(xx-9,-17,18,4,snow,2)
  }
  oval(-10,-53,7,7,yellow,'#772e32',3)
  snowPine(61,3,.7);snowPine(-66,2,.51)
  oval(-11,-2,27,4,'#ebfbff')
 })
}
function penguin(x,y,s){
 at(x,y,s,()=>{
  oval(0,0,13,3,'#6ca4df')
  for(const d of [-1,1]){
   oval(6*d,-2,6,3,'#ff9632')
   oval(10*d,-13,4,8,ink)
  }
  oval(0,-16,11,16,ink);oval(0,-12,8,10,snow)
  for(const d of [-1,1]){oval(d*4,-22,5,6,snow);oval(d*4,-22,1.8,2.5,ink)}
  poly('#ff9514',-5,-19,0,-16,5,-19,0,-21)
  rect(-10,-16,20,4,'#f54054',2);rect(3,-15,4,8,'#fa3852')
 })
}
function frostCoast(){
 let seed=7219
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const night=fiveRoad
 rect(-W/2,0,W,170,night?grad(0,156,'#100d47','#492488','#aa60c6','#ffb594'):grad(0,155,'#143688','#266cd6','#68cff9','#ffedf0'))
 for(let j=0;j<2;j++){
  for(let x=-W/2;x<W/2;x+=3){
   const y=44+j*21+21*sin(x*.014+j)+9*cos(x*.027+j)
   const curtain=grad(y-75,76,'#68ffda00',j?'#65fcff24':'#4effc53b',j?'#71d8ff77':'#4effce98')
   rect(x,y-76,3.1,74+rand()*2,curtain)
  }
 }
 for(let i=0;i<W*.124;i++){
  const x=(rand()-.5)*W,y=rand()*122
  if(i%7)sparkle(x,y,.7+rand()*1.6,'#edffffc9')
  else sparkle(x,y,3+rand()*2,snow)
 }
 const sun=min(W*.34,486)
 for(const r of [43,34,26])oval(sun,87,r,r,r===26?'#fffce2':'#efffff25')
 for(let j=0;j<2;j++){
  for(let x=-W/2-60;x<W/2+140;x+=64+rand()*72){
   const h=25+rand()*54+j*6
   at(x,159,h*.01,()=>{
    poly(j?'#427ada':'#94b4f8',-137,0,-53,-42,-26,-61,0,-100,52,-43,76,-54,142,0)
    poly(j?'#2748a5':'#6186df',0,-100,52,-43,76,-54,142,0,39,0)
    poly('#b7ebff',-120,0,-29,-59,0,-100,52,-43,21,-60,32,-20,-7,-58,-18,-35,-25,-46)
    poly('#ffffff',-62,-35,-29,-59,0,-100,22,-74,6,-80,-9,-53,-9,-70,-25,-52)
    poly('#86cdff',36,-9,76,-54,110,-27,79,-43,66,-21,68,-37)
   })
  }
 }
 rect(-W/2,157,W,H,night?grad(157,670,'#8e93ff','#535bd3','#1a287f','#29266a'):grad(157,670,'#adfaff','#27b4f3','#216ad9','#11418a'))
 for(let i=0;i<W*1.45;i++){
  const y=rand()*692,x=rand()*W-W/2
  oval(x,157+y,(4+rand()*26)*(.34+y/450),.5+y/500,i%2?'#e0ffff59':'#1035a82d')
 }
 for(let i=0;i<W/39;i++){
  const y=169+rand()*670
  floe((rand()-.5)*W,y,.07+rand()*.27*y/500,.6+rand())
 }
 const sp=min(1,W/825)
 iceberg(-min(W*.435,432),234,.81*sp,1)
 chalet(min(W*.41,386),253,.78*sp)
 iceberg(min(W*.478,640),427,1.67*sp,-1)
 chalet(-min(W*.45,550),455,1.32*sp)
 for(const [x,y,s] of [[-min(W*.39,380),319,sp],[min(W*.48,555),639,1.8*sp]]){
  floe(x,y,s)
  penguin(x-21*s,y-3*s,s*1.45);penguin(x+17*s,y,s)
  if(s>1.1)snowPine(x+48*s,y-4*s,s)
 }
 iceberg(-min(W*.55,653),750,2.26*sp,1)
 if(W>1290){iceberg(W*.46,272,.82,1);chalet(W*.474,846,1.44);iceberg(-W*.47,357,.83,-1)}
 // Faceted ice deck with a quieter center behind the combat lanes.
 const strip=(a,b,col)=>poly(col,edge(155)*a,155,edge(155)*b,155,edge(860)*b,860,edge(860)*a,860)
 strip(-.57,.57,'#12296699')
 strip(-.5,.5,night?grad(155,700,'#aaa5ea','#6e7bca','#354086'):grad(155,700,'#c2ebff','#78aae1','#4276bc'))
 for(let i=0;i<130;i++){
  const y=158+rand()*680,s=edge(y),x=(rand()-.5)*s*.85
  poly(i%3?'#e4fcff0d':'#19458a0c',x,y,x+rand()*s*.06,y+rand()*18,x+rand()*s*.045,y+32)
 }
 for(const d of [-1,1]){
  if(night)strip(.29*d,.46*d,'#764bc736')
  strip(.43*d,.46*d,'#95f7ff77');strip(.46*d,.49*d,'#ebffff')
  strip(.49*d,.54*d,'#3d639d');strip(.495*d,.535*d,'#86d8ff')
  strip(.53*d,.545*d,'#ddfaff')
  for(let i=0;i<27;i++){
   const y=160+rand()*686,x=edge(y)*d*.45
   line('#efffff4d',1.2,x,y,x-12*d,y+6,x-8*d,y+9,x-28*d,y+18)
  }
 }
}
function snowfall(t){
 for(let i=0;i<min(320,W*.25);i++){
  const z=(i%7)/6
  const y=((i*137.83+t*(25+56*z))%900)-25
  const x=((i*257.23+t*(5+11*z))%(W+52))-W/2-26+sin(i+t*1.7)*14
  if(y>155&&abs(x)<edge(y)*.485)continue
  if(i%11===1)sparkle(x,y,2+3*z,'#f9ffffcc')
  else oval(x,y,1.05+1.5*z,1.05+1.5*z,z<.5?'#e7ffff88':'#ffffffdd')
 }
}

// Rangers' Guild. Cache the valley, draw the moving deck in perspective.
function guildTree(x,y,k,shade=0){
 at(x,y,k,()=>{
  rect(-6,-70,13,72,'#543038',3)
  rect(-5,-40,4,36,'#bf7441',2)
  for(let i=0;i<3;i++){
   const r=36-6*i,t=-32-20*i
   for(const d of [-1,1]){
    const a=d*r*.37
    oval(a,t,r*.78,r*.65,shade?'#075253':'#124641')
    oval(a,t-5,r*.78,r*.63,shade?'#09786a':'#138448')
    oval(a-3,t-10,r*.72,r*.55,shade?'#29aa79':i===2?'#a2de38':'#53b734')
    oval(a-6,t-16,r*.4,r*.23,shade?'#67cc73':'#cef34e')
   }
  }
 })
}
function guildTower(x,y,k){
 at(x,y,k,()=>{
  for(let d of [-1,1])rect(d*15-3,-68,6,68,'#633438',1)
  line('#a76139',5,-16,-3,16,-42,-16,-42,16,-3)
  rect(-22,-72,44,33,'#43293b',3)
  rect(-17,-68,34,13,'#fcbe4a',2)
  for(let j=-2;j<3;j++)rect(j*8-3,-54,7,14,'#b76936',1)
  rect(-2,-117,4,47,'#4c3038')
  poly('#e8402a',2,-116,36,-110,22,-103,2,-100)
  poly('#193646',-31,-70,0,-99,31,-70)
  poly('#139680',-27,-73,0,-96,12,-73)
  line('#ffd562',4,-29,-70,29,-70)
  rect(-6,-53,12,19,'#136350',1,'#ffc63b',2)
  poly(yellow,0,-50,4,-44,0,-38,-4,-44)
 })
}
function guildVista(){
 rect(-150,-225,300,230,grad(-225,230,'#45d0f5','#fffaa2','#0fc297'))
 oval(65,-166,30,30,'#fffbc2')
 for(let i=-4;i<=4;i++)guildTree(i*42,-103,.77+.16*sin(i*3),1)
 rect(-150,-105,300,108,grad(-105,108,'#3bffe1','#086477'))
 oval(0,-100,170,17,'#459951')
 oval(0,-101,170,13,'#98d944')
 for(const d of [-1,1]){
  // Grassy banks meet the bridge, with the tree line behind the sentries.
  const x=d*124
  oval(x,-61,99,24,'#76eed4')
  oval(x,-65,97,25,'#166958')
  oval(x,-71,96,25,'#3da443')
  oval(x,-77,96,25,'#92d940')
  oval(x,-84,90,17,'#b3e951')
  oval(d*129,-73,31,7,'#4caa36')
  guildTree(d*141,-75,1.35);guildTree(d*110,-74,.86)
  oval(d*59,-70,23,5,'#579e36')
  guildTower(d*59,-70,.8)
 }
 poly('#714439',-20,-86,20,-86,96,4,-96,4)
 for(let i=0;i<9;i++){let y=-84+i*10,w=20+i*8;poly('#d48742',-w,y,w,y,w+6,y+8,-w-6,y+8)}
 rect(-150,-46,300,50,grad(-46,50,'#002d2900','#00293b'))
}
function guildForest(){
 let seed=93
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 rect(-W/2,0,W,H,grad(0,180,'#57caff','#fff599'))
 oval(112,79,68,68,'#fff8a858');oval(112,79,45,45,'#ffffcb')
 for(let j=0;j<3;j++)for(let x=-W/2-60;x<W/2+80;x+=58){
  const y=58+j*34+rand()*46
  poly(['#7abfaf','#49b599','#188876'][j],x-86,170,x,y,x+91,170)
 }
 rect(-W/2,154,W,700,grad(154,700,'#77ffdd','#00a99a','#054f61'))
 for(let i=0;i<510;i++)rect((rand()-.5)*W,155+rand()*700,5+rand()*51,1+rand()*3,'#c1fff549',2)
 for(const d of [-1,1]){
  for(let i=0;i<W/53+4;i++)guildTree(d*(edge(155)*.6+i*31),162,.55+rand()*.7,1)
  for(let i=0;i<10;i++){
   const y=170+i*74,s=.64+i*.14,x=d*(edge(y)*.63+80*s)
   oval(x,y+9,84*s,16*s,'#96ffe7')
   oval(x,y,83*s,21*s,'#074c50')
   oval(x,y-11,81*s,21*s,'#8bcf39')
   for(let j=0;j<W/115+2;j++)guildTree(x+d*(j*56-25)*s,y-12-rand()*17,s*(.8+rand()*.69),j%2)
   if(i%3===1)guildTower(x-d*36*s,y-11,s*1.37)
   else for(let j=0;j<8;j++)oval(x+d*(rand()-.55)*108*s,y-7-rand()*6,3*s,3*s,j%2?'#fff873':'#ff796c')
  }
  guildTower(d*edge(155)*.78,158,.59)
  for(let j=0;j<6;j++){
   const x=d*(W/2-j*35),y=26-j*6
   oval(x,y-23,48,32,'#095c49')
   oval(x,y-30,45,32,'#138448')
   oval(x,y-40,39,34,'#69b92f')
  }
 }
 for(let i=0;i<6;i++){
  let x=110+i*62
  poly('#fffbac24',x,0,x+32,0,x-236,420,x-345,420)
 }
}
function guildBridge(t){
 const strip=(a,b,y,z,col)=>poly(col,a*edge(y),y,b*edge(y),y,b*edge(z),z,a*edge(z),z)
 strip(-.535,.535,155,890,'#4b2931')
 for(let i=-1;i<29;i++){
  const u=(i+t*1.85%1)/28,v=u+1/28
  if(v<0)continue
  const y=max(155,155+235*u+480*u*u),z=155+235*v+480*v*v,k=edge(y)/roadSize
  strip(-.51,.51,y,z-1.6*k,'#b67242')
  strip(-.51,.51,y,y+2*k,'#edac5e')
  for(let m=0;m<4;m++){
   let x=((((i-floor(t*1.85))*17+m*31)%84+84)%84)/100-.45,h=y+(z-y)*(.2+m*.17)
   strip(x,x+.082,h,h+1.5*k,m%2?'#ffce753d':'#6928204d')
  }
  for(const d of [-1,1]){
   strip(.45*d,.51*d,y,z,'#7f4433')
   strip(.456*d,.464*d,y,z,'#ffcf62')
   if((i-floor(t*1.85))%2===0){
    for(const a of fiveRoad?[.096,.289]:[.161])strip((a-.006)*d,(a+.006)*d,y,z,'#fff5c3df')
    oval(d*.485*edge(y),y+4*k,3*k,2*k,'#ffdf9b')
   }
  }
 }
 for(const d of [-1,1]){
  const x=y=>edge(y)*d*.511
  for(let i=-1;i<9;i++){
   const u=(i+t*.46%1)/8,v=u+1/8,y=155+285*u+455*u*u,z=155+285*v+455*v*v
   if(y<155)continue
   const k=edge(y)/roadSize
   for(const col of ['#4a2932','#f6b750'])line(col,(col==='#4a2932'?8:4)*k,x(y),y-37*k,x((y+z)/2),(y+z)/2-27*k,x(z),z-37*edge(z)/roadSize)
   at(x(y),y,k,()=>{
    rect(-9,-49,18,50,'#804332',3,'#432339',3)
    rect(-6,-46,6,43,'#d98138',2);rect(-11,-48,22,8,'#ffce64',3)
    rect(-10,-23,20,7,'#164f46',2)
   })
  }
 }
 for(let i=0;i<46;i++){
  const y=(clock*43+i*137)%845,x=(i*109%997/997-.5)*W+22*sin(i+clock*1.4)
  if(y>145&&abs(x)<edge(y)*.53)continue
  at(x,y,.7+.3*sin(clock+i),()=>{c.rotate(i+clock);oval(0,0,7,3,i%3?'#b3f43e':'#ffcb43')})
 }
}

// Cyber City. Static layers are baked only when the viewport or sector changes.
function skyline(w,h){
 rect(-w/2,0,w,h,grad(0,h,'#291577','#7141ed','#ff8bc6','#57d9ff','#303dba'))
 oval(w*.24,h*.38,h*.26,h*.26,'#ffaaff33')
 oval(w*.24,h*.38,h*.21,h*.21,grad(h*.17,h*.42,'#fffabc','#ff87bd'))
 for(let i=0;i<w/5;i++)oval((i*127.1%w)-w/2,i*71%(h*.55),i%4?.8:1.6,1,'#fff9')
 for(let j=0;j<2;j++)for(let i=0;i<w/32+2;i++){
  const x=-w/2+i*32+j*16,y=h*(.41+j*.17+.16*sin(i*8+j))
  rect(x,y,34,h-y,j?'#4443ad':'#8963dd',4)
  rect(x+4,y-7,14,10,j?'#4443ad':'#8963dd',2)
  for(let n=0;n<5;n++)rect(x+6,y+7+n*10,17,3,n%2?'#91eaff99':'#eab3ff99')
 }
}
function neonBlock(x,y,k,sign,billboard=true){
 at(x,y,k,()=>{
  const neon=sign?'#ff70ef':'#57fdff'
  line('#3839a9',4,0,-40,0,0);oval(0,-41,5,5,snow);oval(0,-41,10,10,'#f8caff55')
  rect(-22,-18,44,40,'#3d42a6',6)
  rect(-46,0,92,450,grad(0,388,'#171854','#464cc9','#1a1664'),8,'#545bf0',4)
  rect(21,3,22,420,'#201761',5)
  rect(27,9,5,340,neon,2)
  for(let i=0;i<22;i++)for(let j=0;j<4;j++)rect(-37+j*14,13+i*17,9,7,(i+j)%3?'#667aff':neon,2)
  if(!billboard){
   for(let j=0;j<3;j++)rect(-44,27+j*50,64,6,neon,2)
   return
  }
  rect(-53,36,85,72,'#21195e',10,neon,4)
  at(-10,72,.8,()=>{
   for(let d of [-1,1])at(0,0,d,()=>{
    poly(neon,12,-16,35,-34,30,-6,23,0)
    poly(neon,3,2,26,-7,21,9,9,11)
   },1)
   rect(-10,19,20,4,neon,2)
  })
 },abs(k))
}
function cyberVista(){
 at(0,-220,1,()=>{
  skyline(300,225)
  neonBlock(-106,61,.82,true);neonBlock(110,38,-.87,false)
  poly('#0cf',-19,127,19,127,128,225,-128,225)
  poly('#302f80',-16,127,16,127,115,225,-115,225)
  for(let d of [-1,1])line('#a1faff',3,d*6,129,d*39,225)
  hoverCar(-44,127,.84)
  rect(-150,166,300,60,grad(166,60,'#14176200','#101d60'))
 })
}
function cyberCity(){
 rect(-W/2,0,W,H,grad(0,H,'#834bea','#2088ee','#38227d'))
 skyline(W,298)
 for(const d of [-1,1]){
  for(let i=0;i<W/245;i++){
   neonBlock(d*(W*.43-i*141),240+74*sin(5*i+d),-d*.98,i%2,false)
   neonBlock(d*(W*.51-i*155),468+68*cos(i*5+d),-d*1.42,i%2,i%3===1)
  }
  neonBlock(d*min(.423*W,360),d>0?185:172,-d*min(W/545,1.38),d>0)
 }
}
function hoverCar(x,y,k){
 at(x,y,k,()=>{
  line('#9affff90',5,-72,2,-15,2)
  poly('#1b2058',-28,-8,-10,-10,0,-18,13,-18,24,-7,36,-3,32,6,-23,6)
  poly('#72ffff',-7,-8,2,-15,11,-15,20,-8)
  rect(-27,-6,60,7,'#fff3a1',3);rect(-21,5,47,3,'#60fdff',2)
 },abs(k))
}
function cyberDeck(t){
 for(let i=0;i<5;i++)hoverCar(((clock*(64+i*11)+i*203)%(W+160)-W/2-80)*(i%2?1:-1),197+i*94,(i%2?1:-1)*(.45+i*.19))
 const strip=(a,b,y,z,col)=>poly(col,a*edge(y),y,b*edge(y),y,b*edge(z),z,a*edge(z),z)
 strip(-.535,.535,155,860,'#151950')
 strip(-.489,.489,155,860,grad(155,640,'#565499','#323975','#171e55'))
 for(const d of [-1,1]){
  strip(d*.491,d*.501,155,861,'#4df7ff')
  strip(d*.523,d*.533,155,861,'#fa61ee')
 }
 for(let j=-1;j<15;j++){
  const q=(j+t*.85%1)/13
  if(q<0)continue
  const y=155+710*q*q,z=y+7+29*q
  strip(-.49,.49,y,y+1+q,'#19194e')
  for(const d of [-1,1]){
   strip(.504*d,.52*d,y,z,'#aafcff')
   for(const a of fiveRoad?[.096,.289]:[.161])strip((a-.004)*d,(a+.004)*d,y,z,'#9beaff')
  }
 }
}
