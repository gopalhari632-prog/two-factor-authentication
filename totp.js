// Original educational implementation of RFC 6238 (TOTP) and RFC 4226 truncation.
(function(root){
'use strict';
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',step=30;
function base32(bytes){
 let bits=0,value=0,out='';
 for(const byte of bytes){value=(value<<8)|byte;bits+=8;while(bits>=5){out+=alphabet[(value>>>(bits-5))&31];bits-=5;}value&=(1<<bits)-1;}
 if(bits)out+=alphabet[(value<<(5-bits))&31];return out;
}
function counter(seconds){
 if(!Number.isFinite(seconds)||seconds<0)throw new Error('Invalid Unix time');
 return BigInt(Math.floor(seconds/step));
}
function counterBytes(count){
 if(typeof count!=='bigint'||count<0n||count>=2n**64n)throw new Error('Invalid counter');
 const bytes=new Uint8Array(8);for(let i=7;i>=0;i--){bytes[i]=Number(count&255n);count>>=8n;}return bytes;
}
async function hotp(secret,count,digits=6,webcrypto=root.crypto){
 if(![6,8].includes(digits))throw new Error('Use 6 or 8 digits.');
 if(!(secret instanceof Uint8Array)||!secret.length)throw new Error('Secret must be nonempty bytes.');
 if(!webcrypto?.subtle)throw new Error('WebCrypto unavailable: use HTTPS or localhost.');
 const key=await webcrypto.subtle.importKey('raw',secret,{name:'HMAC',hash:'SHA-1'},false,['sign']);
 const hash=new Uint8Array(await webcrypto.subtle.sign('HMAC',key,counterBytes(count)));
 const off=hash[hash.length-1]&15;
 const binary=(hash[off]&127)*16777216+hash[off+1]*65536+hash[off+2]*256+hash[off+3];
 return (binary%(10**digits)).toString().padStart(digits,'0');
}
function totp(secret,seconds,digits=6,webcrypto=root.crypto){return hotp(secret,counter(seconds),digits,webcrypto);}
function newSecret(webcrypto=root.crypto){return webcrypto.getRandomValues(new Uint8Array(20));}
function uri(secret){return 'otpauth://totp/Local%202FA%20Lab:Demo?secret='+base32(secret)+'&issuer=Local%202FA%20Lab&algorithm=SHA1&digits=6&period=30';}
const api={step,base32,counter,counterBytes,hotp,totp,newSecret,uri};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TotpLab=api;
})(globalThis);
