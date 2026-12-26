(()=>{
const $=s=>document.querySelector(s),stage=$('#strings'),screen=$('#s2'),canvas=$('#loom'),g=canvas.getContext('2d');
const data=new Int16Array(Uint8Array.from(atob(window.handMesh),c=>c.charCodeAt(0)).buffer);
const W=118,H=72,V=new Float32Array(4080),size=V.length;
const depth=new Float32Array(W*H),live=new Float32Array(W*H),trail=new Float32Array(W*H);
let previous=-1,aimX=0,aimY=0,dx=0,dy=0;
screen.addEventListener('pointermove',e=>{if(stage.hidden)return;const r=stage.getBoundingClientRect();aimX=7*((e.clientX-r.left)/r.width-.5);aimY=6*((e.clientY-r.top)/r.height-.5)});
screen.addEventListener('pointerleave',()=>{aimX=aimY=0});
const clamp=v=>Math.min(1,Math.max(0,v)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const beats=[0,.14,.28,.42,.56,.70,.84,.98,1.12,1.38,1.53,1.68,1.83,1.98,2.13,2.28,2.46,2.62,2.78,2.94,3.10,3.26,3.42,3.58,3.74,3.90,4.06,4.22];
const order=[1,7,2,6,8,1,3,7,5,6,2,7,1,8,2,6];
function hand(side,t){
 let f=[0,0,0,0,0], hit=0;
 beats.forEach((b,i)=>{
   let k=order[i%order.length]-(side===1?5:0);if(k<0||k>4)return;
   let dt=t-b, p=Math.exp(-Math.pow(dt/(dt<0?.057:.121),2));
   hit+=p;f[k]+=p;
   if(k>1)f[k-1]+=.08*p;
   if(k<4&&k>0)f[k+1]+=.07*p;
 });
 const u=t+side*.061,enter=.15*(1-ease((u+.04)/.4)),leave=ease((u-4.28)/.85);
 const slide=3.9*Math.sin(4.65*u+side*.48)+1.22*Math.sin(8*u);
 const angle=.56+.095*Math.sin(4*u)+side*.046-.26*enter+.44*leave,c=Math.cos(angle),s=Math.sin(angle);
 const scale=.185;
 for(let i=0;i<size;i+=3){
   let x=0,y=0,z=0;
   for(let k=0;k<=5;k++){
    const a=6942+k*size+i,weight=(k?1.13*f[k-1]:1)*.01;
    x+=data[a]*weight;y+=data[a+1]*weight;z+=data[a+2]*weight;
   }
   // One camera shared by both hands. X is height above the typing plane.
   const lateral=side*(151+z*c+y*s+slide/scale+63*enter-43*leave);
   const along=y*c-z*s+25+side*4+10*Math.sin(6*u+side*.8)+hit*3;
   const up=x-13-1.7*hit;
   const d=.30*along+.954*up,projection=scale*700/(700-d);
   V[i]=W/2+dx+lateral*projection;
   V[i+1]=H/2+dy+(.954*along-.30*up)*projection+enter*20+leave*38;
   V[i+2]=d;
 }
 for(let i=0;i<6942;i+=3){
   let a=data[i]*3,b=data[i+1]*3,c=data[i+2]*3;
   const ax=V[a],ay=V[a+1],bx=V[b],by=V[b+1],cx=V[c],cy=V[c+1];
   let D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(D)<.01)continue;
   let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.max(ax,bx,cx)),
       y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.max(ay,by,cy));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    let u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/D,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/D,w=1-u-v;
    if(u<0||v<0||w<0)continue;
    let d=u*V[a+2]+v*V[b+2]+w*V[c+2],p=y*W+x;if(d<=depth[p])continue;
    depth[p]=d;
    let wrist=(u*data[6942+a+1]+v*data[6942+b+1]+w*data[6942+c+1])*.01;
    live[p]=(.87+.12*Math.sin(p*73.81)+.05*Math.cos(1.5*t+p))*clamp((76-wrist)/18);
   }
 }
}
// The grid is fixed in space. Each cell retains its previous brightness as the hand moves on.
function render(t){
 if(t<=previous||previous<0){trail.fill(0);dx=dy=0}
 const follow=1-Math.exp(-Math.max(0,t-previous)*9);dx+=(aimX-dx)*follow;dy+=(aimY-dy)*follow;
 const decay=Math.exp(-Math.max(0,t-previous)/.19);
 previous=t;
 depth.fill(-999);live.fill(0);hand(-1,t);hand(1,t);
 const unit=Math.min(canvas.width/112,canvas.height/62);
 const offsetX=canvas.width*.5-W*unit/2,offsetY=canvas.height*.51-H*unit/2;
 g.clearRect(0,0,canvas.width,canvas.height);
 g.save();g.textAlign='center';g.textBaseline='middle';
 g.font='bold '+(unit*.96)+'px "SFMono-Regular",Consolas,"Liberation Mono",monospace';
 const fade=1-ease((t-4.32)/.5);
 for(let p=0;p<trail.length;p++){
  const past=trail[p]*decay;
  trail[p]=Math.max(past,live[p]);
  if(trail[p]<.031)continue;
  const x=offsetX+(p%W)*unit,y=offsetY+Math.floor(p/W)*unit;
  const intensity=fade*(live[p]||past*.51);
  g.fillStyle='#789ffc';g.globalAlpha=intensity*.116;
  g.fillRect(x-unit*.425,y-unit*.479,unit*.85,unit*.958);
  g.globalAlpha=intensity;g.fillStyle='#b5ccff';
  g.fillText(Math.sin(p*17.17+Math.floor(t*2+p%11)*.64)>-.25?'0':'1',x,y+unit*.04);
 }
 g.restore()
}
function resize(){
 canvas.width=Math.min(2000,stage.clientWidth*devicePixelRatio);canvas.height=canvas.width*stage.clientHeight/Math.max(1,stage.clientWidth)
}
const content=screen.querySelector('.ScreenBox'),reduced=matchMedia('(prefers-reduced-motion: reduce)');

const title=[...content.querySelectorAll('.SecTitle span')];
const parts=[...content.querySelectorAll('.SecDesc,.SceneText p,.SceneQuote,.Stat,.StatSource')];
let raf,start,elapsed=0,rows=[];
function measure(){
 let at=.55;
 rows=parts.map((el,i)=>{
  const count=i<4?Math.max(1,Math.round(el.clientHeight/parseFloat(getComputedStyle(el).lineHeight))):1;
  const begin=i<4?at:1.25+(i-4)*.64;
  at+=count*.29+.09;
  return {el,count,begin,step:i<4?.29:.52};
 });
}
function paint(t){
 render(t);
 let n=beats.filter(x=>x<=t).length;
 title.forEach((el,i)=>el.style.clipPath='inset(0 '+(100-100*clamp((n-i*9)/(i?7:9)))+'% 0 0)');
 for(const {el,count,begin,step} of rows){
  const v=clamp((t-begin)/(count*step)),edge=115*v-15;
  el.style.maskImage=v===1?'none':'linear-gradient(black '+edge+'%,transparent '+(edge+15)+'%)';
  el.style.filter=v>0&&v<1?'blur('+(3*(1-v)**3)+'px)':'none';
 }
 stage.style.opacity=.86-.55*ease((t-.33)/2.15);
}
function close(){
 cancelAnimationFrame(raf);stage.hidden=true;screen.classList.remove('playing');
 title.forEach(el=>el.style.clipPath='');
 parts.forEach(el=>{el.style.maskImage='';el.style.filter=''});
}
function tick(now){
 if(document.hidden){start=null;raf=requestAnimationFrame(tick);return}
 if(start!=null)elapsed+=(now-start)/1000;start=now;
 if(elapsed>=5.2){close();return}
 paint(elapsed);raf=requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange',()=>start=null);
window.playHands=on=>{
 close();if(!on||reduced.matches)return;
 screen.scrollTop=0;screen.classList.add('playing');stage.hidden=false;
 elapsed=0;previous=-1;aimX=aimY=0;start=null;resize();measure();paint(0);
 raf=requestAnimationFrame(tick)
};
$('#replay').onclick=()=>window.playHands(true);
screen.addEventListener('click',e=>{if(!stage.hidden&&elapsed>.35&&!e.target.closest('button'))close()});
window.addEventListener('keydown',e=>{if(!stage.hidden&&e.key==='Escape')close()});
window.addEventListener('resize',()=>{if(!stage.hidden){resize();measure()}});
})();
