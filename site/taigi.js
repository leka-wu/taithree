// SPDX-License-Identifier: MIT
// The two bundled HTML files use this same script, even without localStorage.
const TaiGi = (() => {
  const key = 'taiuan.displayNames';
  const root = document.documentElement, zhLang = root.lang;
  const buttons = [...document.querySelectorAll('.name-mode button')];
  const other = document.getElementById('otherLang');
  const places = [...document.querySelectorAll('a[data-nav]')].map(a=>[a,a.getAttribute('href')]);
  const updates = [];
  let tai = false;
  function normalize(s) {
    return s.normalize('NFKD').toLowerCase().replace(/\p{M}+/gu,'')
      .replace(/[\s#._’'‐‑–-]/g,'').replaceAll('臺','台');
  }
  function names(t) {
    return t ? [t.han,t.lo,...(t.variants || [])] : [];
  }
  const text = (zh,nan) => tai ? nan : zh;
  // Only replace the label. SVG icons, child links and event listeners stay intact.
  for (const el of document.querySelectorAll('[data-nan]')) {
    const node = [...el.childNodes].find(n=>n.nodeType===3 && n.data.trim());
    const zh = node.data;
    updates.push(()=>{
      if(el.tagName==='TITLE')document.title=text(zh,el.dataset.nan);
      else node.data=text(zh,el.dataset.nan);
    });
  }
  for (const attr of ['aria-label','title','placeholder','alt','content']) {
    const alt = 'data-nan-'+attr;
    for (const el of document.querySelectorAll('['+alt+']')) {
      const zh = el.getAttribute(attr);
      updates.push(()=>el.setAttribute(attr,text(zh,el.getAttribute(alt))));
    }
  }
  function link(href) {
    if(!tai)return href;
    const url=new URL(href,location.href);
    url.searchParams.set('lang','nan');
    return url.href;
  }
  function saved(){
    try {return localStorage.getItem(key);} catch {return null;}
  }
  // Closing a dialog restores the previous hash, but the selected language
  // should remain current even when the user changed it inside the dialog.
  function syncURL(){
    if(location.protocol==='file:')return;
    const url=new URL(location.href);
    if(tai)url.searchParams.set('lang','nan');
    else url.searchParams.delete('lang');
    if(url.href!==location.href)history.replaceState(history.state,'',url.href);
  }
  window.addEventListener('popstate',syncURL);
  function select(value,remember=false) {
    tai=value==='nan';
    root.lang=text(zhLang,'nan-Hant-TW');
    for(const b of buttons)b.setAttribute('aria-pressed',String((b.value==='nan')===tai));
    for(const [a,href] of places)a.setAttribute('href',link(href));
    if(remember)try {localStorage.setItem(key,text('zh','nan'));} catch {}
    syncURL();
    for(const fn of updates)fn(tai);
  }
  const lang = new URLSearchParams(location.search).get('lang');
  const explicit = lang==='nan'||lang==='zh';
  select(explicit ? lang : saved(),explicit);
  for(const b of buttons)b.onclick=()=>select(b.value,true);
  if(other)other.onclick=()=>select(text('nan','zh'),true);
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    const pref=saved();
    if(pref && (pref==='nan')!==tai)select(pref);
  });
  function onChange(fn){updates.push(fn);fn(tai);}
  return {normalize,names,text,link,onChange};
})();
