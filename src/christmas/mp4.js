// A short, fixed-rate AVC card (no reordered frames), with optional AAC-LC.
// Only the box headers and sample tables are assembled in memory.
const rate=48000;
const zero=n=>new Uint8Array(n);
const text=s=>new TextEncoder().encode(s);
const short=n=>Uint8Array.of(n>>>8,n);
const word=n=>Uint8Array.of(n>>>24,n>>>16,n>>>8,n);
const size=parts=>parts.reduce((n,part)=>n+part.byteLength,0);
function join(...parts){
  const bytes=zero(size(parts));
  let i=0;
  for(const part of parts){bytes.set(part,i);i+=part.byteLength;}
  return bytes;
}
const box=(type,...parts)=>join(word(8+size(parts)),text(type),...parts);
const full=(type,flags,...parts)=>box(type,word(flags),...parts);
const matrix=join(word(65536),zero(12),word(65536),zero(12),word(0x40000000));
const refs=box('dinf',full('dref',0,word(1),full('url ',1)));
const entry=join(zero(6),short(1));

function avc(width,height,description){
  return box('avc1',entry,zero(16),short(width),short(height),
    word(72*65536),word(72*65536),zero(4),short(1),zero(32),
    short(24),short(65535),box('avcC',description));
}

function aac(description){
  // The nested descriptors for AAC AudioSpecificConfig fit a one-byte length.
  function descriptor(tag,...parts){
    const n=size(parts);
    if(n>=128)throw new Error('Unsupported AAC descriptor');
    return join(Uint8Array.of(tag,n),...parts);
  }
  const decoder=descriptor(4,Uint8Array.of(0x40,0x15),zero(3),word(128000),
    word(128000),descriptor(5,description));
  const es=descriptor(3,short(2),zero(1),decoder,descriptor(6,Uint8Array.of(2)));
  return box('mp4a',entry,zero(8),short(2),short(16),zero(4),
    word(rate*65536),full('esds',0,es));
}

function table(rows){
  const bytes=zero(4*rows.length);
  const view=new DataView(bytes.buffer);
  rows.forEach((n,i)=>view.setUint32(i*4,n));
  return bytes;
}

// Both tracks share the 48 kHz movie clock. Each has one contiguous chunk.
function track({samples,description},offset,delta,width=0,height=0){
  const video=width>0;
  const count=word(samples.length),duration=word(samples.length*delta);
  const tkhd=full('tkhd',3,zero(8),word(video?1:2),zero(4),duration,
    zero(12),short(video?0:256),zero(2),matrix,word(width*65536),word(height*65536));
  const mdhd=full('mdhd',0,zero(8),word(rate),duration,short(0x55c4),zero(2));
  const hdlr=full('hdlr',0,zero(4),text(video?'vide':'soun'),zero(12),
    text(video?'VideoHandler':'SoundHandler'),zero(1));
  const format=video?avc(width,height,description):aac(description);
  const keys=video?samples.flatMap((s,i)=>s.key?[i+1]:[]):[];
  const stbl=box('stbl',
    full('stsd',0,word(1),format),
    full('stts',0,word(1),count,word(delta)),
    video?full('stss',0,word(keys.length),table(keys)):zero(0),
    full('stsc',0,word(1),word(1),count,word(1)),
    full('stsz',0,zero(4),count,table(samples.map(s=>s.data.byteLength))),
    full('stco',0,word(1),word(offset)));
  const media=video?full('vmhd',1,zero(8)):full('smhd',0,zero(4));
  return box('trak',tkhd,box('mdia',mdhd,hdlr,box('minf',media,refs,stbl)));
}

export function packMovie({width,height,fps,video,audio}){
  const delta=rate/fps;
  if(!Number.isInteger(delta)||!video.samples[0]?.key)throw new Error('Invalid AVC timeline');
  const duration=video.samples.length*delta;
  // Some AAC encoders append a packet of padding on flush.
  const sound=audio&&{...audio,samples:audio.samples.slice(0,Math.floor(duration/1024))};
  const frames=video.samples.map(s=>s.data);
  const music=sound?sound.samples.map(s=>s.data):[];
  const ftyp=box('ftyp',text('isom'),word(512),text('isomiso2avc1mp41'));
  const mvhd=full('mvhd',0,zero(8),word(rate),word(duration),word(65536),
    short(256),zero(10),matrix,zero(24),word(music.length?3:2));
  const header=offset=>box('moov',mvhd,track(video,offset,delta,width,height),
    music.length?track(sound,offset+size(frames),1024):zero(0));
  const moov=header(ftyp.length+header(0).length+8);
  const mdat=join(word(8+size(frames)+size(music)),text('mdat'));
  return new Blob([ftyp,moov,mdat].concat(frames,music),{type:'video/mp4'});
}
