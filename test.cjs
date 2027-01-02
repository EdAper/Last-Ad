const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
const Run=require('./dist/engine.js')
function step(r,t){for(let i=0;i<Math.round(t*60);i++)r.tick(1/60)}
function isolated(s=8){
 const r=new Run(s);r.foes=[];r.spawner=r.nextGate=1e3;return r
}
for(const lane of [-1,1]){
 const r=isolated();r.aim=r.x=lane
 const g={z:.08,n:-8,x:lane,step:6,limit:14,hits:0};r.gates=[g]
 step(r,1.8);assert.equal(g.n,14)
 const n=r.count,hp=r.lock
 step(r,1.4);assert.equal(g.n,14)
 if(lane<0)assert(r.count>n);else assert(r.lock<hp)
 const before=r.count;step(r,1.3);assert(r.count>=before+14);assert.equal(r.gates.length,0)
 const bad=isolated();bad.x=bad.aim=lane;bad.gates=[{...g,n:-6,z:.999}]
 step(bad,.02);assert.equal(bad.count,5)
}

{
 const r=isolated(),log=[]
 r.emit=(k,v)=>log.push([k,v])
 r.count=180
 for(let i=0;i<60;i++){r.spawn(.1,2,1);r.fire();r.fire()}
 assert(r.kills>=60)
 assert(!r.picks&&!r.activate('rush'))
 r.aim=r.x=1
 for(let i=0;i<50&&!r.picks;i++)r.fire()
 assert.equal(r.picks,1);assert.equal(r.count,279)
 assert(!r.activate('shield'));assert(r.activate('rush'));assert(!r.activate('backup'))
 log.length=0
 step(r,4.02);assert(!r.rush)
 assert.equal(log.filter(a=>a[0]==='expire').length,1)
 assert.equal(log.filter(a=>a[0]==='shot').length,44)
 assert(!r.picks)
 step(r,20);assert.equal(r.picks,1)
 assert.equal(log.filter(a=>a[0]==='ready').length,1)
 assert(r.activate('backup'))
 r.x=r.aim=-1;r.spawn(.31,1,1)
 const hp=r.foes[0].hp
 r.fire();assert(!r.foes.length||r.foes[0].hp<hp)
 r.boss={hp:1000,boss:true,z:.1};r.fire();assert.equal(r.boss.hp,1000)
 step(r,5.05);assert(!r.backup)
 assert.equal(log.filter(a=>a[0]==='expire').length,2)
}
// Bank the wave-one choice, take another +99 in wave three, then try two Rushes.
{
 const r=isolated(),events=[]
 r.emit=(k,v)=>events.push(k)
 r.x=r.aim=1
 step(r,13)
 assert.equal(r.wave,1);assert.equal(r.picks,1)
 assert.equal(r.count,110)
 step(r,21)
 assert.equal(r.wave,3);assert.equal(r.picks,1)
 assert.equal(r.count,209);assert.equal(r.score,1000)
 assert.equal(events.filter(k=>k==='ready').length,1)
 assert.equal(events.filter(k=>k==='full').length,1)
 r.aim=0;step(r,22.1)
 assert(r.boss);assert(r.activate('rush'));step(r,4.1)
 assert(!r.rush);assert(!r.activate('rush'));assert(!r.activate('backup'))
}
// At the instant the gate breaks the slot must be both empty and inactive.
for(const power of ['rush','backup'])for(const timing of ['active','last frame','expired']){
 const r=isolated(),events=[]
 r.emit=k=>events.push(k)
 r.x=r.aim=1;r.lock=1;r.fire()
 r.aim=r.x=0;step(r,20.2)
 assert(r.activate(power))
 const duration=r[power]
 if(timing==='last frame')step(r,duration-1/60)
 if(timing==='expired')step(r,duration)
 const before=r.count
 r.x=r.aim=1;r.lock=1;r.fire()
 assert.equal(r.count,before+99);assert.equal(r.score,1000);assert.equal(r.respawn,20)
 if(timing==='expired'){
  assert.equal(r.picks,1);assert(r.activate(power))
  assert.equal(events.filter(k=>k==='ready').length,2)
 }else{
  assert.equal(r.picks,0)
  step(r,duration+.1)
  assert.equal(r[power],0);assert.equal(r.picks,0)
  assert(!r.activate('rush'));assert(!r.activate('backup'))
  assert.equal(events.filter(k=>k==='ready').length,1)
  assert.equal(events.filter(k=>k==='full').length,1)
  step(r,24);assert.equal(r.picks,1)
 }
}
for(const s of [5,10,20,25]){
 const r=new Run(s),a=r.archers[0],b=r.archers[1],guard=r.foes.find(f=>f.x===-2)
 r.x=r.aim=-2;r.fire();assert(guard.hp<guard.max);assert.equal(a.hp,a.max)
 r.x=r.aim=0;r.shot=999
 for(let wave=2;wave<=5;wave++){
  r.time=(wave-1)*14-.001
  r.tick(.01)
  assert.equal(r.archers.length,2*wave)
  assert(r.archers.includes(a)&&r.archers.includes(b))
  for(const lane of [-2,2]){
   const rows=r.archers.filter(a=>a.x===lane)
   assert.equal(rows.length,wave)
   for(let i=1;i<wave;i++)assert(rows[i].z<rows[i-1].z)
  }
 }
 assert(r.boss)
 const t=isolated(s),initial=t.count;t.x=t.aim=-2
 for(let i=0;i<30&&t.archers.length===2;i++)t.fire()
 assert.equal(t.archers.length,1);assert.equal(t.count,initial+2);assert.equal(t.count,t.peak)
 t.time=13.99;t.tick(.015);assert.equal(t.archers.length,3)
 assert.equal(t.archers.filter(a=>a.x===-2).length,1)
 const v=isolated(s),events=[]
 v.emit=(k,val)=>{if(k==='arrow'||k==='land')events.push([k,val,v.time])}
 v.count=200;v.shot=999;v.flankTimer=999
 step(v,4.2);assert.equal(v.count,v.frozen?164:160);assert.equal(events[1][0],'land')
 step(v,.35);v.aim=1;step(v,1.85);assert.equal(v.count,v.frozen?164:160)
 assert(!events[3][1].hit)
 step(v,.6);assert(events[4][2]-events[0][2]<4.5)
}
// An empty flank never redirects regular shots to the center.
for(const sector of [5,10,20,40])for(const lane of [-2,2]){
 const r=new Run(sector),shots=[]
 r.emit=(kind,v)=>{if(kind==='shot')shots.push(v)}
 r.x=r.aim=lane
 const middle=r.targets(0),hp=middle.map(f=>f.hp)
 for(let i=0;i<80&&r.targets(lane).length;i++)r.fire()
 assert.equal(r.targets(lane).length,0)
 shots.length=0
 for(let i=0;i<8;i++)r.fire()
 assert.deepEqual(middle.map(f=>f.hp),hp)
 assert.equal(shots.length,8)
 assert(shots.every(v=>v.x===lane&&!v.hit))
 r.flank(lane)
 if(r.guild){
  assert(r.towers.find(t=>t.x===lane).friendly)
  assert.equal(r.foes.at(-1).x,0)
  r.foes=[];r.boss={x:0,z:.35,boss:true,hp:1000}
  step(r,.5);assert.equal(r.boss.hp,935)
  continue
 }
 const guard=r.targets(lane)[0];r.fire()
 assert(guard.hp<guard.max)
 r.foes=[]
 r.boss={x:0,z:.35,boss:true,hp:1000}
 r.picks=1;assert(r.activate('rush'))
 step(r,.5);assert.equal(r.boss.hp,1000)
 r.aim=0;step(r,.5);assert(r.boss.hp<1000)
}
assert(!new Run(8).archers.length)
const src=n=>fs.readFileSync('./dist/'+n+'.js','utf8')
let data=new Map()
function load(search=''){
 const ctx={URLSearchParams,location:{search},window:{addEventListener(){}},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},document:{querySelector:()=>({getContext:()=>({})}),createElement:()=>({}),addEventListener(){}},Image:class{},requestAnimationFrame(){}}
 vm.createContext(ctx)
 vm.runInContext(['engine','coast','menu','skins','game'].map(src).join('\n').split('Promise.all(')[0]+'\npaint=()=>{};setRoad=()=>{};',ctx)
 return cmd=>vm.runInContext(cmd,ctx)
}
let test=load()
assert.equal(test('unlocked'),1);test('start(7)');assert.equal(test('mode'),'home')
data.set('surgeHighestUnlocked','8');test=load();assert.equal(test('unlocked'),8)
test=load();assert.equal(test('unlocked'),8)
function verifyClear(n,expect){
 test('start('+n+');deploy()')
 for(let j=0;j<3000&&test('mode')==='play';j++){
  test(`if(run.picks)run.activate("rush")
  if(${j}%9===0)run.aim=run.boss||run.foes.some(f=>f.z>.74)?0:run.gates.find(g=>g.z>.62)?.x??(run.foes.some(f=>f.z>.54)?0:run.count<18||run.respawn?-1:1)
  loop(last+50)`)
 }
 assert.equal(test('mode'),'victory')
 test('for(let i=0;i<24;i++)loop(last+60)')
 assert.equal(test('mode'),'won')
 assert.equal(test('unlocked'),expect)
 test=load()
 assert.equal(test('unlocked'),expect)
}
verifyClear(8,9);verifyClear(2,9)
assert.equal(load('?return=8')('unlocked'),9)

const signatures=new Set()
test("beep=(...args)=>soundCalls.push(args);var soundCalls=[];W=400;base=640;roadSize=380")
for(const [sector,k,v] of [[1,'wave',1],[1,'wave',5],[5,'wave',1],[5,'wave',5],[1,'ready'],[1,'full'],[1,'power','rush'],[1,'power','backup'],[1,'expire'],[1,'max'],[5,'arrow'],[5,'land',{x:0,hit:true}],[5,'land',{x:0,clear:true}],[1,'arrival',{n:8,caught:true}],[1,'arrival',{n:14,caught:false}]]){
 const signature=test('start('+sector+');soundCalls=[];emit("'+k+'",'+JSON.stringify(v)+');JSON.stringify(soundCalls)')
 assert(signature!=='[]'&&!signatures.has(signature));signatures.add(signature)
}
console.log('Passed gate caps, power rewards and timers, backup targeting, empty edge lanes, flanks, stacking, Titan reinforcements, arrow damage and dodging, saves, replay and single-slot banking, +3 archer rewards and 15 distinct sound triggers.')

// Legacy collection: eight clears, one non-default skin, seven unopened cases.
data=new Map([['surgeHighestUnlocked','9'],['surgeSuits1',JSON.stringify({owned:[0,2],equipped:2})]])
test=load()
assert.equal(test('caseCount()'),7)
assert.equal(test('equipped'),2)
assert.equal(test('coins'),0)
test("visitSkins(true);Math.random=()=>0;openCase();openCase()")
assert.equal(test('caseCount()'),6)
assert.equal(test('owned.length'),3)
assert.equal(test('mode'),'rolling')
assert.equal(test('reel[reelStop]'),test('preview'))
assert.equal(test('reelPosition(0)'),4)
assert.equal(test('reelPosition(spinTime)'),33)
assert.equal(test('reelPosition(8)'),33)
assert(test('reelPosition(1)-reelPosition(0)>reelPosition(3)-reelPosition(2)'))
test('finishSpin();finishSpin();openCase()')
assert.equal(test('caseCount()'),6)
assert.equal(test('clock+=2;equipSuit();equipped'),1)
test=load()
assert.equal(test('equipped'),1)
assert.equal(test('caseCount()'),6)
data=new Map()
test=load()
assert.equal(test("visitSkins(true);openCase();preview=10;equipSuit();equipped"),0)
for(let i=1;i<=15;i++){
 test('clearSector('+i+')')
 assert.equal(test('coins'),i*5+Math.floor(i/5)*25+Math.floor(i/15)*270)
 assert.equal(test('lastWinCoins'),i%15===0?100:i%5===0?30:5)
 assert.equal(test('caseCount()'),Math.floor(i/5)+Math.floor(i/15))
 assert.equal(test('award'),i%5===0)
}
test('clearSector(5)')
assert.equal(test('coins'),435)
assert.equal(test('lastWinCoins'),15)
test('clearSector(1)')
assert.equal(test('lastWinCoins'),3)
assert.equal(load()('coins'),438)
test('clearSector(15)')
assert.equal(test('lastWinCoins'),50)
assert.equal(load()('coins'),488)
assert.equal(test('caseCount()'),4)
assert.equal(test('award'),false)
assert.equal(test('chances().map(g=>g.weight).join(",")'),'0,625,125,25,5,2')
assert.equal(test('chances().slice(1).map(g=>(100*g.prob).toFixed(5)).join(",")'),'79.92327,15.98465,3.19693,0.63939,0.25575')
assert.equal(test(`(()=>{
 const groups=chances(),counts=groups.map(()=>0)
 for(let i=0;i<782;i++)counts[groups.indexOf(caseTier(groups,(i+.5)/782))]++
 return counts.join(',')
})()`),'0,625,125,25,5,2')
test("changeMode('skins');preview=10;buySkin(10);buySkin(10)")
assert.equal(test('owned.length'),1)
test('coins=5000;cases=8;writeSuits()')
for(const [id,price,refund,roll] of [[1,30,10,0],[4,60,20,.81],[7,120,40,.97],[9,300,100,.995],[10,1500,500,.999]]){
 const balance=test('coins')
 test("changeMode('skins');preview="+id+";buySkin(preview)")
 assert.equal(test('coins'),balance)
 test('buySkin(preview);buySkin(preview)')
 assert.equal(test('coins'),balance-price)
 const count=test('caseCount()')
 test("changeMode('cases');Math.random=()=>"+roll+";var rollOnce=Math.random;Math.random=()=>{Math.random=()=>0;return rollOnce()};openCase();openCase()")
 assert.equal(test('duplicate'),refund)
 assert.equal(test('reel[reelStop]'),id)
 assert.equal(test('preview'),id)
 assert.equal(test('caseCount()'),count-1)
 test=load()
 assert.equal(test('coins'),balance-price+refund)
 assert.equal(test('owned.length'),test('new Set(owned).size'))
}
test("owned=gallery.slice();writeSuits();visitSkins(true);openCase()")
assert(test('duplicate>0'))
assert.equal(test('caseCount()'),2)
for(let j=0;j<12;j++){
 assert(test('preview='+j+';equipSuit();equipped===preview'))
 assert(test('equipped?sheets[equipped+3].src==="suit-"+suitSheets[equipped]+".webp":true'))
}
test("coins=80;writeSuits();start(5);toggleBoost('rush');toggleBoost('troops')")
assert.equal(test('coins'),80)
assert.equal(test('mode'),'boosts')
const baseCount=test('run.count')
test('deploy();deploy()')
assert.equal(test('coins'),20)
assert.equal(test('run.count'),baseCount+5)
assert.equal(test('run.fireRate'),1.25)
assert(test("run.picks=1;run.activate('rush')"))
assert.equal(test('run.fireRate'),1.5)
test("for(let i=0;i<239;i++)run.tick(1/60)")
assert.equal(test('run.fireRate'),1.5)
test('run.tick(1/60)')
assert.equal(test('run.fireRate'),1.25)
test("run.over='lost';loop(last+16)")
test=load()
assert.equal(test('troopBonus(4)'),5)
for(let extra of [10,15]){
 test("start(5);toggleBoost('rush');toggleBoost('troops');deploy()")
 assert.equal(test('run.fireRate'),1)
 assert.equal(test('run.count'),baseCount+extra)
 test("run.over='lost';loop(last+16)")
}
assert.equal(test('coins'),0)
test("start(5);toggleBoost('troops');deploy()")
assert.equal(test('run.count'),baseCount)
test('clearSector(5)')
assert.equal(load()('troopBonus(5)'),5)
assert.equal(load()('coins'),15)
console.log('Passed v11 save migration, repeat wins, milestone cases, odds, shop, all duplicate payouts, full collections, boost costs, retry progression and Rush stacking.')

// Only the lane on the crossing tick counts, including for maxed gates.
for(const sector of [5,8])for(const x of [-1,1])for(const n of [-4,8,14])for(const caught of [true,false]){
 const r=isolated(sector),arrivals=[],before=r.count
 r.shot=999
 r.emit=(kind,v)=>{if(kind==='arrival')arrivals.push(v)}
 r.gates=[{x,n,z:.994,limit:14,step:6,hits:0}]
 r.x=r.aim=caught?0:x
 r.tick(.016)
 assert.equal(arrivals.length,0)
 assert.equal(r.count,before)
 r.x=r.aim=caught?x:0
 r.tick(.016)
 assert.equal(r.gates.length,0)
 step(r,.2)
 assert.deepEqual(arrivals,[{x,n,limit:14,caught}])
 assert.equal(r.count,before+(caught?n:0))
 assert.equal(r.picks,0)
}
console.log('Passed 24 gate arrival tests across both road layouts.')

// Every sector page ends in one Admiral Claw. It never enters the wave loop.
for(const sector of [15,30,150,1500]){
 const r=new Run(sector)
 assert(r.siege&&r.boss&&r.five)
 assert.equal(r.count,24)
 assert.deepEqual(r.foes.map(f=>f.x),[-1,0,1])
 assert.equal(r.targets(0).at(-1),r.boss)
 assert.equal(r.targets(-1).length,1)
 r.x=r.aim=-2
 for(let i=0;i<4;i++)r.fire()
 assert.equal(r.count,25)
 r.x=r.aim=2;r.lock=1;r.fire()
 assert.equal(r.count,124);assert.equal(r.picks,1)
 r.count=20
 r.strike([r.boss],r.boss.max/2-1)
 assert(!r.choosing)
 r.strike([r.boss],1)
 assert(r.choosing)
 const before=JSON.stringify(r)
 step(r,3)
 assert.equal(JSON.stringify(r),before)
 assert(r.choosePerk('gates'))
 assert(!r.choosePerk('weaker'))
 assert.equal(r.count,20)
 r.strike([r.boss],1)
 assert(!r.choosing)
 assert.equal(r.boss.phase,2)
 assert.equal(r.bars,2)
 r.x=r.aim=-2;r.fire();r.fire();assert.equal(r.count,21)
 if(r.blizzard)while(r.breakTime)r.tick(1/60)
 r.respawn=.01;r.tick(.02);assert.equal(r.lock,500)
 r.strike([r.boss],r.boss.hp)
 if(r.blizzard){
  assert(r.choosing&&r.boss.phase===3)
  assert(r.choosePerk('gates2'))
  r.strike([r.boss],r.boss.hp)
 }
 assert.equal(r.over,'won')
}
for(const sector of [1,5,10,14,16,20,25,31])assert(!new Run(sector).siege)
for(const sector of [15,30])for(const lane of [-2,-1,0,1,2]){
 const events=[]
 const r=new Run(sector,0,(kind,v)=>{if(kind==='arrival')events.push(v)})
 r.siegeArcher();r.siegeArcher()
 for(const a of [...r.archers])r.strike([a],a.hp)
 assert.equal(r.count,24);assert.equal(r.damageGates.length,1);assert.equal(r.marks,0)
 r.x=r.aim=lane;r.permaRush=true;r.picks=1;r.damageGates[0].z=.999
 r.tick(.016)
 assert.equal(r.damageGates.length,0);assert.equal(r.picks,1)
 assert.equal(r.fireRate,1.25)
 assert.deepEqual(events,[{damage:true,x:0,caught:lane===0}])
 assert.equal(r.damageTime,lane===0?4:0)
 const dmg=r.shotDamage
 assert(r.activate('rush'));assert.equal(r.fireRate,1.5)
 assert.equal(r.shotDamage,dmg)
 step(r,4.1);assert.equal(r.fireRate,1.25);assert.equal(r.damageTime,0);assert.equal(events.length,1)
}
for(const index of [0,1,2,5])for(const dodge of [false,true]){
 const r=new Run(15);r.count=100;r.shot=999
 r.attackIndex=index;r.boss.phase=index===5?2:1;r.planAttack()
 assert.equal(r.attack.lanes.length,r.boss.phase+1)
 if(dodge)r.aim=[-2,-1,1,2].find(x=>!r.attack.lanes.includes(x))
 step(r,3.1)
 assert.equal(r.count,dodge?100:index<2?70:52)
 assert.equal(r.boss.z,.15)
}
{
 const r=new Run(15),seen=new Set()
 r.shot=999
 for(let i=0;i<6000;i++){
  r.count=100;r.tick(1/60)
  assert(Math.abs(r.boss.x)<=1);seen.add(Math.abs(r.boss.x)<.5?0:Math.round(r.boss.x))
  assert(r.archers.length<=3&&r.archers.every(a=>Math.abs(a.x)<=1))
  assert(r.foes.length<=12&&r.foes.every(a=>Math.abs(a.x)<=1))
  assert(!r.attack||!r.arrows.length)
 }
 assert.equal(r.wave,1);assert.deepEqual([...seen].sort(),[-1,0,1])
}
console.log('Passed Admiral Claw phases, charge and mortar dodges, gate positions, patrol, archer cap and damage catches.')

for(const index of [0,2]){
 const r=new Run(15)
 r.attackIndex=index;r.planAttack()
 const slow=index===0?1.95:2.25
 assert.equal(r.attack.duration,slow/2)
 r.tick(.1)
 const progress=r.attack.p
 r.strike([r.boss],6751)
 assert(r.choosePerk('weaker'))
 assert.equal(r.attack.p,progress)
 assert.equal(r.attack.duration,slow/2*(4/3))
 r.attackIndex=index;r.planAttack()
 assert.equal(r.attack.duration,slow/2*(4/3))
 assert.equal(r.bars,4);assert.equal(r.lockMax,1000)
}
{
 const r=new Run(15)
 r.charge=2;r.lock=600;r.strike([r.boss],6750)
 r.choosePerk('gates')
 assert.equal(r.lock,300);assert.equal(r.charge,1)
 r.count=24;assert.equal(r.shotDamage,21)
 r.damageTime=4;assert.equal(r.shotDamage,26)
 r.x=r.aim=2;r.fire();assert.equal(r.lock,274)
 r.x=r.aim=-2;r.fire();assert.equal(r.count,25)
 assert.equal(r.boss.hp,6750)
}
console.log('v13.1 passed both perks, attack speeds, gate progress, damage, pause and siege economy.')

for(const sector of [5,10,15,20,30]){
 const r=new Run(sector)
 assert.equal(r.arrowTime,.975)
 r.arrows=[{p:0,target:0}]
 r.count=100;r.shot=999
 step(r,.95);assert.equal(r.count,100)
 step(r,.05);assert.equal(r.count,r.frozen&&!r.siege?82:80)
}
for(const perk of ['weaker','gates']){
 const events=[],r=new Run(15,0,k=>events.push(k))
 r.strike([r.boss],6750)
 assert(r.choosing&&r.escort.x===0&&r.targets(0).includes(r.escort))
 assert.equal(r.foes.filter(f=>f.titan).length,1)
 r.choosePerk(perk)
 const weak=perk==='weaker'
 assert.equal(r.escort.speed,1.12*.044*(weak?5/6:1))
 assert(Math.abs(r.arrowTime-(weak?1.04:.78))<1e-9)
 r.count=100
 for(const loss of [30,48,16,3,3,16])r.change(-loss,0,1)
 assert.equal(r.count,weak?13:0)
 if(weak){
  r.strike([r.escort],r.escort.hp)
  assert(!r.over&&!r.targets(0).includes(r.escort))
  r.planAttack();r.attackIndex=2;r.planAttack()
  for(const cue of ['halfway','charge','mortar'])assert.equal(events.filter(v=>v===cue).length,1)
 }
}
console.log('Passed archer flight, reinforcement, incoming damage and sound triggers.')

for(const sector of [15,30])for(const perk of ['weaker','gates']){
 const r=new Run(sector)
 r.shot=999
 r.strike([r.boss],r.boss.hp/2)
 assert(r.choosePerk(perk))
 if(r.blizzard)while(r.breakTime)r.tick(1/60)
 const times=[],old=r.siegeArcher.bind(r)
 r.siegeArcher=()=>{times.push(Math.round(r.time*10)/10);old()}
 const titans=()=>r.foes.filter(f=>f.titan)
 for(let j=1;j<=900;j++){
  r.count=999;r.tick(1/60)
  assert.equal(titans().length,1+Math.floor(j/300))
  assert(!r.attack||!r.arrows.length||perk==='weaker')
 }
 assert.deepEqual(times,[2.5,7.5,12.5])
 assert(titans().every(f=>f.x===0&&f.hp===r.boss.max/10&&f.speed===1.12*.044*(perk==='weaker'?5/6:1)))
}
{
 for(const index of [0,2])for(const x of [-2,-1,0,1,2])for(const phase of [1,2]){
  const r=new Run(15)
  r.attackIndex=index;r.x=x;r.boss.phase=phase;r.planAttack()
  assert.equal(r.attack.lanes.length,phase+1)
  assert(r.attack.lanes.includes(x)&&r.attack.lanes.every(l=>Math.abs(l)<=2))
 }
}
for(const perk of ['weaker','gates']){
 const r=new Run(15),a=r.archers[0],speed=r.foes[0].speed
 assert.equal(a.hp,150);a.hp=75
 r.strike([r.boss],r.boss.hp/2)
 assert.equal(a.hp,100);assert.equal(a.max,200)
 assert.equal(r.foes[0].speed,speed*1.12)
 r.choosePerk(perk);r.siegeArcher()
 assert.equal(r.archers[1].hp,200)
 r.shot=999;r.nextAttack=0
 const times=[],shots=[]
 r.emit=k=>{if(k==='charge'||k==='mortar')times.push(r.time);if(k==='arrow')shots.push(r.time)}
 for(let i=0;i<3600;i++){r.count=10000;r.tick(1/60)}
 assert(shots.length>=15)
 for(let i=1;i<times.length;i++){
  const ram=i%3===0
  const active=(ram?2.25*1.32:1.95*1.1)/2*(perk==='weaker'?4/3:1)
  assert(Math.abs(times[i]-times[i-1]-(3.8+active)/2.25)<.04)
 }
}
console.log('Passed phase-specific lanes, attack frequency, enemy acceleration and archer buffs.')
{
 const random=Math.random
 try{
  for(const phase of [1,2])for(const aim of [-2,-1,0,1,2]){
   const patterns=new Set()
   for(let first=0;first<4;first++)for(let second=0;second<3;second++){
    const rolls=[(first+.5)/4,(second+.5)/3]
    Math.random=()=>rolls.shift()
    const r=new Run(15)
    r.boss.phase=phase;r.x=aim;r.planAttack()
    const lanes=r.attack.lanes
    assert.equal(new Set(lanes).size,phase+1)
    assert(lanes.includes(aim))
    patterns.add(lanes.join(','))
    for(const x of [-2,-1,0,1,2]){
     r.count=100;r.x=x;r.attack.p=.999;r.attack.hit=false
     r.siegeTick(.01)
     assert.equal(r.count,lanes.includes(x)?70:100)
    }
    r.attackIndex=2;r.planAttack()
    assert.equal(r.attack.lanes.at(-1)-r.attack.lanes[0],phase)
   }
   assert.equal(patterns.size,phase===1?4:6)
  }
 }finally{Math.random=random}
}
console.log('Passed all mortar patterns, impact lanes and contiguous charges.')

// New specialists first appear in sectors 2, 3 and 4.
for(const n of [1,2,3,4,5,10,15,20,30,105,999]){
 const r=new Run(n),seen=new Set()
 if(n<2||n>4)assert(r.foes.every(f=>!f.role||f.role==='grunt'))
 r.shot=100
 for(let j=0;j<840;j++){
  r.count=200;r.tick(1/60)
  for(const f of r.foes)seen.add(f.role)
 }
 for(const [role,first] of [['runner',2],['heavy',4],['summoner',3]])assert.equal(seen.has(r.frozen?({runner:'shard',heavy:'walker'}[role]||role):role),n>=first,n+' '+role)
}
for(const n of [1,5,15]){
 const r=isolated(n)
 r.shot=99
 for(const role of ['runner','heavy','summoner'])r.addGuard({x:0,z:.1,hp:22,speed:.1,cost:3,seed:1},role)
 const [runner,heavy,mage]=r.foes
 assert(runner.hp===15&&runner.speed===.2)
 assert(heavy.hp===2*(r.siege?Math.ceil(22*1.75):Math.ceil(48*r.scale))&&heavy.speed<.1&&heavy.cost>3)
 for(let i=0;i<300;i++)r.advance(1/60)
 const adds=r.foes.filter(f=>f.summoned)
 assert.equal(adds.length,n===1?2:1)
 assert(adds.every(f=>!f.calls&&f.role==='grunt'&&f.hp===17&&f.max===17&&f.cost===3&&f.speed===.1&&f.z>mage.z))
 const stopped=isolated(n)
 stopped.shot=99
 stopped.addGuard({x:0,z:.1,hp:30,speed:.1,cost:3,seed:1},'summoner')
 stopped.strike(stopped.foes,100)
 for(let i=0;i<300;i++)stopped.advance(1/60)
 assert.equal(stopped.foes.length,0)
}
console.log('Passed specialist timing, stats, summon limits and interrupted casts.')
{
 const r=isolated(1),casts=[]
 r.shot=100;r.emit=(kind,v)=>{if(kind==='summon')casts.push(v)}
 r.addGuard({x:0,z:0,hp:22,speed:.17,cost:3,seed:2},'summoner')
 step(r,1);assert.equal(casts.length,0)
 step(r,.1);assert.equal(casts.length,1)
 assert.equal(casts[0].recruit.max,17)
 assert(r.foes.includes(casts[0].recruit))
 r.strike([casts[0].caster],1000)
 step(r,2);assert.equal(casts.length,1)
}

// Each drop must be shot open and caught on the crossing tick.
for(const n of [1,5,15,30]){
 const r=new Run(n),ids=[]
 r.shot=999
 for(let j=0;j<55*60;j++){
  r.count=500
  if(r.weaponGate){
   r.x=r.aim=r.weaponGate.x
   if(j%7===0)r.fire()
  }
  r.tick(1/60)
  if(r.weapon&&!ids.includes(r.weapon))ids.push(r.weapon)
 }
 assert.deepEqual(ids.sort(),['laser','minigun','shotgun'])
 assert.equal(r.weaponGate,null)
}
for(const n of [1,5,15])for(const side of [-1,1])for(const shots of [0,21,22])for(const catchIt of [false,true]){
 const events=[]
 const r=new Run(n,0,(kind,v)=>{if(kind==='arrival'||kind==='weapon')events.push([kind,v])}),lane=side*(r.siege?2:1)
 r.dropWeapon(lane)
 const g=r.weaponGate
 g.z=.4
 assert.equal(g.hp,22*r.shotDamage)
 r.fire();assert.equal(g.hp,g.max)
 r.aim=r.x=lane
 for(let i=0;i<shots;i++)r.fire()
 assert.equal(g.hp,(22-shots)*r.shotDamage)
 assert.equal(r.charge,0);assert.equal(r.lock,1000);assert.equal(r.weapon,null)
 if(!catchIt)r.aim=r.x=0
 g.z=.999;r.shot=999;r.tick(.02)
 assert.equal(r.weaponGate,null)
 assert.equal(events.length,1)
 if(!catchIt||shots<22){
  assert.equal(r.weapon,null)
  assert.deepEqual(events[0],['arrival',{...g,caught:false}])
  continue
 }
 assert.equal(events[0][0],'weapon')
 assert.equal(r.weapon,g.weapon);assert.equal(r.weaponTime,6)
 r.choosing=true;step(r,2);assert.equal(r.weaponTime,6)
 r.choosing=false;r.count=500;step(r,5.95);assert.equal(r.weapon,g.weapon)
 step(r,.05);assert.equal(r.weapon,null)
}
for(const w of ['laser','minigun','shotgun']){
 function sample(x){
  const r=isolated(1)
  r.count=22;r.x=r.aim=x;r.weapon=w;r.weaponTime=4
  for(const z of [.85,.6,.4,.2,.1])r.addGuard({x:0,z,hp:1000,speed:0,seed:0,cost:3})
  return r
 }
 const r=sample(0)
 r.fire()
 const hits=r.foes.map(f=>f.max-f.hp)
 if(w==='laser')assert(hits.every(d=>d===Math.round(r.shotDamage*1.15)))
 if(w==='shotgun')assert(hits[0]>hits[1]&&hits[1]>hits[2]&&hits[3]>0&&!hits[4])
 if(w==='minigun')assert(hits[0]&&!hits[1]&&r.cadence===2.4)
 for(const x of [-1,1]){
  const a=sample(x),b=sample(x);b.weapon=null
  for(let i=0;i<20*a.cadence;i++)a.fire()
  for(let i=0;i<20;i++)b.fire()
  if(x<0){assert.equal(a.count,28);assert.equal(b.count,27)}
  else assert(Math.abs(1000-a.lock-(1000-b.lock)*1.25)<1e-8)
 }
 const boosted=sample(0);boosted.rush=4;boosted.permaRush=true
 assert.equal(boosted.fireRate,1.5)
 assert.equal(boosted.cadence,r.cadence)
}
console.log('Passed weapon rotation, pickup, expiry, pause, damage patterns, boosts and gate economy.')

// Legacy saves gain badges without altering coins, inventory or unlocked sectors.
for(const [n,first,replay] of [[7,10,6],[5,60,30],[15,400,100],[30,400,100]]){
 data.clear()
 data.set('surgeHighestUnlocked',String(n))
 data.set('lastAdLessons1',JSON.stringify(['boosts','rushUsed','archer']))
 data.set('surgeSuits1',JSON.stringify({version:11,owned:[0,1],equipped:1,coins:70,cases:2,losses:{},rewarded:[]}))
 test=load()
 assert(test('!berserkWins.size&&equipped===1&&coins===70&&unlocked==='+n))
 test('start('+n+');selection.berserk=true;deploy();finishCinema()')
 assert.equal(test('run.count'),Math.ceil(new Run(n).count*(n%5===0?.8:.75)))
 assert.equal(test('run.fireRate'),n%5===0&&n%15 ? .95 : .90)
 test("run.over='lost';loop(last+16)")
 assert(test('coins===70&&!berserkWins.size'))
 test('start('+n+');selection.berserk=true;deploy();finishCinema();run.over="won";loop(last+16)')
 assert(test('newBadge&&berserkWins.has('+n+')'))
 assert.equal(test('coins'),70+first)
 assert.equal(test('cases'),n%5?2:n%15?4:5)
 test=load()
 assert(test('berserkWins.has('+n+')&&equipped===1'))
 test('start('+n+');selection.berserk=true;deploy();finishCinema();run.over="won";loop(last+16)')
 assert.equal(test('coins'),70+first+replay)
 assert(test('!newBadge&&berserkWins.size===1'))
 test('start('+n+');deploy();finishCinema();run.over="won";loop(last+16)')
 assert.equal(test('coins'),70+first+replay+replay/2)
 assert.equal(test('cases'),n%5?2:n%15?4:5)
 assert(load()('berserkWins.has('+n+')'))
}
test('start(1);selection.berserk=true;toggleBoost("troops");toggleBoost("rush");deploy()')
assert(test('run.count===11&&run.peak===11&&run.fireRate===1.15'))
test("run.picks=1;run.activate('rush')")
assert.equal(test('run.fireRate'),1.4)
console.log('Passed Berserk starting squad, boosts, rates, first and replay payouts, losses, case limits, badge saving and migration.')

for(const [n,count] of [[1,6],[5,13],[10,16],[15,20],[20,16],[25,16],[30,20],[35,16],[40,16],[50,16],[55,16],[105,20]]){
 const r=new Run(n)
 assert.equal(r.berserkSquad,count)
 r.startSquad(true,5)
 assert.equal(r.count,count+5)
 r.permaRush=true;r.rush=4
 assert.equal(r.fireRate,n%5===0&&n%15 ? 1.45 : 1.4)
}

// Onboarding across reloads and retries. Only the first S5 deployment is free.
data.clear()
test=load()
test('start(1)')
assert.equal(test('guide.id'),'farm')
test('leaveLesson();leaveLesson();run.gates=[{x:-1,z:.14}];gateLesson()')
assert.equal(test('guide.id'),'number')
test('leaveLesson();run.dropWeapon(1);run.weaponGate.z=.15;gateLesson()')
assert.equal(test('guide.id'),'weapon')
test('leaveLesson()')
test=load()
test('start(1)')
assert.equal(test('mode'),'play')
for(let n=2;n<=4;n++){
 test('unlock('+n+');start('+n+')')
 assert(test('guide.id===run.foes[0].role'))
 test('leaveLesson()')
 assert.equal(test('mode'),'play')
}
test('unlock(5);start(5)')
assert.equal(test('guide.id'),'boosts')
test('leaveLesson()')
assert.equal(test('guide.id'),'berserk')
test('leaveLesson();goHome();start(5)')
assert(test('mode==="boosts"&&selection.rush&&totalCost()===0'))
test('deploy()')
assert(test('run.permaRush&&guide.id==="archer"&&coins===0'))
test("leaveLesson()")
test=load()
test('start(5)')
assert(test('mode==="boosts"&&!run.freeRush&&!selection.rush&&rushPrice()===50'))
test('deploy()')
assert(test('mode==="play"&&!run.permaRush'))
test('clearSector(5);start(6)')
assert(test('guide.id==="horizon"&&cases===1'))
test('leaveLesson();start(6)')
assert.equal(test('mode'),'boosts')
test('unlock(7);start(7);deploy()')
assert.equal(test('mode'),'play')
console.log('Passed new player tutorials, replay, one-use Rush, lesson persistence and Sector 6 handoff.')
{
 const routes=new Set()
 for(let n=1;n<=14;n++){
  const r=new Run(n),rows=[]
  for(let i=0;i<16;i++){
   r.foes=[];r.spawn(0,2,1)
   rows.push(r.foes.map(f=>f.role).join(','))
  }
  routes.add(rows.join('|'))
  if(n===7)assert(rows.includes('runner,runner'))
  if(n===9)assert(rows.includes('summoner,summoner'))
  if(n===11)assert(rows.includes('heavy,heavy'))
  if(n===14)assert(rows.includes('heavy,summoner,runner'))
 }
 assert.equal(routes.size,14)
 const r=new Run(1)
 r.shot=999;r.count=999
 step(r,4.5);assert(r.gates[0].n<0&&r.gates[0].limit===14&&!r.weaponGate)
 step(r,7);assert(r.weaponGate&&r.weaponGate.hp>0)
}

for(const n of [5,10,15,20,25,30,45,100]){
 for(const berserk of [true,false]){
  data.clear()
  data.set('surgeHighestUnlocked',String(n))
  data.set('surgeSuits1',JSON.stringify({version:11,owned:[0],equipped:0,coins:0,cases:0,losses:{},rewarded:[]}))
  test=load()
  const count=berserk?2:1
  assert.equal(test('winCases('+n+','+berserk+')'),count)
  test('clearSector('+n+','+berserk+')')
  assert.equal(test('lastCases'),count)
  test=load()
  assert.equal(test('cases'),count+Number(n%15===0))
  test('clearSector('+n+',true)')
  assert.equal(test('lastCases'),0)
  assert.equal(test('cases'),count+Number(n%15===0))
 }
}
console.log('Passed Archer Isles and boss first-clear doubles and no replay cases.')

// Perk wallet upgrades an existing save once, including unspent cases and boosts.
data.clear()
data.set('surgeHighestUnlocked','31')
data.set('surgeSuits1',JSON.stringify({version:11,owned:[0,2],equipped:2,coins:600,cases:7,losses:{29:1},berserkWins:[5]}))
test=load()
assert(test('perkTokens===2&&cases===9&&coins===1000&&equipped===2&&!berserkWins.size'))
test("visitSkins();changeMode('perks');perkAction('sale')")
assert(test("perkTokens===2&&!ownedPerks.size"))
test("perkAction('sale');perkAction('squad');perkAction('squad');perkAction('gate');perkAction('gate')")
assert(test("perkTokens===0&&ownedPerks.size===2&&activePerks.size===2&&coins===1000"))
test=load()
test("start(29);toggleBoost('troops');toggleBoost('rush')")
assert(test('totalCost()===30&&run.startingCount(false,10)===34'))
test("deploy()")
assert(test('coins===970&&run.permaRush&&run.count===34'))
test("changeMode('perks');perkAction('sale');perkAction('squad')")
test=load()
assert(test("!activePerks.size&&ownedPerks.size===2&&perkTokens===0"))
test("start(29)")
assert(test("boostPrice('rush')===50&&boostPrice('troops')===10"))
test("changeMode('perks');perkAction('sale');perkAction('squad');clearSector(30,true)")
assert(test('perkTokens===0&&lastTokens===0&&activePerks.size===2'))
for(const b of [true,false]){
 data.clear();data.set('surgeHighestUnlocked','15')
 test=load();assert.equal(test('perkTokens'),0)
 test('clearSector(15,'+b+')')
 assert(test('lastTokens===1&&perkTokens===1'));assert.equal(test('lastCases'),b?2:1)
 test=load();test('clearSector(15,true);clearSector(16)')
 assert(test('perkTokens===1&&lastTokens===0'))
}
for(const n of [1,5,15,30]){
 const r=new Run(n,0,()=>{},['gate','power','recharge','weapons','squad'])
 const base=r.berserkSquad
 r.startSquad(true,5);assert.equal(r.count,2*base+5)
 r.x=r.siege?-2:-1
 for(let i=0;i<4;i++)r.fire()
 assert.equal(r.count,2*base+7)
 r.x*=-1;r.lock=1;r.fire()
 assert.equal(r.respawn,15)
 r.activate('rush');assert.equal(r.rush,6)
 r.rush=0;r.picks=1;r.activate('backup');assert.equal(r.backup,7.5)
 r.dropWeapon(r.x);assert.equal(r.weaponGate.max,Math.ceil(22*r.baseDamage*80/100))
 r.weaponGate.z=1;r.weaponGate.hp=0;r.updateWeapons(0);assert.equal(r.weaponTime,8)
}
for(const w of [null,'minigun','shotgun','laser'])for(const pierce of [true,false])for(const lane of [-1,1]){
 let shot
 const r=new Run(8,0,(event,value)=>{if(event==='shot')shot=value},pierce?['pierce']:[])
 r.weapon=w;r.x=lane
 const both=pierce||w==='laser',mult=(pierce&&w==='laser'?1.5:w?1.25:1)/r.cadence
 r.dropWeapon(lane);const g=r.weaponGate;g.z=.6
 r.fire()
 assert.equal(shot.weapon,w)
 assert(Math.abs(g.max-g.hp-(r.shotDamage*mult))<1e-8)
 assert.equal(r.charge,lane<0&&both?mult:0)
 assert(Math.abs(1000-r.lock-(lane>0&&both?mult*r.shotDamage:0))<1e-8)
 r.weaponGate=null;r.charge=0;r.lock=1000
 r.gates=[{x:lane,z:.6,n:-3,step:1000,limit:12,hits:0}]
 r.fire();assert.equal(r.gates[0].hits,r.shotDamage*mult)
 assert.equal(r.charge,lane<0&&both?mult:0)
 assert(Math.abs(1000-r.lock-(lane>0&&both?mult*r.shotDamage:0))<1e-8)
 r.gates=[];r.charge=0;r.lock=1000;r.fire()
 assert.equal(r.charge,lane<0?(w?1.25:1)/r.cadence:0)
 assert(Math.abs(1000-r.lock-(lane>0?(w?1.25:1)/r.cadence*r.shotDamage:0))<1e-8)
}
for(const n of [1,5,15,30]){
 const r=new Run(n,0,()=>{},['titan'])
 if(!r.siege){r.time=56;r.normalTick(0)}
 const b=r.boss
 r.strike([b],100);assert.equal(b.max-b.hp,r.siege?100:110)
 if(r.siege){
  const titan=r.spawnTitan(),foe={hp:100}
  for(let i=0;i<10;i++)r.strike([titan],1)
  assert.equal(titan.max-titan.hp,11)
  titan.hp=11;r.strike([titan,foe],20);assert.equal(foe.hp,90)
 }
}
console.log('Passed perk migration, payouts, purchases, toggles, all eight effects, weapon stacking and Titan targeting.')
// A hidden fraction survives weapon expiry, a payout and a lane switch.
{
 const r=isolated(8)
 r.weapon='laser';r.weaponTime=.01;r.x=-1
 const before=r.count
 for(let i=0;i<3;i++)r.fire()
 assert.equal(r.charge,3.75)
 r.updateWeapons(.02)
 assert.equal(r.weapon,null)
 r.fire()
 assert.equal(r.count,before+1)
 assert.equal(r.charge,.75)
 r.x=0;r.fire();r.x=-1;r.fire()
 assert.equal(r.charge,1.75)
}

// Campaign navigation and pre-cap saves.
for(const limit of [1,15,16,30,31,53]){
 data.clear()
 data.set('surgeHighestUnlocked',String(limit))
 test=load()
 test('if(mode==="celebrate"){endShow(false);changeMode("home")}openSectors()')
 assert.equal(test('mode'),limit<=15?'map':'sectors')
 assert.equal(test('previewSector'),Math.min(limit,59))
 assert.equal(test('cardOpen(1)'),limit>15)
 assert.equal(test('cardOpen(2)&&mapOpen(31)'),limit>30);assert.equal(test('mapOpen(46)'),limit>45);assert(!test('mapOpen(60)||mapOpen(0)'))
 assert.equal(test('sectorStats(1).cleared'),Math.min(15,Math.max(0,limit-16)))
 test('start(60)')
 assert(test('!run'))
 assert.equal(data.get('surgeHighestUnlocked'),String(limit))
 if(limit>15){
  test('showGrid(0);leaveGrid();showGrid(1)')
  assert.equal(test('sectorPage'),1)
  test('leaveGrid();changeMode(returnMode)')
  assert.equal(test('mode'),'home')
 }
}
data.clear();test=load()
test('unlock(15);clearSector(15,true);clearSector(15,true)')
assert(test("perkTokens===1&&lastTokens===0&&sectorStats(0).badges===1&&sectorStats(1).badges===0"))
test=load();assert(test("hasSectors()&&currentStage()===16"))
console.log('Passed stage selection, sector unlock, campaign cap, replay and legacy progress checks.')

// Reload immediately after the kill, during the reveal and after acknowledging it.
for(const lastStage of [15,30]){
 data.clear()
 test=load()
 test('unlock('+lastStage+');start('+lastStage+');deploy();finishCinema();run.over="won";loop(last+16)')
 assert(test('mode==="victory"&&coins===300&&cases===2&&perkTokens===1'))
 data.set('surgeHighestUnlocked',String(lastStage)) // simulate a missed secondary save
 for(let i=0;i<3;i++){
  test=load()
  assert(test('mode==="celebrate"&&unlocked==='+ (lastStage+1)+'&&coins===300&&cases===2&&perkTokens===1'))
  test('loop(last+50)')
 }
 test('advanceShow(1);continueToken()')
 assert(test('readingToken()&&showTime<2.5'))
 test('advanceShow(120)')
 assert(test('readingToken()&&showTime===2.5'))
 test('continueToken()')
 test=load()
 assert(test('!readingToken()&&receipt.read&&perkTokens===1&&cases===2&&coins===300'))
 test('advanceShow(8);endShow(true)')
 assert(test('mode==="perks"&&!pendingSector'))
 test=load()
 assert(test('mode==="home"&&coins===300&&cases===2&&perkTokens===1'))
 test('clearSector('+lastStage+',true)')
 assert(test('coins===400&&cases===2&&perkTokens===1&&!pendingSector'))
}
for(const final of [8,15]){
 data.clear();test=load()
 for(let i=1;i<=15;i++)test('clearSector('+i+','+(final===15||i!==final)+')')
 assert(test('pendingSector.clears===1&&pendingSector.fires==='+Number(final===15)))
 if(final===8){
  test('advanceShow(4);continueToken();advanceShow(8);endShow(false);clearSector(8,true)')
  assert(test('pendingSector.clears===0&&pendingSector.fires===1'))
 }
 assert(test('cases==9&&perkTokens===2'))
 const paid=test('coins')
 test=load();test('advanceShow(4);continueToken();advanceShow(8);endShow(false);clearSector('+final+',true)')
 assert.equal(test('coins'),paid+(final===8?6:100))
 assert(test('!pendingSector&&cases===9&&perkTokens===2'))
}
data.clear()
data.set('surgeHighestUnlocked','31')
data.set('surgeSuits1',JSON.stringify({version:11,owned:[0],equipped:0,coins:20,cases:4,losses:{},perkTokens:0,ownedPerks:['gate','sale'],berserkWins:Array.from({length:15},(_,i)=>i+1)}))
test=load()
assert(test('pendingSector.legacy&&pendingSector.fires===1&&coins===670&&cases===8&&perkTokens===1'))
test('endShow(false)')
assert(load()('mode==="home"&&coins===670&&cases===8&&perkTokens===1'))
console.log('Passed interrupted boss saves, acknowledgement, retroactive credit and both Berserk completion orders.')
// Frozen Front combat and phase transitions.
for(const n of [5,10,20,25,15,30])for(const berserk of [false,true]){
 const r=new Run(n);r.startSquad(berserk);const count=r.count,a=r.archers[0]
 r.strike([a],a.hp)
 assert.equal(r.count,count+(r.siege?0:2))
}
{
 const r=isolated(17);r.shot=999
 const add=(role,z)=>{r.addGuard({x:0,z,hp:100,speed:.1,cost:3,seed:0},role);return r.foes.at(-1)}
 const s=add('runner',.3)
 assert.equal(s.hp,85);assert.equal(s.shield,145)
 r.strike([s],140);assert.equal(s.hp,85);assert.equal(s.shield,5)
 r.strike([s],10);assert.equal(s.hp,80);assert(Math.abs(s.speed-.2)<1e-9)
 const w=add('heavy',.1);w.z=.65
 const g=add('grunt',.12),side=add('grunt',.12);side.x=1
 r.advance(1);assert(Math.abs(g.z-.248)<1e-8);assert.equal(side.z,.22)
 assert.equal(w.hp,Math.ceil(2*Math.ceil(48*r.scale)*.7));r.strike([w],w.hp);step(r,1);assert.equal(r.trails.length,1)
 step(r,1.1);assert(!r.trails.length)
}
{
 const r=isolated(20);r.archers=[];r.flankTimer=99;r.shot=99
 const hit=()=>{r.arrows.push({target:0,p:.999});r.normalTick(.01)}
 hit();step(r,2);hit();assert.equal(r.fireRate,.8)
 step(r,3);assert.equal(r.fireRate,.9);step(r,2);assert.equal(r.fireRate,1)
 for(let i=0;i<5;i++)r.chill()
 assert.equal(r.fireRate,.5)
}
for(const pick of ['gates','weaker'])for(const last of ['overload',pick+'2']){
 const r=new Run(30),b=r.boss
 r.strike([b],99999);assert.equal(b.hp,7125);assert(r.choosePerk(pick))
 step(r,.5);assert.equal(r.time,0);step(r,.5)
 r.strike([b],99999);assert.equal(b.hp,3562);assert(r.choosing)
 assert(!r.choosePerk(pick==='gates'?'weaker2':'gates2'))
 assert(r.choosePerk(last));step(r,1)
 if(last==='gates2'){assert.equal(r.bars,1);assert.equal(r.lockMax,250);r.x=-2;r.weapon='shotgun';r.fire();assert.equal(r.count,26)}
 if(last==='weaker2')assert.equal(r.pacePhase,2)
 if(last==='overload'){assert.equal(r.weaponGate.hp,0);assert(Math.abs(r.nextDrop-r.time-16)<.1)}
 r.strike([b],99999);assert.equal(r.over,'won')
}
console.log('Passed frost trails, shield spillover, independent chills, archer rewards and four boss paths.')

for(const n of [17,20,30])for(const wave of [1,3]){
 const r=new Run(n);r.wave=wave
 r.addGuard({x:0,z:.3,hp:60,speed:.1},'heavy')
 const walker=r.foes.at(-1)
 const heavyHP=2*(r.siege?105:Math.ceil((wave===1?48:r.five?67:82)*r.scale))
 assert.equal(walker.max,Math.ceil(.7*heavyHP))
 assert.equal(walker.role,'walker')
}
// Selecting a sector changes the saved home screen independently of progress.
data.clear()
test=load()
test('unlock(20);visitSector(0)')
test=load()
assert(test("homePage()===0&&homeStage()===1&&currentStage()===20"))
test("openStages();leaveGrid();visitSector(1)")
assert(test("mode==='home'&&homeStage()===16"))
test=load()
assert(test("homePage()===1&&currentStage()===20&&homeStage()===20"))
test("visitSector(2)")
assert(test("homePage()===1"))
console.log('Passed home sector persistence and progress isolation.')

// Grab & Go unlocks existing gates without replacing their position or weapon.
for(const existing of [true,false])for(const catchIt of [true,false]){
 const events=[],r=new Run(30,0,(k,v)=>events.push([k,v]))
 r.strike([r.boss],8000);r.choosePerk('weaker');step(r,1)
 if(existing){r.dropWeapon(-2);r.weaponGate.z=.58;assert(r.weaponGate.hp>0)}
 const prior=r.weaponGate
 r.strike([r.boss],5000);assert(r.choosePerk('overload'))
 while(r.breakTime)r.tick(1/60)
 r.updateWeapons(0)
 const g=r.weaponGate
 if(existing){assert.equal(g,prior);assert.equal(g.z,.58)}
 assert.equal(g.hp,0);assert(g.max>0)
 const next=r.time+16
 assert.equal(r.nextDrop,next)
 r.x=catchIt?g.x:0
 r.updateWeapons(5)
 assert.equal(r.weapon,catchIt?g.weapon:null)
 assert.equal(events.at(-1)[0],catchIt?'weapon':'arrival')
 r.time=next-.001;r.updateWeapons(0);assert.equal(r.weaponGate,null)
 r.time=next;r.updateWeapons(0);assert.equal(r.weaponGate.hp,0)
 assert.equal(r.weaponGate.x,-g.x);assert.equal(r.nextDrop,next+16)
}
console.log('Passed instant unlock, new and existing gates, catches, misses and 16-second timing.')

// Only consecutive Grab & Go misses count, and the reward fires at arrival.
for(const prior of [false,true]){
 const events=[],r=new Run(30,0,(k,g)=>events.push([k,g]))
 r.strike([r.boss],8000);r.choosePerk('gates');step(r,1)
 r.dropWeapon(-2);r.updateWeapons(5);assert.equal(r.weaponMisses,0)
 if(prior)r.dropWeapon(2)
 r.strike([r.boss],5000);r.choosePerk('overload')
 while(r.breakTime)r.tick(1/60)
 for(const [index,miss] of [true,false,true,true,true,true,true,false].entries()){
  if(index)r.time=r.nextDrop
  r.updateWeapons(0)
  const g=r.weaponGate,auto=index===4||index===7
  assert.equal(!!g.autoCatch,auto)
  r.x=miss?0:g.x
  const n=events.length
  r.updateWeapons(4.7);assert.equal(events.length,n)
  r.updateWeapons(.1);assert.equal(events.length,n+1)
  assert.equal(events.at(-1)[0],auto||!miss?'weapon':'arrival')
  assert.equal(r.weaponMisses,[1,0,1,2,0,1,2,0][index])
  if(auto)assert.equal(r.weapon,g.weapon)
  r.updateWeapons(10)
 }
}
console.log('Passed consecutive misses, manual reset, auto-catch timing and repeat cycles.')

for(const fast of [false,true])for(const left of [0,3,5,8])for(const pick of ['gates2','overload']){
 const r=new Run(30,0,()=>{},fast?['recharge']:[])
 r.strike([r.boss],8000);r.choosePerk('gates');r.breakTime=0
 r.respawn=left;r.lock=left?0:300
 r.strike([r.boss],5000);assert(r.choosePerk(pick))
 const improved=pick==='gates2'
 assert.equal(r.respawn,Math.max(0,left-(improved?5:0)))
 assert.equal(r.lock,r.respawn?0:left?250:improved?150:300)
 r.breakTime=0;r.x=r.aim=2;r.shot=999;r.siegeTick=()=>{};r.foes=[]
 if(r.respawn){step(r,r.respawn+.05);assert.equal(r.lock,r.lockMax)}
 r.lock=1;r.fire()
 assert.equal(r.respawn,(fast?15:20)-(improved?5:0))
}
console.log('Passed +99 cooldown, remaining time and Quick Reload stacking.')

// Check live effects, later spawns, and both ways out of Weaker Boss.
for(const final of ['weaker2','overload']){
 const r=new Run(30),buff=final==='weaker2'
 r.strike([r.boss],8000);assert(r.choosePerk('weaker'))
 const base=1.12*.044,other=r.spawnTitan()
 const beforeUpgrade=other.speed
 assert.equal(other.speed,base*(5/6))
 assert.equal(other.hp,1425);other.hp=950
 r.chill();r.time=2;r.chill()
 assert.equal(r.fireRate,.8)
 r.count=100;r.change(-20,0,1);assert.equal(r.count,85)
 r.strike([r.boss],5000);assert(r.choosePerk(final))
 assert.equal(r.pacePhase,buff?2:3)
 assert.equal(r.boss.hp,3562);assert.equal(r.boss.max,14250)
 assert.equal(r.escort.hp,buff?1283:1425)
 assert.equal(other.max,buff?1283:1425)
 assert.equal(other.hp,buff?855:950)
 assert.equal(r.spawnTitan().hp,buff?1283:1425)
 assert.equal(r.chillPercent,buff?10:20)
 assert.equal(r.fireRate,buff?.9:.8)
 assert.deepEqual(r.chills,[5,7])
 if(buff)assert(other.speed<beforeUpgrade && r.titanSpeed<beforeUpgrade, "Even Weaker Boss must slow existing and incoming Titans")
 for(const titan of [r.escort,other,r.spawnTitan()])assert.equal(titan.speed,base*(buff?0.75:5/6))
 for(let i=0;i<20;i++)r.change(-1,0,1)
 assert.equal(r.count,buff?73:70)
 r.breakTime=0;r.time=4.99;r.tick(.01)
 assert.equal(r.chillPercent,buff?5:10)
 r.chill();assert.equal(r.chillPercent,buff?10:20)
 assert.deepEqual(r.chills,[7,10])
}
console.log('Passed Even Weaker Boss resistance, Titan speeds, attack pacing and Chill stacks.')

for(const final of ['weaker2','overload']){
 const r=new Run(30)
 r.strike([r.boss],8000);r.choosePerk('weaker')
 r.nextTitan=2.5
 r.strike([r.boss],5000);assert(r.choosePerk(final))
 r.nextAttack=r.nextArcher=r.spawner=r.volley=1000
 const arrivals=[]
 for(let i=1;i<=6000;i++){
   const n=r.foes.length
   r.siegeTick(.01)
   if(r.foes.length>n){
     const t=r.foes.at(-1)
     assert(t.titan)
     assert.equal(t.hp,final==='weaker2'?1283:1425)
     assert.equal(t.speed,1.12*.044*(final==='weaker2'?0.75:5/6))
     arrivals.push(i)
   }
 }
 assert.deepEqual(arrivals,Array.from({length:12},(_,i)=>250+i*500))
 console.log(final,arrivals)
}

// A returning master may already have spent both standard tokens.
data.clear()
data.set('surgeSuits1',JSON.stringify({version:11,highest:31,owned:[0],equipped:0,coins:39,cases:3,losses:{},perkTokens:0,ownedPerks:['gate','sale'],rewarded:['clear0','clear1','fire0','fire1'],berserkWins:Array.from({length:30},(_,i)=>i+1)}))
test=load()
assert(test('perkTokens===2&&pendingSector.masteryTokens===2&&coins===39&&cases===3'))
test=load()
test('endShow(false);clearSector(30,true)')
assert(load()('perkTokens===2&&coins===139&&cases===3&&!pendingSector&&ownedPerks.size===2'))
for(const berserk of [false,true]){
 data.clear();test=load()
 for(let i=1;i<=15;i++)test('clearSector('+i+','+berserk+')')
 assert.equal(test('coins'),berserk?890:420)
 assert.equal(test('cases'),berserk?9:4)
 assert.equal(test('perkTokens'),berserk?2:1)
}
console.log('Passed mastery token migration and full sector totals.')

// Rangers' Guild: travelling archers, finite songs and uncapped independent sap timers.
{
 const r=new Run(34)
 r.foes=[];r.count=200
 const add=(role,x=0)=>r.addGuard({x,z:.1,speed:.17,hp:100,cost:4,seed:1},role)
 add('bard');add('sap');add('grunt',-2)
 const [b,s,g]=r.foes
 assert.equal(b.speed,0)
 r.time=1.5;r.guildTick();assert(s.aiming&&s.target===0)
 r.time=2;r.guildTick();assert(r.empowered(s)&&!r.empowered(g))
 r.time=2.5;r.guildTick()
 assert.equal(r.count,193);assert.equal(r.sap[0].end,6.25)
 assert.equal(r.fireRate,.9)
 r.time=4;r.guildTick();assert(s.aiming)
 r.time=5;r.guildTick();assert.equal(r.sap.length,2);assert.equal(r.fireRate,.8)
 assert.equal(s.speed,s.walk*.60)
 r.time=6;r.guildTick();assert(!r.empowered(s));assert.equal(b.speed,(1-.085)/16)
 r.time=6.25;r.guildTick();assert.equal(r.fireRate,.9)
 r.x=-1;r.time=9;r.guildTick();assert.equal(r.fireRate,1);assert(r.empowered(s));assert.equal(b.songs,1)
 r.strike([b],1000);assert(!r.empowered(s))
 r.seq=6;r.spawn(0,2,1);assert(!r.foes.some(f=>f.role==='bard'))
 r.wave=2;r.time=22;r.bardAt=21;r.seq=6;r.spawn(0,2,2);assert.equal(r.foes.filter(f=>f.role==='bard').length,1)
}
{
 const r=new Run(31)
 r.foes=[];r.count=100
 r.addGuard({x:0,z:.1,speed:.18,hp:100,cost:3,seed:2},'sap')
 r.time=1.5;r.guildTick();r.x=-1;r.time=2.5;r.guildTick()
 assert.equal(r.count,100);assert(!r.sap.length)
 r.time=4;r.guildTick();r.time=5;r.guildTick()
 assert.equal(r.count,95);assert.equal(r.sap[0].duration,3)
}
// Both tower stages share a slower volley clock and regular arrow travel time.
for(const n of [35,40]){
 function trace(stage){
  const launches=[],lands=[]
  const r=new Run(stage,0,(k,a)=>{
   if(k==='arrow')launches.push([r.time,a.from])
   if(k==='land')lands.push(r.time)
  })
  r.shot=999;r.count=1e9
  for(let i=0;i<60*68;i++){
   r.tick(1/60)
   r.foes=r.foes.filter(f=>f.role==='sap')
   r.gates=[]
   if(r.boss)r.boss.cool=999
  }
  assert.equal(r.archers.length,10)
  return {launches,lands}
 }
 const tower=trace(n),isles=trace(5);assert.deepEqual(tower,trace(35))
 assert(tower.launches.length<isles.launches.length&&tower.lands.length>40)
 assert(tower.launches.every(([t],i)=>!i||t-tower.launches[i-1][0]>.99))
 assert(tower.lands.every((t,i)=>Math.abs(t-tower.launches[i][0]-.975)<.02))
 for(const berserk of [true,false]){
  const r=new Run(n)
  r.startSquad(berserk)
  const initial=r.count,first=r.archers[0]
  for(let w=1;w<=5;w++){
   if(w>1){r.wave=w;r.reinforce()}
   assert.equal(r.archers.length,2*w)
   assert.equal(r.archers[0],first)
   const a=r.archers.at(-1)
   assert.equal(a.max,Math.round((144+68*(w-1))*(n===35?1.752*.90:1.58)))
   assert.equal(a.cool,4.5);assert.equal(r.archers.at(-2).cool,2.3)
  }
  for(let i=1;i<=10;i++){
   r.strike([r.archers[0]],9999)
   assert.equal(r.damageTime,0);assert.equal(r.count,initial+2*i)
  }
 }
}
for(let n=31;n<=44;n++){
 const r=new Run(n),roles=new Set()
 r.shot=999;r.count=1e8
 for(let i=0;i<56*60;i++){
  r.tick(1/60)
  for(const f of r.foes)roles.add(f.role)
 }
 assert(roles.has('sap'));assert.equal(roles.has('heavy'),n>=33);if(n===32)assert(roles.has('bard'))
}
for(const count of [25,100,335])for(const cost of [3,4]){
 const r=new Run(31)
 r.foes=[];r.count=count
 r.addGuard({x:0,z:.1,speed:.18,hp:100,cost,seed:2},'sap')
 const f=r.foes[0]
 assert.equal(f.speed,.18*.60)
 for(const t of [.85,1.85,2.1,3.1,3.35,4.35])r.time=t,r.guildTick()
 assert.equal(r.count,count-15);assert.equal(f.speed,.18*.60)
}
data.clear();test=load()
test('unlock(30);clearSector(30);beginShow();advanceShow(3);continueToken()')
assert(test('receipt.read&&showTime===2.5&&receipt.i===1&&cardOpen(2)'))
test('advanceShow(9);endShow(false)')
assert(test('!currentCard(2)'))
test('visitSector(2);openSectors()')
assert(test('currentCard(2)'))
test('changeMode("home")')
assert(test('homeStage()===31&&homePage()===2'))
test('unlock(44);clearSector(44);start(45)')
assert(test('mapOpen(45)&&currentStage()===45&&!pendingSector&&sectorStats(2).cleared===14'))
console.log('Passed Guild attacks, buffs, tower timing, sector unlock and Stage 45 unlock.')
// Peak occupancy persists per flank. Damage carries through small hits.
for(const stage of [35,40]){
 for(let level=1;level<=5;level++){
  const r=isolated(stage),[t,other]=r.towers
  for(let w=2;w<=level;w++){
   r.strike(r.targets(2),10000)
   r.wave=w;r.reinforce()
  }
  assert.equal(t.level,Math.ceil(level/2));assert.equal(other.level,1)
  const a=r.targets(-2)[0],hp=a.hp
  for(let i=0;i<100;i++)r.strike([a],1)
  assert.equal(hp-a.hp,[0,100,100,85,85,70][level])
  r.strike(r.targets(-2),99999)
  assert.equal(r.targets(-2)[0],t)
  const kills=r.kills
  r.strike([t],t.max-1);assert(!t.friendly)
  r.strike([t],1);assert(t.friendly);assert.equal(r.kills,kills)
  r.flank(-2);r.flank(2);assert.deepEqual(r.foes.map(f=>f.x),[0,2])
  r.foes[0].hp=r.foes[0].max=100;r.towerFire(.01);assert.equal(r.foes[0].hp,35)
  r.foes=[]
  if(level<5){
   r.time=14*level-.01;r.shot=100;r.tick(.02)
   assert(!t.friendly);assert.equal(t.level,Math.ceil(level/2));assert.equal(t.hp,t.max)
   assert(r.archers.some(a=>a.x===-2));assert(r.foes.some(f=>f.x===-2))
  }
 }
 const r=isolated(stage)
 r.addGuard({x:0,z:.1,speed:.2,hp:100,cost:3,seed:1},'bard')
 const b=r.foes[0],a=r.archers[0]
 b.protectedSong=false;b.songs=0;b.singingUntil=4;r.shot=999;r.count=100;r.volley=.88
 r.tick(.4);assert(Math.abs(a.cool-1.8)<1e-8);assert(Math.abs(r.volley-.38)<1e-8)
 a.cool=0;r.volley=0;step(r,1);assert.equal(r.count,85)
 r.strike([b],10000);assert(!r.towerSong)
 const before=a.cool;r.tick(.1);assert(Math.abs(before-a.cool-.1)<1e-8)
}
console.log('Passed tower fortification, capture, flank diversion, reclaim and Bard fire rate.')
for(const n of [32,35,40]){
 const r=isolated(n)
 r.shot=999
 for(const [role,x] of [['bard',0],['grunt',.19],['grunt',-2]])r.addGuard({x,z:.15,speed:.17,hp:100,cost:4,seed:1},role)
 const [b,g,far]=r.foes
 const immune=()=>{
  assert(b.protectedSong);assert(!r.targets(0).includes(b))
  for(const weapon of ['laser','shotgun','minigun',null])r.volleyDamage([b],10000,weapon)
  assert.equal(b.hp,b.max)
 }
 immune()
 r.time=2;r.guildTick();immune()
 assert.equal(r.contactDamage(g),5);assert.equal(r.contactDamage(far),4)
 r.advance(.1)
 assert(Math.abs(g.z-.15-.017*1.28)<1e-8);assert(Math.abs(far.z-.167)<1e-8)
 r.time=5.99;r.guildTick();immune()
 r.time=6;r.guildTick();assert(!b.protectedSong&&b.speed>0&&!r.empowered(g))
 assert(r.targets(0).includes(b))
 r.time=9;r.guildTick();assert(r.empowered(g))
 r.strike([b],999);assert(!r.empowered(g)&&!r.towerSong)
 const z=g.z;r.advance(.1);assert(Math.abs(g.z-z-.017)<1e-8)
}
console.log('Passed Bard protection, matching lane haste, and second-song interruption.')
// An untouched Bard finishes all three songs, then collides like a grunt.
for(const fps of [20,60,120])for(const wave of [1,2,3,4]){
 const r=isolated(32),songs=[],cost=wave>2?4:3
 r.shot=999;r.count=50
 r.emit=k=>{if(k==='battleCry')songs.push(r.time)}
 r.addGuard({x:0,z:0,speed:.157+wave*.013,hp:40,cost,seed:2},'bard')
 const b=r.foes[0]
 for(let i=0;i<fps*23&&r.foes.length;i++)r.tick(1/fps)
 assert.equal(songs.length,3)
 assert(r.time-songs[2]>5.5&&Math.abs(r.time-22)<.15)
 assert(!r.foes.length&&!b.songs&&!b.singingUntil)
 assert.equal(r.count,50-cost)
 // Force contact early during the second song.
 const a=isolated(32);a.shot=999;a.count=50
 a.addGuard({x:0,z:0,speed:.2,hp:40,cost,seed:3},'bard')
 step(a,10)
 const singer=a.foes[0]
 assert(singer.singingUntil>a.time)
 singer.z=.9999;a.tick(.01)
 assert.equal(a.count,50-cost);assert(!a.foes.length&&!singer.singingUntil)
 a.tick(.1);assert.equal(a.count,50-cost)
}
console.log('Passed three-song timing and normal Bard contact damage, including mid-song.')
// Count arrivals, not survivors. Exercise both extremes of the random window.
{
 const random=Math.random
 try{
  for(const roll of [0,.5,.999999])for(const remove of [false,true])for(let n=31;n<=44;n++){
   Math.random=()=>roll
   const r=new Run(n),waves=[],seen=new Set()
   let firstHeavy=Infinity
   r.shot=999;r.count=1e9
   for(let frame=0;frame<60*64;frame++){
    r.tick(1/60)
    for(const f of r.foes){
     if(f.heavy)firstHeavy=Math.min(firstHeavy,r.time)
     if(f.role!=='bard'||seen.has(f))continue
     seen.add(f);waves.push(r.wave)
     if(n===33&&r.wave===1)assert(firstHeavy<r.time)
    }
    if(remove)r.foes=r.foes.filter(f=>f.role!=='bard')
   }
   assert.deepEqual(waves,n===31?[]:[1,2,3,4], 'Stage '+n+' Bard arrivals')
  }
 }finally{Math.random=random}
}
console.log('Passed Bard schedule on Stages 31–44 with survivors and early removals.')
// Let every Bard live. The normal schedule must preserve the Titan's full pace.
{
 const random=Math.random
 let latest=0,minGap=1
 try{
  for(const fps of [20,60,120])for(const roll of [0,.5,.999999])for(let n=32;n<=44;n++){
   Math.random=()=>roll
   const r=new Run(n)
   r.shot=999
   let bard,contact=false
   for(let i=0;i<fps*69;i++){
    r.count=1e7
    const prev=r.boss?.z??.035
    r.tick(1/fps)
    if(r.wave===4&&!bard){
     bard=r.foes.find(f=>f.role==='bard'&&f.songs===3)
     if(bard)latest=Math.max(latest,r.time-42)
    }
    if(!r.boss)continue
    assert(bard)
    assert(Math.abs(r.boss.z-Math.min(.91,prev+(r.five?.071:.077)/fps))<1e-8)
    if(!r.foes.includes(bard)){contact=true;break}
    assert(!bard.protectedSong&&bard.z>r.boss.z)
    minGap=Math.min(minGap,bard.z-r.boss.z)
   }
   assert(contact)
  }
 }finally{Math.random=random}
 console.log('Wave 4 latest arrival and minimum lead',latest,minGap)
}
for(const n of [32,35]){
 const r=isolated(n)
 r.time=56;r.shot=999;r.normalTick(.01)
 r.addGuard({x:0,z:0,speed:.2,hp:90,cost:4,seed:2},'bard')
 const bard=r.foes.at(-1)
 bard.z=.4;r.boss.z=.39;r.advance(.25)
 assert(r.boss.z<bard.z)
}
// Sap shots deal 5 in every wave and lane layout, or 7 during Battle Cry. Contact remains normal.
for(const stage of [32,35])for(const wave of [1,2,3,4])for(const singing of [true,false]){
 const r=isolated(stage);r.count=100;r.wave=wave
 const cost=wave>2?4:3
 const add=role=>r.addGuard({x:.19,z:.1,hp:40,speed:.17,cost,seed:1},role)
 if(singing){add('bard');r.foes[0].singingUntil=6}
 add('sap')
 const sap=r.foes.at(-1),mult=singing?1.25:1
 const shot=5
 assert.equal(sap.shotCost,shot)
 for(let i=0;i<3;i++){
  r.time=.85+i*1.25;r.guildTick();assert(sap.aiming)
  r.time+=.99;r.guildTick();assert(sap.aiming)
  r.time+=.01;r.guildTick();assert(!sap.aiming)
  assert.equal(r.count,100-(i+1)*(singing?7:5))
  assert.equal(r.sap.at(-1).duration,singing?3.75:3)
 }
 r.shot=999;sap.z=.9999;r.advance(.01)
 assert.equal(r.count,100-3*(singing?7:5)-Math.ceil(cost*mult))
}
console.log('Passed three boosted sap shots, flat damage and normal collision.')
data.clear()
test=load()
test('unlock(44)')
for(const n of [5,15,20,30,35,44]){
 test('start('+n+');deploy();changeMode("won");openStages()')
 assert(test("mode==='map'&&previewSector===run.sector&&sectorPage===floor((run.sector-1)/15)"))
 test('leaveGrid()');assert.equal(test('mode'),'won')
}
console.log('Passed current-sector grid selection on stage clears and replays.')
// A surviving Sapshooter never runs out of shots. Each stack expires separately.
{
 const r=isolated(31)
 r.count=100
 r.addGuard({x:0,z:.07,speed:.17,hp:40,cost:3,seed:0},'sap')
 for(let i=0;i<12;i++){
  r.time=.85+1.25*i;r.guildTick()
  assert(r.foes[0].aiming)
  r.time+=1;r.guildTick()
  assert.equal(r.count,100-5*(i+1))
  assert.equal(r.sap.length,Math.min(i+1,3))
  assert.equal(r.fireRate,1-Math.min(i+1,3)*.1)
 }
 r.time+=1.8;r.guildTick();assert.equal(r.fireRate,.9)
 r.x=-1;r.time+=1.6;r.guildTick();assert.equal(r.fireRate,1)
}
{
 const r=isolated(31);r.count=100;r.shot=999
 r.addGuard({x:0,z:.07,speed:.17,hp:40,cost:3,seed:0},'sap')
 let hits=0;r.emit=(event,v)=>{if(event==='sapPop'&&v.hit)hits++}
 step(r,10)
 assert.equal(hits,7);assert.equal(r.foes.length,0);assert.equal(r.count,100-5*hits-3)
 console.log('Stage 31 full approach:',hits,'shots and 3 contact damage.')
}
for(const num of [1,2]){
 const r=isolated(31),times=[],order=[]
 r.count=100;r.shot=999
 for(let i=0;i<num;i++)r.addGuard({x:0,z:.07,speed:.17,hp:40,cost:3,seed:i},'sap')
 r.emit=(event,f)=>{if(event==='sapAim')order.push(f.seed);if(event==='sapPop')times.push(r.time)}
 step(r,8.2)
 assert.equal(times.length,6)
 times.forEach((time,i)=>assert(Math.abs(time-(1.85+1.25*i))<1e-6))
 assert.deepEqual(order,[0,1%num,0,1%num,0,1%num])
}
console.log('Passed first impact at 1.85s and repeat impacts every 1.25s.')

// A slow swipe settles on the nearest card. A flick projects the release velocity.
{
 const ui=load()
 ui("mode='sectors';innerHeight=874;W=390;topGap=45;botGap=22;cardPage=cardPosition=1")
 ui("const dragEvent=(fraction)=>({pointerId:7,clientX:250-fraction*311*cardScale()*innerHeight/H,clientY:300})")
 for(const [distance,end] of [[.48,1],[.51,2],[-.62,1],[-2,0],[5,4]]){
  ui('startCardGesture(dragEvent(0));dragCard(dragEvent('+distance+'))')
  const raw=ui('cardPage')+distance
  const pos=ui('cardPosition')
  if(raw<0)assert(pos<0&&pos>-.5)
  else if(raw>4)assert(pos>4&&pos<4.5)
  else assert(Math.abs(pos-raw)<1e-6)
  ui('finishCardGesture(dragEvent('+distance+'))')
  assert.equal(ui('cardPage'),end)
  ui('cardPosition=cardPage')
 }
 ui('cardPosition=cardPage=0;const flick=(x,timeStamp)=>({...dragEvent(x),timeStamp});startCardGesture(flick(0,0));dragCard(flick(.32,60));finishCardGesture(flick(.32,65))')
 assert(ui('cardPage===1&&cardPosition<.33&&cardSlide!==null'))
 ui('advanceCard(.05)')
 assert(ui('cardPosition>.33&&cardPosition<1'))
 ui('startCardGesture(flick(0,90));dragCard(flick(-.24,140));finishCardGesture(flick(-.24,390))')
 assert(ui('cardPage===Math.round(cardPosition)'))
 ui('advanceCard(1);cardPosition=cardPage=0;startCardGesture(flick(0,0));dragCard(flick(.52,50));finishCardGesture(flick(.52,54))')
 assert(ui('cardPage===2'))
 for(const fps of [30,60,120]){
  ui('cardPosition=.52;glideCard(2,9)')
  for(let i=0;i<fps;i++)assert(ui('(()=>{const prev=cardPosition;advanceCard(1/'+fps+');return cardPosition>=prev&&cardPosition<=2})()'))
  assert(ui('cardPosition===2&&!cardSlide'))
 }
 ui('startCardGesture(flick(0,400));dragCard(flick(-.18,425));finishCardGesture({...flick(-.18,430),type:"pointercancel"});advanceCard(1)')
 assert(ui('cardPage===2&&cardPosition===2'))
 for(const [edge,dir] of [[0,-1],[4,1]]){
  for(const fps of [30,60,120]){
   ui('cardPosition=cardPage='+edge+';startCardGesture(flick(0,0))')
   const pull=(x,t)=>ui('dragCard(flick('+x*dir+','+t+'));cardPosition')
   const near=absDiff(pull(.25,30)),far=absDiff(pull(.5,60)),limit=absDiff(pull(5,90))
   function absDiff(value){return Math.abs(value-edge)}
   assert(near>0&&far>near&&far-near<near&&limit>far&&limit<.5)
   ui('finishCardGesture(flick('+5*dir+',100));advanceCard(.07)')
   const caught=ui('cardPosition')
   assert(absDiff(caught)<limit&&absDiff(caught)>0)
   ui('startCardGesture(flick(0,175))')
   assert(Math.abs(pull(.025,195)-caught)<.025)
   ui('finishCardGesture(flick('+dir*.025+',310))')
   let prev=absDiff(ui('cardPosition'))
   for(let i=0;i<fps;i++){
    const next=absDiff(ui('advanceCard(1/'+fps+');cardPosition'))
    assert(next<=prev+1e-8);prev=next
   }
   assert(ui('cardPosition==='+edge+'&&!cardSlide'))
   ui('cardPosition='+ (edge-dir)+';glideCard('+(edge+dir)+','+(9*dir)+')')
   let coast=0
   for(let i=0;i<fps;i++)coast=Math.max(coast,dir*(ui('advanceCard(1/'+fps+');cardPosition')-edge))
   assert(coast>0&&coast<.5&&ui('cardPosition==='+edge+'&&!cardSlide'))
  }
 }
 ui('startCardGesture(dragEvent(0));finishCardGesture(dragEvent(0))')
 assert(ui('!ignoreCardClick&&!cardGesture'))
}
console.log('Passed continuous sector drag, snap, bounds and tap reset.')

// The five armored stages must use the same spawn clock in either mode.
// Compare the entire schedule with combat disabled to isolate row timing.
function spawnTimes(n,berserk){
 const r=new Run(n),rows=[]
 r.startSquad(berserk)
 for(let frame=0;frame<56*60;frame++){
  r.time=frame/60
  const seq=r.seq
  r.normalTick(1/60)
  if(r.seq!==seq)rows.push(frame)
 }
 return rows
}
for(const n of [36,39,42,43,44]){
 const normal=spawnTimes(n,false)
 assert(normal.length>40)
 assert.deepEqual(spawnTimes(n,true),normal)
}
console.log('Passed identical normal and Berserk formation timing.')

// All sectors share one Berserk enemy multiplier. Gate costs and gains stay exact.
for(let n=1;n<=60;n++)for(const hard of [false,true]){
 const r=new Run(n)
 r.startSquad(hard)
 assert.equal(r.berserkStartPercent,n%5===0?80:75)
 assert.equal(r.berserkRate,n%5===0&&n%15!==0?.95:.9)
 const start=r.count
 r.change(100,0,1,true)
 r.change(-8,0,1,true)
 r.change(-3,0,1)
 r.change(-16,0,1)
 assert.equal(r.count,start+92-(hard?24:19))
}
{
 const r=new Run(15)
 r.startSquad(true)
 r.perk='weaker';r.rounding=0
 r.change(-5,0,1)
 assert.equal(r.count,14)
}
console.log('Passed 1.25x enemy damage, Weaker Boss, rounding and gate values.')

// The old season paid Sector 1 already. Sector 2 is only partially mastered.
data.clear()
const beforeReset={version:11,highest:44,owned:[0,9],equipped:9,coins:139,cases:3,
 losses:{43:2},perkTokens:1,ownedPerks:['gate','sale'],activePerks:['sale'],
 rewarded:['clear0','clear1','fire0','mastery0'],
 pendingSector:{i:0,n:15,clears:0,fires:1,masteryTokens:1},
 berserkWins:[...Array.from({length:22},(_,i)=>i+1),35,43]}
data.set('surgeSuits1',JSON.stringify(beforeReset))
test=load()
assert(test('!berserkWins.size&&!pendingSector&&unlocked===44&&equipped===9&&owned.includes(9)&&losses[43]===2'))
assert(test("ownedPerks.size===2&&activePerks.has('sale')&&activePerks.size===1&&perkTokens===1&&coins===139&&cases===3"))
assert(test("rewarded.has('fire0')&&rewarded.has('mastery0')&&rewarded.has('clear1')"))
assert.deepEqual(JSON.parse(data.get('surgeSuits1')).berserkWins,[])
test('clearSector(1,true)')
test=load()
assert(test('berserkWins.size===1&&berserkWins.has(1)'))
test('for(let n=2;n<=14;n++)clearSector(n,true)')
assert(!test('completesBerserk(15,true)'))
test('clearSector(15,true)')
assert(test('sectorStats(0).badges===15&&!pendingSector&&cases===3&&perkTokens===1&&coins===139+12*6+2*30+100'))
test('for(let n=16;n<=30;n++)clearSector(n,true)')
assert(test('sectorStats(1).badges===15&&pendingSector.fires===1&&cases===5&&perkTokens===2'))
test=load()
assert(test('berserkWins.size===30&&cases===5&&perkTokens===2'))
data.set('surgeSuits1',JSON.stringify({...beforeReset,pendingSector:{i:0,n:15,clears:1,fires:1,masteryTokens:1}}))
assert(load()('pendingSector.clears===1&&!pendingSector.fires&&!pendingSector.masteryTokens&&!berserkWins.size'))
console.log('Passed one-time badge reset, retained purchases, saved clears and lifetime mastery rewards.')

// Optional historic replays use pre-1.5x strategies. Keep them available for achievement tuning.
if(process.env.LAST_AD_LEGACY_REPLAYS==='1'){
// Lane replays for the heavier waves. Each letter holds a lane for the
// indicated number of frames. These fixtures are test-only, with seed 22222.
const laneRoutes={
 36:[15,'RCLLLLLLLLLLLLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCRRRRRRRRRRLRRRLCRRRRCRRRRCRLCRCRRRRLRRRRRRRLCCCRRCLLLLLLCLLLLLLLLLCCLRLRLLLLLLCCLLLLCRRRLLLLLLLLLLLCLLLRRLCCCLCCCCLLCLRLCLRRRRRRRRRLLCRRLLLLCRRRRRLRRRRRRRLLLLLRRLCLLRCLLLLCLLLCLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC'],
 39:[18,'LLLLCLCCCCLLCLLCCCCRCCLLRCCCCLLLLLCCCRRCRLRCCLLCRCRRRCRRRCRCRRCRRRRRRRCCCCRRRRCLLCCCLLLLLLLLLLLCLLCLLCCLLLCRRLLLLLLLLCCLLCRLLLLCCLLLLCCCCCLCLCCCRLRRRRRRRRRCCCCCCCRRCCCCCRCCCCCCLCLLLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC'],
 42:[18,'LLLLCLCCCCLLCLLCCCCRCCLLRCCCCLLLLLCCCRRRCCCCLLCCCLCRRRRRRCRCRRCRLRRRCCRRRRRRRLLCCCCCLLLLLCLLCLLCLLLLLCLLCLCRRLLLLLLLLLCLLCRLLLLCCCLLLCCLCLLCCCCRRLRRRRRRCRRRRRCRRRLLCCLLCRCCLLLLLCCLLLRLCLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC'],
 43:[18,'LLLLCLCCCCLLCLLCCCCRCCLLCRCRCCCCCCCCRRRCRLCCCCLCLRCRRRRLCRRCCRRRCRRRRRCCCLLRCCRLRLCCCCRRRRRLLCLLLCLLCCCCLLRRCRLLLLLCCLLLLCRLLCCCCCCLLCCCCCCCCCCCCLCLCCCCCCRRRRRRRRRRRCRRRRCRRCCLLCLLLCCLCLLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC'],
 44:[18,'LLLLCLLLLLLCCCCCCCCCCCCCCCRCCLLLLCLCCRRRCCLLRCCCCCRRRRRRCCRRRRCCCRRRRRRCRRRRRCCCLLCCLLLLLCLLCLLCCCLLLLLLCCCRRRLLCCLLLCCLCCRLLRLCCLLLLCCCCCCCCCCRRLRRRRRRCRCCCCCCLCCCLCCRCRRCCCLRLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC'],
}
function replayLanes(r,[frames,route]){
 for(const lane of route){
  r.aim='LCR'.indexOf(lane)-1
  for(let i=0;i<frames&&!r.over;i++){
   if(r.picks)r.activate(r.time<47?'backup':'rush')
   r.tick(.016)
   r.tick(1/60-.016)
  }
 }
 assert(r.berserk&&!r.perks.size&&!r.permaRush&&!r.extraTroops)
 return r.over==='won'
}

// Replay a simple lane controller at 60 fps with the same two substeps as the game.
// Only lane input, earned powers and mandatory mid-fight upgrades are used.
function challengeRun(n,j){
 let seed=laneRoutes[n]?22222:22222+j*821
 const random=Math.random
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 try{
  const r=new Run(n)
  r.startSquad(true)
  if(laneRoutes[n])return replayLanes(r,laneRoutes[n])
  const wide=r.five,ranged=wide&&!r.siege,late=ranged||(!wide&&n>=21)
  const interval=wide?6+j%8:late?8+j%5:8+j%6
  const front=late?.34+(j%7)*.045:.50+(j%5)*.074
  const goal=late?24+(j%7)*3:16+(j%7)*2
  for(let i=0;i<60*180&&!r.over;i++){
   if(i%interval===0){
    if(r.choosing)r.choosePerk(r.boss.phase===3?r.perk+'2':j%2?'gates':'weaker')
    // Save the late ranged-stage power for the Titan.
    if(r.picks&&(!ranged||r.time<34||r.time>56))r.activate(r.siege||r.time>(late?43:46)?'rush':'backup')
    let x=0,t=r.time
    if(r.siege){
     x=!r.respawn&&r.count<400?2:Math.round(r.boss.x)
     if(r.damageGates.some(g=>g.z>.84))x=0
    }else{
     let z=0
     for(const f of r.foes)if(Math.abs(f.x)<1)z=Math.max(f.z,z)
     const g=r.gates[0],w=r.weaponGate
     x=r.boss||z>front?0:r.count<goal?-1:!r.respawn?1:r.archers[0]?.x??-1
     if(!r.respawn&&r.count>(late?40:55)&&(!late||z<(ranged?.65:.64))&&t<60)x=1
     if(ranged&&r.respawn&&r.count>50&&z<.56&&!r.boss)x=-1
     if(w&&w.hp&&(!late||t>20)&&z<front+.05&&w.z>.04)x=w.x
     if(g&&g.n<g.limit&&g.z>(late?.1:.16)&&z<(late?.78+(j%4)*.06:front+.13))x=g.x
     if(w&&!w.hp&&w.z>.89)x=w.x
     if(g&&g.n>0&&g.z>(wide?.89:late?.9:.92))x=g.x
    }
    const safe=l=>Math.abs(l)<=r.extent&&!(r.attack?.p>.21&&r.attack.p<1&&r.attack.lanes.includes(l))
     &&!r.arrows.some(a=>a.target===l&&a.p>(r.siege?.25:wide?.70:.59))
     &&!r.foes.some(f=>f.aiming&&f.target===l&&f.fireAt-t<(wide?.32:.39))
    r.aim=[x,0,-1,1,2,-2].find(safe)??x
   }
   r.tick(.016)
   r.tick(1/60-.016)
  }
  assert(r.berserk&&!r.perks.size&&!r.permaRush&&!r.extraTroops)
  return r.over==='won'
 }finally{Math.random=random}
}

// Fixed seeds and input schedules for repeatable no-loadout clears.
const winningRuns=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 27, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 16, 2, 0, 0, 0, 13, 0, 0, 0, 9]
winningRuns.forEach((j,i)=>assert(challengeRun(i+1,j),'No-perk Berserk replay failed on Stage '+(i+1)))
console.log('Passed all 44 Berserk replays with no permanent perks or pre-stage boosts.')
}

// Stage 45 has a timed garrison, independent of the wave-based Guild towers.
for(const weapon of [null,'laser','minigun','shotgun'])for(const pierce of [false,true]){
 const r=new Run(45,0,()=>{},pierce?['pierce']:[])
 const t=r.towers[0]
 r.foes=[];r.x=r.boss.x=-1;r.weapon=weapon
 const ranger=r.archers[0]
 ranger.hp=1
 r.fire()
 assert(!r.archers.includes(ranger)&&t.hp===220)
 const afterRanger=r.boss.hp
 assert.equal(15000-afterRanger,weapon==='laser'?Math.round(r.shotDamage*1.15*(pierce?1.25:1)):0)
 r.fire()
 const hit=afterRanger-r.boss.hp
 assert(t.hp<220)
 assert.equal(hit,pierce||weapon==='laser'?220-t.hp:0)
 assert.equal(r.targets(-1)[0],t)
 t.hp=1
 r.fire()
 assert(t.friendly)
 const hp=r.boss.hp
 r.fire()
 assert(r.boss.hp<hp&&t.hp===0)
 if(weapon==='laser')assert.equal(hit,Math.round(r.shotDamage*1.15*(pierce?1.25:1)))
 r.x=2;r.count=100;r.boss.phase=2;r.robbery(2)
 assert.equal(r.count,78)
 r.fire()
 assert(r.cage.hp<450)
 assert.equal(r.lock<1000,pierce||weapon==='laser')
}
for(const hard of [true,false])for(const first of ['gates','weaker']){
 for(const last of ['takeover',first+'2']){
  const r=new Run(45)
  r.startSquad(hard);assert.equal(r.count,hard?20:24)
  r.strike([r.boss],99999)
  assert.equal(r.boss.hp,9000);assert(r.choosing)
  assert(r.choosePerk(first))
  r.count=200;r.robbery(-2)
  assert.equal(r.cage.n,30);r.rescue()
  assert.equal(r.count,200-Math.ceil((hard?18:14)*(first==='weaker'?.75:1)))
  r.strike([r.boss],99999)
  assert.equal(r.boss.hp,4500);assert(r.choosing)
  for(const removed of ['overload','weaker','gates',first==='gates'?'weaker2':'gates2']){
   assert(!r.choosePerk(removed)&&r.choosing&&!r.finalPick)
  }
  assert(r.choosePerk(last))
  if(last==='takeover')assert(!r.archers.length&&r.towers.every(t=>t.friendly))
  assert.equal(r.perk,first)
  r.count=200;r.robbery(2);assert.equal(r.cage.n,last==='weaker2'?20:40)
  const recovered=r.count+r.cage.n;assert(recovered<200)
  r.strike([r.boss],99999)
  assert.equal(r.over,'won');assert(!r.cage&&r.count===recovered)
 }
}
{
 const r=new Run(45)
 r.shot=r.spawner=r.nextAttack=999;r.foes=[];r.count=100
 r.strike(r.archers.slice(),1000)
 assert.equal(r.archers.length,1)
 r.strike(r.archers.slice(),1000)
 assert.equal(r.damageGates.length,0);assert.equal(r.marks,2)
 r.strike([r.towers[0]],220)
 step(r,6.95);assert.equal(r.archers.length,0)
 step(r,.1);assert.equal(r.archers.length,1)
 step(r,3);assert.deepEqual(r.towers.map(t=>r.rangerCount(t)),[1,1])
 assert(r.towers.every(t=>!t.friendly&&t.hp===220))
}
{
 const r=new Run(45)
 r.x=-2;r.outlawAttack()
 const shots=r.attack.shots
 assert.equal(shots[0].lane,-2)
 assert.deepEqual(shots.map(s=>Math.round(s.impact*100)),[130,156,182])
 assert.equal(new Set(shots.map(s=>s.lane)).size,3)
 r.x=0;r.outlawAttack()
 assert.deepEqual(r.attack.shots.map(s=>s.pct),[10,25,10])
 assert.equal(r.attack.shots[0].impact,1.125)
}
console.log('Passed Robbin’s targeting, attacks, tower timers, rescues and all four upgrade paths in both modes.')

// Robbin's shared reinforcements and independent towers fortify only when full. Capture always gets 10s.
{
 const r=new Run(45),[l,h]=r.towers
 const crew=t=>r.archers.filter(a=>a.x===t.x)
 const kill=t=>r.strike([crew(t)[0]],10000)
 for(let i=0;i<4;i++)r.towerTimers(5)
 assert.deepEqual([crew(l).length,crew(h).length,l.level],[3,2,1])
 r.towerTimers(5);kill(h)
 r.towerTimers(5)
 assert.deepEqual([l.level,l.resist,l.max,h.level],[2,15,270,1])
 r.towerTimers(5)
 assert.equal(h.level,1);assert.equal(crew(h).length,3)
 for(let i=0;i<6;i++)r.towerTimers(5)
 assert.deepEqual([l.level,l.resist,l.max,crew(l).length],[5,50,460,5])
 r.strike([r.boss],6000)
 assert.equal(l.level,5)
 r.choosePerk('gates')
 for(let i=0;i<10;i++)r.towerTimers(5)
 assert.equal(crew(l).length,5);assert.equal(crew(h).length,5)
 r.boss.x=r.x=-1;r.foes=[];r.perks.add('pierce')
 r.fire();assert.equal(r.boss.hp,9000)
 r.towerTimers(5);r.towerTimers(4.9)
 while(crew(l).length)kill(l)
 assert.equal(l.remaining,10)
 r.towerTimers(5);r.towerTimers(4.99);assert.equal(crew(l).length,0)
 r.strike([l],460);assert(l.friendly)
 r.towerTimers(5);r.towerTimers(2)
 assert(!l.friendly&&l.level===5&&crew(l).length===1)
 r.strike([r.boss],4500);r.choosePerk('takeover')
 assert(r.towers.every(t=>t.remaining===12))
 r.towerTimers(5);r.towerTimers(5);r.towerTimers(1.99)
 assert(r.archers.length===0&&r.towers.every(t=>t.friendly))
 r.towerTimers(.01);assert(r.archers.length===2&&r.towers.every(t=>!t.friendly))
 r.strike([crew(l)[0]],10000);r.strike([l],l.max)
 assert(l.remaining===12)
}
console.log('Passed independent Rangers, upgrade prevention, Diamond cap and protected capture timers.')

{
 const r=new Run(45),[left,right]=r.towers
 const kill=t=>r.strike([r.archers.find(a=>a.x===t.x)],999)
 const counts=()=>r.towers.map(t=>r.rangerCount(t))
 r.towerTimers(5);r.towerTimers(5)
 assert.deepEqual(counts(),[2,1])
 r.towerTimers(5);kill(right)
 assert.deepEqual(counts(),[2,1])
 assert.equal(r.nextGarrison(5),right)
 r.towerTimers(5);assert.deepEqual(counts(),[2,2])
 r.towerTimers(5);assert.deepEqual(counts(),[3,2])
 while(r.rangerCount(left))kill(left)
 while(r.rangerCount(right))kill(right)
 assert.equal(r.captureSeconds(left),10);assert.equal(r.captureSeconds(right),15)
 r.towerTimers(5);assert.deepEqual(counts(),[0,0])
 r.towerTimers(5);assert.deepEqual(counts(),[1,0])
 r.towerTimers(5);assert.deepEqual(counts(),[1,1])
 kill(left);r.strike([left],left.max)
 r.towerTimers(5);assert.deepEqual(counts(),[0,2])
 r.towerTimers(2);assert.deepEqual(counts(),[1,2])
 r.towerTimers(3);assert.deepEqual(counts(),[2,2])
}
console.log('Passed shared reinforcement routing, ties, capture protection and allied tower exclusion.')
for(const lane of [-1,1])for(const perk of [false,true]){
 const r=new Run(45,0,()=>{},perk?['pierce']:[])
 r.x=r.boss.x=lane;r.weapon='laser'
 const t=r.towers.find(t=>t.x===lane),guard=r.foes.find(f=>f.x===lane)
 guard.hp=1000
 r.ranger(t)
 for(const a of r.archers.filter(a=>a.x===lane)){
  a.hp=1
  r.fire()
  assert(t.hp===220)
 }
 const laser=Math.round(r.shotDamage*1.15)
 const pair=Math.round(r.shotDamage*1.15*(perk?1.25:1))
 assert.equal(guard.hp,1000-2*laser)
 r.fire()
 assert.equal(guard.hp,1000-3*laser)
 assert.equal(15000-r.boss.hp,3*pair)
 assert.equal(220-t.hp,pair)
 r.boss.hp=9001;t.hp=1;r.fire()
 assert(t.friendly&&r.choosing&&r.boss.hp===9000)
}
{
 const r=new Run(45),t=r.towers[0]
 for(let i=1;i<=12;i++){
  if(!r.rangerCount(t))r.ranger(t)
  r.strike([r.archers.find(a=>a.x===t.x)],999)
  assert.equal(r.damageGates.length,Math.floor(i/6))
  assert.equal(r.marks,i%6)
 }
 for(const phase of [1,2,3]){
  r.boss.phase=phase;r.attackIndex=0
  const types=[]
  for(let j=0;j<6;j++){
   r.outlawAttack()
   const {type,shots}=r.attack
   types.push(type)
   if(type==='burst'){
    assert.equal(shots[0].impact,[0,1.3,.9,.6][phase])
    assert(shots[2].warn<shots[0].impact-.42)
   }
  }
  if(phase===3)assert.equal(types.join(','),'sweep,rob,sweep,blast,sweep,burst')
 }
}
console.log('Passed paired Laser damage through troops, timed takeover, six-kill gates and rapid volleys.')
for(const phase of [2,3])for(const hard of [false,true]){
 const r=new Run(45)
 r.startSquad(hard);r.count=100;r.boss.phase=phase
 r.attackIndex=phase===2?0:1;r.outlawAttack()
 assert.equal(r.attack.type,'rob')
 assert.equal(r.attack.shots[0].impact,phase===2?1:.75)
 r.robbery(0)
 const damage=Math.ceil((phase===2?7:10)*(hard?1.25:1))
 assert.equal(r.cage.n,phase===2?15:20)
 assert.equal(r.cage.max,phase===2?450:600)
 assert.equal(r.count,100-damage-r.cage.n)
 r.rescue();assert.equal(r.count,100-damage)
 r.count=1;r.robbery(0);assert.equal(r.over,'lost')
}
{
 const events=[],r=new Run(45,0,key=>events.push(key)),[l,h]=r.towers
 r.fortify(l,3);r.fortify(h,5)
 r.strike([r.boss],6000)
 assert.equal(l.level,4);assert.equal(r.rangerCount(h),5)
 r.choosePerk('gates');r.breakTime=0;r.foes=[]
 r.boss.x=r.x=h.x;r.weapon='laser'
 const hp=r.boss.hp
 r.fire()
 assert.equal(r.boss.hp,hp-Math.round(r.shotDamage*1.15))
 assert(r.archers.filter(a=>a.x===h.x).every(a=>a.hp<a.max))
 while(r.rangerCount(h))r.strike([r.archers.find(a=>a.x===h.x)],9999)
 r.strike([h],460);r.strike([r.boss],4500)
 assert(h.friendly&&l.level===5)
 assert(r.choosePerk('gates2'))
 r.towerTimers(5);r.towerTimers(2)
 assert.equal(r.rangerCount(h),5)
 assert(events.includes('towerLost')&&events.includes('capture'))
}
console.log('Passed occupied Laser, phase fortification, timed reclaim and split theft damage.')
for(const pierce of [true,false])for(const lane of [-1,1]){
 const r=new Run(45,0,()=>{},pierce?['pierce']:[])
 const t=r.towers.find(t=>t.x===lane)
 r.foes=[];r.weapon='laser';r.x=r.boss.x=lane
 r.fortify(t,5);r.fillDiamond(t)
 const laser=Math.round(r.shotDamage*1.15*(pierce?1.25:1))
 r.fire()
 assert.equal(15000-r.boss.hp,laser)
 for(const f of r.archers.filter(f=>f.x===lane))assert.equal(f.max-f.hp,Math.floor(laser*.5))
 r.boss.x=0;r.fire()
 for(const f of r.archers.filter(f=>f.x===lane))assert.equal(f.max-f.hp,Math.floor((laser+Math.round(r.shotDamage*1.15))*.5))
}
for(const key of ['gates','weaker']){
 const r=new Run(45),titans=()=>r.foes.filter(f=>f.titan)
 r.strike([r.boss],6000);r.tick(2);assert.equal(titans().length,0)
 r.choosePerk(key);r.tick(.939);assert.equal(titans().length,0)
 r.tick(.001);assert.equal(titans().length,1)
 assert.equal(titans()[0].speed,r.titanSpeed)
 r.shot=r.nextAttack=r.spawner=999;r.count=999
 step(r,4.95);assert.equal(titans().length,1)
 step(r,.1);assert.equal(titans().length,2)
}
for(const phase of [2,3]){
 const log=[],r=new Run(45,0,(k,g)=>{if(k==='escaped'||k==='rescue')log.push(k)})
 r.boss.phase=phase;r.count=100;r.robbery(2)
 const g=r.cage
 assert(g.prison)
 r.shot=r.nextAttack=r.spawner=r.nextTitan=r.nextBard=999;r.foes=[];r.archers=[]
 r.towers.forEach(t=>t.remaining=999)
 const left=r.count
 step(r,g.life-1/60);assert(r.cage)
 step(r,1/60);assert(!r.cage);assert.equal(r.count,left)
 assert.deepEqual(log,['escaped'])
}
console.log('Passed occupied No Barriers damage, phase animation boundary and cage expiry.')
data.clear()
test=load()
test('unlock(45)')
for(let n=1;n<=45;n++){
 test('start('+n+');deploy();finishCinema();run.over="lost";changeMode("lost");openStages()')
 assert(test("mode==='map'&&previewSector===run.sector&&sectorPage===floor((run.sector-1)/15)"))
 test('leaveGrid()');assert.equal(test('mode'),'lost')
}
console.log('Passed stage selection from defeat in all three sectors.')

// Cyber City progression, including the Stage 60 unlock.
data.clear();test=load()
test('unlock(45);clearSector(45);beginShow();advanceShow(3);continueToken()')
assert(test('cardOpen(3)&&mapOpen(46)&&receipt.read&&showTime===2.5&&receipt.i===2'))
test('advanceShow(9);endShow(false);visitSector(3)')
assert(test('homePage()===3&&homeStage()===46&&perkTokens===1'))
test('for(let n=46;n<=59;n++)clearSector(n,true)')
assert(test('mapOpen(60)&&currentStage()===60&&sectorStats(3).cleared===14&&perkTokens===1'))
test=load()
assert(test('mapOpen(60)&&sectorStats(3).badges===14'))
function cityGuard(r,role){
 r.addGuard({hp:45,x:0,z:.2,speed:.17,cost:3,seed:12},role)
 return r.foes.at(-1)
}
{
 const r=isolated(48),h=cityGuard(r,'hack')
 r.shot=100
 step(r,2.4);assert.equal(h.z,.075);assert.equal(r.bars,4)
 assert(!r.targets(0).includes(h))
 r.strike([h],900);assert.equal(h.hp,h.max)
 r.lock=459;r.charge=3
 step(r,.2);assert.equal(r.shieldHP,350);assert(h.z>.075);assert.equal(r.bars,6);assert(r.targets(0).includes(h))
 r.x=1;r.fire();assert.equal(r.lock,459);assert(r.shieldHP<350)
 r.x=-1;r.fire();r.fire();const n=r.count
 r.strike([h],200);assert.equal(r.count,n+1);assert.equal(r.charge,1)
 assert(!r.hacker&&!r.shieldHP&&r.bars===4&&r.lock===459)
 const h2=cityGuard(r,'hack')
 r.respawn=7;step(r,2.6);assert.equal(r.shieldHP,0)
 r.strike([h2],200)
}
{
 const r=isolated(46),f=cityGuard(r,'split')
 r.strike([f],999)
 assert.equal(r.foes.length,2)
 for(const m of r.foes.slice())r.strike([m],999)
 assert.equal(r.foes.length,4)
 assert(r.foes.every(m=>m.gen===2&&r.laneOf(m)===0&&m.cost===1))
 r.strike(r.foes.slice(),999);assert.equal(r.foes.length,0)
 const pad=cityGuard(r,'heavy'),g=cityGuard(r,'grunt')
 r.shot=100;step(r,.7);g.z=.21;r.advance(.01)
 assert(Math.abs(g.z-.21-.01*.17*1.28)<1e-6)
 r.strike([pad],500);step(r,2.1);assert.equal(r.trails.length,0)
}
for(const stage of [50,55]){
 const r=isolated(stage)
 r.shot=r.flankTimer=500;r.count=100
 step(r,4.1);assert.equal(r.drones.length,1)
 assert.equal(new Set(r.drones[0].targets).size,2)
 step(r,1.6);assert.equal(r.count,90)
 const h=cityGuard(r,'hack')
 step(r,2.6);assert(r.shieldHP&&r.drones.length)
 r.strike(r.targets(-2),999)
 assert(r.cores.length===1&&r.targets(-2)[0].core)
 r.strike(r.targets(-2),180)
 assert(r.emp===3&&!r.shieldHP&&!r.drones.length&&!r.cores.length)
 const z=h.z
 step(r,.25);assert(Math.abs(h.z-z-.25*h.speed*.92)<1e-7)
 r.strike([cityGuard(r,'split')],999);assert.equal(r.foes.length,1)
 step(r,3);assert(h.z>z)
 step(r,3);assert.deepEqual(r.archers.map(a=>a.x).sort(),[-2,2,2])
}
for(let n=46;n<=59;n++){
 const r=new Run(n);r.shot=999;r.count=100000
 const waves=[]
 r.emit=k=>{if(k==='upload')waves.push(r.wave)}
 const roles=new Set()
 for(let j=0;j<57*60;j++){
  r.tick(1/60)
  for(const f of r.foes)if(f.role&&f.role!=='grunt')roles.add(f.role)
 }
 if(n<=48)assert.deepEqual([...roles],[['split'],['slip','split'],['hack','split','slip']][n-46])
 assert.deepEqual(waves,n<48?[]:[1,2,3,4]);assert(r.boss)
}
console.log('Passed Cyber City progression, hacking, split generations, pads, drone bombs, EMP and Hacker cadence.')
{
 const r=isolated(48),h=cityGuard(r,'hack')
 r.dropWeapon(1)
 const w=r.weaponGate,g={x:-1,z:.25,n:-2,limit:10,step:8,hits:5}
 r.gates=[g];w.hp-=17;w.z=.3;r.x=1
 r.cyberTick(2.51)
 assert.equal(w.firewall,Math.ceil(w.max/4))
 w.firewall=1
 const hp=w.hp,damage=r.shotDamage
 r.fire()
 assert.equal(w.hp,hp-damage+1)
 r.shieldWeapon();assert.equal(w.firewall,0)
 r.hitNumber(g,4);assert.equal(g.n,-2)
 const fresh={...g,n:2,hits:0}
 r.hitNumber(fresh,10);assert.equal(fresh.n,3);assert.equal(fresh.hits,0)
 r.dropWeapon(-1);assert(r.weaponGate.firewall)
 r.strike([h],999)
 assert.equal(r.weaponGate.firewall,0)
 assert.equal(g.n,-1);assert.equal(g.hits,1)
 r.weaponGate.hp=0;cityGuard(r,'hack');r.cyberTick(2.51)
 assert(!r.weaponGate.firewall)
}
{
 const r=isolated(50)
 r.shot=999;r.respawn=.05;cityGuard(r,'hack');r.cyberTick(2.51)
 step(r,.1);assert.equal(r.shieldHP,350)
 r.dropWeapon(1);assert(r.weaponGate.firewall)
 r.strike([r.archers[0]],999);r.strike([r.cores[0]],999)
 assert(r.emp&&!r.hacked&&!r.weaponGate.firewall&&!r.shieldHP)
}
console.log('Passed Hacker gate shield, overflow, respawn, number progress and EMP checks.')
for(const stage of [50,55]){
 const r=isolated(stage)
 const pod=r.archers[0].pod
 for(let i=2;i<=5;i++){
  r.wave=i;r.reinforce()
  assert.equal(r.archers.length,2*i)
  assert(r.droneInterval(i)<r.droneInterval(i-1))
 }
 r.reinforce();assert.equal(r.archers.length,10)
 r.strike([r.targets(-2)[0]],5000)
 assert(!r.cores.length&&r.targets(-2)[0].pod===pod)
 r.strike(r.targets(-2),10000)
 assert.equal(r.cores.length,1)
 assert.equal(r.archers.length,5)
 const before=cityGuard(r,'split')
 r.boss={z:.2}
 r.strike(r.targets(-2),180)
 const after=cityGuard(r,'split'),h=cityGuard(r,'hack')
 assert(h.speed>0&&!h.upload)
 r.advance(.1)
 assert(Math.abs(before.z-.2-.1*.92*before.speed)<1e-7)
 assert(Math.abs(after.z-.2-.1*after.speed)<1e-7)
 assert(Math.abs(r.boss.z-.2-.1*.071*.92)<1e-7)
}
console.log("Passed five-operator stacking, persistent launch clocks, single core and EMP target checks.")
for(const stage of [50,55]){
 const r=isolated(stage),[a,b]=r.archers
 assert.equal(r.boothSeconds(a),4);assert.equal(r.boothSeconds(b),8)
 a.pod.charge=b.pod.charge=.875
 assert.equal(r.boothSeconds(a),1);assert.equal(r.boothSeconds(b),3)
 r.strike([a],9999);r.time=11.5
 assert.equal(r.boothSeconds(r.cores[0]),2.5)
 r.emp=2;assert(r.boothSeconds(b)>2)
 r.time=14;r.normalTick(0);assert.equal(r.cores.length,0)
 r.time=56;r.normalTick(0);r.strike(r.targets(-2),99999)
 assert.equal(r.boothSeconds(r.cores[0]),Infinity)
}
console.log('Passed launch spacing, EMP expiry and final-wave booth timers.')
for(const stage of [50,55]){
 const r=isolated(stage)
 r.shot=999;r.dropWeapon(1)
 r.gates=[-4,3].map(n=>({x:-1,n,z:.1}))
 r.strike(r.targets(-2),999);r.strike(r.targets(-2),180)
 r.gates.push({x:1,n:4,z:.1})
 step(r,1)
 for(const g of r.gates.slice(0,2))assert(Math.abs(g.z-.1-.21*.92)<1e-6)
 assert(Math.abs(r.weaponGate.z-.21*.92)<1e-6)
 assert(Math.abs(r.gates[2].z-.31)<1e-6)
 r.dropWeapon(-1);step(r,.5)
 assert(Math.abs(r.weaponGate.z-.105)<1e-6)
 step(r,1.6)
 const z=r.gates[0].z;step(r,.25)
 assert(Math.abs(r.gates[0].z-z-.0525)<1e-6)
}
console.log('Passed EMP slowdown for present gates, fresh gates and expiry.')
// Cyber City finale. No attack may skip a choice or hide the boss.
{
 const r=isolated(60),b=r.boss
 assert.equal(b.hp,18400)
 r.pythonAttack('syntax');r.pythonTick(1.31)
 assert.equal(r.corrupt,3)
 const lock=r.lock;r.x=r.aim=2;r.fire()
 assert.equal(r.lock,lock)
 r.dropWeapon(2);r.weaponGate.z=.2
 const hp=r.weaponGate.hp;r.fire();assert(r.weaponGate.hp<hp)
 r.pythonAttack('fork')
 assert.deepEqual(r.attack.shots.map(s=>s.lane),[0,2])
 r.strike([b],99999);assert.equal(b.hp,11040);assert(r.choosing)
 r.choosePerk('gates');r.breakTime=0;r.pythonAttack('loop')
 assert.equal(r.attack.shots.length,9)
 r.strike([b],99999);assert.equal(b.hp,5520);assert(r.choosing)
 r.choosePerk('root');r.breakTime=0;r.pythonAttack('fatal')
 assert.equal(r.attack.shots.length,4)
 assert(!r.attack.shots.some(s=>s.lane===r.attack.safe))
 assert.equal(r.towers.filter(t=>t.friendly).length,1)
 r.towerFire(.01);assert.equal(b.hp,5460)
 r.strike([r.archers[0]],9999);assert.equal(r.cores.length,0)
 const t=r.towers.find(t=>t.mode==='claim')
 r.strike([t],220);assert(t.friendly&&t.remaining===7)
 r.pythonBooths(7);assert.equal(r.archers.length,2)
 assert(r.towers.every(t=>!t.friendly&&!t.capture))
}
{
 const r=isolated(60)
 for(const a of r.archers.slice())r.strike([a],9999)
 assert.equal(r.cores.length,2)
 r.boss.x=-1
 assert.deepEqual(r.targets(-1),[r.cores[0],r.boss])
 r.strike([r.cores[0]],180);assert.equal(r.emp,3)
 assert.deepEqual(r.targets(-1),[r.boss])
 r.strike([r.boss],100);assert.equal(r.boss.hp,18400-125)
 r.pythonBooths(5);assert.equal(r.cores.length,0)
 r.pythonBooths(3);assert.equal(r.archers.length,0)
 r.pythonBooths(2);assert.equal(r.archers.length,1)
 assert.equal(r.archers[0].x,-1)
 r.pythonBooths(5);assert.equal(r.archers.length,2)
}
data=new Map();test=load()
test('unlock(60);clearSector(60)')
assert(test('coins===300&&perkTokens===1&&caseCount()===2'))
test('clearSector(60)')
assert(test('perkTokens===1&&caseCount()===2'))
console.log('Passed Python attacks, upgrades, EMP, Root Access and campaign rewards.')
// Splits keep one logical lane, including both signed side lanes of the finale.
for(const stage of [46,50,60])for(const lane of stage===60?[-1,0,1]:[0]){
 const r=isolated(stage)
 r.addGuard({x:lane,z:.61,hp:80,speed:.18,cost:3,seed:5},'split')
 for(let gen=0;gen<2;gen++){
  for(const bot of r.foes.slice())r.strike([bot],99999)
  assert.equal(r.foes.length,2**(gen+1))
  for(const child of r.foes){
   assert.equal(child.x,lane)
   assert(Math.abs(child.spread)<.31)
   assert(r.targets(lane).includes(child))
   for(const other of [lane-1,lane+1])assert(!r.targets(other).includes(child))
  }
 }
}
for(const hard of [false,true]){
 const r=isolated(40);r.startSquad(hard);r.count=100
 r.boss={x:0,z:.91,hp:9999,max:9999,boss:true,cool:0}
 r.shot=100;r.advance(.01);assert.equal(r.count,72)
 const b=isolated(60);b.startSquad(hard);b.count=100
 const titan=b.spawnTitan();titan.z=.905;titan.cool=0
 b.shot=100;b.advance(.01);assert.equal(b.count,84)
 b.change(-10,0,1);assert.equal(b.count,hard?71:74)
}
console.log('Passed Splitbot lane inheritance and both kinds of Titan slam.')
{
 const r=isolated(60)
 assert.equal(r.reinforcementHP,1500)
 for(const a of r.archers.slice())r.strike([a],9999)
 r.strike([r.cores[0]],180)
 r.cyberTick(1)
 r.strike([r.cores[0]],180)
 assert.deepEqual(r.pulses,[2,3])
 assert(Math.abs(r.pythonSpeed-.3025)<1e-8)
 assert(Math.abs(r.impactSeconds(2)-3.845)<1e-8)
 const hp=r.boss.hp
 r.strike([r.boss],100);assert.equal(hp-r.boss.hp,150)
 r.damageTime=4;r.strike([r.boss],125);assert.equal(hp-r.boss.hp,325)
 r.cyberTick(2)
 assert.deepEqual(r.pulses,[1]);assert.equal(r.pythonSpeed,.55)
 r.damageTime=0;r.strike([r.boss],100);assert.equal(hp-r.boss.hp,450)
 r.cyberTick(1);assert.equal(r.pythonSpeed,1);assert.equal(r.emp,0)
 r.strike([r.boss],100);assert.equal(hp-r.boss.hp,550)
}
console.log('Passed independent EMP clocks, damage gate overlap, warning time and Python Titan HP.')
// A Pure mark requires the actual winning run, never an inferred old loadout.
data=new Map();test=load()
test('unlock(5);clearSector(5,true)')
assert(test('!pureWins.size&&berserkWins.has(5)'))
function tryPure(n,options=''){
 test('start('+n+',0,true);deploy();finishCinema();if(mode==="lesson")leaveLesson();'+options+';run.over="won";loop(last+16)')
}
tryPure(1,'run.permaRush=true')
tryPure(2,'run.extraTroops=5')
tryPure(3,'run.perks.add("sale")')
assert(test('!pureWins.size'))
tryPure(5,'run.rush=2;run.backup=3')
assert(test('pureWins.has(5)&&!newBadge&&newPure'))
tryPure(5)
assert(test('pureWins.size===1&&!newPure'))
test=load()
assert(test('pureWins.has(5)&&!rushMastered()'))
test('unlock(15);clearSector(15);beginShow();advanceShow(4);continueToken();advanceShow(8);endShow(false)')
assert(test('mode==="roadReport"&&reportIntro&&pureWins.has(5)'))
test('closeReport();unlock(60);clearSector(60);beginShow();advanceShow(4);continueToken();advanceShow(8);endShow(false)')
assert(test('mode==="roadReport"&&!reportIntro&&cardPage===3&&currentCard(3)'))
test('closeReport()')
for(let i=1;i<=60;i++)if(i!==2)tryPure(i)
assert(test('pureWins.size===59&&!rushMastered()&&roadStats().pct===99'))
tryPure(2)
assert(test('earnedRush&&rushMastered()&&roadStats().pct===100'))
test=load()
assert(test('pureWins.size===60&&rushMastered()'))
for(const n of [1,15,22,42,60]){
 test('start('+n+')')
 assert(test('!selection.rush&&rushPrice()===0'))
 assert(test('toggleBoost("rush");totalCost()===0&&selection.rush'))
 const balance=test('coins')
 test('deploy();finishCinema()')
 assert(test('run.permaRush&&coins==='+balance))
}
{
 const r=isolated(60)
 r.boss.phase=3;r.pythonAttack('fatal')
 assert(r.attack.shots.length===4&&r.attack.shots.every(h=>h.impact===1.5))
 assert.equal(r.impactSeconds(1.5),1.5)
 r.perk='weaker';assert.equal(r.impactSeconds(1.5),2)
}
console.log('Passed Pure Berserk qualification, replay, persistence, free Rush, campaign report and Fatal Error.')

// A Laser damages every occupant independently, even through a flank guard.
// Expiry, the next wave and a front-row kill must preserve back-row damage.
for(const n of [35,40])for(const hard of [false,true])for(const side of [-2,2]){
 const r=isolated(n)
 r.startSquad(hard)
 for(let i=2;i<=3;i++){r.wave=i;r.reinforce()}
 const t=r.towers.find(f=>f.x===side),crew=r.archers.filter(a=>a.x===side)
 assert.deepEqual([t.level,t.resist,t.max],[2,15,160])
 r.flank(side)
 r.x=r.aim=side;r.weapon='laser';r.weaponTime=.01
 const loss=Math.floor(Math.round(r.shotDamage*1.15)*.85)
 r.fire()
 assert(crew.every(f=>f.hp===f.max-loss))
 r.updateWeapons(.02);assert.equal(r.weapon,null)
 r.wave=4;r.reinforce()
 r.foes=[];r.fire()
 assert(crew[0].hp<crew[0].max-loss)
 assert(crew.slice(1).every(f=>f.hp===f.max-loss))
 r.weapon='laser';crew[0].hp=1;r.fire()
 assert(!r.archers.includes(crew[0]))
 assert(crew.slice(1).every(f=>f.hp<f.max-loss))
 assert.equal(t.hp,t.max)
 r.strike(r.targets(side),99999)
 const count=r.count
 r.strike([t],t.max);assert.equal(r.count,count+8)
 assert(!r.targets(side).length)
 r.time=55.99;r.shot=99;r.tick(.02)
 assert(!t.friendly);assert.equal(t.level,2);assert.equal(r.count,count+8)
}
console.log('Passed both Ranger lanes, Laser persistence, capture payout and wave rollover.')

for(let n=1;n<=60;n++){
 const r=new Run(n)
 r.startSquad(true)
 r.count=100
 r.change(-2,0,1)
 assert.equal(r.count,97)
 r.change(-1,0,1,true)
 r.change(-16,0,1,false,true)
 r.change(-2,0,1)
 assert.equal(r.count,78)
 for(let i=0;i<8;i++)r.change(-1,0,1)
 assert.equal(r.count,68)
}
console.log('Passed cumulative 1.25x damage across 60 stages with interleaved gates and Titan hits.')
// A wind-up belongs to the shooter. A projectile belongs to the battlefield.
for(const state of ['aim','flight','dodge']){
 const r=isolated(31);r.count=100;r.shot=999
 r.addGuard({x:0,z:.07,speed:.17,hp:40,cost:3,seed:0},'sap')
 const f=r.foes[0];f.aimAt=0
 step(r,state==='aim'?.5:.8)
 assert.equal(r.sapShots.length,state==='aim'?0:1)
 r.strike([f],999);assert(!r.foes.includes(f))
 if(state==='dodge')r.aim=1
 step(r,.75);assert.equal(r.count,state==='flight'?95:100)
 assert.equal(r.sap.length,state==='flight'?1:0);assert(!r.sapShots.length)
}
for(const n of [5,10,20,25,35,40,15,30,45]){
 const r=isolated(n);r.shot=999;r.count=100
 const a=r.archers[0];a.cool=0;r.volley=0;r.nextAttack=10
 r.tick(.02);assert(r.arrows.length,'launch '+n)
 r.strike([a],99999);assert(!r.archers.includes(a))
 step(r,r.arrowTime+.05);assert(r.count<100,'impact '+n)
}
for(const n of [50,55,60]){
 const r=isolated(n);r.shot=999;r.count=100
 const a=r.archers[0];a.pod.charge=1;r.droneGap=0;r.nextAttack=10
 r.cyberTick(.01);assert(r.drones.length)
 r.strike([a],99999);assert(!r.archers.includes(a))
 const before=r.count;r.cyberTick(1.25);assert.equal(r.count,before-Math.round(before*.1))
}
console.log('Passed live shots after shooter death, including boss support and drones.')
for(const n of [6,10])for(const perks of [[],['weapons']]){
 const r=new Run(n,0,()=>{},perks);r.enableMayhem();r.startSquad(false)
 step(r,3);assert(!r.time&&!r.foes.length&&!r.weapon)
 step(r,.6);assert.equal(r.weapon,'laser')
 for(const id of ['minigun','shotgun','mega']){
  r.dropWeapon(0);const g=r.weaponGate;assert.equal(g.weapon,id)
  g.hp=0;g.z=1;r.updateWeapons(.01)
  assert.equal(r.weaponTime,id==='mega'?4:perks.length?8:6)
  if(id==='mega'){
   r.mayhemTick(.5)
   const foes=[...r.foes];assert.equal(foes.length,r.extent===2?20:12)
   for(const f of foes)f.z+=.3; r.fire();assert(foes.every(f=>f.hp<f.max))
  }
  r.updateWeapons(9);assert.equal(r.weapon,'laser')
 }
}
console.log('Passed Laser Mayhem intro, both lane counts, piercing, duration and fallback.')
for(const n of [6,10])for(const weapon of ['shotgun','minigun']){
 const r=new Run(n);r.enableMayhem();r.startSquad(false);step(r,3.6)
 for(const lane of [0,r.extent,-r.extent]){
  r.x=lane;r.weapon=weapon;r.foes=[]
  for(let x=-r.extent;x<=r.extent;x++)for(const z of [.2,.5,.7])r.foes.push({x,z,hp:500,max:500})
  r.fire()
  for(const f of r.foes)assert.equal(f.hp<500,Math.abs(lane-f.x)<=(weapon==='shotgun'?1:0))
 }
 r.time=56;r.spawner=0;r.mayhemTick(.01)
 assert(r.boss&&r.foes.some(f=>f.heavy));r.mayhemTick(2.5)
 assert(r.foes.some(f=>f.role==='runner'))
}
console.log('Passed Rapid and Scatter penetration, edge lanes and Titan escorts.')
