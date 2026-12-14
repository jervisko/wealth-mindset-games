/* ---------- Life Simulator ---------- */
{
const {$,usd,short,st,reduce,av,P,confetti}=WM;
const R=Math.random;
const LIFE=[.72,.92,1.12],LIFE_N=['Frugal','Comfortable','Lavish'];
const RATES=[0,5,10,15,20,30];
const BKEY='wm-life-badges',BEST='wm-life-best';
const CHARS=[
 {id:'hs',n:'The High School Grad',av:'alex',age:18,salary:31000,cash:300,inv:0,cc:0,debts:[],rent:6000,home18:1,blurb:'18, just finished high school, living at home and working a $31K job. Work, trade school or college?',first:'hsPath'},
 {id:'grad',n:'The Graduate',av:'you',age:22,salary:48000,cash:1500,inv:0,cc:0,debts:[{k:'Student loans',bal:32000,rate:.06,pay:4300}],blurb:'22, fresh degree, $48K job and $32K in student loans.'},
 {id:'trade',n:'The Tradesperson',av:'marcus',age:20,salary:46000,cash:500,inv:0,cc:0,debts:[],blurb:'20, skipped college, $46K job and zero debt. Starts early.'},
 {id:'late',n:'The Late Starter',av:'pat',age:32,salary:72000,cash:2000,inv:6000,cc:15000,debts:[],blurb:'32, good $72K job, but $15K of credit card debt at 22%.'},
 {id:'heir',n:'The Heir',av:'cousin',age:25,salary:42000,cash:100000,inv:0,cc:0,debts:[],blurb:'25, just inherited $100K. Can you avoid blowing it?',lock:'millionaire',lockTxt:'Unlock by finishing a run with $1M'},
 {id:'doc',n:'The Doctor',av:'coworker',age:30,salary:210000,cash:3000,inv:0,cc:0,debts:[{k:'Med school loans',bal:260000,rate:.07,pay:32000}],blurb:'30, $210K salary, $260K in med school loans. High income, high temptation.',lock:3,lockTxt:'Unlock by earning any 3 badges'}
];
const BADGES=[
 ['millionaire','Millionaire','Finish with $1M or more'],
 ['multi','Multi-millionaire','Finish with $3M or more'],
 ['debtfree','Debt-free by 35','Clear every debt by age 35'],
 ['diamond','Diamond hands','Stay invested through a crash'],
 ['early','Early retiree','Retire before 60'],
 ['ultra','Freedom at 50','Retire before 50'],
 ['happyrich','Rich and happy','$1M+ with happiness 75+'],
 ['comeback','Comeback kid','Drop below -$20K, finish above $500K'],
 ['giver','Big heart','Help family or friends 3 times'],
 ['frugal','Frugal legend','Stay frugal all game and invest 20%+']
];
const getB=()=>st.get(BKEY)||{};
let s=null,ev=null,busy=false,phase=null,pend={};
const RUN='wm-life-run';
function save(){if(!s)return;st.set(RUN,{v:1,s:Object.assign({},s,{earn:[...s.earn]}),phase,evId:ev&&ev.id,pend})}
const clearRun=()=>{try{localStorage.removeItem(RUN)}catch(e){}};

/* ---------- money helpers ---------- */
const debtTot=x=>x.cc+x.debts.reduce((a,d)=>a+d.bal,0);
const nw=x=>x.cash+x.inv+(x.home?x.home.value-x.home.mort:0)-debtTot(x);
const takeHome=x=>x.retired?0:x.salary*.78+(x.f.hustle>0?x.salary*.09:0);
const housing=x=>x.home?(x.home.mort>0?x.home.pay:0)+x.home.value*.012:x.rent;
const extras=x=>(x.f.child>0?x.f.childAmt:0)+(x.f.parents>0?x.f.parentsAmt*12:0)+(x.f.ts?1200:0);
function costs(x,noC){
  if(x.retired)return x.retCost+extras(x);
  const th=takeHome(x),c=noC?0:x.salary*x.rate/100*.78,h=housing(x),e=extras(x);
  const sp=Math.max(x.salary*.18,(th-c-h-e)*LIFE[x.life]);
  return h+e+sp}
function pay(x,amt){const c=Math.min(x.cash,amt);x.cash-=c;x.cc+=amt-c}
function gauss(){let u=0;for(let j=0;j<6;j++)u+=R();return(u-3)/Math.sqrt(.5)}

function year(x){
  x.age++;
  let ret=x.f.rebound>0?(x.f.rebound--,.22):Math.max(-.12,Math.min(.32,.08+.13*gauss()));
  x.lastRet.push(ret);
  if(x.retired){
    const need=costs(x);x.retCost*=1.03;x.inv=x.inv*(1+ret);x.cash*=1.015;
    const w=Math.min(x.cash,need);x.cash-=w;x.inv-=need-w;if(x.inv<0){x.cc+=-x.inv;x.inv=0}
  }else{
    x.salary*=1+.02+R()*.025;
    if(!x.home)x.rent*=1.03;
    const th=takeHome(x),contrib=x.salary*x.rate/100,match=x.rate>=5?x.salary*.04:0;
    let dp=0;for(const d of x.debts){d.bal*=1+d.rate;if(d.defer)continue;const p=Math.min(d.bal,d.pay);d.bal-=p;dp+=p}
    x.debts=x.debts.filter(d=>d.bal>1);
    x.cc*=1.22;const ccp=Math.min(x.cc,Math.max(1800,x.cc*.3));x.cc-=ccp;
    const net=th-contrib*.78-costs(x)-dp-ccp;
    x.inv=x.inv*(1+ret)+contrib+match;x.totalIn+=contrib;
    x.cash=x.cash*1.015+net;
    if(x.cash<0){x.cc+=-x.cash;x.cash=0}
    if(x.cc>0&&x.cash>1000){const p=Math.min(x.cc,x.cash-1000);x.cc-=p;x.cash-=p}
    if(x.cc>x.salary*.6){if(x.life>0){x.life=0;x.notes.push('Your credit cards maxed out, so you had to cut back to a Frugal lifestyle.')}x.hb-=8;if(x.rate>0&&x.cc>x.salary*.8){x.rate=0;x.notes.push('You had to stop investing to deal with the debt.')}x.cc=Math.min(x.cc,x.salary*.9)}
    x.lastTH=th;
  }
  if(x.home){x.home.value*=1.035;if(x.home.mort>0)x.home.mort=Math.max(0,x.home.mort*1.065-x.home.pay)}
  if(x.f.train>0){x.f.train--;if(!x.f.train){x.salary=x.f.trainSal;x.debts.forEach(d=>d.defer=false);x.notes.push(`Training done! New salary: ${usd(x.salary)}`)}}
  if(x.f.atHome&&x.age>=21&&!x.f.train){x.f.atHome=0;x.rent=x.salary*.24;x.notes.push('You moved out into your own place.')}
  if(x.f.friendBack){x.cash+=5000;x.f.friendBack=0;x.notes.push('Your friend actually paid you back $5,000!')}
  for(const k of ['hustle','child','parents'])if(x.f[k]>0)x.f[k]--;
  const life=[56,70,80][x.life];
  let tgt=life-x.rate*.35+(x.cash>=costs(x)/2?6:x.cash<1500?-6:0)-Math.min(18,x.cc/2500)+(x.home?5:0)+(x.retired?12:0)+(x.f.hustle>0?-4:0);
  x.happy+=(tgt+x.hb-x.happy)*.35;x.hb*=.55;x.happy=Math.max(5,Math.min(100,x.happy));
  if(x.life>0)x.f.notFrugal=1;
  const v=nw(x);x.minNW=Math.min(x.minNW,v);x.maxDebt=Math.max(x.maxDebt,debtTot(x));
  if(debtTot(x)>500)x.f.hadDebt=1;
  if(x.age<=35&&x.f.hadDebt&&debtTot(x)<1)x.earn.add('debtfree');
  x.hist.push({a:x.age,v});
}

/* ---------- events ---------- */
const E=[
 {id:'car',max:2,when:x=>x.age<60,t:'Your car just died',d:()=>'The mechanic says it is not worth fixing. You need wheels to get to work.',c:[
  {l:'Brand-new truck',s:'$58K, about $950 a month for 6 years',f:x=>{pay(x,6000);x.debts.push({k:'Truck loan',bal:52000,rate:.07,pay:11400});x.hb+=10;x.tags.spend+=2;return'It smells amazing. That payment will follow you for 6 years.'}},
  {l:'Reliable used car',s:'$16K, small loan',f:x=>{pay(x,4000);x.debts.push({k:'Car loan',bal:12000,rate:.07,pay:3600});x.hb+=3;x.tags.save+=1;return'Smart. Smaller payment, same destination.'}},
  {l:'Cheap car, paid in cash',s:'$5K',f:x=>{pay(x,5000);x.hb-=4;x.tags.save+=2;return'Not pretty, but no payment at all.'}}]},
 {id:'raise',when:x=>!x.retired,t:'Two job offers on the table',d:()=>'Your boss offers a 10% raise to stay. A competitor offers 25% more, but it is a brand-new company.',c:[
  {l:'Take the raise and stay',s:'+10%, safe',f:x=>{x.salary*=1.1;x.tags.safe+=1;return'Steady and secure. +10% pay.'}},
  {l:'Jump to the new company',s:'+25%, risky',f:x=>{x.tags.risk+=1;if(R()<.7){x.salary*=1.25;x.hb+=4;return'Great move. The new job pays 25% more and you like it.'}x.salary*=1.05;x.hb-=10;return'The new company is chaos. They cut the offer to +5% after you joined.'}},
  {l:'Negotiate harder',s:'Could go either way',f:x=>{if(R()<.5){x.salary*=1.18;return'They blinked. +18% pay!'}x.salary*=1.06;x.hb-=3;return'They held firm. You settle for +6%.'}}]},
 {id:'friend',when:x=>x.age<60,t:'Your best friend needs $5,000',d:()=>'They promise to pay you back "soon."',c:[
  {l:'Lend it',s:'$5,000',f:x=>{pay(x,5000);x.tags.gen+=1;if(R()<.4)x.f.friendBack=1;return'You lent the money. Will you see it again?'}},
  {l:'Give $500, no strings',s:'$500',f:x=>{pay(x,500);x.hb+=3;x.tags.gen+=1;return'A gift, not a loan. No awkward dinners later.'}},
  {l:'Say no',s:'$0',f:x=>{x.hb-=6;x.tags.save+=1;return'Your money is safe. The friendship is a little weird for a while.'}}]},
 {id:'wedding',when:x=>x.age>=25&&x.age<=42,t:'You are getting married!',d:()=>'Congratulations. Now, how big is the party?',c:[
  {l:'Dream wedding',s:'$45,000',f:x=>{pay(x,45000);x.hb+=14;x.tags.spend+=2;return'An unforgettable day. And an unforgettable bill.'}},
  {l:'Small wedding',s:'$12,000',f:x=>{pay(x,12000);x.hb+=10;return'Close friends, great food, no regrets.'}},
  {l:'Courthouse and a great trip',s:'$4,000',f:x=>{pay(x,4000);x.hb+=9;x.tags.save+=1;return'Married on a Tuesday, beach by Friday.'}}]},
 {id:'house',when:x=>!x.home&&x.age>=26&&x.age<=55,t:'Time to buy a home?',d:x=>`Rent is now ${usd(x.rent/12)} a month. You have ${usd(x.cash)} in cash.`,c:[
  {l:'Big house',s:'$560K, needs $56K down',need:x=>x.cash>=56000,f:x=>{x.cash-=56000;x.home={value:560000,mort:504000,pay:504000*.0766};x.rent=0;x.hb+=10;x.tags.spend+=2;return'Welcome home. Your mortgage is about '+usd(504000*.0766/12)+' a month.'}},
  {l:'Starter home',s:'$320K, needs $32K down',need:x=>x.cash>=32000,f:x=>{x.cash-=32000;x.home={value:320000,mort:288000,pay:288000*.0766};x.rent=0;x.hb+=6;x.tags.save+=1;return'A solid starter home. You are building equity now.'}},
  {l:'Starter home, 3.5% down',s:'$320K, needs $11K down',need:x=>x.cash>=11200,f:x=>{x.cash-=11200;x.home={value:320000,mort:308800,pay:308800*.0766*1.08};x.rent=0;x.hb+=6;x.tags.risk+=1;return'You are in, but with a bigger loan and mortgage insurance.'}},
  {l:'Keep renting and invest',s:'Stay flexible',f:x=>{x.tags.save+=1;return'Renting is not throwing money away if you invest the difference.'}}]},
 {id:'crash',max:2,w:x=>x.inv>50000?2:1,when:x=>x.inv>15000,t:'The stock market just crashed 30%',d:x=>`Your investments just dropped from ${usd(x.inv)} to ${usd(x.inv*.7)}. Everyone on the news is panicking.`,c:[
  {l:'Sell everything now',s:'Stop the bleeding',f:x=>{x.inv*=.7;x.cash+=x.inv;x.inv=0;x.tags.safe+=3;x.hb-=4;x.f.sold=1;return'You locked in the loss. Markets historically recover, but your money is now sitting in cash.'}},
  {l:'Hold and keep investing',s:'Ride it out',f:x=>{x.inv*=.7;x.f.rebound=2;x.earn.add('diamond');x.tags.save+=1;x.hb-=3;return'Scary, but you stayed the course. Watch what happens next.'}},
  {l:'Buy more while it is on sale',s:'Invest half your cash',f:x=>{x.inv*=.7;const a=x.cash*.5;x.cash-=a;x.inv+=a;x.f.rebound=2;x.earn.add('diamond');x.tags.risk+=1;return`You bought ${usd(a)} of stocks at a 30% discount.`}}]},
 {id:'layoff',when:x=>!x.retired&&x.age<60&&x.age>=24,t:'You got laid off',d:x=>x.cash>=costs(x)/2?'Good news: your emergency fund can cover about 6 months.':'You have less than 6 months of savings. Anything you cannot cover goes on a credit card at 22%.',c:[
  {l:'Take the first offer',s:'Back to work fast, 10% less pay',f:x=>{pay(x,costs(x)*.15);x.salary*=.9;x.hb-=6;x.tags.safe+=1;return'Back to work in 2 months, at a lower salary.'}},
  {l:'Hold out for a better job',s:'Takes 6 months, pays 8% more',f:x=>{pay(x,costs(x)*.5);x.salary*=1.08;x.hb-=10;x.tags.risk+=1;return x.cash>0?'Six tough months, but the new job pays more.':'You found a better job, but the gap went on your credit card.'}}]},
 {id:'crypto',when:x=>x.cash+x.inv>3000,t:'A coworker swears this coin will 10x',d:()=>'He bought a new car with his gains. He will not stop talking about it.',c:[
  {l:'Go big: $15K',s:'From cash, then investments',f:x=>{const a=Math.min(15000,x.cash+x.inv);const c=Math.min(x.cash,a);x.cash-=c;x.inv-=a-c;x.tags.risk+=3;if(R()<.25){x.inv+=a*5;x.hb+=8;return`It mooned! Your ${usd(a)} became ${usd(a*5)}.`}x.inv+=a*.15;x.hb-=8;return`It crashed 85%. Your ${usd(a)} is now ${usd(a*.15)}.`}},
  {l:'Fun money: $1K',s:'Small bet',f:x=>{pay(x,1000);x.tags.risk+=1;if(R()<.25){x.inv+=5000;return'Nice, $1K became $5K.'}x.inv+=150;return'It tanked. Good thing it was only $1K.'}},
  {l:'Skip it',s:'Stick to the plan',f:x=>{x.tags.safe+=1;return'You keep your money in boring index funds. Boring is fine.'}}]},
 {id:'hustle',when:x=>!x.retired&&x.age<55,t:'Start a side hustle?',d:()=>'You could freelance on weekends for extra money.',c:[
  {l:'Start it',s:'More money, less free time',f:x=>{x.f.hustle=9;x.hb-=3;x.tags.save+=1;return'Weekends are busier, but money is coming in.'}},
  {l:'Protect your free time',s:'Rest matters',f:x=>{x.hb+=3;return'You keep your weekends. Happiness up.'}}]},
 {id:'vacation',max:2,when:x=>x.age<64,t:'Vacation time',d:()=>'You have earned a break. How do you spend it?',c:[
  {l:'Luxury trip to Europe',s:'$14,000',f:x=>{pay(x,14000);x.hb+=10;x.tags.spend+=1;return'Five-star hotels and memories for life.'}},
  {l:'Road trip',s:'$2,500',f:x=>{pay(x,2500);x.hb+=7;return'Great playlist, great views, small bill.'}},
  {l:'Staycation',s:'$300',f:x=>{pay(x,300);x.hb+=2;x.tags.save+=1;return'Netflix, takeout and naps.'}}]},
 {id:'baby',when:x=>x.age>=26&&x.age<=42,t:'You are having a baby!',d:()=>'Childcare is about to become one of your biggest bills.',c:[
  {l:'Full-time daycare',s:'About $15K a year for 5 years',f:x=>{x.f.child=5;x.f.childAmt=15000;x.hb+=10;return'Welcome to parenthood. Daycare is now a big line in your budget.'}},
  {l:'One parent cuts hours',s:'Income drops 15%',f:x=>{x.salary*=.85;x.hb+=12;return'More time at home, less money coming in.'}},
  {l:'Grandparents help out',s:'About $6K a year',f:x=>{x.f.child=5;x.f.childAmt=6000;x.hb+=10;return'Grandma is thrilled. Your budget is too.'}}]},
 {id:'school',when:x=>!x.retired&&x.age<45,t:'Go back to school?',d:()=>'A new qualification could unlock a better career.',c:[
  {l:'Full degree',s:'$40K loan, about +30% pay',f:x=>{x.debts.push({k:'School loan',bal:40000,rate:.065,pay:5400});x.salary*=1.3;x.hb-=3;x.tags.risk+=1;return'Two tough years, but your earning power jumped.'}},
  {l:'Online certificate',s:'$4K, about +10% pay',f:x=>{pay(x,4000);x.salary*=1.1;x.tags.save+=1;return'Cheap, fast, and it paid off.'}},
  {l:'Not now',s:'',f:x=>'You stay on your current path.'}]},
 {id:'parents',when:x=>x.age>=40,t:'Your parents need help',d:()=>'Their savings ran short. They asked if you can help each month.',c:[
  {l:'Help with $500 a month',s:'For several years',f:x=>{x.f.parents=9;x.f.parentsAmt=500;x.tags.gen+=2;x.hb+=5;return'They are relieved. You feel good about it.'}},
  {l:'Help with $150 a month',s:'What you can afford',f:x=>{x.f.parents=9;x.f.parentsAmt=150;x.tags.gen+=1;x.hb+=2;return'A little help goes a long way.'}},
  {l:'Not right now',s:'',f:x=>{x.hb-=8;return'It weighs on you.'}}]},
 {id:'match',when:x=>!x.retired&&x.rate<5,t:'HR: you are missing free money',d:()=>'Your employer matches 4% of your pay if you invest at least 5%. You are not getting it.',c:[
  {l:'Invest 5% and get the match',s:'Free 4% of salary',f:x=>{x.rate=5;x.tags.save+=1;return'Done. Your employer now adds 4% of your pay to your investments every year.'}},
  {l:'Ignore it',s:'',f:x=>{x.tags.spend+=1;return'You leave the free money on the table.'}}]},
 {id:'inherit',when:x=>x.age>=35,t:'Your aunt left you $30,000',d:()=>'She always said you were her favorite.',c:[
  {l:'Invest all of it',s:'',f:x=>{x.inv+=30000;x.tags.save+=1;return'$30K is now working for you.'}},
  {l:'Pay off debt first',s:'Then save the rest',f:x=>{let a=30000;const c=Math.min(a,x.cc);x.cc-=c;a-=c;for(const d of x.debts.sort((p,q)=>q.rate-p.rate)){const p=Math.min(a,d.bal);d.bal-=p;a-=p}x.debts=x.debts.filter(d=>d.bal>1);x.cash+=a;x.tags.save+=1;return a<30000?'Debt crushed. The rest went to savings.':'You had no debt, so it all went to savings.'}},
  {l:'Buy a boat',s:'YOLO',f:x=>{x.hb+=8;x.tags.spend+=2;return'Weekends on the lake. The boat loses value every year.'}}]},
 {id:'creep',when:x=>!x.retired&&x.age>=28&&x.life<2,t:'Everyone around you is upgrading',d:()=>'New apartments, new cars, fancy dinners. You could afford nicer things now too.',c:[
  {l:'Upgrade my lifestyle',s:'Spend more every month',f:x=>{x.life++;x.hb+=6;x.tags.spend+=2;return`Lifestyle upgraded to ${LIFE_N[x.life]}.`}},
  {l:'Stay the same, invest more',s:'+5% investing',f:x=>{x.rate=Math.min(30,x.rate+5);x.tags.save+=2;return`You now invest ${x.rate}% of your pay.`}}]},
 {id:'medical',when:x=>x.age>=25,t:'Surprise $6,000 medical bill',d:x=>x.cash>=6000?'You have the cash. Ouch, though.':'You do not have $6,000 in cash.',c:[
  {l:'Pay it from savings',s:'',f:x=>{pay(x,6000);return x.cc>0?'Part of it went on a credit card.':'Paid. This is exactly what an emergency fund is for.'}},
  {l:'Set up a payment plan',s:'0% interest, $100 a month',f:x=>{x.debts.push({k:'Medical bill',bal:6000,rate:0,pay:1200});return'Smart. A 0% payment plan beats a credit card.'}}]},
 {id:'timeshare',when:x=>x.age>=30,t:'Free vacation, one catch',d:()=>'You just have to sit through a 90-minute timeshare presentation.',c:[
  {l:'Buy the timeshare',s:'$22K plus yearly fees',f:x=>{x.debts.push({k:'Timeshare',bal:22000,rate:.12,pay:4000});x.f.ts=1;x.hb+=3;x.tags.spend+=2;return'You own one week a year, plus $1,200 in fees forever.'}},
  {l:'Take the trip, walk away',s:'',f:x=>{x.hb+=4;x.tags.save+=1;return'Free trip. Zero regrets.'}}]},
 {id:'promo',when:x=>!x.retired&&x.age>=30&&x.age<=55,t:'Promotion, but you have to move',d:()=>'The job pays 30% more, but it is in a much more expensive city.',c:[
  {l:'Take it',s:'+30% pay, higher costs',f:x=>{x.salary*=1.3;if(!x.home)x.rent*=1.45;x.hb+=2;x.tags.risk+=1;return'Bigger title, bigger paycheck, bigger rent.'}},
  {l:'Stay where life is cheaper',s:'',f:x=>{x.hb+=3;x.tags.safe+=1;return'You keep your low costs and your friends nearby.'}}]},
 {id:'payoff',when:x=>debtTot(x)>8000&&x.cash>8000,t:'Pay off debt or invest?',d:x=>`You have ${usd(x.cash)} in cash and ${usd(debtTot(x))} in debt.`,c:[
  {l:'Wipe out the debt',s:'Highest interest first',f:x=>{let a=x.cash;const c=Math.min(a,x.cc);x.cc-=c;a-=c;for(const d of x.debts.sort((p,q)=>q.rate-p.rate)){const p=Math.min(a,d.bal);d.bal-=p;a-=p}x.debts=x.debts.filter(d=>d.bal>1);x.cash=a;x.tags.save+=1;x.hb+=5;return debtTot(x)<1?'Debt-free! That feels amazing.':'Big chunk of debt gone.'}},
  {l:'Keep the cash, invest half',s:'',f:x=>{const a=x.cash*.5;x.cash-=a;x.inv+=a;x.tags.risk+=1;return`${usd(a)} invested. The debt stays.`}}]}
];

function pickEvent(){
  const el=E.filter(e=>(s.used[e.id]||0)<(e.max||1)&&e.when(s));
  if(!el.length)return null;
  const ws=el.map(e=>e.w?e.w(s):1),tot=ws.reduce((a,b)=>a+b,0);let r=R()*tot;
  for(let j=0;j<el.length;j++){r-=ws[j];if(r<=0)return el[j]}return el[el.length-1];
}
const fiEvent={id:'fi',t:'You could retire right now',d:x=>`Your savings could cover your living costs forever (the 4% rule). You are only ${x.age}.`,c:[
  {l:`Retire now`,s:'Live off your investments',f:x=>{x.retCost=costs(x,true)-extras(x);x.retired=true;x.retAge=x.age;x.hb+=15;return`You retired at ${x.age}. Every day is Saturday.`}},
  {l:'Keep working',s:'Build an even bigger cushion',f:x=>{x.f.fiDeclined=1;return'You keep going. Your future self will be even richer.'}}]};

const FIRST={hsPath:{id:'hsPath',t:'You just finished high school. What now?',d:()=>'This one decision shapes the next 40+ years. There is no single right answer.',c:[
  {l:'Keep working full-time',s:'$31K now, raises over time, no debt',f:x=>{x.tags.safe+=1;return'You start earning right away. Every year you invest now counts double later.'}},
  {l:'Trade school',s:'$15K loan, 2 years as an apprentice, then about $52K',f:x=>{x.debts.push({k:'Trade school loan',bal:15000,rate:.05,pay:2400,defer:true});x.salary=24000;x.f.train=2;x.f.trainSal=52000;x.tags.save+=1;return'Two years of apprentice pay, then a skilled trade. Loan payments start when you finish.'}},
  {l:'Four-year college',s:'$45K in loans, part-time pay, then about $60K',f:x=>{x.debts.push({k:'Student loans',bal:45000,rate:.06,pay:6800,defer:true});x.salary=14000;x.f.train=4;x.f.trainSal=60000;x.tags.risk+=1;return'Four years of classes and a part-time job. Loan payments start after you graduate.'}}]}};

/* ---------- render ---------- */
const root=$('lifeRoot');
function avKey(){const ch=CHARS.find(c=>c.id===s.ch);if(s.age<50)return ch.av;const k='_old_'+ch.av;if(!P[k])P[k]=Object.assign({},P[ch.av],{hair:s.age>=58?'#d4d4d4':'#9a9a9a'});return k}
const mood=()=>s.happy>=68?'happy':s.happy<42?'sad':'ok';

function select(){
  const b=getB(),nb=Object.keys(b).length,best=st.get(BEST)||{};
  const run=st.get(RUN),ok=run&&run.v===1&&run.s&&run.s.age<65&&CHARS.some(c=>c.id===run.s.ch);
  const rc=ok?CHARS.find(c=>c.id===run.s.ch):null;
  root.innerHTML=`<div class="lsel">${ok?`<div class="lresume">${av(rc.av,'happy')}<div><span class="lck">Saved game</span><b>${run.s.name}, age ${run.s.age}</b><span>Net worth ${usd(nw(run.s))}</span></div><button class="btn big" id="lCont">Continue my life</button></div>`:''}
  <h3>${ok?'Or start a new life':'Choose your life'}</h3><p>${ok?'Starting a new life replaces your saved game.':'Every run is different. Make choices from your first job to 65 and see where you end up.'}</p>
  <div class="lchars">${CHARS.map(c=>{const locked=c.lock&&(typeof c.lock==='number'?nb<c.lock:!b[c.lock]);
    return `<button class="lchar${locked?' locked':''}" data-id="${c.id}" ${locked?'disabled':''}>${av(c.av,locked?'ok':'happy')}<b>${c.n}</b><span>${locked?c.lockTxt:c.blurb}</span>${best[c.id]!=null&&!locked?`<em>Best: ${short(best[c.id])}</em>`:''}${locked?'<i class="lk">Locked</i>':''}</button>`}).join('')}</div>
  ${badgeGrid(b)}</div>`;
  root.querySelectorAll('.lchar:not(.locked)').forEach(el=>el.addEventListener('click',()=>begin(el.dataset.id)));
  if(ok)$('lCont').addEventListener('click',()=>resume(run));
}
function findEv(id){return E.find(e=>e.id===id)||FIRST[id]||(id==='fi'?fiEvent:null)}
function resume(run){
  WM.track.event('life-resume','Life Simulator resumed from save');
  s=run.s;s.earn=new Set(s.earn||[]);s.notes=s.notes||[];s.lastRet=s.lastRet||[];
  shownNW=null;play();
  if(run.phase==='ff'&&run.pend&&run.pend.label){ev=findEv(run.evId);phase='ff';pend=run.pend;ffCard(pend.label,pend.msg,pend.yrs)}
  else if(run.phase==='next'){phase='next';pend=run.pend||{};nextCard(pend.chips||'')}
  else{const e=findEv(run.evId);s.turn=Math.max(0,(s.turn||1)-1);nextEvent(e||undefined)}
  root.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
}
function badgeGrid(b,fresh=new Set()){
  const n=Object.keys(b).length;
  return `<div class="lbadges"><h4>Badges <span>${n}/${BADGES.length}</span></h4><div class="lbg">${BADGES.map(([id,t,d])=>`<div class="lb${b[id]?' on':''}${fresh.has(id)?' new':''}"><i>${b[id]?'★':'?'}</i><b>${t}</b><span>${d}</span></div>`).join('')}</div></div>`;
}
function begin(id){
  const c=CHARS.find(x=>x.id===id);
  WM.track.event('life-start/'+id,'Life Simulator started: '+c.n);
  s={ch:id,name:c.n,age:c.age,start:c.age,salary:c.salary,cash:c.cash,inv:c.inv,cc:c.cc,debts:c.debts.map(d=>Object.assign({},d)),rent:c.rent||c.salary*.22,home:null,life:1,rate:id==='trade'?5:0,happy:62,hb:0,
    tags:{save:0,spend:0,risk:0,safe:0,gen:0},f:{},used:{},earn:new Set(),hist:[],notes:[],lastRet:[],minNW:0,maxDebt:0,totalIn:0,retired:false,retAge:null,lastTH:c.salary*.78,turn:0,crashes:0};
  s.minNW=nw(s);s.maxDebt=debtTot(s);if(debtTot(s)>0)s.f.hadDebt=1;s.hist.push({a:s.age,v:nw(s)});
  if(c.home18)s.f.atHome=1;
  play();nextEvent(c.first&&FIRST[c.first]);
}
function play(){
  root.innerHTML=`<div class="lgame">
    <div class="lhud">
      <div class="lwho"><div id="lAv"></div><div><b id="lName"></b><span id="lAge"></span></div></div>
      <div class="lnw"><span>Net worth</span><b id="lNW"></b></div>
    </div>
    <div class="ltl"><div id="lTl"></div></div>
    ${tipsSeen()?'':`<div class="ltips" id="lTips"><b>How to play</b><ol><li>Each card is a life event. Pick what you would do.</li><li>Then set how much you invest and how you want to live.</li><li>Fast-forward 3 years and watch your net worth. Can you reach $1M by 65?</li></ol><button class="btn" id="lTipsOk">Got it</button></div>`}
    <div class="lcard" id="lCard"></div>
    <div class="lplan" id="lPlan" hidden>
      <div class="lplan-new" id="lPlanNew" hidden>New: set your money plan. You can change it any time.</div>
      <div><span class="lpl">Invest from each paycheck</span><div class="seg" id="lRate">${RATES.map(r=>`<button data-r="${r}">${r}%</button>`).join('')}</div></div>
      <div><span class="lpl">Lifestyle</span><div class="seg" id="lLife">${LIFE_N.map((n,j)=>`<button data-l="${j}">${n}</button>`).join('')}</div></div>
      <p class="lhint" id="lHint"></p>
    </div>
    <div class="lact" id="lAct"></div>
    <div class="lmoney"><span class="lpl">Your money</span>
    <div class="lstats" id="lStats"></div>
    <div class="lhap"><span>Happiness</span><div class="lbar"><i id="lHap"></i></div><b id="lHapN"></b></div>
    <svg class="lchart" id="lChart" role="img" aria-label="Your net worth over time"></svg>
    </div>
  </div>`;
  if($('lTipsOk'))$('lTipsOk').addEventListener('click',()=>{try{localStorage.setItem('wm-life-tips','1')}catch(e){}$('lTips').remove()});
  $('lRate').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||s.retired)return;s.rate=+b.dataset.r;hud();save()});
  $('lLife').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;s.life=+b.dataset.l;hud();save()});
  new ResizeObserver(chart).observe($('lChart'));
  hud();showPlan(false);
}
function tipsSeen(){try{return localStorage.getItem('wm-life-tips')==='1'}catch(e){return true}}
function showPlan(first){const p=$('lPlan');if(!p)return;if(!s.f.planShown&&!first)return;p.hidden=false;
  if(first&&!s.f.planShown){s.f.planShown=1;$('lPlanNew').hidden=false;p.classList.add('flash')}}
let shownNW=null;
function hud(anim){
  const v=nw(s);
  $('lAv').innerHTML=av(avKey(),mood());$('lName').textContent=s.name;$('lAge').textContent=s.retired?`Age ${s.age} · Retired`:`Age ${s.age}`;
  const el=$('lNW');el.classList.toggle('neg',v<0);
  if(anim&&!reduce&&shownNW!=null){const a=shownNW,t0=performance.now();const tk=t=>{const p=Math.min(1,(t-t0)/600);el.textContent=usd(a+(v-a)*p);if(p<1)requestAnimationFrame(tk)};requestAnimationFrame(tk)}else el.textContent=usd(v);
  shownNW=v;
  const tot=65-s.start;$('lTl').style.width=Math.min(100,(s.age-s.start)/tot*100)+'%';
  const dt=debtTot(s);
  $('lStats').innerHTML=[['Salary',s.retired?'Retired':usd(s.salary)],['Cash',usd(s.cash)],['Investments',usd(s.inv)],s.home?['Home equity',usd(s.home.value-s.home.mort)]:['Rent',usd(s.rent/12)+'/mo'],['Debt',usd(dt),dt>0?'bad':'']].map(([k,val,c])=>`<div class="${c||''}"><span>${k}</span><b>${val}</b></div>`).join('');
  $('lHap').style.width=s.happy+'%';$('lHap').style.background=s.happy>=68?'#2bb673':s.happy<42?'#d62828':'#f2b134';$('lHapN').textContent=Math.round(s.happy);
  document.querySelectorAll('#lRate button').forEach(b=>{b.classList.toggle('on',+b.dataset.r===s.rate);b.disabled=s.retired});
  document.querySelectorAll('#lLife button').forEach(b=>b.classList.toggle('on',+b.dataset.l===s.life));
  const th=takeHome(s),left=th-s.salary*s.rate/100*.78-costs(s)-s.debts.reduce((a,d)=>a+Math.min(d.bal,d.pay),0)-(s.cc>0?Math.max(1800,s.cc*.3):0);
  $('lHint').innerHTML=s.retired?`Living off investments: about ${usd(costs(s)/12)} a month.`:`Investing ${usd(s.salary*s.rate/1200)}/mo${s.rate>=5?' + employer match':''} · ${left>=0?`about <b>${usd(left/12)}/mo</b> left over`:`<b class="bad">${usd(-left/12)}/mo short</b>, goes on credit card`}`;
  chart();
}
function chart(){
  const svg=$('lChart');if(!svg||!s)return;const W0=svg.clientWidth||600,H0=150,pl=8,pr=58,pt=12,pb=20;
  const xs=s.start,xe=65,vals=s.hist.map(h=>h.v),mx=Math.max(1000,...vals)*1.1,mn=Math.min(0,...vals)*1.1;
  const X=a=>pl+(W0-pl-pr)*(a-xs)/(xe-xs),Y=v=>H0-pb-(H0-pt-pb)*(v-mn)/(mx-mn);
  svg.setAttribute('viewBox',`0 0 ${W0} ${H0}`);
  const pts=s.hist.map(h=>`${X(h.a).toFixed(1)},${Y(h.v).toFixed(1)}`).join(' ');
  const last=s.hist[s.hist.length-1];
  const top=Math.max(...vals)>0&&Y(0)-Y(mx/1.1)>16;const bot=mn<0&&Y(mn/1.1)-Y(0)>16;
  svg.innerHTML=`<line x1="${pl}" x2="${W0-pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="#e2c497"/>${top?`<text x="${W0-pr+6}" y="${Y(mx/1.1)+4}" font-size="11" fill="#9a6a3a">${short(mx/1.1)}</text>`:""}${bot?`<text x="${W0-pr+6}" y="${Y(mn/1.1)+4}" font-size="11" fill="#d62828">-${short(-mn/1.1)}</text>`:""}<text x="${W0-pr+6}" y="${Y(0)+4}" font-size="11" fill="#9a6a3a">$0</text>
   ${s.retAge?`<line x1="${X(s.retAge)}" x2="${X(s.retAge)}" y1="${pt}" y2="${H0-pb}" stroke="#2bb673" stroke-dasharray="4 4"/><text x="${X(s.retAge)+4}" y="${pt+10}" font-size="11" font-weight="700" fill="#2b7a5b">Retired</text>`:''}
   <polyline points="${pts}" fill="none" stroke="${last.v>=0?'#2bb673':'#d62828'}" stroke-width="3.5" stroke-linejoin="round"/>
   <circle cx="${X(last.a)}" cy="${Y(last.v)}" r="6" fill="#fff" stroke="${last.v>=0?'#2bb673':'#d62828'}" stroke-width="3"/>
   <text x="${pl}" y="${H0-4}" font-size="11" fill="#9a6a3a">Age ${xs}</text><text x="${W0-pr}" y="${H0-4}" font-size="11" fill="#9a6a3a" text-anchor="end">65</text>`;
}
function nextEvent(forced){
  if($('lAct'))$('lAct').innerHTML='';
  if(s.age>=65){finish();return}
  let e=forced&&forced.c?forced:null;
  const fi=!s.retired&&!s.f.fiDeclined&&s.age<62&&(s.inv+s.cash)*.04>=costs(s,true)&&debtTot(s)<1;
  if(e);else if(fi)e=fiEvent;else if(s.retired)e={id:'quiet',t:'Retired life',d:()=>'Travel, family, hobbies. Your investments are paying the bills.',c:[{l:'Enjoy the next few years',s:'',f:x=>{x.hb+=4;return'Life is good.'}}]};
  else e=pickEvent()||{id:'quiet',t:'A quiet few years',d:()=>'Nothing dramatic happened. Check your plan above: how much are you investing?',c:[{l:'Keep going',s:'',f:()=>'Steady progress.'}]};
  ev=e;s.turn++;
  const card=$('lCard');card.classList.remove('flip');void card.offsetWidth;card.classList.add('flip');
  card.innerHTML=`<div class="lck">Age ${s.age} · Life event</div><h3>${e.t}</h3><p>${e.d(s)}</p><div class="lch">${e.c.map((c,j)=>{const ok=!c.need||c.need(s);return `<button data-j="${j}" ${ok?'':'disabled'}><b>${c.l}</b>${c.s?`<span>${c.s}</span>`:''}${ok?'':'<em>Not enough cash</em>'}</button>`}).join('')}</div>`;
  card.querySelectorAll('.lch button').forEach(b=>b.addEventListener('click',()=>choose(+b.dataset.j)));
  phase='event';pend={};save();
}
function choose(j){
  if(busy)return;busy=true;
  if($('lTips')){try{localStorage.setItem('wm-life-tips','1')}catch(e){}$('lTips').remove()}
  const c=ev.c[j],msg=c.f(s);s.used[ev.id]=(s.used[ev.id]||0)+1;if(ev.id==='crash')s.crashes++;
  showPlan(true);hud(true);
  const yrs=Math.min(3,65-s.age);
  busy=false;phase='ff';pend={label:c.l,msg,yrs};save();
  ffCard(c.l,msg,yrs);
}
function ffCard(label,msg,yrs){
  $('lCard').innerHTML=`<div class="lck">You chose: ${label}</div><p class="lres">${msg}</p>${s.f.planShown&&!s.retired?'<p class="lnext-hint">Check your money plan below, then fast-forward.</p>':''}`;
  $('lAct').innerHTML=`<button class="btn big" id="lFF">${yrs>0?`Fast-forward ${yrs} year${yrs>1?'s':''} ▶`:'See how your life turned out'}</button>`;
  $('lFF').addEventListener('click',()=>advance(yrs));
}
function nextCard(chips){
  if($('lAct'))$('lAct').innerHTML='';
  $('lCard').innerHTML=`<div class="lck">Age ${s.age}${chips?'':' · Welcome back'}</div>${chips?`<div class="lchips">${chips}</div>`:'<p class="lres">Pick up right where you left off.</p>'}<button class="btn big" id="lNext">Next life event</button>`;
  $('lNext').addEventListener('click',()=>nextEvent());
}
function advance(yrs){
  if(busy)return;busy=true;
  if($('lPlanNew'))$('lPlanNew').hidden=true;if($('lPlan'))$('lPlan').classList.remove('flash');$('lFF').disabled=true;
  const v0=nw(s),sal0=s.salary;s.notes=[];s.lastRet=[];let k=0;
  const stepY=()=>{if(k<yrs){year(s);k++;hud(true);setTimeout(stepY,reduce?0:420)}else done()};
  const done=()=>{busy=false;
    const v1=nw(s),avg=s.lastRet.length?s.lastRet.reduce((a,b)=>a+b,0)/s.lastRet.length:0;
    const chips=[`<span class="${v1>=v0?'up':'dn'}">Net worth ${v1>=v0?'+':''}${usd(v1-v0)}</span>`,`<span class="${avg>=0?'up':'dn'}">Market ${avg>=0?'+':''}${(avg*100).toFixed(1)}% a year</span>`];
    if(!s.retired&&s.salary>sal0)chips.push(`<span class="up">Salary now ${usd(s.salary)}</span>`);
    if(s.cc>500)chips.push(`<span class="dn">Credit card debt ${usd(s.cc)}</span>`);
    s.notes.forEach(n=>chips.push(`<span class="${/maxed|stop investing/.test(n)?'dn':'up'}">${n}</span>`));
    if(s.age>=65){finish();return}
    phase='next';pend={chips:chips.join('')};save();
    nextCard(pend.chips);
  };
  stepY();
}
function persona(){
  const t=s.tags,v=nw(s);
  if(v>=1e6&&s.happy>=70)return['The Balanced Boss','Rich and happy. You enjoyed life without wrecking your future.'];
  const top=Object.entries(t).sort((a,b)=>b[1]-a[1])[0][0];
  return({save:v>=1e6?['The Quiet Millionaire','Boring choices, extraordinary result. Nobody would guess your net worth.']:['The Careful Saver','You protected every dollar. Next time, let more of it grow.'],
    spend:['The Big Spender','You lived large. Your future self is sending a strongly worded letter.'],
    risk:['The Gambler','High risk, wild swings. Sometimes it paid off. Sometimes it really did not.'],
    safe:['The Cautious Keeper','You played it safe, sometimes too safe. Fear cost you growth.'],
    gen:['The Giver','You showed up for the people you love. That counts for a lot.']})[top];
}
function finish(){
  clearRun();phase=null;
  WM.track.event('life-finish/'+s.ch,'Life Simulator finished: '+s.name);
  const v=nw(s),b=getB(),fresh=new Set();
  if(v>=1e6)s.earn.add('millionaire');if(v>=3e6)s.earn.add('multi');
  if(s.retAge&&s.retAge<60)s.earn.add('early');if(s.retAge&&s.retAge<50)s.earn.add('ultra');
  if(v>=1e6&&s.happy>=75)s.earn.add('happyrich');if(s.minNW<=-20000&&v>=500000)s.earn.add('comeback');
  if(s.tags.gen>=3)s.earn.add('giver');if(!s.f.notFrugal&&s.rate>=20)s.earn.add('frugal');
  s.earn.forEach(id=>{if(!b[id]){b[id]=1;fresh.add(id)}});st.set(BKEY,b);
  const best=st.get(BEST)||{};const nb=best[s.ch]==null||v>best[s.ch];if(nb){best[s.ch]=v;st.set(BEST,best)}
  const before=Object.keys(b).length-fresh.size;
  const unlocked=CHARS.filter(c=>c.lock&&(typeof c.lock==='number'?before<c.lock&&Object.keys(b).length>=c.lock:fresh.has(c.lock)));
  const [pt,pd]=persona();
  const inc=(s.inv+s.cash)*.04,need=costs(s,true),ready=Math.round(Math.min(200,inc/Math.max(need,1)*100));
  root.innerHTML=`<div class="lend">
    <div class="lend-av">${av(avKey(),v>=500000?'happy':v<50000?'sad':'ok')}</div>
    <div class="lck">${s.name} · Age 65</div>
    <h3>${s.retAge?`Retired at ${s.retAge}`:'You made it to 65'}</h3>
    <div class="lbig ${v<0?'neg':''}">${usd(v)}</div><div class="lsub">final net worth${nb?' · new personal best!':''}</div><div class="ltoday">About <b>${usd(v/Math.pow(1.03,65-s.start))}</b> in today's money, after inflation</div>
    <div class="lper"><b>${pt}</b><span>${pd}</span></div>
    <div class="lready"><span>Retirement readiness</span><div class="lbar"><i style="width:${Math.min(100,ready/1.5)}%;background:${ready>=100?'#2bb673':ready>=60?'#f2b134':'#d62828'}"></i></div><b>${ready}%</b><small>Your savings can pay about ${usd(inc/12)} a month forever, versus ${usd(need/12)} a month in living costs.</small></div>
    <div class="lfacts"><div><span>Total invested</span><b>${usd(s.totalIn)}</b></div><div><span>Crashes survived</span><b>${s.crashes}</b></div><div><span>Peak debt</span><b>${usd(s.maxDebt)}</b></div><div><span>Happiness</span><b>${Math.round(s.happy)}/100</b></div></div>
    ${unlocked.length?`<div class="lunlock">New character unlocked: <b>${unlocked.map(c=>c.n).join(', ')}</b></div>`:''}
    ${badgeGrid(b,fresh)}
    <div class="endbtns"><button class="btn big" id="lShare">Share my life</button><button class="btn lite big" id="lAgain">Play another life</button></div>
    <p class="lmore">Next: <a href="#daily">today's daily challenge</a> or <a href="#richer">Who ends up richer?</a></p>
  </div>`;
  if(v>=1e6||fresh.size)confetti(220);
  $('lAgain').addEventListener('click',()=>{select();root.scrollIntoView({behavior:reduce?'auto':'smooth'})});
  $('lShare').addEventListener('click',()=>WM.share({title:'Life Simulator',av:avKey(),mood:v>=500000?'happy':'ok',big:usd(v),sub:s.retAge?`Retired at ${s.retAge} · ${s.name}`:`Net worth at 65 · ${s.name}`,tag:pt,lines:[`${Object.keys(b).length}/${BADGES.length} badges · happiness ${Math.round(s.happy)}/100`],
    text:`I played the Wealth Mindset Life Simulator as ${s.name} and hit 65 with ${usd(v)}${s.retAge?`, retired at ${s.retAge}`:''}. My money personality: ${pt}. Can you beat me?`,hash:'life'}));
  root.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
}
WM.life={select};
select();
}
