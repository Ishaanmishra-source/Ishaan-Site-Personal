/* Blog post pages: like / dislike, comments, copy link. Talks to /api/react and /api/comments */
(function(){
  const box=document.getElementById('engage');if(!box)return;
  const slug=box.dataset.slug,rbs=[...box.querySelectorAll('.rb[data-v]')],rmsg=document.getElementById('react-msg');
  const list=document.getElementById('cm-list'),cmN=document.getElementById('cm-n'),form=document.getElementById('cm-form'),cmsg=document.getElementById('cm-msg');
  const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let mine=0;
  function paintReact(d){mine=d.mine||0;
    const [up,down]=rbs;up.querySelector('[data-n]').textContent=d.likes||0;down.querySelector('[data-n]').textContent=d.dislikes||0;
    up.setAttribute('aria-pressed',String(mine===1));down.setAttribute('aria-pressed',String(mine===-1))}
  fetch('/api/react?slug='+encodeURIComponent(slug)).then(r=>r.ok?r.json():Promise.reject()).then(paintReact).catch(()=>{rmsg.textContent=''});
  rbs.forEach(b=>b.addEventListener('click',async()=>{
    const v=+b.dataset.v,next=mine===v?0:v;rmsg.className='msg';rmsg.textContent='';
    try{const r=await fetch('/api/react',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug,value:next})});
      if(r.status===429){rmsg.className='msg err';rmsg.textContent='Slow down a little.';return}
      if(!r.ok)throw 0;paintReact(await r.json())}
    catch(e){rmsg.className='msg err';rmsg.textContent='Could not save that right now. Try again in a bit.'}
  }));
  const share=document.getElementById('share');
  share.onclick=async()=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]);share.firstElementChild.textContent='Link copied'}catch(e){share.firstElementChild.textContent='Copy it from the address bar'}setTimeout(()=>share.firstElementChild.textContent='Copy link',2200)};

  const ago=iso=>{const t=new Date(iso.replace(' ','T')+'Z'),s=(Date.now()-t)/1000;if(isNaN(s))return '';
    if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';if(s<86400*30)return Math.floor(s/86400)+' d ago';
    return t.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
  const item=c=>`<li class="cm-item"><b>${E(c.name)}</b><time>${E(ago(c.created_at))}</time><p>${E(c.body)}</p></li>`;
  function paintComments(rows){cmN.textContent=rows.length?'('+rows.length+')':'';list.innerHTML=rows.length?rows.map(item).join(''):'<li class="m cm-empty">No comments yet. Be the first.</li>'}
  fetch('/api/comments?slug='+encodeURIComponent(slug)).then(r=>r.ok?r.json():Promise.reject()).then(d=>paintComments(d.comments||[])).catch(()=>{list.innerHTML='<li class="m cm-empty">Comments are unavailable right now.</li>'});
  form.addEventListener('submit',async e=>{
    e.preventDefault();cmsg.className='msg';cmsg.textContent='';
    const name=form.name.value.trim(),body=form.body.value.trim(),bad=t=>{cmsg.className='msg err';cmsg.textContent=t};
    if(name.length<1)return bad('Add your name.');if(body.length<2)return bad('Write a comment first.');
    const btn=form.querySelector('.cm-go');btn.disabled=true;
    try{const r=await fetch('/api/comments',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug,name,body,website:form.website.value})});
      const d=await r.json().catch(()=>({}));
      if(r.status===429){btn.disabled=false;return bad('You are commenting too fast. Wait a few minutes.')}
      if(r.status===400&&d.error==='links'){btn.disabled=false;return bad('Please leave out links.')}
      if(!r.ok)throw 0;
      const rows=await (await fetch('/api/comments?slug='+encodeURIComponent(slug))).json();paintComments(rows.comments||[]);
      form.body.value='';cmsg.className='msg ok';cmsg.textContent='Posted. Thanks!';
    }catch(err){bad('Could not post that right now. Try again in a bit.')}
    btn.disabled=false;
  });
})();
