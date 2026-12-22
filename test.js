const assert=require('node:assert/strict'),T=require('./totp.js'),{webcrypto}=require('node:crypto');
(async()=>{
 const text=x=>new TextEncoder().encode(x);
 const secret=text('12345678901234567890');
 // RFC 6238 Appendix B, SHA-1 reference results (8 digits).
 for(const [time,expected] of [[59,'94287082'],[1111111109,'07081804'],[1111111111,'14050471'],[1234567890,'89005924'],[2000000000,'69279037'],[20000000000,'65353130']])
 assert.equal(await T.totp(secret,time,8,webcrypto),expected);
 assert.equal(await T.totp(secret,59,6,webcrypto),'287082');
 assert.equal(await T.totp(secret,30,6,webcrypto),await T.totp(secret,59,6,webcrypto));
 assert.notEqual(await T.totp(secret,59,6,webcrypto),await T.totp(secret,60,6,webcrypto));
 for(const [input,expected] of [['',''],['f','MY'],['fo','MZXQ'],['foo','MZXW6'],['foob','MZXW6YQ'],['fooba','MZXW6YTB'],['foobar','MZXW6YTBOI']])assert.equal(T.base32(text(input)),expected);
 assert.deepEqual(Array.from(T.counterBytes(256n)),[0,0,0,0,0,0,1,0]);
 assert.throws(()=>T.counter(-1));assert.throws(()=>T.counterBytes(-1n));assert.throws(()=>T.counterBytes(2n**64n));
 await assert.rejects(T.hotp(new Uint8Array(),0n,6,webcrypto));await assert.rejects(T.hotp(secret,0n,5,webcrypto));
 assert.equal(T.newSecret(webcrypto).length,20);assert.equal(T.base32(T.newSecret(webcrypto)).length,32);
 assert.match(T.uri(secret),/^otpauth:\/\/totp\//);assert.match(T.uri(secret),/digits=6&period=30$/);
 console.log('RFC 6238 SHA-1 vectors, Base32 vectors, time window, bounds and enrollment checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
