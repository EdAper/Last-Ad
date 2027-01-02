// Progress belongs to this browser. The first release only saved a high score.
let unlocked=1,saveOK=true,sectorPage=0,returnMode='home'
const pageSize=15,progressKey='surgeHighestUnlocked'
function readProgress(){
 try{
  const n=Number(localStorage.getItem(progressKey))
  if(Number.isSafeInteger(n)&&n>0)unlocked=max(n,unlocked)
 }catch{saveOK=false}
}
function unlock(next){
 readProgress()
 unlocked=max(unlocked,next)
 try{
  localStorage.setItem(progressKey,String(unlocked))
  saveOK=true
 }catch{saveOK=false}
}
readProgress()
window.addEventListener('storage',e=>{
 if(e.key===progressKey){readProgress();handle=''}
})
function navIcon(name,x,y,k){
 at(x,y,k,()=>{
  if(name==='STAGES'){
   for(let i=0;i<4;i++)rect(-9+i%2*10,-9+floor(i/2)*10,8,8,snow,2)
  }else if(name==='SECTORS'){
   for(const j of [5,0,-5])poly(j===5?'#47cfff':j?'#94faff':snow,-12,j,0,j-6,12,j,0,j+6)
   for(const j of [0,-5])line('#10569f',1.8,-12,j,0,j+6,12,j)
  }else if(name==='Home'){
   poly(snow,-12,0,0,-11,12,0,8,0,8,9,2,9,2,2,-2,2,-2,9,-8,9,-8,0)
  }else if(name==='Replay'||name==='Restart'||name==='TRY AGAIN'){
   c.beginPath();c.arc(0,0,8,-2.2,2.85);c.strokeStyle=snow;c.lineWidth=3.5;c.stroke()
   poly(snow,-10,-10,-10,0,0,-2)
  }else if(name==='Shop'||name.includes('Case'))crate(0,0,27)
  else if(name==='How to play'){oval(0,0,10,10,snow);text('?',0,0,16,ink)}
  else line(snow,3,2,-8,-6,0,2,8)
 })
}
function pill(label,x,y,width,actionFn,compact=false){
 const shop=label==='Shop'||label.includes('Case'),h=compact?34:40
 const icon=shop||['STAGES','SECTORS','Replay','Home','Restart','How to play','Back','Back to skins'].includes(label)
 const k=min(1,width/135,compact?.85:1)
 rect(x-width/2,y-h/2,width,h+5,shop?'#481777':'#052d79',13,ink,5)
 rect(x-width/2,y-h/2-1,width,h,grad(y-h/2,h,...(shop?['#b160fc','#6525bb']:['#319efc','#114fbc'])),13,shop?'#efd0ff':'#85eaff',2)
 if(icon)navIcon(label,x-width/2+22*k,y-1,k)
 const size=min(compact?16:18,(width-14-(icon?30*k:0))/(label.length*(label===label.toUpperCase()?.74:.60)))
 text(label,x+(icon?13*k:0),y-1,size,snow,ink,2,.5)
 action(label,x,y,width,h+9,actionFn)
}
// Keep continuous stage numbers and the original save keys, even past the beta cap.
const sectorNames=['Imp Island','Frozen Front',"Rangers’ Guild","Cyber City"]
const stageLimit=60
const hasSectors=()=>unlocked>pageSize
const currentStage=()=>min(stageLimit,unlocked)
// Browsing a previous sector must never lower the campaign unlock record.
let preferredPage
try{preferredPage=parseInt(localStorage.getItem('lastAdHomeSector'),10)}catch{}
function homePage(){
 return Number.isInteger(preferredPage)&&cardOpen(preferredPage)?preferredPage:floor((currentStage()-1)/pageSize)
}
function rememberPage(i){
 if(!cardOpen(i)||preferredPage===i)return
 preferredPage=i
 try{localStorage.setItem('lastAdHomeSector',String(i))}catch{}
}
// An explicit sector visit begins at its opening stage. Resume the frontier
// normally after playing, while completed sectors always offer their opener.
let enteredPage=null
function homeStage(){
 const page=homePage()
 return enteredPage===page||currentStage()>(page+1)*pageSize?page*pageSize+1:currentStage()
}
function playHome(){
 const n=homeStage()
 start(n,carryStage?.n===n?carryStage.score:0)
}
function visitSector(i){
 if(!cardOpen(i))return
 enteredPage=i
 rememberPage(i)
 changeMode('home')
}
function openStages(){
 readProgress();refreshWallet();returnMode=mode==='won'||mode==='lost'?mode:'home'
 previewSector=returnMode==='home'?homeStage():run.sector
 showGrid(floor((previewSector-1)/pageSize))
}
function sectorStats(page){
 const start=page*pageSize
 let badges=0
 for(let i=1;i<=pageSize;i++)if(berserkWins.has(start+i))badges++
 return {cleared:clip(min(unlocked-1,stageLimit)-start,0,pageSize),badges}
}
let carryStage=null,freshSector=null
let cardPage=0,cardPosition=0,cardGesture=null,cardSlide=null
function openSectors(){
 freshSector=cardGesture=cardSlide=null
 readProgress();refreshWallet();returnMode=mode
 const n=mode==='home'?homeStage():min(stageLimit,run.sector+Number(mode==='won'))
 previewSector=n
 sectorPage=floor((n-1)/pageSize)
 cardPage=cardPosition=sectorPage
 changeMode(hasSectors()?'sectors':'map')
 if(unlocked>stageLimit&&!seenLessons.has('roadReport'))openReport()

}
function cardOpen(i){return i>=0&&i<sectorNames.length&&i*pageSize<unlocked}
function showGrid(i){
 if(!cardOpen(i))return
 sectorPage=cardPage=cardPosition=i
 if(previewSector<=i*pageSize||previewSector>(i+1)*pageSize)
  previewSector=min(currentStage(),(i+1)*pageSize)
 changeMode('map')
}
function leaveGrid(){
 changeMode(returnMode)
}
// Distances are measured in card widths and velocities in cards per second.
// Keep the end card within half a card width of center. The inverse lets
// a new drag pick up a returning card exactly where the finger caught it.
function edgePosition(x,inverse=false){
 const edge=clip(x,0,sectorNames.length),extra=x-edge
 return edge+extra/(1+(inverse?-2:2)*abs(extra))
}
function springCard(edge,speed){
 cardPage=edge
 const start=cardPosition-edge,sign=edge===0?-1:1
 const omega=20
 // Critical damping returns to center without oscillating or crossing the edge.
 const velocity=sign*clip(sign*speed,-omega*abs(start),omega*(.5-abs(start)))
 cardSlide={spring:true,start,velocity,omega,elapsed:0}
 handle=''
}
function glideCard(target,speed=0){
 const last=sectorNames.length
 if(cardPosition<0||cardPosition>last){
  const edge=clip(cardPosition,0,last)
  if(clip(round(target),0,last)===edge)return springCard(edge,speed)
 }
 cardPage=clip(round(target),0,sectorNames.length)
 const distance=cardPage-cardPosition
 // A cubic glide carries the release velocity into the first frame and
 // arrives at rest. Bound the tangent to avoid overshooting the end cards.
 const duration=clip(.19+.16*abs(distance),.19,.52)
 // A fling that reaches the boundary can coast a little beyond it.
 const excess=target-clip(target,0,last)
 const exitSpeed=excess*speed>0?Math.sign(speed)*min(4,abs(excess)*5,abs(speed)*.55):0
 if(!distance&&exitSpeed)return springCard(cardPage,exitSpeed)
 const end=distance*Math.max(0,min(1.5,exitSpeed*duration/(distance||1)))
 const tangent=distance*Math.max(0,min(3-end/(distance||1),speed*duration/(distance||1)))
 cardSlide=distance?{start:cardPosition,distance,duration,tangent,end,elapsed:0}:null
 handle=''
}
function advanceCard(dt){
 const slide=cardSlide
 if(!slide)return
 slide.elapsed+=dt
 if(slide.spring){
  const {start,velocity,omega,elapsed}=slide
  const offset=(start+(velocity+omega*start)*elapsed)*Math.exp(-omega*elapsed)
  cardPosition=cardPage+offset
  if(elapsed>.05&&abs(offset)<.0005){cardPosition=cardPage;cardSlide=null}
  return
 }
 const t=min(1,slide.elapsed/slide.duration)
 cardPosition=slide.start+slide.distance*t*t*(3-2*t)+slide.tangent*t*(1-t)*(1-t)-slide.end*t*t*(1-t)
 if(t===1){
  cardPosition=cardPage;cardSlide=null
  if(slide.end)springCard(cardPage,slide.end/slide.duration)
 }
}
function stepCard(dir){
 if(!cardGesture)glideCard(cardPage+dir)
}
const cardScale=()=>min(W/407,(H-topGap-botGap-16)/664,1.18)
let ignoreCardClick=false
function startCardGesture(e){
 if(e.isPrimary===false)return
 ignoreCardClick=false
 if(mode!=='sectors'||e.button===2)return
 cardGesture={x:e.clientX,y:e.clientY,id:e.pointerId,origin:edgePosition(cardPosition,true),
  stride:311*cardScale()*innerHeight/H,samples:[[e.timeStamp,cardPosition]]}
}
function dragCard(e){
 const g=cardGesture
 if(!g||mode!=='sectors'||e.pointerId!==g.id)return
 const dx=e.clientX-g.x
 if(!g.dragging&&(abs(dx)<5||abs(dx)<abs(e.clientY-g.y)))return
 if(!g.dragging&&canvas.setPointerCapture&&e.type==='pointermove')canvas.setPointerCapture(e.pointerId)
 g.dragging=ignoreCardClick=true
 cardSlide=null
 cardPosition=edgePosition(g.origin-dx/g.stride)
 g.samples.push([e.timeStamp,cardPosition])
 // Ignore the stationary part of a press when the player flicks after holding.
 while(g.samples.length>2&&e.timeStamp-g.samples[0][0]>90)g.samples.shift()
 paint()
}
function finishCardGesture(e){
 const g=cardGesture
 if(!g||e.pointerId!==g.id)return
 if(e.type!=='pointercancel')dragCard(e)
 cardGesture=null
 if(mode!=='sectors')return
 if(g.dragging){
  const [time,position]=g.samples[0]
  const ms=e.timeStamp-time
  const idle=e.timeStamp-g.samples[g.samples.length-2][0]
  const speed=e.type!=='pointercancel'&&ms>0&&idle<90
   ?clip((cardPosition-position)*1000/max(ms,16),-10,10):0
  glideCard(cardPosition+(abs(speed)>.65?speed*.19:0),speed)
  paint()
 }
}
document.addEventListener('pointerdown',startCardGesture,true)
document.addEventListener('pointermove',dragCard,true)
document.addEventListener('pointerup',finishCardGesture,true)
document.addEventListener('pointercancel',finishCardGesture,true)
document.addEventListener('click',e=>{
 if(ignoreCardClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();ignoreCardClick=false}
},true)
function sectorVista(i){
 if(i===3)return cyberVista()
 if(i===2)return guildVista()
 const ice=i===1,hidden=i>=sectorNames.length
 rect(-150,-220,300,226,grad(-220,226,...(hidden?['#18173d','#755aa0','#ed94a7']:ice?['#3159dc','#61d6fe','#fde1fa']:['#0091fc','#3de5ff','#fffba9'])))
 oval(64,-138,43,43,'#ffffff26')
 oval(64,-138,31,31,hidden?'#ebbcdc':'#fff9c6')
 for(let j=-1;j<=1;j++){
  const x=84*j-22,y=-154+sin(j*3+1)*14
  oval(x,y,31,5,'#ffffffaa');oval(x+5,y-3,13,7,'#ffffff99')
 }
 for(let j=-3;j<=3;j++){
  const x=j*53+7,y=-119-abs(sin(j*5+1))*(ice?51:22)
  poly(hidden?'#433360':ice?'#6791e5':'#26a8c5',x-59,-84,x,y,x+67,-84)
  poly(hidden?'#2a2348':ice?'#3567c6':'#198cb8',x,y,x+67,-84,x+10,-84)
  if(ice)poly('#fff',x-21,y+(-84-y)*.36,x,y,x+25,y+(-84-y)*.37,x+10,y+15,x+6,y+21,x-3,y+12)
 }
 rect(-150,-88,300,94,grad(-88,94,...(hidden?['#765e96','#251d44']:ice?['#70edff','#1672ce']:['#30f5e3','#009fc9'])))
 for(let j=0;j<34;j++)rect(-150+(j*77)%293,-84+(j*13)%65,7+j%11,1.6,'#ffffff75',1)
 if(hidden){
  for(let j=-3;j<=3;j++){
   const x=j*46,h=42+36*cos(j*4)
   poly('#15182f',x-49,-24,x-17,-76-h,x,-69-h,x+24,-110-h,x+43,-24)
  }
  lockIcon(0,-86,3.1,'#dee4ff')
 }else if(ice){
  for(const [x,y,s] of [[-94,-57,.8],[91,-53,1.04],[19,-69,.54],[-16,-30,.65],[-137,-16,.96]]){
   at(x,y,s,()=>{
    oval(0,2,54,8,'#a5ffff')
    poly('#3b96e6',-48,-4,-32,-40,-21,-31,-5,-68,16,-19,28,-29,47,-2,4,6)
    poly('#c5fdff',-48,-4,-32,-40,-32,-16,-5,-68,-12,0)
    poly('#6cdfff',-5,-68,16,-19,5,-24,-12,0)
    poly('#fff',-18,-38,-5,-68,6,-43,-3,-48,-8,-45)
    poly('#91f7ff',14,-6,28,-29,23,-9,47,-2)
   })
  }
  for(let j=0;j<44;j++)oval((j*107)%296-148,-208+(j*61)%171,1+j%2,1+j%2,'#fff9')
 }else{
  impPort(0,-62,1.04,1,true)
 }
 rect(-150,-48,300,56,grad(-48,56,'#102e6200','#102e62'))
}
// A freshly unlocked sector still needs its first Enter action.
function currentCard(i){
 return i===homePage()&&i!==freshSector
}
function mysteryCard(i){
 // Use the real vista contours, dimmed to midnight blue.
 c.save();c.beginPath();c.roundRect(-146,-215,292,425,24);c.clip()
 sectorVista(i)
 rect(-148,-217,296,432,grad(-217,432,'#061936ad','#061636ef','#131f46','#0a1731'))
 for(const dx of [-1,1])for(const dy of [-1,1]){
  const a=Math.atan2(dy*214+12,dx*149)
  for(let j=0;j<17;j++)at(0,-12,1,()=>{
   c.rotate(a)
   const h=j%2?7:13,x=j*Math.hypot(149,dy*214+12)/16
   rect(x-12,-h/2,24,h,'#10203c',6,'#040d21',7)
   c.strokeStyle=j%2?'#5b789b':'#adc4de';c.lineWidth=3.6;c.stroke()
  })
 }
 c.restore()
 rect(-60,-194,120,32,'#111e3d',16,'#8faacb',2)
 text('SECTOR '+(i+1),0,-178,16,'#d3e4fc',ink,2)
 text('???',0,-112,43,snow,ink,6,1)
 lockIcon(0,-14,7.6,ink);lockIcon(0,-14,6.6,'#ffae22')
 line('#fff19c',4,-33,-29,33,-29)
 rect(-4,-9,8,17,ink,3)
 text('LOCKED',0,74,22,'#ffe180',ink,4)
 rect(-115,144,230,46,'#0c1a36',15,'#607b9e',2)
 text('Beat Stage '+i*pageSize+' to unlock',0,167,16,'#dceaff',ink,2)
}
function sectorCard(i){
 const hidden=i===sectorNames.length,ice=i===1
 const {cleared,badges}=sectorStats(i)
 const accent=!cardOpen(i)?'#788fae':hidden?'#a59cc7':badges===pageSize?yellow:i===2?'#afff6e':ice?'#8cebff':'#61ffcf'
 rect(-148,-211,296,435,ink,26,ink,6)
 rect(-148,-217,296,432,grad(-217,432,'#2155a6','#102e62','#071e47'),26,accent,4)
 if(!hidden&&!cardOpen(i))return mysteryCard(i)
 c.save();c.beginPath();c.roundRect(-146,-215,292,425,24);c.clip();sectorVista(i);c.restore()
 rect(-56,-201,112,29,'#071934dc',15,accent,2)
 text('SECTOR '+(i+1),0,-187,15,accent,ink,2,.5)
 text(hidden?'Coming Soon':sectorNames[i],0,-9,hidden?29:i?32:28,snow,ink,5,1)
 if(hidden){
  text('More stages are on the way!',0,45,16,'#d9d6ff')
  text('?',0,122,76,'#867fb8',ink,7,2)
  return
 }
 text('STAGES '+(1+i*pageSize)+' – '+(i+1)*pageSize,0,22,15,accent,ink,3,.4)
 const pure=Array.from({length:pageSize},(_,j)=>j+1+i*pageSize).filter(n=>pureWins.has(n)).length
 for(let j=0;j<3;j++){
  const y=47+j*36,count=[cleared,badges,pure][j],color=['#60f6ba','#ffb447','#75ffee'][j]
  if(j===2)veteranBadge(-112,y,.9)
  else if(j)flameBadge(-112,y,.87,badges===pageSize)
  else{oval(-112,y,10,10,'#08b681',ink,2);line(snow,3,-117,y,-113,y+4,-106,y-4)}
  text(j===2?'Veteran':j?(badges===pageSize?'Berserk Master':'Berserk'):'Cleared',-94,y,16,snow,ink,2,.2,'left')
  text(count+' / '+pageSize,121,y,16,color,ink,2,.2,'right')
  for(let t=0;t<pageSize;t++)rect(-121+t*16.3,y+12,14,6,t<count?color:'#345580',3,ink,1)
 }
 at(0,171,.94,()=>{
  if(currentCard(i)){
   rect(-116,-22,232,50,'#263f62',15,ink,5)
   rect(-116,-24,232,46,grad(-24,46,'#7994ae','#455d7a'),15,'#9cb6ce',3)
   text('CURRENT SECTOR',0,0,19,'#ecf5ff',ink,3,.4)
   return
  }
  rect(-116,-22,232,50,'#be5c0b',15,ink,5)
  rect(-116,-24,232,46,grad(-24,46,'#fff97e','#ffbc0b'),15,'#ffec82',3)
  text('ENTER SECTOR',0,0,21,ink,null,0,.8)
 })
}
// Keep the original pureWins, pureIntro and pureRush60 save keys for existing profiles.
function veteranBadge(x,y,k=1){
 const size=k*30
 c.drawImage(veteranArt,x-size/2,y-size/2,size,size)
}
function roadStats(){
 const clears=clip(unlocked-1,0,stageLimit)
 let badges=0,pure=0
 for(let n=1;n<=stageLimit;n++){
  if(berserkWins.has(n))badges++
  if(pureWins.has(n))pure++
 }
 return {clears,badges,pure,pct:round(100*(clears+badges+pure)/(stageLimit*3))}
}
let reportIntro=false
function openReport(intro=false){
 reportIntro=intro
 cardSlide=cardGesture=null
 cardPosition=cardPage
 changeMode('roadReport')
}
function closeReport(){
 if(reportIntro)rememberLesson('pureIntro')
 else if(unlocked>stageLimit)rememberLesson('roadReport')
 changeMode('sectors')
}
function roadPanel(){
 const {clears,badges,pure,pct}=roadStats()
 const done=pure===stageLimit
 const description=reportIntro?['Beat a stage on Berserk with no perks','or pre-stage boosts to earn this badge.','Replays of Stages 1–4 count too.']:
 done?['All 60 Veteran badges earned!','Perma-Rush is now free forever.','Turn it on before any stage.']:
 clears<stageLimit?['Each stage has three marks to earn.','Veteran requires no perks','and no pre-stage boosts.']:
 badges<stageLimit?['Earn missing Berserk badges for 2× coins.','Each sector’s first mastery gives a perk','token, 250 coins and two cases.']:
 ['Finish each stage on Berserk with','no perks and no pre-stage boosts.','In-stage powers are allowed.']
 modal(()=>{
  panelBase(506)
  text(reportIntro?'VETERAN':'END OF THE ROAD',0,-211,28,yellow,ink,6,.7)
  text(reportIntro?'A new challenge awaits!':done?'CAMPAIGN MASTER':'CAMPAIGN COMPLETION',0,-178,15,'#a3efff')
  rect(-155,-152,310,175,'#081c46',16,'#4695d6',2)
  text(pct+'%',0,-122,32,done?'#7bfcc7':snow,ink,4,.8)
  const rows=[['Stages cleared',clears,'#64bfff'],['Berserk',badges,'#ffac46'],['Veteran',pure,'#65ffe6']]
  rows.forEach(([name,count,col],i)=>{
   const y=-83+i*39
   if(i===2)veteranBadge(-132,y)
   else if(i)flameBadge(-132,y,.84)
   else{oval(-132,y,9,9,'#109ee5');line(snow,2.5,-137,y,-133,y+4,-127,y-4)}
   text(name,-113,y,15,snow,null,0,0,'left')
   text(count+' / '+stageLimit,135,y,15,col,null,0,0,'right')
   rect(-111,y+11,246,5,'#253e69',2)
   if(count)rect(-111,y+11,246*count/stageLimit,5,col,2)
  })
  description.forEach((str,i)=>text(str,0,50+i*22,min(15,530/str.length),snow,ink,2))
  rect(-155,116,310,45,'#093952',12,'#5effdf',1.5)
  veteranBadge(-132,138,1.12)
  text(done?'FREE PERMA-RUSH UNLOCKED':'60 BADGES • FREE PERMA-RUSH',10,138,13,'#9cffee',ink,2,.2)
  pill('Got it',0,204,176,closeReport)
 })
}

function sectorBrowser(){
 controls=[]
 const k=cardScale()
 const cy=(H+topGap-botGap)/2
 rect(-W/2,0,W,H,grad(0,H,'#0d63be','#0b408d','#05173e'))
 for(let j=-18;j<=18;j++)poly('#ffffff06',j*96,0,j*96+46,0,j*96-334,H,j*96-380,H)
 at(0,cy,k,()=>{
  text('SECTORS',0,-280,38,yellow,ink,7,1.5)
  for(let i=0;i<=sectorNames.length;i++){
   const d=i-cardPosition,q=min(1,abs(i-clip(cardPosition,0,sectorNames.length)))
   if(abs(d)*311>W/(2*k)+154)continue
   at(d*311,0,1-.13*q,()=>{
    sectorCard(i)
    if(q){c.globalAlpha=.4*q;rect(-150,-219,300,444,'#061843',26)}
   })
  }
  if(currentCard(cardPage)&&cardPosition===cardPage&&!cardGesture?.dragging)
   action('Current sector',0,0,298,438,()=>changeMode(returnMode))
  if(cardOpen(cardPage)&&!currentCard(cardPage)&&cardPosition===cardPage&&!cardGesture?.dragging)action('Sector '+(cardPage+1)+' '+sectorNames[cardPage],0,0,298,438,()=>visitSector(cardPage))
  const nearest=round(cardPosition)
  for(const sign of [-1,1]){
   const i=nearest+sign,x=sign*116
   if(i<0||i>sectorNames.length)continue
   oval(x,251,23,23,'#1659ac','#86eaff',3)
   line(snow,5,x-4*sign,242,x+5*sign,251,x-4*sign,260)
   action(sign>0?'Next sector':'Previous sector',x,251,54,54,()=>stepCard(sign))
   if(!cardSlide&&!cardGesture?.dragging)action('Preview sector '+(i+1),sign*311,0,304,390,()=>stepCard(sign))
  }
  for(let i=0;i<=sectorNames.length;i++)oval((i-sectorNames.length/2)*22,254,6,6,i===nearest?yellow:'#5889c7',ink,2)
  pill('Back',hasSectors()?-76:0,303,133,()=>changeMode(returnMode))
  if(hasSectors())pill('Progress '+roadStats().pct+'%',75,303,151,()=>openReport())
 })
 for(const a of controls){a.x*=k;a.y=cy+a.y*k;a.w*=k;a.h*=k}
 if(mode==='roadReport')roadPanel()
 sync()
}
function goHome(){
 carryStage=null
 setRoad(false,homePage()===1,homePage()===2,false,homePage()===3);changeMode('home')
}
function panelBase(height){
 rect(-180,-height/2+5,360,height,'#0a244b',27,ink,6)
 rect(-180,-height/2,360,height,grad(-height/2,height,'#2161b3','#10366e'),27,'#86e0ff',4)
}
function modal(draw,offset=0){
 controls=[]
 rect(-W/2,0,W,H,'#051838aa')
 const k=min(1.14,(W-26)/360)
 const center=425+offset*k
 at(0,center,k,draw)
 for(const a of controls){
  a.x*=k;a.y=center+a.y*k;a.w*=k;a.h*=k
 }
}
function flameBadge(x,y,k,master=false){
 at(x,y,k,()=>{
  oval(0,0,13,13,ink);oval(0,0,11,11,master?'#884200':'#b52b21',master?yellow:undefined,2)
  poly(master?'#ffcd21':'#ff9427',-10,2,-7,-8,-4,-3,1,-14,6,-5,7,-7,10,2,7,8,0,11,-7,8)
  poly('#fff594',-5,4,0,-5,2,1,5,-1,5,5,0,10)
 })
}
function challengeRow(n,bonus){
 const on=selection.berserk,accent=on?'#ffda63':'#fc9666'
 const count=run.startingCount(on,selection.troops?bonus:0)
 const speed=(on?run.berserkRate*100:100)+(selection.rush?25:0)
 rect(-161,-223,322,75,grad(-223,75,on?'#af342a':'#3c345e',on?'#651839':'#212349'),16,accent,2)
 flameBadge(-136,-202,1.06)
 text('BERSERK',-114,-202,19,snow,ink,3,.5,'left')
 text(winCases(n,true)===2?'2x LOOT':'2x COINS',26,-202,15,yellow,ink,2,.4)
 rect(87,-215,62,26,on?'#ffe381':'#131a39',13,ink,2)
 oval(on?135:101,-202,10,10,on?'#952a16':'#899ab4')
 text(on?'ON':'OFF',on?107:129,-202,13,on?ink:snow)
 text(run.berserkStartPercent+'% starting soldiers  •  '+(100-round(run.berserkRate*100))+'% slower fire',0,-181,13,'#ffe8c5')
 text('1.25× damage • Titans unchanged',0,-163,14,'#fff394',ink,2)
 action((on?'Disable':'Enable')+' Berserk',0,-185,322,75,()=>{selection.berserk=!on;handle=''})
 text(count+' soldiers   •   '+speed+'% fire rate',0,74,16,'#cbf6ff',ink,3,.2)
}
let previewSector=1
function sectorInfo(n){
 return campaign[n]||(n%15===0?campaign[15]:n%5===0?campaign[5]:['Mixed Patrol','Watch for mixed squads and weapon gates.'])
}
function mapOpen(n){return Number.isInteger(n)&&n>=1&&n<=currentStage()}
function launchPreview(){
 if(mapOpen(previewSector)){
  const score=returnMode==='won'&&previewSector===run.sector+1?run.score:
   carryStage?.n===previewSector?carryStage.score:0
  carryStage=null
  start(previewSector,score)
 }
}
function sectorSelect(){
 refreshWallet()
 modal(()=>{
  panelBase(518)
  const first=1+pageSize*sectorPage
  if(previewSector<first||previewSector>=first+pageSize)previewSector=first
  const [name,hint]=mapOpen(previewSector)?sectorInfo(previewSector):['???','Stage details hidden until unlocked.']
  const stats=sectorStats(sectorPage)
  text('Stage '+previewSector+'   •   '+name,0,-224,20,yellow,ink,5,.65)
  text(hint,0,-195,13,snow,ink,2)
  flameBadge(-133,-166,.78)
  text('Berserk  '+stats.badges+'/15',-69,-166,14,'#ffe09b')
  if(rewarded.has('fire'+sectorPage)&&stats.badges<pageSize)text('Mastery rewards already claimed',0,-146,12,'#ffe09b',ink,2)
  text(saveOK?'Cleared  '+stats.cleared+'/15':'Session only',80,-166,14,'#a2ebff')
  for(let j=0;j<pageSize;j++){
   const n=first+j,open=mapOpen(n),boss=n%15===0,red=n%5===0&&!boss
   const x=(j%5-2)*64,y=-105+floor(j/5)*74
   const fill=boss?(open?['#fff183','#f1950a']:['#bc8a33','#76511f']):
    red?(open?['#ff745f','#cb1336']:['#a54354','#631f39']):
    open?['#2aa7ff','#1654ce']:['#27497c','#193760']
   const edgeColor=boss?'#ffdc58':red?'#ff988b':open?'#7de4ff':'#48679f'
   if(n===previewSector)rect(x-30,y-31,60,65,'#fff',16,ink,3)
   rect(x-26,y-26,52,57,ink,13,ink,4)
   rect(x-26,y-27,52,53,grad(y-26,52,...fill),12,edgeColor,2)
   text(n,x,y-2,n<100?23:16,boss&&open?ink:open?snow:'#d0dbed',boss&&open?null:ink,3,.7)
   if(boss){
    const cx=berserkWins.has(n)?x+7:x
    poly(ink,cx-13,y-23,cx-16,y-37,cx-6,y-32,cx,y-41,cx+6,y-32,cx+16,y-37,cx+13,y-23)
    poly('#ffcf39',cx-11,y-25,cx-13,y-34,cx-6,y-30,cx,y-38,cx+6,y-30,cx+13,y-34,cx+11,y-25)
   }
   if(hasSectors()&&pureWins.has(n))veteranBadge(x-22,y-23,1)
   else if(berserkWins.has(n))flameBadge(x-22,y-23,.96)
   if(open&&n<unlocked){
    oval(x+17,y+19,10,10,ink);oval(x+17,y+19,8,8,'#00b76b')
    line(snow,2.5,x+13,y+19,x+16,y+22,x+22,y+15)
   }else if(!open)lockIcon(x,y+17,.73,snow)
   action('Stage '+n,x,y,60,65,()=>{previewSector=n;handle=''})
  }
  if(hasSectors())text(sectorPage===3?'Red = Drone Warfare  •  Gold = Sector Boss':sectorPage===2?'Red = Watchtowers  •  Gold = Sector Boss':sectorPage===1?'Red = Snowmen Outposts • Gold = Sector Boss':'Red = Archer Isles   •   Gold = Sector Boss',0,101,14,'#ffe881')
  if(hasSectors()){
   veteranBadge(-87,124,.78)
   text('Veteran • No boosts or perks',11,124,12,'#92ffea')
  }
  text(hasSectors()?sectorNames[sectorPage]:'Stages 1 – 15',0,147,20,sectorPage?'#93ebff':'#87ffda',ink,3,.3)
  pill('Back',-102,209,104,leaveGrid)
  if(mapOpen(previewSector))pill('Play Stage '+previewSector,58,209,190,launchPreview)
  else{
   rect(-37,188,190,43,'#092657',12,'#5986be',2)
   text(previewSector>stageLimit?'Coming soon':'Beat Stage '+(previewSector-1)+' to unlock',58,209,14,'#bcd6ef')
  }
 })
}
function instructions(){
 modal(()=>{
  panelBase(606)
  text('HOW TO PLAY',0,-258,32,yellow,ink,6,1)
  const rows=[
   ['MOVE','Drag or tap a lane to fire.','Shots stay in your lane.'],
   ['GATES','Farm +'+(equippedPerks().has('gate')?2:1)+' on the left. Break','+99 to earn a power-up.'],
   ['CATCH','Turn red gates green. At max,','shots pass through. Be in the','lane when the bar fills.'],
   ['POWER','A saved or active power fills','your slot. Wait for it to end.'],
   ['BACKUP','For '+(equippedPerks().has('power')?7.5:5)+'s, extra shots hit the','nearest foe except the Titan.'],
   ['RUSH','Fire 25% faster for '+(equippedPerks().has('power')?6:4)+' seconds.','Works against the Titan.'],
   (pausedFrom==='home'?homePage()===3:run?.cyber)
    ?['5 LANES','Dodge both drone bombs.','Shoot exposed cores for EMP.']
    :(pausedFrom==='home'?homePage()===2:run?.guild)
    ?(pausedFrom!=='home'&&run?.outlaw)?['BOSS',run.marksNeeded+' Rangers give a DMG gate.','Claim towers for '+run.captureDuration+'s.']:['5 LANES','+2 per Ranger. Laser hits all.','Capture for +8 and ally fire.']
    :(pausedFrom==='home'?homePage()===1:run?.frozen)
    ?['5 LANES','Snowmen give +2 soldiers.','Snowballs stack Chill for 5s.']
    :['5 LANES','Isles: +2 per Archer.','Boss: 3 kills give a DMG gate.']
  ]
  let y=-199
  rows.forEach(([name,...lines],i)=>{
   text(name,-123,y+9,16,[snow,'#5deaff','#99ff72',yellow,'#69f6ff','#ffca66','#edbaff'][i],ink,3,.45)
   lines.forEach((l,j)=>text(l,-75,y+j*18,14.4,snow,null,0,0,'left'))
   y+=lines.length*18+22
  })
  primary('GOT IT',245,()=>changeMode(pausedFrom),true)
 })
}
function siegeChoice(){
 modal(()=>{
  panelBase(476)
  const last=run.boss.phase===3,upgrade=run.perk==='gates'
  text(last?(run.python?'FINAL UPGRADE':'FINAL FURY'):run.python?'SYSTEM UPGRADE':run.outlaw?'WANTED!':run.blizzard?'ICE STORM':'TITAN SURGE',0,-192,29,yellow,ink,6,1)
  text(last?'Keep your first upgrade and choose one more.':run.python?'EMP cores slow Python and boost damage.':run.outlaw?'Break cages to rescue your soldiers!':run.blizzard?'Dodge ice shards to keep your fire rate.':'3 lanes  •  Faster attacks  •  Titans every 5s',0,-151,last?13:15,snow,ink,2,.2)
  for(const gates of [true,false]){
   const y=gates?-65:79,accent=gates?'#ffe25e':'#82fbff'
   const key=last?(gates?run.finalAbility:run.perk+'2'):(gates?'gates':'weaker')
   const name=({gates:'Better Gates',weaker:'Weaker Boss',gates2:'Even Better Gates',weaker2:'Even Weaker Boss',overload:'Grab & Go',root:'Root Access',takeover:'Hostile Takeover'})[key]
   rect(-158,y-58,316,122,'#0b2047',17,ink,4)
   rect(-158,y-61,316,120,grad(y-61,120,...(gates?['#71400c','#422240']:['#224d93','#112662'])),17,accent,2)
   const delivery=key==='overload'
   at(-115,y,1,()=>{
    if(key==='root'){
     oval(0,0,30,30,ink);allyDrone(0,-3,1)
     line('#7bffba',4,-7,14,0,21,12,10)
     return
    }
    if(key==='takeover'){
     oval(0,0,31,31,ink)
     for(const d of [-1,1]){
      const x=13*d
      line(snow,3,x,-7,x,-24)
      poly(accent,x,-24,x+14,-19,x,-14)
      rect(x-10,-8,20,26,'#2abfff',3,ink,3)
      rect(x-12,-10,24,7,'#9cf9ff',2,ink,2)
      rect(x-3,6,6,12,ink,3)
     }
     line('#70ffbc',4,-7,18,0,24,15,10)
     return
    }
    if(delivery){
     // A laser pickup with motion lines, independent of the first choice.
     oval(0,0,30,30,ink)
     oval(0,0,27,27,grad(-27,54,'#1888c9','#28246d'))
     for(let j=0;j<3;j++)line(accent,3,-30,7+j*6,-20+j*4,7+j*6)
     weaponIcon('laser',-1,-3,.86)
     line('#70ffbc',4,6,14,13,21,26,7)
     return
    }
    if(last?upgrade:gates){
     for(const j of [-1,1])rect(22*j-4,-24,8,48,accent,3,ink,3)
     rect(-19,-20,38,40,'#fc8b16',2)
     text('+',0,-1,27,snow,ink,3,1)
    }else{
     poly(ink,-26,-20,0,-29,26,-20,23,9,0,30,-23,9)
     poly(accent,-22,-17,0,-25,22,-17,19,7,0,25,-19,7)
     poly('#215196',-17,-14,0,-20,17,-14,14,5,0,19,-14,5)
     line(snow,5,-10,-6,0,3,10,-6)
    }
    if(last){
     oval(19,-20,15,15,ink)
     oval(19,-20,12,12,grad(-32,24,'#fff892','#ffab13'))
     for(const h of [-22,-16])line(ink,3,13,h+2,19,h-2,25,h+2)
    }
   })
   text(name,-74,y-(last?38:30),last?17:22,accent,ink,3,.65,'left')
   if(key==='root'){
    text('Trade EMPs for ally drones.',-74,y-12,13.5,snow,ink,2,0,'left')
    text('Shoot empty booths to claim.',-74,y+10,13,snow,ink,2,0,'left')
    text('7s control • Get one now!',-74,y+33,13,'#91ffca',ink,2,0,'left')
   }else if(key==='takeover'){
    text('Capture both towers now.',-74,y-12,14,snow,ink,2,0,'left')
    text('All captures last 12s (+5s).',-74,y+10,14,snow,ink,2,0,'left')
    text('+20% tower damage',-74,y+33,13,'#91ffca',ink,2,0,'left')
   }else if(delivery){
    text('Weapon gates every 16s.',-74,y-12,14,snow,ink,2,0,'left')
    text('No shooting required.',-74,y+10,14,snow,ink,2,0,'left')
    text('Miss 2 in a row? Auto-catch #3!',-74,y+33,12,'#91ffca',ink,2,0,'left')
   }else if(last){
    text(upgrade?'+'+run.recruits+' needs only 1 hit.':'40% damage resistance.',-74,y-12,14,snow,ink,2,0,'left')
    text(upgrade?'+99 needs 250 damage.':'No final attack speed surge.',-74,y+10,14,snow,ink,2,0,'left')
    text(upgrade?'+99 gate respawns 5s faster!':run.python?'Weaker Titans & half Corruption!':run.outlaw?'Weaker Titans & half the theft!':'Weaker Titans & 50% weaker Chill!',-74,y+33,12,'#91ffca',ink,2,0,'left')
   }else{
    text(gates?'+'+run.recruits+' needs only 2 hits.':'Slower attacks and Titans.',-74,y,15,snow,ink,2,0,'left')
    text(gates?'+99 needs 500 damage.':'Take 25% less damage.',-74,y+23,15,snow,ink,2,0,'left')
   }
   action(name,0,y,316,120,()=>{
    if(mode==='perk'&&run.choosePerk(key))changeMode('play')
   })
  }
  text('CHOOSE ONE  •  BATTLE PAUSED',0,193,15,'#acdfff',ink,3,.5)
 })
}
function panel(){
 if(mode==='lesson')return lessonPanel()
 if(mode==='perk')return siegeChoice()
 if(mode==='map')return sectorSelect()
 if(mode==='help')return instructions()
 if(mode==='boosts')return boostPanel()
 if(run.mayhem)return modal(()=>{
  panelBase(334)
  const paused=mode==='pause'
  text(paused?'PAUSED':mode==='won'?'TITAN DOWN!':'SQUAD DOWN',0,-109,30,yellow,ink,5)
  text('Laser Mayhem  •  '+(run.five?5:3)+' lanes',0,-56,19,snow)
  text(run.kills+' KOs  •  '+run.score.toLocaleString()+' pts',0,-20,18,'#85faff')
  const again=()=>start(run.sector,0,run.berserk,true)
  primary(paused?'RESUME':'REPLAY',39,paused?()=>changeMode('play'):again,true)
  pill(paused?'Restart':'Switch lanes',-79,114,145,paused?again:()=>start(run.five?6:10,0,run.berserk,true))
  pill('Home',79,114,145,goHome)
 })
 const paused=mode==='pause',won=mode==='won'
 modal(()=>{
  at(0,-24,1,()=>panelBase(374))
  const title=paused?'PAUSED':won?(run.python?'404: BOSS NOT FOUND!':run.outlaw?'BUSTED!':run.blizzard?'MELTED!':run.siege?'CLAW DOWN!':'TITAN DOWN!'):'SQUAD DOWN'
  if(won&&lastTokens)text('SECTOR '+(run.sector/pageSize)+' COMPLETE!',0,-167,25,yellow,ink,6,.8)
  else text(title,0,-167,won&&run.python?22:33,yellow,ink,7,1.6)
  text(won?'Stage '+run.sector+' Clear   •   '+run.kills+' KOs':('Stage '+run.sector)+'   •   '+(run.siege?'Phase '+run.boss.phase:'Wave '+run.wave)+'   •   '+run.kills+' KOs',0,-113,17)
  text(run.score.toLocaleString()+' pts',0,-72,32,snow,ink,5,1)
  if(run.berserk){
   if(won&&newPure&&hasSectors())veteranBadge(-110,-36,1.12)
   else flameBadge(-108,-36,.96)
   text(won&&newPure&&hasSectors()?'VETERAN BADGE EARNED':won?(newBadge?'BERSERK BADGE EARNED':'BERSERK CLEAR  •  2x'):'BERSERK  •  2x COINS',10,-35,15,won&&newPure&&hasSectors()?'#92f5ff':'#ffcf68',ink,2,.25)
  }else text('Best  '+max(high,run.score).toLocaleString(),0,-35,16,'#9aeaff')
  const note=won?(!lockerSaved||!saveOK?'+'+lastWinCoins+' Coins  •  Session only':'+'+lastWinCoins+' Coins'+(lastCases===2?'  +2 Cases':award?'  +1 Case':'')+(lastTokens?'  +1 Perk Token':'   •   '+coins.toLocaleString()+' total')):paused?'Your current run is paused':run.extraTroops?'Reinforcements now give +'+troopBonus(run.sector)+' soldiers':run.boss?(run.python?'Python.exe had ':run.outlaw?'Robbin’ Hood had ':run.blizzard?'Sir Melts-a-Lot had ':run.siege?'Claw had ':'Titan had ')+run.boss.hp.toLocaleString()+' HP left':'Try catching a green gate'
  text(note,0,1,won&&lastTokens?14:15,won?'#a3ff91':'#ffe882')
  const finish=won&&run.sector===stageLimit

  const retry=()=>start(run.sector,initialScore,run.berserk,run.mayhem)
  if(paused)primary('RESUME',56,()=>changeMode('play'),true)
  else if(!won)primary('TRY AGAIN',55,retry,true)
  else if(finish)primary('REPLAY',56,retry,true)
  else{
   primary('STAGE '+(run.sector+1),56,()=>start(run.sector+1,run.score),true,70,178)
   pill('Replay',-96,56,124,retry)
  }
  pill(paused?'Restart':'STAGES',-80,124,148,paused?retry:openStages)
  pill('Home',80,124,148,goHome)
 },24)
}
function powerHud(){
 const y=795-botGap*.94,k=min(1.23,(W-20)/360)
 const active=run.rush||run.backup
 const ready=run.picks>0&&!active
 at(0,y,k,()=>{
  if(!active&&!ready){
   if(run.sector>6&&run.time>=slotNoticeUntil)return
   if(run.siege&&run.time>=slotNoticeUntil)return
   const tip=run.time<slotNoticeUntil?'+99 soldiers only':run.time<4?'Drag or tap a lane':run.five&&run.arrows.length?'Dodge the marked lane!':'Break +99 for a power-up'
   rect(-125,-19,250,38,'#09234dde',19,'#80caff',2)
   text(tip,0,0,16,snow,ink,2,.25)
   return
  }
  if(active){
   const rush=run.rush>0,col=rush?'#ffe155':'#73f8ff'
   rect(-144,-37,288,67,'#0b244dee',18,col,2)
   const gateOnly=!run.respawn||run.time<slotNoticeUntil
   const timer=(Math.ceil(active*10)/10).toFixed(1)
   text((rush&&run.backup?'RUSH + BACKUP':rush?'RUSH':'BACKUP')+'   •   '+timer+'s'+(gateOnly&&!(rush&&run.backup)?'   •   +99 ONLY':''),0,-15,gateOnly?16:19,col,ink,2,.65)
   rect(-121,4,242,12,'#05162b',6)
   rect(-119,6,238*active/run.powerDuration(rush?'rush':'backup'),8,col,4)
   return
  }
  rect(-175,-46,350,86,'#0b244df6',18,ink,3)
  const full=run.time<slotNoticeUntil
  text(full?'POWER SLOT FULL  •  +99 ONLY':'CHOOSE A POWER  •  1 SLOT',0,-29,15,full?'#fff6c0':yellow,ink,2,.5)
  for(let i of [-1,1]){
   const backup=i===-1
   const x=i*84,hi=backup?'#83ffff':'#fff387',lo=backup?'#24b5ff':'#ff9d22'
   rect(x-79,-11,158,43,grad(-11,43,hi,lo),11,hi,2)
   at(x-55,10,1,()=>{
    if(backup){
     for(const j of [-1,1]){
      poly(ink,j*6,-13,j*6+5,-5,j*6+5,8,j*6-5,8,j*6-5,-5)
      rect(j*6-5,10,10,3,ink,1)
      rect(j*6-2,-4,4,10,'#8affff',1)
     }
    }else{
     poly(ink,-2,-14,11,-14,5,-3,12,-3,-6,16,-3,3,-12,3)
     poly('#ffec48',0,-11,7,-11,1,0,6,0,-2,9,0,1,-7,1)
    }
   })
   text(backup?'BACKUP':'RUSH',x+13,3,17,ink,null,0,.6)
   text((backup?'Auto cover':run.permaRush&&!run.berserk?'+50% total':'+25% fire')+' • '+run.powerDuration(backup?'backup':'rush')+'s',x+13,21,13,ink)
   if(mode==='play')action(backup?'Backup':'Rush',x*k,y+10*k,161*k,48*k,()=>run.activate(backup?'backup':'rush'))
  }
 })
}

function wallet(x,y){
 const value=coins.toLocaleString()
 at(x,y,1,()=>{
  rect(-55,-15,110,32,'#082059',16,ink,4)
  rect(-54,-15,108,30,grad(-15,30,'#164282','#082150'),15,'#659fe2',1.5)
  oval(-38,1,14,14,'#a35207')
  oval(-38,-1,14,14,grad(-15,28,'#fff99b','#ffb000'))
  oval(-38,-1,10,10,'#ed890b')
  oval(-38,0,9,9,'#ffc52e')
  poly('#fff6a8',-38,-7,-33,0,-38,7,-43,0)
  text(value,12,0,min(18,105/value.length),yellow,ink,2,.45)
 })
}
let selection={rush:false,troops:false,berserk:false}
const boostCosts={rush:50,troops:10}
function troopBonus(n){return 5*((losses[n]||0)+1)}
function boostPrice(key){
 if(key==='rush'&&(run?.freeRush||rushMastered()))return 0
 return boostCosts[key]*(run?.perks.has('sale')?.5:1)
}
function rushPrice(){return boostPrice('rush')}
function totalCost(){return (selection.rush?rushPrice():0)+(selection.troops?boostPrice("troops"):0)}
function toggleBoost(key){
 if(mode!=='boosts')return
 if(selection[key]||coins>=totalCost()+boostPrice(key))selection[key]=!selection[key]
 handle=''
}
function deploy(){
 if(mode!=='boosts')return
 refreshWallet()
 const cost=totalCost()
 if(coins<cost){selection={rush:false,troops:false,berserk:false};handle='';return}
 if(run.freeRush)rememberLesson('rushUsed')
 run.permaRush=selection.rush
 run.startSquad(selection.berserk,selection.troops?troopBonus(run.sector):0)
 if(cost){coins-=cost;writeSuits()}
 if(run.mayhem){banner=0;changeMode('play');return}
 if(bossIntro())return
 beginWave()
 intro()
}
function boostPanel(){
 modal(()=>{
  panelBase(588)
  const n=run.sector,bonus=troopBonus(n),cost=totalCost()
  text(run.mayhem?'Laser Mayhem  •  '+(run.five?5:3)+' lanes':'Stage '+n+'  '+sectorInfo(n)[0],-153,-253,(n===20||n===35||n===40)?11:sectorInfo(n)[0].length>11?12.5:14,snow,ink,4,.6,'left')
  wallet(96,-254)
  challengeRow(n,bonus)
  for(const key of ['rush','troops']){
   const rush=key==='rush',price=boostPrice(key),active=selection[key]
   const y=rush?-91:11,available=active||coins-cost>=price
   const accent=rush?'#ffdf47':'#6afaff'
   const title=rush?'Perma-Rush':'Reinforcements'
   rect(-161,y-46,322,96,'#061f50',17,ink,4)
   rect(-161,y-48,322,94,grad(y-48,94,active?'#168872':'#144887',active?'#085759':'#09285a'),16,active?'#7dffb9':'#598ed2',2)
   at(-130,y-9,1,()=>{
    if(rush){
     oval(0,0,22,22,'#f68c19')
     poly('#fff881',-4,-18,13,-18,4,-4,15,-4,-7,19,-4,4,-14,4)
    }else portrait(equipped,0,0,57)
   })
   text(title,-100,y-22,17,accent,ink,3,.4,'left')
   text(rush?'+25% fire rate':('+'+bonus+' soldiers'),-100,y+1,15,snow,ink,2,0,'left')
   rect(64,y-32,85,38,active?'#70ffae':available?yellow:'#274777',12,ink,3)
   text(!price?(active?'FREE ON':'FREE'):active?'ON':price+' Coins',106,y-13,15,active||available?ink:'#a4c4e5',null,0,.35)
   text(rush?'Adds 25% fire rate. Stacks with Rush.':'Lose with this boost: next buy adds 5 more.',0,y+26,13,'#dcf5ff')
   if(available)action((active?'Remove ':'Add ')+title,0,y,322,96,()=>toggleBoost(key))
  }
  const tip=run.mayhem?'Permanent Laser • Grab beam upgrades!':selection.berserk&&hasSectors()?(run.perks.size||selection.rush||selection.troops?'Veteran needs no perks or boosts.':'Veteran • Eligible'):sectorInfo(n)[1]
  text(tip,0,98,13,yellow,ink,2,.15)
  const replay=n<unlocked
  const prizes=winCases(n,selection.berserk)
  const token=n===unlocked&&n%15===0
  const fire=completesBerserk(n,selection.berserk)
  const boxes=prizes+Number(token)+2*Number(fire)
  const total=winCoins(n,selection.berserk)+sectorClearCoins*Number(token)+250*Number(fire)
  const tokens=Number(token)+Number(fire)
  const reward=(tokens?'':replay?'Replay win':'First win')+'  +'+total+' Coins'+(boxes?'  +'+boxes+(boxes===1?' Case':' Cases'):'')
  text(run.mayhem?'Playtest • No campaign rewards':tokens?reward+'  +'+tokens+' Perk Token'+(tokens===1?'':'s'):reward,0,124,tokens?14:15,'#9cffbb',ink,2,.3)
  primary(cost?'START  •  '+cost+' COINS':'START FREE',189,deploy)
  pill('Home',-82,262,149,goHome,true)
  pill('Shop',82,262,149,()=>{visitSkins();changeMode('perks')},true)
 })
}
// Store the lessons separately so existing wallets and badges are untouched.
const lessonKey='lastAdLessons1'
let guide=null,seenLessons=new Set()
try{seenLessons=new Set(JSON.parse(localStorage.getItem(lessonKey)||'[]'))}catch{}
function rememberLesson(id){
 seenLessons.add(id)
 try{localStorage.setItem(lessonKey,JSON.stringify([...seenLessons]))}catch{}
}
const enemyLessons={
 46:['split46','split'],47:['hover47','slip'],48:['gateHack48','hack'],50:['pilots50','archer'],
 31:['sapIntro','sap'],32:['bard32Song','bard'],33:['armor33','heavy'],35:['towerCapture','archer'],
 16:['shieldedRunner','shard'],
 17:['frostWalker','walker'],
 19:['returningSummoner','summoner'],
 20:['snowArcher','archer']
}
function enemyLesson(){
 if(run.python)return
 if(run.cyber&&mode==='play'&&!run.over){
  if(run.cores.length&&teach('pulse50',run.cores[0]))return
 }
 const lesson=enemyLessons[run.sector]
 if(!lesson||mode!=='play'||run.over||seenLessons.has(lesson[0]))return
 const [id,role]=lesson
 const target=role==='archer'?run.archers[0]:run.foes.find(f=>f.role===role&&f.z>=.035)
 if(target&&teach(id,target))banner=0
}
const lessons={
 gateHack48:['Hacker','Invincible for a 2.5s upload.','All gates get tougher, even new','ones. Kill it to end the hack!'],
 split46:['Splitbot','One becomes two, then four!','Smaller bots move faster.','Clear them before they reach you.'],
 hover47:['Hoverboy','Frost Walker on a hoverboard!','His trail speeds up foes by 28%','and glitches out 2s after he falls.'],
 pilots50:['Drone Warfare','Dodge two bombs per drone.','Each wave adds an operator.','More crew means faster launches!'],
 pulse50:['EMP Core','3s EMP stops drones, hacks,','trails and splits. Enemies and','gates in view move 8% slower.'],
 sapIntro:['Sapshooter','Dodge repeated sap shots!','Each hit slows fire by 10%','for 3 seconds. Hits stack!'],
 bard32Song:['Battle Bard','Its lane gets +25% damage','and +28% speed during songs.','Invincible until it starts walking!'],
 armor33:['Heavies return!','Wooden armor, same tough Heavy.','Break through before the troops','behind it get too close.'],
 towerCapture:['Meet the Rangers','Towers upgrade at 3 and 5 Rangers.','Shoot an empty tower for +8 troops','and ally fire until the next wave.'],
 shieldedRunner:['Shielded Runner','The blue bar shows shield HP.','Once the shield breaks, this','Runner sprints at double speed!'],
 frostWalker:['Frost Walker','Enemies move faster on its ice.','Take out the Walker and the trail','melts away in 2 seconds.'],
 returningSummoner:['Summoners return!','New hat, same tricks. Stop the','Summoner before it calls in','reinforcements.'],
 snowArcher:['Meet the Snowmen','Snowmen fire snowballs that','apply Chill. Each hit slows fire','by 10% for 5s. Hits stack!'],
 farm:['Grow your squad','Drag or tap to move. Fire four shots','at +1 to gain a soldier. Move back','to the middle to fight enemies.'],
 lock:['The Big Boy Gate','Deal 1,000 damage to +99 to gain','99 soldiers and a power-up choice.','Use it before earning another.'],
 number:['Flip the gate','Shoot the red number past zero.','Keep firing up to +14, then be in','its lane when it reaches you.'],
 weapon:['Weapon gates','Shoot until the gate says READY.','Catch it in its lane to equip a','special weapon for 6 seconds.'],
 runner:['Runner','The cyan visor means double speed.','Return to the middle lane early','to stop it reaching your squad.'],
 summoner:['Summoner','Watch the glowing staff. Take out','the purple Summoner before it','calls in more soldiers.'],
 heavy:['Heavy','Orange armor soaks up shots.','Focus fire before this Heavy gets','close enough to crush your squad.'],
 archer:['Archer Isles','Clear the outer guards to hit archers.','Leave the marked lane before impact','or lose a quarter of your squad.'],
 doubleCase:['Two cases earned!','Your Berserk clear earned 2 cases.','Open them for skins or get coins','for duplicates. Skins are cosmetic.'],
 crate:['Your first case','Open it to unlock a random skin.','Duplicates give coins. Skins change','your look and keep your stats.'],
 horizon:['Beyond the islands','Every 5th stage has five lanes.','Every 15th brings a boss instead.','Keep going for more skins and coins!']
}
function teach(id,target=null){
 if(seenLessons.has(id))return false
 guide={id,target,back:mode}
 changeMode('lesson')
 return true
}
function leaveLesson(skip=false){
 const {id,back}=guide
 rememberLesson(id)
 guide=null
 changeMode(back)
 if(id==='boosts')teach('berserk')
 if(id==='farm'&&!skip)teach('lock')
 if(skip&&run.sector===1)for(const key of ['lock','number','weapon'])rememberLesson(key)
 if(id==='crate'&&!skip)visitSkins(true)
}
function intro(){
 if(enemyLessons[run.sector])return enemyLesson()
 if(run.sector!==unlocked)return
 const id=[null,'farm','runner','summoner','heavy','archer'][run.sector]
 if(id&&teach(id,id==='archer'?run.archers[0]:run.foes[0]))banner=0
}
function gateLesson(){
 if(unlocked!==1||run.sector!==1||run.over)return
 const g=run.gates[0]
 if(g&&g.z>=.12&&teach('number',g))return
 const w=run.weaponGate
 if(w&&w.z>=.12)teach('weapon',w)
}
function boostLesson(id){
 boostPanel()
 controls=[]
 const first=id==='boosts',s=min(1.14,(W-26)/360)
 const top=425+s*(first?-142:-226),h=(first?205:81)*s
 c.save()
 c.beginPath();c.rect(-W/2,0,W,H)
 c.roundRect(-165*s,top,330*s,h,18*s)
 c.fillStyle='#02112acd';c.fill('evenodd')
 c.beginPath();c.roundRect(-165*s,top,330*s,h,18*s)
 c.lineWidth=3;c.strokeStyle=yellow;c.stroke();c.restore()
 const wide=W>=1130,k=wide?min(1.1,(W/2-239)/340):min(1.04,(W-22)/344)
 const x=wide?(first?-1:1)*(180*s+29+169*k):0
 const y=wide?(first?357:280):top+h+21+128*k
 const lines=first?[
  'Boosts last one stage attempt.',
  'Perma-Rush fires 25% faster.',
  'Reinforcements add 5 soldiers.',
  'Perma-Rush is free this time!'
 ]:[
  '1.25× damage except Titans',
  'Earn 2× coins. First clear on',
  'every 5th stage gives 2 cases!'
 ]
 at(x,y,k,()=>{
  rect(-169,-128,338,first?260:222,'#051733',20,ink,5)
  rect(-169,-131,338,first?258:220,grad(-131,first?258:220,'#1756aa','#082753'),20,'#89e7ff',3)
  text(first?'1 / 2   •   STAGE 5':'2 / 2   •   BERSERK',0,-107,14,'#8bf2ff',ink,2,.4)
  text(first?'Pre-game boosts':'Up for a challenge?',0,-77,24,yellow,ink,4,.6)
  lines.forEach((l,i)=>text(l,0,(first?-37:-43)+i*(first?26:23),15.5,i===lines.length-1?'#8affac':snow,ink,2))
  pill(first?'Next':'Got it',0,first?88:50,178,()=>leaveLesson())
 })
 for(const a of controls){a.x=x+a.x*k;a.y=y+a.y*k;a.w*=k;a.h*=k}
}
function lessonPanel(){
 const {id,target,back}=guide
 if(id==='boosts'||id==='berserk')return boostLesson(id)
 const [title,...lines]=lessons[id==='crate'&&lastCases===2?'doubleCase':id]
 controls=[]
 const inPlay=back==='play',k=min(1.1,(W-24)/350)
 const cy=inPlay?min(625,703-botGap):425
 c.save()
 c.beginPath();c.rect(-W/2,0,W,H)
 if(inPlay){
  const fixed=id==='farm'||id==='lock',g=fixed?{x:id==='farm'?-1:1,z:.535}:target
  const spotlight=!!enemyLessons[run.sector]||g.core
  const y=floorY(g.z),x=laneX(g.x,y)
  // Fit the booth and its HP bar at native size, magnifying only small screens.
  const booth=g.station?max(80,stationSize(y)):0
  const r=spotlight?(booth?Math.ceil(booth*.78)+4:g.tower?54:43):fixed?min(79,edge(y)*.22):id==='number'||id==='weapon'?51:32
  const yy=y-(spotlight?(booth?stationSize(y)*.54:g.tower?towerSize(y)*.52:22):fixed?38:id==='weapon'?28:id==='number'?22:15)
  c.moveTo(x+r,yy);c.arc(x,yy,r,0,TAU)
  c.fillStyle='#03183699';c.fill('evenodd')
  c.beginPath();c.arc(x,yy,r,0,TAU);c.strokeStyle=yellow;c.lineWidth=3;c.stroke()
  if(spotlight){
   c.save()
   c.beginPath();c.arc(x,yy,r-2,0,TAU);c.clip()
   // Paint the actual moving deck in place, then enlarge only the subject.
   road(run.time)
   const height=g.tower?towerSize(y):g.station||g.core?stationSize(y):g.archer?min(64,edge(y)*.212):enemySize(g)
   const zoom=(g.tower?74:g.station?booth:g.archer?56:g.heavy?47:49)/height
   c.translate(x,yy);c.scale(zoom,zoom);c.translate(-x,-y+height*.54)
   if(g.core)stationArt(g)
   else if(g.archer)archer(g)
   else enemy(g)
   c.restore()
  }
  const ay=yy+r+4
  poly(ink,x,ay,x-17,ay+20,x-7,ay+20,x-7,ay+37,x+7,ay+37,x+7,ay+20,x+17,ay+20)
  poly(yellow,x,ay+4,x-12,ay+18,x-5,ay+18,x-5,ay+34,x+5,ay+34,x+5,ay+18,x+12,ay+18)
 }else rect(-W/2,0,W,H,'#021430bb')
 c.restore()
 const card=campaign[run.sector]
 at(0,cy,k,()=>{
  rect(-172,-113,344,231,'#031b40',21,ink,5)
  rect(-171,-115,342,226,grad(-115,226,'#1756aa','#082753'),20,'#83e7ff',3)
  text('Stage '+run.sector+'   •   '+card[0].toUpperCase(),0,-91,14,'#91eeff',ink,2,.5)
  text(title,0,-59,25,yellow,ink,4,.7)
  lines.forEach((l,i)=>text(l,0,-23+i*22,16,snow,ink,2))
  const main=id==='crate'?'Open case':id==='farm'?'Next':'Got it'
  const canSkip=id==='crate'||run.sector===1
  pill(main,canSkip?61:0,72,canSkip?167:182,()=>leaveLesson())
  if(canSkip){
   const label=id==='crate'?'Later':'Skip tips'
   pill(label,-99,72,106,()=>leaveLesson(true),true)
  }
 })
 for(const a of controls){a.x*=k;a.y=cy+a.y*k;a.w*=k;a.h*=k}
}
