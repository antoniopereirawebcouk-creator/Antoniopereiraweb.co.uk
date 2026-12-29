/* Native one-shot enhancement; content is visible without JS. */
(() => {
  "use strict";
  if(!document.body?.classList.contains("premium-page")) return;
  if(typeof window.matchMedia!=="function"||typeof IntersectionObserver!=="function")return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer=null;
  const selectors=".premium-hero,.premium-section-heading,.premium-feature,.premium-detail-hero,.premium-demo-call,.premium-demo-grid .proof-card,.premium-quicklinks>div";
  // Bounded, one-shot entries only. No scroll listener, timer, inline style, network,
  // focus manipulation, link interception, dependency, storage or DOM text edits.
  const nodes=Array.from(document.querySelectorAll(selectors)).slice(0,24);
  function clear(){
    observer?.disconnect();observer=null;
    for(const n of nodes)n.classList.remove("motion-enter");
  }
  function enable(){
    if(preference.matches||observer)return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting||preference.matches)continue;
        observer?.unobserve(entry.target);
        if(!entry.target.matches(":focus-within"))entry.target.classList.add("motion-enter");
      }
    },{threshold:.16,rootMargin:"0px 0px -4% 0px"});
    nodes.forEach(n=>observer.observe(n));
  }
  function update(){if(preference.matches)clear();else enable()}
  preference.addEventListener?.("change",update);
  window.addEventListener("pagehide",clear);
  // Back-forward cache should restore the original stable page, not animate again.
  update();
})();
