/* Interface for the corridor simulation. The traffic model lives in its-core.js. */
(function(){
const I=window.ItsCore,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lab=$('#itslab');if(!I||!lab)return;
const NS='http://www.w3.org/2000/svg',D=JSON.parse($('#its-data').textContent),svg=$('#its'),K=24,CX=Math.cos(Math.PI/6)*K,CY=K/2,pt=(x,y,z=0)=>[(x-y)*CX,(x+y)*CY-z*K];
const set=(id,v)=>{const e=$('#'+id);if(e&&e.textContent!==v)e.textContent=v},g=(h,c)=>{const e=document.createElementNS(NS,'g');e.innerHTML=h;if(c)e.setAttribute('class',c);return e};
const LW=[0,1,2,3].map(i=>$(`#its .lw[data-l="${i}"]`)),LE=[0,1,2,3].map(i=>$(`#its .le[data-l="${i}"]`)),pk=$('#its-pk'),wk=$('#its-work'),qz=$('#its-q');
const COL=['st','cp','tl','bd','dk'];let S,cars,run=false,speed=1,last=0,vis=true,acc=0,uiT=0,seq=0,seqT=0,logN=0,pkts=new Map(),blk='',info='radar';
const TOC=[22.5,15],PATHS={poll1:[[4,10.3],[5.1,10.75],[22.5,10.75],TOC],poll2:[[30,10.3],[31.1,10.75],[22.5,10.75],TOC],cctv:[[18,.1],[18,10.75],[22.5,10.75],TOC],vms:[TOC,[22.5,10.75],[14,10.75],[14,10.1]]};PATHS.alarm=PATHS.poll1;
const along=(p,t)=>{const d=p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1]));let s=t*d.reduce((a,b)=>a+b,0);for(let i=0;i<d.length;i++){if(s<=d[i]||i===d.length-1){const f=Math.min(1,s/d[i]);return[p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f]}s-=d[i]}};
function fresh(){S=new I.Sim(7);for(let i=0;i<120;i++)S.step(.1);S.log=[];S.t=0;S.lastPoll=0;S.lastSec=0;S.pass={RAD1:S.pass.RAD1.map(p=>[p[0]-12,p[1]]),RAD2:S.pass.RAD2.map(p=>[p[0]-12,p[1]])};S.hist=S.hist.slice(-12);cars=new Map();logN=0;seq=0;blk='x';[...LW,...LE,pk,wk].forEach(e=>e.replaceChildren());pkts.clear();$('#its-log').replaceChildren()}
function place(list,dir){const L=dir>0?LE:LW,seen=new Set();for(const v of list){const sx=dir>0?v.x/10-(v.truck?1.98:1.02):36-v.x/10,front=dir>0?v.x/10:36-v.x/10;const len=v.truck?1.98:1.02;if(sx<.05||sx+len>35.95){continue}
  let c=cars.get(v.id);if(!c){c={e:g(D.veh[(v.truck?'t':'c')+COL[v.col]+(dir>0?1:-1)]),l:-1};cars.set(v.id,c)}seen.add(v.id);c.x=sx;const l=Math.max(0,Math.min(3,Math.round(v.y)));
  if(c.l!==l){c.l=l;const n=[...L[l].children].find(e=>+e.dataset.x>sx);L[l].insertBefore(c.e,n||null)}c.e.dataset.x=sx.toFixed(2);const y=dir>0?6.12+v.y*.9:4.02-v.y*.9,[X,Y]=pt(sx,y);c.e.setAttribute('transform',`translate(${X.toFixed(1)},${Y.toFixed(1)})`);const f=Math.min(1,(sx-.05)/.9,(35.95-sx-len)/.9);c.e.style.opacity=f>.98?'':Math.max(0,f).toFixed(2)}
 return seen}
function blocks(){const k=S.scenario==='work'?'work':S.block.length?'inc':'';if(k===blk)return;blk=k;wk.replaceChildren();$$('#its .bk1').forEach(e=>e.remove());
 const at=(h,x,y,c)=>{const e=g(h,c),[X,Y]=pt(x,y);e.setAttribute('transform',`translate(${X.toFixed(1)},${Y.toFixed(1)})`);e.dataset.x=x.toFixed(2);return e};
 if(k==='work'){for(let i=0;i<5;i++)wk.append(at(D.veh.cone,15.2+i*.9,9.5-i*.19));for(let x=19.6;x<33;x+=1.1)wk.append(at(D.veh.cone,x,8.72));wk.append(at(D.veh.work,24.2,8.82))}
 if(k==='inc'){const put=(h,x,l)=>{const n=[...LE[l].children].find(e=>+e.dataset.x>x);LE[l].insertBefore(at(h,x,6.12+l*.9,'bk1'),n||null)};put(D.veh.stall,19.2,3);put(D.veh.debris,20.4,2)}}
function draw(){const a=place(S.eb,1),b=place(S.wb,-1);for(const[id,c]of cars)if(!a.has(id)&&!b.has(id)){c.e.remove();cars.delete(id)}blocks();
 const q=S.queue();qz.setAttribute('points',q?[[q[0]/10,6],[q[1]/10,6],[q[1]/10,9.6],[q[0]/10,9.6]].map(p=>pt(...p).map(n=>n.toFixed(1)).join()).join(' '):'');
 const live=new Set(S.packets);for(const[p,e]of pkts)if(!live.has(p)){e.remove();pkts.delete(p)}for(const p of S.packets){let e=pkts.get(p);if(!e){e=document.createElementNS(NS,'circle');e.setAttribute('r',p.path.startsWith('poll')?5:7.5);e.setAttribute('class','pkt'+(p.path.startsWith('poll')?'':' p'));pk.append(e);pkts.set(p,e)}const[x,y]=pt(...along(PATHS[p.path],Math.min(1,p.p)));e.setAttribute('cx',x.toFixed(1));e.setAttribute('cy',y.toFixed(1))}
 const al=S.detected;$('#its .b1').classList.toggle('al',al);$('#its .b1').classList.toggle('on',!al);$('#its .b2').classList.add('on');$('#its .fov').classList.toggle('on',S.stage>=2)}
const N={normal:'Normal operations',incident:'Incident',detection:'Detection',response:'Response',work:'Roadwork'};
function tele(){const t=S.tele();set('it-s',N[S.scenario]);set('it-n',String(t.count));set('it-v',Math.round(t.speed)+' km/h');set('it-c',t.cond);set('it-i',t.incident);set('it-d',t.detect);set('it-l',t.comms);set('it-m',t.vms.join(' / '));set('its-m1',t.vms[0]);set('its-m2',t.vms[1]);set('it-t',S.t.toFixed(0)+' s');
 $$('[data-sc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sc===S.scenario));const st=S.block.length&&S.scenario!=='work'?S.stage:0;$$('#its-steps li').forEach((l,i)=>{l.className=i===st?'on':i<st?'dn':'';i===st?l.setAttribute('aria-current','step'):l.removeAttribute('aria-current')});set('its-say',D.say[S.scenario]);
 const H=S.hist.slice(-60),f=k=>{let o='',p=0;H.forEach((h,i)=>{if(h[k]==null){p=0;return}o+=(p?'L':'M')+(i/59*300).toFixed(1)+' '+(100-h[k]/120*100).toFixed(1);p=1});return o};$('#tr1').setAttribute('d',f(0));$('#tr2').setAttribute('d',f(1));set('r1v',t.r1==null?'no vehicles':Math.round(t.r1)+' km/h');set('r2v',t.r2==null?'no vehicles':Math.round(t.r2)+' km/h');
 if(S.log.length!==logN){const b=$('#its-log');S.log.slice(logN).forEach(l=>{const li=document.createElement('li');li.className=l.k;const c=document.createElement('b');c.textContent=l.t.toFixed(0)+' s';li.append(c,document.createTextNode(l.m));b.prepend(li)});logN=S.log.length}}
/* The demonstration waits for the modelled traffic, not for fixed times. */
function sequence(dt){if(!seq)return;seqT+=dt;const go=(s,n)=>{S.set(s);seq=n;seqT=0};if(seq===1&&seqT>5)go('incident',2);else if(seq===2&&seqT>12)go('detection',3);else if(seq===3&&S.verified&&S.stage>=2&&seqT>6&&!S.packets.some(p=>p.path==='cctv'))go('response',4);else if(seq===4&&S.stage>=4&&seqT>26)go('normal',5);else if(seq===5&&seqT>20){seq=0;ui()}}
function tick(n){if(!run)return;if(last&&vis&&!document.hidden){acc+=Math.min(.1,(n-last)/1000)*speed;while(acc>=.05){acc-=.05;S.step(.05);sequence(.05)}draw();uiT+=n-last;if(uiT>200){uiT=0;tele()}}last=n;requestAnimationFrame(tick)}
function go(){if(!run){run=true;last=0;requestAnimationFrame(tick)}ui()}
function ui(){$('#its-go').textContent=run?'Pause':S.t>0?'Resume':'Start';$('#its-go').setAttribute('aria-pressed',run);$('#its-seq').textContent=seq?'Restart incident sequence':'Run incident sequence';set('its-live',seq&&run?'Sequence running':run?'Running':S.t>0?'Paused':'Ready')}
$('#its-go').addEventListener('click',()=>{if(run){run=false;ui()}else go()});
$('#its-seq').addEventListener('click',()=>{fresh();seq=1;seqT=0;if(speed<2){speed=2;$('#its-sp').value='2'}draw();tele();go()});
$('#its-rs').addEventListener('click',()=>{run=false;fresh();draw();tele();ui()});
$('#its-sp').addEventListener('change',e=>speed=+e.target.value);
$$('[data-sc]').forEach(b=>b.addEventListener('click',()=>{seq=0;S.set(b.dataset.sc);tele();draw();go()}));
const show=k=>{info=k;const d=D.eq[k];set('eq-t',d.t);['f','r','w','a'].forEach(x=>set('eq-'+x,d[x]));$$('#its [data-eq]').forEach(e=>e.classList.toggle('on',e.dataset.eq===k));$$('.eqc button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===k))};
svg.addEventListener('click',e=>{const q=e.target.closest('[data-eq]');if(q)show(q.dataset.eq)});$$('.eqc button').forEach(b=>b.addEventListener('click',()=>show(b.dataset.e)));
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe($('.its-v'));
fresh();draw();tele();show('radar');ui();const w=$('.its-v');if(w.scrollWidth>w.clientWidth)w.scrollLeft=(w.scrollWidth-w.clientWidth)*.42;lab.dataset.ready=1;window.__its=()=>S;
})();
