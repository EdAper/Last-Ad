// Each first clear is one case. Each opened case adds exactly one unique suit.
// This also credits players who cleared sectors before the collection existed.
const suitKey='surgeSuits1'
const tiers=[
 ['STANDARD',0,'#d2ebff','#3483cf'],
 ['COMMON',50,'#82ff9f','#109761'],
 ['RARE',27,'#68ecff','#1360e6'],
 ['EPIC',15,'#ee9dff','#8133df'],
 ['LEGENDARY',6,'#ffed66','#ef780c'],
 ['ULTRA MEGA SICKTASTIC',2,'#ffe779','#f21478']
]
const outfits=[
 ['Blue Crew',0],['Star Guard',1],['Bolt Brigade',1],['Heart Patrol',1],
 ['Biscuit',2],['Shadow Pug',2],['Captain Corgi',2],
 ['Orbit-9',3],['Blaze-01',3],['Pepperoni',4],['Polar Blitz',5],['Neon Nova',3]
]
const gallery=[0,1,2,3,4,5,6,7,8,11,9,10]
const suitSheets=[0,1,2,3,4,5,6,7,8,9,10,12]
let owned=[0],equipped=0,preview=0,lockerFrom='home',revealAt=0,award=false,lockerSaved=true
function readSuits(){
 try{
  const state=JSON.parse(localStorage.getItem(suitKey)||'{}')
  if(Array.isArray(state.owned)){
   owned=gallery.filter(id=>!id||state.owned.includes(id))
   equipped=owned.includes(state.equipped)?state.equipped:0
  }
 }catch{lockerSaved=false}
}
readSuits()
function writeSuits(){
 try{
  localStorage.setItem(suitKey,JSON.stringify({owned,equipped}))
  lockerSaved=true
 }catch{lockerSaved=false}
}
function caseCount(){return max(0,unlocked-owned.length)}
function clearSector(n){
 readProgress()
 award=n===unlocked
 if(award)unlock(n+1)
}
window.addEventListener('storage',e=>{
 if(e.key===suitKey){readSuits();handle=''}
})
function chances(){
 const choices=tiers.map(([name,weight],tier)=>{
  const ids=gallery.filter(id=>outfits[id][1]===tier&&!owned.includes(id))
  return {ids,weight:ids.length?weight:0}
 })
 const total=choices.reduce((sum,g)=>sum+g.weight,0)
 return choices.map(g=>({...g,prob:total?g.weight/total:0}))
}
function openCase(){
 if(mode!=='cases'&&mode!=='reveal')return
 if(mode==='reveal'&&clock-revealAt<1)return
 readProgress()
 if(lockerSaved)readSuits()
 if(!caseCount()||owned.length===gallery.length){changeMode('cases');return}
 const groups=chances().filter(g=>g.weight)
 let roll=Math.random(),group=groups[groups.length-1]
 for(const g of groups)if((roll-=g.prob)<0){group=g;break}
 preview=group.ids[floor(Math.random()*group.ids.length)]
 owned.push(preview);writeSuits()
 revealAt=clock;changeMode('reveal')
 tones([165,220,330,440],.105,.21,.08)
 beep(160,940,.66,.11,'triangle')
 tones([523,659,784,1047,1319],.084,.5,.089,'triangle',.64)
 if(outfits[preview][1]>=4)tones([1047,1319,1568,2093],.112,.5,.075,'sine',.93)
}
function equipSuit(){
 if(!owned.includes(preview))return
 equipped=preview;writeSuits();changeMode('skins')
 tones([523,784,1047],.086,.24,.08)
}
function visitSkins(openBox=false){
 lockerFrom=mode;preview=equipped
 changeMode(openBox?'cases':'skins')
}
function leaveWardrobe(){
 if(mode==='reveal'&&clock-revealAt<1)return
 changeMode(mode==='skins'?lockerFrom:'skins')
}
function inWardrobe(){return ['skins','soon','cases','reveal'].includes(mode)}
function portrait(id,x,y,d){
 const r=heroes.naturalWidth/4
 c.drawImage(heroes,id%4*r,floor(id/4)*r,r,r,x-d/2,y-d/2,d,d)
}
function crate(x,y,d){
 c.drawImage(caseArt,x-d/2,y-d/2,d,d)
}
function sparkle(x,y,r,col){
 poly(col,x,y-r,x+r*.22,y-r*.24,x+r*.84,y,x+r*.22,y+r*.24,x,y+r,x-r*.22,y+r*.24,x-r*.84,y,x-r*.22,y-r*.24)
}
function rarity(id,y){
 const [title,,hi,lo]=tiers[outfits[id][1]],w=max(99,title.length*9+30)
 rect(-w/2,y-12,w,24,lo,12,hi,1.8)
 text(title,0,y,14,snow,ink,3,.35)
}
function rays(y,r,tint){
 const glow=c.createRadialGradient(0,y,1,0,y,r)
 glow.addColorStop(0,tint+'d9');glow.addColorStop(1,tint+'00')
 rect(-r,y-r,2*r,2*r,glow)
 at(0,y,1,()=>{
  c.rotate(clock*.17)
  for(let i=0;i<14;i++){
   c.rotate(TAU/14)
   poly('#ffffff14',0,0,-r*.1,r*.92,r*.11,r*.92)
  }
 })
 for(let i=0;i<13;i++){
  const a=i*2.4,l=r*(.47+.08*(i%5))
  sparkle(cos(a)*l,y+sin(a)*l*.71,4+2*sin(clock*3+i),i%2?tint:snow)
 }
}
function podium(id,y,d){
 const hi=tiers[outfits[id][1]][2],r=d*.524
 oval(0,y+7,r,15,ink);oval(0,y+4,r-3,14,hi)
 oval(0,y,r-3,13,'#195a99');oval(0,y,r*.77,10,'#0d2e67')
 portrait(id,0,y-d*.412+sin(clock*2.6)*2,d)
}
function closeBadge(y){
 oval(-149,y+2,21,21,ink);oval(-149,y,19,19,'#206bd2')
 line(snow,4,-156,y-7,-142,y+7);line(snow,4,-156,y+7,-142,y-7)
 action('Back',-149,y,48,48,leaveWardrobe)
}
function suitButton(label,y,cb,w=205,gold=true){
 const h=46
 rect(-w/2,y-h/2+5,w,h,gold?'#af4908':'#10429a',14,ink,5)
 rect(-w/2,y-h/2,w,h,gold?grad(y-23,46,'#fffa78','#ffbc0f'):grad(y-23,46,'#44baff','#1663d9'),14,ink,4)
 rect(-w/2+2,y-21,w-4,42,'#0000',12,gold?'#fff293':'#9ce8ff',2)
 text(label,0,y,19,gold?ink:snow,gold?null:ink,3,.77)
 action(label,0,y,w,52,cb)
}
function wardrobe(){
 // Full-height layout in phone coordinates, respecting the phone's safe area.
 controls=[]
 const y0=topGap+(H-topGap-botGap)*.5,k=min((W-12)/360,(H-topGap-botGap-8)/764,1.16)
 const skin=mode==='skins'||mode==='soon',t=clock-revealAt
 const hi=tiers[outfits[preview][1]][2]
 rect(-W/2,0,W,H,skin?grad(0,H,'#086ac7','#1886da','#08347f','#041b50'):grad(0,H,'#332797','#6e2abc','#1b1266'))
 for(let i=-12;i<13;i++)poly('#ffffff06',i*95,0,i*95+43,0,i*95-332,H,i*95-375,H)
 at(0,y0-382*k,k,()=>{
  if(skin){
   if(mode==='skins')rays(191,165,hi)
   closeBadge(34)
   text('SKINS',0,33,32,yellow,ink,6,1.2)
   rect(100,21,69,27,'#082e73',13,'#629fea',1)
   text(owned.length+'/'+gallery.length,134,34,15,snow,ink,2,.5)
   for(const j of [0,1]){
    const x=j?82:-82,selected=mode===(j?'soon':'skins'),label=j?'Coming soon':'Soldiers'
    rect(x-81,65,162,39,selected?'#ffdf45':'#0a459a',12,ink,3)
    text(label,x,84,16,selected?ink:snow,null,0,.36)
    action(label,x,84,160,43,()=>changeMode(j?'soon':'skins'))
   }
   if(mode==='soon')comingSoon()
   else collection()
   caseBanner()
  }else if(mode==='cases')casePage()
  else reveal(t)
  if(!lockerSaved||!saveOK)text('Session only • storage unavailable',0,749,13,'#ffd37c',ink,3)
 })
 for(const a of controls){a.x*=k;a.y=y0+(a.y-382)*k;a.w*=k;a.h*=k}
 sync()
}
function collection(){
 podium(preview,257,165)
 rarity(preview,291)
 text(outfits[preview][0],0,325,27,snow,ink,6,1)
 if(owned.includes(preview)&&equipped!==preview)suitButton('EQUIP',369,equipSuit,174)
 else{
  const locked=preview!==equipped
  rect(-96,350,192,38,'#0a386e',18,locked?'#88bcf3':'#6df9a6',2)
  if(locked)lockIcon(-70,369,.88,snow)
  text(locked?'In Kukri Cases':'EQUIPPED',locked?9:0,369,16,locked?snow:'#85ffb4',ink,2,.4)
 }
 gallery.forEach((id,index)=>{
  const x=(index%4-1.5)*83,y=437+floor(index/4)*79
  const [,,hi,lo]=tiers[outfits[id][1]],selected=preview===id,have=owned.includes(id)
  rect(x-37,y-34,74,70,ink,13,ink,3)
  rect(x-36,y-34,72,66,grad(y-34,66,hi,lo),12,selected?yellow:ink,selected?5:2)
  if(id===10)for(let j=0;j<7;j++)sparkle(x+28*cos(j*3.5),y+25*sin(j*3.5),4,snow)
  if(!have)rect(x-35,y-33,70,64,'#08102e44',11)
  portrait(id,x,y-1,72)
  if(!have||id===equipped){
   const bx=x+24,by=y+20
   oval(bx,by,11,11,ink);oval(bx,by,9,9,have?'#03b760':'#263961')
   if(have){line(snow,2.7,bx-6,by,bx-1,by+5,bx+6,by-4)}
   else lockIcon(bx,by,.84,snow)
  }
  action('Preview '+outfits[id][0],x,y,77,73,()=>{preview=id;beep(393,587,.11,.04)})
 })
}
function comingSoon(){
 const labels=['Soldier bullets','Enemies','Gates','Titans','Archers','Background scenery']
 for(let j=0;j<labels.length;j++){
  const y=160+j*85
  rect(-162,y-36,324,72,'#0b397d',15,'#4b9be6',2)
  oval(-123,y,29,29,'#0a2554')
  if(j===0){for(let i=-1;i<2;i++)tracer(-128+i*10,y+18,-118+i*10,y-15,.64,1.15)}
  else if(j===2){
   rect(-144,y-16,42,34,grad(y-16,34,'#60eeff','#064ad8'),4,ink,2)
   for(const side of [-1,1])rect(-126+21*side,y-18,6,39,'#87edff',2,ink,2)
   text('+1',-123,y,18,snow,ink,3,.4)
  }
  else if(j===5){
    oval(-123,y,24,24,'#f68462')
    oval(-123,y-3,12,12,'#ffee56')
    rect(-147,y+6,48,8,'#36d8ff',3);rect(-143,y+14,40,5,'#059ee0',3)
   }else sprite(j===1?1:j===3?2:3,2,-123,y+24,58)
  text(labels[j],-80,y,16,snow,ink,3,.35,'left')
  lockIcon(136,y,1.3,'#96c9ff')
 }
}
function caseBanner(){
 const n=caseCount()
 rect(-166,658,332,81,'#240d59',18,ink,4)
 rect(-166,653,332,81,grad(653,81,'#994aff','#6026b9'),18,'#dfaaff',2)
 crate(-119,690,90)
 text('KUKRI CASE',-69,680,19,yellow,ink,4,.55,'left')
 text(n===1?'1 case saved':n+' cases saved',-69,705,14,snow,ink,2,0,'left')
 rect(68,675,85,38,'#ffcc25',12,ink,3)
 text('VIEW',110,694,16,ink,null,0,.52)
 action('Kukri Case',0,694,332,86,()=>changeMode('cases'))
}
function casePage(){
 const n=caseCount(),done=owned.length===gallery.length
 rays(208,208,'#ffc146')
 closeBadge(38)
 text('KUKRI CASE',10,38,29,yellow,ink,6,1)
 text(n+(n===1?' CASE':' CASES')+' SAVED',0,87,16,snow,ink,4,.4)
 oval(0,303,98,17,'#15074777')
 crate(0,204+sin(clock*2)*4,243)
 text('Earn one on each first sector clear.',0,348,16,snow,ink,3)
 if(done){
  text('Collection complete!',0,445,24,yellow,ink,5,1)
  text('Extra cases stay saved for future skins.',0,487,14)
  suitButton('BACK TO SKINS',633,leaveWardrobe)
  return
 }
 rect(-164,379,328,248,'#130e52df',19,'#ab82ff',2)
 text('NEXT CASE ODDS',0,405,17,'#f1ceff',ink,3,.45)
 const groups=chances()
 for(let j=1;j<=5;j++){
  const y=412+j*37,[name,,hi]=tiers[j],g=groups[j]
  if(j>1)line('#ffffff25',1,-146,y-18,146,y-18)
  text(name,-147,y,14,hi,null,0,.3,'left')
  text(g.weight?Number((100*g.prob).toFixed(1))+'%':'Owned',146,y,14,snow,null,0,0,'right')
 }
 text('One new soldier skin per case. No repeats.',0,650,14)
 if(n)suitButton('OPEN CASE',703,openCase,244)
 else suitButton('BACK TO SKINS',703,leaveWardrobe,223,false)
}
function reveal(t){
 const id=preview,[name,tier]=outfits[id],hi=tiers[tier][2]
 if(t<.65){
  rays(365,180+t*150,yellow)
  at(sin(t*75)*10*t,359,1+t*.35,()=>{c.rotate(.09*sin(t*43));crate(0,0,251)})
  return
 }
 const f=t-.65
 rays(326,271,hi)
 for(let i=0;i<56;i++){
  const v=(i*137)%190+99,a=i*2.4
  const x=sin(a)*v*f,y=345+cos(a)*v*f+112*f*f
  if(y<749)at(x,y,1,()=>{c.rotate(a+t*6);rect(-3,-7,6,13,[hi,yellow,snow,'#ff6aaf'][i%4],2)})
 }
 text('SKIN UNLOCKED!',0,110,30,yellow,ink,6,1)
 at(0,315,1-Math.exp(-f*11)*cos(f*17),()=>podium(id,106,290))
 rarity(id,471)
 text(name,0,517,35,snow,ink,7,1.4)
 if(f<.35)rect(-W, -100,2*W,1000,'rgba(255,255,255,'+(.92*(1-f/.35))+')')
 if(t<1)return
 closeBadge(39)
 suitButton('EQUIP',593,equipSuit,229)
 if(caseCount()&&owned.length<gallery.length)suitButton('OPEN NEXT  •  '+caseCount(),660,openCase,229,false)
 text('Back to skins',0,714,16,snow,ink,3)
 action('Back to skins',0,714,174,42,leaveWardrobe)
}
