
import {inspect} from './engine.js';
import {capturePage,highlightPage} from './capture.js';
import {renderResult,report} from './ui.js';
const $=s=>document.querySelector(s);let current,tabId;
const pref=await chrome.storage.local.get('useAI');$('#use-ai').checked=!!pref.useAI;
$('#use-ai').addEventListener('change',()=>chrome.storage.local.set({useAI:$('#use-ai').checked}));
function busy(value){$('#scan').disabled=value;$('#url-form button').disabled=value;}
function message(text,error=false){$('#message').textContent=text;$('#message').className=error?'error':'note'}
async function analyze(raw){
 current=inspect(raw);renderResult($('#result'),current);$('#actions').classList.remove('hidden');$('#highlight').classList.toggle('hidden',current.scope!=='page');
 if($('#use-ai').checked){
  message('Local check complete. Getting an AI second look…');
  try{const res=await fetch('http://127.0.0.1:8787/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({evidence:current.evidence}),signal:AbortSignal.timeout(25000)});
   const data=await res.json();if(!res.ok)throw new Error(data.error||'AI review failed.');
   current={...current,ai:data.ai,aiError:data.aiError};renderResult($('#result'),current);message(data.ai?'Local checks + live AI review complete.':'Local checks complete. See the AI setup note below.');
  }catch{current.aiError='AI is unavailable. Start 4eyes with npm start and check AI setup. Local results are still shown.';renderResult($('#result'),current);message('Local checks complete. AI could not connect.');}
 }else message('Local checks complete. No page details were sent to an AI service.');
}
$('#scan').addEventListener('click',async()=>{
 busy(true);$('#actions').classList.add('hidden');$('#result').classList.add('hidden');current=null;message('Reading this page…');
 try{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!tab?.id||!/^https?:\/\//i.test(tab.url||'')){ $('#paste').open=true;throw new Error('Select a website tab first, then open 4eyes again. Chrome settings and new tabs cannot be scanned. You can also paste an address below.');}
  tabId=tab.id;const [entry]=await chrome.scripting.executeScript({target:{tabId},func:capturePage});await analyze(entry.result);
 }catch(e){message(e.message?.includes('Cannot access')?'Chrome does not allow this page to be inspected. Try another website or paste an address below.':e.message,true)}
 finally{busy(false)}
});
$('#url-form').addEventListener('submit',async e=>{e.preventDefault();busy(true);try{await analyze({url:$('#url').value,scope:'url'})}catch(err){message(err.message,true)}finally{busy(false)}});
$('#highlight').addEventListener('click',async()=>{try{const [r]=await chrome.scripting.executeScript({target:{tabId},func:highlightPage});message(r.result?`Outlined ${r.result} password field(s) or mismatched link(s). Close this popup to see them.`:'No password fields or mismatched links to outline.')}catch{message('The page changed. Inspect it again.',true)}});
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(report(current));message('Report copied.')}catch{message('Clipboard is unavailable here.',true)}});
