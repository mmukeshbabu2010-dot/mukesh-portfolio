
(() => {
 const root=document.documentElement;
 if(document.body) document.body.classList.add("site-intro");
 const key="mb-portfolio-theme";
 const saved=(()=>{try{return localStorage.getItem(key)}catch(_){return null}})();
 const initial=saved==="dark"||saved==="light"?saved:"light";
 root.dataset.theme=initial;
 const meta=document.querySelector('meta[name="theme-color"]');
 const apply=theme=>{
   root.dataset.theme=theme;
   if(meta) meta.setAttribute("content",theme==="dark"?"#18283B":"#F7F6F1");
   try{localStorage.setItem(key,theme)}catch(_){}
   const button=document.querySelector(".theme-toggle");
   if(button){button.setAttribute("aria-label",theme==="dark"?"Switch to light theme":"Switch to dark theme");button.setAttribute("aria-pressed",String(theme==="dark"));button.querySelector(".theme-label").textContent=theme==="dark"?"DARK":"LIGHT";button.querySelector(".theme-icon").textContent=theme==="dark"?"☾":"☼";}
 };
 const mount=()=>{
   const nav=document.querySelector(".nav");
   const museumBar=document.querySelector(".top > div");
   const host=nav||museumBar;
   if(!host||document.querySelector(".theme-toggle"))return;
   const button=document.createElement("button");
   button.type="button";button.className="theme-toggle";button.innerHTML='<span class="theme-icon" aria-hidden="true">☼</span><span class="theme-label">LIGHT</span><span class="theme-toggle-track" aria-hidden="true"></span>';
   button.addEventListener("click",()=>apply(root.dataset.theme==="dark"?"light":"dark"));
   const cta=host.querySelector(".nav-cta")||host.querySelector(".exit");
   if(cta)cta.insertAdjacentElement("afterend",button);else host.append(button);
   apply(root.dataset.theme);
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
