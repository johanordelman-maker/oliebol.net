/* Scroll-motion voor oliebol.net – vanilla JS, geen libraries. Alleen transform/opacity (compositor). */
(function(){
  var d=document.documentElement; window.__m=1;
  var motion=d.classList.contains('motion');
  var $=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var header=document.getElementById('kop');
  /* scroll: voortgangsbalk, compacte kop, parallax (1 rAF per frame, passive) */
  var py=document.querySelector('.photo .pframe img'), hero=document.querySelector('.hero'), heroVis=true, ticking=false, compact=false;
  function frame(){
    ticking=false; var y=window.pageYOffset||0, max=Math.max(1,d.scrollHeight-innerHeight);
    if(header){
      header.style.setProperty('--prog',(y/max).toFixed(4));
      var c=compact?y>40:y>90; if(c!==compact){compact=c;header.classList.toggle('compact',c)}
    }
    if(motion&&py&&heroVis){py.style.setProperty('--py',(-Math.min(y,700)*.07).toFixed(1)+'px')}
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',onScroll,{passive:true}); addEventListener('resize',onScroll,{passive:true}); frame();
  if(!motion)return;
  /* stagger-index */
  $('.grid .card').forEach(function(el,i){el.style.setProperty('--i',i%5)});
  $('.band li').forEach(function(el,i){el.style.setProperty('--i',i)});
  $('.hours tr').forEach(function(el,i){el.style.setProperty('--i',i)});
  $('.band li').forEach(function(){});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){var t=e.target;t.classList.add('in');io.unobserve(t);
      var done=function(ev){if(ev.target===t||t.contains(ev.target)){}};
      setTimeout(function(){t.classList.add('done')},1700);}
  })},{rootMargin:'0px 0px -8% 0px',threshold:.05});
  $('.reveal,.band').forEach(function(el){io.observe(el)});
  /* aanwezig-in-beeld: pauzeren van oneindige animaties */
  var vio=new IntersectionObserver(function(es){es.forEach(function(e){
    e.target.classList.toggle('vis',e.isIntersecting);
    if(e.target===hero)heroVis=e.isIntersecting;
  })});
  $('.band,.herken figure').forEach(function(el){vio.observe(el)}); if(hero)vio.observe(hero);
  /* poedersuiker: zeer subtiel, canvas, pauzeert buiten beeld */
  var cv=document.querySelector('.sugar'); if(!cv||!cv.getContext)return;
  var cx=cv.getContext('2d'),W=0,H=0,dpr=Math.min(devicePixelRatio||1,1.5),P=[],run=false,last=0;
  function size(){var r=hero.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.round(Math.min(34,W/42));P=[];for(var i=0;i<n;i++)P.push(mk(true))}
  function mk(init){return{x:Math.random()*W,y:init?Math.random()*H:-8,r:.6+Math.random()*1.5,v:9+Math.random()*16,s:Math.random()*6.28,a:.18+Math.random()*.3,w:.4+Math.random()*.8}}
  function tick(t){
    if(!run)return; var dt=Math.min(.05,(t-last)/1000||0); last=t; cx.clearRect(0,0,W,H);
    for(var i=0;i<P.length;i++){var p=P[i];p.y+=p.v*dt;p.s+=dt*p.w;p.x+=Math.sin(p.s)*10*dt;if(p.y>H+8)P[i]=p=mk(false);
      cx.globalAlpha=p.a;cx.fillStyle='#fff6df';cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill()}
    requestAnimationFrame(tick)}
  function go(on){if(on&&!run&&!document.hidden){run=true;last=performance.now();requestAnimationFrame(tick)}else if(!on){run=false}}
  size(); var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(size,250)});
  new IntersectionObserver(function(es){go(es[0].isIntersecting)}).observe(hero);
  document.addEventListener('visibilitychange',function(){go(!document.hidden&&heroVis)});
})();
