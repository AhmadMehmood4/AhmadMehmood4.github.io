/* Illustrative traffic model for the ITS-001 representative section (0+000 to 0+360).
   Car-following: Intelligent Driver Model. Not calibrated to Highway 401 data. No DOM here. */
(function(root){
const ST={RAD1:40,VMS:140,CCTV:180,RAD2:300,INC:212,WORK:[190,330]};
const FROM=-420,TO=420,LANES=4,KMH=3.6;
const STAGES=['Monitor traffic','Identify potential incident','Check CCTV view','Assess severity and lanes','Update travellers'];
const MSG={normal:['TRAFFIC','MOVING WELL'],incident:['INCIDENT AHEAD','KEEP LEFT'],work:['ROADWORK AHEAD','RIGHT LANE CLOSED']};
class Sim{
 constructor(seed=7){this.seed=seed;this.reset()}
 rnd(){this.r=(this.r*1664525+1013904223)>>>0;return this.r/4294967296}
 reset(){this.r=this.seed*7919+1;this.t=0;this.id=0;this.eb=[];this.wb=[];this.block=[];this.next={eb:Array(LANES).fill(0),wb:Array(LANES).fill(0)};this.pass={RAD1:[],RAD2:[]};this.hist=[];this.scenario='normal';this.stage=0;this.stageAt=0;this.alarm=0;this.detected=false;this.vms='normal';this.packets=[];this.log=[];this.lastPoll=0;this.lastSec=0;this.low=0;
  for(const d of['eb','wb'])for(let l=0;l<LANES;l++)for(let x=FROM+20+l*9;x<TO;x+=62+this.rnd()*36)this.add(d,l,x)}
 add(d,l,x){const truck=l>=2&&this.rnd()<.13;this[d].push({id:++this.id,x,lane:l,y:l,v:(100-l*3)/KMH,v0:(106-l*4+(this.rnd()-.5)*12-(truck?8:0))/KMH,len:truck?18:9,truck,col:Math.floor(this.rnd()*5),cool:0})}
 say(k,m){this.log.push({t:this.t,k,m});if(this.log.length>120)this.log.shift()}
 send(path,cb){this.packets.push({path,p:0,cb})}
 set(s){const was=this.scenario;this.scenario=s;
  const inc=x=>x==='incident'||x==='detection'||x==='response';
  if(inc(s)){if(!inc(was)){this.block=[{x:ST.INC,lane:3,len:18,kind:'stalled'},{x:ST.INC+3,lane:2,len:12,kind:'debris'}];this.eb=this.eb.filter(v=>!(v.lane>=2&&v.x>ST.INC-45&&v.x<ST.INC+24));this.stage=0;this.detected=false;this.low=0;this.vms='normal';this.say('bad','A stopped vehicle blocks the two right eastbound lanes at 0+212')}
   if(s==='incident'&&inc(was)&&was!=='incident'){this.stage=0;this.detected=false;this.low=0;if(this.vms!=='normal')this.vms='normal'}
   if(s==='detection'&&this.stage>2){this.stage=2;this.vms='normal'}}
  else{this.block=[];this.stage=0;this.detected=false;this.low=0;this.packets=[];
   if(s==='work'){for(let x=ST.WORK[0];x<=ST.WORK[1];x+=14)this.block.push({x,lane:3,len:14,kind:'closed'});this.eb=this.eb.filter(v=>!(v.lane===3&&v.x>ST.WORK[0]-40&&v.x<ST.WORK[1]+20));this.say('st','Planned closure of the right eastbound lane, 0+190 to 0+330');this.send('vms',()=>{this.vms='work';this.say('ok','VMS-01 shows the roadwork message')})}
   else{this.vms='normal';this.say('st',was==='normal'?'Normal operations':'Road clear. Normal message restored')}}}
 lead(L,l,x,self){let b=null,g=1e9;for(const o of L)if(o!==self&&(o.lane===l||Math.abs(o.y-l)<.45)&&o.x>x&&o.x-x<g){g=o.x-x;b=o}return b}
 back(L,l,x,self){let b=null,g=1e9;for(const o of L)if(o!==self&&o.lane===l&&o.x<=x&&x-o.x<g){g=x-o.x;b=o}return b}
 acc(v,o,v0){const a=1.7,b=2.6,T=1.05,s0=3.2,f=1-Math.pow(v.v/v0,4);if(!o)return a*f;const s=Math.max(.4,o.x-o.len-v.x),q=s0+Math.max(0,v.v*T+v.v*(v.v-(o.v||0))/(2*Math.sqrt(a*b)));return Math.max(-7,a*(f-(q/s)*(q/s)))}
 drive(L,dt,blocks,dir){const w=dir==='eb',B=w?blocks.map(b=>({x:b.x,lane:b.lane,y:b.lane,v:0,len:b.len})):[];
  for(const v of L){let v0=v.v0;const informed=w&&this.vms!=='normal'&&v.x>-160&&v.x<(this.vms==='work'?ST.WORK[1]:ST.INC+10);if(informed)v0=Math.min(v0,75/KMH);if(w&&B.length&&v.lane===(this.scenario==='work'?2:1)&&v.x>B[0].x-60&&v.x<B[0].x+15)v0=Math.min(v0,(this.scenario==='work'?70:38)/KMH);
   let o=this.lead(L,v.lane,v.x,v);const bl=B.filter(b=>b.lane===v.lane&&b.x-b.len>v.x-2).sort((p,q)=>p.x-q.x)[0];const near=bl&&bl.x-bl.len-v.x;if(bl&&(!o||bl.x-bl.len<o.x-o.len))o=bl;v.a=this.acc(v,o,v0);v.cool-=dt;
   if(v.cool<=0){const look=informed?330:170,must=bl&&near<look;const opts=[v.lane-1,v.lane+1].filter(l=>l>=0&&l<LANES);for(const l of opts){const ab=B.find(b=>b.lane===l&&b.x+4>v.x&&b.x-b.len-v.x<(must?look:210));if(ab)continue;if(must&&l>v.lane)continue;const f=this.lead(L,l,v.x,v),r=this.back(L,l,v.x,v);const urg=must&&near<70;const gf=f?f.x-f.len-v.x:1e9,gr=r?v.x-v.len-r.x:1e9;if(gf<(urg?2.5:6+v.v*.35)||gr<(urg?2:5+(r?r.v*.35:0)))continue;const na=this.acc(v,f,v0),ra=r?this.acc(r,v,r.v0):0;if(ra<(urg?-5:-2.6))continue;if(must||na>v.a+.7+(l>v.lane?-.15:0)){v.lane=l;v.cool=must?1.4:4.5;break}}}}
  for(const v of L){const x=v.x;v.v=Math.max(0,v.v+v.a*dt);v.x+=v.v*dt;v.y+=Math.max(-dt*1.1,Math.min(dt*1.1,v.lane-v.y));if(w)for(const[k,s]of[['RAD1',ST.RAD1],['RAD2',ST.RAD2]]){if(x<s&&v.x>=s)this.pass[k].push([this.t,v.v*KMH])}}
  this[dir]=L.filter(v=>v.x<TO)}
 inflow(d,dt){const q=(this.scenario==='normal'?1050:1420)/3600;for(let l=0;l<LANES;l++){this.next[d][l]-=dt;if(this.next[d][l]<=0){const f=this.back(this[d],l,1e9);const last=this[d].filter(v=>v.lane===l).reduce((m,v)=>Math.min(m,v.x-v.len),1e9);if(last>FROM+26){this.add(d,l,FROM);const nv=this[d][this[d].length-1];if(last<FROM+70){const lv=this[d].filter(v=>v.lane===l&&v!==nv).sort((a,b)=>a.x-b.x)[0];if(lv)nv.v=Math.min(nv.v,lv.v+2)}this.next[d][l]=.75/q+this.rnd()*.5/q}else this.next[d][l]=.4}}}
 radar(k,s){const P=this.pass[k]=this.pass[k].filter(p=>this.t-p[0]<12);const here=this.eb.filter(v=>Math.abs(v.x-s)<22).map(v=>v.v*KMH);const a=P.map(p=>p[1]).concat(here);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
 step(dt){this.t+=dt;this.inflow('eb',dt);this.inflow('wb',dt);this.drive(this.eb,dt,this.block,'eb');this.drive(this.wb,dt,[],'wb');
  for(const p of this.packets)p.p+=dt/ (p.path==='poll1'||p.path==='poll2'?2.2:2.8);const done=this.packets.filter(p=>p.p>=1);this.packets=this.packets.filter(p=>p.p<1);done.forEach(p=>p.cb&&p.cb());
  if(this.t-this.lastPoll>5){this.lastPoll=this.t;this.send('poll1');this.send('poll2')}
  if(this.t-this.lastSec>=1){this.lastSec+=1;if(this.t-this.lastSec>2)this.lastSec=this.t;const a=this.radar('RAD1',ST.RAD1),b=this.radar('RAD2',ST.RAD2);this.r1=a;this.r2=b;this.hist.push([a,b]);if(this.hist.length>120)this.hist.shift();this.logic(a,b)}}
 /* Illustrative rule: RAD-01 below 60 km/h for 5 s while RAD-02 is at least 20 km/h faster. */
 logic(a,b){const s=this.scenario;if(s==='detection'||s==='response'){if(!this.detected){this.low=a!=null&&a<60&&(b==null||b-a>20)?this.low+1:0;if(this.low>=5){this.detected=true;this.stage=1;this.stageAt=this.t;this.say('bad',`RAD-01 averages ${Math.round(a)} km/h while RAD-02 stays faster. Alarm raised`);this.send('alarm',()=>{this.say('st','Alarm reaches the operations centre over fibre');this.stage=2;this.stageAt=this.t;this.send('cctv',()=>{this.say('ok','CCTV-01 view confirms stopped vehicles. Incident verified');this.verified=true;if(this.scenario==='response')this.assess()})})}}else if(s==='response'&&this.stage===2&&this.verified&&!this.packets.some(p=>p.path==='cctv'||p.path==='alarm'))this.assess()}else this.verified=false}
 assess(){if(this.stage>=3)return;this.stage=3;this.stageAt=this.t;this.say('st','Two right lanes affected. Operator selects a message');this.send('vms',()=>{if(this.scenario!=='response')return;this.stage=4;this.stageAt=this.t;this.vms='incident';this.say('ok','VMS-01 updated. Approaching drivers slow and merge left')})}
 queue(){const S=this.eb.filter(v=>v.x>-10&&v.x<ST.WORK[1]&&v.v*KMH<35);return S.length>3&&this.block.length?[Math.max(0,Math.min(...S.map(v=>v.x-v.len))),this.block[0].x]:null}
 tele(){const V=this.eb.concat(this.wb).filter(v=>v.x>=0&&v.x<=360),E=this.eb.filter(v=>v.x>=0&&v.x<=360),m=E.length?E.reduce((s,v)=>s+v.v,0)/E.length*KMH:0,s=this.scenario;return{count:V.length,speed:m,cond:m>80?'Free flow':m>55?'Slowing':m>30?'Congested':'Queued',incident:this.block.length?(s==='work'?'Planned closure':this.stage>=2&&this.verified?'Verified':this.detected?'Suspected':'Present, not yet reported'):'None',detect:s==='incident'?'Speeds recorded, alarm logic off in this step':s==='detection'||s==='response'?(this.detected?'Alarm at RAD-01':this.low?'Low speed at RAD-01, confirming':'Watching both stations'):'Monitoring',comms:this.packets.some(p=>!p.path.startsWith('poll'))?'Priority message in transit':this.packets.length?'Polling both stations':'Link idle',vms:MSG[this.vms],r1:this.r1,r2:this.r2,stage:this.stage}}
}
root.ItsCore={Sim,ST,STAGES,MSG,LANES};if(typeof module!=='undefined')module.exports=root.ItsCore;
})(typeof window!=='undefined'?window:globalThis);
