import test from 'node:test';
import { readFileSync } from 'node:fs';
import { parseDelivery,sealedPage } from '../src/christmas/delivery.js';
import { imageSize,openParcel,sealParcel } from '../src/christmas/parcel.js';
import assert from 'node:assert/strict';
import { letterCode, readLetter } from '../src/christmas/letter-code.js';
import { paperFields } from '../src/christmas/paper.js';
import { lightSign, SIGNS, ALBUMS, yearCard,yearTitle,springCard,winterLetters } from '../src/christmas/stationery.js';
import { LOOKS,restoreLook,newYearLook,clockLook,springLook,yearRoute,nextLook,sameLook } from '../src/christmas/looks.js';
import { letterPage } from '../src/christmas/night-letter.js';
import { videoSettings } from '../src/christmas/frames.js';
import { QrCode } from '../src/vendor/qrcodegen.js';
import {playhead} from '../src/christmas/spark-score.js';
import { midnightFrame } from '../src/christmas/midnight.js';
import { chimeLights,openNotes } from '../src/christmas/sound.js';

const fields={recipient:'小熊',wish:'一起看雪吧。\n❄️',signature:'小鹿',cover:'轻轻一碰',heading:2,tint:3,face:1,tune:2};
const card={look:{...restoreLook(LOOKS[6]),rhythm:2,glow:2,fireflies:1,wind:2},fields,lamp:'岁岁平安',angle:-1.342,bells:true,moving:false};

test('clock fireworks travel with the original card, independently of drawings, text and mounts',()=>{
  const plain={...card,fields:{...fields,heading:yearTitle}};
  const salvo=[[0,100,0,4],[60,27,16,1],[99,18,0,0]];
  const special={...plain,fields:{...plain.fields,salvo,mounts:[{pin:240,level:1}]},
    note:'新年好',drawing:[[[.1,.4],[.6,.5]]],layout:[1]};
  const received=readLetter(letterCode(special));
  assert.deepEqual(received.fields.salvo,salvo);
  assert.equal(playhead(salvo,1).length,1);
  assert.equal(playhead(salvo,1.61).length,3);
  assert.equal(playhead(salvo,null).length,3);
  const long=[salvo[0],...Array(7).fill(salvo[1])];
  assert.ok(playhead(long,3.65,true).some(s=>s.age<.1));
  assert.deepEqual(playhead(long,6.18,true),[]);
  assert.deepEqual(received.fields.mounts,special.fields.mounts);
  assert.equal(received.drawing.length,1);
  assert.equal(received.note,'新年好');
  assert.equal(readLetter(letterCode(plain)).fields.salvo,undefined);
  assert.throws(()=>letterCode({...card,fields:{...fields,salvo}}));
  for(const invalid of [[],[[40,50,1,3]],[[101,0,0,4]],[[0,23,0,5]],Array(9).fill(salvo[0])])
    assert.throws(()=>letterCode({...plain,fields:{...plain.fields,salvo:invalid}}));
});

test('the inserted page is optional, bounded and independent of the cover',()=>{
  assert.equal(readLetter(letterCode(card)).note,undefined);
  for(const note of ['','给今天的你。\n<&>', '雪'.repeat(180)]){
    const hash=letterCode({...card,note});
    const copy=readLetter(hash);
    assert.equal(copy.note,note);
    assert.equal(copy.fields.wish,fields.wish);
    assert.equal(copy.fields.cover,fields.cover);
    assert.throws(()=>readLetter(hash.slice(0,-2)));
  }
  for(const note of [null,42,'雪'.repeat(181)])assert.throws(()=>letterCode({...card,note}));
});

test('New Year and the legacy warm wishes card remain distinct after sharing',()=>{
  for(const heading of [0,3,yearTitle,yearTitle+1]){
    const year=heading>=yearTitle;
    const copy=readLetter(letterCode({...card,look:newYearLook,fields:{...fields,heading,tune:3},note:'元旦快乐'}));
    assert.equal(yearCard(copy.fields),year);
    assert.equal(copy.fields.heading,heading);
    assert.equal(copy.fields.tune,3);
    assert.equal(copy.note,'元旦快乐');
    assert.deepEqual(copy.look,restoreLook(newYearLook));
  }
  assert.ok(yearRoute('#newyear')&&yearRoute('#write-newyear'));
  assert.ok(!yearRoute('#write-bells')&&!yearRoute('#lanterns'));
  const mine={...newYearLook,sky:1};
  assert.ok(sameLook(nextLook(mine,mine,-1,true),newYearLook));
  assert.ok(sameLook(nextLook(newYearLook,mine,1,true),mine));
  assert.ok(sameLook(nextLook(LOOKS[0],null,-1,true),newYearLook));
  assert.deepEqual([0,.99,1,1.99,2,2.99,3,60].map(t=>midnightFrame(t).number),['3','3','2','2','1','1','2027','2027']);
  assert.equal(midnightFrame(-1),null);
  assert.equal(openNotes[3].length,4);
  for(let f=0;f<240;f++)for(const light of chimeLights(f/25,3))assert.ok(Number.isFinite(light.height));
});

test('the address carries only the chosen settings, even when the editor has photos',()=>{
  const hash=letterCode({...card,photoFiles:['not-a-link'],photos:[{name:'local-only'}],preview:true});
  assert.equal(hash,letterCode(card));
  const target=new URL('letter.html'+hash,'https://example.org/game/christmas.html?v=test');
  assert.equal(target.pathname,'/game/letter.html');
  assert.equal(target.search,'');
  const decoded=readLetter(target.hash);
  assert.deepEqual(decoded.fields,fields);
  assert.deepEqual(decoded.look,card.look);
  assert.equal(decoded.moving,false);
  assert.equal(decoded.bells,true);
  assert.deepEqual(decoded.prints,[]);
  assert.equal(decoded.lamp,card.lamp);
  assert.ok(Math.abs(Math.sin(decoded.angle)-Math.sin(card.angle))<.013);
  assert.ok(QrCode.encodeText(target.href,QrCode.Ecc.MEDIUM).size<90);
});

test('long hand drawings are simplified independently, bounded, and still fit a QR',()=>{
  const points=Array.from({length:3200},(_,i)=>[i/3200,.45+.27*Math.sin(i/130)]);
  const drawing=[points,[[.2,.8]],[[.4,.5],[.52,.64],[.7,.4]]];
  const hash=letterCode({...card,drawing});
  const restored=readLetter(hash).drawing;
  assert.equal(restored.length,3);
  assert.ok(restored[0].length<points.length&&restored[0].length>10);
  assert.equal(restored[1].length,1);
  assert.ok(Math.abs(restored[0].at(-1)[0]-points.at(-1)[0])<.004);
  assert.ok(hash.length<740);
  assert.ok(QrCode.encodeText('https://example.org/game/letter.html'+hash,QrCode.Ecc.MEDIUM));
  assert.throws(()=>readLetter(hash.slice(0,-4)));
  assert.throws(()=>readLetter(hash+'?oops'));
  assert.throws(()=>readLetter('#2'+'A'.repeat(2100)));
  assert.throws(()=>letterCode({...card,fields:{...fields,tune:10}}));
  assert.throws(()=>letterCode({...card,prints:[new Uint8Array(300)]}));
});

test('the built-in lamps and scene postcards are shared by ID',()=>{
  for(let sign=1;sign<SIGNS.length;sign++){
    const lights=lightSign(sign);
    for(const [x,y] of lights.flat())assert.ok(x>=0&&y>=0&&x<=1&&y<=1);
    const next=readLetter(letterCode({...card,sign,album:2}));
    assert.equal(next.sign,sign);
    assert.equal(next.album,2);
    assert.equal(next.drawing,null);
  }
});

test('the offline invitation is text, never new document markup',()=>{
  const page=letterPage('data:image/jpeg;base64,AAAA','data:image/jpeg;base64,BBBB',{cover:'<b> & </b>',tune:1});
  assert.ok(page.includes('&lt;b&gt; &amp; &lt;/b&gt;'));
  assert.ok(page.includes('data-notes="[7,4,2,4]"'));
});

test('portrait and landscape movies request a suitable H.264 level for each resolution',()=>{
  for(const [w,h,level,rate] of [[1920,1080,'28',7500000],[2560,1440,'32',14000000],[3840,2160,'33',28000000]]){
    for(const [width,height] of [[w,h],[h,w]]){
      const config=videoSettings(width,height);
      assert.equal(config.width,width);
      assert.equal(config.height,height);
      assert.equal(config.framerate,25);
      assert.equal(config.bitrate,rate);
      assert.equal(config.codec,'avc1.4200'+level);
    }
  }
});

test('all four light controls travel together, and printed winter codes stay readable',()=>{
  const guide=readFileSync(new URL('../guide.html',import.meta.url),'utf8');
  const [,sample]=guide.match(/id="sample-letter" href="letter\.html(#2[^"]+)"/);
  const old=readLetter(sample);
  assert.equal(old.look.trail,0);
  assert.ok(old.fields.wish);
  for(let i=0;i<256;i++){
    const look={...card.look,trail:i&3,spark:i>>2&3,garland:i>>4&3,fall:i>>6};
    const hash=letterCode({...card,look});
    assert.equal(hash.slice(0,2),i?'#3':'#2');
    assert.deepEqual(readLetter(hash).look,look);
  }
});

// 32 px solid navy JPEG, generated locally for this test.
const square=Uint8Array.from(Buffer.from('/9j/4AAQSkZJRgABAgAAAQABAAD//gAPTGF2YzYzLjEuMTAwAP/bAEMACAQEBAQEBQUFBQUFBgYGBgYGBgYGBgYGBgcHBwgICAcHBwYGBwcICAgICQkJCAgICAkJCgoKDAwLCw4ODhERFP/EAE0AAQEAAAAAAAAAAAAAAAAAAAAHAQEBAQAAAAAAAAAAAAAAAAAABAYQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAgACADASIAAhEAAxEA/9oADAMBAAIRAxEAPwCHAN+kAAAAAAf/2Q==','base64'));
test('one to six crops and a styled letter open as one envelope',async()=>{
  const look=restoreLook(LOOKS[7]);
  for(const n of [1,2,3,4,5,6]){
    const prints=Array(n).fill(square);
    const photoFirst=n>3,tune=n%4,note=n%2?'第一场雪。':undefined;
    const {body,secret}=await sealParcel({...card,look,fields:{...card.fields,tune},photoFirst,note},prints);
    const opened=await openParcel(await body.arrayBuffer(),secret);
    assert.equal(opened.high,true);
    assert.equal(opened.photoFirst,photoFirst);
    assert.equal(opened.note,note);
    assert.deepEqual(opened.look,look);
    assert.deepEqual(opened.fields,{...fields,tune});
    assert.deepEqual(opened.prints,prints);
    assert.deepEqual(opened.prints.map(imageSize),Array(n).fill(32));
  }
});

test('envelopes reject absent or excess photos, mixed albums and incomplete JPEG headers',async()=>{
  await assert.rejects(sealParcel(card,[]));
  await assert.rejects(sealParcel(card,Array(7).fill(square)));
  await assert.rejects(sealParcel({...card,album:2},[square]));
  await assert.rejects(sealParcel(card,[square.slice(0,26)]));
  assert.throws(()=>imageSize(new Uint8Array(750000)));
});

test('a mixed letter preserves art order, crop positions and size without publishing other pictures',async()=>{
  const layout=[2,0,6,0,8,1];
  for(const locketSize of [0,1,2]){
    const mixed={...card,fields:{...fields,locketSize},layout};
    const hash=letterCode(mixed);
    assert.match(hash,/^#4/);
    assert.deepEqual(readLetter(hash).layout,layout);
    assert.equal(readLetter(hash).fields.locketSize,locketSize);
    const {body,secret}=await sealParcel(mixed,[square,square]);
    const letter=await openParcel(await body.arrayBuffer(),secret);
    assert.deepEqual(letter.layout,layout);
    assert.deepEqual(letter.prints,[square,square]);
    await assert.rejects(sealParcel(mixed,[square]));
  }
  for(const invalid of [[ALBUMS.flat().length+1],[-1],[1,2,3,4,5,6,7]]){
    assert.throws(()=>letterCode({...card,layout:invalid}));
  }
  assert.throws(()=>letterCode({...card,layout,fields:{...fields,locketSize:3}}));
});

test('pins and sizes stay with their slots in the fragment and HD envelope',async()=>{
  const layout=[2,0,4,0],mounts=[100,381,622,875].map((pin,i)=>({pin,level:i%3}));
  const mixed={...card,fields:{...fields,mounts},layout};
  const hash=letterCode(mixed);
  assert.match(hash,/^#5/);
  assert.deepEqual(readLetter(hash).fields.mounts,mounts);
  assert.deepEqual(readLetter(hash).layout,layout);
  const {body,secret}=await sealParcel(mixed,[square,square]);
  const opened=await openParcel(await body.arrayBuffer(),secret);
  assert.deepEqual(opened.fields.mounts,mounts);
  assert.deepEqual(opened.layout,layout);
  for(const bad of [{pin:876,level:0},{pin:99,level:0},{pin:300,level:3},{pin:200.1,level:1}]){
    assert.throws(()=>letterCode({...mixed,fields:{mounts:[bad,...mounts.slice(1)]}}));
  }
  assert.throws(()=>letterCode({...mixed,layout:layout.slice(1)}));
  assert.throws(()=>readLetter(hash.slice(0,-2)));
});

test('messaging links preserve the last key character, the host boundary and the seven day cutoff',()=>{
  const now=1700000000000,expires=now+7*86400000,slug='snowy-letter-3';
  const key='a'.repeat(42)+'_';
  const hash='#w'+(expires/1000).toString(36).padStart(7,'0')+'.'+slug+'.'+key+'w';
  assert.deepEqual(parseDelivery(hash,now),{slug,expires,key});
  assert.ok(parseDelivery(hash,expires-1));
  assert.throws(()=>parseDelivery(hash,expires));
  for(const bad of ['-bad','bad-','x.y','bad/','@bad','x'.repeat(64),'']){
    assert.throws(()=>parseDelivery(hash.replace(slug,bad),now));
  }
  assert.throws(()=>parseDelivery(hash.slice(0,-1),now));
});

test('a direct letter page hands only the encrypted packet to the game origin',async()=>{
  const {body,secret}=await sealParcel(card,[square,square]);
  const html=await (await sealedPage(body)).text();
  const packet=doc=>Buffer.from(doc.match(/id="packet">([^<]*)<\/script>/)[1],'base64');
  assert.ok(html.includes('"https://liu2024whu-bit.github.io"'));
  assert.ok(!html.includes(secret)&&!html.includes(fields.recipient)&&!html.includes(fields.wish));
  const bytes=Uint8Array.from(packet(html));
  const opened=await openParcel(bytes.buffer,secret);
  assert.deepEqual(opened.fields,fields);
  assert.deepEqual(opened.prints,[square,square]);
  const large=Buffer.alloc(50003,37);
  assert.deepEqual(packet(await (await sealedPage(new Blob([large]))).text()),large);
  await assert.rejects(sealedPage(new Blob([new Uint8Array(2300001)])));
});

test('all three guide invitations match their scenes and letters',()=>{
  const guide=readFileSync(new URL('../guide.html',import.meta.url),'utf8');
  for(const [i,occasion] of ['bells','newyear','spring'].entries()){
    const hash=guide.split('id="sample-'+occasion+'" href="letter.html')[1].split('"')[0];
    const {fields,note,prints,look}=readLetter(hash);
    assert.deepEqual(prints,[]);
    assert.equal(note,winterLetters[i].note);
    assert.equal(yearCard(fields),i===1);
    assert.equal(springCard(fields),i===2);
    if(i)assert.equal(look.shape,i===1?clockLook.shape:springLook.shape);
    assert.equal(paperFields(fields,note).greeting,winterLetters[i].greeting);
  }
  assert.deepEqual(winterLetters[0].note.split('\n'),[
    '有时候想想，挺神奇的。',
    '刚认识那会儿，哪会想到，这么多年以后，我有点什么事，还是想第一个跟你讲。',
    '能相识这么久，很开心。',
    '圣诞快乐呀。',
  ]);
});

test('a preview, a sealed note and a blank insert keep the sender’s own text',()=>{
  const cardFields={...fields,heading:yearTitle+1};
  const {fields:delivered,note}=readLetter(letterCode({...card,fields:cardFields,note:'收到啦。'}));
  assert.deepEqual(paperFields(delivered,note),paperFields(cardFields,'收到啦。'));
  assert.equal(paperFields(delivered,'').note,fields.wish);
  assert.equal(paperFields({...delivered,wish:''},'').note,'元旦快乐');
  assert.equal(paperFields(delivered,note).greeting,'给 小熊');
  assert.equal(paperFields(delivered,note).signature,'小鹿');
});

test('illustrated stationery uses the same encrypted mailbox with its own decoder',async()=>{
  const {occasion}=await import('../src/seasons/catalog.js');
  const {fresh,encodeLetter,decodeLetter}=await import('../src/seasons/letter.js');
  const card={...fresh(occasion('qixi')),motion:'soft'};
  const {body,secret}=await sealParcel(card,[square],encodeLetter);
  const copy=await openParcel(await body.arrayBuffer(),secret,decodeLetter);
  assert.deepEqual(copy,{...card,prints:[square],high:true});
  await assert.rejects(openParcel(await body.arrayBuffer(),secret));
});
