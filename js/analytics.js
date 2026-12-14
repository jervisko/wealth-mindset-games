/* ---------- Analytics (GoatCounter) ---------- */
{
const GC='https://wealthmindsetpov.goatcounter.com/count';
const live=/(^|\.)wealthmindsetpov\.com$|\.netlify\.app$/.test(location.hostname);
const q=[];
let ready=false;
function send(o){if(!live)return;if(ready&&window.goatcounter&&window.goatcounter.count){try{window.goatcounter.count(o)}catch(e){}}else q.push(o)}
if(live){
  window.goatcounter={no_onload:true,allow_local:false};
  const sc=document.createElement('script');
  sc.async=true;sc.src='https://gc.zgo.at/count.js';sc.dataset.goatcounter=GC;
  sc.onload=()=>{ready=true;while(q.length)send(q.shift())};
  document.head.appendChild(sc);
}
const once=new Set();
WM.track={
  page(name,title){send({path:'/'+(name==='home'?'':name),title:title||document.title})},
  event(name,title,opt){if(opt&&opt.once){if(once.has(name))return;once.add(name)}send({path:name,title:title||name,event:true})}
};
/* New vs returning visitors: a day counter kept only on this device */
try{
  const K='wm-visits',d=new Date(),pad=n=>String(n).padStart(2,'0'),today=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),utc=s=>{const[y,m,dd]=s.split('-').map(Number);return Date.UTC(y,m-1,dd)};
  const v=JSON.parse(localStorage.getItem(K)||'null')||{first:today,last:null,days:0};
  if(v.last!==today){
    if(!v.last)WM.track.event('visitor/new','First visit');
    else{
      const gap=Math.round((utc(today)-utc(v.last))/864e5);
      WM.track.event('visitor/returning','Returning visitor');
      WM.track.event('visitor/return-after/'+(gap<=1?'1-day':gap<=7?'2-7-days':gap<=30?'8-30-days':'31-plus-days'),'Came back after a gap');
      const n=v.days+1;WM.track.event('visitor/visit-day/'+(n<=5?n:n<=10?'6-10':'11-plus'),'Days visited so far');
    }
    v.days++;v.last=today;localStorage.setItem(K,JSON.stringify(v));
  }
}catch(e){}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href*="youtube.com"]');if(!a)return;
  const v=(a.href.match(/[?&]v=([\w-]+)/)||[])[1];
  WM.track.event(v?'youtube-video/'+v:'youtube-channel',v?'Clicked through to a video':'Clicked through to the channel');
},true);
}
