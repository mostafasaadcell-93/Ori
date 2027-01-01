/* ORI — the scroll film.
   Each .scene section owns a folder of frames; scrolling through the section scrubs them on one
   fixed canvas.

   Loading is progressive so a slow connection still gets a smooth film quickly:
     1. a handful of key frames per scene (the intro only waits for scene one's),
     2. every second frame, nearest the current scroll position first,
     3. the frames in between.
   Frames just ahead of the playhead are decoded in advance so drawing never has to wait. */
(function(){
  var LOGO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 443 200" fill="currentColor" role="img" aria-label="ORI"><circle cx="100.5" cy="100" r="92.25" fill="none" stroke="currentColor" stroke-width="15.5"/><rect x="212" width="15.5" height="200"/><path d="M227 7.75H298.5A54.25 54.25 0 0 1 298.5 116.25H241" fill="none" stroke="currentColor" stroke-width="15.5"/><path d="M279.5 112 300 112 371 200 351.5 200Z"/><rect x="383" width="15.5" height="200"/><rect x="413" width="30" height="15.5"/></svg>';
  [].forEach.call(document.querySelectorAll('[data-logo]'),function(el){el.innerHTML=LOGO});

  var FV=2;                       // bump when the files in frames/ change (they are cached for a year)
  var WIDE=window.innerWidth>=900;
  /* n = number of frames in frames/<dir>/, fw/fh = frame size, up = how far the picture sits above
     centre on phones. "wide" is an optional 16:9 cut used on laptops. */
  var DEF={
    donburi:{dir:'donburi',n:121,fw:576,fh:1024,up:.125,wide:{dir:'donburi-wide',n:90,fw:1280,fh:720}},
    wagyu:{dir:'wagyu',n:121,fw:576,fh:1024,up:.07},
    rolls:{dir:'rolls',n:107,fw:576,fh:1024,up:.09}
  };
  var KEY=12, PAR=6;              // one key frame every KEY frames; PAR downloads at a time
  var pad=function(n){return ('00'+n).slice(-3)};
  var cv=document.getElementById('cv'), cx=cv.getContext('2d',{alpha:false});
  var stage=document.getElementById('stage');
  var hero=document.querySelector('.hero'), bar=document.querySelector('.bar'), railbox=document.getElementById('railbox');
  var rail=document.getElementById('rail'), ld=document.getElementById('ld'), intro=document.getElementById('intro');
  var W=0,H=0,drawn='',started=false,act=0,busy=0;

  var SC=[].map.call(document.querySelectorAll('.scene'),function(el){
    var d=DEF[el.dataset.scene], v=(WIDE&&d.wide&&!window.__F)?d.wide:d;
    return {el:el,dir:v.dir,up:d.up||.085,fw:v.fw,fh:v.fh,full:v.fw/v.fh>1,n:v.n,imgs:[],st:[],warm:[],cur:0,top:0,len:1,
            caps:[].slice.call(el.querySelectorAll('.cap'))};
  });
  function srcOf(s,k){ return window.__F?window.__F[s.dir][k]:'frames/'+s.dir+'/f'+pad(k+1)+'.webp?v='+FV }

  /* ---------- loading ---------- */
  function fetchFrame(s,k){
    s.st[k]=1; busy++;
    var im=new Image(); im.decoding='async';
    im.onload=function(){ s.st[k]=2; busy--; drawn=''; progress(); pump() };
    im.onerror=function(){ s.st[k]=3; busy--; progress(); pump() };
    im.src=srcOf(s,k); s.imgs[k]=im;
  }
  // next frame worth fetching. Order: the scene on screen first (its key frames, then every second
  // frame), then a skeleton of the other scenes, then everything in between — always starting
  // from the frame nearest the playhead
  function pick(s,pass){
    var c=Math.round(s.cur), best=-1, bd=1e9;
    for(var k=0;k<s.n;k++){
      if(s.st[k])continue;
      if(pass===0&&k%KEY&&k!==s.n-1)continue;
      if(pass===1&&k%2)continue;
      var dist=Math.abs(k-c); if(dist<bd){bd=dist;best=k}
    }
    return best;
  }
  function next(){
    var others=[],d,k,i;
    for(d=1;d<SC.length;d++){ if(act+d<SC.length)others.push(act+d); if(act-d>=0)others.push(act-d) }
    var plan=[[[act],0],[[act],1],[others,0],[[act],2],[others,1],[others,2]];
    for(i=0;i<plan.length;i++) for(d=0;d<plan[i][0].length;d++){
      k=pick(SC[plan[i][0][d]],plan[i][1]); if(k>=0)return [SC[plan[i][0][d]],k];
    }
    return null;
  }
  function pump(){ var t; while(busy<PAR&&(t=next()))fetchFrame(t[0],t[1]) }
  var T0=Date.now(), INTRO_MIN=3400, INTRO_MAX=6500;
  function progress(){
    if(started)return;
    var s=SC[0],need=0,got=0;
    for(var k=0;k<s.n;k++){ if(k%KEY===0||k===s.n-1){ need++; if(s.st[k]>=2)got++ } }
    ld.style.transform='scaleX('+(got/need).toFixed(3)+')';
    if(got>=need) setTimeout(start,Math.max(500,INTRO_MIN-(Date.now()-T0)));
  }
  // decode the frames the playhead is about to reach, off the main thread
  function warm(s){
    var c=Math.round(s.cur);
    for(var k=Math.max(0,c-6);k<=Math.min(s.n-1,c+14);k++){
      if(s.st[k]===2&&!s.warm[k]){ s.warm[k]=1; var im=s.imgs[k]; if(im.decode)im.decode().catch(function(){}) }
    }
  }

  /* ---------- drawing ---------- */
  function measure(){
    for(var i=0;i<SC.length;i++){ SC[i].top=SC[i].el.offsetTop; SC[i].len=Math.max(1,SC[i].el.offsetHeight-H) }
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
  function place(s,img,a){
    var cw=cv.width,ch=cv.height,wide=W>=900,z,dw,dh,dx,dy,col=false;
    if(wide&&s.full){ z=Math.max(cw/s.fw,ch/s.fh); dw=s.fw*z; dh=s.fh*z; dx=(cw-dw)/2+cw*.1; dy=(ch-dh)/2 }
    else if(wide){ z=ch/s.fh*1.04; dw=s.fw*z; dh=s.fh*z; dx=cw*.68-dw/2; dy=(ch-dh)/2; col=true }
    else{ z=Math.max(cw/s.fw,ch/s.fh)*1.02; dw=s.fw*z; dh=s.fh*z; dx=(cw-dw)/2; dy=(ch-dh)/2-ch*s.up }
    cx.globalAlpha=a; cx.drawImage(img,dx,dy,dw,dh);
    box=[dx,dy,dw,dh,col];
  }
  function edges(){
    if(!box||!box[4])return; var x=box[0],w=box[2],e=w*.28,g,ch=cv.height;
    cx.globalAlpha=1;
    g=cx.createLinearGradient(x,0,x+e,0); g.addColorStop(0,'#050505'); g.addColorStop(1,'rgba(5,5,5,0)'); cx.fillStyle=g; cx.fillRect(x-2,0,e+2,ch);
    g=cx.createLinearGradient(x+w-e,0,x+w,0); g.addColorStop(0,'rgba(5,5,5,0)'); g.addColorStop(1,'#050505'); cx.fillStyle=g; cx.fillRect(x+w-e,0,e+2,ch);
  }
  function draw(si,f,al){
    var s=SC[si], a=Math.floor(f), t=f-a, ia=ready(s,a), ib=-1;
    // blend only between two real neighbours; while gaps are still loading just hold the nearest frame
    if(ia===a&&a+1<s.n&&s.st[a+1]===2&&t>.04)ib=a+1;
    var key=si+':'+ia+':'+ib+':'+(ib<0?0:Math.round(t*16))+':'+Math.round(al*40); if(key===drawn)return; drawn=key;
    cx.globalAlpha=1; cx.fillStyle='#050505'; cx.fillRect(0,0,cv.width,cv.height);
    if(ia<0||al<=.01)return;
    place(s,s.imgs[ia],al); if(ib>=0) place(s,s.imgs[ib],al*t); edges();
  }
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  var tickN=0, lastAct=-1;
  function tick(){
    size(); if((tickN++&63)===0)measure();
    var y=window.pageYOffset||document.documentElement.scrollTop||0, i, al=1, last=SC[SC.length-1];
    var filmEnd=last.top+last.len+H, off=y>filmEnd+H*.2;
    act=0; for(i=1;i<SC.length;i++) if(y>SC[i].top-H*.5) act=i;
    for(i=0;i<SC.length;i++){
      var s=SC[i], top=s.top, len=s.len, lead=(i===0?.35:.5)*H;
      var p=clamp((y-top+lead)/(len+lead-(i<SC.length-1?H*.5:0)),0,1), target=p*(s.n-1);
      s.cur+=(target-s.cur)*.2; if(Math.abs(target-s.cur)<.01)s.cur=target;
      if(i===act){
        if(i>0) al*=clamp((y-(top-H*.5))/(H*.28),0,1);
        if(i<SC.length-1) al*=clamp((SC[i+1].top-H*.5-y)/(H*.28),0,1);
      }
      var sp=(y-top)/len;
      for(var c=0;c<s.caps.length;c++){
        var el=s.caps[c], a=+el.dataset.in, b=+el.dataset.out, f=.07;
        var o=clamp((sp-a)/f,0,1)*clamp((b-sp)/f,0,1);
        if(sp<-.3||sp>1.3)o=0;
        if(el._o!==o){ el._o=o;
          el.style.opacity=o.toFixed(3);
          el.style.transform='translate3d(0,'+((1-o)*(sp<a+f?26:-18)).toFixed(1)+'px,0)';
          el.style.visibility=o>0?'visible':'hidden';
          el.style.pointerEvents=(o>.6&&el.classList.contains('card'))?'auto':'none';
        }
      }
    }
    if(act!==lastAct){ lastAct=act; pump() }
    if(off!==stage._off){ stage._off=off; stage.classList.toggle('off',off); railbox.classList.toggle('hide',off) }
    if(!off){ warm(SC[act]); draw(act,SC[act].cur,al) }
    var ho=clamp(1-y/(H*.45),0,1); if(ho!==hero._o){ hero._o=ho; hero.style.opacity=ho.toFixed(3) }
    var on=y>H*.4, solid=y>filmEnd-H*.2;
    if(on!==bar._on){ bar._on=on; bar.classList.toggle('on',on) }
    if(solid!==bar._solid){ bar._solid=solid; bar.classList.toggle('solid',solid) }
    if(!off) rail.style.transform='scaleY('+clamp(y/Math.max(1,filmEnd-H),0,1).toFixed(4)+')';
    requestAnimationFrame(tick);
  }
  function start(){ if(started)return; started=true; intro.classList.add('done'); document.body.classList.remove('lock') }

  window.addEventListener('resize',size); size();
  pump(); setTimeout(start,INTRO_MAX);
  requestAnimationFrame(tick);
})();
