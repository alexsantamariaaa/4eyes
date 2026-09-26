
export const BRANDS = [
 {name:'Microsoft', words:/\b(microsoft|outlook|office 365)\b/i, hosts:['microsoft.com','microsoftonline.com','live.com','outlook.com','office.com'], home:'https://www.microsoft.com/'},
 {name:'Google',words:/\bgoogle\b/i,hosts:['google.com','accounts.google.com'],home:'https://www.google.com/'},
 {name:'PayPal',words:/\bpaypal\b/i,hosts:['paypal.com'],home:'https://www.paypal.com/'},
 {name:'Amazon',words:/\bamazon\b/i,hosts:['amazon.com'],home:'https://www.amazon.com/'},
 {name:'FIU',words:/\b(fiu|florida international university)\b/i,hosts:['fiu.edu','microsoftonline.com'],home:'https://www.fiu.edu/'}
];
const text = (v,max=200) => typeof v==='string' ? v.slice(0,max) : '';
export function parseURL(value){
 let raw=text(value,2048).trim();
 if(!raw) throw new Error('Paste a web address first.');
 if(!/^[a-z][a-z\d+.-]*:/i.test(raw)) raw='https://'+raw;
 let u; try{u=new URL(raw)}catch{throw new Error('That address does not look right. Try https://example.com.');}
 if(!['http:','https:'].includes(u.protocol)) throw new Error('Use an http or https address. Chrome settings, new tabs and local files cannot be inspected.');
 return u;
}
export function normalize(raw){
 if(!raw || typeof raw!=='object') throw new Error('No page details were received.');
 const u=parseURL(raw.url);
 const origins=(values)=>Array.isArray(values)?values.slice(0,12).flatMap(v=>{try{return [parseURL(v).origin]}catch{return []}}):[];
 return {url:u.origin,hadCredentials:!!(u.username||u.password||raw.hadCredentials),title:text(raw.title),
 headings:Array.isArray(raw.headings)?raw.headings.slice(0,5).map(v=>text(v,120)):[],
 passwordFields:Math.min(20,Math.max(0,Number(raw.passwordFields)||0)),
 formOrigins:origins(raw.formOrigins), links:Array.isArray(raw.links)?raw.links.slice(0,40).flatMap(l=>{try{return [{label:text(l.label,100),url:parseURL(l.url).origin}]}catch{return []}}):[],
 scope:raw.scope==='page'?'page':'url'};
}
export function inspect(raw){
 const e=normalize(raw), u=new URL(e.url), host=u.hostname;
 const local=['localhost','127.0.0.1','[::1]'].includes(host);
 const findings=[];
 const add=(id,title,detail,weight)=>findings.push({id,title,detail,weight});
 if(e.hadCredentials) add('credentials','The address hides its real destination','Text before @ can look like a trusted site. The actual host is '+host+'.',5);
 if(e.passwordFields && u.protocol==='http:') add('password-http','Password form without HTTPS','This page asks for a password over an unencrypted connection.'+(local?' This is a local demo page.':''),5);
 else if(u.protocol==='http:' && !local) add('http','Connection is not encrypted','HTTP does not protect information you send to this page.',2);
 const ip=/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host)||host.includes(':');
 if(ip && !local) add('ip','An IP address replaces the site name','Many legitimate tools use IP addresses, but they can make the organization hard to identify.',2);
 if(!ip && host.split('.').length>4) add('subdomains','A complicated address','Several subdomains can make it harder to see who owns the site. This alone does not prove a scam.',1);
 if(host.split('.').some(p=>p.startsWith('xn--'))) add('unicode','An internationalized domain','This address uses encoded characters. Check that they match the site you intended to visit.',1);
 const foreign=[...new Set(e.formOrigins.filter(x=>x!==u.origin))];
 if(foreign.length && e.passwordFields) add('form','The form sends information elsewhere','Form destination: '+foreign.join(', ')+'. A separate sign in service can be legitimate. Verify it first.',3);
 const mismatches=e.links.filter(l=>{try{const shown=parseURL(l.label.trim());return /^(https?:\/\/|www\.)/i.test(l.label)&&shown.hostname!==new URL(l.url).hostname}catch{return false}});
 if(mismatches.length) add('link','A link label and destination do not match','One link says '+mismatches[0].label+' but leads to '+mismatches[0].url+'.',3);
 const claim=[e.title,...e.headings].join(' '), brands=BRANDS.filter(b=>b.words.test(claim));
 if(e.passwordFields){
  for(const b of brands) if(!b.hosts.some(h=>host===h||host.endsWith('.'+h))) add('brand-'+b.name,b.name+' name on another domain','The page mentions '+b.name+' and asks for a password, but '+host+' is not in our small list of its sign in domains. Other authorized domains may exist.',3);
 }
 const weight=findings.reduce((n,f)=>n+f.weight,0);
 const level=weight>=6?'high':weight>=2?'review':'low';
 const titles={high:'Pause before you continue',review:'Take a closer look',low:'No obvious warning signs'};
 const summaries={high:'Several warning signs appear together. Verify the destination before entering information.',review:'Some details need checking. A warning sign is not proof that the page is malicious.',low:'The checks did not find a strong warning sign. That does not mean this page is safe.'};
 return {level,title:titles[level],summary:summaries[level],findings,host,scope:e.scope,local,
 official:brands.length===1?{name:brands[0].name,url:brands[0].home}:null,
 checkedAt:new Date().toISOString(),evidence:e};
}
