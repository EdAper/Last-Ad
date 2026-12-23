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
let fiveRoad=false
const laneX=(x,y)=>edge(y)*(fiveRoad?.193:.322)*x
function setRoad(special){
 if(fiveRoad!==special){fiveRoad=special;handle='';resize()}
}
function resize(){
 const w=innerWidth,h=innerHeight
 W=H*w/h;D=min(2.6,devicePixelRatio*h/H,2500/max(W,H))
 canvas.width=bg.width=round(W*D);canvas.height=bg.height=round(H*D)
 const s=getComputedStyle(document.querySelector('#safe'))
 topGap=parseFloat(s.paddingTop)*H/h;botGap=parseFloat(s.paddingBottom)*H/h
 roadSize=min(W*.946,715)
 c=bg.getContext('2d');c.setTransform(D,0,0,D,W/2*D,0);c.lineJoin='round'
 coast()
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
 island(-min(W*.424,421),254,.74*sp,1,true)
 island(min(W*.46,495),237,.56*sp,-1)
 island(-min(W*.54,643),527,1.28*sp,1)
 island(min(W*.546,587),688,1.68*sp,-1,true)
 if(W>1080){island(W*.481,373,.83,-1);island(-W*.47,839,1.8,1)}
 for(let side of [-1,1]){
  const xx=side*min(W*.413,406),yy=side===1?392:335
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
   paint(.492,.533,19*k,'#ffb92d')
   let x=sz*.513*j
   at(x,y,k*j,()=>{
    rect(-7,-32,14,33,'#395680',2)
    rect(-6,-32,6,31,'#7295b9')
    rect(-8,-34,16,6,'#ecfbff',1)
    rect(-5,-25,9,10,'#ffb332',1)
   },k)
  }
 }
 for(let j of [-1,1]){
  let a=edge(155)*.514*j,b=edge(920)*.514*j
  poly('#486490',a,148,b,880,b,890,a,150)
  poly('#d9efff',a,146,b,874,b,880,a,148)
 }
}
