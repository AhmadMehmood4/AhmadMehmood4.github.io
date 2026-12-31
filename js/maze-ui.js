/* Interface for the maze simulation. The logic lives in maze-core.js. */
(function(){
const M=window.MazeCore,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lab=$('#mzlab');if(!M||!lab)return;
const NS='http://www.w3.org/2000/svg',T=JSON.parse($('#mz-data').textContent),svg=$('#mz'),G=$('#mz-g'),bot=$('#mz-bot'),tr=$$('#mz-tr polyline'),jn=$('#mz-jn');
const mk=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e},set=(id,v)=>{const e=$('#'+id);if(e.textContent!==v)e.textContent=v};
let R=new M.Robot(),run=false,speed=2,last=0,acc=0,vis=true,pick='IDLE',follow=true,logN=0,vert=null,shown=-1;
const start=()=>{if(R.state===0||R.state===6||R.state===7)R.press();run=true;last=0;ui();requestAnimationFrame(tick)};
const pause=()=>{run=false;ui()};
const reset=()=>{run=false;R=new M.Robot();logN=0;$('#mz-log').replaceChildren();follow=true;draw(true);ui()};
const ended=()=>R.state===6||R.state===7;
function adv(dt){acc=Math.min(acc+dt,.6*speed);while(acc>=M.G.DT){acc-=M.G.DT;R.step();if(ended()){run=false;ui();break}}}
function tick(n){if(!run)return;if(last&&vis&&!document.hidden)adv(Math.min(.1,(n-last)/1000)*speed);last=n;draw();if(run)requestAnimationFrame(tick)}
function onePass(){if(R.state===0)R.press();for(let i=0;i<40;i++)if(R.step())break;draw();ui()}
function nextEvent(){if(R.state===0||ended())R.press();const n=R.log.length,s=R.state;for(let i=0;i<9000;i++){R.step();if(R.log.length>n||R.state!==s)break}draw();ui()}
function ui(){const b=$('#mz-go');b.textContent=run?'Pause':ended()?'Run again':R.t>0?'Resume':'Start';b.setAttribute('aria-pressed',run);$('#mz-ev').disabled=$('#mz-st').disabled=run;set('mz-live',run?'Running':ended()?M.ST[R.state]==='DONE'?'Finished':'Stopped':R.t>0?'Paused':'Ready')}
function orient(){const v=svg.clientWidth<560;if(v===vert)return;vert=v;svg.setAttribute('viewBox',v?'-14 -14 428 828':'-14 -14 828 428');G.setAttribute('transform',v?'matrix(0,-1,1,0,0,800)':'');$$('#mz .bt').forEach(t=>{const[x,y]=t.dataset.p.split(',');v?t.setAttribute('transform',`rotate(90 ${x} ${y})`):t.removeAttribute('transform')});draw(true)}
const P=a=>a.map(q=>(q[1]*100).toFixed(1)+','+(q[0]*100).toFixed(1)).join(' ');
function hdg(){const d=((90-R.h*180/Math.PI)%360+540)%360-180;return d>-45&&d<=45?'Toward the finish':d>45&&d<=135?'Right side of the board':d<=-45&&d>-135?'Left side of the board':'Toward the start'}
function draw(force){
 const a=90-R.h*180/Math.PI;bot.setAttribute('transform',`translate(${(R.y*100).toFixed(1)},${(R.x*100).toFixed(1)}) rotate(${a.toFixed(1)})`);
 const i=R.trail.findIndex(q=>q[2]);tr[0].setAttribute('points',P(i<0?R.trail:R.trail.slice(0,i+1)));tr[1].setAttribute('points',i<0?'':P(R.trail.slice(i)));
 const key=R.marks.length+'.'+R.PATH+'.'+R.active+R.access;if(key!==jn.dataset.k||force){jn.dataset.k=key;jn.replaceChildren(...R.marks.map(m=>{const g=mk('g',{class:'jm'+(R.OPTS[m.i]&128?' fx':'')+(R.active===m.i?' on':'')}),X=m.y*100,Y=m.x*100;g.append(mk('circle',{cx:X,cy:Y,r:13}),mk('text',{x:X,y:Y+5,'text-anchor':'middle',...(vert?{transform:`rotate(90 ${X} ${Y})`}:{})},m.i+1));return g}))}
 ['A','B','C','D'].forEach((k,j)=>{const on=R.DARK>>j&1;$(`#mz-sn [data-s=${k}]`).classList.toggle('on',!!on);const r=$('#sv-'+k);r.classList.toggle('on',!!on);r.querySelector('u').style.width=R.raw[k]/2.55+'%';const v=r.querySelector('b'),t='$'+R.raw[k].toString(16).toUpperCase().padStart(2,'0');if(v.textContent!==t)v.textContent=t});
 const s=M.ST[R.state];set('mt-s',s);set('mt-m',R.state<2?'Waiting':ended()?'Stopped':R.RETURNING?'Return trip':R.RETRY?'Correcting a dead end':'Exploring');set('mt-h',hdg());set('mt-j',R.JUNC_NUM+' of 8');set('mt-b',R.JUNC_NUM*2+' of 16 bytes');set('mt-d',String(R.dead));set('mt-l',R.dist.toFixed(1)+' units');set('mt-t',R.t.toFixed(1)+' s');set('mt-c',R.decision);
 $$('#mz-mem [data-p]').forEach((e,j)=>{const w=R.PATH[j],u=M.NM[w]||'\u00a0';if(e.textContent!==u)e.textContent=u;e.className=j===R.active?R.access:''});
 $$('#mz-mem [data-o]').forEach((e,j)=>{const w=R.OPTS[j],u=w?['','L','S','LS','R','LR','SR','LSR'][w&7]:'\u00a0';if(e.textContent!==u)e.textContent=u;e.className=(j===R.active?R.access:'')+(w&128?' fx':'')});
 set('mz-vars',`JUNC_NUM ${R.JUNC_NUM}   RET_IDX ${R.RET_IDX}   RETRY ${R.RETRY}   RETURNING ${R.RETURNING}`);
 set('mz-acc',R.active<0?'No junction recorded yet':{write:'Entry '+(R.active+1)+' written',update:'Entry '+(R.active+1)+' corrected and marked fixed',read:'Entry '+(R.active+1)+' read for the return trip'}[R.access]);
 $$('#fs .nd1').forEach(g=>g.classList.toggle('on',g.dataset.s===s));$$('#fs .ed').forEach(g=>g.classList.toggle('on',g.dataset.e===R.edge));if(follow&&pick!==s||shown!==pick){if(follow)pick=s;info()}
 if(R.log.length!==logN){const box=$('#mz-log');R.log.slice(logN).forEach(l=>{const li=document.createElement('li');li.className=l.k;const b=document.createElement('b');b.textContent=l.t.toFixed(1)+' s';li.append(b,document.createTextNode(l.m));box.prepend(li)});logN=R.log.length}
}
function info(){shown=pick;const d=T[pick];set('fs-t',pick);set('fs-d',d.d);set('fs-r',d.r);set('fs-c',d.c);$$('#fs .nd1').forEach(g=>{g.classList.toggle('pk',g.dataset.s===pick);g.setAttribute('aria-pressed',g.dataset.s===pick)});$('#fs-f').hidden=follow}
$('#mz-go').addEventListener('click',()=>run?pause():start());$('#mz-rs').addEventListener('click',reset);$('#mz-st').addEventListener('click',onePass);$('#mz-ev').addEventListener('click',nextEvent);
$('#mz-sp').addEventListener('change',e=>speed=+e.target.value);
const tg=(id,f)=>$(id).addEventListener('change',e=>f(e.target.checked));
tg('#mz-o1',v=>$('#mz-sn').style.display=v?'':'none');tg('#mz-o2',v=>$('#mz-tr').style.display=v?'':'none');tg('#mz-o3',v=>jn.style.display=v?'':'none');
tg('#mz-o4',v=>{const p=$('#mz-ph');if(v&&!p.getAttribute('href'))p.setAttribute('href',p.dataset.src);p.setAttribute('visibility',v?'visible':'hidden');svg.classList.toggle('ph',v)});
$$('#fs .nd1').forEach(g=>{const f=()=>{follow=false;pick=g.dataset.s;info()};g.addEventListener('click',f);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}})});
$('#fs-f').addEventListener('click',()=>{follow=true;pick=M.ST[R.state];info()});
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(lab);new ResizeObserver(orient).observe(svg);
orient();draw(true);info();ui();lab.dataset.ready=1;window.__maze=()=>R;
})();
