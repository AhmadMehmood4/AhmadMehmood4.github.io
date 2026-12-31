/* Homepage preview of the maze robot. Uses the same navigation logic as the full simulation, maze-core.js. */
(function(){
const box=document.getElementById('hmz');if(!box)return;const $=s=>box.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const init=()=>{const M=window.MazeCore,svg=$('#hz'),G=$('#hz-g'),bot=$('#hz-bot'),tr=[...box.querySelectorAll('#hz-tr polyline')],go=$('#hz-go'),S=4;let R=new M.Robot(),run=false,last=0,acc=0,vis=false,end=0,user=false;
 const P=a=>a.map(q=>(q[1]*100).toFixed(1)+','+(q[0]*100).toFixed(1)).join(' '),set=(e,v)=>{if(e.textContent!==v)e.textContent=v};
 const draw=()=>{bot.setAttribute('transform',`translate(${(R.y*100).toFixed(1)},${(R.x*100).toFixed(1)}) rotate(${(90-R.h*180/Math.PI).toFixed(1)})`);const i=R.trail.findIndex(q=>q[2]);tr[0].setAttribute('points',P(i<0?R.trail:R.trail.slice(0,i+1)));tr[1].setAttribute('points',i<0?'':P(R.trail.slice(i)));['A','B','C','D'].forEach((k,j)=>$(`#hz-sn [data-s=${k}]`).classList.toggle('on',!!(R.DARK>>j&1)));set($('#hz-s'),M.ST[R.state]);set($('#hz-j'),R.JUNC_NUM+' of 8')};
 const ui=()=>{go.textContent=run?'Pause':R.t>0?'Resume':'Start';go.setAttribute('aria-pressed',run)};
 const tick=n=>{if(!run||!vis){last=0;return}if(last){const d=Math.min(.1,(n-last)/1000);if(end){end-=d;if(end<=0){end=0;R=new M.Robot();R.press()}}else{acc+=d*S;while(acc>=M.G.DT){acc-=M.G.DT;R.step();if(R.state>=6){end=3;acc=0;break}}}draw()}last=n;requestAnimationFrame(tick)};
 const start=()=>{if(R.state===0)R.press();run=true;last=0;requestAnimationFrame(tick);ui()};
 go.disabled=false;go.addEventListener('click',()=>{user=true;if(run){run=false;ui()}else start()});
 const turn=()=>{const v=svg.clientWidth<480;svg.setAttribute('viewBox',v?'-14 -14 428 828':'-14 -14 828 428');G.setAttribute('transform',v?'matrix(0,-1,1,0,0,800)':'');svg.querySelectorAll('.bt').forEach(t=>{const[x,y]=t.dataset.p.split(',');v?t.setAttribute('transform',`rotate(90 ${x} ${y})`):t.removeAttribute('transform')})};
 new ResizeObserver(turn).observe(svg);turn();draw();ui();
 new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!vis){vis=true;if(run){last=0;requestAnimationFrame(tick)}else if(!user&&!still)start()}else vis=v},{threshold:.35}).observe(svg);box.dataset.ready=1;window.__hz=()=>R};
new IntersectionObserver((x,o)=>{if(!x.some(q=>q.isIntersecting))return;o.disconnect();if(window.MazeCore)return init();const s=document.createElement('script');s.src=box.dataset.js+'maze-core.js';s.onload=init;document.head.append(s)},{rootMargin:'400px'}).observe(box);
})();
