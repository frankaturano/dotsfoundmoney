'use strict';
const $=id=>document.getElementById(id);
const canvas=$('constellation'), ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), motion=$('motion'), crew=$('crew-status');
const roles={scout:['Scout','Find people with a problem worth solving. Your crew gains a signal finder.','#ffad86'],builder:['Builder','Turn a lead into a working prototype. Your crew gains an automation builder.','#82e5ff'],storyteller:['Storyteller','Explain the work and make the demo land. Your crew gains a storyteller.','#c7a7ff']};
const roleButtons=[...document.querySelectorAll('button[data-role]')];
let width=1,height=1,scale=1,phase=0,selected='',paused=reduce.matches,frame=0,inView=true,last=0;
const nodes=[[.5,.5], [.26,.24],[.28,.72],[.73,.23],[.76,.73],[.84,.48],[.59,.15],[.42,.83],[.14,.48],[.91,.75],[.65,.63],[.38,.40]];
const edges=[[0,1],[0,2],[0,3],[0,4],[0,10],[1,8],[1,11],[1,6],[2,7],[2,8],[3,6],[3,5],[3,10],[4,7],[4,9],[4,10],[5,9],[6,11],[7,10],[8,11],[9,10],[0,11]];
function point(i){
 const [x,y]=nodes[i];const amp=i===0?2:7;const hot=selected&&i===({scout:1,builder:3,storyteller:4})[selected];
 return [x*width+Math.sin(phase*.72+i*1.3)*amp+(hot?(width*.5-x*width)*.13:0),y*height+Math.cos(phase*.92+i)*amp+(hot?(height*.5-y*height)*.13:0)];
}
function draw(){
 if(!ctx)return;ctx.clearRect(0,0,width,height);
 const [cx,cy]=point(0);const tint=selected?roles[selected][2]:'#82e5ff';const hi=({scout:1,builder:3,storyteller:4})[selected];
 for(let j=0;j<3;j++){const pulse=paused?0:(phase*18+j*18)%54;ctx.beginPath();ctx.arc(cx,cy,23+j*17+pulse*.14,0,Math.PI*2);ctx.strokeStyle= j===0?'#ddff6266':'#82e5ff26';ctx.lineWidth=1;ctx.stroke();}
 edges.forEach(([a,b],i)=>{
 const [x1,y1]=point(a),[x2,y2]=point(b),focus=selected&&(a===hi||b===hi);
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=focus?tint:'#82e5ff40';ctx.lineWidth=focus?1.7:1;ctx.stroke();
 if(i%2===0||focus){const p=(phase*(focus?.48:.25)+i*.143)%1;ctx.fillStyle=focus?tint:'#82e5ffb8';ctx.beginPath();ctx.arc(x1+(x2-x1)*p,y1+(y2-y1)*p,focus?3:1.8,0,Math.PI*2);ctx.fill();}
 });
 nodes.forEach((_,i)=>{const [x,y]=point(i);const color=i===0?'#ddff62':i===hi?tint:'#82e5ff';ctx.beginPath();ctx.arc(x,y,i===0?8:i===hi?6:(i%3===0?4:3),0,Math.PI*2);ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=i===0?18:10;ctx.fill();ctx.shadowBlur=0;});
}
function resize(){const box=canvas.getBoundingClientRect();scale=Math.min(devicePixelRatio||1,2);width=Math.max(box.width,1);height=Math.max(box.height,1);canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);ctx?.setTransform(scale,0,0,scale,0,0);draw();}
function loop(t){frame=0;if(paused||!inView||document.hidden)return;phase+=last?Math.min(t-last,50)/1000:0;last=t;draw();frame=requestAnimationFrame(loop);}
function sync(){if(frame){cancelAnimationFrame(frame);frame=0;}last=0;draw();if(!paused&&inView&&!document.hidden)frame=requestAnimationFrame(loop);}
function setPaused(value){paused=value;motion.textContent=paused?'Resume motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused));sync();}
motion.addEventListener('click',()=>setPaused(!paused));
reduce.addEventListener('change',e=>setPaused(e.matches));
document.addEventListener('visibilitychange',sync);
if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize);
if(typeof IntersectionObserver==='function')new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();}).observe(canvas);
roleButtons.forEach(b=>b.addEventListener('click',()=>{const r=b.dataset.role;selected=selected===r?'':r;roleButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.role===selected)));crew.textContent=selected?roles[selected][1]:'Choose a role to see where your dot could plug in.';draw();}));
resize();setPaused(paused);
const quotes=[{id:'Q-104',days:6,status:'open',queued:false,optOut:false},{id:'Q-105',days:9,status:'closed',queued:false,optOut:false},{id:'Q-106',days:8,status:'open',queued:false,optOut:true},{id:'Q-107',days:7,status:'open',queued:true,optOut:false}];
let quote;
$('find').addEventListener('click',()=>{quote=quotes.find(q=>q.status==='open'&&q.days>=5&&!q.queued&&!q.optOut);$('solve').disabled=!quote;$('result').textContent=quote?'SCOUT: '+quote.id+' is still open, with no follow-up in '+quote.days+' days. Three other quotes were skipped.':'No eligible sample quote.';});
$('solve').addEventListener('click',()=>{if(!quote)return;$('result').textContent='BUILDER: Draft for '+quote.id+' · HUMAN REVIEW REQUIRED\n“Hi! Checking in on the wrap estimate we sent over. Happy to answer questions or talk through options if you’re still interested.”';});
$('copy').addEventListener('click',async()=>{const t=$('handoff'),m=$('copy-status');try{await navigator.clipboard.writeText(t.value);m.textContent='Copied. Paste it into your reply.'}catch{t.focus();t.select();m.textContent='Selected. Use your device’s Copy command.'}});
