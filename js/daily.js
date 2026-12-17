/* ---------- Daily Challenge ---------- */
{
const {$,st,confetti}=WM;
const EPOCH=new Date(2026,11,13);
const KEY='wm-daily-v1';
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dayNum=(d=new Date())=>Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-EPOCH)/864e5)+1;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function today(){
  const num=dayNum(),rng=mulberry32(num*7919+12345);
  return{num,key:dkey(),rng,pick(n,c){const idx=[...Array(n).keys()];for(let j=n-1;j>0;j--){const x=Math.floor(rng()*(j+1));[idx[j],idx[x]]=[idx[x],idx[j]]}return idx.slice(0,c)}};
}
const GRADE={best:{pts:100,g:'ok',label:'Best move'},good:{pts:60,g:'mid',label:'Good'},risky:{pts:20,g:'bad',label:'Risky'},bad:{pts:0,g:'bad',label:'Bad move'}};
const QS=window.WM_DAILY_Q||[];
const ORDER=(()=>{const r=mulberry32(20261213),idx=[...QS.keys()];for(let j=idx.length-1;j>0;j--){const x=Math.floor(r()*(j+1));[idx[j],idx[x]]=[idx[x],idx[j]]}return idx})();
function todaysQs(){const n=dayNum(),r=mulberry32(n*104729+7),L=ORDER.length;
  return [0,1,2].map(k=>{const q=QS[ORDER[((n-1)*3+k)%L]],o=q.o.map((x,j)=>({t:x[0],g:x[1],y:x[2],j}));for(let j=o.length-1;j>0;j--){const x=Math.floor(r()*(j+1));[o[j],o[x]]=[o[x],o[j]]}return{s:q.s,o}})}
let play=null;
function startPlay(){
  play={qs:todaysQs(),i:0,score:0,res:[]};WM.track.event('daily-start','Daily challenge started');showQ();
}
function showQ(){
  const box=$('dailyBox'),q=play.qs[play.i];
  box.innerHTML=`<div class="dnum">Daily Challenge #${dayNum()} · Question ${play.i+1} of 3</div>
    <div class="dgrid sm">${[0,1,2].map(k=>`<i class="${play.res[k]||(k===play.i?'cur':'')}">${play.res[k]||k===play.i?'':'?'}</i>`).join('')}</div>
    <p class="dq">${q.s}</p>
    <div class="dopts">${q.o.map((o,j)=>`<button class="dopt" data-j="${j}"><span>${o.t}</span></button>`).join('')}</div>
    <div id="dAfter"></div>`;
  box.querySelectorAll('.dopt').forEach(b=>b.addEventListener('click',()=>answer(+b.dataset.j)));
  box.scrollIntoView({behavior:WM.reduce?'auto':'smooth',block:'start'});
}
function answer(j){
  const q=play.qs[play.i];if(q.done)return;q.done=true;
  const pick=q.o[j],G=GRADE[pick.g];play.score+=G.pts;play.res.push(G.g);
  $('dailyBox').querySelectorAll('.dopt').forEach((b,k)=>{const o=q.o[k];b.disabled=true;b.classList.add('g-'+o.g);if(k===j)b.classList.add('picked');
    b.innerHTML=`<span>${o.t}</span><em>${GRADE[o.g].label}${k===j?' · your pick':''}</em><small>${o.y}</small>`});
  const best=q.o.find(o=>o.g==='best');
  $('dAfter').innerHTML=`<div class="dres g-${pick.g}"><b>${pick.g==='best'?'Best move!':pick.g==='good'?'Good choice.':pick.g==='risky'?'Risky.':'Ouch, bad move.'}</b> +${G.pts} points${pick.g!=='best'?`<br>The best move: <strong>${best.t}</strong>`:''}</div>
    <button class="btn big" id="dNext">${play.i<2?'Next question':'See my result'}</button>`;
  $('dNext').addEventListener('click',()=>{play.i++;if(play.i<3)showQ();else{const r=play;play=null;WM.track.event('daily-finish','Daily challenge finished');finish({score:r.score,tot:300,res:r.res})}});
  $('dNext').focus({preventScroll:true});
}
function load(){const d=st.get(KEY);return d&&d.hist?d:{hist:{},streak:0,max:0,last:null}}
function yesterday(){const d=new Date();d.setDate(d.getDate()-1);return dkey(d)}
function liveStreak(d){return d.last===dkey()||d.last===yesterday()?d.streak:0}

function finish({score,tot,res}){
  const d=load(),k=dkey();
  if(!d.hist[k]){
    d.streak=d.last===yesterday()?d.streak+1:d.last===k?d.streak:1;
    d.max=Math.max(d.max||0,d.streak);d.last=k;
    d.hist[k]={s:score,t:tot,g:res,n:dayNum()};
    st.set(KEY,d);
  }
  render();
  if(score/tot>=.6)setTimeout(()=>confetti(180),250);
}

const shareObj=(h,streak)=>({title:`Daily Challenge #${h.n}`,grid:h.g,big:h.s.toLocaleString('en-US'),sub:`out of ${h.t.toLocaleString('en-US')} points`,tag:streak>1?`${streak}-day streak`:'Day one',av:'you',
  text:`Wealth Mindset Daily #${h.n}\n${WM.emoji(h.g)}  ${h.s.toLocaleString('en-US')}/${h.t.toLocaleString('en-US')}${streak>1?`\n🔥 ${streak}-day streak`:''}\nCan you beat me?`,hash:'daily'});

function countdown(){const n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);let s=Math.max(0,Math.floor((t-n)/1000));
  return pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60)}

function stats(d){const v=Object.values(d.hist);const avg=v.length?Math.round(v.reduce((a,b)=>a+b.s,0)/v.length):0;
  return `<div class="dstats"><div><b>${v.length}</b><span>Played</span></div><div><b>${liveStreak(d)}</b><span>Streak</span></div><div><b>${d.max||0}</b><span>Best streak</span></div><div><b>${avg.toLocaleString('en-US')}</b><span>Average</span></div></div>`}

function render(){
  if(play)return;
  const d=load(),k=dkey(),h=d.hist[k],num=dayNum(),sk=liveStreak(d);
  const box=$('dailyBox');
  if(h){
    box.innerHTML=`<div class="dnum">Daily Challenge #${num}</div>
      <div class="dgrid">${h.g.map(r=>`<i class="${r}"></i>`).join('')}</div>
      <div class="dscore">${h.s.toLocaleString('en-US')}<small>/${h.t.toLocaleString('en-US')}</small></div>
      <div class="dflame">${sk>1?`🔥 ${sk}-day streak`:'Streak started. Come back tomorrow!'}</div>
      <button class="btn big" id="dShare">Share my result</button>
      <p class="dnext">Next challenge in <b id="dCd">${countdown()}</b></p>
      ${stats(d)}
      <p class="dmore">Can't wait? <a href="#richer">Play unlimited rounds</a> or <a href="#life">play the Life Simulator</a>.</p>`;
    $('dShare').addEventListener('click',()=>WM.share(shareObj(h,sk)));
  }else{
    box.innerHTML=`<div class="dnum">Daily Challenge #${num}</div>
      <div class="dgrid"><i>?</i><i>?</i><i>?</i></div>
      <h3 class="dh">Three real-life money decisions. Same ones for everyone today. One shot.</h3>
      <p class="dsub">${sk>0?`🔥 You're on a ${sk}-day streak. Play today to keep it alive.`:'Play every day to build a streak.'}</p>
      <button class="btn big" id="dPlay">Play today's challenge</button>
      ${Object.keys(d.hist).length?stats(d):''}`;
    $('dPlay').addEventListener('click',startPlay);
  }
  banner();
}
function banner(){
  const d=load(),h=d.hist[dkey()],sk=liveStreak(d),el=$('dailyBanner');if(!el)return;
  el.innerHTML=`<div class="db-l"><span class="db-k">Daily Challenge #${dayNum()}</span><b>${h?`Done: ${h.s.toLocaleString('en-US')} pts ${WM.emoji(h.g)}`:'Today\'s challenge is live'}</b><span>${sk>0?`🔥 ${sk}-day streak`:'Start a streak today'}</span></div><span class="btn">${h?'See result':'Play'}</span>`;
}
setInterval(()=>{const c=$('dCd');if(c)c.textContent=countdown();if(document.visibilityState==='visible'&&load().last!==dkey()&&$('dailyBox').querySelector('#dShare')&&!load().hist[dkey()])render()},1000);
WM.daily={today,finish,render,status(){const d=load(),h=d.hist[dkey()];return{num:dayNum(),played:!!h,score:h?h.s:0,grid:h?h.g:[],streak:liveStreak(d),countdown:countdown()}}};
render();
}
