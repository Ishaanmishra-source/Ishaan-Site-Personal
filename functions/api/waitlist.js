// Cloudflare Pages Function: /api/waitlist  (needs a D1 binding named DB)
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const clean=(v,n)=>String(v??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);

export async function onRequestGet({env}){
  try{const r=await env.DB.prepare('SELECT COUNT(*) AS c FROM waitlist').first();return json({count:r?.c??0})}
  catch{return json({count:0})}
}

export async function onRequestPost({request,env}){
  let b;try{
    if(+request.headers.get('content-length')>4000)return json({ok:false},413);
    b=await request.json();
  }catch{return json({ok:false},400)}
  if(b.website)return json({ok:true,position:null});            // honeypot: bots fill this, pretend success
  const type=clean(b.contact_type,12),name=clean(b.name,80);
  let val=clean(b.contact_value,120),app=clean(b.other_app,40);
  if(!['email','phone','instagram','other'].includes(type)||name.length<2||!b.consent)return json({ok:false,error:'invalid'},400);
  if(type==='email'){if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val))return json({ok:false,error:'email'},400);val=val.toLowerCase()}
  if(type==='phone'){val=val.replace(/\D/g,'').slice(-10);if(val.length<10)return json({ok:false,error:'phone'},400)}
  if(type==='instagram')val=val.replace(/^@/,'').toLowerCase();
  if(type==='other'&&(!app||val.length<2))return json({ok:false,error:'other'},400);
  try{
    const r=await env.DB.prepare('INSERT INTO waitlist (name,contact_type,contact_value,other_app,design,price,consent) VALUES (?,?,?,?,?,?,1)')
      .bind(name,type,val,app,clean(b.design,40),clean(b.price,8)).run();
    const id=r.meta.last_row_id;
    const p=await env.DB.prepare('SELECT COUNT(*) AS c FROM waitlist WHERE id<=?').bind(id).first();
    return json({ok:true,position:p?.c??null});
  }catch(e){
    if(String(e).includes('UNIQUE'))return json({ok:false,error:'duplicate'},409);
    return json({ok:false},500);
  }
}
