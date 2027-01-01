/* ORI — the film.
   Every .scene section is one full screen. Behind them sits a single fixed canvas that shows the
   scene you are on: its clip plays by itself when the screen lands, and when it ends the page moves
   on to the next chapter, so the film runs as one piece. A swipe moves on sooner. Swiping on before a clip has finished runs it forward with your finger.

   A scene is a folder of numbered frames (frames/<name>/f001.webp ...), not a video file, so it
   plays on phones that refuse to autoplay video (Low Power Mode does). Frames are fetched only for
   the scene on screen and the two after it, and dropped again once you are far away. */
(function(){
  var LOGO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 443 200" fill="currentColor" role="img" aria-label="ORI"><circle cx="100.5" cy="100" r="92.25" fill="none" stroke="currentColor" stroke-width="15.5"/><rect x="212" width="15.5" height="200"/><path d="M227 7.75H298.5A54.25 54.25 0 0 1 298.5 116.25H241" fill="none" stroke="currentColor" stroke-width="15.5"/><path d="M279.5 112 300 112 371 200 351.5 200Z"/><rect x="383" width="15.5" height="200"/><rect x="413" width="30" height="15.5"/></svg>';
  [].forEach.call(document.querySelectorAll('[data-logo]'),function(el){el.innerHTML=LOGO});

  var FV=4;                       // bump when the files in frames/ change (they are cached for a year)
  var WIDE=window.innerWidth>=900;
  /* n  = number of frames in frames/<name>/ (all are 640x1138, 24 per second)
     up = how far the picture sits above centre on phones, as a share of the screen height
     wide = optional 16:9 cut used on laptops */
  var DEF={
    donburi:{n:121,up:.125,wide:{dir:'donburi-wide',n:90,fw:1280,fh:720}},
    starters:{n:73,up:.13},
    carpaccio:{n:73,up:.12},
    wagyu:{n:121,up:.07},
    ceviche:{n:73,up:.14},
    sashimi:{n:73,up:.12},
    nigiri:{n:73,up:.13},
    rolls:{n:107,up:.09},
    gunkan:{n:73,up:.12},
    handroll:{n:73,up:.13}
  };
  var FPS=24, PAR=6, AHEAD=2;
  /* ROLL: when a clip has finished, the page moves on to the next chapter by itself, so the film
     runs as one piece instead of stopping after every clip. It waits while a finger is on the
     screen, while a panel is open, and for a few seconds after any tap. Set ROLL to false to make
     every chapter wait for a swipe. REST is the breath (in seconds) between a clip ending and the
     move; the opening screen gets a longer one so the logo can be read. */
  var ROLL=true, REST=.9, REST_OPEN=2.2;
  var CALM=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var pad=function(n){return ('00'+n).slice(-3)};
  var clamp=function(v,a,b){return v<a?a:v>b?b:v};
  var cv=document.getElementById('cv'), cx=cv.getContext('2d',{alpha:false});
  var stage=document.getElementById('stage'), bar=document.querySelector('.bar'), railbox=document.getElementById('railbox');
  var rail=document.getElementById('rail'), ld=document.getElementById('ld'), intro=document.getElementById('intro');
  var W=0,H=0,drawn='',started=false,idx=0,busy=0,filmEnd=1;

  // consecutive sections that name the same scene share it (the hero and chapter one do)
  var SC=[];
  [].forEach.call(document.querySelectorAll('.scene'),function(el){
    var name=el.dataset.scene, last=SC[SC.length-1], d=DEF[name];
    if(last&&last.name===name){ last.els.push(el); return }
    if(!d)return;
    var v=(WIDE&&d.wide)?d.wide:d;
    SC.push({name:name,els:[el],dir:v.dir||name,n:v.n,fw:v.fw||640,fh:v.fh||1138,full:(v.fw||640)/(v.fh||1138)>1,up:d.up||.1,
             imgs:[],st:[],warm:[],gen:0,have:0,cur:0,auto:0,wait:0,drift:0,dwell:0,top:0,len:1});
  });
  if(!SC.length)return;

  /* ---------- loading ---------- */
  function fetchFrame(s,k){
    var g=s.gen, im=new Image(); s.st[k]=1; busy++; im.decoding='async';
    im.onload=function(){ busy--; if(s.gen===g){ s.st[k]=2; drawn=''; if(!started)progress() } pump() };
    im.onerror=function(){ busy--; if(s.gen===g)s.st[k]=3; pump() };
    im.src='frames/'+s.dir+'/f'+pad(k+1)+'.webp?v='+FV; s.imgs[k]=im;
  }
  function windowOf(){ var w=[idx],d; for(d=1;d<=AHEAD;d++) if(idx+d<SC.length)w.push(idx+d); if(idx>0)w.push(idx-1); return w }
  // what to fetch next: the first frame of every nearby scene, then the scene on screen from the
  // playhead on, then the ones after it in order
  function nextFrame(){
    var w=windowOf(),i,k,s,from;
    for(i=0;i<w.length;i++){ s=SC[w[i]]; if(!s.st[0])return [s,0] }
    for(i=0;i<w.length;i++){
      s=SC[w[i]]; from=w[i]===idx?Math.floor(s.cur):0;
      for(k=from;k<s.n;k++) if(!s.st[k])return [s,k];
      for(k=0;k<from;k++) if(!s.st[k])return [s,k];
    }
    return null;
  }
  function pump(){ var t; while(busy<PAR&&(t=nextFrame()))fetchFrame(t[0],t[1]) }
  function trim(){   // let go of scenes that are far behind or far ahead
    for(var i=0;i<SC.length;i++){ var s=SC[i]; if((i<idx-2||i>idx+AHEAD+1)&&s.st.length){ s.gen++; s.imgs=[]; s.st=[]; s.warm=[]; s.have=0 } }
  }
  function have(s){ while(s.have<s.n&&s.st[s.have]>=2)s.have++; return s.have }
  var T0=Date.now(), INTRO_MIN=3400, INTRO_MAX=6500, FIRST=Math.min(30,SC[0].n);
  function progress(){
    if(started)return;
    var got=Math.min(FIRST,have(SC[0]));
    ld.style.transform='scaleX('+(got/FIRST).toFixed(3)+')';
    if(got>=FIRST&&!progress.done){ progress.done=1; setTimeout(start,Math.max(400,INTRO_MIN-(Date.now()-T0))) }
  }
  function warm(s){   // decode the frames the playhead is about to reach
    var c=Math.round(s.cur);
    for(var k=c;k<=Math.min(s.n-1,c+12);k++){
      if(s.st[k]===2&&!s.warm[k]){ s.warm[k]=1; var im=s.imgs[k]; if(im&&im.decode)im.decode().catch(function(){}) }
    }
  }

  /* ---------- drawing ---------- */
  var SCREENS=[];
  function nextScreen(y){ for(var k=0;k<SCREENS.length;k++) if(SCREENS[k]>y+4)return SCREENS[k]; return -1 }
  function measure(){
    var y=window.pageYOffset||0, i;
    for(i=0;i<SC.length;i++){
      var s=SC[i], a=s.els[0].getBoundingClientRect(), b=s.els[s.els.length-1].getBoundingClientRect();
      s.top=a.top+y; s.len=Math.max(1,b.bottom-a.top);
    }
    var last=SC[SC.length-1]; filmEnd=last.top+last.len;
    SCREENS=[]; for(i=0;i<SC.length;i++) for(var e=0;e<SC[i].els.length;e++) SCREENS.push(Math.round(SC[i].els[e].getBoundingClientRect().top+y));
    SCREENS.push(Math.round(filmEnd));                          // after the last chapter, the page itself
  }
  function size(){
    var w=stage.clientWidth,h=stage.clientHeight;
    if(w===W&&h===H)return;
    W=w;H=h;
    var k=Math.min(window.devicePixelRatio||1,2), cw=Math.round(w*k), ch=Math.round(h*k), cap=1600;
    if(Math.max(cw,ch)>cap){var z=cap/Math.max(cw,ch);cw=Math.round(cw*z);ch=Math.round(ch*z)}
    cv.width=cw;cv.height=ch;drawn='';measure();
  }
  function ready(s,i){ // the nearest frame that has arrived
    if(s.st[i]===2)return i;
    for(var d=1;d<s.n;d++){ if(i-d>=0&&s.st[i-d]===2)return i-d; if(i+d<s.n&&s.st[i+d]===2)return i+d }
    return -1;
  }
  var box=null;
  function place(s,img,a,zf){
    var cw=cv.width,ch=cv.height,wide=W>=900,z,dw,dh,dx,dy,col=false;
    if(wide&&s.full){ z=Math.max(cw/s.fw,ch/s.fh)*zf; dw=s.fw*z; dh=s.fh*z; dx=(cw-dw)/2+cw*.1; dy=(ch-dh)/2 }
    else if(wide){ z=ch/s.fh*1.04*zf; dw=s.fw*z; dh=s.fh*z; dx=cw*.68-dw/2; dy=(ch-dh)/2; col=true }
    else{ z=Math.max(cw/s.fw,ch/s.fh)*1.02*zf; dw=s.fw*z; dh=s.fh*z; dx=(cw-dw)/2; dy=(ch-dh)/2-ch*s.up }
    cx.globalAlpha=a; cx.drawImage(img,dx,dy,dw,dh);
    box=[dx,dy,dw,dh,col];
  }
  function edges(){   // on laptops a tall clip sits in a column: feather its sides into the black
    if(!box||!box[4])return; var x=box[0],w=box[2],e=w*.28,g,ch=cv.height;
    cx.globalAlpha=1; cx.globalCompositeOperation='source-over';
    g=cx.createLinearGradient(x,0,x+e,0); g.addColorStop(0,'#050505'); g.addColorStop(1,'rgba(5,5,5,0)'); cx.fillStyle=g; cx.fillRect(x-2,0,e+2,ch);
    g=cx.createLinearGradient(x+w-e,0,x+w,0); g.addColorStop(0,'rgba(5,5,5,0)'); g.addColorStop(1,'#050505'); cx.fillStyle=g; cx.fillRect(x+w-e,0,e+2,ch);
  }
  // the picture eases in a touch closer as its screen scrolls past, so even a resting frame moves
  function zoomOf(s,y){ return 1+.05*clamp((y-(s.top-H))/(s.len+H),0,1)+s.drift }
  function draw(a,y){
    var s=SC[idx], p=(a<1&&from>=0&&from!==idx)?SC[from]:null;
    var ia=ready(s,Math.round(s.cur)), ip=p?ready(p,Math.round(p.cur)):-1, zs=zoomOf(s,y), zp=p?zoomOf(p,y):0;
    var key=idx+':'+ia+':'+(p?from:'')+':'+ip+':'+Math.round(a*60)+':'+Math.round(zs*2000)+':'+Math.round(zp*2000);
    if(key===drawn)return; drawn=key;
    cx.globalCompositeOperation='source-over'; cx.globalAlpha=1; cx.fillStyle='#050505'; cx.fillRect(0,0,cv.width,cv.height);
    if(ip>=0){ place(p,p.imgs[ip],1-a,zp); edges(); cx.globalCompositeOperation='lighter' }
    if(ia>=0){ place(s,s.imgs[ia],p&&ip>=0?a:1,zs); cx.globalCompositeOperation='source-over'; edges() }
    cx.globalCompositeOperation='source-over'; cx.globalAlpha=1;
  }

  /* ---------- the loop ---------- */
  var touching=false, holdUntil=0, stillAt=0;
  function hold(ms){ holdUntil=Math.max(holdUntil,performance.now()+ms) }
  window.addEventListener('touchstart',function(){ touching=true },{passive:true});
  window.addEventListener('touchend',function(){ touching=false; hold(1200) },{passive:true});
  window.addEventListener('touchcancel',function(){ touching=false; hold(1200) },{passive:true});
  window.addEventListener('wheel',function(){ hold(2500) },{passive:true});
  window.addEventListener('keydown',function(){ hold(2500) });
  document.addEventListener('pointerdown',function(e){ if(e.target.closest('button,a,input,select,textarea'))hold(6000) },true);

  var tickN=0, lastT=0, lastY=0, LEAD=.35, FADE=.5, from=-1, fade=1, root=document.documentElement;
  function tick(now){
    size(); if((tickN++&63)===0)measure();
    var y=window.pageYOffset||document.documentElement.scrollTop||0, dt=Math.min(.1,Math.max(0,(now-lastT)/1000)), dy=y-lastY, i, top=0;
    lastT=now; lastY=y;
    var off=y>filmEnd+2;
    // the scene on top is the one whose screen covers most of the view. When it changes, the new
    // one fades in over half a second on its own, so you never rest on a half-faded picture
    for(i=1;i<SC.length;i++) if(y>=SC[i].top-H*LEAD-(i<=idx?6:0)) top=i;
    if(top!==idx){ from=idx; fade=started?0:1; idx=top; trim(); pump() }
    if(fade<1){ fade=Math.min(1,fade+dt/FADE); if(fade>=1)from=-1 }
    var s=SC[idx];
    // scenes that have left the screen start over the next time they come up
    for(i=0;i<SC.length;i++) if(i!==idx&&i!==from){ SC[i].cur=0; SC[i].auto=0; SC[i].wait=0; SC[i].drift=0; SC[i].dwell=0 }
    if(started&&!off){
      // a scene that spans several screens plays one share of its clip per screen
      var parts=s.els.length, part=clamp(1+Math.floor((y-s.top+H*.5)/Math.max(1,s.len/parts)),1,parts), lim=(s.n-1)*part/parts;
      // on a slow connection, wait for a second of film to arrive and then play it smoothly,
      // instead of stuttering along at the speed of the download
      var got=have(s);
      if(got<s.n&&got-s.cur<2)s.wait=1; else if(got>=s.n||got-s.cur>=FPS)s.wait=0;
      if(fade>=.6&&!CALM&&!s.wait&&s.auto<lim) s.auto=Math.min(lim,s.auto+dt*FPS);
      if(dy>.5){ var ps=clamp((y-s.top)/Math.max(1,s.len-H*LEAD),0,1)*(s.n-1); if(ps>s.auto)s.auto=ps }
      if(CALM) s.auto=Math.max(s.auto,lim);
      s.auto=Math.min(s.auto,Math.max(0,got-1));                // never run ahead of what has arrived
      var gap=s.auto-s.cur; s.cur+=Math.abs(gap)>2?gap*.3:gap;
      // once this screen's share of the clip has played, keep the picture drifting in and then
      // move on to the next screen, unless someone is busy with this one
      if(Math.abs(dy)>.5)stillAt=now;
      var done=!CALM&&fade>=1&&!s.wait&&s.cur>=lim-.5;
      if(done){
        s.drift=Math.min(.06,s.drift+dt*.014);
        var hands=touching||freeing||now<holdUntil||document.body.classList.contains('lock');
        if(ROLL&&!hands&&now-stillAt>250){
          s.dwell+=dt;
          if(s.dwell>=(idx===0&&part===1?REST_OPEN:REST)){ s.dwell=0; var nx=nextScreen(y); if(nx>=0)window.scrollTo({top:nx,behavior:'smooth'}) }
        } else s.dwell=0;
      } else s.dwell=0;
      warm(s); draw(fade,y);
      rail.style.transform='scaleY('+clamp(y/Math.max(1,filmEnd-H),0,1).toFixed(4)+')';
    }
    if(off!==stage._off){ stage._off=off; stage.classList.toggle('off',off); railbox.classList.toggle('hide',off); if(!off)drawn='' }
    // inside the film every swipe settles on a chapter; below it the page scrolls freely
    if(freeing){ if(Math.abs(dy)>.5)idleAt=now; if(now-freeAt>500&&now-idleAt>300)freeing=false }
    var inFilm=started&&!freeing&&y<filmEnd-H*.5;
    if(inFilm!==root._f){ root._f=inFilm; root.classList.toggle('infilm',inFilm) }
    var on=y>H*.4, solid=y>filmEnd-H*.12;
    if(on!==bar._on){ bar._on=on; bar.classList.toggle('on',on) }
    if(solid!==bar._solid){ bar._solid=solid; bar.classList.toggle('solid',solid) }
    requestAnimationFrame(tick);
  }
  // a tap on Menu, Omakase or Visit has to travel straight to its section, so the paging lets go
  // until that scroll has come to rest
  var freeing=false, freeAt=0, idleAt=0;
  function free(){ freeing=true; freeAt=idleAt=performance.now(); if(root._f){ root._f=false; root.classList.remove('infilm') } }
  document.addEventListener('click',function(e){ if(e.target.closest('a[href^="#"]'))free() },true);

  function start(){ if(started)return; started=true; intro.classList.add('done'); document.body.classList.remove('lock') }

  window.ORIFilm={free:free,state:function(){ var s=SC[idx]; return {scene:s.name,frame:Math.round(s.cur),of:s.n,loaded:have(s),scenes:SC.length} }};
  window.addEventListener('resize',function(){ WIDE=window.innerWidth>=900; size(); measure() });
  window.addEventListener('load',measure);
  size(); pump(); setTimeout(start,INTRO_MAX);
  requestAnimationFrame(tick);
})();
