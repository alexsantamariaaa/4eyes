
export function el(tag,content,cls){const n=document.createElement(tag);if(content!==undefined)n.textContent=content;if(cls)n.className=cls;return n;}
export function renderResult(target,r){
 target.replaceChildren();target.className='result '+r.level;
 target.append(el('div',r.scope==='page'?'PAGE INSPECTION':'ADDRESS ONLY','eyebrow'));
 target.append(el('h2',r.title)); target.append(el('p',r.host,'hostname'));target.append(el('p',r.summary));
 if(r.scope==='url') target.append(el('p','Only the address was checked. Page content and forms were not inspected.','note'));
 if(r.local) target.append(el('p','Local page: this address belongs to your own computer.','note'));
 const list=el('div',undefined,'findings');
 if(!r.findings.length) list.append(el('p','No rule based warnings found. New scams can still pass these checks.'));
 for(const f of r.findings){const card=el('article');card.append(el('strong',f.title),el('p',f.detail));list.append(card)}target.append(list);
 if(r.ai){const card=el('article',undefined,'ai-card');card.append(el('div','AI SECOND LOOK','eyebrow'),el('h3',r.ai.pattern),el('p',r.ai.explanation),el('strong','Next step'),el('p',r.ai.action),el('p','AI interpretation can be wrong. '+r.ai.uncertainty,'note'));target.append(card)}
 if(r.aiError) target.append(el('p',r.aiError,'note'));
 target.append(el('p','Before entering information, open the organization’s official website yourself.','next-step'));
 if(r.official){const a=el('a','Open '+r.official.name+' website','button secondary');a.href=r.official.url;a.target='_blank';a.rel='noopener noreferrer';target.append(a)}
}
export function report(r){return ['4eyes inspection',r.host,r.title,r.summary,'Scope: '+r.scope,...r.findings.map(f=>f.title+': '+f.detail),r.ai?'AI: '+r.ai.explanation:'AI: not used','Checked: '+r.checkedAt,'These checks cannot guarantee safety.'].join('\n\n')}
