const UI={
 esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))},
 mono(t){return `<span class="mono">${t}</span>`},
 kes(n){return UI.mono('KES '+Number(n).toLocaleString('en-KE'))},
 wa(phone,msg){return 'https://wa.me/'+String(phone).replace(/\D/g,'')+'?text='+encodeURIComponent(msg)},
 toast(msg,type){let t=document.getElementById('toast');if(t)t.remove();t=document.createElement('div');t.id='toast';t.textContent=msg;t.style.background=type==='error'?'#DC2626':'#16A34A';document.body.appendChild(t);clearTimeout(UI._t);UI._t=setTimeout(()=>t.remove(),3000)},
 modal(title,html){UI.closeModal();const bg=document.createElement('div');bg.className='modal-bg';bg.id='modal';
  bg.innerHTML=`<div class="modal"><button class="x" aria-label="Close">&times;</button><h2 class="text-xl mb-2 pr-8">${UI.esc(title)}</h2>${html}</div>`;
  bg.onclick=e=>{if(e.target===bg)UI.closeModal()};bg.querySelector('.x').onclick=UI.closeModal;document.body.appendChild(bg);return bg.firstChild},
 closeModal(){const m=document.getElementById('modal');if(m)m.remove()},
 confirm(msg,yes){const m=UI.modal('Please confirm',`<p class="mb-4">${UI.esc(msg)}</p><div class="flex gap-2"><button class="btn btn-ghost flex-1" id="n">Cancel</button><button class="btn btn-cta flex-1" id="y">Yes, delete</button></div>`);
  m.querySelector('#n').onclick=UI.closeModal;m.querySelector('#y').onclick=()=>{UI.closeModal();yes()}},
 wire(root,btn,extra){
  const els=[...root.querySelectorAll('input,select')];
  els.forEach(el=>{if(!(el.nextElementSibling&&el.nextElementSibling.classList.contains('err'))){const p=document.createElement('p');p.className='err';el.after(p)}
   el.addEventListener('input',()=>{el.dataset.t=1;upd()});el.addEventListener('blur',()=>{el.dataset.t=1;upd()})});
  function upd(){if(extra)extra();els.forEach(el=>{el.nextElementSibling.textContent=(el.dataset.t&&!el.checkValidity())?el.validationMessage:''});if(btn)btn.disabled=!els.every(e=>e.checkValidity())}
  upd();return upd},
 header(){const s=Auth.session(),sh=Auth.shop();
  const d=document.getElementById('hdr');d.className='bg-[#0F1F3D] text-white';
  d.innerHTML=`<div class="max-w-3xl mx-auto px-4 py-2 flex items-center justify-between gap-2">
   <a href="index.html" class="flex items-center gap-2 font-bold" style="font-family:'Plus Jakarta Sans'"><span class="inline-flex w-9 h-9 rounded-lg bg-[#F97316] items-center justify-center">D</span><span>DukaFlow</span></a>
   <div class="flex items-center gap-1 text-sm">${sh?`<a href="catalogue.html" class="inline-flex items-center px-2">Catalogue</a>`:''}${s?`<button id="lo" class="px-3 rounded-lg border border-white/40">Logout</button>`:''}</div></div>
   ${sh?`<div class="max-w-3xl mx-auto px-4 pb-2 text-sm text-white/80">${UI.esc(sh.name)}</div>`:''}`;
  const b=document.getElementById('lo');if(b)b.onclick=Auth.logout.bind(Auth)},
 footer(){const d=document.getElementById('ftr');d.className='bg-[#0F1F3D] text-white text-sm';
  d.innerHTML=`<div class="max-w-3xl mx-auto px-4 py-4 pb-24 sm:pb-4 flex flex-wrap items-center justify-between gap-2"><span>&copy; 2026 DukaFlow</span><span class="flex gap-2"><a class="inline-flex items-center px-2 hover:underline" href="terms.html">Terms</a><a class="inline-flex items-center px-2 hover:underline" href="privacy.html">Privacy</a></span></div>`},
 taskbar(active){const t=[['inventory','Inventory','📦'],['debts','Debts','🧾'],['credits','Credits','💳']];
  const n=document.createElement('nav');n.className='fixed bottom-3 left-1/2 -translate-x-1/2 z-40 flex gap-1 p-1 rounded-full border border-[#0F1F3D]/30 bg-white/40 backdrop-blur';
  n.innerHTML=t.map(([k,l,i])=>`<a href="${k}.html" class="inline-flex items-center justify-center gap-1 px-4 rounded-full font-semibold ${k===active?'bg-[#F97316] text-white':'text-[#0F1F3D]'}"><span>${i}</span>${l}</a>`).join('');document.body.appendChild(n)},
 install(){
  let ev=null;if(DB.get('dukaflow_install_dismissed',false))return;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;
   const b=document.createElement('div');b.className='fixed top-0 inset-x-0 z-50 bg-[#F97316] text-white p-2 flex items-center justify-center gap-2 flex-wrap text-sm';
   b.innerHTML=`<span>Install DukaFlow for quick access.</span><button class="btn btn-primary" id="ib">Install</button><button class="btn btn-ghost" id="db">Dismiss</button>`;document.body.appendChild(b);
   b.querySelector('#ib').onclick=()=>{ev.prompt();b.remove()};b.querySelector('#db').onclick=()=>{DB.set('dukaflow_install_dismissed',true);b.remove()}})}
};
