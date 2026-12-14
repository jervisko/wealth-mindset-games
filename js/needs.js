/* ---------- Need or want? (with context) ---------- */
{
const {$,st,usd,confetti}=WM;
const R=(lo,hi,step=1)=>lo+step*Math.floor(Math.random()*((hi-lo)/step+1));
const m=n=>usd(n);
const pct=(a,b)=>Math.round(a/b*100)+'%';
const ROUND=10,BEST='wm-needs-best';
/* Each card: item, price, context, answer (N/W), why */
const T=[
 ()=>{const p=R(1000,1300,50),inc=R(3000,4500,250),sav=R(500,1500,100);return{i:'New phone',p,c:`You earn ${m(inc)} a month, have ${m(sav)} in savings, and your current phone works perfectly.`,a:'W',y:`It would cost ${p>sav?'more than all':pct(p,sav)+' of'} your savings for a phone you don't need yet. Wait, or save up for it separately.`}},
 ()=>({i:'Phone screen repair',p:R(150,220,10),c:'Your screen shattered and you can no longer take calls from your manager or clients.',a:'N',y:'You need a working phone for your job. Repairing it costs far less than replacing it.'}),
 ()=>{const p=R(700,1100,50);return{i:'Brake repair',p,c:'Your car is your only way to get to work, and the mechanic says the brakes are unsafe.',a:'N',y:'Safety plus your income depend on it. This is exactly what an emergency fund is for.'}},
 ()=>{const pay=R(550,750,25);return{i:'Brand-new SUV',p:R(42000,58000,1000),c:`Your 6-year-old car is paid off and runs fine. The new one would cost about ${m(pay)} a month for 6 years.`,a:'W',y:`Reliable transportation is the need, and you already have it. That payment adds up to about ${m(pay*72)}.`}},
 ()=>({i:'Gym membership',p:R(50,80,5),c:'You already work out at home and run outside, and you enjoy it.',a:'W',y:'Fitness matters, but you already have a free routine that works. The membership is a nice extra.'}),
 ()=>({i:'Prescription refill',p:R(25,60,5),c:'Your doctor prescribed it and you take it daily.',a:'N',y:'Health comes first. Ask your pharmacist about a generic version to save money.'}),
 ()=>{const p=R(90,160,10);return{i:'Weekly groceries',p,c:'Food for the week for you and your partner, mostly store brands.',a:'N',y:'Food is a core need, and cooking at home is one of the cheapest ways to eat well.'}},
 ()=>{const p=R(35,65,5);return{i:'Takeout dinner',p,c:'Your fridge is full of groceries, but you are tired and do not feel like cooking.',a:'W',y:`Totally human, but it's a want. Doing this twice a week costs about ${m(p*104)} a year.`}},
 ()=>({i:'Steel-toe work boots',p:R(110,170,10),c:'Your job requires them on site, and your current pair split open.',a:'N',y:'Required safety gear for your job is a need. It protects your income.'}),
 ()=>({i:'Designer sneakers',p:R(200,320,10),c:'You already own three pairs of shoes that fit and look good.',a:'W',y:'Shoes are a need. A fourth pair with a famous logo is a want.'}),
 ()=>({i:'Home internet',p:R(50,80,5),c:'You work from home full-time and your job requires a stable connection.',a:'N',y:'Your income depends on it, so it counts as a need. Shop around for a cheaper plan once a year.'}),
 ()=>{const p=R(12,20,1);return{i:'Third streaming service',p,c:'You already pay for two streaming services and rarely finish what you start.',a:'W',y:`Entertainment is a want. ${m(p)} a month is ${m(p*12)} a year for shows you may not watch.`}},
 ()=>{const p=R(150,250,10),sav=R(300,600,50);return{i:'Concert tickets',p,c:`Your favorite artist is in town. You have ${m(sav)} in savings and no other plans for it.`,a:'W',y:`Fun is allowed, but it is a want. It would use ${pct(p,sav)} of your savings, so decide on purpose.`}},
 ()=>({i:'Renters insurance',p:R(12,20,1),c:'Your lease requires it, and it covers everything you own if there is a fire or theft.',a:'N',y:'Required by your lease and cheap protection for all your stuff. Clear need.'}),
 ()=>({i:'Basic laptop',p:R(450,700,50),c:'Your old laptop died and all of your college classes and assignments are online.',a:'N',y:'You cannot do your classes without one. A basic model does the job.'}),
 ()=>({i:'High-end gaming laptop',p:R(2000,2800,100),c:'Your current laptop works fine for school and work. This one would run new games better.',a:'W',y:'A working laptop is the need, and you have one. The upgrade is for fun.'}),
 ()=>({i:'Winter coat',p:R(70,130,10),c:'You just moved to Chicago for a job and do not own a warm coat. Winter starts next month.',a:'N',y:'Staying warm and safe through a Chicago winter is a real need.'}),
 ()=>{const p=R(1500,2500,100);return{i:'Beach vacation',p,c:'You would put it on a credit card at 24% interest, and you have no savings.',a:'W',y:`Rest matters, but borrowing at 24% for a trip is risky. Paying ${m(p)} off slowly could cost hundreds in interest.`}},
 ()=>({i:'Childcare',p:R(900,1400,50),c:'You need someone to watch your toddler so you can keep working full-time.',a:'N',y:'It protects your income, which makes it a need, even though it hurts to pay.'}),
 ()=>{const d=R(5,7,1);return{i:'Coffee shop latte, every workday',p:d*22,c:`It is about ${m(d)} each, and your office has free coffee.`,a:'W',y:`That is about ${m(d*22*12)} a year when free coffee is available. Keep it as a treat, not a habit.`}},
 ()=>({i:'Dentist visit',p:R(180,300,10),c:'One of your teeth has been hurting for over a week.',a:'N',y:'Pain usually gets worse and more expensive if you wait. Go now.'}),
 ()=>{const up=R(300,500,25);return{i:'Bigger apartment',p:up,c:`Your current place fits you fine. The bigger one costs ${m(up)} more every month.`,a:'W',y:`Housing is a need, but you already have it. The upgrade costs ${m(up*12)} a year.`}},
 ()=>({i:'Minimum credit card payment',p:R(60,120,5),c:'It is due this week. Missing it means a late fee and a hit to your credit score.',a:'N',y:'Always pay at least the minimum. Missing it costs you fees and hurts your credit.'}),
 ()=>{const p=R(120,200,10),chk=R(250,400,25);return{i:'Birthday gift',p,c:`It is for your best friend. You have ${m(chk)} in checking until payday next week.`,a:'W',y:'Gifts are wants, and this would leave you short before payday. A thoughtful cheaper gift works too.'}},
 ()=>({i:'Rideshare to work',p:R(20,30,1),c:'You overslept. The bus would get you there 20 minutes late and costs $2.50.',a:'W',y:'Being on time has value, but it is a want here. Doing this often gets very expensive.'}),
 ()=>({i:'Monthly bus pass',p:R(60,100,5),c:'You do not own a car and take the bus to work every day.',a:'N',y:'Getting to work protects your income. The pass is cheaper than paying per ride.'}),
 ()=>({i:'Haircut before an interview',p:R(20,35,5),c:'You have a big job interview Thursday and your hair is overdue for a cut.',a:'N',y:'Looking presentable for an interview is worth a basic cut. Skip the fancy salon.'}),
 ()=>({i:'New video game',p:70,c:'It just came out. You have ten games you bought on sale and never played.',a:'W',y:'Entertainment is a want, and you already have plenty to play.'}),
 ()=>({i:'Water heater replacement',p:R(1000,1600,50),c:'Your water heater broke and you have no hot water at home.',a:'N',y:'Hot water at home is a basic need. Get a couple of quotes first.'}),
 ()=>({i:'Emergency vet visit',p:R(180,350,10),c:'Your dog has been sick and vomiting all day.',a:'N',y:'Your pet needs care now, and waiting can make it worse and pricier.'}),
 ()=>{const p=R(1200,1800,100),sav=R(800,1200,100);return{i:'Out-of-state wedding trip',p,c:`A college friend is getting married. You have ${m(sav)} in savings.`,a:'W',y:'It is meaningful, but it is a want, and it costs more than your savings. Sending a gift is okay.'}},
 ()=>({i:'Car insurance',p:R(110,180,10),c:'You drive to work every day.',a:'N',y:'It is legally required to drive. Compare quotes once a year to keep it lower.'}),
 ()=>{const debt=R(2500,4000,250);return{i:'Smartwatch',p:R(350,450,10),c:`You are still paying off ${m(debt)} on a credit card at 22% interest.`,a:'W',y:'A nice gadget is a want, and paying off 22% debt first saves you real money.'}},
 ()=>({i:'Furnace repair',p:R(300,600,50),c:'It is January and your heat stopped working.',a:'N',y:'Heat in winter is about safety. This is a need.'}),
 ()=>{const p=R(60,90,5);return{i:'Premium meal kits, weekly',p,c:'You enjoy cooking and already buy groceries every week.',a:'W',y:`Convenient but optional. Weekly, that is about ${m(p*52)} a year on top of groceries.`}},
 ()=>({i:'Work clothes for a new job',p:R(150,250,10),c:'You start an office job Monday and only own casual clothes.',a:'N',y:'You need basic work clothes. Buy a few pieces now and add more after your first paycheck.'})
];
let deck=[],cur=null,idx=0,right=0,streak=0,bstreak=0,res=[],misses=[],lock=false,playing=false,cardEl=null;
function bestTxt(){const b=st.get(BEST);$('bestL').textContent=b!=null?`Your best: ${b}/${ROUND}`:''}
bestTxt();
function shuffle(a){for(let j=a.length-1;j>0;j--){const x=Math.floor(Math.random()*(j+1));[a[j],a[x]]=[a[x],a[j]]}return a}
const UNIT={'Gym membership':'/mo','Home internet':'/mo','Third streaming service':'/mo','Renters insurance':'/mo','Childcare':'/mo','Coffee shop latte, every workday':'/mo','Bigger apartment':'more /mo','Monthly bus pass':'/mo','Car insurance':'/mo','Premium meal kits, weekly':'/wk'};
function cardHTML(c){return `<span class="stamp sN">NEED</span><span class="stamp sW">WANT</span><div class="nw-in"><div class="nw-item">${c.i}</div><div class="nw-price">${m(c.p)}${UNIT[c.i]?`<small> ${UNIT[c.i]}</small>`:''}</div><p class="nw-ctx">${c.c}</p></div>`}
function show(){
  cur=deck[idx];lock=false;
  $('nwNum').textContent=`${idx+1}/${ROUND}`;$('score').textContent=right;$('streak').textContent=streak;
  const s=$('stack');s.innerHTML='';
  if(idx+1<ROUND){const b=document.createElement('div');b.className='swc back';s.appendChild(b)}
  cardEl=document.createElement('div');cardEl.className='swc';cardEl.innerHTML=cardHTML(cur);s.appendChild(cardEl);bindDrag(cardEl);
  $('fb').hidden=true;$('picks').hidden=false;
}
function bindDrag(el){
  let sx=null,dx=0;
  el.addEventListener('pointerdown',e=>{if(lock)return;sx=e.clientX;dx=0;el.setPointerCapture(e.pointerId);el.style.transition='none'});
  el.addEventListener('pointermove',e=>{if(sx==null)return;dx=e.clientX-sx;el.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;
    el.querySelector('.sN').style.opacity=Math.max(0,-dx/90);el.querySelector('.sW').style.opacity=Math.max(0,dx/90)});
  const up=()=>{if(sx==null)return;sx=null;el.style.transition='transform .25s';
    if(dx<-80)pick('N');else if(dx>80)pick('W');else{el.style.transform='';el.querySelectorAll('.stamp').forEach(s=>s.style.opacity=0)}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}
function start(){
  deck=shuffle(T.slice()).slice(0,ROUND).map(f=>f());idx=0;right=0;streak=0;bstreak=0;res=[];misses=[];playing=true;
  $('startV').hidden=true;$('endV').hidden=true;$('playV').hidden=false;show();
  WM.track.event('needs-start','Need or want? started');
}
function pick(a){
  if(!playing||lock)return;lock=true;
  const ok=a===cur.a;
  cardEl.style.transition='transform .25s';cardEl.style.transform='';
  cardEl.querySelectorAll('.stamp').forEach(s=>s.style.opacity=0);cardEl.querySelector(a==='N'?'.sN':'.sW').style.opacity=1;
  cardEl.classList.add(ok?'ok':'no');
  if(ok){right++;streak++;bstreak=Math.max(bstreak,streak);if(streak===5)confetti(50)}else{streak=0;misses.push(cur)}
  res.push(ok?'ok':'bad');
  $('score').textContent=right;$('streak').textContent=streak;
  $('picks').hidden=true;
  const fb=$('fb');fb.hidden=false;
  fb.innerHTML=`<b class="${ok?'g':'r'}">${ok?'Correct':'Not quite'}: it's a ${cur.a==='N'?'need':'want'}.</b><p>${cur.y}</p><button class="btn big" id="nwNext">${idx+1<ROUND?'Next card':'See my score'}</button>`;
  $('nwNext').addEventListener('click',()=>{idx++;if(idx<ROUND)show();else end()});
  $('nwNext').focus({preventScroll:true});
}
function rank(n){return n>=10?'Budget boss':n>=8?'Money-smart':n>=6?'Getting there':'Your wallet needs a talk'}
function end(){
  playing=false;$('playV').hidden=true;$('endV').hidden=false;
  $('fScore').textContent=`${right}/${ROUND}`;$('fRank').textContent=rank(right);
  $('fStats').textContent=`Best streak ${bstreak}`;
  const prev=st.get(BEST);if(prev==null||right>prev){st.set(BEST,right);if(prev!=null){$('fStats').textContent+=' · new personal best!';confetti(160)}}
  if(right===ROUND)confetti(200);
  $('misses').innerHTML=misses.length?'<li class="mh">Worth a second look:</li>'+misses.map(c=>`<li><strong>${c.i} (${m(c.p)})</strong>: ${c.a==='N'?'need':'want'}. ${c.y}</li>`).join(''):'<li class="mh">No misses. Flawless.</li>';
  $('copyMsg').textContent='';bestTxt();
  WM.track.event('needs-finish','Need or want? finished');
}
$('startB').addEventListener('click',start);$('againB').addEventListener('click',start);
$('needB').addEventListener('click',()=>pick('N'));$('wantB').addEventListener('click',()=>pick('W'));
document.addEventListener('keydown',e=>{if(!playing||location.hash!=='#need-or-want')return;
  if(!lock&&e.key==='ArrowLeft'){e.preventDefault();pick('N')}
  if(!lock&&e.key==='ArrowRight'){e.preventDefault();pick('W')}
  if(lock&&(e.key==='Enter'||e.key===' ')&&document.activeElement!==$('nwNext')){e.preventDefault();$('nwNext').click()}});
$('copyB').addEventListener('click',()=>WM.share({title:'Need or want?',grid:res.slice(),big:`${right}/${ROUND}`,sub:'money choices right',tag:rank(right),av:'you',
  text:`I got ${right}/${ROUND} on Need or Want? ${WM.emoji(res)}\n${rank(right)}. Can you beat me?`,hash:'need-or-want'}));
window.__stopNeeds=()=>{playing=false;$('playV').hidden=true;$('endV').hidden=true;$('startV').hidden=false};
}
