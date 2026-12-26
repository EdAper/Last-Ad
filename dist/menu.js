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
function flameBadge(x,y,k){
 at(x,y,k,()=>{
  oval(0,0,13,13,ink);oval(0,0,11,11,'#b52b21')
  poly('#ff9427',-10,2,-7,-8,-4,-3,1,-14,6,-5,7,-7,10,2,7,8,0,11,-7,8)
  poly('#fff594',-5,4,0,-5,2,1,5,-1,5,5,0,10)
 })
}
function challengeRow(n,bonus){
 const on=selection.berserk,accent=on?'#ffda63':'#fc9666'
 const count=(on?run.berserkSquad:run.count)+(selection.troops?bonus:0)
 const speed=(on?run.berserkRate*100:100)+(selection.rush?25:0)
 rect(-161,-223,322,75,grad(-223,75,on?'#af342a':'#3c345e',on?'#651839':'#212349'),16,accent,2)
 flameBadge(-136,-202,1.06)
 text('BERSERK',-114,-202,19,snow,ink,3,.5,'left')
 text('2x COINS',26,-202,15,yellow,ink,2,.4)
 rect(87,-215,62,26,on?'#ffe381':'#131a39',13,ink,2)
 oval(on?135:101,-202,10,10,on?'#952a16':'#899ab4')
 text(on?'ON':'OFF',on?107:129,-202,13,on?ink:snow)
 text(run.five?'90% starting soldiers  •  Full fire rate':'75% starting soldiers  •  10% slower fire',0,-175,14,'#ffe8c5')
 action((on?'Disable':'Enable')+' Berserk',0,-185,322,75,()=>{selection.berserk=!on;handle=''})
 text(count+' soldiers   •   '+speed+'% fire rate',0,74,16,'#cbf6ff',ink,3,.2)
}
function sectorSelect(){
 refreshWallet()
 modal(()=>{
  panelBase(496)
  text('SECTORS',0,-204,34,yellow,ink,7,1.5)
  flameBadge(-98,-164,.85)
  text('Berserk clears   '+berserkWins.size,10,-164,16,'#ffe09b')
  let first=1+pageSize*sectorPage
  for(let j=0;j<pageSize;j++){
   const n=first+j,open=n<=unlocked,special=n%5===0,current=n===unlocked
   const x=(j%5-2)*64,y=-98+floor(j/5)*74
   const edgeColor=current?'#fff9bb':special?'#d9abff':open?'#7de4ff':'#48679f'
   const fill=current?['#fff566','#ffad11']:special?open?['#bb78ff','#702cdd']:['#554280','#352c61']:open?['#2aa7ff','#1654ce']:['#27497c','#193760']
   if(n%15===0){
    fill[0]=open?'#ff9359':'#9f4768';fill[1]=open?'#dc2342':'#572044'
   }
   rect(x-26,y-26,52,57,ink,13,ink,4)
   rect(x-26,y-27,52,53,grad(y-26,52,...fill),12,edgeColor,current?5:2)
   text(n,x,y-2,n<100?23:17,current&&n%15!==0?ink:open?snow:'#a5b9dc',open&&!current?ink:null,3,.7)
   if(special){
    poly('#ffcb46',x-12,y-24,x-14,y-35,x-6,y-30,x,y-38,x+6,y-30,x+14,y-35,x+12,y-24)
   }
   if(berserkWins.has(n))flameBadge(x+16,y+18,.96)
   else if(n<unlocked){
    oval(x+17,y+19,10,10,ink);oval(x+17,y+19,8,8,'#00b76b')
    line(snow,2.5,x+13,y+19,x+16,y+22,x+22,y+15)
   }else if(!open)lockIcon(x,y+17,.73,'#94abd0')
   if(open)action('Sector '+n,x,y,59,63,()=>start(n))
  }
  text('Crown = 5 lanes   •   Red = Admiral Claw',0,111,15,'#ffe881')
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
   ['5 LANES','Archer Isles: +3 per archer.','Claw: 3 kills give a DMG gate.']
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
  text('TITAN SURGE',0,-192,29,yellow,ink,6,1)
  text('3 lanes  •  Faster attacks  •  Titans every 5s',0,-151,16,snow,ink,2,.2)
  for(const gates of [true,false]){
   const y=gates?-65:79,accent=gates?'#ffe25e':'#82fbff'
   const name=gates?'Better Gates':'Weaker Boss'
   rect(-158,y-58,316,122,'#0b2047',17,ink,4)
   rect(-158,y-61,316,120,grad(y-61,120,...(gates?['#71400c','#422240']:['#224d93','#112662'])),17,accent,2)
   at(-115,y,1,()=>{
    if(gates){
     for(const j of [-1,1])rect(22*j-4,-24,8,48,accent,3,ink,3)
     rect(-19,-20,38,40,'#fc8b16',2)
     text('+',0,-1,27,snow,ink,3,1)
    }else{
     poly(ink,-26,-20,0,-29,26,-20,23,9,0,30,-23,9)
     poly(accent,-22,-17,0,-25,22,-17,19,7,0,25,-19,7)
     poly('#215196',-17,-14,0,-20,17,-14,14,5,0,19,-14,5)
     line(snow,5,-10,-6,0,3,10,-6)
    }
   })
   text(name,-74,y-30,22,accent,ink,3,.65,'left')
   text(gates?'+1 needs only 2 hits.':'Slower attacks and Titans.',-74,y,15,snow,ink,2,0,'left')
   text(gates?'+99 needs 500 damage.':'Take 50% less damage.',-74,y+23,15,snow,ink,2,0,'left')
   action(name,0,y,316,120,()=>{
    if(mode==='perk'&&run.choosePerk(gates?'gates':'weaker'))changeMode('play')
   })
  }
  text('CHOOSE ONE  •  BATTLE PAUSED',0,193,15,'#acdfff',ink,3,.5)
 })
}
function panel(){
 if(mode==='perk')return siegeChoice()
 if(mode==='map')return sectorSelect()
 if(mode==='help')return instructions()
 if(mode==='boosts')return boostPanel()
 const paused=mode==='pause',won=mode==='won'
 modal(()=>{
  panelBase(422)
  const title=paused?'PAUSED':won?(run.siege?'CLAW DOWN!':'TITAN DOWN!'):'SQUAD DOWN'
  text(title,0,-167,33,yellow,ink,7,1.6)
  text('Sector '+run.sector+'   •   '+(run.siege?'Phase '+run.boss.phase:'Wave '+run.wave)+'   •   '+run.kills+' KOs',0,-113,17)
  text(run.score.toLocaleString()+' pts',0,-72,32,snow,ink,5,1)
  if(run.berserk){
   flameBadge(-108,-36,.96)
   text(won?(newBadge?'BERSERK BADGE EARNED':'BERSERK CLEAR  •  2x'):'BERSERK  •  2x COINS',10,-35,15,'#ffcf68',ink,2,.25)
  }else text('Best  '+max(high,run.score).toLocaleString(),0,-35,16,'#9aeaff')
  const note=won?(!lockerSaved||!saveOK?'+'+lastWinCoins+' Coins  •  Session only':'+'+lastWinCoins+' Coins'+(award?'  +1 Kukri Case':'')+'   •   '+coins.toLocaleString()+' total'):paused?'Your current run is paused':run.extraTroops?'Reinforcements now give +'+troopBonus(run.sector)+' soldiers':run.boss?(run.siege?'Claw had ':'Titan had ')+run.boss.hp.toLocaleString()+' HP left':'Try catching a green gate'
  text(note,0,1,15,won?'#a3ff91':'#ffe882')
  primary(paused?'RESUME':won?'NEXT SECTOR':'TRY AGAIN',56,()=>{
   if(paused)changeMode('play')
   else if(won)start(run.sector+1,run.score)
   else start(run.sector,initialScore)
  },true)
  pill('SECTORS',0,128,180,openSectors,true)
  const option=paused?'Restart':won?'Shop':'How to play'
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
   text(backup?'Auto cover • 5s':run.permaRush&&!run.berserk?'+50% total • 4s':'+25% fire • 4s',x+13,21,13,ink)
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
function totalCost(){return (selection.rush?boostCosts.rush:0)+(selection.troops?boostCosts.troops:0)}
function toggleBoost(key){
 if(mode!=='boosts')return
 if(selection[key]||coins>=totalCost()+boostCosts[key])selection[key]=!selection[key]
 handle=''
}
function deploy(){
 if(mode!=='boosts')return
 refreshWallet()
 const cost=totalCost()
 if(coins<cost){selection={rush:false,troops:false,berserk:false};handle='';return}
 run.permaRush=selection.rush
 run.startSquad(selection.berserk,selection.troops?troopBonus(run.sector):0)
 if(cost){coins-=cost;writeSuits()}
 beginWave()
}
function boostPanel(){
 modal(()=>{
  panelBase(588)
  const n=run.sector,bonus=troopBonus(n),cost=totalCost()
  text('SECTOR '+n,-153,-253,21,snow,ink,4,.6,'left')
  wallet(96,-254)
  challengeRow(n,bonus)
  for(const key of ['rush','troops']){
   const rush=key==='rush',price=boostCosts[key],active=selection[key]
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
   text(active?'ON':price+' Coins',106,y-13,15,active||available?ink:'#a4c4e5',null,0,.35)
   text(rush?'Adds 25% fire rate. Stacks with Rush.':'Lose with this boost: next buy adds 5 more.',0,y+26,13,'#dcf5ff')
   if(available)action((active?'Remove ':'Add ')+title,0,y,322,96,()=>toggleBoost(key))
  }
  const tip=run.siege?'Admiral Claw  •  Choose a perk at half HP':run.five?'Archer Isles  •  Dodge arrows and clear guards':'Next case  •  Sector '+(Math.ceil(unlocked/5)*5)
  text(tip,0,98,14,yellow,ink,2,.15)
  const replay=n<unlocked
  const reward=(replay?'Replay win':'First win')+'  +'+winCoins(n,selection.berserk)+' Coins'+(run.five&&!replay?'  +1 Case':'')
  text(reward,0,124,15,'#9cffbb',ink,2,.3)
  primary(cost?'START  •  '+cost+' COINS':'START FREE',189,deploy)
  text('Home',0,259,17,'#b9edff')
  action('Home',0,259,152,44,goHome)
 })
}
