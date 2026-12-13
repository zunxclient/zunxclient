/* Zunx Client: copying disabled on every page (search/input boxes stay usable) */
(function(){
 var st=document.createElement("style");
 st.textContent="html,body,body *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea{-webkit-user-select:text;user-select:text}img,a{-webkit-user-drag:none}";
 document.head.appendChild(st);
 function inField(t){if(t&&t.nodeType===3)t=t.parentNode;return !!(t&&t.closest&&t.closest("input,textarea,[contenteditable=true]"))}
 ["copy","cut","contextmenu","selectstart","dragstart"].forEach(function(ev){
  document.addEventListener(ev,function(e){if(!inField(e.target))e.preventDefault()},true)});
 document.addEventListener("keydown",function(e){
  if((e.ctrlKey||e.metaKey)&&/^[acsup]$/i.test(e.key)&&!inField(e.target))e.preventDefault();
  if(e.key==="F12")e.preventDefault()},true);
})();
