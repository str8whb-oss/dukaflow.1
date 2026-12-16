function sha256(s){s=unescape(encodeURIComponent(s));var i,j,m=Math.pow,L='length',res='',w=[],abl=s[L]*8,h=sha256.h=sha256.h||[],k=sha256.k=sha256.k||[],pc=k[L],ic={};
function r(v,a){return(v>>>a)|(v<<(32-a))}
for(var c=2;pc<64;c++){if(!ic[c]){for(i=0;i<313;i+=c)ic[i]=c;h[pc]=(m(c,.5)*4294967296)|0;k[pc++]=(m(c,1/3)*4294967296)|0}}
s+='\x80';while(s[L]%64-56)s+='\x00';
for(i=0;i<s[L];i++){j=s.charCodeAt(i);w[i>>2]|=j<<((3-i)%4)*8}
w[w[L]]=((abl/m(2,32))|0);w[w[L]]=abl;
for(j=0;j<w[L];){var x=w.slice(j,j+=16),oh=h;h=h.slice(0,8);
for(i=0;i<64;i++){var w15=x[i-15],w2=x[i-2],a=h[0],e=h[4];
var t1=h[7]+(r(e,6)^r(e,11)^r(e,25))+((e&h[5])^((~e)&h[6]))+k[i]+(x[i]=(i<16)?x[i]:(x[i-16]+(r(w15,7)^r(w15,18)^(w15>>>3))+x[i-7]+(r(w2,17)^r(w2,19)^(w2>>>10)))|0);
var t2=(r(a,2)^r(a,13)^r(a,22))+((a&h[1])^(a&h[2])^(h[1]&h[2]));
h=[(t1+t2)|0].concat(h);h[4]=(h[4]+t1)|0}
for(i=0;i<8;i++)h[i]=(h[i]+oh[i])|0}
for(i=0;i<8;i++)for(j=3;j+1;j--){var b=(h[i]>>(j*8))&255;res+=((b<16)?0:'')+b.toString(16)}
return res}
function generateId(p){return p+"_"+Date.now()+"_"+Math.random().toString(36).substr(2,9)}
const DB={
 get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){window.UI&&UI.toast('Storage error. Please clear browser data and try again.','error');return false}},
 col(n,slug){return this.get('dukaflow_'+n+'_'+slug,[])},
 save(n,slug,v){return this.set('dukaflow_'+n+'_'+slug,v)},
 shops(){return this.get('dukaflow_shops',[])},
 slugify(n){return n.toLowerCase().trim().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'')},
 seed(){
  if(localStorage.getItem('dukaflow_shops')===null){
   const now=new Date().toISOString(),day=86400000,iso=d=>new Date(Date.now()+d*day).toISOString().slice(0,10),sl='savannah-hardware';
   this.set('dukaflow_shops',[{id:'shop_1',name:'Savannah Hardware',slug:sl,owner_name:'John Owner',owner_phone:'+254700000000',staff_pin_hash:sha256('2468'),owner_override_pin_hash:sha256('1357'),mpesa_details:'Paybill 123456, Account SAVANNAH-001',created_at:now}]);
   this.save('customers',sl,[{id:'cust_1',shop_id:'shop_1',name:'Jane Healthy',phone:'+254711111111',email:'',created_at:now},{id:'cust_2',shop_id:'shop_1',name:'Peter Hold',phone:'+254722222222',email:'',created_at:now}]);
   this.save('credit_profiles',sl,[
    {id:'credit_1',shop_id:'shop_1',customer_id:'cust_1',credit_limit:50000,unpaid_balance:10000,overdue_amount:0,is_on_hold:false,hold_reason:'',created_at:now,updated_at:now},
    {id:'credit_2',shop_id:'shop_1',customer_id:'cust_2',credit_limit:30000,unpaid_balance:30000,overdue_amount:5000,is_on_hold:true,hold_reason:'Unpaid overdue balance',created_at:now,updated_at:now}]);
   this.save('products',sl,[
    {id:'prod_1',shop_id:'shop_1',name:'Hammer',sku:'HMR-001',quantity:20,price:1500,cost:1000,category:'Tools',created_at:now},
    {id:'prod_2',shop_id:'shop_1',name:'Nails 2 inch',sku:'NAL-002',quantity:100,price:200,cost:120,category:'Fasteners',created_at:now},
    {id:'prod_3',shop_id:'shop_1',name:'Paint 4L',sku:'PNT-003',quantity:15,price:2500,cost:1800,category:'Paint',created_at:now}]);
   this.save('ledger',sl,[
    {id:'ledger_1',shop_id:'shop_1',customer_id:'cust_1',entry_type:'DEBTOR',amount:10000,description:'Cement and iron sheets',project_site:'Karen Site',due_date:iso(14),created_at:now},
    {id:'ledger_2',shop_id:'shop_1',customer_id:'cust_2',entry_type:'DEBTOR',amount:30000,description:'Roofing materials',project_site:'Ruiru Site',due_date:iso(-20),created_at:now}]);
  }
  if(!localStorage.getItem('dukaflow_master'))this.set('dukaflow_master',{username:'dukaflow_admin',password_hash:sha256('Admin1234')});
 }
};
