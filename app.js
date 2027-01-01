/* ORI — menu, order and reservations. The data lives in menu-data.js. */
(function(){
  var D=window.ORI, $=function(id){return document.getElementById(id)};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var money=function(v){ return (Math.round(v*100)%100===0)?String(Math.round(v)):v.toFixed(2) };
  var priceHTML=function(v){ return money(v)+'<small>'+esc(D.currency)+'</small>' };

  /* ---------- menu ---------- */
  var chips=$('chips'), cats=$('cats'), ITEMS={};
  D.menu.forEach(function(c){
    var b=document.createElement('button'); b.type='button'; b.textContent=c.short||c.name; b.dataset.c=c.id; chips.appendChild(b);
    var h='<section class="cat" id="c-'+c.id+'"><header><h3>'+esc(c.name)+'</h3><span>'+(c.unit?esc(c.unit)+' · ':'')+c.items.length+' dishes</span></header>';
    if(c.film){ var fi=c.items[c.film.item]||c.items[0], fk=c.id+':'+c.items.indexOf(fi);
      h+='<div class="feat"><video class="film" muted playsinline preload="none" poster="'+esc(c.film.poster)+'?v=1" data-src="'+esc(c.film.src)+'?v=1" aria-label="'+esc(c.film.title)+'"></video>'+
         '<button class="playbtn" type="button" aria-label="Play the clip"></button>'+
         '<div class="feat-in"><h4>'+esc(c.film.title)+'</h4><p>'+esc(c.film.line||'')+'</p>'+
         '<div class="dish"><div><div class="n">'+esc((fi.n?fi.n+' · ':'')+c.name+((fi.unit||c.unit)?' · '+(fi.unit||c.unit):''))+'</div><h3>'+esc(fi.name)+'</h3></div><div class="pr">'+priceHTML(fi.p)+'</div></div>'+
         '<div class="acts"><button class="btn" type="button" data-add="'+fk+'">Add to order</button></div></div></div>';
    }
    else if(c.img) h+='<figure class="catimg"><img src="'+esc(c.img)+'?v=1" alt="'+esc(c.alt||c.name)+'" loading="lazy" decoding="async" width="5" height="4"></figure>';
    c.items.forEach(function(it,i){
      var key=c.id+':'+i; ITEMS[key]={it:it,cat:c};
      h+='<div class="it" data-k="'+key+'"><div class="nm">'+(it.n?'<i>'+esc(it.n)+'</i>':'')+esc(it.name)+(it.unit?'<u>'+esc(it.unit)+'</u>':'')+(it.tag?'<em>'+esc(it.tag)+'</em>':'')+'</div>'+
         '<div class="pr">'+priceHTML(it.p)+'</div>'+(it.d?'<p>'+esc(it.d)+'</p>':'')+
         '<button class="add" type="button" aria-label="Add '+esc(it.name)+' to your order"><b></b></button></div>';
    });
    cats.insertAdjacentHTML('beforeend',h+'</section>');
  });

  function goCat(id,flashKey){
    var el=$('c-'+id); if(!el)return;
    el.scrollIntoView({behavior:'smooth',block:'start'});
    if(flashKey){ var r=cats.querySelector('[data-k="'+flashKey+'"]'); if(r){ r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash') } }
  }
  chips.addEventListener('click',function(e){ var b=e.target.closest('button'); if(b)goCat(b.dataset.c) });
  document.addEventListener('click',function(e){
    var g=e.target.closest('[data-goto]'); if(g){ goCat(g.dataset.goto); return }
    var a=e.target.closest('[data-add]'); if(a){ add(a.dataset.add,1); a.textContent='Added'; setTimeout(function(){a.textContent='Add to order'},1600) }
  });

  // highlight the chip of the category on screen
  var catEls=[].slice.call(cats.children), chipEls=[].slice.call(chips.children), curChip=-1;
  function spy(){
    var line=(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--barh'))||62)+70, idx=-1;
    for(var i=0;i<catEls.length;i++){ if(catEls[i].getBoundingClientRect().top<=line) idx=i; else break }
    if(idx!==curChip){
      if(chipEls[curChip])chipEls[curChip].classList.remove('on');
      curChip=idx;
      if(chipEls[idx]){ chipEls[idx].classList.add('on');
        var c=chipEls[idx], want=c.offsetLeft-(chips.clientWidth-c.offsetWidth)/2;
        chips.scrollTo({left:want,behavior:'smooth'}) }
    }
  }
  var spyT=0; window.addEventListener('scroll',function(){ if(!spyT)spyT=requestAnimationFrame(function(){spyT=0;spy()}) },{passive:true});

  /* ---------- omakase ---------- */
  var oma=$('omalist'), rexp=$('r-exp');
  D.omakase.forEach(function(o,i){
    oma.insertAdjacentHTML('beforeend','<article class="ocard"><div class="k">'+esc(o.courses)+'</div><h3>'+esc(o.name)+'</h3><div class="pr">'+priceHTML(o.p)+'</div><p>'+esc(o.d)+'</p><button class="tlink" type="button" data-res="'+i+'">Reserve a seat</button></article>');
    var op=document.createElement('option'); op.value=i; op.textContent=o.name+' · '+money(o.p)+D.currency; rexp.appendChild(op);
  });

  /* ---------- visit ---------- */
  $('v-addr').textContent=D.address;
  $('v-phone').textContent=D.phone; $('v-phone').href='tel:'+D.phone.replace(/[^+\d]/g,'');
  $('v-ig').textContent='@'+D.instagram; $('v-ig').href='https://instagram.com/'+D.instagram;

  /* ---------- order ---------- */
  var cart={}; try{ cart=JSON.parse(sessionStorage.getItem('ori-cart')||'{}')||{} }catch(e){ cart={} }
  Object.keys(cart).forEach(function(k){ if(!ITEMS[k])delete cart[k] });
  var mode='Pickup';
  function save(){ try{ sessionStorage.setItem('ori-cart',JSON.stringify(cart)) }catch(e){} }
  function add(k,n){ if(!ITEMS[k])return; cart[k]=(cart[k]||0)+n; if(cart[k]<=0)delete cart[k]; save(); render() }
  function totals(){ var n=0,t=0; Object.keys(cart).forEach(function(k){ n+=cart[k]; t+=cart[k]*ITEMS[k].it.p }); return {n:n,t:t} }
  function label(k){ var x=ITEMS[k]; return (x.it.n?x.it.n+' ':'')+x.it.name }
  function render(){
    var T=totals();
    $('bagn').textContent=T.n?T.n:'';
    $('ocount').textContent=T.n+(T.n===1?' dish':' dishes');
    $('ototal').innerHTML=priceHTML(T.t);
    $('ctotal').innerHTML=priceHTML(T.t);
    $('obar').classList.toggle('show',T.n>0&&!open);
    [].forEach.call(cats.querySelectorAll('.it'),function(r){
      var q=cart[r.dataset.k]||0, b=r.querySelector('.add'); b.classList.toggle('in',q>0); b.firstChild.textContent=q||'';
    });
    var L=$('lines'), h='';
    Object.keys(cart).forEach(function(k){
      var x=ITEMS[k], q=cart[k];
      h+='<div class="line" data-k="'+k+'"><div class="nm">'+esc(x.it.name)+'<small>'+esc((x.it.n?x.it.n+' · ':'')+x.cat.name+((x.it.unit||x.cat.unit)?' · '+(x.it.unit||x.cat.unit):''))+'</small></div>'+
         '<div class="qty"><button type="button" data-d="-1" aria-label="One less">−</button><span>'+q+'</span><button type="button" data-d="1" aria-label="One more">+</button></div>'+
         '<div class="lp"><span>'+money(x.it.p)+esc(D.currency)+' each</span><span>'+money(x.it.p*q)+esc(D.currency)+'</span></div></div>';
    });
    L.innerHTML=h||'<div class="empty">Your order is empty.<br>Tap the plus next to a dish to add it.</div>';
    $('checkout').hidden=!T.n; $('send').disabled=!T.n; $('send').style.opacity=T.n?1:.4;
  }
  cats.addEventListener('click',function(e){ var b=e.target.closest('.add'); if(b)add(b.parentNode.dataset.k,1) });
  $('lines').addEventListener('click',function(e){ var b=e.target.closest('[data-d]'); if(b)add(b.closest('.line').dataset.k,+b.dataset.d) });
  $('mode').addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b)return; mode=b.dataset.v;
    [].forEach.call(this.children,function(c){c.classList.toggle('on',c===b)}); $('addrfld').hidden=mode!=='Delivery';
  });

  /* ---------- sheets ---------- */
  var open=null, scrim=$('scrim');
  function show(id){ hide(true); open=$(id); open.classList.add('show'); scrim.classList.add('show'); document.body.classList.add('lock'); $('obar').classList.remove('show') }
  function hide(keep){ if(open){ open.classList.remove('show'); open=null } if(!keep){ scrim.classList.remove('show'); document.body.classList.remove('lock'); render() } }
  scrim.addEventListener('click',function(){hide()});
  document.addEventListener('click',function(e){ if(e.target.closest('[data-close]'))hide(); var r=e.target.closest('[data-res]'); if(r){ rexp.value=r.dataset.res; show('reserve') } });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape')hide() });
  $('bagbtn').addEventListener('click',function(){show('cart')});
  $('obar').addEventListener('click',function(){show('cart')});

  /* With a number set, WhatsApp opens on ORI's chat. In demo mode (no number) it still opens
     WhatsApp with the message written, but with no recipient: you pick the chat yourself. */
  function deliver(text){
    var num=(D.whatsapp||'').replace(/\D/g,''), url='https://wa.me/'+num+'?text='+encodeURIComponent(text);
    $('demomsg').textContent=text; $('demolink').href=url;
    var w=null; try{ w=window.open(url,'_blank') }catch(e){}
    if(w){ try{ w.opener=null }catch(e){} hide() } else show('demo');   // blocked pop-up: offer the link instead
  }
  $('send').addEventListener('click',function(){
    var T=totals(), name=$('f-name').value.trim(), addr=$('f-addr').value.trim(), note=$('f-note').value.trim(), err=$('cerr');
    if(!T.n)return;
    if(!name){ err.textContent='Please add your name.'; $('f-name').focus(); return }
    if(mode==='Delivery'&&!addr){ err.textContent='Please add the delivery address.'; $('f-addr').focus(); return }
    err.textContent='';
    var m='Hello ORI, I would like to order:\n\n';
    Object.keys(cart).forEach(function(k){ m+=cart[k]+' x '+label(k)+' ('+ITEMS[k].cat.name+') — '+money(ITEMS[k].it.p*cart[k])+D.currency+'\n' });
    m+='\nTotal: '+money(T.t)+D.currency+'\n'+mode+(mode==='Delivery'?' to: '+addr:'')+'\nName: '+name+(note?'\nNote: '+note:'');
    deliver(m);
  });
  var rd=$('r-date'), now=new Date(), iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
  rd.min=iso(now); rd.value=iso(new Date(now.getTime()+864e5));
  $('rsend').addEventListener('click',function(){
    var o=D.omakase[+rexp.value], name=$('r-name').value.trim(), note=$('r-note').value.trim(), err=$('rerr');
    if(!rd.value){ err.textContent='Please choose a date.'; return }
    if(!name){ err.textContent='Please add your name.'; $('r-name').focus(); return }
    err.textContent='';
    var d=new Date(rd.value+'T12:00:00'), t=$('r-time').value||'', hh=+t.split(':')[0], mm=t.split(':')[1]||'00';
    var time=t?((hh%12)||12)+':'+mm+' '+(hh<12?'AM':'PM'):'';
    var day=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
    deliver('Hello ORI, I would like to reserve:\n\n'+o.name+' ('+o.courses+', '+money(o.p)+D.currency+')\nGuests: '+$('r-guests').value+'\nDate: '+day+(time?'\nTime: '+time:'')+'\nName: '+name+(note?'\nNote: '+note:''));
  });

  render(); spy();
})();
