/* ORI — the scroll film.
   Each .scene section owns a folder of frames; scrolling through the section scrubs them on one
   fixed canvas. Scenes load when you get near them and are released when you are far away, so a
   phone never holds all three in memory at once. */
(function(){
  var LOGO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 443 200" fill="currentColor" role="img" aria-label="ORI"><circle cx="100.5" cy="100" r="92.25" fill="none" stroke="currentColor" stroke-width="15.5"/><rect x="212" width="15.5" height="200"/><path d="M227 7.75H298.5A54.25 54.25 0 0 1 298.5 116.25H241" fill="none" stroke="currentColor" stroke-width="15.5"/><path d="M279.5 112 300 112 371 200 351.5 200Z"/><rect x="383" width="15.5" height="200"/><rect x="413" width="30" height="15.5"/></svg>';
  [].forEach.call(document.querySelectorAll('[data-logo]'),function(el){el.innerHTML=LOGO});

  var WIDE=window.innerWidth>=900;
  /* n = number of frames in frames/<dir>/, fw/fh = frame size, up = how far the picture sits above
     centre on phones. "wide" is an optional 16:9 cut used on laptops. */
  var DEF={
    donburi:{dir:'donburi',n:72,fw:640,fh:1138,up:.125,wide:{dir:'donburi-wide',n:60,fw:1280,fh:720}},
    wagyu:{dir:'wagyu',n:72,fw:640,fh:1138,up:.07},
    rolls:{dir:'rolls',n:72,fw:640,fh:1138,up:.09}
  };
  var pad=function(n){return ('00'+n).slice(-3)};
  var cv=document.getElementById('cv'), cx=cv.getContext('2d',{alpha:false});
  var stage=document.getElementById('stage');
  var hero=document.querySelector('.hero'), bar=document.querySelector('.bar'), railbox=document.getElementById('railbox');
  var rail=document.getElementById('rail'), ld=document.getElementById('ld'), intro=document.getElementById('intro');
  var W=0,H=0,drawn='',started=false;

  var SC=[].map.call(document.querySelectorAll('.scene'),function(el){
    var d=DEF[el.dataset.scene], v=(WIDE&&d.wide&&!window.__F)?d.wide:d;
    return {el:el,dir:v.dir,up:d.up||.085,fw:v.fw,fh:v.fh,full:v.fw/v.fh>1,n:v.n,imgs:[],ok:[],got:0,state:0,cur:0,
            caps:[].slice.call(el.querySelectorAll('.cap'))};
  });

  function srcOf(s,k){ return window.__F?window.__F[s.dir][k]:'frames/'+s.dir+'/f'+pad(k+1)+'.webp?v=1' }
  function load(s,cb){
    if(s.state)return; s.state=1; s.got=0;
    var order=[],k; for(k=0;k<s.n;k+=8)order.push(k); for(k=0;k<s.n;k++)if(k%8)order.push(k);
    order.forEach(function(k){
      var im=new Image(); im.decoding='async';
      im.onload=function(){ if(s.imgs[k]!==im)return; s.ok[k]=1; s.got++; drawn=''; if(cb)cb(s.got/s.n) };
      im.onerror=function(){ s.got++; if(cb)cb(s.got/s.n) };
      im.src=srcOf(s,k); s.imgs[k]=im;
    });
  }
  function unload(s){
    if(!s.state)return;
    for(var k=0;k<s.imgs.length;k++){ if(s.imgs[k]){ s.imgs[k].onload=s.imgs[k].onerror=null; s.imgs[k].src='' } }
    s.imgs=[]; s.ok=[]; s.got=0; s.state=0;
  }
  function size(){
    var w=stage.clientWidth,h=stage.clientHeight;
    if(w===W&&h===H)return;
    W=w;H=h;
    var k=Math.min(window.devicePixelRatio||1,2), cw=Math.round(w*k), ch=Math.round(h*k), cap=1600;
    if(Math.max(cw,ch)>cap){var z=cap/Math.max(cw,ch);cw=Math.round(cw*z);ch=Math.round(ch*z)}
    cv.width=cw;cv.height=ch;drawn='';
  }
  function nearest(s,i){ if(s.ok[i])return i; for(var d=1;d<s.n;d++){ if(i-d>=0&&s.ok[i-d])return i-d; if(i+d<s.n&&s.ok[i+d])return i+d } return -1 }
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
    var s=SC[si], a=Math.floor(f), b=Math.min(s.n-1,a+1), t=f-a, ia=nearest(s,a), ib=nearest(s,b);
    var key=si+':'+ia+':'+ib+':'+Math.round(t*20)+':'+Math.round(al*40); if(key===drawn)return; drawn=key;
    cx.globalAlpha=1; cx.fillStyle='#050505'; cx.fillRect(0,0,cv.width,cv.height);
    if(ia<0||al<=.01)return;
    place(s,s.imgs[ia],al); if(ib>=0&&ib!==ia&&t>.02) place(s,s.imgs[ib],al*t); edges();
  }
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function tick(){
    size();
    var y=window.pageYOffset||document.documentElement.scrollTop||0, i, act=0, al=1, last=SC[SC.length-1];
    var filmEnd=last.el.offsetTop+last.el.offsetHeight, off=y>filmEnd+H*.2;
    for(i=1;i<SC.length;i++) if(y>SC[i].el.offsetTop-H*.5) act=i;
    for(i=0;i<SC.length;i++){
      var s=SC[i], top=s.el.offsetTop, len=s.el.offsetHeight-H, lead=(i===0?.35:.5)*H;
      // keep the scene you are in and its neighbours; let go of the far ones
      if(started){ if(Math.abs(i-act)<=1) load(s); else unload(s) }
      var p=clamp((y-top+lead)/(len+lead-(i<SC.length-1?H*.5:0)),0,1), target=p*(s.n-1);
      s.cur+=(target-s.cur)*.16; if(Math.abs(target-s.cur)<.01)s.cur=target;
      if(i===act){
        if(i>0) al*=clamp((y-(top-H*.5))/(H*.28),0,1);
        if(i<SC.length-1) al*=clamp((SC[i+1].el.offsetTop-H*.5-y)/(H*.28),0,1);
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
    stage.classList.toggle('off',off);
    if(!off) draw(act,SC[act].cur,al);
    hero.style.opacity=clamp(1-y/(H*.45),0,1).toFixed(3);
    bar.classList.toggle('on',y>H*.4);
    bar.classList.toggle('solid',y>filmEnd-H*.2);
    railbox.classList.toggle('hide',off);
    rail.style.transform='scaleY('+clamp(y/Math.max(1,filmEnd-H),0,1).toFixed(4)+')';
    requestAnimationFrame(tick);
  }
  function start(){ if(started)return; started=true; intro.classList.add('done'); document.body.classList.remove('lock') }

  // the intro waits for the first scene only
  // and never ends before INTRO ms, so the logo has time to land
  var T0=Date.now(), INTRO=4200;
  load(SC[0],function(p){ ld.style.transform='scaleX('+p.toFixed(3)+')'; if(p>=1)setTimeout(start,Math.max(600,INTRO-(Date.now()-T0))) });
  setTimeout(start,10000);
  window.addEventListener('resize',size); size(); requestAnimationFrame(tick);
})();
