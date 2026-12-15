(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* header, progress bar, parallax */
var header=$('.site-header'),bar=$('#progress'),pars=$$('[data-par]');
function onScroll(){
  var y=window.scrollY,h=document.documentElement.scrollHeight-window.innerHeight;
  if(header)header.classList.toggle('scrolled',y>20);
  if(bar)bar.style.width=(h>0?y/h*100:0)+'%';
  if(reduce)return;
  pars.forEach(function(el){
    var r=el.getBoundingClientRect();
    if(r.bottom<0||r.top>window.innerHeight)return;
    var p=(r.top+r.height/2-window.innerHeight/2)/window.innerHeight;
    var img=el.firstElementChild;if(img)img.style.transform='translateY('+(p*-9)+'%)';
  });
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* menu overlay */
var ov=$('#overlay'),mb=$('#menuBtn'),cb=$('#closeBtn');
function menu(open){ov.classList.toggle('open',open);mb.setAttribute('aria-expanded',open);document.body.style.overflow=open?'hidden':''}
if(mb){mb.addEventListener('click',function(){menu(true)});cb.addEventListener('click',function(){menu(false)});
  $$('a',ov).forEach(function(a){a.addEventListener('click',function(){menu(false)})});}
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(ov)menu(false);closeLb()}});

/* image reveals (images only) */
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12}):null;
/* reveal targets are clipped, so watch their parent and reveal the image when it comes into view */
var rio=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target._rv.classList.add('in');rio.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px -12% 0px'}):null;
$$('.rv-img').forEach(function(el){if(rio){el.parentElement._rv=el;rio.observe(el.parentElement)}else el.classList.add('in')});

/* count up */
var cio=io&&new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting)return;var el=e.target,to=+el.dataset.count,suf=el.dataset.suffix||'',t0=null;cio.unobserve(el);
  if(reduce){el.textContent=to+suf;return}
  (function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1400,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(step)})(performance.now());
})},{threshold:.6});
$$('[data-count]').forEach(function(el){if(cio)cio.observe(el);else el.textContent=el.dataset.count+(el.dataset.suffix||'')});

/* wish tabs */
var tabs=$$('.tabs button');
tabs.forEach(function(t){t.addEventListener('click',function(){
  tabs.forEach(function(x){x.setAttribute('aria-selected',x===t)});
  $$('.wish').forEach(function(w){w.classList.toggle('on',w.dataset.i===t.dataset.i)});
})});

/* testimonials */
var qs=$$('.quote'),dots=$('#dots'),qi=0,qt;
if(qs.length&&dots){
  qs.forEach(function(_,i){var b=document.createElement('button');b.setAttribute('aria-label','Show testimonial '+(i+1));b.addEventListener('click',function(){show(i);auto()});dots.appendChild(b)});
  var show=function(i){qi=i;qs.forEach(function(q,n){q.classList.toggle('on',n===i)});$$('button',dots).forEach(function(d,n){d.classList.toggle('on',n===i)})};
  var auto=function(){clearInterval(qt);if(!reduce)qt=setInterval(function(){show((qi+1)%qs.length)},7000)};
  show(0);auto();
}

/* collection: filter, search, active row */
var rows=$$('.row'),panel=$('#panel');
function activate(row){
  if(!row)return;
  rows.forEach(function(r){r.classList.toggle('on',r===row)});
  if(panel){var d=$('.row-detail',row);if(d)panel.innerHTML=d.innerHTML}
}
function applyFilter(){
  var f=($('.chip.active')||{dataset:{filter:'all'}}).dataset.filter,q=($('#search')||{value:''}).value.trim().toLowerCase(),n=0,first=null;
  rows.forEach(function(r){
    var ok=(f==='all'||r.dataset.type===f)&&(!q||r.dataset.name.indexOf(q)>-1);
    r.hidden=!ok;if(ok){n++;if(!first)first=r}
  });
  var none=$('#none');if(none)none.style.display=n?'none':'block';
  var cur=rows.filter(function(r){return r.classList.contains('on')&&!r.hidden})[0];
  if(first&&!cur)activate(first);
  if(!first&&panel)panel.innerHTML='';
}
if(rows.length){
  rows.forEach(function(r){
    r.addEventListener('mouseenter',function(){if(window.innerWidth>1000)activate(r)});
    r.addEventListener('focus',function(){activate(r)});
    r.addEventListener('click',function(e){if(e.target.closest('a'))return;activate(r)});
    r.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){if(e.target===r){e.preventDefault();activate(r)}}});
  });
  $$('.chip').forEach(function(c){c.addEventListener('click',function(){$$('.chip').forEach(function(x){x.classList.remove('active')});c.classList.add('active');applyFilter()})});
  var s=$('#search');if(s)s.addEventListener('input',applyFilter);
  var qp=new URLSearchParams(location.search).get('q');if(qp&&s)s.value=qp;
  applyFilter();
  if(!rows.some(function(r){return r.classList.contains('on')}))activate(rows.filter(function(r){return !r.hidden})[0]);
}

/* residence configurator */
var cf=$('#config');
if(cf){
  var flats={A:{bhk:'1 BHK',a:650},B:{bhk:'2 BHK',a:1050},C:{bhk:'3 BHK',a:1380},D:{bhk:'3 BHK',a:1720}};
  var fl=7,ft='C',ftr=$('#floors'),flr=$('#flats');
  for(var i=1;i<=12;i++){var b=document.createElement('button');b.textContent=i;b.dataset.f=i;b.setAttribute('aria-pressed',i===fl);b.setAttribute('aria-label','Floor '+i);ftr.appendChild(b)}
  Object.keys(flats).forEach(function(k){var b=document.createElement('button');b.dataset.k=k;b.innerHTML='<b>'+k+'</b>'+flats[k].bhk+'<br>'+flats[k].a.toLocaleString('en-IN')+' sq ft';b.setAttribute('aria-pressed',k===ft);flr.appendChild(b)});
  var fmt=function(v){return v>=1e7?'₹ '+(v/1e7).toFixed(2)+' Cr':'₹ '+Math.round(v/1e5)+' L'};
  var render=function(){
    var f=flats[ft],rate=5200+(fl-1)*40,price=f.a*rate;
    $$('button',ftr).forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.f===fl)});
    $$('button',flr).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===ft)});
    $('#rp').textContent=fmt(price);
    $('#rd').textContent='Floor '+fl+', flat '+ft+', '+f.bhk+', '+f.a.toLocaleString('en-IN')+' sq ft at ₹'+rate.toLocaleString('en-IN')+' per sq ft';
    $('#chipbox').textContent='Floor '+fl+', flat '+ft;
    $('#bookUnit').href='contact.html?topic=visit&property=Aster%20Heights&unit='+encodeURIComponent('Floor '+fl+', flat '+ft+' ('+f.bhk+')')+'#book';
  };
  ftr.addEventListener('click',function(e){var b=e.target.closest('button');if(b){fl=+b.dataset.f;render()}});
  flr.addEventListener('click',function(e){var b=e.target.closest('button');if(b){ft=b.dataset.k;render()}});
  render();
}

/* gallery lightbox */
var items=$$('.g-item'),lb=$('#lb'),li=0;
function openLb(i){li=(i+items.length)%items.length;var im=$('img',items[li]);$('#lbImg').src=im.src;$('#lbImg').alt=im.alt;$('#lbCap').textContent=im.alt;lb.classList.add('open');document.body.style.overflow='hidden'}
function closeLb(){if(lb&&lb.classList.contains('open')){lb.classList.remove('open');document.body.style.overflow=''}}
if(lb){
  items.forEach(function(it,i){it.addEventListener('click',function(){openLb(i)})});
  $('.lb-x').addEventListener('click',closeLb);
  $('.lb-p').addEventListener('click',function(){openLb(li-1)});
  $('.lb-n').addEventListener('click',function(){openLb(li+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='ArrowLeft')openLb(li-1);if(e.key==='ArrowRight')openLb(li+1)});
}

/* contact form: pre-fill from the link, then open the visitor's email app */
var form=$('#contactForm');
if(form){
  var p=new URLSearchParams(location.search);
  if(p.get('topic')&&$('#topic'))$('#topic').value=p.get('topic');
  if(p.get('property')&&$('#property'))$('#property').value=p.get('property');
  if(p.get('unit')&&$('#message'))$('#message').value='I am interested in '+p.get('unit')+'.';
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var n=$('#name'),m=$('#email'),msg=$('#formMsg'),ok=true;
    [n,m].forEach(function(f){f.classList.remove('bad')});
    if(!n.value.trim()){n.classList.add('bad');ok=false}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value)){m.classList.add('bad');ok=false}
    if(!ok){msg.textContent='Please enter your name and a valid email address.';return}
    var topic=$('#topic').options[$('#topic').selectedIndex].text;
    var body='Name: '+n.value+'\nEmail: '+m.value+'\nProperty: '+$('#property').value+'\n\n'+$('#message').value;
    msg.textContent='Thank you, '+n.value.split(' ')[0]+'. Your email app should open with the request ready to send. You can also write to us on WhatsApp.';
    window.location.href='mailto:bhopalestateco@gmail.com?subject='+encodeURIComponent(topic+' - '+$('#property').value)+'&body='+encodeURIComponent(body);
  });
}
var yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();
})();
