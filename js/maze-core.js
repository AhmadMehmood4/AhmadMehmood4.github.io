/* Navigation logic of main.asm, routine by routine, on a simple simulated robot.
   Board units: the four-panel board is treated as 4 wide by 8 long. No DOM here. */
(function(root){
const K={THRESH:{A:0x60,B:0xA0,C:0x40,D:0xA0},T_JFWD:8,T_TURN_90:22,T_SPIN_180:50,T_BACKUP:12,T_LOST:46,MAX_JUNC:8};
const ST=['IDLE','WAIT_REL','FOLLOW','JUNC_FWD','ROTATE','BACKUP','DONE','LOST'];
const L=1,S=2,R=4,FIXED=0x80,NM={1:'L',2:'S',4:'R'},WD={1:'left',2:'straight',4:'right'};
const A=1,B=2,C=4,D=8;
/* Tape layout measured from the straightened photograph: [across, along] */
const J={A:[1.18,2.36],B:[2.24,2.36],C:[3.28,2.36],D:[3.22,4.65],E:[2.49,4.65],F:[2.46,6.45],G:[1.17,6.45]};
const curve=[[.42,.3],[.42,.54],[.43,.79],[.52,1.0],[.76,1.23],[1.0,1.45],[1.14,1.69],[1.18,1.95],[1.18,2.36]];
const smooth=p=>{const o=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let t=1;t<=6;t++){const s=t/6,f=k=>.5*(2*b[k]+(c[k]-a[k])*s+(2*a[k]-5*b[k]+4*c[k]-d[k])*s*s+(3*b[k]-a[k]-3*c[k]+d[k])*s*s*s);o.push([f(0),f(1)])}}return o};
const TAPE=[smooth(curve),[J.A,[1.17,3.3]],[J.A,J.B,J.C],[J.B,[2.23,3.3]],[[3.31,.87],J.C,J.D],[J.D,[3.22,5.69]],[J.D,J.E],[J.E,[1.52,4.65]],[J.E,J.F],[J.F,[2.46,7.42]],[J.F,J.G],[J.G,[.24,6.45]],[J.G,[1.17,8]]];
const BLOCK=[[.74,3.3,2.15,.14,'long'],[3.05,.72,.88,.15],[2.99,5.69,.77,.15],[1.37,4.23,.15,.84],[2.16,7.42,.76,.17],[.09,6.1,.15,.9]]; // x,y,w,h
const SEG=[];TAPE.forEach(l=>{for(let i=0;i<l.length-1;i++)SEG.push([...l[i],...l[i+1]])});
const dist=(x,y)=>{let m=9;for(const[a,b,c,d]of SEG){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-t*u,y-b-t*v))}return m};
const G={v:.42,w:86*Math.PI/180,half:.031,spot:.004,sx:.14,sy:.085,bow:.29,nose:.31,TICK:1/23,PASS:.055,DT:.005};
const SPOT={A:[G.bow,0],B:[G.sx,G.sy],C:[G.sx,0],D:[G.sx,-G.sy]};       // forward, left
class Robot{
 constructor(o={}){this.o=o;this.reset()}
 reset(){Object.assign(this,{x:.42,y:.42,h:Math.PI/2,t:0,tofT:0,passT:0,TOF:0,m:[0,0],state:0,T_ALARM:0,T_LOST_AT:0,DARK:0,raw:{A:0,B:0,C:0,D:0},ROT_DIR:0,OFFLINE:0,JUNC_ARMED:0,PATH:Array(8).fill(0),OPTS:Array(8).fill(0),JUNC_OPTS:0,dead:0,dist:0,passes:0,active:-1,access:'',trail:[[.42,.42]],marks:[],log:[],prev:-1,edge:'',decision:'Waiting for the front bumper',front:false,rear:false,hold:0,finished:false});this.INIT_RUN();this.sense()}
 say(k,m){this.log.push({t:this.t,k,m});if(this.log.length>200)this.log.shift()}
 go(s){if(s!==this.state){this.edge=ST[this.state]+'>'+ST[s];this.prev=this.state;this.state=s;this.onstate&&this.onstate(this.edge)}}
 INIT_RUN(){this.JUNC_NUM=0;this.RETRY=0;this.RETURNING=0;this.RET_IDX=0;this.LAST_CHOICE=0;this.LAST_STEER=0;this.PATH.fill(0);this.OPTS.fill(0)}
 // motors: [left, right]
 OFF(){this.m=[0,0]}FWD(){this.m=[1,1]}REV(){this.m=[-1,-1]}PL(){this.m=[-1,1]}PR(){this.m=[1,-1]}VL(){this.m=[0,1];this.LAST_STEER=0}VR(){this.m=[1,0];this.LAST_STEER=1}
 alarm(n){this.T_ALARM=(this.TOF+n)&255}due(a){return((this.TOF-a)&255)<128}
 INIT_FOLLOW(){this.FWD();this.JUNC_ARMED=0;this.OFFLINE=0}
 INIT_ROTATE(n){this.alarm(n);this.ROT_DIR?this.PR():this.PL()}
 at(f,l){const c=Math.cos(this.h),s=Math.sin(this.h);return[this.x+f*c-l*s,this.y+f*s+l*c]}
 sense(){this.DARK=0;['A','B','C','D'].forEach((k,i)=>{const d=dist(...this.at(...SPOT[k])),T=K.THRESH[k],q=Math.max(0,Math.min(1,.5+(G.half+G.spot-d)/.05));this.raw[k]=Math.min(255,Math.round(T*(.55+.9*q)));if(this.raw[k]>T)this.DARK|=1<<i})}
 // operator and obstacles
 bump(){const[nx,ny]=this.at(G.nose,0);this.front=this.hold>0||BLOCK.some(([x,y,w,h])=>nx>x-.005&&nx<x+w+.005&&ny>y-.005&&ny<y+h+.005);
  this.rear=!this.RETURNING&&this.state===2&&this.y>7.72&&this.x<1.7}
 press(){if(this.state===0||this.state===6||this.state===7){this.hold=.35;this.say('op','Front bumper pressed and released to start')}}
 dispatch(){this.passes++;this.sense();[()=>{if(this.front)this.go(1)},()=>{if(!this.front){this.INIT_RUN();this.INIT_FOLLOW();this.decision='Follow the tape';this.say('st','Memory cleared, motors forward');this.go(2)}},()=>this.FOLLOW(),
  ()=>{if(this.due(this.T_ALARM)){this.INIT_ROTATE(K.T_TURN_90);this.go(4)}},
  ()=>{if(this.due(this.T_ALARM)){this.INIT_FOLLOW();this.go(2);this.decision=this.RETURNING?'Follow the tape back':this.RETRY?'Return to the last junction':'Follow the tape'}},
  ()=>{if(this.due(this.T_ALARM)){this.ROT_DIR=1;this.INIT_ROTATE(K.T_SPIN_180);this.go(4);this.decision='Turn around'}},()=>this.STOPPED(),()=>this.STOPPED()][this.state]()}
 STOPPED(){this.OFF();if(this.front)this.go(1)}
 FOLLOW(){if(this.BUMPERS())return;if(this.JUNCTION())return;this.STEER()}
 fail(m){this.OFF();this.go(7);this.decision='Stopped';this.say('bad',m);return 1}
 BUMPERS(){if(this.front){this.dead++;if(this.RETURNING)return this.fail('Front contact on the return trip. Stop.');if(this.RETRY)return this.fail('Second dead end before a correction. Stop.');if(!this.JUNC_NUM)return this.fail('Dead end with no junction recorded. Stop.');
   if(this.OPTS[this.JUNC_NUM-1]&FIXED)return this.fail('This junction was already corrected. Stop.');this.RETRY=1;this.REV();this.alarm(K.T_BACKUP);this.go(5);this.decision='Back up from the dead end';this.say('bad','Dead end. RETRY set, reverse and turn around');return 1}
  if(this.rear){if(this.RETURNING){this.OFF();this.go(6);return 1}this.RETURNING=1;this.RET_IDX=this.JUNC_NUM;this.ROT_DIR=1;this.INIT_ROTATE(K.T_SPIN_180);this.go(4);this.decision='Destination marked, turn around';this.say('ok','Rear bumper marks the destination. Return trip starts at entry '+this.JUNC_NUM);return 1}return 0}
 JUNCTION(){const s=this.DARK;if(!this.JUNC_ARMED){if(!(s&(B|D)))this.JUNC_ARMED=1;return 0}if(!(s&(B|D))||!(s&C))return 0;this.JUNC_ARMED=0;let o=(s&B?L:0)|(s&A?S:0)|(s&D?R:0);if(o===L||o===R)o|=S;this.JUNC_OPTS=o;const c=this.DECIDE();if(c===255)return this.fail('No valid decision at this junction. Stop.');return this.EXEC(c)}
 mark(i,k){const[x,y]=this.at(G.sx,0);this.marks.push({x,y,i,k})}
 DECIDE(){const o=[L,S,R].filter(q=>this.JUNC_OPTS&q).map(q=>WD[q]).join(' and ');
  if(this.RETURNING){if(!this.RET_IDX)return 255;const i=--this.RET_IDX,p=this.PATH[i],c=this.SWAP(p);this.active=i;this.access='read';this.decision=`PATH[${i}] is ${NM[p]}, so go ${WD[c]}`;this.say('mem',`Junction ${i+1} again. Read ${NM[p]}, mirror it, go ${WD[c]}`);return c}
  if(this.RETRY){const i=this.JUNC_NUM-1,old=this.PATH[i],alt=(this.OPTS[i]&7)^old;this.PATH[i]=alt;this.OPTS[i]|=FIXED;this.RETRY=0;const c=this.RETRY_TURN(old,alt);this.active=i;this.access='update';this.decision=`Correct junction ${i+1}: ${NM[old]} becomes ${NM[alt]}`;this.say('mem',`Back at junction ${i+1}. PATH[${i}] changes from ${NM[old]} to ${NM[alt]}, go ${WD[c]}`);return c}
  if(this.JUNC_NUM>=K.MAX_JUNC)return 255;const c=this.JUNC_OPTS&L?L:this.JUNC_OPTS&S?S:R,i=this.JUNC_NUM;this.PATH[i]=c;this.OPTS[i]=this.JUNC_OPTS;this.JUNC_NUM++;this.active=i;this.access='write';this.mark(i);this.decision=`Junction ${i+1}: ${o} open, go ${WD[c]}`;this.say('mem',`Junction ${i+1}: ${o} open. Store ${NM[c]}, go ${WD[c]}`);return c}
 SWAP(c){return c===L?R:c===R?L:c}
 RETRY_TURN(a,b){return a===S?this.SWAP(b):b===S?a:S}
 EXEC(c){this.LAST_CHOICE=c;if(c===S)return 0;this.ROT_DIR=c===R?1:0;this.FWD();this.alarm(K.T_JFWD);this.go(3);return 1}
 STEER(){const s=this.DARK;if(s&C){this.OFFLINE=0;this.FWD()}else if(s&D){this.PR();this.LAST_STEER=1;this.OFFLINE=0}else if(s&B){this.PL();this.LAST_STEER=0;this.OFFLINE=0}else if(s&A){this.FWD();this.OFFLINE=0}
  else{if(!this.OFFLINE){this.OFFLINE=1;this.T_LOST_AT=(this.TOF+K.T_LOST)&255}else if(this.due(this.T_LOST_AT)){this.OFF();if(this.RETURNING){this.go(6);this.decision='Back at the start';this.say('ok','No tape for 46 ticks on the return trip. Treated as arrival')}else this.fail('No tape for 46 ticks. Stop.');return}this.LAST_STEER?this.VR():this.VL()}}
 step(){const d=G.DT;this.t+=d;if(this.hold>0)this.hold-=d;this.tofT+=d;if(this.tofT>=G.TICK){this.tofT-=G.TICK;this.TOF=(this.TOF+1)&255}
  const[l,r]=this.m,v=(l+r)/2*G.v,w=(r-l)/2*G.w;this.x+=v*Math.cos(this.h)*d;this.y+=v*Math.sin(this.h)*d;this.h+=w*d;this.dist+=Math.abs(v)*d;
  const q=this.trail[this.trail.length-1];if(Math.hypot(q[0]-this.x,q[1]-this.y)>.03){this.trail.push([this.x,this.y,this.RETURNING]);}
  this.bump();this.passT+=d;if(this.passT>=G.PASS){this.passT-=G.PASS;this.dispatch();return true}return false}
}
root.MazeCore={Robot,TAPE,BLOCK,J,ST,K,G,SPOT,NM,WD,FIXED,dist};if(typeof module!=='undefined')module.exports=root.MazeCore;
})(typeof window!=='undefined'?window:globalThis);
