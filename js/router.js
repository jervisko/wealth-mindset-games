/* ---------- Router ---------- */
{
const names=['home','life','daily','richer','planner','need-or-want'];
const titles={home:'Wealth Mindset POV games',life:'Life Simulator | Wealth Mindset POV',daily:'Daily challenge | Wealth Mindset POV',richer:'Who ends up richer? | Wealth Mindset POV',planner:'Savings planner | Wealth Mindset POV','need-or-want':'Need or want? | Wealth Mindset POV'};
let last=null;
function route(){
  let h=location.hash.replace('#','');if(!names.includes(h))h='home';
  if(last==='need-or-want'&&h!=='need-or-want'&&window.__stopNeeds)window.__stopNeeds();
  document.querySelectorAll('.view').forEach(v=>v.hidden=v.dataset.v!==h);
  document.querySelectorAll('.tnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+h));
  document.title=titles[h];
  if(WM.track)WM.track.page(h,titles[h]);
  if(last!==null)window.scrollTo(0,0);last=h;
}
addEventListener('hashchange',route);route();
}

