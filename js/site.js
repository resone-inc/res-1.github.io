(function(){
  var d=document, root=d.documentElement;
  // 表示の動き
  var els=d.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('is-in')})}
  else{
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('is-in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){io.observe(e)});
  }
  // メニュー
  var hd=d.querySelector('.hd'), btn=d.querySelector('.menu-btn');
  function setOpen(o){hd.classList.toggle('nav-open',o);btn.setAttribute('aria-expanded',o?'true':'false');btn.setAttribute('aria-label',o?'メニューを閉じる':'メニューを開く')}
  if(hd&&btn){
    btn.addEventListener('click',function(){setOpen(!hd.classList.contains('nav-open'))});
    hd.querySelectorAll('.gnav a').forEach(function(a){a.addEventListener('click',function(){setOpen(false)})});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'){setOpen(false)}});
    d.addEventListener('click',function(e){if(hd.classList.contains('nav-open')&&!hd.contains(e.target)){setOpen(false)}});
  }
  // 図の切り替え
  var dg=d.getElementById('diagram');
  if(dg){
    var bs=[].slice.call(dg.querySelectorAll('.dg-seg button')), lab=dg.querySelector('.dg-pri-t'), touched=false;
    var setView=function(v){
      var after=v==='after';
      dg.classList.toggle('is-after',after);
      bs.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-v')===v))});
      lab.textContent=after?'足りない分':'内容を知らずに入った保険';
    };
    bs.forEach(function(b){b.addEventListener('click',function(){touched=true;setView(b.getAttribute('data-v'))})});
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if('IntersectionObserver' in window&&!reduce){
      var once=new IntersectionObserver(function(es){es.forEach(function(e){
        if(e.isIntersecting){once.disconnect();setTimeout(function(){if(!touched){setView('after')}},2200)}
      })},{threshold:.6});
      once.observe(dg);
    }
  }
  // トップページ：写真をスクロールに合わせてずらす
  if(d.documentElement.classList.contains('mv')){
    var pb=d.querySelector('.fv-bg'),bd=d.querySelector('.band img'),tk=false;
    var par=function(){tk=false;var vh=window.innerHeight;
      if(pb){var y=window.pageYOffset;if(y<vh*1.2){pb.style.setProperty('--py',(y*.22).toFixed(1)+'px')}}
      if(bd){var r=bd.parentNode.getBoundingClientRect();if(r.bottom>0&&r.top<vh){bd.style.setProperty('--py',(((r.top+r.height/2-vh/2)/vh)*r.height*-.28).toFixed(1)+'px')}}};
    window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(par)}},{passive:true});par();
  }
  // トップのコラム欄：横に送ったとき、下の目印を切り替える
  var colSw=d.querySelector('.col-sw'),colDots=d.querySelectorAll('.col-dots li');
  if(colSw&&colDots.length){
    var colTick=false;
    colSw.addEventListener('scroll',function(){if(colTick)return;colTick=true;requestAnimationFrame(function(){colTick=false;
      var f=colSw.querySelector('li'),w=f?f.offsetWidth+14:1,i=Math.max(0,Math.min(colDots.length-1,Math.round(colSw.scrollLeft/w)));
      for(var k=0;k<colDots.length;k++){colDots[k].className=k===i?'on':''}})},{passive:true});
  }
  // 採用ページ：スクロールに合わせて一覧を進める、3項目に順にチェックを付ける、流れの線
  (function(){
    var rw=d.getElementById('rcWork');if(!rw)return;
    var rpin=rw.querySelector('.rc-pin'),rno=d.getElementById('rcNo'),rbar=d.getElementById('rcBar'),rfl=d.getElementById('rcFlow'),rt=false;
    var rup=function(){rt=false;var r=rw.getBoundingClientRect(),vh=window.innerHeight,p=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-vh)));
      if(r.top<vh*.7){var s=p<.22?1:p<.48?2:p<.74?3:4;if(rpin.getAttribute('data-s')!=s){rpin.setAttribute('data-s',s);if(rno)rno.textContent=s}}
      if(rbar)rbar.style.setProperty('--p',p.toFixed(3));
      if(rfl){var f=rfl.getBoundingClientRect(),fp=Math.max(0,Math.min(1,(vh*.72-f.top)/Math.max(1,f.height))),li=rfl.children;rfl.style.setProperty('--fp',fp.toFixed(3));
        for(var i=0;i<li.length;i++){li[i].classList.toggle('on',fp>=i/li.length+.02)}}};
    window.addEventListener('scroll',function(){if(!rt){rt=true;requestAnimationFrame(rup)}},{passive:true});
    window.addEventListener('resize',rup);rup();
    var rck=d.getElementById('rcCk'),rtalk=d.getElementById('rcTalk');
    if(rck&&rtalk){var rli=rck.children,rgo=function(gap){for(var k=0;k<rli.length;k++){(function(el,ms){setTimeout(function(){el.classList.add('on')},ms)})(rli[k],k*gap)}
        setTimeout(function(){rtalk.classList.add('on')},rli.length*gap+(gap?200:0))};
      var rrm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(rrm||!('IntersectionObserver' in window)){rgo(0)}
      else{var rio=new IntersectionObserver(function(es){if(es[0].isIntersecting){rio.disconnect();rgo(520)}},{threshold:.6});rio.observe(rck)}}
  })();
  // 長い記事：目次へ戻るボタン
  var toc=d.querySelector('.doc .toc');
  if(toc&&('IntersectionObserver' in window)){
    var tw=d.createElement('div'),tb=d.createElement('button');
    tw.className='totoc';tb.type='button';tb.textContent='目次';tb.setAttribute('aria-label','目次へ戻る');
    tw.appendChild(tb);d.body.appendChild(tw);
    var tp=false,tf=false,tu=function(){tw.classList.toggle('is-on',tp&&!tf)},tft=d.querySelector('.ft');
    new IntersectionObserver(function(es){var e=es[0];tp=!e.isIntersecting&&e.boundingClientRect.bottom<0;tu()}).observe(toc);
    if(tft){new IntersectionObserver(function(es){tf=es[0].isIntersecting;tu()}).observe(tft)}
    tb.addEventListener('click',function(){var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;toc.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'})});
  }
  // スマホ下部の固定ボタン：冒頭を過ぎたら出し、相談の案内が見えている間は隠す
  var dock=d.querySelector('.cta-bar');
  if(dock){
    if(!('IntersectionObserver' in window)){dock.classList.add('is-on')}
    else{
      var st={top:false,end:false,foot:false}, upd=function(){dock.classList.toggle('is-on',st.foot||(!st.top&&!st.end))};
      var ft=d.querySelector('.ft');if(ft){new IntersectionObserver(function(es){st.foot=es[0].isIntersecting;upd()}).observe(ft)}
      var topEl=d.querySelector('.fv .act')||d.querySelector('.pg-head')||d.querySelector('.doc h1');
      var endEls=[].slice.call(d.querySelectorAll('#contact .line-box, .cta-sec, .doc .cta, .doc .next'));
      if(topEl){st.top=true;new IntersectionObserver(function(es){st.top=es[0].isIntersecting;upd()}).observe(topEl)}
      if(endEls.length){
        var seen={};
        var eo=new IntersectionObserver(function(es){es.forEach(function(e){seen[endEls.indexOf(e.target)]=e.isIntersecting});st.end=Object.keys(seen).some(function(k){return seen[k]});upd()},{threshold:.15});
        endEls.forEach(function(e){eo.observe(e)});
      }
      upd();
    }
  }
  // よくあるご質問：開閉をなめらかに
  (function(){
    var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
    var list=d.querySelectorAll('.qa details');
    if(rm||!list.length||!Element.prototype.animate)return;
    Array.prototype.forEach.call(list,function(el){
      var sm=el.querySelector('summary'),an=null,closing=false;
      if(!sm)return;
      el.style.overflow='hidden';
      function closedH(){return sm.offsetHeight+(el.offsetHeight-el.clientHeight)}
      function run(from,to,done){
        if(an){an.cancel()}
        el.style.height=from+'px';
        var a=el.animate({height:[from+'px',to+'px']},{duration:Math.min(420,220+Math.abs(to-from)*.5),easing:'cubic-bezier(.3,.1,.2,1)'});
        an=a;
        a.onfinish=function(){if(an!==a)return;an=null;el.style.height='';done&&done()};
        a.oncancel=function(){if(an===a){an=null}};
      }
      sm.addEventListener('click',function(e){
        e.preventDefault();
        var from=el.offsetHeight;
        if(el.open&&!closing){
          closing=true;el.classList.add('closing');
          run(from,closedH(),function(){el.open=false;closing=false;el.classList.remove('closing')});
        }else{
          closing=false;el.classList.remove('closing');
          el.open=true;el.style.height='';
          var to=el.offsetHeight;
          run(from,to);
        }
      });
    });
  })();
  // ページを開いたときは先頭から
  try{history.scrollRestoration='manual'}catch(e){}
  addEventListener('pageshow',function(){if(!location.hash){scrollTo(0,0)}});
})();
