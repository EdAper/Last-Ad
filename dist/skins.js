const suitKey='surgeSuits1'
// Relative weights total 782. Round only for the case screen.
const tiers=[
 ['STANDARD',0,'#d2ebff','#3483cf'],
 ['COMMON',625,'#82ff9f','#109761'],
 ['RARE',125,'#68ecff','#1360e6'],
 ['EPIC',25,'#ee9dff','#8133df'],
 ['LEGENDARY',5,'#ffed66','#ef780c'],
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
const refunds=[0,10,20,40,100,500],prices=[0,30,60,120,300,1500]
// Track the badge rules separately from the wallet format and lifetime payouts.
const berserkSeason=2
let berserkWins=new Set(),newBadge=false,pureWins=new Set(),newPure=false,earnedRush=false
const rushMastered=()=>rewarded.has('pureRush60')
let coins=0,cases=0,losses={},duplicate=0,confirmSkin=-1
const perkCatalog=[
 ['gate','Double Gate','The +1 gate gives +2 troops.','#5ce7ff'],
 ['sale','Half Price','Both pre-stage boosts','#ffe566','cost 50% less.'],
 ['squad','Double Trouble','Double your starting squad','', 'before Reinforcements.'],
 ['recharge','Quick Reload','The +99 gate returns in 15s.','#dfabff'],
 ['power','Overtime','Rush 6s  •  Backup 7.5s','#91fdbb'],
 ['weapons','Arsenal','Weapon gates lose 20% HP.','#ffb769','Weapons last 8 seconds.'],
 ['pierce','No Barriers','Pierce gates, cages and','#79f4ff','empty towers. Laser bonus!'],
 ['titan','Titan Who?','+10% damage to Titans.','#ff949c']
]
let perkTokens=0,lastTokens=0,confirmPerk='',ownedPerks=new Set(),activePerks=new Set()
// Keep the selected loadout intact even across purchases and reloads.
let perksEnabled=true
function equippedPerks(){return perksEnabled?activePerks:new Set()}
function toggleAllPerks(){
 if(mode!=='perks')return
 refreshWallet()
 perksEnabled=!perksEnabled
 confirmPerk='';writeSuits();handle=''
}
function perkAction(id){
 if(mode!=='perks'||!perkCatalog.some(p=>p[0]===id))return
 refreshWallet()
 if(ownedPerks.has(id)){
  if(activePerks.has(id))activePerks.delete(id)
  else activePerks.add(id)
 }else{
  if(perkTokens<1)return
  if(confirmPerk!==id){confirmPerk=id;handle='';return}
  perkTokens--;ownedPerks.add(id);activePerks.add(id)
 }
 confirmPerk='';writeSuits();handle=''
}
function perkCoin(x,y,k=1){
 at(x,y,k,()=>{
  poly(ink,0,-18,16,-9,16,10,0,20,-16,10,-16,-9)
  poly('#147b92',0,-16,14,-8,14,9,0,17,-14,9,-14,-8)
  poly(grad(-16,30,'#d5ffff','#36f6df','#16abbf'),0,-16,14,-8,14,6,0,14,-14,6,-14,-8)
  poly('#075578',0,-12,10,-6,10,4,0,10,-10,4,-10,-6)
  sparkle(0,-1,9,'#bffff9')
 })
}
function perkArt(id,x,y,col){
 at(x,y,1,()=>{
  oval(0,1,22,22,ink);oval(0,0,20,20,col);oval(0,0,18,18,'#11366a')
  if(id==='squad')sprite(0,2,0,17,38)
  if(id==='titan')sprite(2,0,0,16,39)
  if(id==='weapons')weaponIcon('shotgun',0,0,.54)
  if(id==='gate'||id==='sale')text(id==='gate'?'+2':'%',0,0,18,col,ink,2,.5)
  if(id==='pierce'){
   for(const d of [-1,1])rect(d*7-2,-12,4,24,'#1dc3fc',2,snow,1)
   line('#ffeb57',3,-16,4,14,-4);poly(yellow,16,-5,7,-7,10,1)
  }
  if(id==='recharge'||id==='power'){
   c.beginPath();c.arc(0,0,12,-1.3,4.4);c.strokeStyle=col;c.lineWidth=3;c.stroke()
   if(id==='power')line(snow,3,0,-9,0,0,6,3)
   else{poly(col,3,-12,-6,-17,-6,-7);text('15',0,1,12,snow)}
  }
 })
}
function perkShop(){
 rect(-166,116,332,57,'#062750',14,ink,3)
 perkCoin(-142,144,1.06)
 text( perkTokens+' Perk Token'+(perkTokens===1?'':'s'),-116,134,17,'#78ffe1',ink,2,.25,'left')
 text('1 per sector clear • 1 per Berserk mastery',-116,156,12.5,snow,ink,2,0,'left')
 rect(-166,179,332,44,'#062750',12,perksEnabled?'#55e7de':'#6b9ac5',1.8)
 text('All perks',-153,201,17,snow,ink,2,0,'left')
 text(activePerks.size+(perksEnabled?' active':' selected'),-6,201,14,perksEnabled?'#75ffe4':yellow,ink,2)
 rect(69,185,88,32,perksEnabled?'#63ffd4':'#597794',16,ink,3)
 oval(perksEnabled?140:86,201,12,12,perksEnabled?'#0a6957':snow)
 text(perksEnabled?'ON':'OFF',perksEnabled?96:124,201,14,perksEnabled?ink:snow)
 action(perksEnabled?'Disable all perks':'Enable all perks',0,201,332,44,toggleAllPerks)
 perkCatalog.forEach(([id,title,desc,tint,line2],i)=>{
  const col=tint||'#9ec8ff',have=ownedPerks.has(id),on=activePerks.has(id)
  const y=256+i*61,confirm=!have&&confirmPerk===id&&perkTokens>0
  rect(-166,y-27,332,57,'#041e42',12,ink,2)
  rect(-166,y-28,332,56,grad(y-28,56,on?'#09666e':'#154e92',on?'#083e57':'#0c3067'),12,on?'#53ffd7':confirm?yellow:'#438bce',1.7)
  perkArt(id,-139,y,col)
  text(title,-110,y-(line2?17:10),16,col,ink,2,.25,'left')
  text(desc,-110,y+(line2?2:11),12,snow,ink,1,0,'left')
  if(line2)text(line2,-110,y+17,12,snow,ink,1,0,'left')
  const can=have||perkTokens>0
  rect(85,y-17,73,34,have?(on?'#63ffd4':'#597794'):can?yellow:'#092345',11,ink,3)
  if(have){
   oval(on?142:101,y,11,11,on?'#0a6957':'#d2e4f2')
   text(on?'ON':'OFF',on?108:133,y,13,on?ink:snow)
  }else if(confirm)text('Confirm',121,y,13,ink)
  else{
   perkCoin(103,y,.69)
   text('1',132,y,17,can?ink:'#9bcadf')
  }
  // Tint the artwork only. The loadout stays editable while bonuses are off.
  if(!perksEnabled)rect(-167,y-29,334,59,'#020c245c',13)
  if(can)action((have?(on?'Disable ':'Enable '):confirm?'Confirm ':'Unlock ')+title,121,y,80,52,()=>perkAction(id))
 })
 rect(-166,720,332,35,'#082958',12,'#4084bc',1.6)
 text('More perks coming soon',0,737,16,'#a2ecff',ink,2)
}
// The wallet, highest stage and unacknowledged reveal share a single save.
const sectorClearCoins=200
let rewarded=new Set(),pendingSector=null
// Separate from fireN so old mastery payouts never repeat coins or cases.
function masteryToken(i){
 const key='mastery'+i
 if(rewarded.has(key))return false
 rewarded.add(key)
 perkTokens++
 return true
}
function sectorBonus(i,berserk){
 const key=(berserk?'fire':'clear')+i
 if(rewarded.has(key))return
 rewarded.add(key)
 coins+=berserk?250:sectorClearCoins
 cases+=berserk?2:1
}
function readSuits(){
 try{
  const state=JSON.parse(localStorage.getItem(suitKey)||'{}')
  if(Number.isSafeInteger(state.highest)&&state.highest>unlocked)unlock(state.highest)
  rewarded=new Set(state.rewarded||[])
  pendingSector=state.pendingSector||null
  const valid=perkCatalog.map(p=>p[0])
  ownedPerks=new Set(valid.filter(id=>Array.isArray(state.ownedPerks)&&state.ownedPerks.includes(id)))
  perksEnabled=state.perksEnabled!==false
  activePerks=new Set([...ownedPerks].filter(id=>state.activePerks?.includes(id)))
  perkTokens=Number.isSafeInteger(state.perkTokens)&&state.perkTokens>=0?state.perkTokens:state.perkTokens===undefined?Math.floor((unlocked-1)/15):0
  if(Array.isArray(state.owned)){
   owned=gallery.filter(id=>!id||state.owned.includes(id))
   equipped=owned.includes(state.equipped)?state.equipped:0
  }
  // Freeze the old unspent case balance before purchases and repeats become possible.
  if(state.version!==11){
   cases=max(0,unlocked-owned.length)
  }else{
   berserkWins=new Set(Array.isArray(state.berserkWins)?state.berserkWins.filter(n=>Number.isSafeInteger(n)&&n>0):[])
   pureWins=new Set((Array.isArray(state.pureWins)?state.pureWins:[]).filter(n=>n>=1&&n<=stageLimit&&berserkWins.has(n)&&Number.isInteger(n)))
   coins=state.coins;cases=state.cases;losses=state.losses
  }
  if(!state.rewarded){
   // Old saves already have the boss tokens. Credit only the new bonuses.
   let clears=0,fires=0
   for(let i=0;i<sectorNames.length;i++){
    const stats=sectorStats(i)
    if(stats.cleared===pageSize){sectorBonus(i,false);clears++}
    if(stats.badges===pageSize){sectorBonus(i,true);fires++}
   }
   if(clears)pendingSector={legacy:true,sectorClearCoins,i:clears-1,clears,fires,stageCoins:0,stageCases:0}
  }
  let credited=0,lastMastered=0
  for(let i=0;i<sectorNames.length;i++){
   if(sectorStats(i).badges===pageSize&&masteryToken(i)){
    credited++;lastMastered=i
   }
  }
  if(credited){
   if(!pendingSector)pendingSector={legacy:true,i:lastMastered,clears:0,fires:0}
   pendingSector.masteryTokens=credited
  }
  // Complete legacy wallet credits before retiring badges from the previous rules.
  const resetBadges=state.berserkSeason!==berserkSeason
  if(resetBadges){
   berserkWins.clear();pureWins.clear()
   if(pendingSector&&!pendingSector.legacy&&(pendingSector.fires||pendingSector.masteryTokens)){
    pendingSector=pendingSector.clears?{...pendingSector,fires:0,masteryTokens:0}:null
   }
  }
  if(resetBadges||credited||state.version!==11||state.perkTokens===undefined||!state.rewarded)writeSuits()
 }catch{lockerSaved=false}
}
function writeSuits(){
 try{
  localStorage.setItem(suitKey,JSON.stringify({version:11,berserkSeason,highest:unlocked,rewarded:[...rewarded],pendingSector,owned,equipped,coins,cases,losses,perkTokens,ownedPerks:[...ownedPerks],perksEnabled,activePerks:[...activePerks],berserkWins:[...berserkWins],pureWins:[...pureWins]}))
  lockerSaved=true
 }catch{lockerSaved=false}
}
readSuits()
function refreshWallet(){if(lockerSaved)readSuits()}
function caseCount(){return cases}
let lastWinCoins=0,lastCases=0
function winCases(n,berserk=false){
 if(n!==unlocked||n%5!==0)return 0
 return berserk?2:1
}
function winCoins(n,berserk=false){
 const firstWin=n%15===0?100:n%5===0?30:5
 return (n<unlocked?Math.ceil(firstWin/2):firstWin)*(berserk?2:1)
}
function completesBerserk(n,on){
 const i=floor((n-1)/pageSize)
 return on&&!berserkWins.has(n)&&sectorStats(i).badges===pageSize-1&&!rewarded.has('fire'+i)
}
function clearSector(n,berserk=false,score=0,attempt=null){
 readProgress();refreshWallet()
 lastWinCoins=winCoins(n,berserk)
 const i=floor((n-1)/pageSize),mastered=completesBerserk(n,berserk)
 newBadge=berserk&&!berserkWins.has(n)
 if(berserk)berserkWins.add(n)
 // Only a completed real attempt can certify the loadout. Never infer it from badges.
 newPure=!!(berserk&&attempt?.berserk&&attempt.sector===n&&attempt.over==='won'&&
   !attempt.perks.size&&!attempt.permaRush&&!attempt.extraTroops&&!pureWins.has(n))
 if(newPure)pureWins.add(n)
 earnedRush=newPure&&pureWins.size===stageLimit&&!rushMastered()
 if(earnedRush)rewarded.add('pureRush60')
 lastTokens=Number(n===unlocked&&n%15===0)
 perkTokens+=lastTokens
 lastCases=winCases(n,berserk)
 award=lastCases>0
 if(n===unlocked)unlocked++
 cases+=lastCases
 coins+=lastWinCoins
 delete losses[n]
 if(lastTokens||mastered){
  if(lastTokens)sectorBonus(i,false)
  if(mastered)sectorBonus(i,true)
  const masteryTokens=Number(mastered&&masteryToken(i))
  pendingSector={i,n,score,sectorClearCoins,masteryTokens,clears:lastTokens,fires:Number(mastered),stageCoins:lastWinCoins,stageCases:lastCases}
 }
 writeSuits()
 unlock(unlocked)
}
function loseSector(r){
 if(!r.extraTroops)return
 refreshWallet()
 losses[r.sector]=(losses[r.sector]||0)+1
 writeSuits()
}
function buySkin(id){
 refreshWallet()
 if(mode!=='skins'||preview!==id||owned.includes(id)||!gallery.includes(id))return
 const price=prices[outfits[id][1]]
 if(coins<price)return
 if(confirmSkin!==id){confirmSkin=id;handle='';return}
 coins-=price;owned.push(id);confirmSkin=-1;writeSuits()
}
window.addEventListener('storage',e=>{
 if(e.key===suitKey){readSuits();handle=''}
})
function chances(){
 const choices=tiers.map(([name,weight],tier)=>{
  const ids=gallery.filter(id=>outfits[id][1]===tier)
  return {ids,weight:ids.length?weight:0}
 })
 const total=choices.reduce((sum,g)=>sum+g.weight,0)
 return choices.map(g=>({...g,prob:total?g.weight/total:0}))
}
function caseTier(groups,random){
 let ticket=floor(random*groups.reduce((sum,g)=>sum+g.weight,0))
 return groups.find(g=>(ticket-=g.weight)<0)
}
function openCase(){
 if(mode!=='cases'&&mode!=='reveal')return
 if(mode==='reveal'&&clock-revealAt<1)return
 readProgress()
 if(lockerSaved)readSuits()
 if(!caseCount()){changeMode('cases');return}
 const groups=chances().filter(g=>g.weight)
 preview=drawSkin(groups)
 cases--
 duplicate=owned.includes(preview)?refunds[outfits[preview][1]]:0
 if(duplicate)coins+=duplicate
 else owned.push(preview)
 writeSuits()
 reel=Array.from({length:reelStop+5},(_,i)=>i===reelStop?preview:drawSkin(groups))
 spinAt=clock
 changeMode('rolling')
 tones([165,220,330,440],.105,.21,.08)
 beep(160,940,.66,.11,'triangle')
}
// The saved award is fixed before animation. Other slots are independent
// draws from the same distribution, including the two adjacent cards.
const reelStart=4,reelStop=33,spinTime=4.2,holdTime=.56
let reel=[],spinAt=0
function drawSkin(groups){
 const group=caseTier(groups,Math.random())
 return group.ids[floor(Math.random()*group.ids.length)]
}
function reelPosition(seconds){
 const remaining=1-clip(seconds/spinTime,0,1)
 return reelStop-(reelStop-reelStart)*remaining**2.18
}
function finishSpin(){
 if(mode!=='rolling')return
 revealAt=clock-.65
 changeMode('reveal')
 tones([523,659,784,1047,1319],.084,.5,.089,'triangle',0)
 if(outfits[preview][1]>=4)tones([1047,1319,1568,2093],.112,.5,.075,'sine',.29)
}
function equipSuit(){
 refreshWallet()
 if(!owned.includes(preview))return
 equipped=preview;writeSuits();changeMode('skins')
 tones([523,784,1047],.086,.24,.08)
}
function visitSkins(openBox=false){
 confirmPerk='';lockerFrom=mode;preview=equipped;confirmSkin=-1
 changeMode(openBox?'cases':'skins')
}
function leaveWardrobe(){
 if(mode==='rolling')return finishSpin()
 if(mode==='reveal'&&clock-revealAt<1)return
 const dest=['skins','perks','soon'].includes(mode)?lockerFrom:'skins'
 if(dest==='boosts'){
  run.perks=new Set(equippedPerks())
  // Shop purchases and the discount perk can change affordability.
  if(totalCost()>coins){selection.troops=false;if(totalCost()>coins)selection.rush=false}
 }
 changeMode(dest)
}
function inWardrobe(){return ['skins','perks','soon','cases','rolling','reveal'].includes(mode)}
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
 text(label,0,y,label.startsWith('CONFIRM')?17:19,gold?ink:snow,gold?null:ink,3,.77)
 action(label,0,y,w,52,cb)
}
function wardrobe(){
 // Full-height layout in phone coordinates, respecting the phone's safe area.
 controls=[]
 const y0=topGap+(H-topGap-botGap)*.5,k=min((W-12)/360,(H-topGap-botGap-8)/764,1.16)
 const skin=['skins','perks','soon'].includes(mode),t=clock-revealAt
 const hi=tiers[outfits[preview][1]][2]
 rect(-W/2,0,W,H,skin?grad(0,H,'#086ac7','#1886da','#08347f','#041b50'):grad(0,H,'#332797','#6e2abc','#1b1266'))
 for(let i=-12;i<13;i++)poly('#ffffff06',i*95,0,i*95+43,0,i*95-332,H,i*95-375,H)
 at(0,y0-382*k,k,()=>{
  if(skin){
   if(mode==='skins')rays(191,165,hi)
   closeBadge(34)
   text('SHOP',-26,33,30,yellow,ink,6,1.2)
   wallet(110,34)
   for(const [i,tab] of ['skins','perks','soon'].entries()){
    const label=['Skins '+owned.length+'/'+gallery.length,'Perks','Coming soon'][i]
    const x=(i-1)*111,selected=mode===tab
    rect(x-54,65,108,39,selected?'#ffdf45':'#0a459a',12,ink,3)
    text(label,x,84,14,selected?ink:snow,null,0,.3)
    action(label,x,84,108,42,()=>{confirmPerk='';confirmSkin=-1;changeMode(tab)})
   }
   if(mode==='perks')perkShop()
   else{
    if(mode==='soon')comingSoon()
    else collection()
    caseBanner()
   }
  }else if(mode==='cases')casePage()
  else if(mode==='rolling')rolling(k)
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
 else if(equipped===preview){
  text('EQUIPPED',0,369,18,'#85ffb4',ink,3,.5)
 }else{
  const price=prices[outfits[preview][1]],cost='  •  '+price+' COINS'
  if(coins>=price){
   const id=preview
   suitButton((confirmSkin===id?'CONFIRM':'BUY')+cost,369,()=>buySkin(id),264)
  }else{
   rect(-161,349,322,40,'#072960',16,'#74beed',2)
   text('BUY'+cost+'  •  NEED '+(price-coins)+' MORE',0,369,15,yellow,ink,2,.25)
  }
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
  action('Preview '+outfits[id][0],x,y,77,73,()=>{confirmSkin=-1;preview=id;beep(393,587,.11,.04)})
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
 text('SOLDIER CASE',-69,680,19,yellow,ink,4,.55,'left')
 text(n===1?'1 case saved':n+' cases saved',-69,705,14,snow,ink,2,0,'left')
 rect(68,675,85,38,'#ffcc25',12,ink,3)
 text('VIEW',110,694,16,ink,null,0,.52)
 action('Soldier Case',0,694,332,86,()=>{confirmSkin=-1;changeMode('cases')})
}
function casePage(){
 const n=caseCount()
 rays(208,208,'#ffc146')
 closeBadge(38)
 text('SOLDIER CASE',10,38,29,yellow,ink,6,1)
 text(n+(n===1?' CASE':' CASES')+' SAVED',0,87,16,snow,ink,4,.4)
 oval(0,303,98,17,'#15074777')
 crate(0,204+sin(clock*2)*4,243)
 text('First clear of stages 5, 10, 15, …',0,348,16,snow,ink,3)
 rect(-164,379,328,248,'#130e52df',19,'#ab82ff',2)
 text('RARITY',-147,405,14,'#f1ceff',ink,3,.45,'left')
 text('ODDS',87,405,14,'#f1ceff',ink,3,.45,'right')
 text('REPEAT',145,405,14,'#f1ceff',ink,3,.45,'right')
 const groups=chances()
 for(let j=1;j<=5;j++){
  const y=412+j*37,[name,,hi]=tiers[j],g=groups[j]
  if(j>1)line('#ffffff25',1,-146,y-18,146,y-18)
  text(name,-147,y,j===5?12:14,hi,null,0,.3,'left')
  text((100*g.prob).toFixed(5)+'%',87,y,13,snow,null,0,0,'right')
  text('+'+refunds[j],145,y,15,yellow,null,0,0,'right')
 }
 text('Duplicate skins turn into Coins.',0,650,14)
 if(n)suitButton('OPEN CASE',703,openCase,244)
 else suitButton('BACK TO SKINS',703,leaveWardrobe,223,false)
}
function reelCard(id,x,locked){
 const [name,tier]=outfits[id],[,,hi,lo]=tiers[tier]
 at(x,0,1,()=>{
  rect(-49,-74,98,148,grad(-74,148,lo,'#121942'),11,locked?yellow:hi,locked?4:1.6)
  rect(-46,-71,92,5,hi,3)
  poly('#ffffff10',-46,-60,43,-60,-46,18)
  oval(0,24,33,6,'#070b3266')
  portrait(id,0,-17,95)
  text(name,0,42,name.length>11?11:13,snow,ink,2,.18)
  for(let i=0;i<tier;i++){
   const dx=(i-(tier-1)/2)*11
   poly(hi,dx,54,dx+4,59,dx,64,dx-4,59)
  }
 })
}
function rolling(k){
 const elapsed=clock-spinAt
 if(elapsed>=spinTime+holdTime){finishSpin();return reveal(clock-revealAt)}
 const pos=reelPosition(elapsed),stopped=elapsed>=spinTime
 const half=min(375,W/(2*k)-10),y=364
 const accent=stopped?tiers[outfits[preview][1]][2]:yellow
 rays(183,192,accent)
 text('SOLDIER CASE',0,55,30,yellow,ink,6,1)
 crate(0,168+3*sin(clock*3),165)
 rect(-half,y-94,half*2,188,'#100c36',18,ink,6)
 rect(-half,y-94,half*2,188,'#100c36',18,'#a17ffa',2)
 at(0,y,1,()=>{
  c.beginPath();c.rect(-half+4,-85,half*2-8,170);c.clip()
  for(let i=max(0,floor(pos)-4);i<=min(reel.length-1,floor(pos)+4);i++){
   const x=(i-pos)*108
   if(abs(x)>half+52)continue
   reelCard(reel[i],x,stopped&&i===reelStop)
   if(stopped&&i!==reelStop)rect(x-50,-75,100,150,'#09062588',11)
  }
  const shade=c.createLinearGradient(-half,0,half,0)
  shade.addColorStop(0,'#100c36ed');shade.addColorStop(.22,'#100c3600')
  shade.addColorStop(.78,'#100c3600');shade.addColorStop(1,'#100c36ed')
  rect(-half,-85,half*2,170,shade)
 })
 for(const side of [-1,1])at(0,y,1,()=>{
  poly(ink,-22,105,22,105,0,70)
  poly(yellow,-16,102,16,102,0,77)
  line('#fffbd2',3,-11,99,11,99)
 },side)
 text(stopped?outfits[preview][0]:'OPENING…',0,518,25,accent,ink,5,.75)
 if(stopped)rarity(preview,559)
 else{
  rect(-92,551,184,8,'#130c52',4)
  rect(-92,551,184*clip(elapsed/spinTime,0,1),8,yellow,4)
 }
 text(caseCount()+' CASE'+(caseCount()===1?'':'S')+' LEFT',0,625,15,'#dcd7ff',ink,3,.3)
 if(!stopped)suitButton('SKIP',696,()=>{if(clock-spinAt>.35)finishSpin()},150,false)
}
function reveal(t){
 const id=preview,[name,tier]=outfits[id],hi=tiers[tier][2]
 const f=t-.65
 rays(326,271,hi)
 for(let i=0;i<56;i++){
  const v=(i*137)%190+99,a=i*2.4
  const x=sin(a)*v*f,y=345+cos(a)*v*f+112*f*f
  if(y<749)at(x,y,1,()=>{c.rotate(a+t*6);rect(-3,-7,6,13,[hi,yellow,snow,'#ff6aaf'][i%4],2)})
 }
 text(duplicate?'DUPLICATE  •  +'+duplicate+' COINS':'SKIN UNLOCKED!',0,110,duplicate?24:30,yellow,ink,6,1)
 at(0,315,1-Math.exp(-f*11)*cos(f*17),()=>podium(id,106,290))
 rarity(id,471)
 text(name,0,517,35,snow,ink,7,1.4)
 if(f<.35)rect(-W, -100,2*W,1000,'rgba(255,255,255,'+(.92*(1-f/.35))+')')
 if(t<1)return
 closeBadge(39)
 if(duplicate)wallet(0,155)
 suitButton('EQUIP',593,equipSuit,229)
 if(lockerFrom==='won'&&run?.sector===5&&award){
  if(caseCount()){
   pill('Open next',-81,660,148,openCase)
   pill('Stage 6',81,660,148,()=>start(6,run.score))
  }else suitButton('STAGE 6',660,()=>start(6,run.score),229,false)
 } else if(caseCount())suitButton('OPEN NEXT  •  '+caseCount(),660,openCase,229,false)
 pill('Back to skins',0,714,174,leaveWardrobe,true)
}
