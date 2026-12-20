import test from 'node:test';
import assert from 'node:assert/strict';
import {splitMail,joinMail,firstCard} from '../src/christmas/routes.js';
import {receiveParcel} from '../src/christmas/parcel.js';
import {screenTabTravel,SCREEN_CARRIER_GRIPS,SCREEN_PAPER} from '../src/data/screen.js';
import {QrCode} from '../src/vendor/qrcodegen.js';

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
