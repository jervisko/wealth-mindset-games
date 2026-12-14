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
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href*="youtube.com"]');if(!a)return;
  const v=(a.href.match(/[?&]v=([\w-]+)/)||[])[1];
  WM.track.event(v?'youtube-video/'+v:'youtube-channel',v?'Clicked through to a video':'Clicked through to the channel');
},true);
}
