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
if(new URLSearchParams(location.search).get('return')==='8')unlock(8)
window.addEventListener('storage',e=>{
 if(e.key===progressKey){readProgress();handle=''}
})
function pill(label,x,y,width,actionFn,grid=false){
 rect(x-width/2,y-20,width,45,'#052d79',13,ink,5)
 rect(x-width/2,y-21,width,40,grad(y-21,40,'#319efc','#114fbc'),13,'#85eaff',2)
 if(grid)for(let i=0;i<4;i++)rect(x-60+i%2*10,y-10+floor(i/2)*10,8,8,snow,2)
 text(label,x+(grid?13:0),y-1,18,snow,ink,2,.5)
 action(label,x,y,width,49,actionFn)
}
function openSectors(){
 readProgress();returnMode=mode
 const n=mode==='home'?unlocked:mode==='won'?run.sector+1:run.sector
 sectorPage=floor((n-1)/pageSize)
 changeMode('map')
}
function goHome(){
 setRoad(false);changeMode('home')
}
function panelBase(height){
 rect(-180,-height/2+5,360,height,'#0a244b',27,ink,6)
 rect(-180,-height/2,360,height,grad(-height/2,height,'#2161b3','#10366e'),27,'#86e0ff',4)
}
function modal(draw){
 controls=[]
 rect(-W/2,0,W,H,'#051838aa')
 const k=min(1.14,(W-26)/360)
 at(0,425,k,draw)
 for(const a of controls){
  a.x*=k;a.y=425+a.y*k;a.w*=k;a.h*=k
 }
}
function sectorSelect(){
 modal(()=>{
  panelBase(496)
  text('SECTORS',0,-204,34,yellow,ink,7,1.5)
  text('Choose a sector to play',0,-164,16)
  let first=1+pageSize*sectorPage
  for(let j=0;j<pageSize;j++){
   const n=first+j,open=n<=unlocked,special=n%5===0,current=n===unlocked
   const x=(j%5-2)*64,y=-98+floor(j/5)*74
   const edgeColor=current?'#fff9bb':special?'#d9abff':open?'#7de4ff':'#48679f'
   const fill=current?['#fff566','#ffad11']:special?open?['#bb78ff','#702cdd']:['#554280','#352c61']:open?['#2aa7ff','#1654ce']:['#27497c','#193760']
   rect(x-26,y-26,52,57,ink,13,ink,4)
   rect(x-26,y-27,52,53,grad(y-26,52,...fill),12,edgeColor,current?5:2)
   text(n,x,y-2,n<100?23:17,current?ink:open?snow:'#a5b9dc',open&&!current?ink:null,3,.7)
   if(special){
    poly('#ffcb46',x-12,y-24,x-14,y-35,x-6,y-30,x,y-38,x+6,y-30,x+14,y-35,x+12,y-24)
   }
   if(n<unlocked){
    oval(x+17,y+19,10,10,ink);oval(x+17,y+19,8,8,'#00b76b')
    line(snow,2.5,x+13,y+19,x+16,y+22,x+22,y+15)
   }else if(!open)lockIcon(x,y+17,.73,'#94abd0')
   if(open)action('Sector '+n,x,y,59,63,()=>start(n))
  }
  text('Crowned sectors have 5 lanes',0,111,15,'#ffe881')
  if(sectorPage>0)pill('Prev',-115,155,70,()=>{sectorPage--})
  if(first+pageSize<=unlocked)pill('Next',115,155,70,()=>{sectorPage++})
  text(saveOK?'Cleared  '+(unlocked-1):'Session only',0,155,16,'#a2ebff')
  pill('Back',0,207,121,()=>changeMode(returnMode))
 })
}
function instructions(){
 modal(()=>{
  panelBase(606)
  text('HOW TO PLAY',0,-258,32,yellow,ink,6,1)
  const rows=[
   ['MOVE','Drag or tap a lane to fire.','Shots stay in your lane.'],
   ['GATES','Farm +1 on the left. Break','+99 to earn a power-up.'],
   ['CATCH','Turn red gates green. At max,','shots pass through. Be in the','lane when the bar fills.'],
   ['POWER','A saved or active power fills','your slot. Wait for it to end.'],
   ['BACKUP','For 5s, extra shots hit the','nearest foe except the Titan.'],
   ['RUSH','Fire 25% faster for 4 seconds.','Works against the Titan.'],
   ['5 LANES','Clear the flanks for +3 per','archer. Arrows cost 25%.']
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
function panel(){
 if(mode==='map')return sectorSelect()
 if(mode==='help')return instructions()
 if(mode==='brief')return modal(()=>{
  panelBase(426)
  text('SECTOR '+run.sector,0,-170,19,'#cfedff',ink,3,.5)
  text('ARCHER ISLES',0,-130,32,yellow,ink,6,1)
  sprite(3,2,-112,12,86)
  sprite(3,4,112,12,86)
  for(let i=-2;i<=2;i++){
   rect(i*23-9,-75,18,67,abs(i)===2?'#af62ff':i===0?'#ec5b47':'#279cff',5,ink,3)
   line('#ffffffa0',2,i*23,-60,i*23,-22)
  }
  text('Archers join every wave!',0,29,17,'#ffe785')
  text('Clear the guards to reach the archers.',0,59,15)
  text('Dodge the marked lane or lose 25%.',0,82,15)
  primary('START',133,beginWave,true)
  action('Sectors',0,189,156,41,openSectors)
  text('Sectors',0,189,16,'#aff1ff')
 })
 const paused=mode==='pause',won=mode==='won'
 modal(()=>{
  panelBase(422)
  const title=paused?'PAUSED':won?'TITAN DOWN!':'SQUAD DOWN'
  text(title,0,-167,33,yellow,ink,7,1.6)
  text('Sector '+run.sector+'   •   Wave '+run.wave+'   •   '+run.kills+' KOs',0,-113,17)
  text(run.score.toLocaleString()+' pts',0,-72,32,snow,ink,5,1)
  text('Best  '+max(high,run.score).toLocaleString(),0,-35,16,'#9aeaff')
  const note=won?(award?(saveOK?'Sector '+(run.sector+1)+' unlocked  •  +1 Kukri Case':'Kukri Case earned • session only'):'Replay complete  •  No extra case'):paused?'Your current run is paused':run.boss?'Titan had '+run.boss.hp.toLocaleString()+' HP left':'Try catching a green gate'
  text(note,0,1,15,won?'#a3ff91':'#ffe882')
  primary(paused?'RESUME':won?'NEXT SECTOR':'TRY AGAIN',56,()=>{
   if(paused)changeMode('play')
   else if(won)start(run.sector+1,run.score)
   else start(run.sector,initialScore)
  },true)
  pill('SECTORS',0,128,180,openSectors,true)
  const option=paused?'Restart':won?'Skins':'How to play'
  if(won&&award){
   crate(-131,179,37);text('Kukri Case',-64,181,16,yellow,ink,2,.35)
   action('Kukri Case',-83,181,153,40,()=>visitSkins(true))
  }else {
   text(option,-77,181,16);action(option,-77,181,135,40,paused?()=>start(run.sector,initialScore):won?()=>visitSkins():showHelp)
  }
  text('Home',77,181,16);action('Home',77,181,120,40,goHome)
 })
}
function powerHud(){
 const y=795-botGap*.94,k=min(1.23,(W-20)/360)
 const active=run.rush||run.backup
 const ready=run.picks>0&&!active
 at(0,y,k,()=>{
  if(!active&&!ready){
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
   text((rush?'RUSH':'BACKUP')+'   •   '+timer+'s'+(gateOnly?'   •   +99 ONLY':''),0,-15,gateOnly?16:19,col,ink,2,.65)
   rect(-121,4,242,12,'#05162b',6)
   rect(-119,6,238*active/(rush?4:5),8,col,4)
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
   text(backup?'Auto cover • 5s':'+25% fire • 4s',x+13,21,13,ink)
   if(mode==='play')action(backup?'Backup':'Rush',x*k,y+10*k,161*k,48*k,()=>run.activate(backup?'backup':'rush'))
  }
 })
}
