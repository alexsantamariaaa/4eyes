
import {inspect} from '/assets/engine.js';import {renderResult} from '/assets/ui.js';
const $=s=>document.querySelector(s);
try{const health=await fetch('/api/health').then(r=>r.json());$('#health').textContent=health.aiConfigured?'Server on · AI key configured':'Server on · local checks ready'}catch{$('#health').textContent='Server disconnected'}
$('#url-form').addEventListener('submit',async e=>{e.preventDefault();$('#check').disabled=true;$('#message').textContent='';$('#result').classList.add('hidden');try{
 let r=inspect({url:$('#url').value,scope:'url'});renderResult($('#result'),r);
 if($('#use-ai').checked){$('#message').textContent='Getting an AI second look…';try{const res=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({evidence:r.evidence}),signal:AbortSignal.timeout(25000)});const data=await res.json();if(!res.ok)throw new Error(data.error);r={...r,ai:data.ai,aiError:data.aiError};renderResult($('#result'),r);$('#message').textContent=data.ai?'AI review complete.':'Local checks complete.'}catch{$('#message').textContent='AI could not connect. Your local result is still shown.'}}
 else $('#message').textContent='Address checked locally. This did not open or fetch the website.';
}catch(err){$('#message').textContent=err.message}finally{$('#check').disabled=false}});
