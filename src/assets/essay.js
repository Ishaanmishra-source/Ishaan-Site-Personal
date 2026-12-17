/* Essay pages: reading-progress bar + table-of-contents highlight */
(function(){
  const bar=document.querySelector('#progress i'),body=document.getElementById('essay-body');
  function prog(){if(!bar||!body)return;const r=body.getBoundingClientRect(),h=r.height-innerHeight*.6,y=-r.top+innerHeight*.15;bar.style.width=Math.max(0,Math.min(100,y/h*100))+'%'}
  addEventListener('scroll',prog,{passive:true});addEventListener('resize',prog);prog();
  const links=[...document.querySelectorAll('.toc a')];
  if(links.length&&'IntersectionObserver' in window){
    const map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
    const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.remove('on'));const a=map.get(e.target.id);if(a)a.classList.add('on')}})},{rootMargin:'-15% 0px -70% 0px'});
    map.forEach((a,id)=>{const h=document.getElementById(id);if(h)io.observe(h)});
  }
})();
