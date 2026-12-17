/* Collection pages: live search + topic chips. All posts are in the page; this just hides the ones that do not match. */
(function(){
  const items=[...document.querySelectorAll('#items > [data-q]')],q=document.getElementById('q'),none=document.getElementById('none'),chips=document.getElementById('chips');
  let tag='';
  function apply(){
    const w=(q.value||'').toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;
    items.forEach(el=>{const ok=(!tag||el.dataset.tag===tag)&&w.every(x=>el.dataset.q.includes(x));el.hidden=!ok;if(ok)n++});
    none.hidden=n>0||!items.length;
  }
  q.addEventListener('input',apply);
  if(chips)chips.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;tag=b.dataset.tag;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));apply()});
})();
