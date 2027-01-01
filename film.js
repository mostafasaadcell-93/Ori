/* ORI — intro, top bar and the film clips.
   Every <video class="film"> plays by itself, once, when it scrolls into view, then rests on its
   last frame. Scroll away and back and it plays again. Clips only start downloading when you get
   close to them. If the phone refuses to autoplay (Low Power Mode does), a play button appears. */
(function(){
  var LOGO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 443 200" fill="currentColor" role="img" aria-label="ORI"><circle cx="100.5" cy="100" r="92.25" fill="none" stroke="currentColor" stroke-width="15.5"/><rect x="212" width="15.5" height="200"/><path d="M227 7.75H298.5A54.25 54.25 0 0 1 298.5 116.25H241" fill="none" stroke="currentColor" stroke-width="15.5"/><path d="M279.5 112 300 112 371 200 351.5 200Z"/><rect x="383" width="15.5" height="200"/><rect x="413" width="30" height="15.5"/></svg>';
  [].forEach.call(document.querySelectorAll('[data-logo]'),function(el){el.innerHTML=LOGO});

  var FV=1;                                   // bump when a clip file is replaced
  var WIDE=window.matchMedia('(min-width:900px)').matches;
  var CALM=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var intro=document.getElementById('intro'), ld=document.getElementById('ld');
  var hero=document.getElementById('hero'), heroVid=document.getElementById('herovid'), bar=document.querySelector('.bar');
  var started=false, T0=Date.now(), INTRO_MIN=3400, INTRO_MAX=6500;

  /* ---------- clips ---------- */
  function arm(v){                            // give the video its file (once)
    if(v._armed)return; v._armed=1;
    var src=(WIDE&&v.dataset.srcWide)||v.dataset.src;
    if(WIDE&&v.dataset.posterWide)v.poster=v.dataset.posterWide;
    v.src=src+(src.indexOf('?')<0?'?v='+FV:''); v.load();
  }
  function play(v){
    if(CALM||!started)return;
    arm(v);
    if(v.ended||(v.duration&&v.currentTime>v.duration-.15)) v.currentTime=0;
    var p=v.play();
    if(p&&p.catch)p.catch(function(){ v.parentNode.classList.add('needtap') });
  }
  function stop(v){ if(!v.paused)v.pause() }
  var vids=[].slice.call(document.querySelectorAll('video.film'));
  function wire(v){
    v.muted=true; v.defaultMuted=true; v.setAttribute('muted',''); v.setAttribute('playsinline','');
    v.addEventListener('playing',function(){ v.parentNode.classList.remove('needtap'); v.parentNode.classList.add('played') });
    var btn=v.parentNode.querySelector('.playbtn');
    if(btn){ btn.addEventListener('click',function(){ CALM=false; play(v) }); if(CALM)v.parentNode.classList.add('needtap') }
  }
  var near, seen;
  function watch(v){ wire(v); if(near){ near.observe(v); seen.observe(v) } else arm(v) }
  if('IntersectionObserver' in window){
    near=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting)arm(e.target) }) },{rootMargin:'150% 0px'});
    seen=new IntersectionObserver(function(es){ es.forEach(function(e){
      e.target._in=e.isIntersecting; if(e.isIntersecting)play(e.target); else stop(e.target) }) },{threshold:.5});
  }
  vids.forEach(watch);
  window.ORIFilm={ watch:function(root){ [].forEach.call(root.querySelectorAll('video.film'),function(v){ if(vids.indexOf(v)<0){ vids.push(v); watch(v) } }) } };
  // a phone that blocked autoplay will allow it after the first touch
  window.addEventListener('touchend',function once(){
    window.removeEventListener('touchend',once);
    vids.forEach(function(v){ if(v._in&&v.paused&&!v.ended)play(v) });
  },{passive:true});

  /* ---------- intro ---------- */
  function start(){
    if(started)return; started=true;
    intro.classList.add('done'); document.body.classList.remove('lock');
    setTimeout(function(){ if(heroVid._in!==false)play(heroVid) },350);
  }
  function ready(){ ld.style.transform='scaleX(1)'; setTimeout(start,Math.max(400,INTRO_MIN-(Date.now()-T0))) }
  arm(heroVid);
  if(heroVid.readyState>=3)ready(); else{
    heroVid.addEventListener('canplay',ready,{once:true});
    heroVid.addEventListener('error',ready,{once:true});
    heroVid.addEventListener('progress',function(){
      try{ if(heroVid.duration&&heroVid.buffered.length)ld.style.transform='scaleX('+Math.min(1,heroVid.buffered.end(0)/heroVid.duration).toFixed(3)+')' }catch(e){}
    });
  }
  setTimeout(start,INTRO_MAX);

  /* ---------- top bar ---------- */
  var tick=0;
  function onScroll(){
    if(tick)return; tick=requestAnimationFrame(function(){
      tick=0; var past=(window.pageYOffset||0)>hero.offsetHeight*.72;
      if(past!==bar._p){ bar._p=past; bar.classList.toggle('on',past); bar.classList.toggle('solid',past); document.body.classList.toggle('top',!past) }
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
})();
