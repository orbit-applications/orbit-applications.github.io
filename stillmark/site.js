// Add the published https://apps.apple.com/... URL here.
const appStoreURL = ''
const modal=document.querySelector('dialog')
const ready=/^https:\/\/apps\.apple\.com\//.test(appStoreURL)
if(ready){
  document.querySelector('.availability').textContent='Available for iPhone'
  document.querySelectorAll('.release').forEach(el=>el.textContent='Available on the App Store for iOS 17 or later.')
}
for(const button of document.querySelectorAll('.download')){
  button.onclick=()=>ready?location.assign(appStoreURL):modal.showModal()
}
document.querySelector('.dismiss').onclick=()=>modal.close()
modal.onclick=event=>{if(event.target===modal)modal.close()}
const descriptions={
  clean:'Natural color with no film effect. Use this as your starting point.',
  retro:'A warm 35 mm look with a date stamp in the corner, like a late ’80s compact.',
  instant:'A square crop, softer contrast and a deep ivory border for a vintage instant print.',
  single:'Warm highlights and darker corners give a sunny afternoon the feel of a disposable camera.'
}
for(const button of document.querySelectorAll('[data-look]')){
  button.onclick=()=>{
    for(const item of document.querySelectorAll('[data-look]'))item.setAttribute('aria-pressed',item===button)
    document.querySelector('.print').dataset.style=button.dataset.look
    document.querySelector('#description').textContent=descriptions[button.dataset.look]
  }
}
const align=document.querySelector('#align')
align.oninput=()=>{
 const value=Number(align.value)
 const overlay=document.querySelector('.echo')
 overlay.animate([{transform:'translate('+value/4+'%,'+value/7+'%)'}],{duration:0,fill:'forwards'})
 document.querySelector('#matched').textContent=value===0?'Aligned. Both views now match.':'Slide to match the horizon.'
}
const form=document.querySelector('#join'), message=document.querySelector('#message')
form.onsubmit=async event=>{
  event.preventDefault()
  const submit=form.querySelector('button')
  submit.disabled=true
  message.textContent='Joining…'
  try{
    const result=await fetch(form.dataset.endpoint || '/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
    if(!result.ok)throw Error(result.status)
    form.hidden=true
    message.className='joined'
    message.textContent='You’re on the list. We’ll email you when Stillmark lands on Android.'
  }catch(error){
    message.textContent=error.message==='429'?'Please wait a minute and try again.':'Couldn’t join. Check your email address and connection, then try again.'
    submit.disabled=false
  }
}
