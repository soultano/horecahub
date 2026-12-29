(function(){'use strict';
var D=document,R=D.documentElement,C=JSON.parse(D.getElementById('hh').textContent),t=C.t,$=function(s,r){return(r||D).querySelector(s)},$$=function(s,r){return[].slice.call((r||D).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(n){n=Math.round(n);var s=String(n).replace(/\B(?=(\d{3})+$)/g,C.l=='en'?',':'\u00A0');return C.l=='en'?'UZS\u00A0'+s:s+'\u00A0'+C.cur}
/* аналитика: Vercel, Метрика и GA4, если подключены. Имя и телефон никуда не передаются */
function ev(n,d){d=d||{};d.lang=C.l;try{window.va&&va('event',{name:n,data:d});window.ym&&window.HH_YM&&ym(HH_YM,'reachGoal',n,d);window.gtag&&gtag('event',n,d)}catch(e){}}
D.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a)return;var h=a.href,p=location.pathname;if(h.indexOf('tel:')==0)ev('call',{page:p});else if(h.indexOf('t.me/')>0)ev('telegram',{page:p,from:a.id=='ctg'?'cart':'link'});else if(h.indexOf('wa.me/')>0)ev('whatsapp',{page:p,from:a.id=='cwa'?'cart':'link'});else if(a.dataset.ev)ev(a.dataset.ev,{page:p});if(a.dataset.lang)set('hh_lang',a.dataset.lang)});
/* уведомление */
var to=$('.toast'),tt;function toast(m){to.textContent=m;to.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){to.classList.remove('on')},2400)}
/* панели */
var menu=$('#menu'),cartD=$('#cart');$('[data-menu]').onclick=function(){menu.showModal()};$('[data-cart]').onclick=function(){paint();cartD.showModal();ev('cart_open')};
[menu,cartD].forEach(function(d){d.addEventListener('click',function(e){if(e.target==d||e.target.closest('[data-close]')||(d==menu&&e.target.closest('a')))d.close()})});
/* заявка */
var K='hh_cart_v1',cart=[],PR=null;try{cart=JSON.parse(get(K))||[]}catch(e){}
function data(cb){if(PR)return cb();fetch(C.cart).then(function(r){return r.json()}).then(function(j){PR=j;cart=cart.filter(function(i){return PR[i.id]});cb()}).catch(function(){})}
function count(pop){var n=cart.reduce(function(s,i){return s+i.q},0),b=$('.cn');b.textContent=n;b.hidden=!n;if(pop){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
function save(){set(K,JSON.stringify(cart));count()}
function line(i){var p=PR[i.id];return p&&(p.v[i.vi]||p.v[0])}
function text(){return t.ordT+'\n\n'+cart.map(function(i,n){var p=PR[i.id],v=line(i);return(n+1)+'. '+p.n+(v[0]?', '+v[0]:'')+' × '+i.q+' = '+money(v[1]*i.q)}).join('\n')+'\n\n'+t.total+': '+money(sum())+'\n'+t.ordC}
function sum(){return cart.reduce(function(s,i){var v=line(i);return s+(v?v[1]*i.q:0)},0)}
var X='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',B='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"><path d="M12 2.600c3.600 4 5.900 7 5.900 10a5.900 5.900 0 1 1-11.800 0c0-3 2.300-6 5.900-10Z"/></svg>',G='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"><path d="M4 11h16v10H4zM2.500 7h19v4h-19zM12 7v14M12 7C7 7 6 2.500 9 2.500S12 7 12 7s0-4.500 3-4.500S17 7 12 7Z"/></svg>';
function paint(){data(function(){var f=$('.ct-f'),l=$('#cl');f.hidden=!cart.length;if(!cart.length){l.innerHTML='<div class="ct-e">'+G+'<b>'+t.cartE+'</b>'+t.cartEL+'</div>';return}
l.innerHTML=cart.map(function(i,n){var p=PR[i.id],v=line(i);return'<div class="ci" data-n="'+n+'"><span class="ci-m">'+(p.i?'<img src="/img/p/'+p.i+'-360.webp" alt="" width="66" height="66">':B)+'</span><a href="'+p.u+'">'+esc(p.n)+'</a><small>'+esc(v[0]||'')+(v[0]?', ':'')+money(v[1])+'</small><span class="ci-c"><button type="button" data-d="-1" aria-label="'+t.less+'">−</button><output>'+i.q+'</output><button type="button" data-d="1" aria-label="'+t.more+'">+</button><b>'+money(v[1]*i.q)+'</b><button type="button" data-x aria-label="'+t.del+'">'+X+'</button></span></div>'}).join('');
$('#cs').textContent=money(sum());var m=encodeURIComponent(text());$('#ctg').href='https://t.me/'+C.tg+'?text='+m;$('#cwa').href='https://wa.me/'+C.wa+'?text='+m})}
$('#cl').addEventListener('click',function(e){var b=e.target.closest('button'),r=e.target.closest('.ci');if(!b||!r)return;var n=+r.dataset.n;if(b.hasAttribute('data-x'))cart.splice(n,1);else{cart[n].q+=+b.dataset.d;if(cart[n].q<1)cart.splice(n,1)}save();paint()});
$('[data-clear]').onclick=function(){cart=[];save();paint()};
function burst(el){if(calm||!R.classList.contains('ny'))return;var r=el.getBoundingClientRect();for(var i=0;i<9;i++){var s=D.createElement('span');s.className='fl';s.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.500"><path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17"/></svg>';s.style.left=r.left+r.width/2-8+'px';s.style.top=r.top+r.height/2-8+'px';var a=i/9*6.283;s.style.setProperty('--x',Math.cos(a)*74+'px');s.style.setProperty('--y',Math.sin(a)*74+'px');D.body.appendChild(s);setTimeout(function(x){x.remove()},900,s)}}
var pq=1;
D.addEventListener('click',function(e){var b=e.target.closest('[data-add]');if(!b)return;var id=b.dataset.add,vi=0,q=1;data(function(){if(b.hasAttribute('data-pp')){var r=$('.vr input:checked'),pr=r?+r.dataset.p:null;q=pq;if(pr!=null)PR[id].v.forEach(function(v,i){if(v[1]==pr)vi=i})}else{PR[id].v.forEach(function(v,i){if(v[1]<PR[id].v[vi][1])vi=i})}
var k=id+'|'+(PR[id].v[vi][0]||''),f=cart.filter(function(i){return i.id==id&&i.vi==vi})[0];if(f)f.q+=q;else cart.push({k:k,id:id,vi:vi,q:q});save();count(1);toast(t.added);burst(b);b.classList.add('ok');setTimeout(function(){b.classList.remove('ok')},900);ev('add_to_cart',{item:id.slice(0,60)})})});
count();
/* страница товара */
$$('.vr input').forEach(function(r){r.onchange=function(){$('#pp').textContent=money(+r.dataset.p)}});
$$('.qt button').forEach(function(b){b.onclick=function(){pq=Math.max(1,pq+ +b.dataset.q);$('#qn').textContent=pq}});
/* задачи */
var tabs=$$('[role=tab]');function tab(b,f){tabs.forEach(function(x){var on=x==b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;D.getElementById(x.getAttribute('aria-controls')).toggleAttribute('data-h',!on)});if(f)b.focus();ev('task',{task:b.id.slice(3)})}
tabs.forEach(function(b,i){b.onclick=function(){tab(b)};b.onkeydown=function(e){var d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();tab(tabs[(i+d+tabs.length)%tabs.length],1)}}});
/* калькулятор */
var cp=$('#c-p');if(cp){var cr=$('#c-r'),cv=$('#c-v'),pre=new URLSearchParams(location.search).get('p');if(pre&&$$('option',cp).some(function(o){return o.value==pre}))cp.value=pre;
var num=function(n){return n.toLocaleString(C.l=='en'?'en-US':'ru-RU',{maximumFractionDigits:n<10?1:0})},ml={ru:'мл',uz:'ml',en:'ml'}[C.l],lt={ru:'л',uz:'l',en:'L'}[C.l];
var vf=function(x){return x<1?num(x*1000)+' '+ml:num(Math.round(x*100)/100)+' '+lt};
var calc=function(){var o=cp.selectedOptions[0],n=parseFloat(cr.value),v=parseFloat(cv.value);if(!(n>0&&v>0))return;var c=v/(n+1),pl=o.dataset.c/o.dataset.l,m=+o.dataset.m;$('#o-p').textContent=vf(c);$('#o-w').textContent=vf(v-c);$('#o-c').textContent=money(c*pl);$('#o-l').textContent=money(c*pl/v);$('#o-n').textContent=num(o.dataset.l*(n+1))+' '+lt;$('#c-b').style.transform='translateY('+(Math.min(96,Math.max(7,c/v*420))-72)+'px)';var w=$('#c-w');w.hidden=!(m&&n>m);w.textContent=t.cMax+' '+m+'.';$$('.ca-q button').forEach(function(b){b.classList.toggle('on',+b.dataset.r==n)})};
var once;[cp,cr,cv].forEach(function(x){x.addEventListener('input',function(){calc();if(!once){once=1;ev('calculator')}})});$$('.ca-q button').forEach(function(b){b.onclick=function(){cr.value=b.dataset.r;calc();if(!once){once=1;ev('calculator')}}});calc()}
/* форма */
var fm=$('#order');if(fm)fm.addEventListener('submit',function(e){e.preventDefault();var f=fm.elements,n=f.name.value.trim(),p=f.phone.value.trim(),er=$('.fe',fm),bad=!n||p.replace(/\D/g,'').length<7;f.name.classList.toggle('bad',!n);f.phone.classList.toggle('bad',p.replace(/\D/g,'').length<7);er.hidden=!bad;if(bad){er.textContent=t.fErr;(!n?f.name:f.phone).focus();return}
var m=t.ordT+'\n\n'+t.fName+': '+n+'\n'+t.fPhone+': '+p+(f.company.value.trim()?'\n'+t.fComp+': '+f.company.value.trim():'')+(f.msg.value.trim()?'\n\n'+t.fMsg+': '+f.msg.value.trim():''),w=(e.submitter&&e.submitter.value)=='wa';ev('order_form',{via:w?'whatsapp':'telegram'});window.open((w?'https://wa.me/'+C.wa:'https://t.me/'+C.tg)+'?text='+encodeURIComponent(m),'_blank','noopener')});
/* каталог */
var q=$('#q');if(q){var pg=$('.cw .pg'),cards=$$('.pc',pg),fb=$('#fb'),fs=$('#fs'),sp=new URLSearchParams(location.search),st;
var run=function(){var s=q.value.toLowerCase().trim().split(/\s+/),k=0;cards.forEach(function(c){var h=c.dataset.s,ok=(!fb.value||c.dataset.brand==fb.value)&&s.every(function(w){return h.indexOf(w)>-1||h.replace(/[^a-zа-яё0-9]/g,'').indexOf(w.replace(/[^a-zа-яё0-9]/g,'')||w)>-1});c.hidden=!ok;if(ok)k++});var o=cards.slice();if(fs.value!='0')o.sort(function(a,b){return(a.dataset.price-b.dataset.price)*(fs.value=='1'?1:-1)});o.forEach(function(c){pg.appendChild(c)});$('#no').hidden=!!k;$('#rn').textContent=(q.value||fb.value)?t.found+': '+k:''};
if(sp.get('q'))q.value=sp.get('q');if(sp.get('brand'))fb.value=sp.get('brand');if(sp.get('q')||sp.get('brand'))run();
q.oninput=function(){run();clearTimeout(st);st=setTimeout(function(){if(q.value.length>2)ev('search',{q:q.value.slice(0,40),found:$$('.pc:not([hidden])',pg).length})},1200)};fb.onchange=fs.onchange=run;q.form.onsubmit=function(e){e.preventDefault();run()};
var cur=$('.sd [aria-current]');if(cur&&innerWidth<1021)cur.parentNode.parentNode.scrollLeft=cur.offsetLeft-60}
/* анимация улицы только когда она видна */
var hr=$('.hero');if(hr&&'IntersectionObserver'in window)new IntersectionObserver(function(e){hr.classList.toggle('off',!e[0].isIntersecting)}).observe(hr);
/* партнёры */
var pr=$('.pr[data-more]'),pm=$('.pr-m');if(pr&&pr.children.length>18){pr.classList.add('cut');pm.hidden=false;pm.onclick=function(){pr.classList.remove('cut');pm.hidden=true}}
/* подсказка языка: без принудительного перехода */
(function(){if(get('hh_lang'))return;var n=(navigator.language||'').slice(0,2).toLowerCase(),b=n!=C.l&&$('[data-lq="'+n+'"]');if(!b)return;setTimeout(function(){b.hidden=false},1800);$('button',b).onclick=function(){b.hidden=true;set('hh_lang',C.l)}})();
/* Новый год: отсчёт по Ташкенту */
var cd=$('#cd');if(cd&&R.classList.contains('ny')){var T=new Date(Date.now()+18e6),y=T.getUTCFullYear()+(T.getUTCMonth()==11?1:0),end=Date.UTC(y,0,1)-18e6,els=$$('[data-c]',cd),tick=function(){var s=Math.floor((end-Date.now())/1000);if(s<=0){$('ol',cd).hidden=true;$('p b',cd).textContent=t.nyT;$('p span',cd).textContent=t.nyS;clearInterval(iv);return}[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach(function(v,i){els[i].textContent=v})},iv=setInterval(tick,1000);tick()}
/* снег */
var cv2=$('#snow'),btn=$('[data-snow]');if(R.classList.contains('ny')&&cv2){var x=cv2.getContext('2d'),W,Hh,dpr,F=[],raf=0,last=0,dark=[],dz=1,on=!calm&&!R.classList.contains('nosnow'),wind=0;
var size=function(){if(innerWidth<760){cv2.width=cv2.height=0;return}dpr=Math.min(devicePixelRatio||1,1.5);W=innerWidth;Hh=innerHeight;cv2.width=W*dpr;cv2.height=Hh*dpr;x.setTransform(dpr,0,0,dpr,0,0);var n=Math.min(90,Math.round(W/15));F=[];for(var i=0;i<n;i++)F.push({x:Math.random()*W,y:Math.random()*Hh,r:.9+Math.pow(Math.random(),2)*2.9,s:.35+Math.random()*.75,p:Math.random()*6.3,k:Math.random()<.12})};
var zones=function(){dark=$$('.hero,.fir,.ft').map(function(e){var r=e.getBoundingClientRect();return[r.top,r.bottom]}).filter(function(z){return z[1]>0&&z[0]<Hh})};
var star=function(f){x.lineWidth=1.1;x.beginPath();for(var i=0;i<3;i++){var a=f.p*.3+i*1.047,dx=Math.cos(a)*f.r*2.3,dy=Math.sin(a)*f.r*2.3;x.moveTo(f.x-dx,f.y-dy);x.lineTo(f.x+dx,f.y+dy)}x.stroke()};
var draw=function(ts){raf=requestAnimationFrame(draw);if(ts-last<(W<760?40:30))return;var d=Math.min(3,(ts-last)/16.7);last=ts;if(dz){zones();dz=0}x.clearRect(0,0,W,Hh);wind=Math.sin(ts/9000)*.35;for(var i=0;i<F.length;i++){var f=F[i];f.p+=.018*d;f.y+=f.s*(.6+f.r*.32)*d;f.x+=(Math.sin(f.p)*.35+wind)*d;if(f.y>Hh+8){f.y=-8;f.x=Math.random()*W}if(f.x>W+8)f.x=-8;if(f.x<-8)f.x=W+8;var dk=dark.some(function(z){return f.y>z[0]&&f.y<z[1]});x.fillStyle=x.strokeStyle=dk?'rgba(255,255,255,.88)':'rgba(120,175,205,.5)';if(f.k)star(f);else{x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);x.fill()}}};
/* телефон: три слоя с плиткой снежинок, двигает видеокарта */
var lite=innerWidth<760,lay=null;
var layers=function(){lay=D.createElement('div');lay.id='snowl';lay.setAttribute('aria-hidden','true');[[260,9,1.1,15],[340,7,1.8,11],[420,5,2.7,8]].forEach(function(q){var w=q[0],g='';for(var i=0;i<q[1];i++){var a=8+Math.random()*(w-16),b=8+Math.random()*(w-16);g+=i==0&&q[2]>2?'<path stroke="#D3E8F5" stroke-width="1.1" d="M'+(a-6)+' '+b+'h12M'+(a-3)+' '+(b-5)+'l6 10M'+(a+3)+' '+(b-5)+'l-6 10"/>':'<circle cx="'+a+'" cy="'+b+'" r="'+q[2]+'" fill="#D3E8F5"/>'}
var e=D.createElement('i');e.style.cssText='--h:'+w+'px;animation-duration:'+q[3]+'s;background-image:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+w+'">'+g+'</svg>')+'")';lay.appendChild(e)});D.body.appendChild(lay)};
var go=function(){cancelAnimationFrame(raf);if(lite){if(on&&!lay)layers();if(lay)lay.hidden=!on;return}if(on&&!D.hidden){last=performance.now();raf=requestAnimationFrame(draw)}else x.clearRect(0,0,W,Hh)};
var lab=function(){btn.setAttribute('aria-pressed',on);btn.setAttribute('aria-label',on?t.snowOff:t.snowOn)};
size();lab();addEventListener('scroll',function(){dz=1},{passive:true});var st0=function(){setTimeout(go,900)};D.readyState=='complete'?st0():addEventListener('load',st0);var rs;addEventListener('resize',function(){if(innerWidth==W&&Math.abs(innerHeight-Hh)<120)return;clearTimeout(rs);rs=setTimeout(function(){size();dz=1},150)});D.addEventListener('visibilitychange',go);
btn.onclick=function(){on=!on;R.classList.toggle('nosnow',!on);set('hh_snow',on?'1':'0');lab();go()}}
})();
