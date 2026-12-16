function checkCredit(customerId,newAmount){
 const s=Auth.session(),p=DB.col('credit_profiles',s.shop_slug).find(x=>x.customer_id===customerId);
 if(!p)return{allowed:true};
 if(p.overdue_amount>0)return{allowed:false,reason:'Overdue balance exists'};
 if(p.unpaid_balance+newAmount>p.credit_limit)return{allowed:false,reason:'Credit limit exceeded'};
 return{allowed:true}}
const Credit={
 groups(slug){const m={};DB.col('ledger',slug).forEach(e=>{const k=e.customer_id+'|'+(e.project_site||'');const g=m[k]=m[k]||{cid:e.customer_id,proj:e.project_site||'',bal:0,due:null};
  if(e.entry_type==='PAYMENT')g.bal-=e.amount;else{g.bal+=e.amount;if(e.due_date&&(!g.due||e.due_date<g.due))g.due=e.due_date}});
  return Object.values(m).filter(g=>g.bal>0)},
 record(d,type){
  const s=Auth.shop(),sl=s.slug,now=new Date().toISOString();
  const L=DB.col('ledger',sl);L.push({id:generateId('ledger'),shop_id:s.id,customer_id:d.cid,entry_type:type,amount:d.amount,description:d.desc,project_site:d.proj,due_date:d.due||null,created_at:now});
  const P=DB.col('credit_profiles',sl),p=P.find(x=>x.customer_id===d.cid);
  if(p){p.unpaid_balance+=d.amount;p.updated_at=now;DB.save('credit_profiles',sl,P)}
  return DB.save('ledger',sl,L)},
 pay(cid,amount,proj){
  const s=Auth.shop(),sl=s.slug,now=new Date().toISOString();
  const L=DB.col('ledger',sl);L.push({id:generateId('ledger'),shop_id:s.id,customer_id:cid,entry_type:'PAYMENT',amount,description:'Payment received',project_site:proj||'',due_date:null,created_at:now});
  const P=DB.col('credit_profiles',sl),p=P.find(x=>x.customer_id===cid);
  if(p){p.unpaid_balance=Math.max(0,p.unpaid_balance-amount);p.overdue_amount=Math.max(0,p.overdue_amount-amount);
   if(p.unpaid_balance===0){p.is_on_hold=false;p.hold_reason='';p.overdue_amount=0}p.updated_at=now;DB.save('credit_profiles',sl,P)}
  DB.save('ledger',sl,L)},
 form(type,done){
  const sl=Auth.shop().slug,C=DB.col('customers',sl);
  if(!C.length){UI.toast('Add a customer first (Credits tab).','error');return}
  const m=UI.modal(type==='CREDIT'?'Add credit sale':'Add debt',`<form id="cf">
   <label class="lbl">Customer</label><select name="c" class="input" required>${C.map(c=>`<option value="${c.id}">${UI.esc(c.name)}</option>`).join('')}</select>
   <label class="lbl">Amount (KES)</label><input name="a" type="number" min="1" step="any" class="input" required>
   <label class="lbl">Description</label><input name="d" class="input" required>
   <label class="lbl">Project / site (optional)</label><input name="p" class="input">
   <label class="lbl">Due date (optional)</label><input name="u" type="date" class="input">
   <button class="btn btn-cta w-full mt-4" id="sv">Save</button>
   <div id="hold" class="hidden mt-4 p-3 rounded-lg border-2 border-red-600"><p class="holdtag text-lg">CREDIT HOLD</p><p id="hr" class="mb-2"></p>
    <label class="lbl">Owner override PIN</label><input id="ov" type="password" inputmode="numeric" maxlength="4" class="input"><p id="oe" class="err"></p>
    <button type="button" id="ob" class="btn btn-primary w-full mt-2">Override and save</button></div></form>`);
  const f=m.querySelector('#cf');UI.wire(f,f.querySelector('#sv'));
  let data=null;
  const finish=()=>{if(Credit.record(data,type)){UI.closeModal();UI.toast('Saved successfully.','success');done()}};
  f.onsubmit=e=>{e.preventDefault();data={cid:f.c.value,amount:parseFloat(f.a.value),desc:f.d.value.trim(),proj:f.p.value.trim(),due:f.u.value};
   const r=checkCredit(data.cid,data.amount);
   if(r.allowed)return finish();
   f.querySelector('#hr').textContent=r.reason;f.querySelector('#hold').classList.remove('hidden');f.querySelector('#sv').disabled=true};
  f.querySelector('#ob').onclick=()=>{const pin=f.querySelector('#ov').value;
   if(sha256(pin)===Auth.shop().owner_override_pin_hash)finish();else f.querySelector('#oe').textContent='Incorrect override PIN.'}}
};
