'use strict';
const $=id=>document.getElementById(id), T=TotpLab;
let secret=null, remainingAttempts=3, verified=false, pending=false, generation=0;
const now=()=>Date.now()/1000;
function state(){
 const enrolled=Boolean(secret);
 $('otp').disabled=!enrolled||verified||remainingAttempts<=0||pending;
 $('verify').disabled=$('otp').disabled;
 $('attempts').textContent=remainingAttempts+' incorrect checks remaining.';
 $('outcome').textContent=verified?'Demo verified':remainingAttempts<=0?'Demo locked':'Not verified';
}
function tick(){
 if(!secret){$('seconds').textContent='—';$('remaining').value=0;return;}
 const left=30-Math.floor(now())%30;$('seconds').textContent=left;$('remaining').value=left;
}
function reset(){
 generation++;if(secret)secret.fill(0);secret=null;remainingAttempts=3;verified=false;pending=false;
 for(const id of ['secret','uri','pin','otp'])$(id).value='';
 $('status').textContent='Demo reset. Start by checking the example PIN.';state();tick();
}
$('pinform').addEventListener('submit',event=>{
 event.preventDefault();if(secret){$('status').textContent='A demo session already exists. Reset to create a new one.';return;}
 if($('pin').value!=='2468'){$('status').textContent='Incorrect example PIN. Try 2468.';return;}
 $('pin').value='';
 if(!window.isSecureContext||!crypto?.subtle){$('status').textContent='WebCrypto requires HTTPS or localhost in this browser. Use GitHub Pages or a local web server.';return;}
 secret=T.newSecret();$('secret').value=T.base32(secret);$('uri').value=T.uri(secret);
 $('status').textContent='Example PIN accepted. Enroll the separate demo key in your authenticator.';state();tick();
});
$('otpform').addEventListener('submit',async event=>{
 event.preventDefault();if(!secret||verified||remainingAttempts<=0||pending)return;
 const id=generation, code=$('otp').value, time=now(),count=T.counter(time);pending=true;state();
 try{
  const expected=await T.hotp(secret,count);
  if(id!==generation)return;
  $('otp').value='';
  if(T.counter(now())!==count){$('status').textContent='The time window changed during checking. Try the new code.';return;}
  if(code===expected){verified=true;$('status').textContent='Correct current-window code. This demo session cannot accept another code unless reset.';}
  else{remainingAttempts--; $('status').textContent=remainingAttempts?'Incorrect or expired code. Check the authenticator clock and try again.':'Three incorrect checks. Reset the demo to start a new session.';}
 }catch(e){if(id===generation)$('status').textContent='Verification error: '+e.message;}
 finally{if(id===generation){pending=false;state();}}
});
$('reset').onclick=reset;setInterval(tick,250);state();tick();
