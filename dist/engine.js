/* Lane coordinates are relative to center. z = 1 is the squad's line. */
class Run {
  constructor(sector=1,score=0,emit=()=>{}){
    const five=sector%5===0, count=7+Math.min(5,Math.floor(sector/2))+(five?2:0)
    Object.assign(this,{sector,score,emit,time:0,count,peak:count,kills:0,x:0,aim:0,wave:1,foes:[],gates:[],lock:1000,charge:0,respawn:0,shot:0,spawner:1.25,nextGate:4,seq:0,boss:null,over:'',
      five,extent:five?2:1,archers:[],arrows:[],permaRush:false,extraTroops:0,picks:0,backup:0,rush:0,volley:0,flankTimer:4})
    // The opening rush and the Titan have separate, bounded difficulty curves.
    const rank=sector-1
    this.scale=1+1.17*(1-Math.exp(-rank/8))
    this.titanHP=Math.round(4020+4150*(1-Math.exp(-rank/10)))
    for(let i=0;i<3;i++)this.spawn(.21-.115*i,i===0?2:3,1)
    if(five){
      this.reinforce()
      this.flank(-2);this.flank(2)
    }
  }
  spawn(z,num,wave){
    const pattern=[0,-.29,.29]
    for(let i=0;i<num;i++){
      const lane=num===1?0:num===2?(i?-.19:.19):pattern[i]
      const heavy=wave>=2&&i===0&&(this.seq+Math.floor((this.sector-1)/5))%3===0
      const hp=Math.ceil((heavy?82:18+wave*4)*this.scale)
      this.foes.push({z:z-(i===0?0:.036),x:lane,seed:this.seq*2+i,hp,max:hp,speed:(.157+wave*.013)*(heavy?.9:1),cost:heavy?9:wave>2?4:3,heavy})
    }
    this.seq++
  }
  flank(x){
    const hp=Math.round((22+4*this.wave)*this.scale)
    this.foes.push({x,z:.395,seed:this.seq+this.wave,hp,max:hp,speed:.105,cost:2})
  }
  reinforce(){
    for(const x of [-2,2]){
      const hp=Math.round((144+68*(this.wave-1))*Math.min(1.58,this.scale))
      this.archers.push({x,z:0,archer:true,seed:this.wave*2+x+2,hp,max:hp,cool:x<0?2.3:4.5})
    }
    this.ranks()
  }
  ranks(){
    const rows={'-2':0,'2':0}
    for(const a of this.archers)a.z=.29-.083*rows[a.x]++
  }
  activate(which){
    if(this.over||!this.picks||this.rush||this.backup||!['backup','rush'].includes(which))return false
    this.picks=0
    this[which]=which==='rush'?4:5
    this.emit('power',which)
    return true
  }
  change(amount,x,z,fromGate=false){
    if(!amount)return
    const n=Math.max(0,this.count+amount)
    this.emit('count',{amount:n-this.count,x,z,fromGate})
    this.count=n;this.peak=Math.max(this.peak,n)
    if(!n)this.over='lost'
  }
  // Each lane resolves from the squad toward the horizon. Backup may cover
  // another lane, but it must clear that lane's guards to reach an archer.
  targets(lane){
    const list=this.foes.filter(f=>f.z>=-.02&&f.hp>0&&(Math.abs(f.x)<1?0:f.x)===lane)
    if(!lane&&this.boss)list.push(this.boss)
    for(const a of this.archers)if(a.x===lane)list.push(a)
    return list.sort((a,b)=>b.z-a.z)
  }
  strike(list,dmg){
    let reorder=false
    for(const f of list){
      f.flash=.073
      const used=Math.min(f.hp,dmg)
      f.hp-=used;dmg-=used
      if(f.hp<=0){
        this.score+=f.boss?2000:f.archer?125:f.heavy?100:25;this.kills++
        this.emit('pop',f)
        if(f.boss){this.over='won';this.score+=5*this.count;break}
        if(f.archer){this.change(3,f.x,f.z);reorder=true}
      }
      if(!dmg)break
    }
    this.foes=this.foes.filter(f=>f.hp>0)
    if(reorder){this.archers=this.archers.filter(a=>a.hp>0);this.ranks()}
  }
  fire(){
    const lane=Math.round(this.x),damage=Math.floor(4+Math.min(this.count,36)*.74+Math.max(0,this.count-36)*.15)
    let t,kind=''
    if(!lane||Math.abs(lane)===2){
      const list=this.targets(lane)
      t=list[0];kind='enemy'
      this.strike(list,damage)
    }else{
      const gate=this.gates.find(g=>g.x===lane&&g.z>.02&&g.n<g.limit)
      if(gate){
        t=gate;kind='gate';gate.flash=.08
        const prev=gate.n
        gate.hits+=damage
        while(gate.hits>=gate.step&&gate.n<gate.limit){gate.hits-=gate.step;gate.n++}
        if(gate.n===0)gate.n=1
        if(prev<0&&gate.n>0)this.emit('flip',gate)
        if(gate.n===gate.limit)this.emit('max',gate)
      }else if(lane===-1){
        t={x:-1,z:.535};kind='farm';this.charge++
        if(this.charge>=4){this.charge=0;this.change(1,-1,t.z)}
      }else if(!this.respawn){
        t={x:1,z:.535};kind='lock'
        this.lock=Math.max(0,this.lock-damage)
        if(!this.lock){
          this.change(99,1,t.z);this.score+=500;this.respawn=20
          // A saved choice or an active power occupies the same slot.
          if(this.picks||this.rush||this.backup)this.emit('full')
          else{
            this.picks=1
            this.emit('ready')
          }
        }
      }
    }
    this.emit('shot',{x:t?t.x:lane,z:t?t.z:-.06,hit:!!t,kind,boss:t?.boss})
    if(this.backup&&!this.over){
      const fronts=(this.five?[-2,0,2]:[0]).map(x=>this.targets(x).filter(f=>!f.boss))
      const list=fronts.filter(l=>l.length).sort((a,b)=>b[0].z-a[0].z)[0]
      if(list){
        const {x,z}=list[0]
        this.strike(list,Math.round(damage*.45))
        this.emit('cover',{x,z})
      }
    }
  }
  get fireRate(){return 1+(this.permaRush ? .25 : 0)+(this.rush ? .25 : 0)}
  tick(dt){
    if(this.over)return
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
    const w=Math.min(5,Math.floor(this.time/14)+1)
    if(w!==this.wave){
      this.wave=w
      if(w===5){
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
    if(this.respawn>0){this.respawn=Math.max(0,this.respawn-dt);if(!this.respawn)this.lock=1000}
    this.spawner-=dt;this.nextGate-=dt
    if(w<5&&this.spawner<=0){
      this.spawn(-.06,(w===1?2:3)-(this.five&&this.seq%2===0?1:0),w)
      this.spawner=[0,1.48,1.3,1.08,.91][w]
    }
    if(this.nextGate<=0&&this.time<51){
      const x=[-1,1,1,-1,1,-1,1][Math.round((this.time-4)/7)%7]
      this.gates.push({x,z:0,n:-(6+w*2),limit:12+w*2,step:5+w,hits:0})
      this.nextGate=7
    }
    if(this.five){
      if(w<5&&(this.flankTimer-=dt)<=0){
        this.flank(-2);this.flank(2);this.flankTimer=4.7
      }
      // Stagger stacked archers so a whole volley can't hit in one frame.
      this.volley-=dt
      let next
      for(const a of this.archers){
        a.cool-=dt
        if(a.cool<=0&&(!next||a.cool<next.cool))next=a
      }
      if(next&&this.volley<=0){
        const arrow={from:next.x,z:next.z,target:Math.round(this.x),p:0}
        this.arrows.push(arrow)
        next.cool=4.4;this.volley=.88;this.emit('arrow',arrow)
      }
      for(const a of this.arrows){
        a.p+=dt/1.8
        if(a.p>=1){
          const hit=Math.round(this.x)===a.target
          this.emit('land',{x:a.target,hit,clear:!this.arrows.some(other=>other!==a&&other.target===a.target&&other.p<1)})
          if(hit)this.change(-Math.max(1,Math.round(this.count*.25)),a.target,1)
          if(this.over)return
        }
      }
      this.arrows=this.arrows.filter(a=>a.p<1)
    }
    for(let g of this.gates){
      g.z+=dt*.21
      if(g.z>=1){
        const caught=Math.round(this.x)===g.x
        this.emit('arrival',{x:g.x,n:g.n,limit:g.limit,caught})
        if(caught)this.change(g.n,g.x,.9,true)
      }
      if(this.over)return
    }
    this.gates=this.gates.filter(g=>g.z<1)
    for(let f of this.foes){
      f.z+=dt*f.speed
      if(f.z>=1){this.change(-f.cost,f.x,1);if(this.over)return}
    }
    this.foes=this.foes.filter(f=>f.z<1)
    if(this.boss){
      let b=this.boss;b.z=Math.min(.91,b.z+dt*(this.five?.071:.077))
      if(b.z>=.91&&(b.cool-=dt)<=0){
        this.change(-28,0,1);b.cool=.88;b.slam=.24
        if(this.over)return
      }
    }
    this.shot-=dt
    if(this.shot<=0){this.shot+=.115/this.fireRate;this.fire()}
  }
}
if(typeof module!=='undefined')module.exports=Run
