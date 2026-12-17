/* shared: helpers, marquee, active nav link, palette switcher (palettes come from assets/config.js, generated from content/palettes.json) */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const CFG=window.SITE_CFG||{palettes:[],switcher:false,defaultPalette:''};
const EMAIL=CFG.email||'';
document.querySelectorAll('.mq').forEach(e=>e.innerHTML=e.innerHTML.repeat(8));
(function(){const sec=document.body.dataset.sec;if(sec)$$('nav a[data-sec]').forEach(a=>{if(a.dataset.sec===sec){a.classList.add('on');a.setAttribute('aria-current','page')}})})();

(function(){
  const root=document.documentElement;
  if(root.dataset.switcher==='0'||!CFG.palettes.length)return;   // admin turned the picker off, or no palettes
  const T=CFG.palettes,ids=T.map(t=>t.id);
  const dflt=ids.includes(root.dataset.defaultTheme)?root.dataset.defaultTheme:CFG.defaultPalette;
  const saved=()=>{let v='';try{v=localStorage.getItem('theme')||''}catch(e){}return ids.includes(v)?v:''};
  function apply(id){root.dataset.theme=id;
    $$('.tp button[data-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)));
    document.dispatchEvent(new Event('themechange'))}
  function choose(id){try{localStorage.setItem('theme',id)}catch(e){}apply(id)}   // only an explicit click is remembered
  const btn=document.createElement('button');btn.className='tp-btn';btn.type='button';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','tp');btn.innerHTML='<i></i>PALETTE';
  const pan=document.createElement('div');pan.className='tp';pan.id='tp';pan.setAttribute('role','dialog');pan.setAttribute('aria-label','Colour palette options');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const item=t=>`<li><button type="button" aria-pressed="false" data-id="${t.id}"><span>${esc(t.name)}${t.tonal?' · tonal':''}</span><span class="sw">${t.sw.map(c=>`<i style="background:${c}"></i>`).join('')}</span><small>${esc(t.note)}</small></button></li>`;
  const tonal=T.filter(t=>t.tonal).length;
  pan.innerHTML=`<h3>Pick a palette</h3><p>${T.length} options, ${tonal} of them tonal. Try them all; we lock one in later.</p><ul>${T.map(item).join('')}</ul>`;
  document.body.append(btn,pan);
  btn.onclick=()=>{const o=pan.classList.toggle('open');btn.setAttribute('aria-expanded',o)};
  pan.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b)choose(b.dataset.id)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pan.classList.contains('open')){pan.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus()}});
  const q=new URLSearchParams(location.search).get('theme');apply(q&&ids.includes(q)?q:(saved()||dflt));
})();
