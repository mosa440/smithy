const PHONE='963992089653';
const CATS={doors:'الأبواب',windows:'الشبابيك والحمايات',rails:'الدرابزين',tanks:'مظلات القرميد',extra:'إضافات'};
const svg=p=>`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS={doors:svg('<path d="M12 43V16a12 12 0 0 1 24 0v27M7 43h34M24 4v39"/><path d="M20 27v3M28 27v3"/>'),
windows:svg('<rect x="7" y="8" width="34" height="32" rx="2"/><path d="M18 8v32M30 8v32M7 24h34"/>'),
rails:svg('<path d="M5 12h38M5 39h38M11 12v27M20 12v27M28 12v27M37 12v27"/>'),
tanks:svg('<path d="M4 22L24 8l20 14H4z"/><path d="M8 22q4 5 8 0q4 5 8 0q4 5 8 0q4 5 8 0M12 26v16M36 26v16"/>'),
extra:svg('<circle cx="24" cy="24" r="18"/><path d="M24 15v18M15 24h18"/>')};
const C=window.CONFIG, ONLINE=!!(C.owner&&C.repo);
const API=`https://api.github.com/repos/${C.owner}/${C.repo}/contents/`, RAW=`https://raw.githubusercontent.com/${C.owner}/${C.repo}/main/`;
const CDN=`https://cdn.jsdelivr.net/gh/${C.owner}/${C.repo}@main/`;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>localStorage.setItem(k,v);
let items=JSON.parse(get('items')||'[]'), view={p:'home'}, busy=false;
const $=id=>document.getElementById(id), m=$('m');
const admin=()=>ONLINE?!!get('token'):get('demo')==='1';
function show(im,i){
  if(i.data){im.src=i.data;return}
  const l=[RAW+i.file,CDN+i.file];if(location.protocol.startsWith('http'))l.push(i.file);
  let n=0,t;const next=()=>{clearTimeout(t);if(n<l.length){im.src=l[n++];if(n<l.length)t=setTimeout(next,12000)}};
  im.onload=()=>clearTimeout(t);im.onerror=next;next()}
async function pull(url,opt){
  const a=new AbortController(),t=setTimeout(()=>a.abort(),9000);
  try{const r=await fetch(url,Object.assign({cache:'no-store',signal:a.signal},opt));if(!r.ok)throw new Error(r.status);
    const j=await r.json();if(!Array.isArray(j))throw new Error('bad');return j}finally{clearTimeout(t)}}
async function publicList(){
  const q='?t='+Date.now(),l=[[RAW+'catalog.json'+q],[API+'catalog.json'+q,{headers:{Accept:'application/vnd.github.raw+json'}}],[CDN+'catalog.json']];
  if(location.protocol.startsWith('http'))l.unshift(['catalog.json'+q]);
  for(const [u,o] of l){try{return await pull(u,o)}catch(e){}}
  throw new Error('offline')}
function say(t){const e=$('msg');e.textContent=t;e.style.display='block';clearTimeout(say.t);say.t=setTimeout(()=>e.style.display='none',3500)}
function el(tag,cls,text,fn){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;if(fn)e.onclick=fn;return e}
function go(v){view=v;render();scrollTo(0,0)}
function goBack(){if(view.p==='home')return false;go(view.p==='item'?{p:'cat',c:view.i.cat}:{p:'home'});return true}
function render(){
  m.innerHTML='';
  if(view.p==='home'){
    m.append(el('p','how','أعجبك تصميم؟ افتح صورته واضغط زر الواتساب.'));
    const g=el('div','cats');
    for(const c in CATS){const t=el('button','cat','',()=>go({p:'cat',c}));t.innerHTML=ICONS[c];t.append(el('span','',CATS[c]));g.append(t)}
    m.append(g,el('button','wide wa','راسلنا على واتساب',()=>wa('مرحبا، أريد الاستفسار عن شغل حدادة')));
    if(admin())m.append(el('button','owner','خروج من وضع صاحب المحل',()=>{localStorage.removeItem('token');localStorage.removeItem('demo');render()}));
    else m.append(el('button','owner','دخول صاحب المحل',()=>go({p:'login'})));
    if(!ONLINE)m.append(el('p','demo','نسخة تجريبية: الصور على هذا الهاتف فقط'));
  }else if(view.p==='login'){
    m.append(el('h2','','دخول صاحب المحل'));
    const inp=el('input');inp.type='password';inp.placeholder=ONLINE?'مفتاح الدخول':'في النسخة التجريبية اضغط دخول';m.append(inp);
    m.append(el('button','wide gold','دخول',async()=>{
      if(!ONLINE){put('demo','1');return go({p:'home'})}
      try{const r=await fetch(API.replace('/contents/',''),{headers:{Authorization:'Bearer '+inp.value.trim()}});
        const j=await r.json();if(!r.ok||!j.permissions||!j.permissions.push)return say('المفتاح غير صحيح');
        put('token',inp.value.trim());go({p:'home'});await load()}catch(e){say('تحقق من الإنترنت')}
    }));
  }else if(view.p==='cat'){
    m.append(el('h2','',CATS[view.c]));
    if(admin()){
      const f=el('input');f.type='file';f.accept='image/*';f.multiple=true;f.hidden=true;f.onchange=()=>add(view.c,[...f.files]);
      m.append(f,el('button','wide gold','＋ إضافة صور',()=>{picking=view.c;put('picking',picking);window.Android?Android.pick():f.click()}),el('p','note',''));
    }
    const g=el('div','grid'),list=items.filter(i=>i.cat===view.c).reverse();
    for(const i of list){const d=el('div','card','',()=>go({p:'item',i}));const im=el('img');im.loading='lazy';show(im,i);d.append(im,el('p','','رقم '+i.num));g.append(d)}
    m.append(g);if(!list.length)m.append(el('p','note','لا توجد صور بعد'));
  }else{
    const i=view.i,im=el('img','full');show(im,i);
    const list=items.filter(x=>x.cat===i.cat).reverse(),n=list.findIndex(x=>x.id===i.id);
    const step=d=>{const t=list[n+d];if(t){view={p:'item',i:t};render()}};
    let x0=null,y0;im.ontouchstart=e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY};
    im.ontouchend=e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))step(dx>0?1:-1)};
    const nav=el('div','grid nav'),pv=el('button','','→ السابق',()=>step(-1)),nx=el('button','','التالي ←',()=>step(1));
    pv.disabled=n<=0;nx.disabled=n>=list.length-1;nav.append(pv,nx);
    m.append(el('h2','',CATS[i.cat]+' — رقم '+i.num),im,nav,
      el('button','wide wa','أعجبني هذا، راسلنا على واتساب',()=>wa(`مرحبا، أعجبني من قسم ${CATS[i.cat]} رقم ${i.num}${i.file?'\n'+CDN+i.file:''}`)));
    if(admin())m.append(el('button','wide del','حذف الصورة',()=>{if(del.armed===i.id)del(i);else{del.armed=i.id;say('اضغط «حذف» مرة ثانية للتأكيد')}}));
  }
}
function wa(t){location.href='https://wa.me/'+PHONE+'?text='+encodeURIComponent(t)}
function shrink(file){return new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(file);
  im.onload=()=>{const k=Math.min(1,(ONLINE?1400:700)/Math.max(im.width,im.height)),c=document.createElement('canvas');
    c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.8))};
  im.onerror=no;im.src=u})}
async function gh(path,method,body){
  const r=await fetch(API+path,{method:method||'GET',cache:'no-store',headers:{Authorization:'Bearer '+get('token')},body:body&&JSON.stringify(body)});
  if(r.status===404&&!method)return null;
  if(!r.ok)throw new Error(r.status);return r.json()}
const b64=s=>btoa(unescape(encodeURIComponent(s))), unb64=s=>decodeURIComponent(escape(atob(s.replace(/\n/g,''))));
async function change(fn){
  if(!ONLINE){const n=fn(items.slice());put('items',JSON.stringify(n));items=n;return}
  const cur=await gh('catalog.json'),n=fn(cur?JSON.parse(unb64(cur.content)):[]);
  await gh('catalog.json','PUT',{message:'update',content:b64(JSON.stringify(n)),sha:cur?cur.sha:undefined});
  items=n;put('items',JSON.stringify(n))}
async function add(cat,files){
  if(busy)return say('انتظر حتى ينتهي الرفع');busy=true;let done=0;
  try{for(const f of files){
    say(`جارٍ رفع ${done+1} من ${files.length}...`);
    const data=typeof f==='string'?f:await shrink(f),id=Date.now()+''+done,item={id,cat};
    if(ONLINE){item.file=`images/${id}.jpg`;await gh(item.file,'PUT',{message:'add',content:data.split(',')[1]})}else item.data=data;
    await change(l=>{item.num=l.reduce((a,x)=>Math.max(a,x.num),0)+1;l.push(item);return l});done++}
    say('تمت الإضافة')}
  catch(e){say(`تم رفع ${done} فقط. السبب: ${e.name==='QuotaExceededError'?'امتلأت مساحة النسخة التجريبية':e.message}`)}
  busy=false;render()}
let picking=get('picking')||'doors';
function addPicked(list,bad){if(!list.length)return say('تعذّر قراءة الصورة، جرّب صورة أخرى');add(picking,list)}
async function del(i){
  del.armed=null;
  try{await change(l=>l.filter(x=>x.id!==i.id));
    if(ONLINE){try{const f=await gh(i.file);if(f)await gh(i.file,'DELETE',{message:'delete',sha:f.sha})}catch(e){}}
    say('تم الحذف');go({p:'cat',c:i.cat})}catch(e){say('تعذّر الحذف، تحقق من الإنترنت')}}
async function load(){
  if(!ONLINE)return;
  try{if(admin()){const c=await gh('catalog.json');items=c?JSON.parse(unb64(c.content)):[]}
    else items=await publicList();
    put('items',JSON.stringify(items));render()}catch(e){say('لا يوجد اتصال، تظهر آخر نسخة محفوظة')}}
render();load();
