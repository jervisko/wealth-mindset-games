/* ---------- Share cards ---------- */
{
const {$,av}=WM;
const SITE='https://wealthmindsetpov.com/';
const COL={ok:'#2bb673',mid:'#f2b134',bad:'#d62828'};
const EMO={ok:'🟩',mid:'🟨',bad:'🟥'};

const m=document.createElement('div');
m.className='shm';m.hidden=true;
m.innerHTML=`<div class="shm-box" role="dialog" aria-modal="true" aria-labelledby="shmT">
  <div class="shm-top"><b id="shmT">Share your result</b><button class="shm-x" id="shmX" aria-label="Close">×</button></div>
  <img id="shmImg" alt="Your result card">
  <p class="shm-hint" id="shmHint"></p>
  <div class="shm-btns"><button class="btn" id="shmShare">Share</button><button class="btn lite" id="shmCopy">Copy text</button></div>
  <p class="shm-msg" id="shmMsg" aria-live="polite"></p>
</div>`;
document.body.appendChild(m);
let cur=null,blob=null;
const close=()=>{m.hidden=true;document.body.style.overflow=''};
$('shmX').addEventListener('click',close);
m.addEventListener('click',e=>{if(e.target===m)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden)close()});

function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fit(c,t,max,size,weight){let s=size;c.font=`${weight} ${s}px Poppins, Arial, sans-serif`;while(c.measureText(t).width>max&&s>20){s-=4;c.font=`${weight} ${s}px Poppins, Arial, sans-serif`}}
function svgImg(svg){return new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" '))})}

async function draw(o){
  try{await document.fonts.load('900 40px Poppins');await document.fonts.load('600 40px Poppins')}catch(e){}
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  c.fillStyle='#ff8a1f';c.fillRect(0,0,W,H);
  c.fillStyle='#ffc83d';for(let j=0;j<9;j++){c.beginPath();c.arc(120*j+40,H-40,70,0,7);c.fill()}
  c.fillStyle='#c75f00';rr(c,60,78,W-120,H-200,48);c.fill();
  c.fillStyle='#fff';rr(c,60,60,W-120,H-200,48);c.fill();
  c.textAlign='center';c.fillStyle='#d62828';c.font='800 34px Poppins, Arial, sans-serif';c.fillText('WEALTH MINDSET POV',W/2,140);
  c.fillStyle='#2b1300';fit(c,o.title,W-220,64,900);c.fillText(o.title,W/2,226);
  let y=260;
  if(o.av){const img=await svgImg(av(o.av,o.mood||'happy'));if(img){c.drawImage(img,W/2-130,y,260,260)}y+=270}
  if(o.grid&&o.grid.length){const n=o.grid.length,g=n>6?14:24,s=Math.min(130,Math.floor((W-240-(n-1)*g)/n)),tw=n*s+(n-1)*g;let x=(W-tw)/2;
    for(const r of o.grid){c.fillStyle=COL[r]||'#ddd';rr(c,x,y+10,s,s,Math.round(s/5));c.fill();x+=s+g}y+=s+40}
  c.fillStyle='#d62828';fit(c,o.big,W-220,150,900);c.fillText(o.big,W/2,y+130);y+=160;
  if(o.sub){c.fillStyle='#7a4a1c';c.font='600 40px Poppins, Arial, sans-serif';c.fillText(o.sub,W/2,y+30);y+=60}
  if(o.tag){c.font='800 42px Poppins, Arial, sans-serif';const tw=c.measureText(o.tag).width+70;c.fillStyle='#2b1300';rr(c,(W-tw)/2,y+10,tw,76,38);c.fill();c.fillStyle='#fff';c.fillText(o.tag,W/2,y+62);y+=110}
  if(o.lines)for(const l of o.lines.slice(0,3)){c.fillStyle='#4a2508';fit(c,l,W-240,38,600);c.fillText(l,W/2,y+40);y+=56}
  c.fillStyle='#2b1300';c.font='900 46px Poppins, Arial, sans-serif';c.fillText('Can you beat it?',W/2,H-180);
  {const u='Play free: '+SITE.replace(/^https?:\/\//,'').replace(/\/$/,'');fit(c,u,W-200,36,800);const tw=c.measureText(u).width+60;c.fillStyle='#2b1300';rr(c,(W-tw)/2,H-112,tw,72,36);c.fill();c.fillStyle='#fff';c.fillText(u,W/2,H-64)}
  return cv;
}

WM.siteURL=SITE;
WM.emoji=g=>(g||[]).map(r=>EMO[r]||'⬜').join('');
WM.share=async function(o){
  cur=o;blob=null;WM.track.event('share-open/'+(o.hash||'game'),'Opened share card: '+o.title);$('shmMsg').textContent='';$('shmImg').removeAttribute('src');
  m.hidden=false;document.body.style.overflow='hidden';
  $('shmHint').textContent=matchMedia('(pointer:coarse)').matches?'Press and hold the image to save it, then post it to your story.':'Right-click the image to save it.';
  $('shmShare').hidden=!navigator.share;
  const cv=await draw(o);
  $('shmImg').src=cv.toDataURL('image/png');
  cv.toBlob(b=>blob=b,'image/png');
};
const fullText=()=>`${cur.text}\n${SITE}${cur.hash?'#'+cur.hash:''}`;
$('shmCopy').addEventListener('click',()=>{const t=fullText();WM.track.event('share-copy/'+(cur.hash||'game'),'Copied share text');
  navigator.clipboard.writeText(t).then(()=>$('shmMsg').textContent='Copied. Paste it anywhere!',()=>{$('shmMsg').textContent=t})});
$('shmShare').addEventListener('click',async()=>{
  const t=fullText();WM.track.event('share-native/'+(cur.hash||'game'),'Used phone share button');
  try{
    if(blob&&navigator.canShare){const f=new File([blob],'wealth-mindset-result.png',{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],text:t});return}}
    await navigator.share({text:t});
  }catch(e){if(e&&e.name==='AbortError')return;navigator.clipboard.writeText(t).then(()=>$('shmMsg').textContent='Sharing is blocked here, so I copied the text instead.',()=>$('shmMsg').textContent=t)}
});
}
