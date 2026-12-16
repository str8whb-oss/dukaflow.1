const $=(s,r=document)=>r.querySelector(s);
const Pages={};
document.addEventListener('DOMContentLoaded',()=>{
 DB.seed();UI.header();UI.footer();UI.install();
 if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
 const p=document.body.dataset.page;if(Pages[p])Pages[p]($('#main'));
});
const field=(n,l,attrs='',cls='input')=>`<label class="lbl">${l}</label><input name="${n}" class="${cls}" ${attrs}>`;
const PIN='type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" title="Exactly 4 digits" required';

Pages.login=m=>{
 m.innerHTML=`<div class="text-center my-6"><span class="inline-flex w-16 h-16 rounded-2xl bg-[#0F1F3D] text-[#F97316] text-3xl font-bold items-center justify-center">D</span>
  <h1 class="text-3xl mt-2">DukaFlow</h1><p class="mt-1">Stock, customers, credit and debts for your duka. Works offline.</p></div>
  <form id="f" class="card">${field('slug','Shop slug','required autocapitalize="off" placeholder="savannah-hardware"')}${field('pin','Staff PIN',PIN)}
  <p id="err" class="err font-semibold mt-2"></p><button class="btn btn-primary w-full mt-3">Login</button></form>
  <div class="flex flex-col items-center mt-4 gap-1"><a class="text-[#F97316] font-semibold inline-flex items-center" href="start.html">New shop? Get started</a><a class="text-[#F97316] inline-flex items-center" href="master.html">Master login</a></div>`;
 const f=$('#f');f.onsubmit=e=>{e.preventDefault();const r=Auth.login(f.slug.value,f.pin.value);if(r.ok)location.href='inventory.html';else $('#err').textContent=r.msg}};

Pages.master=m=>{
 const s=Auth.session();
 if(s&&s.role==='master'){
  m.innerHTML=`<h1 class="text-2xl mb-3">All shops</h1>`+DB.shops().map(x=>`<div class="card mb-2"><h3>${UI.esc(x.name)}</h3><p>Slug: ${UI.mono(UI.esc(x.slug))}</p><p>Owner: ${UI.esc(x.owner_name)}</p><p>Phone: ${UI.mono(UI.esc(x.owner_phone))}</p></div>`).join('');return}
 m.innerHTML=`<h1 class="text-2xl my-4">Master login</h1><form id="f" class="card">${field('u','Username','required')}${field('p','Password','type="password" required')}
  <p id="err" class="err font-semibold mt-2"></p><button class="btn btn-primary w-full mt-3">Login</button></form>`;
 const f=$('#f');f.onsubmit=e=>{e.preventDefault();const r=Auth.masterLogin(f.u.value,f.p.value);if(r.ok)location.reload();else $('#err').textContent=r.msg}};

Pages.start=m=>{
 const steps=[
  `${field('name','Shop name','required')}${field('owner','Owner name','required')}${field('phone','Owner phone','required pattern="\\+[0-9]{9,15}" title="Start with + then digits, e.g. +254712345678" placeholder="+254712345678"')}${field('mpesa','M-Pesa details','required placeholder="Paybill 123456, Account SAVANNAH-001"')}`,
  `${field('pin','Staff PIN',PIN)}${field('pin2','Confirm staff PIN',PIN)}${field('opin','Owner override PIN',PIN)}${field('opin2','Confirm owner override PIN',PIN)}`,
  `<div id="sum" class="mb-3"></div><p class="font-bold text-lg text-[#0F1F3D] my-3">Everyone is welcome. No one loses money.</p>
   <button type="button" class="hold" id="hb"><div class="bar"></div><span>Hold to confirm</span></button><p class="text-sm mt-1">Press and hold for 3 seconds.</p>`];
 m.innerHTML=`<h1 class="text-2xl mt-2">Set up your shop</h1><p id="prog" class="font-semibold text-[#F97316] mb-2"></p>
  <form id="f" class="card" onsubmit="return false">${steps.map((s,i)=>`<div class="step" data-i="${i}">${s}</div>`).join('')}
  <div class="flex gap-2 mt-4"><button type="button" id="bk" class="btn btn-ghost flex-1">Back</button><button type="button" id="nx" class="btn btn-primary flex-1">Next</button></div></form>`;
 const f=$('#f'),S=[...f.querySelectorAll('.step')],nx=$('#nx'),bk=$('#bk');let i=0;
 const upd=[0,1].map(k=>UI.wire(S[k],null,()=>{if(k===1){f.pin2.setCustomValidity(f.pin2.value!==f.pin.value?'PINs do not match':'');f.opin2.setCustomValidity(f.opin2.value!==f.opin.value?'PINs do not match':'')}}));
 const valid=k=>[...S[k].querySelectorAll('input')].every(e=>e.checkValidity());
 const show=()=>{S.forEach((s,k)=>s.style.display=k===i?'block':'none');$('#prog').textContent=`Step ${i+1} of 3`;bk.style.display=i?'':'none';nx.style.display=i<2?'':'none';
  nx.disabled=!valid(i);
  if(i===2)$('#sum').innerHTML=`<h3 class="mb-1">Review</h3><p>Shop: <b>${UI.esc(f.name.value)}</b></p><p>Owner: ${UI.esc(f.owner.value)}</p><p>Phone: ${UI.mono(UI.esc(f.phone.value))}</p><p>M-Pesa: ${UI.esc(f.mpesa.value)}</p><p>PINs: set (hidden)</p>`};
 f.addEventListener('input',()=>{upd.forEach(u=>u());nx.disabled=i<2?!valid(i):false});
 nx.onclick=()=>{if(valid(i)){i++;show()}};bk.onclick=()=>{i--;show()};show();
 const bar=$('.bar'),hb=$('#hb');let t=null,p=0;
 const stop=()=>{clearInterval(t);t=null;p=0;bar.style.width='0'};
 hb.addEventListener('pointerdown',e=>{e.preventDefault();if(t)return;p=0;t=setInterval(()=>{p+=50/30;bar.style.width=Math.min(p,100)+'%';if(p>=100){clearInterval(t);t=null;create()}},50)});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>hb.addEventListener(ev,()=>{if(t)stop()}));hb.addEventListener('contextmenu',e=>e.preventDefault());
 function create(){
  if(!valid(0)||!valid(1)){stop();UI.toast('Please fix the errors first.','error');return}
  const shops=DB.shops();const base=DB.slugify(f.name.value)||'shop';let slug=base,n=1;while(shops.some(s=>s.slug===slug))slug=base+'-'+n++;
  const id=generateId('shop');shops.push({id,name:f.name.value.trim(),slug,owner_name:f.owner.value.trim(),owner_phone:f.phone.value.trim(),staff_pin_hash:sha256(f.pin.value),owner_override_pin_hash:sha256(f.opin.value),mpesa_details:f.mpesa.value.trim(),created_at:new Date().toISOString()});
  if(!DB.set('dukaflow_shops',shops)){stop();return}
  ['products','customers','credit_profiles','ledger'].forEach(c=>DB.save(c,slug,[]));
  DB.set('dukaflow_session',{shop_slug:slug,role:'staff',logged_in_at:new Date().toISOString()});location.href='inventory.html'}};

Pages.inventory=m=>{
 if(!Auth.require('staff'))return;UI.taskbar('inventory');
 const sh=Auth.shop(),sl=sh.slug;let q='';
 m.innerHTML=`<div class="flex gap-2 items-center mb-3"><h1 class="text-2xl flex-1">Inventory</h1><button id="add" class="btn btn-cta">+ Add Product</button></div>
  <input id="q" class="input mb-3" placeholder="Search name or SKU"><div id="list"></div>`;
 const draw=()=>{const P=DB.col('products',sl),k=q.toLowerCase();const r=P.filter(x=>x.name.toLowerCase().includes(k)||x.sku.toLowerCase().includes(k));
  $('#list').innerHTML=!P.length?'<p class="card">No products yet. Add your first product.</p>':!r.length?'<p class="card">No matching items found.</p>':
  r.map(x=>`<div class="card mb-2 flex flex-wrap items-center gap-2 justify-between"><div class="min-w-0"><h3 class="truncate">${UI.esc(x.name)}</h3><p class="text-sm">${UI.mono(UI.esc(x.sku))} &middot; Qty ${UI.mono(x.quantity)}</p><p>${UI.kes(x.price)}</p></div>
   <div class="flex gap-1"><button class="btn btn-primary" data-e="${x.id}">Edit</button><button class="btn btn-ghost text-red-600" data-d="${x.id}">Delete</button></div></div>`).join('');
  m.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>form(DB.col('products',sl).find(x=>x.id===b.dataset.e)));
  m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>UI.confirm('Are you sure you want to delete this product?',()=>{DB.save('products',sl,DB.col('products',sl).filter(x=>x.id!==b.dataset.d));UI.toast('Product deleted.','success');draw()}))};
 function form(p){
  const md=UI.modal(p?'Edit product':'Add product',`<form id="pf">${field('name','Name','required')}${field('sku','SKU','required')}${field('quantity','Quantity','type="number" min="0" step="1" required')}${field('price','Price (KES)','type="number" min="0.01" step="any" required')}${field('cost','Cost (optional)','type="number" min="0" step="any"')}${field('category','Category (optional)')}<button id="sv" class="btn btn-cta w-full mt-4">Save product</button></form>`);
  const f=md.querySelector('#pf');if(p)['name','sku','quantity','price','category'].forEach(k=>f[k].value=p[k]);if(p&&p.cost!=null)f.cost.value=p.cost;
  UI.wire(f,f.sv,()=>{const dup=DB.col('products',sl).some(x=>x.sku.toLowerCase()===f.sku.value.trim().toLowerCase()&&(!p||x.id!==p.id));f.sku.setCustomValidity(dup?'This SKU already exists':'')});
  f.onsubmit=e=>{e.preventDefault();const P=DB.col('products',sl);const o={name:f.name.value.trim(),sku:f.sku.value.trim(),quantity:+f.quantity.value,price:+f.price.value,cost:f.cost.value===''?null:+f.cost.value,category:f.category.value.trim()};
   if(p)Object.assign(P.find(x=>x.id===p.id),o);else P.push({id:generateId('prod'),shop_id:sh.id,...o,created_at:new Date().toISOString()});
   if(DB.save('products',sl,P)){UI.closeModal();UI.toast('Product saved.','success');draw()}}}
 $('#add').onclick=()=>form(null);$('#q').oninput=e=>{q=e.target.value;draw()};draw()};

Pages.catalogue=m=>{
 if(!Auth.require('staff'))return;const sl=Auth.shop().slug;let q='';
 m.innerHTML=`<div class="flex items-center gap-2 mb-3"><h1 class="text-2xl flex-1" id="ct">Catalogue</h1><div class="search-wrap" id="sw"><button id="si" class="btn btn-ghost" aria-label="Search">🔍</button><input id="q" class="input hidden" placeholder="Search products..."></div></div>
  <p class="mb-3"><a class="text-[#F97316] font-semibold inline-flex items-center" href="inventory.html">&larr; Back to inventory</a></p><div id="g" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>`;
 const sw=$('#sw'),qi=$('#q'),si=$('#si');
 const draw=()=>{const P=DB.col('products',sl),k=q.toLowerCase(),r=P.filter(x=>x.name.toLowerCase().includes(k)||x.sku.toLowerCase().includes(k));
  $('#g').innerHTML=r.length?r.map(x=>`<div class="card"><h3>${UI.esc(x.name)}</h3><p class="text-sm">SKU ${UI.mono(UI.esc(x.sku))}</p><p class="text-xl my-1">${UI.kes(x.price)}</p><p>In stock: ${UI.mono(x.quantity)}</p></div>`).join(''):'<p class="card sm:col-span-2">No products found.</p>'};
 const open=()=>{sw.classList.add('open');si.classList.add('hidden');qi.classList.remove('hidden');$('#ct').classList.add('hidden');qi.focus()};
 const close=()=>{sw.classList.remove('open');si.classList.remove('hidden');qi.classList.add('hidden');$('#ct').classList.remove('hidden')};
 si.onclick=e=>{e.stopPropagation();open()};qi.oninput=()=>{q=qi.value;draw()};
 document.addEventListener('click',e=>{if(!sw.contains(e.target)&&sw.classList.contains('open'))close()});draw()};

Pages.debts=m=>{
 if(!Auth.require('staff'))return;UI.taskbar('debts');const sh=Auth.shop(),sl=sh.slug;let fl='All';
 m.innerHTML=`<div class="flex gap-2 items-center mb-3"><h1 class="text-2xl flex-1">Debts</h1><button id="add" class="btn btn-cta">+ Add Debt</button></div>
  <label class="lbl" style="margin-top:0">Project / site</label><select id="fl" class="input mb-3"></select>
  <div class="card mb-3 bg-[#0F1F3D]"><p class="text-white/80 text-sm">Total owed</p><p class="text-2xl text-white" id="tot"></p></div><div id="list"></div>`;
 const draw=()=>{const G=Credit.groups(sl),C=DB.col('customers',sl);
  const projs=[...new Set(DB.col('ledger',sl).map(e=>e.project_site).filter(Boolean))];$('#fl').innerHTML=['All',...projs].map(p=>`<option ${p===fl?'selected':''}>${UI.esc(p)}</option>`).join('');
  const r=G.filter(g=>fl==='All'||g.proj===fl);$('#tot').innerHTML=UI.kes(r.reduce((a,g)=>a+g.bal,0));
  $('#list').innerHTML=r.length?r.map((g,k)=>{const c=C.find(x=>x.id===g.cid)||{name:'Unknown',phone:''};
   const msg=`Hello ${c.name}, your unpaid balance is KES ${g.bal}. Please pay via ${sh.mpesa_details}.`;
   return `<div class="card mb-2"><div class="flex justify-between gap-2"><h3>${UI.esc(c.name)}</h3><span class="text-lg">${UI.kes(g.bal)}</span></div>
   <p>${UI.mono(UI.esc(c.phone))}</p>${g.due?`<p class="text-sm">Due: ${UI.mono(g.due)}</p>`:''}${g.proj?`<p class="text-sm">Site: ${UI.esc(g.proj)}</p>`:''}
   <div class="flex gap-2 mt-2 flex-wrap"><a class="btn btn-primary" target="_blank" rel="noopener" href="${UI.wa(c.phone,msg)}">WhatsApp</a><button class="btn btn-cta" data-p="${k}">Mark Payment Received</button></div></div>`}).join(''):'<p class="card">No unpaid debts. Nice work.</p>';
  m.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const g=r[b.dataset.p];
   const md=UI.modal('Payment received',`<form id="pf">${field('a','Amount (KES)',`type="number" min="1" max="${g.bal}" step="any" required`)}<button id="sv" class="btn btn-cta w-full mt-4">Save payment</button></form>`);
   const f=md.querySelector('#pf');UI.wire(f,f.sv);f.onsubmit=e=>{e.preventDefault();Credit.pay(g.cid,+f.a.value,g.proj);UI.closeModal();UI.toast('Payment recorded.','success');draw()}})};
 $('#fl').onchange=e=>{fl=e.target.value;draw()};$('#add').onclick=()=>Credit.form('DEBTOR',draw);draw()};

Pages.credits=m=>{
 if(!Auth.require('staff'))return;UI.taskbar('credits');const sh=Auth.shop(),sl=sh.slug;
 m.innerHTML=`<div class="flex gap-2 flex-wrap items-center mb-3"><h1 class="text-2xl flex-1">Credits</h1><button id="ac" class="btn btn-primary">+ Customer</button><button id="as" class="btn btn-cta">+ Add Credit Sale</button></div><div id="list"></div>`;
 const draw=()=>{const C=DB.col('customers',sl),P=DB.col('credit_profiles',sl),G=Credit.groups(sl);
  const rows=C.map(c=>({c,p:P.find(x=>x.customer_id===c.id)})).filter(r=>r.p);
  $('#list').innerHTML=rows.length?rows.map(({c,p})=>{
   const due=G.filter(g=>g.cid===c.id&&g.due).map(g=>g.due).sort()[0]||'not set';
   const msg=`Alert: ${c.name} has an overdue balance of KES ${p.overdue_amount}. Due date was ${due}.`;
   return `<div class="card mb-2"><div class="flex justify-between gap-2"><h3>${UI.esc(c.name)}</h3>${p.is_on_hold?'<span class="holdtag">CREDIT HOLD</span>':''}</div>
   <p class="text-sm">Limit: ${UI.kes(p.credit_limit)}</p><p class="text-sm">Unpaid: ${UI.kes(p.unpaid_balance)}</p><p class="text-sm">Overdue: ${UI.kes(p.overdue_amount)}</p>
   ${p.overdue_amount>0?`<a class="btn btn-primary mt-2" target="_blank" rel="noopener" href="${UI.wa(sh.owner_phone,msg)}">Notify owner on WhatsApp</a>`:''}</div>`}).join(''):'<p class="card">No customers yet. Add your first customer.</p>';};
 $('#as').onclick=()=>Credit.form('CREDIT',draw);
 $('#ac').onclick=()=>{const md=UI.modal('Add customer',`<form id="cf">${field('n','Name','required')}${field('p','Phone','required pattern="\\+?[0-9]{9,15}" title="e.g. +254712345678"')}${field('e','Email (optional)','type="email"')}${field('l','Credit limit (KES)','type="number" min="1" step="any" required')}<button id="sv" class="btn btn-cta w-full mt-4">Save customer</button></form>`);
  const f=md.querySelector('#cf');UI.wire(f,f.sv);f.onsubmit=e=>{e.preventDefault();const now=new Date().toISOString(),id=generateId('cust');
   const C=DB.col('customers',sl);C.push({id,shop_id:sh.id,name:f.n.value.trim(),phone:f.p.value.trim(),email:f.e.value.trim(),created_at:now});DB.save('customers',sl,C);
   const P=DB.col('credit_profiles',sl);P.push({id:generateId('credit'),shop_id:sh.id,customer_id:id,credit_limit:+f.l.value,unpaid_balance:0,overdue_amount:0,is_on_hold:false,hold_reason:'',created_at:now,updated_at:now});DB.save('credit_profiles',sl,P);
   UI.closeModal();UI.toast('Customer added.','success');draw()}};draw()};
