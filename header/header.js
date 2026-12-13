(()=>{const base=document.currentScript.src,host=document.querySelector('pastelato-header');if(!host||host.shadowRoot)return;const root=host.attachShadow({mode:'open'});root.innerHTML=`<style>:host{display:block;isolation:isolate}main{height:calc(100svh + var(--pastelato-scroll,175svh))}.pin{background:linear-gradient(#c34876,#fbbccc,#ef87a0);position:sticky;top:0;height:100svh;overflow:hidden;display:grid;place-items:center}.scene{position:absolute;width:min(100vw,177.68svh);aspect-ratio:1672/941}.scene img{position:absolute;width:100%;height:100%;will-change:transform;transform-origin:50% 50%}.scene img:last-child{transform-origin:50% 70%}@media(prefers-reduced-motion:reduce){main{height:100svh}}.pin:before{content:"";position:absolute;inset:-40px;background:center/cover var(--sky);filter:blur(32px)}.scene{overflow:hidden;aspect-ratio:16/9;width:min(100%,177.77778svh)}.scene img{inset:0}a{font-size:clamp(9px,1.45svh,12px);padding:1.1svh 2.5svh;bottom:3%} 
.scene img:last-of-type{transform-origin:50% 70%}

.skyTwin,.mistTwin{position:absolute;inset:0;background:center/100% 100% no-repeat;pointer-events:none}
.scene img:first-of-type,.skyTwin{animation:descent 8s linear infinite}
.scene img:first-of-type{animation:descent 8s linear infinite,blend 8s ease-in-out infinite}
.skyTwin{animation-delay:-4s}
@keyframes descent{from{scale:1.14;translate:0 -5%}to{scale:1.23;translate:0 7%}}
@keyframes blend{0%,100%{opacity:0}42%,58%{opacity:1}}
.scene img:nth-of-type(3),.mistTwin{animation:mist 8s linear infinite}
.mistTwin{animation-delay:-4s}
@keyframes mist{0%{scale:1.03;translate:0 -4%;opacity:0}50%{opacity:.92}100%{scale:1.12;translate:0 2%;opacity:0}}
.off .skyTwin,.off .mistTwin{display:none}
@media(prefers-reduced-motion:reduce){.skyTwin,.mistTwin{display:none}}
.dust{position:absolute;inset:0;pointer-events:none;overflow:hidden;container-type:inline-size}
.dust i{position:absolute;display:block;aspect-ratio:1;width:var(--size);background:radial-gradient(circle,#fff 10%,#f1fbff99 44%,transparent 72%);animation:fall var(--life) linear infinite;animation-delay:var(--delay);opacity:0}
.dust i.star{background:white;clip-path:polygon(44% 0,56% 0,56% 39%,92% 19%,98% 30%,63% 50%,98% 70%,92% 81%,56% 61%,56% 100%,44% 100%,44% 61%,8% 81%,2% 70%,37% 50%,2% 30%,8% 19%,44% 39%)}
@keyframes fall{0%{transform:translate(0,0);opacity:0}25%{transform:translate(var(--dx),calc(var(--dy)*.25)) rotate(25deg);opacity:var(--alpha)}65%{transform:translate(calc(var(--dx)*-.45),calc(var(--dy)*.65)) rotate(70deg);opacity:var(--alpha)}100%{transform:translate(var(--dx),var(--dy)) rotate(120deg);opacity:0}}
.pin.pause .scene *{animation-play-state:paused!important}
.pin.off .scene *{animation:none!important}
.pin.off .dust{display:none}
#focus,#fx{position:absolute;right:2%;bottom:3%;padding:8px 14px;color:white;background:#64133299;font-size:12px;border:1px solid #ffffff66;backdrop-filter:blur(8px)}
@media(prefers-reduced-motion:reduce){.scene *{animation:none!important}.dust,#fx{display:none}}
#focus{right:auto;left:2%}@media(prefers-reduced-motion:reduce){#focus{display:none}}@media(max-width:520px){#focus,#fx{font-size:10px;padding:6px}}
main.vertical .scene{mask-image:linear-gradient(transparent,black 4%,black 94%,transparent);width:min(100%,56.25svh);aspect-ratio:9/16}
main.vertical .scene img:last-of-type{transform-origin:50% 62.7%}
main.vertical .pin:before{background:linear-gradient(#be4272,#ee8eaa 32%,#ef849e 85%,#eb8da4)}
main.vertical .dust i{width:calc(1.8 * var(--size))}
main.vertical #focus,main.vertical #fx{font-size:10px;padding:6px}
main.vertical a{font-size:10px;padding:7px 10px}
button{display:none}.scene{max-width:100%}</style><main><div class='pin'><div class='scene' role='img' aria-label='Pastelato, cinco sabores de gelato artesanal'></div><button id='cold'></button><button id='focus'></button><button id='fx'></button></div></main>`;
const files={},url=k=>files[k]||new URL(k,base).href,scene=root.querySelector('.scene'),main=root.querySelector('main'),pin=root.querySelector('.pin'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const planes=[0,1,4,2,3].map(i=>scene.appendChild(new Image()));
const orientation=matchMedia("(orientation:portrait)"),mode=host.getAttribute('format');let vertical=false;function load(){vertical=mode==="vertical"||(mode!=="horizontal"&&orientation.matches);main.classList.toggle("vertical",vertical);main.style.setProperty('--sky',vertical?'none':'url('+url('Horizontal/1.webp')+')');planes.forEach((el,i)=>el.src=url((vertical?'Vertical':'Horizontal')+'/'+[0,1,4,2,3][i]+'.webp'))}
load();
const twins=[0,2].map(i=>{const el=document.createElement('div');el.className=i?'mistTwin':'skyTwin';el.style.backgroundImage='url("'+planes[i].src+'")';scene.insertBefore(el,planes[i]);return el})


orientation.onchange=()=>{load();twins.forEach((el,i)=>el.style.backgroundImage='url("'+planes[i*2].src+'")');update()}
let seed=1182
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
for(let near of [false,true]){
 const cloud=document.createElement('div');cloud.className='dust';cloud.setAttribute('aria-hidden','true')
 scene.insertBefore(cloud,near?null:planes[3])
 for(let j=0;j<(near?22:105);j++){
  const dot=document.createElement('i'),star=j%9===0,x=rnd()*99,y=rnd()*79-8
  if(near&&x>17&&x<83&&y>2)continue
  if(star)dot.className='star'
  dot.style.cssText='left:'+x+'%;top:'+y+'%;--size:'+((star?.47:.17)+rnd()*.27)*(near?1.7:1)+'cqw;--dy:'+(5+rnd()*9)+'cqw;--dx:'+(rnd()*4-2)+'cqw;--life:'+(j%4?8:4)+'s;--delay:-'+rnd()*8+'s;--alpha:'+((near?.46:.75)*(.5+.5*rnd()))
  cloud.appendChild(dot)
 }
}
const toggle=root.querySelector('#fx')
toggle.onclick=()=>{let off=pin.classList.toggle('off');toggle.textContent=off?'Efectos: no':'Efectos: sí';toggle.setAttribute('aria-pressed',String(!off))}
new IntersectionObserver(entries=>pin.classList.toggle('pause',!entries[0].isIntersecting)).observe(pin)

const focusButton=root.getElementById('focus')
let dof=true
focusButton.onclick=()=>{dof=!dof;focusButton.textContent=dof?'Foco: din\u00e1mico':'Foco: fijo';focusButton.setAttribute('aria-pressed',String(dof));draw()}
const falloff=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const grains=Array.from({length:5},()=>Array.from({length:560},(_,i)=>{
 let side=i%2?1:-1,d=rnd(),z=rnd(),a=side*d*.475
 let h=(i%4===0?.178:.025)+.09*a*a+z*z*.046
 if(i%5===0){h=.22+d*.66;a=side*(.45-.065*h-z*.026)}
 return {a,h,r:.45+rnd()**3*2.1,start:.08+d*.11+.043*Math.sin(a*21)+z*.065}
}))
function frost(x,y,w,k,t){
 const ramp=q=>Math.max(0,Math.min(1,q))
 ctx.save();ctx.translate(x,y);ctx.scale(w/280,w/280)
 grains[k].forEach(({a,h,r,start},i)=>{
 if(vertical&&k<4&&a*(k%2?-1:1)>0&&h>(k<2?.205:.135))return
 let ice=ramp((t-start+.08)*8)*ramp((start+.36-t)*8)
 let dew=ramp((t-start-.20)*8)*ramp((start+.61-t)*6)
 let X=a*280,Y=h*280
 if(ice>0){
 ctx.globalAlpha=.76*ice;ctx.fillStyle=i%3?'#efffff':'#bce7ff'
 ctx.fillRect(X-r,Y-r,r*2,r*1.6)
 if(i%6===0){ctx.globalAlpha=.32*ice;ctx.drawImage(clouds[i%7],X-13,Y-9,26,18)}
 }
 if(dew>0&&i%7===0){
 Y+=dew*2;r=(r+1)*dew
 ctx.globalAlpha=.55*dew;ctx.fillStyle='#381a3177';ctx.beginPath();ctx.arc(X,Y,r,0,6.284);ctx.fill()
 ctx.globalAlpha=.96*dew;ctx.fillStyle='white';ctx.beginPath();ctx.arc(X-r*.32,Y-r*.38,r*.42,0,6.284);ctx.fill()
 }
 })
 ctx.restore()
}
const vapor=document.createElement('canvas'),ctx=vapor.getContext('2d'),control=root.querySelector('#cold')
vapor.setAttribute('aria-hidden','true')
vapor.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;will-change:transform'
scene.appendChild(vapor)
let enabled=true,last=-100,clock=0,raf=0
const lidsH=[[340,534,247,795],[582,525,250,800],[1088,526,252,800],[1336,534,247,795],[836,513,292,808]]
const lidsV=[[147,786,242,1040],[792,786,242,1040],[289,836,260,1143],[651,836,260,1143],[470,870,320,1225]]
const clouds=Array.from({length:7},()=>{
 let c=document.createElement('canvas');c.width=c.height=128
 let g=c.getContext('2d'),a=g.createImageData(128,128),r=Array.from({length:4096},()=>rnd())
 function noise(x,y){let i=Math.floor(x)+64*Math.floor(y),u=x%1,v=y%1;return (r[i]*(1-u)+r[i+1]*u)*(1-v)+(r[i+64]*(1-u)+r[i+65]*u)*v}
 for(let i=0;i<16384;i++){let x=i%128,y=i>>7,fall=Math.max(0,1-((x-64)**2+(y-64)**2)/4096)
 let n=noise(x/32,y/32)*.47+noise(x/15,y/15)*.31+noise(x/7,y/7)*.15+noise(x/3,y/3)*.07
 a.data.set([221,246,255,255*fall*fall*Math.max(0,Math.min(1,(n-.26)*2.6))],4*i)}
 g.putImageData(a,0,0);return c
})
const bits=Array.from({length:5},()=>Array.from({length:88},(_,j)=>({phase:rnd(),side:j%2?1:-1,seed:rnd(),speed:j%3?2:3,shape:clouds[j%7]})))
function paint(ms){
 const W=vertical?941:1672,H=vertical?1672:941
 if(vapor.width!==W){vapor.width=W;vapor.height=H}
 ctx.clearRect(0,0,W,H)
 let time=ms/8000
 ;(vertical?lidsV:lidsH).forEach(([x,y,w,b],k)=>{
 let t=(time+1-[.13,.064,.095,.155,0][k])%1
 frost(x,y,w,k,t)
 let strength=(k===4?1.38:1.05)*Math.max(0,Math.min(1,(t-.31)*5,(.97-t)*4))
 for(let j=0;j<88;j++){
 let {phase,side,seed,speed,shape}=bits[k][j],u=(time*speed+phase)%1,f=Math.sin(Math.PI*u),ang=6.283*(u+seed)
 let X,Y,R,A,S
 if(j<36){
 X=x+w*((seed-.5)*.95+.09*Math.sin(ang)*u);Y=y+w*(.035-u*(.15+.22*seed)+.035*Math.sin(ang));R=w*(.18+.46*u);S=.49+.24*seed;A=.19
 }else if(j<68){
 X=x+w*side*(.46+.09*u+.07*Math.sin(ang)*u);Y=y+w*.088+(b-y)*(.18+.78*seed)*u*u;R=w*(.14+.36*u);S=1.25;A=.195
 }else if(j<80){
 X=x+side*w*(.28+u*(.24+seed*.36));Y=b-w*.018+w*.05*Math.sin(ang);R=w*(.28+.64*u);S=.23;A=.17
 }else{
 ctx.globalAlpha=f*.69*strength;ctx.fillStyle='#f6ffff';ctx.beginPath();ctx.arc(x+w*side*(.25+.25*seed+.08*Math.sin(ang)),y-w*.27*u,1+seed*1.3,0,6.284);ctx.fill();continue
 }
 ctx.globalAlpha=A*f*strength;ctx.drawImage(shape,X-R/2,Y-R*S/2,R,R*S)
 }
 })
 // Low mist rolls across the reflection plane
 for(let i=0;i<56;i++){
 let u=(time+i*.618034)%1,side=i%2?1:-1
 let x=W*(.5+side*((i%11)*.034+.28*u))
 let base=vertical?1225-185*Math.min(1,Math.abs(x-470)/338):805
 let y=base+18+u*(vertical?142:87)+12*Math.sin(6.283*(u+i*.31))
 let width=(vertical?270:370)*(1+u)
 let height=width*(.12+.06*Math.cos(i))
 ctx.globalAlpha=.115*Math.sin(Math.PI*u)*(.82-.35*Math.cos(6.283*(time-.16)))
 ctx.drawImage(clouds[i%7],x-width/2,y-height/2,width,height)
 }
 ctx.globalAlpha=1
}
function loop(now){if(now-last>=32){clock+=Math.min(60,now-last);last=now;paint(clock)}raf=requestAnimationFrame(loop)}
function syncCold(){cancelAnimationFrame(raf);vapor.hidden=!enabled||reduce.matches;control.setAttribute('aria-pressed',String(enabled));control.textContent=enabled?'Frost: ON':'Frost: OFF'
if(!vapor.hidden&&!document.hidden&&!pin.classList.contains('pause')){last=performance.now();paint(clock);raf=requestAnimationFrame(loop)}}
control.onclick=()=>{enabled=!enabled;syncCold()}
document.addEventListener('visibilitychange',syncCold);reduce.addEventListener('change',syncCold)
new MutationObserver(syncCold).observe(pin,{attributes:true,attributeFilter:['class']})
syncCold()




function draw(){
const p=reduce.matches?0:Math.max(0,Math.min(1,-main.getBoundingClientRect().top/Math.max(1,main.offsetHeight-pin.offsetHeight))),u=Math.min(1,p/.94),t=u+u*u-u*u*u, q=Math.max(0,(u-.48)/.52), close=q*q*(3-2*q);

const unit=dof?scene.clientWidth/(vertical?941:1672):0
const radius=[10*falloff(u/.93),8*falloff((u-.06)/.88),4*falloff((u-.16)/.8),4.6*falloff((u-.32)/.68)]
radius.forEach((v,i)=>planes[i].style.filter=v*unit>.04?'blur('+(v*unit).toFixed(2)+'px)':'none')
twins[0].style.filter=planes[0].style.filter;twins[1].style.filter=planes[2].style.filter
planes.forEach((el,i)=>el.style.transform='translateX('+(0)+'%) translateY('+([0,0,-3.38,-3,0][i]*t-(i===3?(vertical?5:12)*close:0))+'%) scale('+(1+[.06,.17,.26,.35,.55][i]*t+(i===4 ? .55*close:0))+')');
vapor.style.transform=planes[4].style.transform;vapor.style.transformOrigin=vertical?'50% 62.7%':'50% 70%';twins[0].style.transform=planes[0].style.transform;twins[1].style.transform=planes[2].style.transform;}
let queued=false;function update(){if(!queued){queued=true;requestAnimationFrame(()=>{draw();queued=false})}}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);reduce.onchange=update;draw();
})();