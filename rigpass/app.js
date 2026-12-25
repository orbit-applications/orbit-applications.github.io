const $=s=>document.querySelector(s),cards=[...document.querySelectorAll('.cards button')]
const game=$('#game'),date=$('#date'),submit=$('#submit'),error=$('#error'),slots=$('#slots'),dialog=$('dialog')
let duration=60,start='',version=0,saving=false
const format=(t,extra={})=>new Date(t).toLocaleString('en-US',{timeZone:'America/Edmonton',hour:'numeric',minute:'2-digit',...extra})
async function request(path,body){
 const r=await fetch('https://str8tech.tailb88b1c.ts.net/rigpass-api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return data
}
function options(el,items,label,selected,choose){
 el.replaceChildren(...items.map(value=>{
 const button=document.createElement('button')
 button.type='button'
 button.textContent=label(value)
 button.setAttribute('aria-pressed',value===selected)
 button.onclick=()=>{
 for(const b of el.children)b.setAttribute('aria-pressed',b===button)
 choose(value)
 }
 return button
 }))
}
function update(){
 submit.disabled=!start||saving
 $('#summary').textContent=start?format(start)+' – '+format(Date.parse(start)+duration*60000)+' · '+duration+' min':'Select a start time to continue.'
}
async function refresh(){
 const id=++version
 start='';update();error.textContent=''
 slots.textContent='Checking availability…'
 try{
 const data=await request('slots?date='+date.value+'&duration='+duration)
 if(id!==version)return
 options(slots,data.slots,t=>format(t),start,t=>{start=t;update()})
 if(!data.slots.length)slots.textContent='No times left. Try another date or a shorter session.'
 }catch(e){if(id===version)slots.textContent=e.message}
}
function highlight(){cards.forEach((card,i)=>card.classList.toggle('active',i===game.selectedIndex))}
async function init(){
 const config=await request('config')
 config.games.forEach((g,i)=>{
 game.add(new Option(g,g))
 cards[i].onclick=()=>{game.value=g;highlight();location.hash='booking';$('#booking').scrollIntoView()}
 })
 game.onchange=highlight
 date.min=date.value=config.today;date.max=config.last
 date.onchange=refresh
 options($('#duration'),config.durations,String,duration,d=>{duration=d;refresh()})
 const hour=h=>(h%12||12)+(h>=12&&h<24?' pm':' am')
 $('#hours').textContent='Edmonton time · Daily '+hour(config.open)+' – '+hour(config.close)
 refresh()
}
$('#reserve').onsubmit=async e=>{
 e.preventDefault()
 if(saving||!start)return
 saving=true;update();error.textContent=''
 try{
 const booking=await request('bookings',{name:$('#driver').value.trim(),game:game.value,starts_at:start,duration_minutes:duration})
 $('#receipt').textContent=booking.name+' · '+booking.game+'\n'+format(booking.starts_at,{dateStyle:undefined,weekday:'short',month:'short',day:'numeric'})+' Edmonton time\n'+booking.duration_minutes+' minutes · Save your reference below.'
 $('#ref').textContent=booking.id
 $('#driver').value=''
 dialog.showModal()
 await refresh()
 }catch(e){await refresh();error.textContent=e.message}
 finally{saving=false;update()}
}
$('dialog button').onclick=()=>dialog.close()
init().catch(()=>{if(location.hostname==='str8tech.ca'){location.replace('https://str8tech.tailb88b1c.ts.net/rigpass/'+location.hash);return}error.textContent='Unable to load the schedule. Reload this page to retry.'})
