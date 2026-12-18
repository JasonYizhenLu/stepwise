const $=s=>document.querySelector(s)
const extension=location.protocol==='chrome-extension:'
let steps=[],active=false,start=0,port=null
const tasks=['Prepare launch memo','Review pricing changes','Check mobile layout']
function home(){
 $('#workspace').innerHTML='<small>PRODUCT TEAM / SPRINT 12</small><h2 style="margin:12px 0 22px">In progress</h2>'+tasks.map((t,i)=>'<button class="task" data-task="'+i+'" aria-label="'+t+'">'+t+'<span>Open ↗</span></button>').join('')
}
function task(i){
 $('#workspace').innerHTML='<small>WORK ITEM / 0'+(i+1)+'</small><h2>'+tasks[i]+'</h2><hr><div class="stack"><p>Choose a reviewer</p><div class="row"><button>Design lead</button><button>Product lead</button></div><button class="primary" disabled>Move to review →</button></div>'
 const send=$('#workspace .primary')
 document.querySelectorAll('#workspace .row button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#workspace .row button').forEach(x=>x.ariaPressed=String(x===b));send.disabled=false
 })
 send.onclick=()=>$('#workspace').innerHTML='<span class="tag">✓ Ready for review</span><h2>'+tasks[i]+'</h2><p>Reviewer assigned. The task is now in review.</p>'
}
$('#home').onclick=home
$('#sandbox').addEventListener('click',e=>{
 if(active&&!extension){const info=describe(e.target);if(info)append(info)}
 const btn=e.target.closest('[data-task]')
 if(btn)task(+btn.dataset.task)
},true)
function append(info){
 steps.push({title:info.action+' “'+info.target+'”',seconds:Math.round((Date.now()-start)/1000),kind:info.kind})
 render();$('#guide').scrollTop=$('#guide').scrollHeight
 if(steps.length>=200)stop()
}
function persist(){
 if(extension)chrome.storage.local.set({draft:{steps,name:$('#name').value}})
}
function render(){
 $('#count').textContent=steps.length+' steps'
 $('#guide').replaceChildren()
 if(!steps.length)$('#guide').innerHTML='<div class="blank"><h3>Waiting for your first step</h3><p>Actions will appear here in order.</p></div>'
 steps.forEach((s,i)=>{
 const a=document.createElement('article')
 a.innerHTML='<small>STEP '+String(i+1).padStart(2,'0')+' / '+s.seconds+'s</small><input aria-label="Step '+(i+1)+'"><div class="row"><button aria-label="Move up">↑</button><button aria-label="Move down">↓</button><button>Remove</button></div>'
 const input=a.querySelector('input');input.value=s.title;input.oninput=()=>{s.title=input.value;persist()}
 const [up,down,del]=a.querySelectorAll('button')
 up.disabled=!i;down.disabled=i===steps.length-1
 function move(j){[steps[i],steps[j]]=[steps[j],steps[i]];render()}
 up.onclick=()=>move(i-1);down.onclick=()=>move(i+1);del.onclick=()=>{steps.splice(i,1);render()}
 $('#guide').append(a)
 })
 $('#json').disabled=$('#md').disabled=!steps.length
 persist()
}
function state(on){
 active=on;$('#record').textContent=active?'■ Stop recording':'● Start recording'
 $('#status').textContent=active?'● Recording':'Ready';$('#status').classList.toggle('live',on)
}
function stop(){
 const p=port;port=null;state(false);if(p)p.disconnect()
}
function begin(){start=Date.now()-(steps.at(-1)?.seconds||0)*1000;state(true)}
if(extension){
 $('#demo').hidden=true;$('main').style.gridTemplateColumns='100%'
 $('#desc').textContent='Only record pages you have permission to document. Control labels are saved locally until you clear this guide. Stops on full navigation.'
 let key='',tabId
 chrome.runtime.onConnect.addListener(p=>{
  if(!key||p.name!==key||p.sender.tab?.id!==tabId)return
  key='';port=p;begin()
  p.onMessage.addListener(data=>{if(active&&p===port)append(data)})
  p.onDisconnect.addListener(()=>{if(port===p)stop()})
 })
 $('#record').onclick=async()=>{
 if(active)return stop()
 try{
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
 key=crypto.randomUUID();tabId=tab.id
 const target={tabId}
 await chrome.scripting.executeScript({target,files:['capture.js']})
 await chrome.scripting.executeScript({target,func:installRecorder,args:[key]})
 }catch{key='';$('#status').textContent='Click the toolbar icon on a supported tab first'}
 }
 chrome.storage.local.get('draft').then(({draft})=>{
 if(draft){steps=draft.steps;$('#name').value=draft.name}render()
 })
}else{
 home();render()
 $('#record').onclick=()=>active?stop():begin()
}
$('#name').oninput=persist
$('#clear').onclick=()=>{stop();steps=[];$('#name').value='Untitled guide';render();home()}
$('#add').onclick=()=>{if(!active)start=Date.now()-(steps.at(-1)?.seconds||0)*1000;append({action:'Review',target:'checkpoint',kind:'manual'})}
function save(md){
 const data={title:$('#name').value,steps}
 const a=document.createElement('a')
 const body=md?'# '+data.title+'\n\n'+steps.map((s,i)=>(i+1)+'. '+s.title+' ('+s.seconds+'s)').join('\n'):JSON.stringify(data,null,2)
 a.href=URL.createObjectURL(new Blob([body],{type:'text/plain'}));a.download='steps.'+(md?'md':'json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('#md').onclick=()=>save(true);$('#json').onclick=()=>save(false)
