// Покадровая запись планера «Мой 2027»: node capture.js <папка для кадров>
const {chromium}=require('playwright'),fs=require('fs');
const OUT=process.argv[2],FPS=30,W=1200,H=796,ONLY=process.argv[3]&&process.argv[3].split(',');
fs.mkdirSync(OUT,{recursive:true});
const ease=t=>t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
// d: длительность, scroll: [от,до,начало,конец], cur: точки курсора [t,x,y] или [t,текст], click: моменты клика
const btn=(t,sel,txt)=>({t,sel,txt});
// все разделы по порядку бокового меню: [раздел, длительность, прокрутка от, до]
const R=[['hub',1.2,0,330],['home',.95,165,1010],['start',.8,0,0],['wheel',.9,210,210],['bucket',.9,0,400],['year',.95,70,190],
 ['goals',.9,0,640],['focus',.8,0,200],['why',.75,0,0],
 ['week',1,0,650],['habits',.9,0,330],['routines',.85,0,770],['reset',.85,0,420],['notes',.75,0,180],
 ['money',1,0,0],['home2',.85,0,700],['meals',1.5,545,545],['kids',.8,0,200],['travel',.95,0,330],['workouts',.9,0,130],['library',1,0,1370],['learning',.85,0,930],['projects',.9,0,760],['challenges',.85,0,190],
 ['days',.95,0,850],['review',.75,0,200],['backup',.65,0,0],['style',2.2,215,215]];
const P=[[820,560],[640,430],[900,360],[720,520],[980,440],[620,330],[860,500]];
const SCENES=R.map(([h,d,a,z],i)=>{const q=k=>({x:P[k%7][0],y:P[k%7][1]});
 const s={h,d,scroll:[a,z,.28,d-.08],cur:[{t:0,...q(i)},{t:d-.1,...q(i+1)}],prev:i?R[i-1][0]:h};
 if(h==='hub')s.settled=1;
 if(h==='meals')Object.assign(s,{settled:1,cur:[{t:0,...q(i)},btn(.3,'button','Составить неделю заново')],click:[.38],after:{t:1.2,...q(i+1)}});
 if(h==='style')Object.assign(s,{settled:1,cur:[{t:0,...q(i)},btn(.35,'button','Олива и масло'),btn(.85,'button','Небо и солнце'),btn(1.35,'button','Сирень и лимон'),btn(1.85,'button','Роза и бордо')],click:[.4,.9,1.4,1.9]});
 return s});
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:2});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.clock.install({time:new Date('2027-01-07T08:52:00')});
 await p.goto('https://moy2027-eiz.pages.dev/#hub');await p.clock.runFor(1000);
 await p.evaluate(()=>{const s=example();s.look=4;localStorage.setItem('moy2027.buyer',JSON.stringify(s))});
 await p.reload();await p.clock.runFor(1000);
 // прогреваем картинки
 for(const s of SCENES){if(ONLY&&!ONLY.includes(s.h))continue;await p.evaluate(h=>{location.hash=h},s.h);await p.waitForTimeout(250);await p.clock.runFor(2500);
  await p.evaluate(()=>Promise.race([Promise.all([...document.images].slice(0,40).map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))])).catch(()=>{})}
 await p.evaluate(()=>{
  const st=document.createElement('style');st.textContent='::-webkit-scrollbar{display:none}html{scroll-behavior:auto!important}';document.head.append(st);
  const c=document.createElement('div');c.id='__cur';c.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 2.5v17l4.3-4 2.8 6.3 3-1.3-2.8-6.2h6z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  c.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform-origin:5px 3px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))';document.documentElement.append(c);
  const reg=new Map();
  window.__tick=(now,settle)=>{for(const a of document.getAnimations()){
    if(!reg.has(a)){a.pause();reg.set(a,settle?-1e5:now-350)}
    const t=(now-reg.get(a))*2.6,end=a.effect.getComputedTiming().endTime;
    if(t>=end){if(end!==Infinity)a.finish()}else a.currentTime=t}};
  window.__nav=(from,to,e)=>{const n=document.querySelector('.app>nav')||document.querySelector('nav');const at=h=>{const a=n.querySelector(`a[href="#${h}"]`);if(!a)return 0;const y=a.getBoundingClientRect().top-n.getBoundingClientRect().top+n.scrollTop-n.clientHeight/2;return Math.max(0,Math.min(n.scrollHeight-n.clientHeight,y))};n.scrollTop=at(from)+(at(to)-at(from))*e};
  window.__hide=()=>{for(const e of document.querySelectorAll('#view > *, #view .note'))if(/Это пример заполнения/.test(e.textContent)&&e.textContent.length<140)e.style.display='none'};
 });
 let f=0,now=0;
 for(const s of SCENES){
  const n=Math.round(s.d*FPS);
  if(ONLY&&!ONLY.includes(s.h)){f+=n;continue}
  await p.evaluate(h=>{location.hash=h;scrollTo(0,0)},s.h);await p.waitForTimeout(120);
  await p.evaluate(()=>__hide());
  if(s.settled){await p.clock.runFor(2500);await p.evaluate(()=>{__hide();__tick(0,true)})}
  const clicks=[...(s.click||[])];
  await p.evaluate(y=>scrollTo(0,y),s.scroll[0]);
  const pts=[];
  for(const k of [...s.cur,...(s.after?[s.after]:[])]){if(!k.sel){pts.push(k);continue}
   const r=await p.evaluate(([sel,txt])=>{const e=[...document.querySelectorAll('#view '+sel)].find(e=>e.innerText.trim().includes(txt));if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+Math.min(r.height/2,30)}},[k.sel,k.txt]);
   if(!r)throw Error('нет кнопки '+k.txt);pts.push({t:k.t,...r})}
  for(let i=0;i<n;i++){
   const t=i/FPS;now+=1000/FPS;
   const[a,z,t0,t1]=s.scroll;const y=a+(z-a)*ease((t-t0)/(t1-t0));
   // сегмент курсора: между точками движение занимает последние .35 c перед точкой
   let j=0;while(j<pts.length-1&&t>=pts[j+1].t)j++;
   let x=pts[j].x,cy=pts[j].y;if(j<pts.length-1){const q=pts[j+1],e=ease((t-Math.max(pts[j].t,q.t-.5)-(j?.05:0))/(q.t-Math.max(pts[j].t,q.t-.5)-(j?.05:0)));x+=(q.x-x)*e;cy+=(q.y-cy)*e}
   await p.clock.runFor(s.settled?33:80);
   await p.mouse.move(x,cy);
   let press=(s.click||[]).some(c=>t>=c-.05&&t<c+.09);
   if(clicks.length&&t>=clicks[0]){clicks.shift();await p.mouse.click(x,cy);await p.waitForTimeout(60)}
   await p.evaluate(([now,y,x,cy,press,h,prev,e])=>{__hide();__nav(prev,h,e);if(Math.abs(scrollY-y)>.4)scrollTo(0,y);__tick(now);__cur.style.transform=`translate(${x-5}px,${cy-3}px) scale(${press?.82:1})`},[now,y,x,cy,press,s.h,s.prev,ease(t/.3)]);
   await p.screenshot({path:`${OUT}/${String(f++).padStart(4,'0')}.jpg`,type:'jpeg',quality:95});
  }
  console.log(s.h,f);
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
