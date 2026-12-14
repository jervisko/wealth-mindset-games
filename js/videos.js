/* ---------- Latest YouTube uploads ---------- */
{
const {$}=WM;
const NEW_DAYS=14;
const el=$('newVideo');
fetch('data/videos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{
  const vs=(d&&d.videos||[]).filter(v=>v.id&&v.title);
  WM.videos=vs;
  const v=vs[0];if(!v||!el)return;
  const age=v.published?(Date.now()-Date.parse(v.published))/864e5:999;
  const fresh=age<=NEW_DAYS;
  el.innerHTML=`<a class="nv" target="_blank" rel="noopener"><span class="nv-img"><img alt="" loading="lazy"><i>▶</i></span><span class="nv-tx"><span class="nv-k"></span><b></b><span class="nv-go">Watch now</span></span></a>`;
  const a=el.querySelector('a');a.href='https://www.youtube.com/watch?v='+encodeURIComponent(v.id);
  el.querySelector('img').src='https://i.ytimg.com/vi/'+encodeURIComponent(v.id)+'/mqdefault.jpg';
  el.querySelector('.nv-k').textContent=fresh?'New video':'Latest video';
  el.querySelector('b').textContent=v.title;
  el.hidden=false;
}).catch(()=>{});
}
