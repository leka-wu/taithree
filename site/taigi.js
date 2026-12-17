// SPDX-License-Identifier: MIT
// Keep the gallery and town index in sync, including on the two offline pages.
const TaiGi = (() => {
  const key = 'taiuan.displayNames';
  function normalize(s) {
    return s.normalize('NFKD').toLowerCase().replace(/\p{M}+/gu,'')
      .replace(/[\s#._’'‐‑–-]/g,'').replaceAll('臺','台');
  }
  function names(t) {
    return t ? [t.han,t.lo,...(t.variants || [])] : [];
  }
  function bind(tabs, render) {
    const buttons = [...tabs.querySelectorAll('button')];
    function select(value) {
      const tai = value === 'nan';
      for (const b of buttons) b.setAttribute('aria-pressed', String((b.value==='nan')===tai));
      render(tai);
    }
    let current;
    try { current = localStorage.getItem(key); } catch {}
    select(current);
    for (const b of buttons) b.onclick = () => {
      select(b.value);
      try { localStorage.setItem(key,b.value); } catch {}
    };
    window.addEventListener('pageshow',e=>{
      if(e.persisted) try { select(localStorage.getItem(key)); } catch {}
    });
  }
  return {normalize,names,bind};
})();
