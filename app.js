(()=>{'use strict';
const key='baza-platform:theme:v1';
const button=document.getElementById('theme');
function apply(value){const dark=value==='dark';document.documentElement.dataset.theme=dark?'dark':'light';button.setAttribute('aria-pressed',String(dark));button.textContent=dark?'Светлая тема':'Тёмная тема';}
try{apply(localStorage.getItem(key));}catch{apply('light');}
button.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';apply(next);try{localStorage.setItem(key,next);}catch{}});
const raw=window.BAZA_CONFIG?.russianUrl;
if(typeof raw==='string'&&raw.trim())try{const url=new URL(raw);if(url.protocol==='https:'&&!url.username&&!url.password){const link=document.getElementById('course-open');link.href=url.href;document.getElementById("course-title-link").href=url.href;link.hidden=false;document.getElementById('course-status').hidden=true;}}catch{}
const menu=document.getElementById('platform-menu'),toggle=document.getElementById('platform-menu-toggle');
const h=window.history,tag='baza-platform',standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const entry=(route,depth=0,guard=false)=>({baza:tag,route,depth,guard});
const current=()=>h.state?.baza===tag?h.state:null;
const root={anchor:'top',scroll:0,menu:false};
if(!current()){h.replaceState(entry(root,0,standalone),'');if(standalone)h.pushState(entry(root),'')}
function remember(){const c=current();if(c&&!c.route.menu)h.replaceState(entry({...c.route,scroll:window.scrollY},c.depth),'')}
function push(route,replace=false){const depth=(current()?.depth??0)+(replace?0:1);h[replace?'replaceState':'pushState'](entry(route,depth),'')}
function closeMenu(){if(menu.open)menu.close();toggle.setAttribute('aria-expanded','false')}
function dismissMenu(){if(current()?.route.menu)h.back();else closeMenu()}
function show(route){if(!route.menu)closeMenu();else if(!menu.open){menu.showModal();toggle.setAttribute('aria-expanded','true')}document.getElementById('install').open=!!route.updates||route.anchor==='install';if(!route.menu)window.scrollTo({top:route.scroll??0,behavior:'instant'})}
window.addEventListener('popstate',e=>{if(e.state?.baza!==tag)return;if(e.state.guard){h.pushState(entry(root),'');show(root);return}show(e.state.route)});
toggle.addEventListener('click',()=>{remember();push({...current().route,menu:true});menu.showModal();toggle.setAttribute('aria-expanded','true')});document.getElementById('platform-menu-close').addEventListener('click',dismissMenu);menu.addEventListener('cancel',e=>{if(current()?.route.menu){e.preventDefault();dismissMenu()}});menu.addEventListener('close',()=>toggle.setAttribute('aria-expanded','false'));menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissMenu()}});window.matchMedia('(max-width:700px)').addEventListener('change',()=>{if(menu.open)dismissMenu()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1),target=document.getElementById(id);if(!target)return;e.preventDefault();const replace=!!current()?.route.menu;remember();closeMenu();if(id==='install')target.open=true;const y=target.getBoundingClientRect().top+window.scrollY;push({anchor:id,scroll:y,menu:false,updates:id==='install'},replace);target.scrollIntoView({block:'start',behavior:'instant'});if(id==='main')target.focus({preventScroll:true})});
document.getElementById('platform-back').addEventListener('click',()=>{if((current()?.depth??0)>0)h.back();else window.scrollTo({top:0,behavior:'instant'})});
const updates=document.getElementById('install');updates.querySelector('summary').addEventListener('click',e=>{if(updates.open&&current()?.route.updates){e.preventDefault();h.back();return}if(!updates.open){remember();push({...current().route,updates:true})}});updates.addEventListener('toggle',()=>{updates.querySelector('summary span').textContent=updates.open?'−':'+'});
})();
