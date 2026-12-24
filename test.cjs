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
 for(let i=0;i<60;i++){r.spawn(.1,2,1);r.fire()}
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
for(const s of [5,10,15,40]){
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
 assert.equal(t.archers.length,1);assert.equal(t.count,initial+3);assert.equal(t.count,t.peak)
 t.time=13.99;t.tick(.015);assert.equal(t.archers.length,3)
 assert.equal(t.archers.filter(a=>a.x===-2).length,1)
 const v=isolated(s),events=[]
 v.emit=(k,val)=>{if(k==='arrow'||k==='land')events.push([k,val,v.time])}
 v.count=200;v.shot=999;v.flankTimer=999
 step(v,4.2);assert.equal(v.count,150);assert.equal(events[1][0],'land')
 step(v,1);v.aim=1;step(v,1.2);assert.equal(v.count,150)
 assert(!events[3][1].hit)
 step(v,.6);assert(events[4][2]-events[0][2]<4.5)
}
// An empty flank never redirects regular shots to the center.
for(const sector of [5,10,15,40])for(const lane of [-2,2]){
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
 assert.equal(test('coins'),i*5+Math.floor(i/5)*25)
 assert.equal(test('lastWinCoins'),i%5===0?30:5)
 assert.equal(test('caseCount()'),Math.floor(i/5))
 assert.equal(test('award'),i%5===0)
}
test('clearSector(5)')
assert.equal(test('coins'),165)
assert.equal(test('lastWinCoins'),15)
test('clearSector(1)')
assert.equal(test('lastWinCoins'),3)
assert.equal(load()('coins'),168)
assert.equal(test('caseCount()'),3)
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
