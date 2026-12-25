(() => {
 // The ink ring is part of the waiting screen only. It disappears before the camera comes on.
 const welcome=document.getElementById('welcome')
 if(welcome){
   welcome.insertAdjacentHTML('afterbegin',`
    <svg class="ink-orbit" viewBox="0 0 340 340" aria-hidden="true" fill="currentColor" stroke="none">
      <path d="M295 258C240 351 88 338 32 236C-20 138 49 15 160 13C260 9 335 78 321 193C332 89 254 16 164 21C52 26 2 144 41 229C81 318 221 353 295 258Z"/>
      <path d="M24 117C75-27 276-22 320 109C276-16 80-23 24 117M38 250C100 351 239 359 304 245C232 361 82 322 38 250M301 249C409 16 81-93 17 132C83-92 405 24 301 249M23 203C11 121 64 17 184 25C85 24 6 106 23 203Z"/>
      <path d="M28 211Q20 179 24 140M21 209Q27 237 48 261M291 73Q335 129 315 203M66 286Q121 333 211 316" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="315" cy="211" r="3"/><circle cx="312" cy="221" r="1.6"/><circle cx="24" cy="224" r="1.6"/>
    </svg>
   `)
   document.querySelector('#challenge-preview .panels').insertAdjacentHTML('beforeend','<span class="meet-seal" aria-hidden="true">武</span>')
 }
 // Lazy-load the illustration for the daily recommendation below the challenge.
 const crane=document.querySelector('.crane img')
 if(!crane)return
 const art=document.createElement('script')
 art.onload=()=>{crane.src=window.dailyInk}
 art.src='js/daily-art.js'
 document.head.append(art)
})()
