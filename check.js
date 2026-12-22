import {payloadSize} from './payload.js';
const started=performance.now();
const set=(id,ok,detail)=>{const el=document.getElementById(id);el.className='status '+(ok?'ok':'bad');el.textContent=detail;};
const time=t=>Math.round(performance.now()-t)+' мс';
async function withTimeout(run,ms){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),ms);try{return await run(controller.signal)}finally{clearTimeout(timer)}}
set('module',payloadSize===200000,'Загружены, '+Math.round(payloadSize/1000)+' КБ; '+time(window.probeStarted??started));
let config;
try{const t=performance.now();config=await withTimeout(async signal=>{const r=await fetch('./probe.json',{cache:'no-store',signal});if(!r.ok)throw Error('HTTP '+r.status);return r.json()},10000);if(!config.supabaseUrl||!config.supabasePublishableKey)throw Error('Нет публичной конфигурации');set('config',true,'Получены; '+time(t))}catch(e){set('config',false,'Сбой: '+(e.name==='AbortError'?'таймаут':e.message));document.getElementById('summary').textContent='Не удалось получить конфигурацию с GitHub Pages.'}
if(config){try{const t=performance.now();const status=await withTimeout(async signal=>{const r=await fetch(config.supabaseUrl.replace(/\/$/,'')+'/auth/v1/health',{cache:'no-store',headers:{apikey:config.supabasePublishableKey},signal});return r.status},12000);set('health',status>=200&&status<300,'HTTP '+status+'; '+time(t));document.getElementById('summary').textContent=status===200?'Все проверки пройдены.':'JavaScript работает, но сервис авторизации не подтвердил готовность.'}catch(e){set('health',false,'Сбой: '+(e.name==='AbortError'?'таймаут':e.message));document.getElementById('summary').textContent='JavaScript работает, запрос к Supabase не завершился.'}}
