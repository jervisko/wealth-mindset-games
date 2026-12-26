{
const $=id=>document.getElementById(id);
const usd=n=>(n<0?'-':'')+'$'+Math.round(Math.abs(n)).toLocaleString('en-US');
const short=n=>n>=1e6?'$'+(n/1e6).toFixed(2).replace(/\.?0+$/,'')+'M':n>=1e3?'$'+Math.round(n/1e3)+'K':'$'+Math.round(n);
const st={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Avatars ---------- */
const P={
 you:{skin:'#f6e6d6',hair:'#3b2a1e',st:'messy',top:'#4a4f5a',tee:'#f1e4cc'},
 friend:{skin:'#e3b48c',hair:'#1c1c1c',st:'short',top:'#1f3b73',tee:'#1f3b73',cap:'#d62828'},
 jamie:{skin:'#c68a63',hair:'#2a1b12',st:'slick',top:'#20242c',tee:'#fff',tie:'#d62828'},
 marcus:{skin:'#7a4b30',hair:'#111',st:'buzz',top:'#2b7a5b',tee:'#2b7a5b'},
 alex:{skin:'#f1d2b6',hair:'#c9772f',st:'messy',top:'#2f6fae',tee:'#2f6fae'},
 jordan:{skin:'#a86b48',hair:'#1a1a1a',st:'curly',top:'#7b4bb5',tee:'#7b4bb5'},
 pat:{skin:'#f3d9c2',hair:'#8a5a2b',st:'bun',top:'#e07a5f',tee:'#e07a5f'},
 lee:{skin:'#e8c39e',hair:'#111',st:'bob',top:'#2bb673',tee:'#2bb673'},
 nbr:{skin:'#e9c4a0',hair:'#5b3a1e',st:'short',top:'#20242c',tee:'#20242c',cap:'#20242c',shades:1},
 coworker:{skin:'#d9a77f',hair:'#3a2a20',st:'slick',top:'#14213d',tee:'#fff',tie:'#f2b134'},
 morgan:{skin:'#f0d0b4',hair:'#e0c068',st:'bob',top:'#6b7280',tee:'#fff',tie:'#14213d'},
 casey:{skin:'#b97c55',hair:'#2a1b12',st:'curly',top:'#f2b134',tee:'#f2b134'},
 cousin:{skin:'#efc8a5',hair:'#222',st:'slick',top:'#d62828',tee:'#d62828',shades:1}
};
function hairPath(c){
  const h=c.hair;
  switch(c.st){
   case 'messy':return `<path d="M28 44 Q26 20 50 18 Q74 18 73 42 Q68 30 60 32 Q62 24 52 28 Q46 22 42 30 Q34 28 28 44Z" fill="${h}"/>`;
   case 'short':return `<path d="M30 40 Q30 21 50 21 Q70 21 70 40 Q64 30 50 30 Q36 30 30 40Z" fill="${h}"/>`;
   case 'slick':return `<path d="M29 42 Q28 20 50 19 Q72 20 71 40 Q62 26 44 30 Q36 32 29 42Z" fill="${h}"/>`;
   case 'buzz':return `<path d="M31 38 Q32 22 50 22 Q68 22 69 38 Q60 29 50 29 Q40 29 31 38Z" fill="${h}" opacity=".9"/>`;
   case 'curly':return `<g fill="${h}"><circle cx="34" cy="32" r="8"/><circle cx="44" cy="24" r="9"/><circle cx="56" cy="24" r="9"/><circle cx="66" cy="32" r="8"/><circle cx="50" cy="22" r="8"/></g>`;
   case 'bun':return `<g fill="${h}"><circle cx="50" cy="15" r="8"/><path d="M29 44 Q28 21 50 21 Q72 21 71 44 Q66 30 50 30 Q34 30 29 44Z"/></g>`;
   case 'bob':return `<path d="M27 54 Q24 20 50 19 Q76 20 73 54 L66 54 Q68 32 50 30 Q32 32 34 54Z" fill="${h}"/>`;
  }
}
function av(key,mood='ok'){
  const c=P[key]||P.you;
  const mouth=mood==='happy'?'<path d="M42 54 Q50 62 58 54" fill="none" stroke="#14213d" stroke-width="2.6" stroke-linecap="round"/>':mood==='sad'?'<path d="M43 58 Q50 52 57 58" fill="none" stroke="#14213d" stroke-width="2.6" stroke-linecap="round"/>':'<path d="M44 56 Q50 59 56 56" fill="none" stroke="#14213d" stroke-width="2.6" stroke-linecap="round"/>';
  const eyes=c.shades?'<rect x="36" y="40" width="12" height="7" rx="3" fill="#14213d"/><rect x="52" y="40" width="12" height="7" rx="3" fill="#14213d"/><rect x="47" y="42" width="6" height="2" fill="#14213d"/>':'<ellipse cx="42" cy="44" rx="3" ry="3.6" fill="#14213d"/><ellipse cx="58" cy="44" rx="3" ry="3.6" fill="#14213d"/>';
  const cap=c.cap?`<path d="M30 34 Q30 18 50 18 Q70 18 70 34Z" fill="${c.cap}"/><rect x="58" y="31" width="22" height="5" rx="2.5" fill="${c.cap}"/>`:'';
  const tie=c.tie?`<path d="M50 76 L46 82 L50 98 L54 82Z" fill="${c.tie}"/>`:'';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffffff" opacity=".0"/>
  <path d="M18 100 Q20 74 50 72 Q80 74 82 100Z" fill="${c.top}"/><path d="M40 73 L50 86 L60 73Z" fill="${c.tee}"/>${tie}
  <rect x="44" y="60" width="12" height="14" rx="5" fill="${c.skin}"/>
  <ellipse cx="50" cy="44" rx="21" ry="23" fill="${c.skin}"/>
  <ellipse cx="29" cy="46" rx="4" ry="6" fill="${c.skin}"/><ellipse cx="71" cy="46" rx="4" ry="6" fill="${c.skin}"/>
  ${hairPath(c)}${cap}${eyes}<path d="M49 47 Q47 52 50 53" fill="none" stroke="#14213d" stroke-width="1.6" opacity=".5"/>${mouth}</svg>`;
}

/* ---------- Hero scene ---------- */
const fvS=(pmt,yrs,apr=8,start=0)=>{const r=apr/1200,out=[start];let b=start;for(let y=1;y<=yrs;y++){for(let m=0;m<12;m++)b=b*(1+r)+pmt;out.push(b)}return out};
{
  const fig=(key,mood)=>`<g transform="scale(.9)">${av(key,mood).replace('<svg viewBox="0 0 100 100" aria-hidden="true">','').replace('</svg>','')}</g>`;
  $('youFig').innerHTML=fig('you','happy');$('nbrFig').innerHTML=fig('nbr','ok');
  const sy=fvS(900,20),sn=fvS(150,20);let t0=null;const D=7000,H=2200;
  const step=ts=>{if(t0==null)t0=ts;const e=(ts-t0)%(D+H),p=Math.min(1,e/D),yr=p*20,i=Math.floor(yr),f=yr-i;
    const v=(s)=>i>=20?s[20]:s[i]+(s[i+1]-s[i])*f;
    $('cYou').textContent=usd(v(sy));$('cNbr').textContent=usd(v(sn));$('cYr').textContent='Year '+Math.min(20,Math.floor(yr));
    requestAnimationFrame(step)};
  if(reduce){$('cYou').textContent=usd(sy[20]);$('cNbr').textContent=usd(sn[20]);$('cYr').textContent='Year 20'}else requestAnimationFrame(step);
}

/* ---------- Confetti ---------- */
const cv=$('confetti'),cx=cv.getContext('2d');let parts=[],cRun=false;
function confetti(n=140){if(reduce)return;cv.width=innerWidth;cv.height=innerHeight;const cols=['#d62828','#f2b134','#2bb673','#f7f0e4','#2f6fae'];
  for(let i=0;i<n;i++)parts.push({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,r:Math.random()*6+4,c:cols[i%5],a:Math.random()*6,l:0});
  if(!cRun){cRun=true;requestAnimationFrame(cStep)}}
function cStep(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.l<140&&p.y<cv.height+20);
  for(const p of parts){p.l++;p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=.2;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);cx.restore()}
  if(parts.length)requestAnimationFrame(cStep);else{cRun=false;cx.clearRect(0,0,cv.width,cv.height)}}

/* ---------- Who ends up richer ---------- */
const sig=n=>{if(n<1000)return Math.round(n);const p=Math.pow(10,Math.floor(Math.log10(n))-1);return Math.round(n/p)*p};
const growS=(arr,yrs,apr=8)=>{const out=arr.slice();let b=arr[arr.length-1];const g=Math.pow(1+apr/1200,12);for(let y=0;y<yrs;y++){b*=g;out.push(b)}return out};
const flat=(v,yrs)=>Array(yrs+1).fill(v);
let R=Math.random;
const rnd=(lo,hi,step=1)=>lo+step*Math.floor(R()*((hi-lo)/step+1));
const k=n=>'$'+(n>=1000?(n/1000).toLocaleString('en-US')+'K':n);
const m=n=>'$'+n.toLocaleString('en-US');
const W='https://www.youtube.com/watch?v=';
const mid=n=>n.startsWith('You')?'y'+n.slice(1):n;
const gens=[
 ()=>{const s=rnd(500,800,50),T=rnd(12,18)*1000,E=rnd(1000,2500,250),G=rnd(2,4),X=rnd(1800,2600,100),dr=rnd(20,40,5),Y=rnd(7,10),J=rnd(4,Y-2),sim=f=>{let c=0,i=0,d=0;const out=[0];for(let y=1;y<=Y;y++){for(let mo=0;mo<12;mo++){i*=1+8/1200;c*=1+4/1200;d*=1+24/1200;if(y===J&&mo===0)i*=1-dr/100;if(y===J&&mo===11)i/=1-dr/100;if(y===J&&mo<G){let n=X;if(f){const u=Math.min(c,n);c-=u;n-=u}const u2=Math.min(i,n);i-=u2;n-=u2;d+=n;continue}let p=s;if(d>0){const u=Math.min(d,p,Math.max(75,d*.04));d-=u;p-=u}if(f&&c<T)c+=p;else i+=p}if(f){const u=Math.min(c,E);c-=u;d+=E-u}else d+=E;out.push(c+i-d)}return out};return{
  t:`Same savings habit. Then life happens. ${Y} years later.`,src:'POV: You Built a 6 Month Emergency Fund',v:'TtH2d1OHyI4',
  a:{n:'You',av:'you',f:[`Saves ${m(s)} a month, builds a ${k(T)} emergency fund at 4%, then invests`,`Pays about ${m(E)} a year of surprise bills from the fund`,`Rides out a ${G}-month job loss in year ${J} on cash`]},
  b:{n:'Jordan',av:'jordan',f:[`Saves ${m(s)} a month too, but invests it all from day one`,`Puts about ${m(E)} a year of surprise bills on a 24% card`,`Sells stocks during a ${dr}% dip to cover a ${G}-month job loss`]},
  sa:sim(1),sb:sim(0),l:w=>w==='a'?`Jordan got into the market sooner, but selling ${dr}% down and paying card interest cost more than that head start. Your fund meant you never had to sell low.`:`Jordan's head start in the market won this time. But it meant selling in a dip and leaning on a card. Your fund bought calm, and a smaller dip or shorter job gap is what tipped it.`}},
 ()=>{const a=rnd(200,500,50),x=rnd(150,500,50),b=a+x,sp=rnd(20,60,5),Y=rnd(12,25);return{
  t:`Both just hit their first $100K. ${Y} years later.`,src:'POV: You Reached Your First $100,000',v:'pldL21y49h4',
  a:{n:'You',av:'you',f:['Leaves the full $100K invested',`Adds ${m(a)} a month`,'Never touches it, even in a crash']},
  b:{n:'Casey',av:'casey',f:[`Spends ${k(sp*1000)} of it to celebrate`,`Keeps ${k((100-sp)*1000)} invested`,`Adds ${m(b)} a month from then on`]},
  sa:fvS(a,Y,8,100000),sb:fvS(b,Y,8,(100-sp)*1000),l:w=>w==='a'?`Casey added ${m(x)} more every month and still fell short. The ${k(sp*1000)} you left alone kept growing the whole time.`:`Casey's extra ${m(x)} a month made up for the spending this time. But it meant finding that extra money every month for ${Y} years.`}},
 ()=>{const a=rnd(400,800,50),b=rnd(450,900,50),d=rnd(3,8),x=rnd(25,40,5),c=rnd(2,5),Y=rnd(18,25),s1=fvS(b,d),cash=s1[d]*(100-x)/100,hold=Array.from({length:c},(_,i)=>cash+b*12*(i+1));return{
  t:`Two investors, one market crash. ${Y} years later.`,src:'POV: You Woke Up and Never Had to Work Again',v:'F6op_dD8GHc',
  a:{n:'You',av:'you',f:[`Invests ${m(a)} a month`,`Rides out a ${x}% crash in year ${d}`,'Keeps investing and never sells']},
  b:{n:'Morgan',av:'morgan',f:[`Invests ${m(b)} a month`,`Sells everything in the ${x}% crash`,`Waits ${c} years in cash to buy back in`]},
  sa:fvS(a,Y),sb:s1.concat(hold,fvS(b,Y-d-c,8,hold[c-1]).slice(1)),l:w=>w==='a'?(a<b?'You put in less every month and still won. Selling in a panic turned a temporary drop into a permanent loss.':'Same crash, different choice. Staying invested let the recovery work for you.'):'Morgan\'s bigger deposits covered the panic sale this time. But selling at the bottom still cost years of growth.'}},
 ()=>{const S=rnd(50,85,5)*1000,a=rnd(700,1200,50),b=rnd(0,300,50),Y=rnd(15,25);return{
  t:`Same salary. Same job. ${Y} years later.`,src:'POV: You and Your Best Friend Earned the Same Salary',v:'rMfW5c5iMSk',
  a:{n:'You',av:'you',f:[`Earns ${k(S)} a year`,'Drives a paid-off used truck',`Invests ${m(a)} a month`]},
  b:{n:'Your best friend',av:'friend',f:[`Earns ${k(S)} a year`,'New truck and a boat on payments',b?`Invests ${m(b)} a month`:'Invests nothing']},
  sa:fvS(a,Y),sb:fvS(b,Y),l:()=>`Same paycheck. The ${m(a-b)} a month that went to payments instead of investments is the whole story.`}},
 ()=>{const I=rnd(130,190,10)*1000,a=rnd(100,400,50),J=rnd(48,72,2)*1000,b=rnd(400,800,50),Y=rnd(20,30);return{
  t:`The ${k(I)} earner vs the ${k(J)} earner, ${Y} years later.`,src:"POV: You Earn $150K a Year — But You're Still Broke",v:'iYAX9rhG_iE',
  a:{n:'Jamie',av:'jamie',f:[`Earns ${k(I)} a year`,'Big house, two leased SUVs',`Invests ${m(a)} a month`]},
  b:{n:'Marcus',av:'marcus',f:[`Earns ${k(J)} a year`,'Modest rent, older sedan',`Invests ${m(b)} a month`]},
  sa:fvS(a,Y),sb:fvS(b,Y),l:()=>'Income is what you earn. Wealth is what you keep and invest.'}},
 ()=>{const p=rnd(150,400,50),s=rnd(22,28),d=rnd(6,12),j=s+d,Y2=65-j;return{
  t:`Same ${m(p)} a month. Who has more at 65?`,src:'POV: You Saved Just $200 a Month',v:'sqneVDFzfls',
  a:{n:'Alex',av:'alex',f:[`Invests ${m(p)} a month from age ${s} to ${j}`,'Then stops completely',`Total put in: ${m(p*12*d)}`]},
  b:{n:'Jordan',av:'jordan',f:[`Waits until ${j} to start`,`Invests ${m(p)} a month until 65`,`Total put in: ${m(p*12*Y2)}`]},
  sa:growS(fvS(p,d),Y2),sb:flat(0,d).concat(fvS(p,Y2).slice(1)),start:s,l:w=>w==='a'?'Alex put in far less and still won. Starting early let compounding do the heavy lifting.':'This time the head start was too short. Jordan kept going so long it outweighed Alex\'s early years. Start early, but never stop.'}},
 ()=>{const a=rnd(500,900,50),ra=rnd(5,12)/10,b=rnd(200,450,50),Y=rnd(12,30);return{
  t:`The saver vs the investor, ${Y} years later.`,src:'POV: You Stopped Living Paycheck to Paycheck',v:'Nrep-X6HI78',
  a:{n:'Pat',av:'pat',f:[`Saves ${m(a)} a month`,`Keeps it all in savings at ${ra}%`,'"Too scared" of the stock market']},
  b:{n:'Lee',av:'lee',f:[`Saves only ${m(b)} a month`,'Puts it in a broad index fund','Leaves it alone']},
  sa:fvS(a,Y,ra),sb:fvS(b,Y),l:w=>w==='b'?'Lee saved less every month and still won. Over long periods, cash barely grows.':'Over a shorter stretch, saving a lot more can still win. Give Lee another decade and investing usually pulls ahead.'}},
 ()=>{const a=rnd(200,500,50),c=rnd(900,1200,50),b=a+c,Y=rnd(10,20);return{
  t:`Looks rich vs is rich, ${Y} years later.`,src:'POV: You Chose Wealth Over Looking Rich',v:'CSNDpnfyXNQ',
  a:{n:'Your neighbor',av:'nbr',f:['Always drives a brand-new truck',`About ${m(c)} a month in payments, forever`,`Invests ${m(a)} a month`]},
  b:{n:'You',av:'you',f:['Drives a paid-off older sedan','No car payment',`Invests ${m(b)} a month`]},
  sa:fvS(a,Y),sb:fvS(b,Y),l:()=>'From the street your neighbor looks wealthier. On paper you are miles ahead.'}},
 ()=>{const a=rnd(500,900,50),b=rnd(150,400,50),Y=rnd(15,25),S=rnd(48,62,2),Pp=rnd(90,130,5);return{
  t:`The quiet investor vs the promoted coworker, ${Y} years later.`,src:'POV: You Worked an Ordinary Job for 21 Years',v:'dGCxIgbaCBI',
  a:{n:'You',av:'you',f:[`Same ordinary $${S}K job`,'Never got promoted',`Invests ${m(a)} a month, every month`]},
  b:{n:'Your coworker',av:'coworker',f:[`Promoted up to $${Pp}K`,'Upgraded the house, cars and vacations',`Invests ${m(b)} a month`]},
  sa:fvS(a,Y),sb:fvS(b,Y),l:()=>'A bigger title does not build wealth by itself. Boring consistency does.'}},
 ()=>{const p=rnd(300,900,50),Y=rnd(20,35),f=[0.75,1,1.25,1.5][rnd(0,3)];return{
  t:`Same deposits, same market. ${Y} years later.`,src:'Bonus round',v:'',
  a:{n:'Morgan',av:'morgan',f:[`Invests ${m(p)} a month`,`Pays an advisor ${f}% a year`,'Feels "professionally managed"']},
  b:{n:'Casey',av:'casey',f:[`Invests ${m(p)} a month`,'Low-cost index fund, 0.05% fee','Checks it twice a year']},
  sa:fvS(p,Y,8-f),sb:fvS(p,Y,7.95),l:()=>`A ${f}% fee sounds tiny. Over ${Y} years it eats a huge chunk of the growth.`}},
 ()=>{const p=rnd(200,450,50),Y=rnd(25,35),H=rnd(40,120,10)*1000,sp=rnd(30,80,10),inv=H*(100-sp)/100;return{
  t:`The inheritance vs the habit, ${Y} years later.`,src:'POV: You Inherited Nothing — But Your Children Will…',v:'yCPhdmJ4LfQ',
  a:{n:'You',av:'you',f:['Inherit nothing',`Start investing ${m(p)} a month`,`Keep going for ${Y} years`]},
  b:{n:'Your cousin',av:'cousin',f:[`Inherits ${k(H)}`,`Spends ${sp}% of it right away`,`Invests ${k(inv)} and adds nothing more`]},
  sa:fvS(p,Y),sb:growS([inv],Y),l:w=>w==='a'?'Steady deposits beat a one-time windfall that stops there.':'A big enough head start can win. But look at how much the spending cost.'}}
];
const LO=Math.log10(1000),HI=Math.log10(3000000);
const toVal=v=>sig(Math.pow(10,LO+(HI-LO)*v/1000));
const toPos=d=>Math.max(0,Math.min(1000,(Math.log10(Math.max(1000,d))-LO)/(HI-LO)*1000));
let order=[],i=0,score=0,locked=false,pick=null,missed=[],cur=null,res=[];
const bk='wmpov-richer-best2',MAX=500;let TOT=gens.length*MAX,mode='normal',dnum=0;
function bestTxt(){const b=st.get(bk);const t=b!=null?`Your best: ${b.toLocaleString('en-US')} points`:'';$('rBestL').textContent=t;$('heroBest').textContent=t}
bestTxt();
$('tArtL').insertAdjacentHTML('beforeend','<div style="display:flex;align-items:flex-end;gap:2px">'+['marcus','you','pat'].map((k,j)=>av(k,'happy').replace('<svg','<svg style="width:'+(j===1?130:96)+'px;height:'+(j===1?130:96)+'px"')).join('')+'</div>');
$('tArt1').insertAdjacentHTML('beforeend','<div style="display:flex;align-items:center;gap:6px">'+av('you','happy').replace('<svg','<svg style="width:120px;height:120px"')+'<span class="vs" style="color:#fff">VS</span>'+av('friend','ok').replace('<svg','<svg style="width:120px;height:120px"')+'</div>');
$('startAvs').innerHTML=av('you','happy')+'<span class="vs">VS</span>'+av('friend','ok');
function dots(){$('dots').innerHTML=order.map((_,j)=>`<i class="${j<res.length?res[j]:j===i?'cur':''}"></i>`).join('')}
function card(p,side){return `<button class="pc" data-s="${side}" aria-pressed="false">${av(p.av)}<span class="nm">${p.n}</span><ul>${p.f.map(x=>`<li>${x}</li>`).join('')}</ul></button>`}
function slide(){$('gVal').textContent=usd(toVal(+$('gap').value))}
$('chips').innerHTML=[10e3,50e3,100e3,250e3,500e3,1e6].map(v=>`<button data-v="${v}">${short(v)}</button>`).join('');
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(b){$('gap').value=toPos(+b.dataset.v);slide()}});
function show(){
  cur=order[i]();locked=false;pick=null;const flip=Math.random()<.5;
  dots();$('rScore').textContent=score.toLocaleString('en-US');
  $('rTitle').textContent=cur.t;
  $('rSrc').textContent=cur.v?'From the video: '+cur.src:'Bonus round';
  $('duo').innerHTML=flip?card(cur.b,'b')+'<span class="vs">VS</span>'+card(cur.a,'a'):card(cur.a,'a')+'<span class="vs">VS</span>'+card(cur.b,'b');
  $('gap').value=500;slide();
  $('gWho').textContent='the winner';$('lockB').disabled=true;$('lockB').textContent='Pick a person first';
  $('guess').hidden=false;$('rRev').hidden=true;
}
function start(m){
  mode=m==='daily'?'daily':'normal';
  if(mode==='daily'){const d=WM.daily.today();dnum=d.num;const idx=d.pick(gens.length,3);R=d.rng;order=idx.map(j=>{const o=gens[j]();return()=>o});R=Math.random;}
  else order=gens.slice().sort(()=>Math.random()-.5);
  TOT=order.length*MAX;WM.track.event(mode==='daily'?'daily-start':'richer-start',mode==='daily'?'Daily challenge started':'Who ends up richer? started');$('rHeadT').textContent=mode==='daily'?`Daily Challenge #${dnum}`:'Who Ends Up Richer?';
  $('rHeadP').textContent=mode==='daily'?'Three rounds. Same numbers for everyone today. One shot.':'Pick the winner for 100 points. Guess how much richer they end up for up to 400 more. New numbers every game.';
  i=0;score=0;missed=[];res=[];$('rStartV').hidden=true;$('rEndV').hidden=true;$('rPlayV').hidden=false;show();}
$('duo').addEventListener('click',e=>{
  const c=e.target.closest('.pc');if(!c||locked)return;pick=c.dataset.s;
  document.querySelectorAll('#duo .pc').forEach(x=>{const on=x===c;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)});
  $('gWho').textContent=mid((pick==='a'?cur.a:cur.b).n);
  $('lockB').disabled=false;$('lockB').textContent='Lock it in';
});
$('gap').addEventListener('input',slide);
document.querySelectorAll('.nudge').forEach(b=>b.addEventListener('click',()=>{$('gap').value=Math.max(0,Math.min(1000,+$('gap').value+ +b.dataset.d));slide()}));

function race(svg,sa,sb,na,nb,startAge,done){
  const W0=svg.clientWidth||600,H0=240,pl=12,pr=92,pt=44,pb=26,n=sa.length-1;
  const max=Math.max(sa[n],sb[n],...sa,...sb)*1.05;
  const X=j=>pl+(W0-pl-pr)*j/n,Y=v=>H0-pb-(H0-pt-pb)*v/max;
  svg.setAttribute('viewBox',`0 0 ${W0} ${H0}`);
  const grid=[.25,.5,.75,1].map(f=>`<line x1="${pl}" x2="${W0-pr}" y1="${Y(max*f/1.05)}" y2="${Y(max*f/1.05)}" stroke="#f0dcbc"/><text x="${W0-pr+6}" y="${Y(max*f/1.05)+4}" font-size="11" fill="#9a6a3a">${short(max*f/1.05)}</text>`).join('');
  const ca=sa[n]>=sb[n]?'#2bb673':'#d62828',cb=sa[n]>=sb[n]?'#d62828':'#2bb673';
  svg.innerHTML=grid+`<line x1="${pl}" x2="${W0-pr}" y1="${H0-pb}" y2="${H0-pb}" stroke="#e2c497"/><text x="${pl}" y="${H0-6}" font-size="11" fill="#9a6a3a">${startAge?'Age '+startAge:'Today'}</text><text x="${W0-pr}" y="${H0-6}" font-size="11" fill="#9a6a3a" text-anchor="end">${startAge?'Age '+(startAge+n):'Year '+n}</text>
   <path id="la" fill="none" stroke="${ca}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path id="lb" fill="none" stroke="${cb}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
   <g id="ta"><circle r="7" fill="${ca}" stroke="#fff" stroke-width="2"/><text id="tat" x="10" y="-8" font-size="13" font-weight="800" fill="#2b1300"></text></g>
   <g id="tb"><circle r="7" fill="${cb}" stroke="#fff" stroke-width="2"/><text id="tbt" x="10" y="-8" font-size="13" font-weight="800" fill="#2b1300"></text></g>`;
  const q=s=>svg.querySelector(s);const yrEl=$('ryear');
  const path=(s,t)=>{let d='';const f=Math.floor(t);for(let j=0;j<=f;j++)d+=(j?'L':'M')+X(j).toFixed(1)+' '+Y(s[j]).toFixed(1);if(t>f&&f<n){const v=s[f]+(s[f+1]-s[f])*(t-f);d+='L'+X(t).toFixed(1)+' '+Y(v).toFixed(1)}return d};
  const at=(s,t)=>{const f=Math.min(n,Math.floor(t));return f>=n?s[n]:s[f]+(s[f+1]-s[f])*(t-f)};
  const draw=t=>{q('#la').setAttribute('d',path(sa,t));q('#lb').setAttribute('d',path(sb,t));
    const va=at(sa,t),vb=at(sb,t);q('#ta').setAttribute('transform',`translate(${X(t)} ${Y(va)})`);q('#tb').setAttribute('transform',`translate(${X(t)} ${Y(vb)})`);
    q('#tat').textContent=na+' '+short(va);q('#tbt').textContent=nb+' '+short(vb);
    const ya=Y(va),yb=Y(vb);if(Math.abs(ya-yb)<18){q('#tat').setAttribute('y',ya<=yb?-8:22);q('#tbt').setAttribute('y',ya<=yb?22:-8)}else{q('#tat').setAttribute('y',-8);q('#tbt').setAttribute('y',-8)}
    const xx=X(t);['#tat','#tbt'].forEach(s=>{q(s).setAttribute('text-anchor',xx>W0-pr-60?'end':'start');q(s).setAttribute('x',xx>W0-pr-60?-10:10)});
    yrEl.textContent=(startAge?'Age '+Math.floor(startAge+t):'Year '+Math.floor(t))};
  if(reduce){draw(n);done();return}
  const D=Math.min(3200,1400+n*60);let t0=null;
  const step=ts=>{if(t0==null)t0=ts;const p=Math.min(1,(ts-t0)/D),e=1-Math.pow(1-p,2);draw(e*n);if(p<1)requestAnimationFrame(step);else done()};
  requestAnimationFrame(step);
}
$('lockB').addEventListener('click',()=>{
  if(locked||!pick)return;locked=true;
  const n=cur.sa.length-1,A=cur.sa[n],B=cur.sb[n],win=A>=B?'a':'b',ok=pick===win,gap=Math.abs(A-B),g=toVal(+$('gap').value);
  const err=Math.abs(Math.log(g/Math.max(gap,1))),acc=Math.max(0,1-err/Math.log(3));
  const gp=ok?Math.round(400*acc):0,pts=(ok?100:0)+gp;
  const off=Math.abs(g-gap)/Math.max(gap,1);
  if(!ok||gp<150)missed.push(cur);
  $('guess').hidden=true;
  const wn=win==='a'?cur.a.n:cur.b.n;
  $('rRev').innerHTML=`<div class="race"><div class="ryear" id="ryear"></div><svg id="raceSvg" role="img" aria-label="Animated chart of both balances over time"></svg></div><div id="after" hidden></div>`;
  $('rRev').hidden=false;$('rRev').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
  race($('raceSvg'),cur.sa,cur.sb,cur.a.n,cur.b.n,cur.start,()=>{
    score+=pts;res.push(!ok?'bad':gp>=300?'ok':'mid');dots();
    const sc=$('rScore');sc.textContent=score.toLocaleString('en-US');sc.classList.remove('bump');void sc.offsetWidth;sc.classList.add('bump');
    document.querySelectorAll('#duo .pc').forEach(x=>{x.classList.remove('sel');const w=x.dataset.s===win;x.classList.add(w?'win':'lose');const p=x.dataset.s==='a'?cur.a:cur.b;x.querySelector('svg').outerHTML=av(p.av,w?'happy':'sad');if(x.dataset.s===pick)x.insertAdjacentHTML('beforeend',`<span class="tag" style="background:${ok?'#2bb673':'#d62828'};color:#fff">Your pick</span>`)});
    const tag=!ok?'Wrong pick, so no gap points.':off<=.1?'Bullseye!':off<=.25?'So close!':off<=.6?'In the ballpark.':'Way off.';
    const af=$('after');af.hidden=false;
    af.innerHTML=`<div class="verdict">${ok?'Right person!':'Not this time.'} ${wn==='You'?'You end':wn+' ends'} up ${usd(gap)} richer.</div>
     <div class="pts"><div><span>Your gap guess</span><b>${usd(g)}</b></div><div><span>${tag}</span><b>+${pts} pts</b></div></div>
     <div class="lesson">${cur.l(win)}</div>
     <div class="ractions">${cur.v?`<a class="watch" href="${W}${cur.v}" target="_blank" rel="noopener">▶ Watch the full story</a>`:''}<button class="btn big" id="rNext">${i<order.length-1?'Next round':'See my score'}</button></div>`;
    const fp=document.createElement('div');fp.className='floatpts';fp.textContent='+'+pts;$('rbox').appendChild(fp);setTimeout(()=>fp.remove(),1400);
    if(ok&&off<=.1)confetti(160);else if(ok&&off<=.25)confetti(60);
    $('rNext').addEventListener('click',()=>{i++;if(i<order.length){show();$('rbox').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}else end()});
  });
});
function rank(s){const p=s/TOT;return p>=.85?'Wealth mindset unlocked':p>=.65?'Thinks like a millionaire':p>=.45?'On the right track':'Time to binge the channel'}
function end(){
  WM.track.event(mode==='daily'?'daily-finish':'richer-finish',mode==='daily'?'Daily challenge finished':'Who ends up richer? finished');
  if(mode==='daily'){const r=res.slice();$('rPlayV').hidden=true;$('rStartV').hidden=false;mode='normal';$('rHeadT').textContent='Who Ends Up Richer?';WM.daily.finish({score,tot:TOT,res:r});location.hash='daily';return}
  $('rPlayV').hidden=true;$('rEndV').hidden=false;
  $('rFinal').textContent=score.toLocaleString('en-US');$('rOutOf').textContent=`out of ${TOT.toLocaleString('en-US')}`;$('rRank').textContent=rank(score);
  const b=st.get(bk),nb=b==null||score>b;if(nb)st.set(bk,score);
  if(nb&&b!=null)confetti(200);
  $('rEndMsg').textContent=(nb&&b!=null?'New personal best! ':'')+'The numbers change every game, so no two runs are the same.'+(missed.length?' These fooled you, and each one is a full story:':'');
  const seen=new Set();$('rMiss').innerHTML=missed.filter(x=>x.v&&!seen.has(x.v)&&seen.add(x.v)).map(x=>`<li><a href="${W}${x.v}" target="_blank" rel="noopener">▶ ${x.src}</a></li>`).join('');
  bestTxt();$('rCopyMsg').textContent='';$('rbox').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
}
$('rStartB').addEventListener('click',()=>start());$('rAgain').addEventListener('click',()=>start());$('heroPlay').addEventListener('click',()=>{location.hash='life'});
$('rCopy').addEventListener('click',()=>WM.share({title:'Who Ends Up Richer?',grid:res.slice(),big:score.toLocaleString('en-US'),sub:`out of ${TOT.toLocaleString('en-US')} points`,tag:rank(score),av:'you',
  text:`I scored ${score.toLocaleString('en-US')}/${TOT.toLocaleString('en-US')} on "Who Ends Up Richer?" ${res.map(x=>({ok:'🟩',mid:'🟨',bad:'🟥'})[x]).join('')}\n${rank(score)}. Beat that 👇`,hash:'richer'}));

/* ---------- Planner ---------- */
const presets=[
  {l:'Emergency fund',name:'Emergency fund',amt:6000,now:500,mo:250,apr:4,by:18},
  {l:'Car down payment',name:'Car down payment',amt:5000,now:0,mo:300,apr:4,by:12},
  {l:'Vacation',name:'Summer vacation',amt:2500,now:200,mo:150,apr:3.5,by:10},
  {l:'First $10K',name:'First $10,000',amt:10000,now:1000,mo:400,apr:4,by:20}
];
const fields=['gName','gAmt','gNow','gMo','gApr','gBy'];
$('presets').innerHTML=presets.map((p,j)=>`<button data-i="${j}">${p.l}</button>`).join('');
function fill(p,j){$('gName').value=p.name;$('gAmt').value=p.amt;$('gNow').value=p.now;$('gMo').value=p.mo;$('gApr').value=p.apr;$('gBy').value=p.by;mark(j);calc()}
function mark(j){document.querySelectorAll('#presets button').forEach((b,x)=>b.classList.toggle('on',x===j))}
$('presets').addEventListener('click',e=>{const b=e.target.closest('button');if(b)fill(presets[+b.dataset.i],+b.dataset.i)});
let series=[],series2=[],goal=0,dlM=12;
const dur=n=>{const y=Math.floor(n/12),mm=n%12;return (y?y+(y>1?' years':' year'):'')+(y&&mm?' ':'')+(mm?mm+(mm>1?' months':' month'):'')||'0 months'};
function chart(){
  const svg=$('pChart'),W0=svg.clientWidth||500,H0=220,pl=8,pr=60,pt=14,pb=24;
  const n=Math.max(series.length-1,series2.length-1,dlM,1),max=Math.max(goal,series[series.length-1]||0)*1.12||1;
  const X=j=>pl+(W0-pl-pr)*j/n,Y=v=>H0-pb-(H0-pt-pb)*v/max;
  svg.setAttribute('viewBox',`0 0 ${W0} ${H0}`);
  const pts=series.map((v,j)=>`${X(j).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const area=series.length>1?`<polygon points="${X(0)},${Y(0)} ${pts} ${X(series.length-1)},${Y(0)}" fill="#2bb673" opacity=".25"/><polyline points="${pts}" fill="none" stroke="#2bb673" stroke-width="3.5" stroke-linejoin="round"/>`:'';
  const pts2=series2.length>1&&series2.length!==series.length?series2.map((v,j)=>`${X(j).toFixed(1)},${Y(v).toFixed(1)}`).join(' '):'';
  const last=series.length-1;
  svg.innerHTML=`<line x1="${pl}" x2="${W0-pr}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="#e07800" stroke-width="2" stroke-dasharray="6 5"/><text x="${W0-pr+6}" y="${Y(goal)+4}" font-size="12" font-weight="700" fill="#e07800">Goal</text>
   ${dlM<=n?`<line x1="${X(dlM)}" x2="${X(dlM)}" y1="${pt}" y2="${H0-pb}" stroke="#d62828" stroke-width="2"/><text x="${X(dlM)}" y="${pt-2}" font-size="11" font-weight="700" fill="#d62828" text-anchor="middle">Deadline</text>`:''}
   ${area}${pts2?`<polyline points="${pts2}" fill="none" stroke="#2b1300" stroke-width="2.5" stroke-dasharray="5 5"/><circle cx="${X(series2.length-1)}" cy="${Y(series2[series2.length-1])}" r="5" fill="#2b1300"/>`:''}<circle cx="${X(last)}" cy="${Y(series[last]||0)}" r="7" fill="#f7f0e4" stroke="#2bb673" stroke-width="3"/>
   <line x1="${pl}" x2="${W0-pr}" y1="${H0-pb}" y2="${H0-pb}" stroke="#e2c497"/><text x="${pl}" y="${H0-6}" font-size="11" fill="#9a6a3a">Now</text><text x="${W0-pr}" y="${H0-6}" font-size="11" fill="#9a6a3a" text-anchor="end">${n} mo</text>`;
}
new ResizeObserver(chart).observe($('pChart'));
function calc(){
  const G=Math.max(0,+$('gAmt').value||0),B0=Math.max(0,+$('gNow').value||0),d=Math.max(0,+$('gMo').value||0),apr=Math.max(0,+$('gApr').value||0),T=Math.max(1,Math.round(+$('gBy').value||12));
  const r=Math.pow(1+apr/100,1/12)-1,name=$("gName").value.trim()||'your goal';
  st.set('fpov-plan',fields.map(f=>$(f).value));
  let b=B0,n=0,put=0;series=[B0];
  while(b<G&&n<600){b=b*(1+r)+d;put+=d;n++;series.push(b)}
  goal=G;dlM=T;
  const reached=b>=G;
  $('rLead').textContent=reached?`You'll reach ${name} in`:`At this pace, ${name} is out of reach`;
  if(!reached){$('rWhen').textContent='Raise the deposit';$('rDate').textContent='Even 50 years of deposits would not get there.'}
  else if(n===0){$('rWhen').textContent='Done already';$('rDate').textContent='You have already saved enough.'}
  else{const y=Math.floor(n/12),mm=n%12;$('rWhen').textContent=(y?y+(y>1?' years':' year'):'')+(y&&mm?' ':'')+(mm?mm+(mm>1?' months':' month'):'');
    const dt=new Date();dt.setDate(1);dt.setMonth(dt.getMonth()+n);$('rDate').textContent='Around '+dt.toLocaleDateString('en-US',{month:'long',year:'numeric'})+(n<=T?'. Ahead of your deadline!':'. That\'s after your deadline.')}
  const interest=Math.max(0,b-B0-put);
  $('sIn').textContent=usd(B0+put);$('sInt').textContent=usd(interest);$('sEnd').textContent=usd(b);
  const g=Math.pow(1+r,T);let need=r===0?(G-B0)/T:(G-B0*g)*r/(g-1);need=Math.max(0,need);
  $('dl').innerHTML=need<=0?`You'll reach it in ${T} months without adding anything.`:`To finish in <strong>${T} months</strong>, deposit <b>${usd(Math.ceil(need))}</b> a month`+(d>0?` (${need>d?usd(Math.ceil(need-d))+' more':usd(Math.floor(d-need))+' less'} than now).`:'.');
  /* what-if: extra monthly savings */
  const ex=Math.max(0,+$('wiX').value||0);$('wiXv').textContent=usd(ex);
  let b2=B0,n2=0;series2=[B0];while(b2<G&&n2<600){b2=b2*(1+r)+d+ex;n2++;series2.push(b2)}
  const ok2=b2>=G;
  if(!reached&&ok2){$('wiOut').innerHTML=`<div><span>Current plan</span><b>Out of reach</b></div><div><span>With ${usd(ex)} more</span><b>${dur(n2)}</b></div><p class="wi-msg">That extra ${usd(ex)} a month makes your goal reachable.</p>`}
  else if(!reached){$('wiOut').innerHTML=`<p class="wi-msg">Try a bigger extra amount to make the goal reachable.</p>`}
  else{const saved=n-n2;$('wiOut').innerHTML=`<div><span>Current plan</span><b>${dur(n)}</b></div><div><span>With ${usd(ex)} more</span><b>${dur(n2)}</b></div><p class="wi-msg">${ex===0?'Slide to see how much faster extra savings gets you there.':saved>0?`Reach your goal <strong>${dur(saved)} earlier</strong>.`:'Less than a month faster. Try a bigger amount.'}</p>`}
  chart();
}
$('wiX').addEventListener('input',()=>{calc();WM.track.event('planner-whatif','Savings planner what-if used',{once:true})});
fields.forEach(f=>$(f).addEventListener('input',()=>{mark(-1);calc();WM.track.event('planner-used','Savings planner edited',{once:true})}));
const saved=st.get('fpov-plan');
if(Array.isArray(saved)&&saved.length===fields.length){fields.forEach((f,j)=>$(f).value=saved[j]);calc()}else fill(presets[0],0);

window.WM=Object.assign(window.WM||{},{$,usd,short,st,reduce,av,P,confetti,fvS,startRicher:start});
}
