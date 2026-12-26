import test from 'node:test';
import assert from 'node:assert/strict';
import {QrCode} from '../src/vendor/qrcodegen.js';
import {letterPart} from '../src/christmas/routes.js';
import {openParcel,sealParcel} from '../src/christmas/parcel.js';
import {leaves} from '../src/seasons/catalog.js';
import {decodeLetter,encodeLetter,fresh,linkTo} from '../src/seasons/letter.js';
import {decodeTiny,encodeTiny,tinyLetter,tinyLimit,webpFrame} from '../src/seasons/mail/tiny.js';
import {offlineHTML} from '../src/seasons/mail/offline.js';

// Two locally generated, solid 24 x 24 pixel squares.
const webp=Uint8Array.from(Buffer.from('UklGRkQAAABXRUJQVlA4IDgAAAAQAwCdASoYABgAPpFCnEolo6KhqAgAsBIJZQDGQBanFAAA/vdZL/+Sn/5/f8/ue6Iw1bZyh+gAAA==','base64'));
const jpeg=Uint8Array.from(Buffer.from('/9j/4AAQSkZJRgABAgAAAQABAAD//gAPTGF2YzYzLjEuMTAwAP/bAEMACAQEBAQEBQUFBQUFBgYGBgYGBgYGBgYGBgcHBwgICAcHBwYGBwcICAgICQkJCAgICAkJCgoKDAwLCw4ODhERFP/EAE0AAQEAAAAAAAAAAAAAAAAAAAAHAQEBAQAAAAAAAAAAAAAAAAAABAYQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAYABgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCHAN+kAAAAAAf/2Q==','base64'));

test('one to six tiny photos travel only in the fragment for every occasion',()=>{
  const base='https://example.org/game/seasons.html?old=draft#discarded';
  for(const [i,item] of leaves.entries()){
    const card={...fresh(item),motion:i%2?'soft':'live'};
    const prints=i%6?Array(1+i%6).fill(webp):[jpeg];
    const hash=encodeTiny(encodeLetter(card),prints);
    const url=linkTo(hash,base);
    assert.equal(new URL(url).search,'');
    assert.match(hash,/^#s4\.[12]\./);
    assert.ok(url.length<=tinyLimit);
    assert.deepEqual(decodeTiny(letterPart(url+'?from=chat'),decodeLetter),{...card,prints,tiny:true});
  }
  assert.ok(QrCode.encodeText('https://example.org/'.padEnd(tinyLimit,'a'),QrCode.Ecc.LOW));
});

test('thumbnail framing removes metadata and rejects partial, nested and oversized letters',()=>{
  const letter=encodeLetter(fresh(leaves[0]));
  const hash=encodeTiny(letter,[webp,webp]);
  const framed=new Uint8Array(webp.length+14);
  framed.set(webp.subarray(0,12));
  framed.set([69,88,73,70,5,0,0,0,1,2,3,4,5,0],12);
  framed.set(webp.subarray(12),26);
  new DataView(framed.buffer).setUint32(4,framed.length-8,true);
  assert.deepEqual(webpFrame(framed.buffer),webp);
  assert.throws(()=>webpFrame(framed.slice(0,-2).buffer));
  for(const frames of [[],Array(7).fill(webp),[framed],[webp.with(26,97).with(28,97)],
    [webp.with(26,23)],[jpeg.slice(0,-1)],Array(6).fill(jpeg)]){
    assert.throws(()=>encodeTiny(letter,frames));
  }
  for(const bad of [hash.slice(0,-1),hash.slice(0,hash.lastIndexOf('.')),hash+'.',
    hash.replace('#s4.1.','#s4.4.'),hash+'a'.repeat(tinyLimit),hash.replace('.2.','.9.')]){
    assert.throws(()=>decodeTiny(bad,decodeLetter));
  }
});

test('cancellation and a full address stop before drawing a thumbnail',async()=>{
  const letter=encodeLetter(fresh(leaves[3]));
  await assert.rejects(tinyLetter('',letter,[{}],AbortSignal.abort()),{name:'AbortError'});
  await assert.rejects(tinyLetter('x'.repeat(tinyLimit),letter,[{}],new AbortController().signal),/没收全/);
});

test('the seasonal codec opens all six JPEGs in one local high-resolution envelope',async()=>{
  const card={...fresh(leaves[4]),motion:'soft'},prints=Array(6).fill(jpeg);
  const {body,secret}=await sealParcel(card,prints,encodeLetter);
  const copy=await openParcel(await body.arrayBuffer(),secret,decodeLetter);
  assert.deepEqual(copy,{...card,prints,high:true});
});

test('offline albums accept only embedded JPEGs, literal text and script-free photo controls',()=>{
  const src='data:image/jpeg;base64,'+Buffer.from(jpeg).toString('base64');
  const card={title:'&<">',note:'"><script>test</script>',draft:'extra-field',filename:'local-name'};
  const page=offlineHTML(card,src,[src,src]);
  assert.match(page,/default-src 'none'/);
  assert.match(page,/&quot;&gt;&lt;script&gt;test&lt;\/script&gt;/);
  assert.doesNotMatch(page,/extra-field|local-name|<script|https?:\/\//);
  assert.equal(page.match(/<details>/g).length,2);
  assert.equal(page.match(/<img src="data:image\/jpeg;base64,/g).length,3);
  assert.doesNotMatch(offlineHTML(card,src,[]),/<details>/);
  for(const bad of ['https://example.org/','data:text/html;base64,AAAA',src+'" onload="test']){
    assert.throws(()=>offlineHTML(card,bad,[]));
    assert.throws(()=>offlineHTML(card,src,[bad]));
  }
});
