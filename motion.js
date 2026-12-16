/* ===========================================
   Portfolio Maker - Shared Motion
   Exposes: window.PortfolioMotion
   =========================================== */
(function () {
  'use strict';

  window.PortfolioMotion = window.PortfolioMotion || {};

  function css(accent) {
    const a = accent || '#4F46E5';
    return `
    :root{
      --dur-fast:150ms;--dur-base:300ms;--dur-slow:700ms;
      --ease-out:cubic-bezier(0.22,1,0.36,1);
      --ease-loop:ease-in-out;
      --reveal-dist:24px;
      --motion-accent:${a};
    }
    html{scroll-behavior:smooth;}
    .pm-progress{position:fixed;top:0;left:0;height:2px;width:0;background:var(--motion-accent,${a});z-index:9999;pointer-events:none;transform:translateZ(0);}
    .js [data-anim]{opacity:0;will-change:opacity,transform;transition-property:opacity,transform;transition-duration:var(--dur-slow);transition-timing-function:var(--ease-out);}
    .js [data-anim="fade-up"]{transform:translate3d(0,var(--reveal-dist),0);}
    .js [data-anim="fade-in"]{transform:none;}
    .js [data-anim="slide-left"]{transform:translate3d(var(--reveal-dist),0,0);}
    .js [data-anim="slide-right"]{transform:translate3d(calc(var(--reveal-dist)*-1),0,0);}
    .js [data-anim="scale-in"]{transform:scale(.96);}
    .js [data-anim="blur-in"]{transform:translate3d(0,12px,0);filter:blur(6px);transition-property:opacity,transform,filter;}
    .js [data-anim].is-visible{opacity:1;transform:none;filter:none;}
    .js [data-delay="1"]{transition-delay:80ms;}
    .js [data-delay="2"]{transition-delay:160ms;}
    .js [data-delay="3"]{transition-delay:240ms;}
    .js [data-delay="4"]{transition-delay:320ms;}
    .js [data-delay="5"]{transition-delay:400ms;}
    .js [data-delay="6"]{transition-delay:480ms;}
    .pm-hero [data-anim]{transition-duration:600ms;}
    a,button,.btn,[role="button"]{transition:color var(--dur-fast) ease,background-color var(--dur-fast) ease,border-color var(--dur-fast) ease,box-shadow var(--dur-base) var(--ease-out),transform var(--dur-fast) var(--ease-out),opacity var(--dur-fast) ease;}
    a:not(.btn):not(.nav-pill):not(.brand):not(.social-link){text-decoration-thickness:1px;text-underline-offset:3px;}
    a:not(.btn):hover{text-decoration-thickness:2px;}
    button:hover,.btn:hover,[role="button"]:hover{transform:translateY(-2px);}
    button:active,.btn:active,[role="button"]:active{transform:translateY(0);}
    button:focus-visible,a:focus-visible,[role="button"]:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid var(--motion-accent,${a});outline-offset:3px;}
    .pm-card{transition:transform var(--dur-base) var(--ease-out),box-shadow var(--dur-base) var(--ease-out);}
    .pm-card:hover{transform:translateY(-4px);}
    img{max-width:100%;height:auto;}
    .pm-no-motion .pm-progress{display:none;}
    @media (prefers-reduced-motion: reduce){
      html{scroll-behavior:auto !important;}
      *,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}
      .js [data-anim]{opacity:1 !important;transform:none !important;filter:none !important;}
      .pm-progress{display:none !important;}
    }
    html.pm-no-motion *,html.pm-no-motion *::before,html.pm-no-motion *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}
    html.pm-no-motion .js [data-anim]{opacity:1 !important;transform:none !important;filter:none !important;}
    html.pm-no-motion .pm-progress{display:none !important;}
    .pm-motion-btn{position:fixed;right:16px;bottom:16px;z-index:9998;padding:8px 12px;font:600 12px/1.2 system-ui,-apple-system,sans-serif;border-radius:999px;border:1px solid rgba(0,0,0,.15);background:rgba(255,255,255,.92);color:#111;box-shadow:0 4px 14px rgba(0,0,0,.12);cursor:pointer;}
    .pm-motion-btn:hover{transform:none;}
    @media print{.pm-progress,.pm-motion-btn{display:none !important;}}
  `;
  }

  function script(opts) {
    const options = opts || {};
    const showToggle = !!options.showToggle;
    const defaultOn = options.defaultOn !== false;
    const respectStored = !!options.respectStored;
    const key = options.storageKey || 'pm-motion';
    return `
<script>
(function(){
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stored = null;
  if (${respectStored ? 'true' : 'false'}) { try { stored = localStorage.getItem(${JSON.stringify(key)}); } catch(e) {} }
  var on = !reduce && (stored ? stored === 'on' : ${defaultOn ? 'true' : 'false'});
  function apply(){
    document.documentElement.classList.toggle('pm-no-motion', !on);
    var btn = document.getElementById('pmMotionBtn');
    if (btn) { btn.textContent = 'Animations: ' + (on ? 'On' : 'Off'); btn.setAttribute('aria-pressed', String(on)); }
  }
  apply();
  if (${showToggle ? 'true' : 'false'}) {
    var b = document.createElement('button');
    b.id='pmMotionBtn'; b.className='pm-motion-btn'; b.type='button';
    b.setAttribute('aria-pressed', String(on));
    b.addEventListener('click', function(){ on=!on; try{localStorage.setItem(${JSON.stringify(key)}, on?'on':'off');}catch(e){} apply(); location.reload(); });
    document.addEventListener('DOMContentLoaded', function(){ document.body.appendChild(b); apply(); });
  }
  function ready(fn){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fn,{once:true}); else fn(); }
  ready(function(){
    var bar = document.querySelector('.pm-progress');
    function updateBar(){
      if(!bar) return;
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = max > 0 ? ((h.scrollTop || document.body.scrollTop) / max * 100) + '%' : '0%';
    }
    if(!bar){ bar=document.createElement('div'); bar.className='pm-progress'; document.body.appendChild(bar); }
    if(bar){ updateBar(); window.addEventListener('scroll', updateBar, {passive:true}); window.addEventListener('resize', updateBar); }

    var reduceNow = function(){ return !on || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); };
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-anim]'));
    var staggerParents = Array.prototype.slice.call(document.querySelectorAll('[data-stagger]'));
    staggerParents.forEach(function(p){
      var kids = Array.prototype.slice.call(p.children);
      kids.forEach(function(k,i){ if(!k.hasAttribute('data-anim')) k.setAttribute('data-anim','fade-up'); if(!k.hasAttribute('data-delay')) k.setAttribute('data-delay', String(Math.min(i+1,6))); });
    });
    items = Array.prototype.slice.call(document.querySelectorAll('[data-anim]'));
    if(reduceNow()){ items.forEach(function(el){ el.classList.add('is-visible'); }); }
    else if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
            setTimeout(function(){ entry.target.style.willChange='auto'; }, 800);
          }
        });
      }, {threshold:0.12, rootMargin:'0px 0px -8% 0px'});
      items.forEach(function(el){ io.observe(el); });
    } else {
      items.forEach(function(el){ el.classList.add('is-visible'); });
    }

    // count up
    function parseNum(text){ var m = String(text||'').replace(/,/g,'').match(/-?\\d+(?:\\.\\d+)?/); return m ? {num:parseFloat(m[0]), full:m[0]} : null; }
    var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    function runCounter(el){
      if(el.__counted || reduceNow()) return;
      el.__counted = true;
      var info = parseNum(el.getAttribute('data-count') || el.textContent);
      if(!info) return;
      var target = info.num; var suffix = String(el.getAttribute('data-count') || el.textContent).replace(info.full,'');
      var prefix = String(el.getAttribute('data-count-prefix') || '');
      var start = null; var dur = 1200;
      function tick(ts){ if(!start) start=ts; var p=Math.min((ts-start)/dur,1); var ease=1-Math.pow(1-p,3); var val = target * ease; var out = Math.abs(target % 1) > 0 ? val.toFixed(1) : Math.round(val).toString(); el.textContent = prefix + out + suffix; if(p<1) requestAnimationFrame(tick); else el.textContent = (el.getAttribute('data-count') || (prefix + info.full + suffix)); }
      requestAnimationFrame(tick);
    }
    if('IntersectionObserver' in window && counters.length){
      var cio = new IntersectionObserver(function(entries){ entries.forEach(function(e){ if(e.isIntersecting){ runCounter(e.target); cio.unobserve(e.target); } }); }, {threshold:0.4});
      counters.forEach(function(el){ cio.observe(el); });
    }

    // progress bars
    var bars = Array.prototype.slice.call(document.querySelectorAll('[data-bar]'));
    bars.forEach(function(b){ var w=b.getAttribute('data-bar')||'0'; b.style.width='0%'; b.dataset.barTarget=w; });
    function runBar(el){ if(el.__barred || reduceNow()){ el.style.width=(el.dataset.barTarget||0)+'%'; return; } el.__barred=true; requestAnimationFrame(function(){ el.style.width=(el.dataset.barTarget||0)+'%'; }); }
    if('IntersectionObserver' in window && bars.length){
      var bio = new IntersectionObserver(function(entries){ entries.forEach(function(e){ if(e.isIntersecting){ runBar(e.target); bio.unobserve(e.target); } }); }, {threshold:0.3});
      bars.forEach(function(el){ bio.observe(el); });
    } else { bars.forEach(runBar); }

    // smooth anchors
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if(!a) return;
      var id = a.getAttribute('href');
      if(!id || id === '#') return;
      var target = document.querySelector(id);
      if(!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({top: Math.max(0, top), behavior: reduceNow() ? 'auto' : 'smooth'});
      history.pushState && history.pushState(null,'',id);
    });

    // active nav
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav-link]'));
    var sections = navLinks.map(function(l){ var id=(l.getAttribute('href')||'').slice(1); return id?document.getElementById(id):null; }).filter(Boolean);
    function setActive(){
      var y = window.pageYOffset + 120; var currentId='';
      sections.forEach(function(s){ if(s.offsetTop <= y) currentId=s.id; });
      navLinks.forEach(function(l){ var onLink = l.getAttribute('href') === '#'+currentId; l.classList.toggle('is-active', onLink); if(onLink) l.setAttribute('aria-current','true'); else l.removeAttribute('aria-current'); });
    }
    if(navLinks.length){ setActive(); window.addEventListener('scroll', setActive, {passive:true}); }
  });
})();
</script>`;
  }

  window.PortfolioMotion.css = css;
  window.PortfolioMotion.script = script;
})(); 
