const $=s=>document.querySelector(s),panel=$('section'),list=$('#list'),date=$('[type=date]'),key=$('[type=password]')
let token='',seq=0
async function load(id){
 const n=++seq
 list.replaceChildren()
 $('#error').textContent=''
 const headers={Authorization:'Bearer '+token},path='https://str8tech.tailb88b1c.ts.net/rigpass-api/admin/bookings'
 try{
 if(id){
 const result=await fetch(path+'/'+id,{headers,method:'DELETE'})
 if(!result.ok)throw Error('Unable to cancel. Refresh and check the booking.')
 }
 const r=await fetch(path+(date.value?'?date='+date.value:''),{headers})
 if(!r.ok)throw Error('Check your admin key and date.')
 const data=await r.json()
 if(seq!==n)return
 $('#login').hidden=true;panel.hidden=false
 date.value=data.date
 if(!data.bookings.length)list.textContent='No bookings on this date.'
 for(const b of data.bookings){
 const row=document.createElement('div')
 row.className='row'
 row.textContent=new Date(b.starts_at).toLocaleTimeString('en-US',{timeZone:'America/Edmonton',timeStyle:'short'})+' · '+b.duration_minutes+' min · '+b.status+'\n'+b.name+' · '+b.game+'\n'+b.id
 if(b.status==='confirmed'){
 const cancel=document.createElement('button')
 cancel.className='btn small';cancel.textContent='Cancel session'
 cancel.onclick=()=>{if(confirm('Cancel this session for '+b.name+'?'))load(b.id)}
 row.append(cancel)
 }
 list.append(row)
 }
 }catch(e){if(seq===n)$('#error').textContent=e.message}
}
$('form').onsubmit=e=>{e.preventDefault();token=key.value.trim();key.value='';load()}
date.onchange=$('section button').onclick=()=>load()
$('section button+button').onclick=()=>location.reload()
window.onpagehide=()=>{seq++;token='';list.replaceChildren();panel.hidden=true;$('#login').hidden=false}

if(location.hostname==='str8tech.ca')fetch('https://str8tech.tailb88b1c.ts.net/rigpass-api/config').catch(()=>location.replace('https://str8tech.tailb88b1c.ts.net/rigpass/admin/'))
