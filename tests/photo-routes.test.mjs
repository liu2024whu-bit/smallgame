import test from 'node:test';
import assert from 'node:assert/strict';
import {mixedPhotos} from '../src/christmas/photo-input.js';
import {splitMail,joinMail,firstCard,letterPart} from '../src/christmas/routes.js';
import {receiveParcel} from '../src/christmas/parcel.js';
import {download} from '../src/christmas/direct.js';
import {screenTabTravel,SCREEN_CARRIER_GRIPS,SCREEN_PAPER} from '../src/data/screen.js';
import {QrCode} from '../src/vendor/qrcodegen.js';

test('a short response resumes at the first unread byte, or a full reply replaces it',async()=>{
 const packet=Uint8Array.from({length:300},(_,i)=>i%256),progress=[];
 const transfer=download();
 const read=(bytes,status=200,headers={})=>transfer.read(new Response(bytes,{status,headers}),()=>{},value=>progress.push(value));
 const partial=async()=>{
  await assert.rejects(read(packet.slice(0,90),200,{'Content-Length':'300'}),/连上/);
  assert.equal(transfer.offset,90);
 };
 await partial();
 assert.match(progress[0],/30%/);
 const result=await read(packet.slice(90),206,{'Content-Range':'bytes 90-299/300'});
 assert.deepEqual(new Uint8Array(result),packet);
 assert.equal(transfer.offset,0);
 await partial();
 assert.deepEqual(new Uint8Array(await read(packet)),packet);
 await partial();
 await assert.rejects(read(packet.slice(91),206,{'Content-Range':'bytes 91-299/300'}),/没收全/);
 assert.equal(transfer.offset,0);
 await assert.rejects(read(packet,200,{'Content-Length':'99999999'}),/没收全/);
 assert.equal(transfer.offset,0);
});

test('one scan preserves both addresses, uses the earlier expiry and rejects malformed mail',async()=>{
 const key='A'.repeat(43),deadline=Math.floor(Date.now()/1000)+86400;
 const date=n=>n.toString(36).padStart(7,'0');
 const first='#d'+date(deadline)+'.12345678-ab.'+key+'d';
 const second='#w'+date(deadline+2)+'.snow-test.'+key+'w';
 const sent=joinMail({hash:first},{hash:second});
 assert.equal(sent.expires,deadline*1000);
 assert.deepEqual(splitMail(sent.hash),{direct:first,backup:second.replace(date(deadline+2),date(deadline))});
 assert.throws(()=>joinMail({hash:first},{hash:second.replace(key,'B'.repeat(43))}));
 for(const bad of [sent.hash.slice(0,-1),sent.hash+'a',sent.hash.replace('snow-test','test.invalid'),sent.hash.replace('12345678','ZZZZZZZZ')]){
  assert.throws(()=>splitMail(bad));
 }
 await assert.rejects(receiveParcel(sent.hash.replace(date(deadline),'0000001')),/到期/);
 assert.ok(QrCode.encodeText('https://example.com/game/letter.html'+sent.hash,QrCode.Ecc.MEDIUM));
});

test('fast direct delivery avoids a second request',async()=>{
 let backups=0;
 assert.equal(await firstCard(async()=>7,async()=>++backups),7);
 assert.equal(backups,0);
});

test('fallback also works for a damaged packet, a stalled first read, or a failed alternate',async()=>{
 const bad=async()=>{throw Error('unavailable');};
 assert.equal(await firstCard(bad,async()=>13),13);
 let cancelled=false;
 const stuck=signal=>new Promise(resolve=>signal.addEventListener('abort',()=>{cancelled=true;resolve(null);}));
 assert.equal(await firstCard(stuck,async()=>19,1),19);
 assert.ok(cancelled);
 assert.equal(await firstCard(()=>new Promise(resolve=>setTimeout(resolve,15,21)),bad,0),21);
 await assert.rejects(firstCard(bad,bad),/取到/);
});

test('every screen tab remains reachable along the lower lip, even at the limits of the sheet',()=>{
 const edge=SCREEN_PAPER[1]+SCREEN_PAPER[3];
 for(const [,y,,h] of SCREEN_CARRIER_GRIPS){
  assert.ok(y+screenTabTravel(-100)>=edge);
  assert.ok(y+h+screenTabTravel(100)<776);
 }
});

test('shared links keep the fragment local and recover only a missing route marker',()=>{
 const key='s'.repeat(43);
 for(const hash of ['#m0zzzzzz.12345678-ab.snow.'+key+'m','#w0zzzzzz.snow.'+key+'w','#d0zzzzzz.12345678-ab.'+key+'d']){
  assert.equal(letterPart('https://example.com/?from=chat'+hash+'#wechat_redirect'),hash);
  assert.equal(letterPart(hash+'%E3%80%82'),hash);
  assert.equal(letterPart(hash+'%26from=groupmessage'),hash);
  assert.equal(letterPart(hash.slice(0,-1)),hash);
  assert.equal(letterPart(hash.slice(0,-2)),hash.slice(0,-2));
  assert.equal(letterPart('?link='+encodeURIComponent(hash)),'');
 }
 assert.equal(letterPart('#5'+key+'?from=chat'),'#5'+key);
 assert.equal(letterPart('#m%zz'),'');
});

test('mixed letters show local prints first and keep mounts paired when art arrives out of order',async()=>{
 const layout=[2,0,3,0,4],mounts=layout.map((_,pin)=>({pin,level:pin%3}));
 const first={},second={},pending=new Map(),updates=[];
 const load=id=>new Promise((resolve,reject)=>pending.set(id,{resolve,reject}));
 const initial=mixedPhotos({fields:{mounts},layout},[first,second],load,next=>updates.push(next));
 assert.deepEqual(initial.fields.mounts,[mounts[1],mounts[3]]);
 assert.equal(initial.photos[0],first);
 assert.equal(initial.photos[1],second);
 pending.get(4).reject(Error('offline'));
 pending.get(3).resolve({artId:3});
 await Promise.resolve();
 assert.deepEqual(updates[0].fields.mounts,[mounts[1],mounts[2],mounts[3]]);
 assert.equal(updates[0].photos[2],second);
 pending.get(2).resolve({artId:2});
 await Promise.resolve();
 assert.equal(updates.length,2);
 assert.deepEqual(updates[1].fields.mounts,mounts.slice(0,4));
 assert.deepEqual(updates[1].photos,[{artId:2},first,{artId:3},second]);
 assert.equal(updates[1].photos[1],first);
 assert.equal(updates[1].photos[3],second);
});
