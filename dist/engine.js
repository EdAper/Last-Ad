// One character per arriving row. Capital letters signal a second specialist.
const campaign=[
 null,
 ['First Steps','Build your squad and learn the gates.','.........'],
 ['Fast Track','Runners sprint past the front line.','r...r..r.'],
 ['The Call','Stop Summoners before they cast.','s...r.s..'],
 ['Ironclad','Heavies shield the soldiers behind them.','h...r.h.s'],
 ['Archer Isles','Dodge arrows from the two outer lanes.','r.h.s..r.'],
 ['Crossfire','Runners race ahead of mixed squads.','r.h..s.r.h..'],
 ['Double Dash','Pairs of Runners break formation.','R...h..R..s.'],
 ['Bodyguards','Heavies lead Summoners into battle.','hs...r..hs..'],
 ['The Swarm','Two Summoners call for reinforcements.','S....r.h..r.'],
 ['Twin Shores','Runners attack between archer volleys.','r..r..h.s...'],
 ['Steel Wall','Heavy pairs guard the center.','H....r.s..r.'],
 ['Quick Draw','Runner bursts follow each Summoner.','sR....h.sR....'],
 ['High Tide','Larger groups attack in short bursts.','r.h.s...rh..'],
 ['Last Stand','All three specialists march together.','T....r..T....'],
 ['Admiral Claw','Dodge mortars and charges on five lanes.'],
 ['Thin Ice','Shielded Runners sprint once exposed.','r...r....r..'],
 ['First Frost','Frost Walkers leave fast ice behind.','h....h...r..'],
 ['Cold Snap','Watch for shields on the ice.','hr...r..h...'],
 ['Snow Patrol','Summoners return behind shields.','rs...h..sr...'],
 ['Snowmen Outposts','Dodge snowballs to avoid Chill.','r..h.s...rh..'],
 ['Glacier Run','Two shields can break at once.','R....h.r....r...R...h..rs....r....R...h.r...R...'],
 ['Slipstream','Walkers speed up summoned troops.','hs....r...h.s...hs...r..hs....h.shs...rs...hs...'],
 ['Whiteout','Pairs of Walkers extend the ice.','r....H....sr...H..r.h.r..H...sr...H..s...hr...H.'],
 ['Cold Calling','Stop the twin Summoners early.','h.....S..r..hs...s...S....hr...rsh.s..S....hr.s.'],
 ['Polar Crossfire','Snowballs cover the shield rush.','hr....r...R...h..s...hr..R....h..s..R...hr...R..'],
 ['Flash Freeze','Break shields before the ice spreads.','r....hr...R...r.h.s.r.hR....rh....hr..R...hs..R.'],
 ['Deep Freeze','Summoners follow a frozen convoy.','h....s....s..hr..hs.H.s...rs..hr..hs...Hs...hr.s'],
 ['Shatterpoint','Shield pairs race across the ice.','r....hR...hr..R...hs.hR...r..hs.R.hr...hR...sR..'],
 ['Eye of the Storm','All three frost squads march together.','r.....T...hs..R...T..H.s...T...hr.T...hR...T..rs'],
 ['Sir Melts-a-Lot','Dodge the barrage. Survive three phases.'],
 ['Sticky Situation','Dodge amber shots to keep firing fast.','...p.....p....'],
 ['Battle of the Bands','Strike when the Bard starts walking.','.......p..........'],
 ['Back in Armor','Break the Heavy before the next shot.','...h..p.....h...'],
 ['Double Trouble','Watch for empowered sap shots.','....p...h.p.......'],
 ['Ranger Watchtowers','Defeat the Rangers and take their towers.','...p.......h...p...'],
 ['Wooden Wall','Bards rally a line of armored Heavies.','....h..p..h..p...Hp..h.p...H..p....Hp...h.p...H.'],
 ['Target Practice','Dodge paired shots between gates.','...P......h.p...P.....P...hp...p.h..P...h...P...'],
 ['Encore!','Catch the Bard before its second song.','....p..h...p..h..p..h.p...Hp....h.p...hP...hp...'],
 ['Heavy Metal','Heavy armor shields the band.','....h...ph...hp...H..Hp...h..hp..H..p...H.p..hp.'],
 ['Ranger Stronghold','Surviving Rangers fortify each tower.','...hp......p..h...p..h.p...Hp......hp...h..p..h.'],
 ['Sticky Fingers','Sap shots arrive in quick succession.','...p.p....hp...P..h..p.p...hP.....hP...p.p..hp..'],
 ['The Ambush','Heavies lead pairs of Sapshooters.','....h..P..hp...H.p..hP...h..hp.....Hp...hP...hp.'],
 ['Rhythm and Bruise','Stop the Bard behind the front line.','.....Hp..h.p...hP...H.p...hp..H..hP...H.p...Hp..'],
 ['Final Rehearsal','The whole Guild takes the bridge.','.....hP...Hp...h.p...hP...Hp...h.HP....h.p..HP..'],
 ["Robbin’ Hood","Capture towers. Break cages to rescue troops."],
 ['Divide and Conquer','Splitbots rebuild in smaller pairs.','..b.......b......'],
 ['Fast Track','Hoverboy leaves a speed trail.','..v......b.......v.....'],
 ['Access Denied','Stop the Hacker to restore every gate.','..........b......v.....'],
 ['System Overload','Pick off the bots riding the pads.','..b....v.....b....v....'],
 ['Drone Warfare','Clear operators and overload cores.','........v......b....'],
 ['Firewall','Hackers hide behind Splitbots.','..b..v......b......v....'],
 ['Multiplication','Clear pairs before they rebuild.','...b.b.......v....b......'],
 ['Turbo Trouble','Pad convoys accelerate together.','..v..b....v.v.........b...'],
 ['Code Red','Watch for a shielded rush.','...v....B.......b.....v....'],
 ['Drone Warfare II','Time an EMP to stop a bombing run.','.......b.....v..b.......'],
 ['Short Circuit','Cut through the escort first.','...b......v...b....v....'],
 ['Assembly Required','Paired bots split into a swarm.','.....v.....B.......b.......'],
 ['Maximum Overdrive','Clear the pads before the next rush.','...b.....v.......B.....v....'],
 ['Final Shift','Break the last line of defense.','...v......b...V........B.......'],
 ['Python.exe','Hit EMPs to slow Python and deal +25%.']
]
/* Lane coordinates are relative to center. z = 1 is the squad's line. */
const sapWarningTime=1,sapFirstHit=1.85,sapInterval=1.25,sapShotDamage=5
const weaponGateHP=(damage,arsenal)=>Math.ceil(22*damage*(arsenal?80:100)/100)
const laneHaste=1.28
const walkerRatio=.70,shardRatio=.85
class Run {
  constructor(sector=1,score=0,emit=()=>{},perks=[]){
    this.python=sector===60;this.cyber=sector>=46&&sector<=60
    if(this.cyber)Object.assign(this,{drones:[],cores:[],pulses:[],emp:0,shieldHP:0,hacker:null})
    this.guild=sector>=31&&sector<=45
    this.outlaw=sector===45
    this.sapShots=[];this.sap=[];this.bardWave=0;this.shotReady=0
    this.frozen=sector>=16&&sector<=30
    this.blizzard=sector===30
    this.chills=[];this.trails=[];this.breakTime=0
    this.perks=new Set(perks)
    const five=sector%5===0, count=7+Math.min(5,Math.floor(sector/2))+(five?2:0)
    Object.assign(this,{sector,score,emit,time:0,count,peak:count,kills:0,x:0,aim:0,wave:1,foes:[],gates:[],lockMax:1000,bars:4,damageTime:0,lock:1000,charge:0,respawn:0,shot:0,spawner:1.25,nextGate:4,seq:0,boss:null,over:'',
      five,extent:five?2:1,archers:[],arrows:[],permaRush:false,extraTroops:0,picks:0,backup:0,rush:0,volley:0,flankTimer:4})
    // The opening rush and the Titan have separate, bounded difficulty curves.
    const rank=sector-1
    this.scale=1+1.17*(1-Math.exp(-rank/8))
    // Ease new formations in before returning to the infinite curve.
    if(sector<=14)this.scale=Math.min(this.scale,1+.045*rank)
    if(this.frozen&&sector<30)this.scale=1.61+.014*(sector-16)
    this.titanHP=Math.round(4020+4150*(1-Math.exp(-rank/10)))
    if(this.guild)this.scale=1.72+.008*(sector-31)
    if(this.cyber)this.scale=1.65+.006*(sector-46)
    this.berserk=false;this.damageCredit=0
    this.weapon=null;this.weaponTime=0;this.weaponGate=null;this.weaponMisses=0
    this.drops=0;this.nextDrop=7;this.weaponOffset=(sector-1)%3
    this.bardAt=this.bardDelay(1)
    this.siege=sector%15===0
    if(this.siege){this.initSiege();return}
    // Tune the base encounter before the player selects a difficulty.
    if(five){
      this.count+=5;this.peak=this.count
      const guardScale=this.frozen ? .87 : this.guild ? .90 : this.cyber ? .96 : 1
      const titanScale=this.frozen ? .89 : this.guild ? .90 : sector===50 ? .96 : 1
      this.scale*=guardScale
      this.titanHP=Math.round(this.titanHP*titanScale)
    }
    for(let i=0;i<3;i++)this.spawn(.21-.115*i,i===0?2:3,1)
    this.towers=this.guild&&five?[-2,2].map(x=>({x,z:.29,level:1,capture:true})):[]
    if(five){
      this.reinforce()
      this.flank(-2);this.flank(2)
    }
  }
  initSiege(){
    this.count=this.peak=24
    this.titanHP=13500+Math.min(4500,(this.sector/15-1)*750)
    this.boss={boss:true,x:0,z:.15,hp:this.titanHP,max:this.titanHP,phase:1}
    this.dwell=2.5;this.patrol=0;this.attackIndex=0;this.nextAttack=5/1.5;this.attack=null
    this.guardRow=0;this.marks=0;this.damageGates=[];this.nextArcher=5;this.archerIndex=0
    this.spawner=2.15;this.volley=3;this.choosing=false;this.perk=null
    if(this.python)return this.bootPython()
    this.siegeGuards()
    if(this.outlaw){
      this.towers=[-1,1].map(x=>({x,z:.32,level:1,resist:0,max:220,capture:true}))
      for(const t of this.towers)this.ranger(t)
      this.nextRanger=10
    }else this.siegeArcher()
  }
  bootPython(){
    this.boss.max=this.boss.hp=this.titanHP=18400
    this.boss.z=.14
    this.towers=[-1,1].map(x=>({x,z:.334,level:1,remaining:0,mode:'crew',max:220}))
    this.nextRanger=10;this.droneGap=0;this.nextHack=8;this.corrupt=0;this.fatalAt=0
    for(const t of this.towers)this.operator(t)
    this.siegeGuards()
  }
  operator(t){
    const crew=this.archers.filter(a=>a.x===t.x)
    if(crew.length>=this.boss.phase)return
    this.cores=this.cores.filter(a=>a.x!==t.x)
    const hp=this.archerHP,pod=crew[0]?.pod||{charge:t.x<0?.5:0}
    Object.assign(t,{mode:'crew',capture:false,friendly:false,remaining:0,tracer:null})
    this.archers.push({station:true,archer:true,x:t.x,z:t.z,hp,max:hp,pod})
  }
  emptyBooth(x){
    const t=this.towers.find(t=>t.x===x)
    t.remaining=5
    if(this.finalPick==='root'){
      t.mode='claim';t.hp=t.max=220;t.capture=true
    }else{
      t.mode='core'
      this.cores.push({x,z:t.z,hp:180,max:180,core:true,exposedAt:this.time})
      this.emit('expose',t)
    }
  }
  rootAccess(){
    // Take the most heavily defended booth first. No KO credit for a takeover.
    const t=this.towers.reduce((a,b)=>this.rangerCount(b)>this.rangerCount(a)?b:a)
    this.archers=this.archers.filter(a=>a.x!==t.x)
    this.cores=[]
    this.takeTower(t)
    for(const u of this.towers)if(t!==u&&u.mode==='core')this.emptyBooth(u.x)
  }
  pythonBooths(dt){
    this.nextRanger-=dt
    const returning=[]
    for(const t of this.towers){
      if(t.mode==='crew'||t.mode==='open')continue
      t.remaining=Math.max(0,t.remaining-dt)
      if(t.remaining<=1e-8){
        if(t.friendly)returning.push(t)
        else{
          this.cores=this.cores.filter(c=>c.x!==t.x)
          t.mode='open';t.capture=false;t.remaining=0
        }
      }
    }
    if(this.nextRanger<=1e-8){
      const t=this.nextGarrison()
      if(t)this.operator(t)
      this.nextRanger+=this.rangerInterval
    }
    for(const t of returning){
      if(t.friendly)this.emit('towerLost',t)
      this.operator(t)
    }
    this.towerFire(dt)
  }
  pythonPhase(){
    const b=this.boss
    if(b.phase>=3||b.hp>b.max*(b.phase===1?.6:.3))return
    b.phase++;this.choosing=true;this.attack=null;this.attackIndex=0
    this.nextTitan=b.phase===2?2:Math.min(this.nextTitan,13)
    this.nextHack=Math.max(this.nextHack,4)
    this.emit('halfway')
  }
  pythonAttack(force){
    const p=this.boss.phase,q=this.pacePhase,idx=this.attackIndex++
    const lane=Math.round(this.x),lanes=[-2,-1,0,1,2]
    const cycle=p===1?['syntax','fork']:p===2?['loop','fork','syntax']:['fatal','syntax','loop','fork']
    let type=force||cycle[idx%cycle.length]
    if(type==='fatal'&&this.time<this.fatalAt)type='fork'
    const a=this.attack={type,age:0,shots:[],hits:0,from:this.boss.x}
    const shot=(x,warn,impact,pct)=>a.shots.push({lane:x,warn,impact,pct})
    if(type==='syntax'){
      lanes.splice(lane+2,1)
      for(let i=0;i<3;i++)shot(i?lanes.splice(Math.floor(Math.random()*lanes.length),1)[0]:lane,i*[0,.2,.15,.12][q],[0,1.3,1.05,.85][q]+i*[0,.25,.2,.15][q],12)
    }else if(type==='fork'){
      // A single orb splits at the fork. Stepping into its stem is safe.
      a.middle=lane===0?(Math.random()<.5?-1:1):lane-Math.sign(lane)
      for(const x of [a.middle-1,a.middle+1])shot(x,0,[0,1.6,1.35,1.1][q],22)
    }else if(type==='loop'){
      const dir=Math.random()<.5?1:-1
      for(let i=0;i<9;i++){
        const at=(q===3?.9:1.2)+i*(q===3?.32:.4)
        shot(dir*(2-Math.abs(i-4)),i?at-(q===3?.64:.8):0,at,10)
      }
    }else{
      this.fatalAt=this.time+15
      a.safe=lanes.filter(x=>x!==lane)[Math.floor(Math.random()*4)]
      for(const x of lanes)if(x!==a.safe)shot(x,0,1.5,35)
    }
    this.emit('pyWarn',type)
  }
  get pythonSpeed(){return .55**this.pulses.length}
  // Convert attack-clock seconds to wall time, crossing each pulse expiry.
  impactSeconds(left){
    let work=Math.max(0,left)*this.warningScale,elapsed=0
    for(let i=0;i<this.pulses.length;i++){
      const rate=.55**(this.pulses.length-i),span=this.pulses[i]-elapsed
      if(work<=span*rate)return elapsed+work/rate
      work-=span*rate;elapsed+=span
    }
    return elapsed+work
  }
  pulseSlow(unit){
    if(!(unit.empUntil>this.time))return 1
    return this.python&&unit.firstPulseUntil>this.time?.92*.92:.92
  }
  pythonTick(dt){
    const b=this.boss,p=b.phase,q=this.pacePhase
    this.corrupt=Math.max(0,this.corrupt-dt)
    this.droneGap=Math.max(0,this.droneGap-dt)
    this.pythonBooths(dt)
    if(this.over||this.choosing)return
    const move=dt*this.pythonSpeed,tempo=move/this.warningScale
    const dest=[0,-1,0,1,-1,1][this.patrol%6],dx=dest-b.x
    b.x+=Math.sign(dx)*Math.min(Math.abs(dx),2.2*move*[0,1,1.2,1.45][q])
    if(b.x===dest&&(this.dwell-=move)<=0){this.dwell=2.4/[0,1,1.2,1.45][q];this.patrol++}
    if(!this.attack&&(this.nextAttack-=tempo)<=0&&!this.drones.some(d=>d.age<1.55))this.pythonAttack()
    const a=this.attack
    if(a){
      a.age+=tempo
      for(const h of a.shots){
        if(!h.fired&&a.age>=h.impact-.34){h.fired=true;this.emit('pyFire',a.type)}
        if(h.done||a.age<h.impact)continue
        h.done=true
        if(h.lane===Math.round(this.x)&&a.hits<3){
          a.hits++
          if(a.type==='syntax')this.corrupt=this.finalPick==='weaker2'?1.5:3
          this.change(-Math.ceil(this.count*h.pct/100),h.lane,1)
          if(this.over)return
        }
      }
      if(a.age>=a.shots.at(-1).impact+.18){this.attack=null;this.nextAttack=[0,4.5,3.5,2.5][q]}
    }
    const busy=a&&(a.type==='fatal'||a.type==='loop')
    if((this.spawner-=dt)<=0){this.siegeGuards();this.spawner=[0,3.1,2.85,2.6][p]}
    if((this.nextHack-=dt)<=0&&!this.hacker&&!busy&&!this.emp){
      this.addGuard({x:0,z:.1,hp:60,speed:.105,cost:3,seed:this.seq++},'hack')
      this.nextHack=[0,19,16,14][p]
    }
    if(p>1&&(this.nextTitan-=dt)<=0&&!busy&&!this.foes.some(f=>f.titan)){
      this.spawnTitan();this.nextTitan=q===3?13:16
    }
    this.cyberTick(dt)
    for(const g of this.damageGates)if((g.z+=dt*.15)>=1){
      const caught=Math.round(this.x)===0
      if(caught)this.damageTime=4
      this.emit('arrival',{damage:true,x:0,caught})
    }
    this.damageGates=this.damageGates.filter(g=>g.z<1)
  }
  get pacePhase(){return this.finalPick==='weaker2'?2:this.boss.phase}
  get enemySpeed(){return this.boss.phase>=2?1.12:1}
  get archerHP(){return this.boss.phase>=2?200:150}
  siegeGuards(){
    const row=this.guardRow++
    for(const x of [-1,0,1]){
      const hp=48+8*this.boss.phase
      if(this.python){
        const z=x===0?.35:.49,duo=this.boss.phase>1&&row%4===3
        const special=(row%2&&x===row%3-1)?(row%4===1?'split':'heavy'):duo&&x===(row+1)%3-1?'split':null
        this.addGuard({x,z,seed:this.seq++,hp,speed:.083*this.enemySpeed*(1-z)/.64,cost:3},special)
        continue
      }
      const role=row%2&&x===(Math.floor(row/2)+Math.floor(row/6)+this.sector/15)%3-1
        ?(this.outlaw?['heavy','sap']:['runner','heavy','summoner'])[Math.floor(row/2)%(this.outlaw?2:3)]:null
      // Give flank troops a clear silhouette while preserving travel time.
      const z=this.outlaw&&x!==0 ? .51 : .36
      this.addGuard({x,z,seed:this.seq++,hp,speed:.091*this.enemySpeed*((1-z)/.64),cost:3},role)
    }
  }
  towerCap(t){return this.python?this.boss.phase:t.level===5?5:3}
  fortify(t,level){
    if(level<=t.level)return
    t.level=level
    t.resist=[0,0,15,30,40,50][level]
    const hp=[0,220,270,330,390,460][level]
    t.hp=Math.ceil(t.hp*hp/t.max);t.max=hp
    this.emit('fortify',t)
  }
  get rangerInterval(){return 5}
  rangerCount(t){return this.archers.filter(a=>a.x===t.x).length}
  // Forecast the next eligible tower at the shared tick. Left wins ties.
  nextGarrison(inSeconds=0){
    let target=null,least=Infinity
    for(const t of this.towers){
      const n=this.rangerCount(t)
      if(t.friendly||n>=this.towerCap(t)||(!n&&t.remaining>inSeconds+1e-8))continue
      if(n<least){target=t;least=n}
    }
    return target
  }
  captureSeconds(t){
    if(t.friendly)return t.remaining
    // Round protection up to the next shared slot. Only the other empty
    // tower can tie for that slot, and it wins the tie only on the left.
    const slot=u=>Math.max(0,Math.ceil((u.remaining-this.nextRanger-1e-8)/this.rangerInterval))
    const left=this.towers[0]
    const tie=t!==left&&!left.friendly&&!this.rangerCount(left)&&slot(left)===slot(t)
    return this.nextRanger+(slot(t)+Number(tie))*this.rangerInterval
  }
  towerTimers(dt){
    this.nextRanger-=dt
    const reclaim=[]
    for(const t of this.towers){
      const n=this.rangerCount(t)
      if(n&&n<this.towerCap(t))continue
      t.remaining=Math.max(0,t.remaining-dt)
      if(t.remaining>1e-8)continue
      if(t.friendly)reclaim.push(t)
      else if(n){
        if(t.level<5)this.fortify(t,t.level+1)
        t.remaining=10
      }
    }
    if(this.nextRanger<=1e-8){
      const target=this.nextGarrison()
      if(target)this.ranger(target)
      this.nextRanger+=this.rangerInterval
    }
    // A returning tower starts with one Ranger, even on a reinforcement tick.
    for(const t of reclaim){
      this.emit('towerLost',t)
      this.ranger(t)
      if(t.refillOnReturn){this.fillDiamond(t);t.refillOnReturn=false}
    }
  }
  fillDiamond(t){
    while(this.rangerCount(t)<this.towerCap(t))this.ranger(t)
  }
  ranger(t){
    const hp=this.archerHP
    t.remaining=10;t.friendly=false;t.hp=t.max;t.tracer=null
    this.archers.push({x:t.x,z:t.z,tower:true,archer:true,seed:this.seq++,hp,max:hp,cool:t.x<0?2:3})
  }
  get captureDuration(){return this.finalPick==='takeover'?12:7}
  get marksNeeded(){return this.outlaw||this.python?6:3}
  takeTower(t){
    if(this.python){t.mode='ally';t.capture=false;t.tracer=null}
    t.hp=0;t.friendly=true;t.remaining=this.captureDuration;t.cool=0
    this.emit('capture',t)
  }
  outlawPhase(){
    const b=this.boss
    if(b.phase===3||b.hp>b.max*(b.phase===1?.6:.3))return
    b.phase++
    this.choosing=true;this.attack=null;this.attackIndex=0
    for(const f of this.foes)if(f.role==='sap'&&!f.launched){f.aiming=false;f.aimAt=this.time+1}
    if(b.phase===2){this.nextTitan=5;this.nextBard=6}
    for(const t of this.towers){
      if(t.level<5)this.fortify(t,t.level+1)
      else if(t.friendly)t.refillOnReturn=true
      else this.fillDiamond(t)
    }
    this.emit('halfway')
  }
  robbery(lane){
    if(this.cage)return
    // Both losses use the original squad. Only direct damage goes through
    // the difficulty multiplier and normal damage resistance.
    const final=this.boss.phase===3,before=this.count
    const stolen=Math.ceil(before*(final?20:15)/(this.finalPick==='weaker2'?200:100))
    this.change(-Math.ceil(before*(final?10:7)/100),lane,1)
    if(this.over)return
    const n=Math.min(this.count-1,stolen)
    if(!n)return
    const x=this.weaponGate?-this.weaponGate.x:lane<0?-2:2
    const hp=final?600:450
    this.cage={prison:true,x,z:.18,hp,max:hp,n,life:final?6:7,age:0,from:lane}
    this.count-=n;this.emit('stolen',{x:lane,n})
  }
  rescue(){
    const g=this.cage
    this.cage=null;this.change(g.n,g.x,g.z);this.emit('rescue',g)
  }
  outlawAttack(){
    const phase=this.boss.phase,i=phase-1,s=this.warningScale
    const order=[['burst','blast'],['rob','burst','blast'],['sweep','rob','sweep','blast','sweep','burst']][i]
    let type=order[this.attackIndex++%order.length]
    if(type==='rob'&&this.cage)type='burst'
    const aim=Math.round(this.x),pool=[-2,-1,0,1,2],shots=[]
    const add=(lane,warn,impact,pct)=>shots.push({lane,warn:warn*s,impact:impact*s,pct})
    if(type==='burst'){
      pool.splice(aim+2,1)
      for(let j=0;j<3;j++)add(j?pool.splice(Math.floor(Math.random()*pool.length),1)[0]:aim,
        j*[.22,.14,.075][this.pacePhase-1],[1.3,.9,.6][this.pacePhase-1]+j*[.26,.21,.18][this.pacePhase-1],15)
    }else if(type==='blast'){
      for(const x of pool)if(Math.abs(x-aim)<=1)add(x,0,this.chargeWarning,x===aim?25:10)
    }else if(type==='rob')add(aim,0,this.pacePhase===3?.75:1,0)
    else{
      if(Math.random()<.5)pool.reverse()
      pool.forEach((x,j)=>add(x,Math.max(0,.31*j-.31),1.0+.31*j,8))
    }
    this.attack={type,shots,age:0,aim}
  }
  outlawTick(dt){
    const b=this.boss,lane=Math.round(this.x),speed=[0,1.08,1.34,1.65][this.pacePhase]
    if(this.cage){
      const g=this.cage
      g.age+=dt;g.z=.18+.82*g.age/g.life
      if(g.age+1e-8>=g.life){g.z=1;this.cage=null;this.emit('escaped',g)}
    }
    if((this.spawner-=dt)<=0){this.siegeGuards();this.spawner=2.65-.23*Math.min(2,b.phase)}
    if(b.phase>1){
      if((this.nextTitan-=dt)<=0){this.spawnTitan();this.nextTitan+=5}
      if((this.nextBard-=dt)<=0&&!this.foes.some(f=>f.role==='bard')){
        this.addGuard({x:this.patrol%2?1:-1,hp:64,cost:3,seed:this.seq++},'bard')
        this.nextBard=23
      }
    }
    this.towerTimers(dt)
    this.towerFire(dt)
    if(this.over||this.choosing)return
    const target=[0,-1,1,0,1,-1][this.patrol%6],dx=target-b.x
    b.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*2.4*speed)
    if(b.x===target&&(this.dwell-=dt)<=0){this.patrol++;this.dwell=2.15/speed}
    this.nextAttack-=dt
    const firing=()=>this.sapShots.length||this.foes.some(f=>f.aiming)
    if(!this.attack&&this.nextAttack<=0&&!this.arrows.length&&!firing())this.outlawAttack()
    const a=this.attack
    if(a){
      a.age+=dt
      for(const [j,h] of a.shots.entries()){
        if(!h.warned&&a.age>=h.warn){
          h.warned=true
          if(a.type!=='blast'||h.pct===25)this.emit('drawBow',j)
        }
        if(!h.fired&&a.age>=h.impact-.42){
          h.fired=true;h.from=b.x
          if(a.type!=='blast'||h.pct===25)this.emit('loose',j)
        }
        if(!h.done&&a.age>=h.impact){
          h.done=true
          if(h.lane===lane){
            if(a.type==='rob')this.robbery(lane)
            else this.change(-Math.ceil(this.count*h.pct/100),lane,1)
          }
          if(a.type==='blast'&&h.pct===25)this.emit('detonate')
          if(this.over)return
        }
      }
      if(a.age>=a.shots.at(-1).impact+.19){
        this.attack=null
        // Leave a support shot window on alternate final-phase attacks.
        const gap=this.pacePhase===3?(a.type==='sweep'?1.16:.57):this.pacePhase===2?1.36:1.88
        this.nextAttack=gap*this.warningScale
      }
    }
    // Reserve the warning window for the boss. Alternate ranged support in the gaps.
    const elapsed=this.towerSong?dt*1.25:dt
    this.volley-=elapsed
    for(const r of this.archers)r.cool-=elapsed
    const ready=this.archers.filter(r=>r.cool<=0).sort((a,b)=>a.cool-b.cool)[0]
    const sapDue=this.foes.some(f=>f.role==='sap'&&f.aimAt<=this.time)
    if(ready&&(!sapDue||!this.lastRanger)&&!a&&!firing()&&!this.arrows.length&&this.volley<=0&&this.nextAttack>this.arrowTime){
      const arrow={from:ready.x,z:ready.z,target:lane,p:0}
      this.arrows.push(arrow);this.emit('arrow',arrow)
      ready.cool=4;this.volley=2.8;this.lastRanger=true
    }
    this.guildTick()
    if(this.over)return
    this.resolveArrows(dt,lane)
  }
  get chargeWarning(){return 1.125*(this.pacePhase===3?.83:1)}
  siegeArcher(){
    for(let i=0;i<3;i++){
      const x=[0,-1,1][this.archerIndex++%3]
      if(this.archers.some(a=>a.x===x))continue
      const hp=this.archerHP
      this.archers.push({x,z:.294,archer:true,hp,max:hp,seed:this.seq++,cool:this.boss.phase>=2?2:3})
      break
    }
  }
  get titanSpeed(){
    const factor=this.finalPick==='weaker2'?0.75:this.perk==='weaker'?5/6:1
    return this.enemySpeed*.044*factor*(this.python?(.905-.34)/(.905-.225):1)
  }
  get reinforcementHP(){
    const hp=this.python?1500:this.outlaw?1125:Math.round(this.boss.max*.10)
    return this.finalPick==='weaker2'?Math.round(hp*.9):hp
  }
  spawnTitan(){
    const hp=this.reinforcementHP
    const titan={x:0,z:this.python?.34:.225,titan:true,hp,max:hp,speed:this.titanSpeed,cool:.8,seed:0}
    this.foes.push(titan)
    return titan
  }
  phaseBreak(){
    if(this.python)return this.pythonPhase()
    if(this.outlaw)return this.outlawPhase()
    const b=this.boss
    if(this.blizzard&&b.phase===2&&b.hp<=Math.floor(b.max/4)){
      b.phase=3;this.choosing=true;this.emit('halfway')
    }else if(b.phase===1&&2*b.hp<=b.max){
      b.phase=2
      for(const f of this.foes){f.speed*=this.enemySpeed;if(f.calls)f.minionSpeed*=this.enemySpeed}
      for(const a of this.archers){
        a.hp=Math.ceil(a.hp*this.archerHP/a.max)
        a.max=this.archerHP
        a.cool*=2/3
      }
      this.volley*=2/3
      this.nextAttack/=1.5
      this.choosing=true
      this.escort=this.spawnTitan()
      // Restart the reinforcement clock with a Titan, then alternate every 2.5s.
      this.nextArcher=2.5
      this.nextTitan=5
      this.emit('halfway')
    }
  }
  shedLayer(){
    this.breakTime=this.python?1.65:.94
    this.attack=null;this.nextAttack=this.python&&this.boss.phase===3?0:.55;this.volley=1
    this.emit('crack')
  }
  // Endless Mode idea: try four choices at a milestone — the upgraded pick,
  // Hostile Takeover, Grab & Go and the unchosen initial upgrade.
  get finalAbility(){return this.python?'root':this.outlaw?'takeover':'overload'}
  choosePerk(key){
    if(this.choosing&&(this.blizzard||this.outlaw||this.python)&&this.boss.phase===3){
      if(key!==this.finalAbility&&key!==this.perk+'2')return false
      this.finalPick=key;this.choosing=false
      if(key==='root')this.rootAccess()
      if(key==='takeover'){
        this.archers=[]
        for(const t of this.towers)this.takeTower(t)
      }
      if(key==='weaker2'){
        for(const f of this.foes)if(f.titan){
          f.speed=this.titanSpeed
          f.hp=Math.max(1,Math.round(f.hp*this.reinforcementHP/f.max))
          f.max=this.reinforcementHP
        }
      }
      if(key==='gates2'){
        this.lockMax=250;this.bars=this.hacked?6:1;this.charge/=2;this.lock=Math.ceil(this.lock/2)
        if(this.respawn>0){
          this.respawn=Math.max(0,this.respawn-5)
          if(!this.respawn)this.lock=this.lockMax
        }
      }
      if(key==='overload'){
        // A gate already on the road counts as the first free delivery.
        if(this.weaponGate){
          this.weaponGate.hp=0
          this.nextDrop=this.time+16
        }else this.nextDrop=this.time
      }
      this.shedLayer()
      return true
    }
    if(!this.choosing||!['gates','weaker'].includes(key))return false
    if(this.blizzard||this.outlaw||this.python)this.shedLayer()
    this.perk=key
    this.choosing=false
    if(key==='gates'){
      this.lockMax=500;this.bars=this.hacked?6:2
      // Keep the fraction already earned on each gate.
      this.charge/=2
      this.lock=Math.ceil(this.lock/2)
    }else{
      for(const f of this.foes)if(f.titan)f.speed=this.titanSpeed
      this.rounding=0
      if(this.attack)this.attack.duration*=this.warningScale
    }
    return true
  }
  get warningScale(){return this.perk==='weaker'?4/3:1}
  planAttack(){
    const b=this.boss,i=this.attackIndex++,ram=i%3===2
    const hail=this.blizzard&&b.phase>=2&&i%3===1
    const width= Math.min(3,b.phase+1)
    const aim=Math.round(this.x)
    let lanes,center
    if(ram){
      const start=Math.max(-2,Math.min(3-width,aim-(width===2?i%2:Math.floor(width/2))))
      lanes=Array.from({length:width},(_,j)=>start+j)
      center=start+(width-1)/2
    }else{
      // Keep the aimed lane, then sample distinct targets without replacement.
      const pool=[-2,-1,0,1,2].filter(x=>x!==aim)
      lanes=[aim]
      while(lanes.length<width)lanes.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
      lanes.sort((a,b)=>a-b)
      center=aim
    }
    this.attack={ram,hail,lanes,center,origin:b.x,p:0,duration:(ram?this.chargeWarning:.975*(this.pacePhase===3?.83:1))*this.warningScale}
    this.emit(this.blizzard?'snowshot':ram?'charge':'mortar',this.attack)
  }
  get arrowTime(){
    const base=.975*this.warningScale
    return this.siege&&this.boss.phase>=2?base*.8:base
  }
  siegeTick(dt){
    const b=this.boss,lane=Math.round(this.x)
    const route=[0,-1,1,0,1,-1]
    const target=route[this.patrol%route.length]
    if((this.spawner-=dt)<=0){this.siegeGuards();this.spawner=2.65-.23*Math.min(2,b.phase)}
    if((this.nextArcher-=dt)<=1e-8){this.siegeArcher();this.nextArcher+=5.8-.4*Math.min(2,b.phase)}
    if(b.phase>=2&&(this.nextTitan-=dt)<=1e-8){
      this.spawnTitan()
      this.nextTitan+=5
    }
    this.nextAttack-=dt
    this.volley-=dt
    const gateSoon=this.damageGates.some(g=>g.z>.52)
    if(!this.attack&&this.nextAttack<=0&&(b.phase>=2||!this.arrows.length)&&!gateSoon)this.planAttack()
    const a=this.attack
    const clamp=t=>Math.max(0,Math.min(1,t))
    const smooth=t=>clamp(t)**2*(3-2*clamp(t))
    if(a){
      a.p+=dt/a.duration
      if(a.ram&&!this.blizzard){
        const retreat=smooth((a.p-1)/.32)
        b.x=a.origin+(Math.max(-1,Math.min(1,a.center))-a.origin)*smooth(a.p*2)*(1-retreat)
        b.z=.15+.79*smooth((a.p-.72)/.28)*(1-retreat)
      }
      if(!a.hit&&a.p>=1){
        a.hit=true
        const hit=a.lanes.includes(lane)
        this.emit('land',{x:hit?lane:a.center,hit,clear:true})
        if(hit){
          if(a.hail)this.chill()
          this.change(-Math.ceil(this.count*(a.hail?.12:a.ram?.48:.30)),lane,1)
        }
        if(this.over)return
      }
      if(a.p>=(a.ram?1.32:1.1)){
        if(a.ram)b.x=a.origin
        b.z=.15;this.attack=null
        // Increase start-to-start rate, preserving the original wind-up and retreat.
        const active=a.duration*(a.ram?1.32:1.1)
        const rate=this.pacePhase===3?2.72:b.phase>=2?2.25:1.5
        this.nextAttack=Math.max(.32,(4.9-.55*this.pacePhase+active)/rate-active)
      }
    }
    // Allow strafing during phase-two mortar flight; the shells keep their launch origin.
    if(!a||(b.phase>=2&&!a.ram)){
      const dx=target-b.x
      b.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*2.4*this.enemySpeed)
      if(b.x===target&&(this.dwell-=dt)<=0){
        this.patrol++;this.dwell=2.65-.22*this.pacePhase
      }
    }
    // Slowed arrows may still be flying during the next warning. Leave at least
    // one safe lane and keep their impacts separated from the next boss hit.
    const arrowWindow=b.phase===1?this.arrowTime+.2:this.perk==='weaker' ? .35 : this.arrowTime+.03
    for(const archer of this.archers)archer.cool-=dt
    const retreatShot=this.perk==='weaker'&&this.attack?.ram&&this.attack.hit&&this.attack.p<1.16
    if((retreatShot||(!this.attack&&this.nextAttack>arrowWindow))&&this.volley<=0&&!gateSoon){
      const archer=this.archers.find(u=>u.cool<=0)
      if(archer){
        const arrow={from:archer.x,z:archer.z,target:lane,p:0}
        this.arrows.push(arrow);this.emit('arrow',arrow)
        archer.cool=b.phase>=2?4:6;this.volley=b.phase>=2?2:3
      }
    }
    this.resolveArrows(dt,lane)
  }
  resolveArrows(dt,lane){
    for(const arrow of this.arrows){
      if((arrow.p+=dt/this.arrowTime)>=1){
        const hit=lane===arrow.target
        this.emit('land',{x:arrow.target,hit,clear:true})
        if(hit){this.chill();this.change(-Math.ceil(this.count*.20),lane,1)}
        if(this.over)return
      }
    }
    this.arrows=this.arrows.filter(u=>u.p<1)
    for(const g of this.damageGates){
      if((g.z+=dt*.15)>=1){
        const caught=lane===0
        if(caught)this.damageTime=4
        this.emit('arrival',{damage:true,x:0,caught})
      }
    }
    this.damageGates=this.damageGates.filter(g=>g.z<1)
  }
  chill(){
    if(!this.frozen)return
    this.chills.push(this.time+5)
    this.emit('chill')
  }
  laneOf(f){return Math.round(f.x)||0}
  melt(f){
    if(this.hacker===f){this.releaseHack();this.hacker=null}
    if(f.role==='slip')this.emit('padOff',f)
    if(f.trail){f.trail.end=f.z;f.trail.left=2;delete f.trail}
  }
  // Sector 2 reuses formation slots with a different specialist roster.
  get heavyCost(){return this.siege?6:this.wave===1?5:this.five?7:9}
  heavyHP(base){
    return 2*(this.siege?Math.ceil(base*1.75):Math.ceil((this.wave===1?48:this.five?67:82)*this.scale))
  }
  addGuard(f,role){
    if(this.cyber&&role==='hack'){
      f.hp=Math.ceil(f.hp*1.65);f.walk=f.speed*.75;f.z=.075;f.speed=0
      this.hacker=f;this.bardWave=this.wave
      if(this.emp){f.upload=0;f.speed=f.walk}
      else{f.upload=2.5;this.emit('upload',f)}
    }else if(this.cyber&&role==='split'){
      f.unitHP=this.heavyHP(f.hp);f.hp=Math.ceil(.6*f.unitHP);f.baseSpeed=f.speed
      f.speed*=.65;f.gen=0;f.cost=6
    }else if(this.guild&&role==='sap'){
      f.hp=Math.ceil(f.hp*1.25);f.walk=f.speed;f.speed*=.60
      if(this.sector===31&&this.seq===6)f.z=.07
      f.shotCost=sapShotDamage;f.aimAt=this.time+(sapFirstHit-sapWarningTime)
    }else if(this.guild&&role==='bard'){
      // Two more songs each need 3s of recharge and 4s of singing.
      // Give every wave the same 16s walk, including a 2s margin.
      f.hp*=2;f.speed=0;f.z=.085;f.walk=(1-f.z)/16
      f.protectedSong=true;f.songs=3;f.nextSong=this.time+2;f.singingUntil=0
      this.bardWave=this.wave
    }else if(this.frozen&&role==='runner'){
      role='shard';f.maxShield=f.shield=Math.ceil(f.hp*1.45)
      f.hp=Math.ceil(f.hp*shardRatio);f.cost=2;f.speed*=.78
    }else if((this.frozen||this.cyber)&&role==='heavy'){
      role=this.cyber?'slip':'walker';f.hp=Math.ceil(this.heavyHP(f.hp)*walkerRatio);f.speed*=.78
      f.trail={lane:this.laneOf(f),start:Math.max(0,f.z),end:f.z,left:null}
      this.trails.push(f.trail)
      if(this.cyber)this.emit('padOn',f)
    }else if(role==='runner'){
      f.hp=Math.round(f.hp*.70);f.speed*=2;f.cost=2
    }else if(role==='heavy'){
      if(this.sector===33&&this.seq===6)f.z=.07
      f.heavy=true
      f.hp=this.heavyHP(f.hp)
      f.speed*=this.siege?.85:.78;f.cost=this.heavyCost
    }else if(role==='summoner'){
      f.minionHP=Math.round(f.hp*.75);f.minionCost=f.cost;f.minionSpeed=f.speed
      f.hp=Math.ceil(f.hp*2.4);f.speed*=.8
      f.calls=this.five?1:2;f.cast=1.05
    }
    f.role=role||'grunt';f.max=f.hp
    this.foes.push(f)
  }
  bardDelay(wave){
    if((!this.guild&&!this.cyber)||(this.cyber&&this.sector<48)||this.sector===31||wave>=5)return Infinity
    // Keep the first lesson predictable. Let the Stage 33 Heavy arrive first.
    if(wave===1&&this.sector===32)return 5
    if(wave===1&&this.sector===33)return 7+Math.random()*2
    // Reserve the opening rows so even a full 22s Bard run ends
    // before the faster three-lane Titan reaches the squad.
    if(wave===4)return Math.random()*1.35
    return 5+Math.random()*3.5
  }
  spawn(z,num,wave){
    const pattern=[0,-.29,.29]
    const index=this.seq-3
    const cycle=['runner',null,'heavy',null,'summoner',this.five?null:'heavy',null,'runner','heavy']
    const opening=['runner',null,'heavy',null,'summoner',null,'runner',null,null]
    // Vary the approach after the first sector while keeping the first runner early.
    const slot=index<9?(index===0?0:1+(index-1+(this.five?0:(this.sector-1)%4))%8):(index+this.sector*2)%9
    const route=campaign[this.sector]?.[2]
    const mark=route&&index>=0?route[index%route.length]:''
    const roles={v:['heavy'],b:['split'],B:['split','split'],V:['heavy','split'],p:['sap'],P:['sap','sap'],r:['runner'],h:['heavy'],s:['summoner'],R:['runner','runner'],H:['heavy','heavy'],S:['summoner','summoner'],T:['heavy','summoner','runner']}
    const row=roles[mark]
    // Paired specialists share the front rank. The third unit trails them.
    const paired=row?.length===2&&(this.cyber||(this.frozen&&this.sector>20)||(this.guild&&this.sector>35))
    if(row)num=Math.max(num,row.length)
    if(this.sector===13&&index>=0&&index%4===0)num=3
    for(let i=0;i<num;i++){
      const lane=paired?[.19,-.19,0][i]:num===1?0:num===2?(i?-.19:.19):pattern[i]
      let role=route?row?.[i]:index>=0&&i===0?(index<9?opening:cycle)[slot]:null
      if(this.guild){
        if(this.time<5||(this.sector<33&&role==='heavy'))role=null
        // Replace a grunt, keeping the other specials and row size intact.
        if(!role&&wave<5&&this.bardWave!==wave&&this.time>=this.bardAt)role='bard'
        if(role==='sap'&&this.foes.filter(a=>a.role==='sap').length>=2)role=null
      }
      if(this.cyber){
        if(this.time<3)role=null
        if(role&&this.seq===5&&this.sector<=48)z=.07
        if(!role&&wave<5&&!this.hacker&&this.bardWave!==wave&&this.time>=this.bardAt)role='hack'
      }
      if(this.seq===0&&i===0&&this.sector>=2&&this.sector<=4)role=['runner','summoner','heavy'][this.sector-2]
      const hp=Math.ceil((18+wave*4)*this.scale*(this.frozen&&this.five&&wave===1?.91:1))
      this.addGuard({z:z-(paired?(i===2 ? .105 : 0):(i===0?0:.036)),x:lane,seed:this.seq*2+i,hp,speed:.157+wave*.013,cost:wave>2?4:3},role)
    }
    this.seq++
  }
  get towerSong(){
    return this.towers?.length>0&&this.foes.some(b=>b.role==='bard'&&b.hp>0&&b.singingUntil>this.time)
  }
  towerFire(dt){
    for(const t of this.towers){
      if(!t.friendly||(t.cool-=dt)>0)continue
      const target=this.foes.filter(f=>!f.protectedSong&&!f.upload&&f.z>=0&&f.hp>0).sort((a,b)=>b.z-a.z)[0]||this.boss
      if(!target)continue
      t.cool=.75
      t.tracer={x:target.x,z:target.z,at:this.time}
      this.strike([target],this.python?60:this.outlaw?(30+t.level*10)*(this.finalPick==='takeover'?1.2:1):65)
      if(this.over||this.choosing)return
    }
  }
  flank(x){
    if(this.towers.some(t=>t.x===x&&t.friendly))x=0
    const hp=Math.round((22+4*this.wave)*this.scale)
    this.foes.push({x,z:.395,seed:this.seq+this.wave,hp,max:hp,speed:.105,cost:2})
  }
  // Fortification remembers peak occupancy, even through player captures.
  reinforce(){
    if(this.cyber){
      this.cores=[]
      for(const x of [-2,2]){
        const crew=this.archers.filter(a=>a.x===x)
        if(crew.length>=5)continue
        const pod=crew[0]?.pod||{charge:x<0?.5:0}
        const hp=Math.round((144+68*(this.wave-1))*1.58*(this.sector===50?1.25:1.4))
        this.archers.push({archer:true,station:true,x,z:.29,hp,max:hp,pod})
      }
      return
    }
    for(const x of [-2,2]){
      const hp=Math.round((144+68*(this.wave-1))*Math.min(1.58,this.scale))
      this.archers.push({x,z:0,archer:true,tower:this.guild,seed:this.wave*2+x+2,hp,max:hp,cool:x<0?2.3:4.5})
    }
    for(const t of this.towers){
      t.level=Math.max(t.level,Math.ceil(this.rangerCount(t)/2))
      t.resist=[0,0,15,30][t.level]
      t.hp=t.max=[0,130,160,190][t.level]
      t.friendly=false;t.cool=0;t.tracer=null
    }
    this.ranks()
  }
  ranks(){
    if(this.cyber)return
    const rows={'-2':0,'2':0}
    for(const a of this.archers)a.z=.29-.083*rows[a.x]++
  }
  get recruits(){return this.perks.has('gate')?2:1}
  get weaponDuration(){return this.perks.has('weapons')?8:6}
  powerDuration(which){return (which==='rush'?4:5)*(this.perks.has('power')?1.5:1)}
  activate(which){
    if(this.over||!this.picks||this.rush||this.backup||!['backup','rush'].includes(which))return false
    this.picks=0
    this[which]=this.powerDuration(which)
    this.emit('power',which)
    return true
  }
  change(amount,x,z,fromGate=false,titan=false){
    // Round incoming enemy damage up before applying Weaker Boss. Gates keep their printed value.
    if(this.berserk&&!titan&&!fromGate&&amount<0){
      // Keep the fractional overpayment from rounding up, so four points
      // of enemy damage cost five soldiers even across multiple small hits.
      const quarters=-5*amount-this.damageCredit
      amount=-Math.ceil(quarters/4)
      this.damageCredit=-4*amount-quarters
    }
    // Carry hundredths of a soldier between hits and across the phase change.
    if(amount<0&&this.perk==='weaker'){
      const loss=-amount*(this.finalPick==='weaker2'?60:75)+this.rounding
      amount=-Math.ceil(loss/100)
      this.rounding=loss+amount*100
    }
    if(!amount)return
    const n=Math.max(0,this.count+amount)
    this.emit('count',{amount:n-this.count,x,z,fromGate})
    this.count=n;this.peak=Math.max(this.peak,n)
    if(!n)this.over='lost'
  }
  // Each lane resolves from the squad toward the horizon. Backup may cover
  // another lane, but it must clear that lane's guards to reach an archer.
  targets(lane){
    const list=this.foes.filter(f=>!f.protectedSong&&!(f.upload>0)&&f.z>=-.02&&f.hp>0&&this.laneOf(f)===lane)
    if(this.boss&&(this.siege?Math.round(this.boss.x)===lane:!lane))list.push(this.boss)
    for(const a of this.archers)if(a.x===lane)list.push(a)
    const t=this.towers?.find(t=>t.x===lane)
    if(t&&(!this.python||t.mode==='claim')&&!t.friendly&&!list.some(a=>a.archer))list.push(t)
    if(this.cyber)for(const core of this.cores)if(core.x===lane)list.push(core)
    if(this.python){
      const rank=f=>f.boss?3:f.core||f.capture?2:f.archer?1:0
      return list.filter(f=>!f.capture||f.mode==='claim').sort((a,b)=>rank(a)-rank(b)||b.z-a.z)
    }
    if(this.outlaw){
      const rank=f=>f.boss?3:f.capture?2:f.archer?1:0
      return list.sort((a,b)=>rank(a)-rank(b)||b.z-a.z)
    }
    return list.sort((a,b)=>b.z-a.z)
  }
  get titanBonus(){return this.perks.has('titan')?10:0}
  strike(list,dmg,paired=false){
    let reorder=false
    for(const f of list){
      if(f.protectedSong||f.upload>0)continue
      if(f.core){
        f.hp=Math.max(0,f.hp-dmg)
        if(!f.hp){
          this.cores=this.cores.filter(t=>t!==f)
          if(this.python)Object.assign(this.towers.find(t=>t.x===f.x),{mode:'offline',remaining:8})
          if(this.python)this.pulses.push(3)
          this.emp=3;this.drones=[];this.releaseHack()
          const pulse=unit=>{
            if(this.python)unit.firstPulseUntil=unit.empUntil
            unit.empUntil=this.time+3
          }
          for(const unit of this.foes)if(unit.z>=0)pulse(unit)
          if(this.boss)pulse(this.boss)
          for(const gate of this.gates)pulse(gate)
          if(this.weaponGate)pulse(this.weaponGate)
          this.emit('emp',f)
        }
        break
      }
      if(f.capture){
        f.hp=Math.max(0,f.hp-dmg)
        f.hitAt=this.time
        if(!f.hp&&(this.outlaw||this.python))this.takeTower(f)
        else if(!f.hp&&!f.friendly){f.friendly=true;this.change(8,f.x,f.z);this.emit('capture',f)}
        if(paired)this.strike([this.boss],dmg)
        break
      }
      f.flash=.073
      if(f.shield){
        const absorbed=Math.min(dmg,f.shield)
        f.shield-=absorbed;dmg-=absorbed
        if(!f.shield){f.speed*=2/.78;this.emit('shard',f)}
        if(!dmg)break
      }
      // A high damage volley cannot skip either snowman choice.
      if(f.boss&&this.python&&this.pulses.length)dmg=Math.round(dmg*(1+this.pulses.length/(this.damageTime>0?5:4)))
      if(f.boss&&(this.outlaw||this.python)&&f.phase<3)dmg=Math.min(dmg,f.hp-f.max*(f.phase===1?.6:.3))
      if(f.boss&&this.blizzard&&f.phase<3)
        dmg=Math.min(dmg,f.hp-Math.floor(f.max/(f.phase===1?2:4)))
      // Carry hundredths on this Titan only. Overflow spends unmodified damage.
      const bonus=f.tower?-this.towers.find(t=>t.x===f.x).resist:(f.titan||(f.boss&&!this.siege))?this.titanBonus:0
      const carry=f.bonusCarry||0
      const used=Math.min(dmg,Math.ceil((100*f.hp-carry)/(100+bonus)))
      const scaled=used*(100+bonus)+carry
      if(bonus)f.bonusCarry=scaled%100
      f.hp=Math.max(0,f.hp-Math.floor(scaled/100));dmg-=used
      if(this.siege&&f.boss&&f.hp>0)this.phaseBreak()
      if(f.hp<=0){
        this.melt(f)
        if(f.boss&&this.cyber&&!this.python)this.emit('mechaDown')
        if(f.station&&this.python&&!this.archers.some(a=>a.x===f.x&&a.hp>0))this.emptyBooth(f.x)
        else if(f.station&&!this.archers.some(a=>a.x===f.x&&a.hp>0)){
          this.cores.push({core:true,exposedAt:this.time,x:f.x,z:f.z,max:180,hp:180})
          this.emit('expose',f)
        }
        if(f.role==='split'&&f.gen<2&&!this.emp){
          const gen=f.gen+1,hp=Math.ceil(f.unitHP*(gen===1?.2:.05))
          for(const d of [-1,1])this.foes.push({...f,gen,childSide:d,hp,max:hp,flash:0,
            x:this.laneOf(f),spread:(gen===1?d*.19:f.spread+d*.095),seed:f.seed*2+d,cost:gen===1?3:1,
            speed:f.baseSpeed*(gen===1?.9:1.2),build:this.time+.32})
          this.emit(gen===1?'divide':'micro',f)
        }
        this.score+=f.boss?2000:f.titan?500:f.archer?125:f.heavy?100:25;this.kills++
        this.emit('pop',f)
        if(f.boss){
          if(this.python){this.deathAttack=this.attack;this.cores=[];this.archers=[];this.drones=[];this.attack=null}
          if(this.outlaw){
            if(this.cage){this.freed=this.cage.n;this.rescue()}
            this.archers=[];this.attack=null
            for(const t of this.towers){t.friendly=true;t.hp=0}
          }
          this.over='won';this.score+=5*this.count;break}
        if(f.archer){
          if(this.outlaw&&!this.archers.some(a=>a.x===f.x&&a.hp>0)){
            // Always grant the whole capture window, even just before a refill.
            this.towers.find(t=>t.x===f.x).remaining=10
          }
          if(!this.siege)this.change(2,f.x,f.z)
          reorder=true
          if(this.siege&&++this.marks===this.marksNeeded){
            this.marks=0;this.damageGates.push({z:.24})
          }
        }
      }
      if(!dmg||this.choosing||((this.outlaw||this.python)&&f.archer))break
    }
    this.foes=this.foes.filter(f=>f.hp>0)
    if(reorder){this.archers=this.archers.filter(a=>a.hp>0);if(!this.siege)this.ranks()}
  }
  get hacked(){return this.cyber&&this.bars===6}
  shieldWeapon(){
    const g=this.weaponGate
    if(g&&g.hp>0&&g.protectedBy!==this.hacker.seed){
      g.protectedBy=this.hacker.seed
      g.firewall=Math.ceil(g.max/4)
    }
  }
  hitNumber(g,power){
    const prev=g.n,step=g.step*(this.hacked?1.25:1)
    g.hits+=power
    while(g.hits+1e-8>=step&&g.n<g.limit){
      g.hits=Math.max(0,g.hits-step)
      g.n++
    }
    if(g.n===0)g.n=1
    if(prev<0&&g.n>0)this.emit('flip',g)
    if(prev<g.limit&&g.n===g.limit)this.emit('max',g)
  }
  // Standalone modifier playtest. The opening gate runs on its own clock.
  enableMayhem(){
    this.mayhem=true;this.laserIntro=3.6;this.archers=[];this.foes=[]
    this.nextGate=3;this.spawner=.35;this.weaponOffset=0
    this.pack=0;this.titanHP=this.five?6700:7350
  }
  mayhemTick(dt){
    const wave=Math.min(5,1+Math.floor(this.time/14))
    if(wave!==this.wave){
      this.wave=wave
      this.pack=0
      if(wave===5){
        this.boss={x:0,z:.035,hp:this.titanHP,max:this.titanHP,boss:true,cool:.6}
        this.spawner=0
      }
      this.emit('wave',wave)
    }
    if((this.spawner-=dt)<=0){
      const i=this.pack++,edge=this.extent
      const add=(x,z,hp,speed,cost,role='grunt')=>{
        this.foes.push({x,z,hp,max:hp,speed,cost,role,heavy:role==='heavy',seed:this.seq++})
      }
      // Rotate the armored column. Leave breathing room between runner pairs.
      for(let lane=-edge;lane<=edge;lane++){
        const z=-.01-.025*Math.abs(lane),front=(i+edge)%(2*edge+1)-edge
        if(wave===5){
          if(!lane)continue
          if(i%2===0)add(lane,z,320,.14,7,'heavy')
          else for(const d of [-1,1])add(lane+d*.13,z,86,.234,3,'runner')
          continue
        }
        const armored=wave>=2&&(lane===front||(wave>=(this.five?4:3)&&lane===-front))
        const rush=wave>=3&&i%2===1&&lane===-front
        if(armored)add(lane,z,120+wave*55,.115,6,'heavy')
        const rows=wave>=3?3:2
        for(let row=0;row<rows;row++)for(const d of [-1,1]){
          const fast=rush&&!row
          add(lane+d*.125,z-.062*row-(armored?.10:0),20+wave*12,fast?.25:.132+.009*wave,fast?3:wave>=3?2:1,fast?'runner':'grunt')
        }
      }
      this.spawner=wave===5?2.45:(this.five?2.16:1.85)-wave*.13
    }
    if(wave<5&&(this.nextGate-=dt)<=0){
      this.dropWeapon(this.drops%2?1:-1)
      this.nextGate=9
    }
  }
  dropWeapon(x){
    const weapons=this.mayhem?['minigun','shotgun','mega']:['laser','minigun','shotgun']
    const weapon=weapons[(this.weaponOffset+this.drops++)%3]
    // Freeze the cost on spawn. Rush and the damage buff still help.
    const hp=weaponGateHP(this.baseDamage,this.perks.has('weapons'))
    const autoCatch=this.finalPick==='overload'&&this.weaponMisses>=2
    const cost=this.mayhem?Math.ceil(hp*.60):hp
    this.weaponGate={x,z:0,weapon,autoCatch,hp:this.finalPick==='overload'?0:cost,max:cost,flash:0}
    if(this.hacked)this.shieldWeapon()
  }
  updateWeapons(dt){
    this.weaponTime=Math.max(0,this.weaponTime-dt)
    if(this.weaponTime<1e-8){this.weaponTime=0;this.weapon=this.mayhem?'laser':null}
    if(this.siege&&!this.weaponGate&&this.time>=this.nextDrop){
      this.dropWeapon(this.cage?-this.cage.x:this.drops%2?2:-2)
      this.nextDrop=this.finalPick==='overload'?this.time+16:this.nextDrop+21
    }
    const g=this.weaponGate
    if(!g)return
    g.flash=Math.max(0,g.flash-dt)
    g.z+=.21*dt*this.pulseSlow(g)
    if(g.z<1)return
    this.weaponGate=null
    if(g.hp>0||(!g.autoCatch&&Math.round(this.x)!==g.x)){
      if(this.finalPick==='overload')this.weaponMisses++
      this.emit('arrival',{...g,caught:false})
      return
    }
    this.weaponMisses=0
    this.weapon=g.weapon;this.weaponTime=g.weapon==='mega'?4:this.weaponDuration
    this.emit('weapon',g)
  }
  // Keep the same animation cadence in every lane. Normalize damage per volley.
  get cadence(){
    const w=this.weapon
    return w==='minigun'?2.4:w==='shotgun'?.5:1
  }
  volleyDamage(list,damage,weapon){
    // Snapshot the overlap before any Ranger dies, including on a killing shot.
    let paired=false,occupied=false
    if(this.python&&list.includes(this.boss)){
      const barrier=list.find(f=>f.core||f.capture),pierce=this.perks.has('pierce')
      if(weapon==='laser')occupied=!!barrier||list.some(f=>f.station)
      else if(barrier){
        list.pop()
        if(pierce&&list[0]===barrier){
          const power=weapon==='minigun'?Math.round(damage*.72):weapon==='shotgun'?Math.round(damage*(2.1+2.1*(barrier.z-.24)/.54)):damage
          this.strike([barrier],power)
          this.strike([this.boss],power)
          return
        }
      }else if(list.some(f=>f.station))list.pop()
    }
    if(this.outlaw&&list.includes(this.boss)){
      const ranger=list.findIndex(f=>f.archer)
      if(ranger>=0){
        if(weapon==='laser')occupied=true
        else list.length=ranger+1
      }
      else if(list.some(f=>f.capture)){
        list.pop() // the capture hit handles both targets exactly once
        paired=weapon==='laser'||this.perks.has('pierce')
      }
    }
    if(weapon==='laser'){
      // Pierce every target in the lane once, including a shielded back line.
      for(const f of list){
        const overlap=(paired&&f.capture)||(occupied&&(f.tower||f.boss||f.station||f.core||f.capture))
        const bonus=overlap&&this.perks.has('pierce')?1.25:1
        this.strike([f],Math.round(damage*1.15*bonus),paired)
        if(this.over||this.choosing)break
      }
    }else if(weapon==='shotgun'){
      // A focused blast plus a fan of pellets into the next three ranks.
      for(const [i,f] of list.slice(0,4).entries()){
        const close=Math.max(0,Math.min(1,(f.z-.24)/.54))
        this.strike([f],Math.round(damage*(i===0?2.1+2.1*close:1+close)),paired)
        if(this.over||this.choosing)break
      }
    }else this.strike(list,weapon==='minigun'?Math.round(damage*.72):damage,paired)
  }
  fire(){
    if(this.choosing)return
    if(this.laserIntro>0)return
    const lane=Math.round(this.x)
    if(this.weapon==='mega'){
      for(let x=-this.extent;x<=this.extent&&!this.over;x++)this.fireLane(x)
    }else this.fireLane(lane)
  }
  fireLane(lane){
    const damage=this.shotDamage,weapon=this.weapon
    let t,kind=''
    const outer=this.siege?2:1
    if(this.mayhem){
      // Gate lanes also contain clumps. Pierce those and still charge the gate.
      const power=weapon==='minigun'?.65:weapon==='shotgun'?3:1
      this.volleyDamage(this.targets(lane),Math.round(damage*power),'laser')
      // The two outer rays pierce adjacent columns.
      if(weapon==='shotgun')for(const side of [lane-1,lane+1]){
        if(!this.over&&Math.abs(side)<=this.extent)this.volleyDamage(this.targets(side),Math.round(damage*1.3),'laser')
      }
    }
    if(this.siege?Math.abs(lane)<2:!lane||Math.abs(lane)===2){
      const list=this.targets(lane)
      t=list[0];kind='enemy'
      if(!this.mayhem&&list.length&&!this.choosing&&!this.over)this.volleyDamage(list,damage,weapon)
    }else{
      const moving=this.gates.filter(g=>g.x===lane&&g.z>.02&&g.n<g.limit)
      if(this.cage?.x===lane)moving.push(this.cage)
      const lock=this.weaponGate
      if(lock&&lock.x===lane&&lock.z>.02&&lock.hp>0)moving.push(lock)
      moving.sort((a,b)=>b.z-a.z)
      const laser=this.mayhem||weapon==='laser',transparent=this.perks.has('pierce')
      const fixed=lane===-outer||!this.respawn
      const overlap=moving.length+Number(fixed)>1
      const mult=(laser&&transparent&&overlap?1.5:weapon?1.25:1)/this.cadence
      const pierce=laser||transparent
      for(const gate of moving){
        t=gate;kind='gate';gate.flash=.08
        if(gate===this.cage){
          gate.hp-=damage*mult
          if(gate.hp<=1e-8)this.rescue()
        }else if(gate===lock){
          let power=damage*mult
          if(lock.firewall){
            const absorbed=Math.min(power,lock.firewall)
            power-=absorbed;lock.firewall-=absorbed
            if(lock.firewall<1e-8){lock.firewall=0;this.emit('weaponClear',lock)}
          }
          lock.hp=Math.max(0,lock.hp-power)
          if(lock.hp<1e-8)lock.hp=0
          if(!lock.hp)this.emit('max',lock)
        }else this.hitNumber(gate,damage*mult)
        if(!pierce)break
      }
      const reachesBase=!moving.length||pierce
      if(!this.corrupt&&reachesBase&&lane===-outer){
        t={x:lane,z:.535};kind='farm';this.charge+=mult
        while(this.charge+1e-8>=this.bars){this.charge=Math.max(0,this.charge-this.bars);this.change(this.recruits,lane,t.z)}
      }else if(!this.corrupt&&reachesBase&&!this.respawn){
        t={x:lane,z:.535};kind='lock'
        let power=damage*mult
        if(this.shieldHP){
          const absorbed=Math.min(power,this.shieldHP)
          this.shieldHP-=absorbed;power-=absorbed
          if(this.shieldHP<1e-8){this.shieldHP=0;this.emit('firewall',this.hacker)}
        }
        this.lock=Math.max(0,this.lock-power)
        if(this.lock<1e-8)this.lock=0
        if(!this.lock){
          this.change(99,lane,t.z);this.score+=500;this.respawn=(this.perks.has('recharge')?15:20)-(this.finalPick==='gates2'?5:0)
          // A saved choice or an active power occupies the same slot.
          if(this.picks||this.rush||this.backup)this.emit('full')
          else{
            this.picks=1
            this.emit('ready')
          }
        }
      }
    }
    this.emit('shot',{weapon,laserMode:this.mayhem,lane,x:t?t.x:lane,z:t?t.z:-.06,hit:!!t,kind,boss:t?.boss})
    if(this.backup&&!this.over&&!this.choosing&&(weapon!=='mega'||lane===0)){
      const fronts=(this.siege?[-1,0,1]:this.five?[-2,0,2]:[0]).map(x=>this.targets(x).filter(f=>!f.boss))
      const list=fronts.filter(l=>l.length).sort((a,b)=>b[0].z-a[0].z)[0]
      if(list){
        const {x,z}=list[0]
        this.strike(list,Math.round(damage*.45/this.cadence))
        this.emit('cover',{x,z})
      }
    }
  }
  get baseDamage(){
    return Math.floor(4+Math.min(this.count,36)*.74+Math.max(0,this.count-36)*.15)
  }
  get shotDamage(){
    const base=this.baseDamage
    return this.damageTime>0?Math.round(base*1.25):base
  }
  get rangedStage(){return this.five&&!this.siege}
  get berserkStartPercent(){return this.five?80:75}
  get berserkSquad(){return Math.ceil(this.count*this.berserkStartPercent/100)}
  get berserkRate(){return this.rangedStage ? .95 : .9}
  startingCount(berserk,extra=0){
    return (berserk?this.berserkSquad:this.count)*(this.perks.has('squad')?2:1)+extra
  }
  startSquad(berserk,extra=0){
    this.berserk=berserk
    this.extraTroops=extra
    this.count=this.peak=this.startingCount(berserk,extra)
  }
  empowered(f){
    return this.guild&&!f.boss&&!f.titan&&!f.archer&&f.role!=='bard'&&
      this.foes.some(b=>b.role==='bard'&&b.hp>0&&b.singingUntil>this.time&&this.laneOf(b)===this.laneOf(f))
  }
  contactDamage(f,cost=f.cost){
    // Resolve each hit independently, including the first shot of a song.
    return this.empowered(f)?Math.ceil(cost*1.25):cost
  }
  guildTick(){
    while(this.sap.length&&this.sap[0].end<=this.time+1e-8)this.sap.shift()
    for(const b of this.foes)if(b.role==='bard'){
      if(b.singingUntil&&this.time>=b.singingUntil){
        b.singingUntil=0;b.protectedSong=false;b.speed=b.walk;b.nextSong=this.time+3
      }
      if(!b.singingUntil&&b.songs&&this.time>=b.nextSong){
        b.songs--;b.singingUntil=this.time+4;this.emit('battleCry',b)
      }
    }
    // Lock the launch position when the ball leaves the muzzle. The final
    // 340 ms belong to the projectile even if its owner dies or walks off.
    let readySap
    for(const f of this.foes)if(f.role==='sap'){
      if(f.aiming){
        if(!f.launched&&this.time+1e-8>=f.fireAt-.34){
          f.launched=true
          this.sapShots.push({x:f.x,z:f.z,target:f.target,fireAt:f.fireAt,owner:f})
        }
      }else if(this.time+1e-8>=f.aimAt&&(!readySap||f.aimAt<readySap.aimAt)){
        readySap=f
      }
    }
    while(this.sapShots.length&&this.sapShots[0].fireAt<=this.time+1e-8){
      const {owner,target}=this.sapShots.shift()
      owner.aiming=owner.launched=false;owner.aimAt=this.time+(sapInterval-sapWarningTime)
      const hit=Math.round(this.x)===target
      this.emit('sapPop',{x:target,hit})
      if(hit){
        const duration=this.empowered(owner)?3.75:3
        this.sap.push({end:this.time+duration,duration})
        this.sap.sort((a,b)=>a.end-b.end)
        this.change(-this.contactDamage(owner,owner.shotCost),target,1)
        if(this.over)return
      }
    }
    // Give the longest-waiting shooter the next warning slot.
    if((!this.outlaw||(!this.attack&&this.nextAttack>sapWarningTime))&&readySap&&this.time+1e-8>=this.shotReady&&!this.arrows.length){
      readySap.target=Math.round(this.x);readySap.fireAt=this.time+sapWarningTime;readySap.aiming=true
      this.shotReady=this.time+sapInterval
      this.lastRanger=false;this.emit('sapAim',readySap)
    }
  }
  get chillPercent(){return this.chills.length*(this.finalPick==='weaker2'?5:10)}
  get fireRate(){return (this.berserk ? this.berserkRate : 1)+(this.permaRush ? .25 : 0)+(this.rush ? .25 : 0)-this.chillPercent/100-this.sap.length*.1}
  tick(dt){
    if(this.over||this.choosing)return
    if(this.laserIntro>0){
      this.laserIntro=Math.max(0,this.laserIntro-dt)
      if(this.laserIntro<1e-8){
        this.laserIntro=0;this.weapon='laser';this.x=this.aim=0
        this.emit('laserStart');this.emit('wave',1)
      }
      return
    }
    if(this.breakTime>0){
      this.breakTime=Math.max(0,this.breakTime-dt)
      if(this.breakTime<1e-8){
        this.breakTime=0
        if(this.outlaw&&this.boss.phase===2)this.spawnTitan()
      }
      return
    }
    while(this.chills.length&&this.time+dt>=this.chills[0]-1e-8)this.chills.shift()
    if(this.trails.length)this.trails=this.trails.filter(t=>t.left===null||(t.left-=dt)>0)
    this.damageTime=Math.max(0,this.damageTime-dt)
    this.time+=dt
    for(const key of ['rush','backup'])if(this[key]){
      this[key]-=dt
      if(this[key]<1e-9){
        this[key]=0
        this.emit('expire',key)
      }
    }
    const move=dt*(this.five?9:6)
    this.x+=Math.max(-move,Math.min(move,this.aim-this.x))
    if(this.respawn>0){this.respawn=Math.max(0,this.respawn-dt);if(!this.respawn){this.lock=this.lockMax;if(this.hacked)this.shieldHP=350}}
    if(this.siege){
      if(this.python)this.pythonTick(dt)
      else if(this.outlaw)this.outlawTick(dt)
      else this.siegeTick(dt)
      if(this.over||this.choosing)return
    }else if(this.mayhem)this.mayhemTick(dt)
    else this.normalTick(dt)
    if(this.over)return
    this.updateWeapons(dt)
    this.advance(dt)
  }
  releaseHack(){
    if(!this.hacker)return
    if(this.bars===6){
      this.bars=this.finalPick==="gates2"?1:this.perk==="gates"?2:4;this.shieldHP=0;this.hackNotice=0
      if(this.weaponGate){this.weaponGate.firewall=0;delete this.weaponGate.protectedBy}
      // Re-evaluate banked hits at the regular cost immediately.
      for(const g of this.gates)if(g.n<g.limit)this.hitNumber(g,0)
      // Pay out completed four-hit groups, retaining any partial progress.
      while(this.charge>=this.bars){this.charge-=this.bars;if(this.count>0)this.change(this.recruits,-1,.535)}
      this.emit('disconnect',this.hacker)
    }
    this.hacker.upload=0;this.hacker.speed=this.hacker.walk
  }
  droneInterval(count){return this.python?[0,10,8,6.5][count]:[0,8,6.5,5.5,4.6,4][count]}
  boothSeconds(a){
    if(this.python){
      if(a.core)return this.towers.find(t=>t.x===a.x).remaining
      const charge=x=>{
        const t=this.towers.find(t=>t.x===x),n=this.rangerCount(t)
        return n?this.emp+(1-this.archers.find(u=>u.x===x).pod.charge)*this.droneInterval(n):Infinity
      }
      const own=charge(a.x),other=charge(-a.x),gap=Math.max(this.droneGap,this.emp)
      return Math.max(own,gap,other<own||other===own&&a.x>0?Math.max(gap,other)+3:0)
    }
    const waveLeft=this.wave===5?Infinity:Math.max(0,this.wave*14-this.time)
    if(a.core)return waveLeft
    // Project each launch using the current crew and the next reinforcement.
    const ready=x=>{
      const crew=this.archers.filter(u=>u.x===x)
      const n=crew.length
      if(!n)return Math.max(waveLeft,this.emp)+(x<0?4:8)
      const remaining=1-crew[0].pod.charge,interval=this.droneInterval(n)
      const before=Math.max(0,waveLeft-this.emp)
      if(remaining*interval<=before)return this.emp+remaining*interval
      return this.emp+before+(remaining-before/interval)*this.droneInterval(Math.min(5,n+1))
    }
    const free=this.emp+Math.max(0,...this.drones.map(d=>2-d.age))
    const own=ready(a.x),other=ready(-a.x)
    const otherFirst=other<own-1e-8||(Math.abs(other-own)<1e-8&&a.x>0)
    return Math.max(own,otherFirst?Math.max(free,other)+2:free)
  }
  cyberTick(dt){
    if(this.emp>0){
      if(this.python){
        this.pulses=this.pulses.map(t=>t-dt).filter(t=>t>1e-8)
        this.emp=this.pulses.at(-1)||0
      }else this.emp=Math.max(0,this.emp-dt)
      if(!this.emp)this.emit('resumeGrid')
      return
    }
    const h=this.hacker
    if(h?.upload>0&&(h.upload-=dt)<=0){
      h.upload=0;this.bars=6;this.shieldHP=this.respawn?0:350;h.speed=h.walk
      this.shieldWeapon()
      this.hackNotice=this.time+1.25
      this.emit('hack',h)
    }
    // Keep one launch clock per booth, including when the lead pilot dies.
    let ready
    for(const x of (this.python?[-1,1]:[-2,2])){
      const crew=this.archers.filter(a=>a.x===x)
      if(!crew.length)continue
      const a=crew[0]
      a.pod.charge+=dt/this.droneInterval(crew.length)
      if(a.pod.charge>=1&&(!ready||a.pod.charge>ready.pod.charge))ready=a
    }
    if(ready&&(this.python?this.droneGap<=0&&!['loop','fatal'].includes(this.attack?.type)&&!!(this.attack||this.nextAttack>1.6):!this.drones.some(d=>d.age<2))){
      if(this.python)this.droneGap=3
      const a=ready
      const first=Math.round(this.x),other=[-2,-1,0,1,2].filter(x=>x!==first)
      const drone={x:a.x,age:0,targets:[first,other[Math.floor(Math.random()*4)]]}
      this.drones.push(drone);a.pod.charge=0;this.emit('launch',drone)
    }
    for(const d of this.drones){
      const before=d.age;d.age+=dt
      if(before<.3&&d.age>=.3)this.emit('target2',d)
      for(const [i,x] of d.targets.entries()){
        const impact=1.2+.3*i
        if(before<impact&&d.age>=impact){
          const hit=Math.round(this.x)===x
          this.emit('bomb',{x,hit})
          if(hit)this.change(-Math.max(1,Math.round(this.count*.10)),x,1)
          if(this.over)return
        }
      }
      if(before<1.55&&d.age>=1.55)this.emit('depart',d)
    }
    this.drones=this.drones.filter(d=>d.age<2.1)
  }
  normalTick(dt){
    const w=Math.min(5,Math.floor(this.time/14)+1)
    if(w!==this.wave){
      this.wave=w
      this.bardAt=(w-1)*14+this.bardDelay(w)
      if(w===5){
        if(this.cyber)this.emit('reactor')
        const hp=this.titanHP
        this.boss={x:0,z:.035,hp,max:hp,boss:true,cool:.6}
      }
      if(this.five){
        this.reinforce()
        this.flank(-2);this.flank(2)
        this.flankTimer=4.7
      }
      this.emit('wave',w)
    }

    this.spawner-=dt;this.nextGate-=dt
    if(w<5&&this.spawner<=0){
      this.spawn(-.06,(w===1?2:3)-(this.five&&this.seq%2===0?1:0),w)
      this.spawner=[0,1.48,1.3,1.08,.91][w]*(this.sector===13?(this.seq%4===0?2.15:.9):1)
    }
    if(this.nextGate<=0&&this.time<51){
      const x=[-1,1,1,-1,1,-1,1][Math.round((this.time-4)/7)%7]
      const slot=Math.round((this.time-4)/7)
      if((this.five||this.sector===1)?[1,4,6].includes(slot):slot%3===0)this.dropWeapon((this.five?-1:1)*(this.drops%2?-1:1))
      else this.gates.push({x,z:0,n:-(6+w*2),limit:12+w*2+(this.five?4:0),step:5+w,hits:0})
      this.nextGate=7
    }
    if(this.cyber)this.cyberTick(dt)
    if(this.guild)this.guildTick()
    if(this.over)return
    if(this.five){
      if(w<5&&(this.flankTimer-=dt)<=0){
        this.flank(-2);this.flank(2);this.flankTimer=4.7
      }
      if(!this.cyber){
        // Stagger stacked archers so a whole volley can't hit in one frame.
        if(this.guild)this.towerFire(dt)
        if(this.over)return
        const elapsed=this.towerSong?dt*1.25:dt
        this.volley-=elapsed
        let next
        for(const a of this.archers){
          a.cool-=elapsed
          if(a.cool<=0&&(!next||a.cool<next.cool))next=a
        }
        if(next&&this.volley<=0){
          const arrow={from:next.x,z:next.z,target:Math.round(this.x),p:0}
          this.arrows.push(arrow)
          next.cool=4.4;this.volley=this.guild?1.0:.88;this.emit('arrow',arrow)
        }
        for(const a of this.arrows){
          a.p+=dt/this.arrowTime
          if(a.p>=1){
            const hit=Math.round(this.x)===a.target
            this.emit('land',{x:a.target,hit,clear:!this.arrows.some(other=>other!==a&&other.target===a.target&&other.p<1)})
            if(hit){this.chill();this.change(-Math.max(1,Math.round(this.count*(this.guild ? .15 : this.frozen ? .18 : .20))),a.target,1)}
            if(this.over)return
          }
        }
        this.arrows=this.arrows.filter(a=>a.p<1)
      }
    }
    for(let g of this.gates){
      g.z+=dt*.21*this.pulseSlow(g)
      if(g.z>=1){
        const caught=Math.round(this.x)===g.x
        this.emit('arrival',{x:g.x,n:g.n,limit:g.limit,caught})
        if(caught)this.change(g.n,g.x,.9,true)
      }
      if(this.over)return
    }
    this.gates=this.gates.filter(g=>g.z<1)
  }
  advance(dt){
    let front=.905
    const recruits=[]
    for(let f of this.foes){
      if(f.build>this.time)continue
      const ice=!this.emp&&this.trails.some(t=>t!==f.trail&&this.laneOf(f)===t.lane&&f.z>=t.start&&f.z<t.end)
      const stride=dt*f.speed*this.pulseSlow(f)*((ice||this.empowered(f))?laneHaste:1)
      if(f.titan){
        f.z=Math.min(front,f.z+stride)
        front=Math.max(.225,f.z-.14)
        if(f.z>=.905&&(f.cool-=dt)<=0){
          f.cool=1.4*this.warningScale;f.slam=.24
          this.change(-16,0,1,false,true)
          if(this.over)return
        }
        continue
      }
      f.z+=stride
      if(f.trail)f.trail.end=f.z
      if(f.calls&&f.z<.82&&(f.cast-=dt)<=0){
        f.calls--;f.cast=1.8
        const hp=f.minionHP
        const recruit={role:'grunt',summoned:true,x:this.siege?f.x:(f.x>0?-.28:.28),z:f.z+.145,
          hp,max:hp,seed:f.seed+7+f.calls,speed:f.minionSpeed,cost:f.minionCost,born:this.time}
        recruits.push(recruit)
        this.emit('summon',{caster:f,recruit})
      }
      if(f.z>=1){
        this.melt(f)
        if(f.role==='bard')f.singingUntil=0
        this.change(-this.contactDamage(f),f.x,1);if(this.over)return
      }
    }
    this.foes=this.foes.filter(f=>f.z<1)
    if(recruits.length)this.foes.push(...recruits)
    if(this.boss&&!this.siege){
      let b=this.boss;b.z=Math.min(.91,b.z+dt*(this.five?.071:.077)*(b.empUntil>this.time?.92:1))
      // Keep the Bard targetable first even if future tuning changes the timing.
      if(this.guild)for(const f of this.foes){
        if(f.role==='bard')b.z=Math.min(b.z,f.z-.04)
      }
      if(b.z>=.91&&(b.cool-=dt)<=0){
        this.change(-28,0,1,false,true);b.cool=.88;b.slam=.24
        if(this.over)return
      }
    }
    this.shot-=dt
    if(this.shot<=0){this.shot+=.115/(this.fireRate*this.cadence);this.fire()}
  }
}
if(typeof module!=='undefined')module.exports=Run
