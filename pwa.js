(()=>{'use strict';
const button=document.getElementById('pwa-install'),help=document.getElementById('pwa-help'),status=document.getElementById('pwa-status');
let promptEvent=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installed(){button.hidden=standalone();if(button.hidden){help.hidden=true;button.setAttribute('aria-expanded','false')}}
function instructions(){help.hidden=!help.hidden;button.setAttribute('aria-expanded',String(!help.hidden))}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event;installed()});
window.addEventListener('appinstalled',()=>{promptEvent=null;button.hidden=true;help.hidden=true;button.setAttribute('aria-expanded','false')});
button.addEventListener('click',async()=>{if(!promptEvent){instructions();return}const event=promptEvent;promptEvent=null;try{await event.prompt();await event.userChoice}catch{if(help.hidden)instructions()}});
installed();
if(!('serviceWorker' in navigator)||!window.isSecureContext){status.textContent='Для автономной установки откройте опубликованный HTTPS-сайт.';return}
async function verify(){const controller=navigator.serviceWorker.controller;if(!controller)return;try{const ready=await new Promise((resolve,reject)=>{const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();reject(Error('timeout'))},5000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data?.ready===true)};controller.postMessage({type:'baza-platform-status'},[channel.port2])});status.textContent=ready?'Каталог готов к автономной работе. Курсы загружаются отдельно.':'Автономный пакет неполный. Откройте сайт при подключении к интернету.'}catch{status.textContent='Не удалось подтвердить готовность автономного каталога.'}}
navigator.serviceWorker.addEventListener('controllerchange',()=>void verify());
navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>verify()).catch(()=>{status.textContent='Автономная загрузка не завершена. Повторите посещение при подключении к интернету.'});
})();
