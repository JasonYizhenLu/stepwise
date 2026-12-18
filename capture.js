// Explicit opt-in, in-memory on a single document. Never read form values.
function describe(node){
 const t=node.closest('button,a[href],input[type=checkbox],input[type=radio],select,summary,[role=button],[role=tab],[role=menuitem]')
 if(!t||t.closest('form,[contenteditable=true],[data-private]'))return null
 const kind=t.tagName.toLowerCase()
 const label=(t.getAttribute('aria-label')||t.getAttribute('title')||(kind==='select'||kind==='input'?'':t.innerText)||t.getAttribute('role')||kind)
 .replace(/\S+@\S+/g,'[email]').replace(/\d[\d .-]{3,}\d/g,'[number]').replace(/\s+/g,' ').trim().slice(0,65)
 return {action:kind==='a'?'Open':kind==='select'?'Choose':kind==='input'?'Toggle':'Click',target:label||kind,kind}
}
function installRecorder(channel){
 if(window.__stepwiseStop)window.__stepwiseStop()
 const badge=document.createElement('button')
 badge.textContent='● Stepwise · Stop'
 badge.style.cssText='position:fixed;bottom:14px;right:14px;z-index:2147483647;padding:10px 16px;border:none;border-radius:22px;background:#31265b;color:white;font:600 14px Arial;cursor:pointer'
 document.documentElement.append(badge)
 const end=()=>{
  badge.remove()
  document.removeEventListener('click',handle,true)
  document.removeEventListener('change',handle,true)
  window.removeEventListener('pagehide',end)
  window.__stepwiseStop=null
  port.disconnect()
 }
 const port=chrome.runtime.connect({name:channel})
 port.onDisconnect.addListener(end)
 badge.onclick=end
 function handle(e){
  if(!e.isTrusted||e.target===badge||!(e.target instanceof Element))return
  const info=describe(e.target)
  if(!info||(info.kind==='select')!==(e.type==='change'))return
  port.postMessage(info)
 }
 document.addEventListener('click',handle,true)
 document.addEventListener('change',handle,true)
 window.addEventListener('pagehide',end)
 window.__stepwiseStop=end
}
