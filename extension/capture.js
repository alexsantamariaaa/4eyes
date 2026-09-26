
// This function is injected into the selected tab. Keep it self contained.
export function capturePage(){
 const visible=el=>!!(el.getClientRects().length)&&getComputedStyle(el).visibility!=='hidden';
 const origin=value=>{try{return new URL(value,location.href).origin}catch{return ''}};
 const passwords=[...document.querySelectorAll('input[type="password"]')].filter(visible);
 return {url:location.href,scope:'page',title:document.title.slice(0,200),
 headings:[...document.querySelectorAll('h1,h2')].filter(visible).slice(0,5).map(el=>el.innerText.slice(0,120)),
 passwordFields:passwords.length,
 formOrigins:[...new Set(passwords.map(el=>origin(el.form?.action||location.href)))],
 links:[...document.querySelectorAll('a[href]')].filter(visible).slice(0,40).map(a=>({label:a.innerText.slice(0,100),url:a.href}))};
}
export function highlightPage(){
 document.querySelectorAll('[data-foureyes-outline]').forEach(el=>{el.style.outline=el.getAttribute('data-foureyes-outline');el.removeAttribute('data-foureyes-outline')});
 let count=0;
 for(const el of document.querySelectorAll('input[type="password"],a[href]')){
  let mark=el.type==='password';
  if(el.tagName==='A' && /^(https?:\/\/|www\.)/i.test(el.innerText.trim())){
   try{const value=el.innerText.trim();mark=new URL(value.startsWith('www.')?'https://'+value:value).hostname!==new URL(el.href).hostname}catch{}
  }
  if(mark&&el.getClientRects().length){el.setAttribute('data-foureyes-outline',el.style.outline);el.style.outline='3px solid #d68924';count++;}
 }
 return count;
}
