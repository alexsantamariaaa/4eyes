import readline from 'node:readline/promises';
import {readFile,writeFile,chmod} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const file=path.join(path.dirname(fileURLToPath(import.meta.url)),'.env');
const rl=readline.createInterface({input:process.stdin,output:process.stdout});
console.log('\n4eyes AI setup\nYour key is saved only in this folder’s .env file. It will be visible while you type or paste it here. Do not share this terminal or .env.\n');
try{
 let old='';try{old=await readFile(file,'utf8')}catch{}
 if(old.includes('OPENAI_API_KEY=')){const answer=await rl.question('Replace the existing AI settings? Type yes to continue: ');if(answer.trim().toLowerCase()!=='yes'){console.log('Settings kept.');rl.close();process.exit(0)}}
 const key=(await rl.question('Paste your own OpenAI API key (or press Enter to skip): ')).trim();
 if(!key){console.log('Skipped. You can use local checks now.');}
 else if(!/^[A-Za-z0-9_\-]+$/.test(key)||key.length<20){console.log('That key does not look valid. Nothing was saved. Run npm run setup to try again.');process.exitCode=1;}
 else{const model=(await rl.question('Model [press Enter for gpt-4.1-mini]: ')).trim()||'gpt-4.1-mini';if(!/^[A-Za-z0-9_.:\-]+$/.test(model))throw new Error('Invalid model name. Nothing was saved.');await writeFile(file,`OPENAI_API_KEY=${key}\nOPENAI_MODEL=${model}\n`,{mode:0o600});await chmod(file,0o600);console.log('Saved. Restart npm start, then enable Add an AI second look.');}
}catch(err){console.error(err.message);process.exitCode=1}finally{rl.close()}
