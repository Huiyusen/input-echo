(()=>{
const $=s=>document.querySelector(s),rain=$('#rain'),sky=$('#atmos'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const letters='abcdeēéfghīíjklmnōóǒòpqrstuūǔüwxyzāáǎàěèīǐù',pick=a=>a[Math.floor(Math.random()*a.length)];
const sat=x=>Math.max(0,Math.min(1,x));
function fit(canvas){
 const ratio=Math.min(devicePixelRatio,1.65),g=canvas.getContext('2d');
 canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio;g.scale(ratio,ratio);return g
}
window.flood=(swap,end)=>{
 const g=fit(rain),w=innerWidth,h=innerHeight,step=w<650?10:13;
 const cols=Array.from({length:Math.ceil(w/step)},(_,i)=>[i*step,Math.random()*.19,.23+Math.random()*.1,Math.random()*61|0]);
 const cells=Array.from({length:7},(_,i)=>{
  const c=document.createElement('canvas');c.width=step*2;c.height=16*2*64;
  const ctx=c.getContext('2d');ctx.scale(2,2);ctx.font='bold '+step+'px monospace';
  for(let j=0;j<64;j++){ctx.fillStyle=pick(['#76f7ff','#30869e','#1c526b','#33859a','#84b9dc']);ctx.fillText(pick(letters),1,j*16+13)}
  return c
 });
 rain.style.pointerEvents='auto';rain.hidden=false;
 let start,changed=false;
 function draw(now){
  start??=now;
  const t=(now-start)/900;
  g.clearRect(0,0,w,h);
  g.fillStyle='#030912';g.globalAlpha=Math.min(sat((t-.16)/.31),sat((.88-t)/.28));g.fillRect(0,0,w,h);
  cols.forEach(([x,lag,speed,k],i)=>{
   const y=h*(1-sat((t-lag)/speed)),bottom=h*(1-sat((t-.54-lag*.8)/.29));
   if(bottom<=y)return;
   g.globalAlpha=.9;g.fillStyle='#040d18';g.fillRect(x,y,step+.5,bottom-y);
   const startY=y-((t*1100+k*16)%1024);
   g.globalAlpha=(.47+.43*Math.sin(i*73+t*10)**2);
   for(let a=startY;a<bottom;a+=1024){
    let top=Math.max(a,y),len=Math.min(a+1024,bottom)-top;
    if(len>0)g.drawImage(cells[i%7],0,(top-a)*2,step*2,len*2,x,top,step,len);
   }
   if(y>0){g.fillStyle='#cbffff';g.globalAlpha=1;g.font='bold '+step+'px monospace';g.fillText(pick(letters),x,y+12)}
  });
  if(!changed&&t>=.51){changed=true;swap();rain.style.pointerEvents='none'}
  if(t<1)requestAnimationFrame(draw);else{rain.hidden=true;end()}
 }
 requestAnimationFrame(draw)
};
let id=1,g,raf,born,last=0;
const points=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random(),pick(letters)]);
window.scene=n=>{
 cancelAnimationFrame(raf);id=n;sky.hidden=n===1;born=performance.now();last=0;
 if(n!==1){g=fit(sky);paint(born)}
};
function paint(now){
 const t=calm.matches?6:(now-born)/1000,w=innerWidth,h=innerHeight;
 if(!calm.matches)raf=requestAnimationFrame(paint);
 if(now-last<40&&last)return;last=now;
 g.clearRect(0,0,w,h);g.save();
 g.fillStyle='#a9d7ff';g.strokeStyle='#79ccff';
 if(id===2||id===7){
  g.translate(w*(id===7?.82:.74),h*(id===7?.47:.88));
  for(let j=0;j<28;j++){
   g.globalAlpha=.06+.048*Math.sin(t+j*.21);
   g.beginPath();
   for(let i=0;i<=180;i++){
    let a=i*Math.PI/90,r=(.15+j*.012)*w*(1+.035*Math.sin(a*5+t+j*.2));
    g.lineTo(r*Math.cos(a),r*Math.sin(a)*(id===7?.88:.28)+12*Math.sin(t+a*4));
   }g.stroke()
  }
 }else if(id===3){
  const v=$('.Choice.Selected')?.textContent||'的地得';
  g.font='600 '+Math.min(w*.27,h*.48)+'px sans-serif';
  for(let j=0;j<3;j++){g.globalAlpha=.036+j*.009;g.fillText(v[j%v.length],w*(.04+.34*j)+Math.sin(t*.5+j)*12,h*(.44+.17*j))}
 }else if(id===4){
  const py=$('#pronounce').textContent.trim().slice(0,40)||'nǐ   xiǎng   shuō   shén   me';
  for(let j=0;j<9;j++){
   g.font=(16+j*3)+'px monospace';g.globalAlpha=.04+.035*Math.cos(j+t);
   const str=py+'      ',len=g.measureText(str).width;
   for(let x=-((t*(10+j)+j*97)%len);x<w;x+=len)g.fillText(str,x,h*(.1+j*.11))
  }
 }else if(id===5){
  g.translate(w*.79,h*.48);g.rotate(-.16);const s=Math.min(w*.33,h*.44);
  for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
   g.globalAlpha=.082;g.setLineDash([]);g.strokeRect(i*s,j*s,s,s);
   g.setLineDash([4,8]);g.beginPath();g.moveTo((i+.5)*s,j*s);g.lineTo((i+.5)*s,(j+1)*s);
   g.moveTo(i*s,(j+.5)*s);g.lineTo((i+1)*s,(j+.5)*s);g.stroke()
  }
 }else if(id===6||id===8){
  const k=id===8?sat(t/4):0;
  for(const [x,y,r,c] of points){
   g.globalAlpha=(.06+.24*r)*(1-k*.95);g.font=(11+r*13)+'px monospace';
   g.fillText(c,x*w+(x-.5)*w*k,y*h+Math.sin(t*.6+x*15)*13-k*h*r*.38)
  }
  if(id===8){
   g.globalAlpha=w<850?.18:.55;g.lineWidth=1.25;g.beginPath();
   for(let i=0;i<=sat((t-.28)/1.7)*200;i++){
    let x=i/200;g.lineTo(w*(.13+.8*x),h*(.76-.28*x+.075*Math.sin(6*x)));}
   g.stroke()
  }
 }
 g.restore()
}
addEventListener('resize',()=>window.scene(id));
})();
