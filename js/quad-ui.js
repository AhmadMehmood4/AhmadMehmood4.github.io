/* Playback of saved simulation results. Nothing is recomputed here. */
(function(){
const Q=window.QuadData,$=s=>document.querySelector(s),lab=$('#qdlab');if(!Q||!lab)return;
const N=Q.x.length,set=(id,v)=>{const e=$('#'+id);if(e.textContent!==v)e.textContent=v},sl=$('#qd-s'),K=62,C=Math.cos(Math.PI/6);let i=0,run=false,last=0,acc=0,speed=1,vis=true;
/* The view follows the climb, so only the path near the vehicle is drawn. One vertical unit is compressed 40 to 1. */
const Z=1/40,p=(x,y,z)=>[(x-y)*C*K,(x+y)*.5*K-z*K*1.1],ref=t=>[Math.cos(.2*t),Math.sin(.2*t),10*t];
const ln=(id,f)=>{let d='';for(let k=0;k<N;k+=2){const[x,y,z]=f(k),[a,b]=p(x,y,z*Z);d+=(k?'L':'M')+a.toFixed(1)+' '+b.toFixed(1)}$(id).setAttribute('d',d)};
ln('#qd-ref',k=>ref(k*Q.dt));
const rot=(ph,th,ps,v)=>{const r=Math.PI/180,cf=Math.cos(ph*r),sf=Math.sin(ph*r),ct=Math.cos(th*r),st=Math.sin(th*r),c=Math.cos(ps*r),s=Math.sin(ps*r),[x,y,z]=v;return[c*ct*x+(c*st*sf-s*cf)*y+(c*st*cf+s*sf)*z,s*ct*x+(s*st*sf+c*cf)*y+(s*st*cf-c*sf)*z,-st*x+ct*sf*y+ct*cf*z]};
function draw(){const t=i*Q.dt,[X,Y]=p(Q.x[i],Q.y[i],Q.z[i]*Z),L=.42;let d='';for(let k=0;k<=i;k++){const[a,b]=p(Q.x[k],Q.y[k],Q.z[k]*Z);d+=(k?'L':'M')+a.toFixed(1)+' '+b.toFixed(1)}$('#qd-act').setAttribute('d',d);
 $('#qd-b').setAttribute('transform',`translate(${X.toFixed(1)},${Y.toFixed(1)})`);[[L,0],[0,L],[-L,0],[0,-L]].forEach((v,k)=>{const w=rot(Q.phi[i],Q.th[i],Q.psi[i],[...v,0]),[a,b]=[(w[0]-w[1])*C*K,(w[0]+w[1])*.5*K-w[2]*K];const m=$('#qa'+k),r=$('#qr'+k);m.setAttribute('x2',a.toFixed(1));m.setAttribute('y2',b.toFixed(1));r.setAttribute('cx',a.toFixed(1));r.setAttribute('cy',(b-4).toFixed(1))});
 const r=p(...(([x,y,z])=>[x,y,z*Z])(ref(t)));$('#qd-t').setAttribute('cx',r[0].toFixed(1));$('#qd-t').setAttribute('cy',r[1].toFixed(1));
 set('q-t',t.toFixed(1)+' s');set('q-e',(Q.e[i]*100).toFixed(1)+' cm');set('q-z',Q.z[i].toFixed(1)+' m');const f=v=>(v<0?'−':'')+Math.abs(v).toFixed(2)+'°';set('q-r',f(Q.phi[i]));set('q-p',f(Q.th[i]));set('q-y',f(Q.psi[i]));$('#qd-c').style.left=i/(N-1)*100+'%';sl.value=i}
{let d='';for(let k=0;k<N;k+=2)d+=(k?'L':'M')+(k/(N-1)*100).toFixed(2)+' '+(100-Q.e[k]/1.4*100).toFixed(2);$('#qd-ep').setAttribute('d',d)}
function tick(n){if(!run)return;if(last&&vis&&!document.hidden){acc+=Math.min(.1,(n-last)/1000)*speed;while(acc>=Q.dt&&i<N-1){acc-=Q.dt;i++}draw();if(i>=N-1){run=false;ui();return}}last=n;requestAnimationFrame(tick)}
const ui=()=>{$('#qd-go').textContent=run?'Pause':i>=N-1?'Play again':'Play flight';$('#qd-go').setAttribute('aria-pressed',run)};
$('#qd-go').addEventListener('click',()=>{if(run){run=false}else{if(i>=N-1)i=0;run=true;last=0;requestAnimationFrame(tick)}ui()});sl.max=N-1;sl.addEventListener('input',()=>{run=false;i=+sl.value;draw();ui()});$('#qd-sp').addEventListener('change',e=>speed=+e.target.value);
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(lab);i=26;draw();ui();lab.dataset.ready=1;
})();
