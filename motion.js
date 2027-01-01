/* ORI — motion. Everything in this file is decoration. Nothing is hidden until this script has
   finished setting up, so if it fails to load or a phone asks for reduced motion, the site simply
   shows everything at once and keeps working. */
(function(){
  if(!('IntersectionObserver' in window))return;
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var root=document.documentElement;
  var q=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)) };
  try{

  /* ---------- 1. titles come up letter by letter ---------- */
  function split(el){
    var text=el.textContent.replace(/\s+/g,' ').trim(), n=0; if(!text)return;
    el.setAttribute('aria-label',text); el.textContent=''; el.classList.add('split');
    text.split(' ').forEach(function(word,wi){
      if(wi)el.appendChild(document.createTextNode(' '));
      var w=document.createElement('span'); w.className='w'; w.setAttribute('aria-hidden','true');
      Array.from(word).forEach(function(ch){
        var l=document.createElement('span'); l.className='l'; l.textContent=ch; l.style.setProperty('--i',n++); w.appendChild(l);
      });
      el.appendChild(w);
    });
  }
  var titles=q('.sec .head h2, .cat>header h3, .feat-in h4'); titles.forEach(split);

  /* ---------- 2. things rise into place as they come on screen ---------- */
  var fixed=[['.sec .head .eyebrow',0],['.sec .head .lede',3],['.cat>header>span',4],['.catimg',1],['.feat-in>p',5],['.feat-in .dish',7],['.feat-in .acts',9]];
  fixed.forEach(function(f){ q(f[0]).forEach(function(el){ el.classList.add('rise'); el.style.setProperty('--i',f[1]) }) });
  var batch=q('.it, .ocard, #visit .row'); batch.forEach(function(el){ el.classList.add('rise'); el._batch=1 });
  var io=new IntersectionObserver(function(es){
    var k=0;
    es.forEach(function(e){
      var el=e.target, above=!e.isIntersecting&&e.boundingClientRect.bottom<0;
      if(!e.isIntersecting&&!above)return;
      io.unobserve(el);
      if(el._batch)el.style.setProperty('--i',above?0:Math.min(k++,7));
      el.classList.add('in');
      if(el._batch)setTimeout(function(){ el.style.removeProperty('--i') },1700);
    });
  },{rootMargin:'0px 0px -7% 0px',threshold:.01});
  titles.concat(q('.rise')).forEach(function(el){ io.observe(el) });

  /* the opening screen waits for the intro to lift */
  var intro=document.getElementById('intro');
  function go(){ root.classList.add('go') }
  if(!intro||intro.classList.contains('done'))go(); else{
    new MutationObserver(function(){ if(intro.classList.contains('done'))setTimeout(go,250) }).observe(intro,{attributes:true,attributeFilter:['class']});
    setTimeout(go,8000);
  }

  /* ---------- 3. photos zoom in slowly as you scroll past ---------- */
  var live=[], zt=0;
  function zoom(){
    zt=0; var vh=window.innerHeight;
    live.forEach(function(box){
      var r=box.getBoundingClientRect(), p=Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height)));
      box._img.style.transform='scale('+(1+.12*p).toFixed(4)+')';
    });
  }
  var zio=new IntersectionObserver(function(es){
    es.forEach(function(e){ var i=live.indexOf(e.target); if(e.isIntersecting){ if(i<0)live.push(e.target) } else if(i>=0)live.splice(i,1) });
    zoom();
  });
  q('.catimg, .ocard.photo').forEach(function(box){ box._img=box.querySelector('img'); if(box._img){ box._img.classList.add('zoom'); zio.observe(box) } });
  window.addEventListener('scroll',function(){ if(live.length&&!zt)zt=requestAnimationFrame(zoom) },{passive:true});

  /* ---------- 4. adding a dish answers back ---------- */
  var obar=document.getElementById('obar'), bagn=document.getElementById('bagn');
  function again(el,c){ el.classList.remove(c); void el.offsetWidth; el.classList.add(c) }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.it .add, [data-add], .qty [data-d="1"]'); if(!b)return;
    var had=obar.classList.contains('show');
    if(b.classList.contains('add'))again(b,'pop');
    setTimeout(function(){ if(had&&obar.classList.contains('show'))again(obar,'bump'); again(bagn,'pop') },0);
  },true);

  /* ---------- 5. one red line that slides between the category chips ---------- */
  var chips=document.getElementById('chips'), ink=document.createElement('i');
  ink.className='ink'; ink.setAttribute('aria-hidden','true'); chips.appendChild(ink);
  function moveInk(){
    var on=chips.querySelector('button.on');
    if(!on){ ink.style.opacity=0; return }
    ink.style.opacity=1; ink.style.width=Math.max(8,on.offsetWidth-20)+'px'; ink.style.transform='translateX('+(on.offsetLeft+10)+'px)';
  }
  new MutationObserver(moveInk).observe(chips,{subtree:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',moveInk);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(moveInk);
  moveInk();

  /* ---------- 6. laptops: the omakase cards lean toward the mouse ---------- */
  if(window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)').matches){
    var oma=document.getElementById('omalist'), cur=null;
    function rest(){ if(cur){ cur.classList.remove('tilting'); cur.style.transform=''; cur=null } }
    oma.addEventListener('pointermove',function(e){
      var c=e.target.closest('.ocard'); if(c!==cur){ rest(); cur=c; if(c)c.classList.add('tilting') }
      if(!c||!c.classList.contains('in'))return;
      var r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      c.style.transform='perspective(900px) rotateX('+(-y*5).toFixed(2)+'deg) rotateY('+(x*6).toFixed(2)+'deg) translateY(-3px)';
    });
    oma.addEventListener('pointerleave',rest);
  }

  root.classList.add('anim');
  }catch(err){ root.classList.remove('anim'); root.classList.add('go') }
})();
