/* Mailing-list forms: every <form class="sub-form"> on the site posts to /api/subscribe */
(function(){
  document.querySelectorAll('.sub-form').forEach(f=>{
    const msg=f.querySelector('.msg'),btn=f.querySelector('.sub-go');
    f.addEventListener('submit',async e=>{
      e.preventDefault();msg.className='msg';msg.textContent='';
      const email=f.email.value.trim().toLowerCase();
      const bad=t=>{msg.className='msg err';msg.textContent=t};
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return bad("That email doesn't look right.");
      if(!f.blogs.checked&&!f.essays.checked)return bad('Pick at least one: blog notes or essays.');
      if(!f.consent.checked)return bad('Please tick the box so I can email you.');
      btn.disabled=true;const old=btn.textContent;btn.textContent='Sending…';
      try{
        const r=await fetch('/api/subscribe',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,name:f.name.value.trim(),blogs:f.blogs.checked,essays:f.essays.checked,consent:true,source:f.dataset.source||'site',website:f.website.value})});
        if(r.status===429){btn.disabled=false;btn.textContent=old;return bad('Too many tries. Please wait a bit and try again.')}
        if(!r.ok)throw 0;
        f.classList.add('done');
      }catch(_){
        btn.disabled=false;btn.textContent=old;msg.className='msg err';
        msg.innerHTML='Could not reach the server. <a href="mailto:'+EMAIL+'?subject='+encodeURIComponent('Add me to the mailing list')+'&body='+encodeURIComponent('Please add '+email+' to the list.')+'">Email me instead</a>.';
      }
    });
  });
})();
