(()=>{
 const surface=document.createElement('canvas'),ctx=surface.getContext('2d');
 surface.id='waterSurface';surface.setAttribute('aria-hidden','true');
 surface.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1100';
 document.body.append(surface);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const meter=document.createElement('canvas').getContext('2d');
 const bound=(v,a,b)=>Math.min(b,Math.max(a,v));
 const alphabet='āáǎàeiīíóǔüzhshngbpmf';
 let grid,W,H,z,velocity,noise,frame=0,until=0,last=0,carry=0;
 const traces=new Map(),wake=[];
 function resize(){
  const dpr=Math.min(devicePixelRatio,1.6);
  surface.width=Math.round(innerWidth*dpr);surface.height=Math.round(innerHeight*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  grid=Math.max(5,Math.sqrt(innerWidth*innerHeight/105000));
  W=Math.ceil(innerWidth/grid)+4;H=Math.ceil(innerHeight/grid)+4;
  z=new Float32Array(W*H);velocity=new Float32Array(W*H);
  noise=Float32Array.from(z,()=>Math.random());
  traces.clear();wake.length=0;
 }
 resize();addEventListener('resize',resize);
 // Displacement follows the local normal of the same surface that lights the glyphs.
 window.echoBend=(x,y)=>{
  if(!frame||reduced.matches)return null;
  const i=(Math.round(y/grid)+2)*W+Math.round(x/grid)+2;
  if(i<W+1||i>=z.length-W-1)return null;
  const a=z[i-1]-z[i+1],b=z[i-W]-z[i+W];
  return Math.abs(a)+Math.abs(b)<.008?null:[8*Math.tanh(a*.64),8*Math.tanh(b*.64)]
 };
 function impulse(x,y,r,amp){
  const u=x/grid+2,v=y/grid+2;
  for(let j=Math.max(1,Math.floor(v-r*2.4));j<=Math.min(H-2,v+r*2.4);j++)
   for(let k=Math.max(1,Math.floor(u-r*2.4));k<=Math.min(W-2,u+r*2.4);k++){
    const d=((k-u)**2+(j-v)**2)/(r*r);
    const i=j*W+k;
    z[i]=bound(z[i]+amp*(1-d)*Math.exp(-d),-8,8);
   }
  until=performance.now()+1650;
  if(!frame){last=performance.now();carry=0;frame=requestAnimationFrame(draw)}
 }
 function step(){
  for(let y=1;y<H-1;y++)for(let i=y*W+1;i<(y+1)*W-1;i++){
   const lap=z[i-1]+z[i+1]+z[i-W]+z[i+W]-4*z[i];
   velocity[i]=(velocity[i]+lap*.366)*.955
  }
  for(let i=W;i<z.length-W;i++)z[i]=(z[i]+velocity[i])*.992
 }
 function draw(now){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  if(now>until||reduced.matches){wake.length=0;z.fill(0);velocity.fill(0);frame=0;return}
  carry+=Math.min(65,Math.max(0,now-last));last=now;
  while(carry>=1000/60){step();carry-=1000/60}
  ctx.font='11px Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  const fade=bound((until-now)/440,0,1);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const i=y*W+x,a=z[i-1]-z[i+1],b=z[i-W]-z[i+W],m=a*a+b*b;
   if(m<.00045)continue;
   const p=noise[i],q=Math.sqrt(m),light=(a*.45+b*.89)/q;
   const power=Math.min(1,q*1.35)*(.64+.35*light)*fade;
   if(power<.025)continue;
   const X=(x-2)*grid+bound(a*3,-5,5),Y=(y-2)*grid+bound(b*3,-5,5);
   ctx.fillStyle=light>.5?'#c6e9ff':'#83bce6';
   ctx.globalAlpha=power*(.33+p*.57);
   if(p>.936&&power>.095){
    ctx.fillText(alphabet[i%alphabet.length],X,Y);
   }else{
    const s=.68+power*1.52+p*.54;
    ctx.fillRect(X-s/2,Y-s/2,s,s);
   }
  }
  // Let small glyphs drift away on either side of the moving disturbance.
  ctx.fillStyle='#afdbff';
  while(wake.length&&now-wake[0].t>850)wake.shift();
  for(const v of wake){
   const f=bound((now-v.t)/850,0,1),spread=1-(1-f)**3;
   const x=v.x+v.vx*spread,y=v.y+v.vy*spread;
   ctx.globalAlpha=v.a*(1-f)**1.55;
   if(v.c)ctx.fillText(v.c,x,y);
   else ctx.fillRect(x,y,v.s,v.s);
  }
  ctx.globalAlpha=1;frame=requestAnimationFrame(draw)
 }
 function drop(x,y,mode){
  if(reduced.matches)return;
  const ink=mode==='ink',type=mode==='type';
  impulse(x,y,ink?1.6:type?2.05:2.65,ink?1.4:type?3.2:6.4);
 }
 const trail=(key,x,y,down,ink)=>{
  if(reduced.matches)return;
  const now=performance.now(),prev=traces.get(key);
  if(!prev||now-prev.t>360||Math.hypot(x-prev.x,y-prev.y)>190){
   traces.set(key,{x,y,t:now});return;
  }
  const dx=x-prev.x,dy=y-prev.y,dist=Math.hypot(dx,dy);
  if(dist<4)return;
  const steps=Math.ceil(dist/7),speed=Math.min(1,dist/Math.max(1,now-prev.t));
  const gain=(ink?.21:down?2.15:1.3)*(.5+.5*speed)*Math.min(1,dist/steps/6);
  for(let j=1;j<=steps;j++)impulse(prev.x+dx*j/steps,prev.y+dy*j/steps,down?1.95:1.55,gain);
  if(!ink){
   const amount=down?3:2;
   for(let j=0;j<steps*amount;j++){
    const k=(j+Math.random())/(steps*amount),side=(j%2?1:-1)*(6+Math.random()*23)*(down?1.35:1);
    wake.push({x:prev.x+dx*k,y:prev.y+dy*k,vx:-side*dy/dist,vy:side*dx/dist,
     a:(down?.85:.62)*(.52+Math.random()*.48),s:1+Math.random()*1.3,
     c:Math.random()<.09?alphabet[Math.floor(Math.random()*alphabet.length)]:'',t:now});
   }
   if(wake.length>330)wake.splice(0,wake.length-330);
  }
  traces.set(key,{x,y,t:now})
 };
 function fromKey(el){
  if(el instanceof HTMLInputElement && el.type==='text'){
   const b=el.getBoundingClientRect(),s=getComputedStyle(el);
   meter.font=s.fontSize+' '+s.fontFamily;
   const prefix=el.value.slice(0,el.selectionStart??el.value.length);
   const advance=meter.measureText(prefix).width+(parseFloat(s.letterSpacing)||0)*Array.from(prefix).length;
   const x=b.left+parseFloat(s.paddingLeft)+advance-el.scrollLeft;
   drop(bound(x,b.left+2,b.right-2),b.top+b.height*.5,'type');
  }else if(el instanceof Element && el.closest('button,a,[role="button"]')){
   const b=el.closest('button,a,[role="button"]').getBoundingClientRect();
   drop(b.left+b.width/2,b.top+b.height/2,'key');
  }else drop(innerWidth/2,innerHeight/2,'key');
 }
 const capture={capture:true,passive:true};
 window.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')traces.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now()});
  drop(e.clientX,e.clientY,e.target.id==='Pad'?'ink':'point');
 },capture);
 window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch')trail(e.pointerId,e.clientX,e.clientY,!!e.buttons,e.target.id==='Pad')
 },capture);
 // Touch streams survive the browser taking over native page scrolling.
 window.addEventListener('touchstart',e=>{
  for(const t of e.changedTouches)traces.set('t'+t.identifier,{x:t.clientX,y:t.clientY,t:performance.now()});
 },capture);
 window.addEventListener('touchmove',e=>{
  for(const t of e.changedTouches)trail('t'+t.identifier,t.clientX,t.clientY,true,t.target.id==='Pad')
 },capture);
 for(const name of ['touchend','touchcancel'])window.addEventListener(name,e=>{
  for(const t of e.changedTouches)traces.delete('t'+t.identifier)
 },capture);
 for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>traces.delete(e.pointerId),capture);
 window.addEventListener('blur',()=>traces.clear());
 let lastKey=-Infinity;
 window.addEventListener('keydown',e=>{
  lastKey=performance.now();
  fromKey(e.target);
 },capture);
 // Virtual keyboards can emit input without a matching hardware key press.
 window.addEventListener('input',e=>{
  if(performance.now()-lastKey>85)fromKey(e.target);
 },capture);
})();
