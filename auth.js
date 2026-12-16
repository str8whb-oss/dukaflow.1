const Auth={
 session(){return DB.get('dukaflow_session',null)},
 shop(){const s=this.session();return s&&s.shop_slug?DB.shops().find(x=>x.slug===s.shop_slug)||null:null},
 require(role){const s=this.session();if(!s||s.role!==role){location.replace('index.html');return false}if(role==='staff'&&!this.shop()){this.logout();return false}return true},
 recent(key){return DB.get(key,[]).filter(t=>Date.now()-t<900000)},
 blocked(key){return this.recent(key).length>=5},
 fail(key){const a=this.recent(key);a.push(Date.now());DB.set(key,a)},
 login(slug,pin){
  const key='dukaflow_login_attempts_'+slug;
  if(this.blocked(key))return{ok:false,msg:'Too many failed attempts. Try again in 15 minutes.'};
  const s=DB.shops().find(x=>x.slug===slug.trim().toLowerCase());
  if(!s||s.staff_pin_hash!==sha256(pin)){this.fail(key);return{ok:false,msg:'Wrong shop name or PIN.'}}
  localStorage.removeItem(key);
  DB.set('dukaflow_session',{shop_slug:s.slug,role:'staff',logged_in_at:new Date().toISOString()});return{ok:true}},
 masterLogin(u,p){
  const key='dukaflow_login_attempts_master';
  if(this.blocked(key))return{ok:false,msg:'Too many failed attempts. Try again in 15 minutes.'};
  const m=DB.get('dukaflow_master',{});
  if(u!==m.username||sha256(p)!==m.password_hash){this.fail(key);return{ok:false,msg:'Wrong username or password.'}}
  localStorage.removeItem(key);
  DB.set('dukaflow_session',{shop_slug:null,role:'master',logged_in_at:new Date().toISOString()});return{ok:true}},
 logout(){localStorage.removeItem('dukaflow_session');location.replace('index.html')}
};
