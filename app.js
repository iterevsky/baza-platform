(()=>{'use strict';
const key='baza-platform:theme:v1';
const button=document.getElementById('theme');
function apply(value){const dark=value==='dark';document.documentElement.dataset.theme=dark?'dark':'light';button.setAttribute('aria-pressed',String(dark));button.textContent=dark?'Светлая тема':'Тёмная тема';}
try{apply(localStorage.getItem(key));}catch{apply('light');}
button.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';apply(next);try{localStorage.setItem(key,next);}catch{}});
const raw=window.BAZA_CONFIG?.russianUrl;
if(typeof raw==='string'&&raw.trim())try{const url=new URL(raw);if(url.protocol==='https:'&&!url.username&&!url.password){const link=document.getElementById('course-open');link.href=url.href;document.getElementById("course-title-link").href=url.href;link.hidden=false;document.getElementById('course-status').hidden=true;}}catch{}
const menu=document.getElementById('platform-menu'),toggle=document.getElementById('platform-menu-toggle');toggle.addEventListener('click',()=>{menu.showModal();toggle.setAttribute('aria-expanded','true')});document.getElementById('platform-menu-close').addEventListener('click',()=>menu.close());menu.addEventListener('close',()=>toggle.setAttribute('aria-expanded','false'));menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.close();else if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()}});window.matchMedia('(max-width:700px)').addEventListener('change',()=>{if(menu.open)menu.close()});
})();
