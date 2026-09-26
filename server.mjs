import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {reviewAI} from './ai.mjs';
import {normalize} from './extension/engine.js';
const root=path.dirname(fileURLToPath(import.meta.url));
let config={};
try{for(const line of (await readFile(path.join(root,'.env'),'utf8')).split(/\r?\n/)){
 const match=line.match(/^\s*(OPENAI_API_KEY|OPENAI_MODEL)\s*=\s*(.*?)\s*$/);if(match)config[match[1]]=match[2].replace(/^(['"])(.*)\1$/,'$2');
}}catch{}
const key=process.env.OPENAI_API_KEY||config.OPENAI_API_KEY||'';
const model=process.env.OPENAI_MODEL||config.OPENAI_MODEL||'gpt-4.1-mini';
const host='127.0.0.1:8787';
const routes={'/':'public/index.html','/app.js':'public/app.js','/demo.js':'public/demo.js','/demo/ordinary':'public/ordinary.html','/demo/suspicious':'public/suspicious.html','/guide':'README.md','/assets/style.css':'extension/style.css','/assets/engine.js':'extension/engine.js','/assets/ui.js':'extension/ui.js'};
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.md':'text/plain'};
function reply(res,status,data,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8',...headers});res.end(JSON.stringify(data));}
let active=0;
const recent=[];
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; form-action 'none'; frame-ancestors 'none'");
 // Only the local setup page and Chrome extension may make browser API requests.
 if(req.headers.host!==host){reply(res,403,{error:'Use http://127.0.0.1:8787'});return;}
 const origin=req.headers.origin;
 const allowed=!origin||origin==='http://'+host||/^chrome-extension:\/\/[a-p]{32}$/.test(origin);
 if(!allowed){reply(res,403,{error:'This origin is not allowed.'});return;}
 if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');}
 res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type');
 if(req.method==='OPTIONS'){res.writeHead(204);res.end();return;}
 const url=new URL(req.url,'http://'+host);
 if(req.method==='GET'&&url.pathname==='/api/health'){reply(res,200,{name:'4eyes',aiConfigured:!!key});return;}
 if(req.method==='POST'&&url.pathname==='/api/analyze'){
  if(!(req.headers['content-type']||'').startsWith('application/json')){reply(res,415,{error:'Use JSON for the request.'});return;}
  let raw='';try{for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>24000){reply(res,413,{error:'Too much page data.'});return;}}}catch{return;}
  let evidence;try{evidence=normalize(JSON.parse(raw).evidence)}catch(e){reply(res,400,{error:e.message});return;}
  const now=Date.now();while(recent[0]<now-60000)recent.shift();
  if(active>=3||recent.length>=20){reply(res,429,{error:'Please wait a moment before another AI review.'});return;}
  active++;recent.push(now);try{reply(res,200,await reviewAI(evidence,{key,model}))}finally{active--;}return;
 }
 if(req.method==='GET'&&routes[url.pathname]){
  try{const file=routes[url.pathname];const contents=await readFile(path.join(root,file));res.writeHead(200,{'Content-Type':(mime[path.extname(file)]||'text/plain')+'; charset=utf-8'});res.end(contents)}catch{reply(res,500,{error:'A project file is missing. Unzip the full 4eyes folder again.'})}return;
 }
 reply(res,404,{error:'Page not found. Open http://127.0.0.1:8787/'});
});
server.requestTimeout=30000;server.headersTimeout=10000;
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'Port 8787 is already in use. Stop the old PhishVision or 4eyes server with Control+C, then run npm start again.':err.message);process.exitCode=1;});
server.listen(8787,'127.0.0.1',()=>console.log(`\n4eyes is running.\nOpen http://127.0.0.1:8787\nAI: ${key?'key configured (a live review will verify it)':'not connected — local checks work'}\nKeep this terminal open. Press Control+C to stop.\n`));
