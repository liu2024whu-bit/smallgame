const TAU = Math.PI * 2;
const clamp = n => Math.max(0, Math.min(1, n));

// Paint each glow just once. A soft fringe and a bright, much smaller core
// keep the distant needles distinct from the lights on the nearest branches.
function glow(color, bright=false) {
  const sprite=document.createElement('canvas');
  sprite.width=sprite.height=64;
  const brush=sprite.getContext('2d');
  const g=brush.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,bright?'#fffdeb':color);
  g.addColorStop(.19,bright?'#fff7c9':color+'ee');
  g.addColorStop(.28,color+'bb');
  g.addColorStop(.46,color+'45');
  g.addColorStop(1,color+'00');
  brush.fillStyle=g;
  brush.fillRect(0,0,64,64);
  return sprite;
}

// Sampling the area avoids a bright seam where both lobes meet.
function heartPoint(edge) {
  let x,y;
  if(edge){
    const t=Math.random()*TAU;
    x=16*Math.sin(t)**3;
    y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);
    const jitter=(Math.random()-.5)*1.15;
    return [(x+jitter)*.024,.44-(y+jitter)*.024];
  }
  // Sweep between the two outline heights at the chosen x.
  const height=c=>13*c-5*(2*c*c-1)-2*(4*c**3-3*c)-(8*c**4-8*c*c+1);
  for(let attempt=0;attempt<16;attempt++){
    x=Math.random()*2-1;
    y=30*Math.random()-17;
    const c=Math.sqrt(1-Math.cbrt(x)**2);
    if(y<=height(c)&&y>=height(-c))return [x*.384,.44-y*.024];
  }
  return [0,.44];
}

function treeModel(small) {
  const points=[];
  const mint=glow('#70e7bd'), pine=glow('#34ae94'), snow=glow('#c8ffed');
  const gold=glow('#ffc458',true), pearl=glow('#ffedd1',true), red=glow('#ff4b3b',true);
  const random=Math.random;
  function add(a,r,y,paint,size,light=false){
    const t=random()*TAU, orbit=.36+random()*.42;
    const [hx,hy]=heartPoint(light);
    points.push({
      x:Math.cos(a)*r,z:Math.sin(a)*r,y,paint,size,light,
      seed:t,ex:Math.cos(t)*orbit,ey:.5+Math.sin(t)*orbit*.78,
      hx,hy,
    });
  }
  // Each bough fans out and dips at the tip, with a dusting of frost.
  for(let tier=0;tier<10;tier++){
    const n=10+tier*2, width=.058+tier*.033;
    for(let b=0;b<n;b++){
      const a=TAU*(b+random()*.3)/n+tier*2.4;
      const length=width*(.86+random()*.21);
      const base=.072+tier*.071+random()*.015;
      for(let k=0;k<(small?10:19)+tier*(small?1:2);k++){
        const f=Math.sqrt(random()), drift=random()-.5;
        const frost=random()<.13;
        const y=base+f*(.12+.008*tier)-f*f*f*.025+drift*.074*(1.1-.65*f)-(frost?.017:0);
        add(a+(random()-.5)*TAU*1.28/n, length*f,y,
          frost?snow:random()<.54?mint:pine, .004+random()*.009);
      }
    }
  }
  // Drooping strands wrap all the way around the tree. No connecting lines.
  const count=small?520:950;
  for(let i=0;i<count;i++){
    const f=i/count, a=TAU*(4.8*f+.16);
    const r=.027+.339*f+random()*.011;
    const y=.103+.79*f+(.012+.021*f)*Math.sin(a*4.0)+(random()-.5)*.012;
    add(a,r,y,random()<.75?gold:pearl,.006+random()*.009,true);
  }
  for(let i=0;i<(small?105:172);i++){
    const f=Math.sqrt(random()),a=random()*TAU;
    add(a,.021+.33*f,.08+.807*f, i%4===0?red:i%3===0?pearl:gold,.014+random()*.023,true);
  }
  return points;
}

function starSprite() {
  const star=document.createElement('canvas');
  star.width=star.height=256;
  const ctx=star.getContext('2d');
  ctx.translate(128,128);
  const halo=ctx.createRadialGradient(0,0,1,0,0,128);
  halo.addColorStop(0,'#fffacc');halo.addColorStop(.22,'#ffba41a8');halo.addColorStop(1,'#ffc24500');
  ctx.fillStyle=halo;ctx.fillRect(-128,-128,256,256);
  for(let i=0;i<10;i++){
    const a=i*TAU/10-Math.PI/2, b=a+TAU/10;
    const r=i%2?18:42,s=i%2?42:18;
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(b)*s,Math.sin(b)*s);
    ctx.fillStyle=['#fff9c4','#ffc864','#fffdf2','#ffe495'][i%4];ctx.fill();
  }
  return star;
}

export function createTree(canvas,stage,{moving}){
  const ctx=canvas.getContext('2d');
  const compact=matchMedia('(max-width: 900px), (pointer:coarse)').matches;
  const points=treeModel(compact),star=starSprite(), flake=glow('#d7f3ff'), sparkle=glow('#ffde7d',true);
  const rose=glow('#ff6a89'), cherry=glow('#ffb497',true);
  const flakes=Array.from({length:compact?94:205},()=>({
    x:Math.random(),y:Math.random(),speed:.014+Math.random()*.055,size:2+Math.random()**3*13,
  }));
  let width,height,scale,cx,top;
  let open=false,lit=false,spread=0,angle=0,velocity=0,drag=null;
  let time=0,last=0,burst=-10,frame=0;
  const trail=[];
  function resize(){
    width=innerWidth;height=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,compact?2:1.65);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    place();
  }
  function place(){
    const rect=stage.getBoundingClientRect();
    scale=Math.min(rect.height,rect.width*1.22);
    cx=rect.left+rect.width/2;top=rect.top+(rect.height-scale)/2;
    request();
  }
  function stamp(sprite,x,y,size,opacity){
    ctx.globalAlpha=clamp(opacity);
    ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
  }
  function draw(){
    ctx.clearRect(0,0,width,height);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const mix=spread*spread*(3-2*spread);
    const pulse=time-burst;
    // Bloom once on the downbeat, then settle back into a rotating tree.
    const beat=moving&&!open?clamp(Math.min((pulse-.3)/1.12,(4.6-pulse)/1.26)):0;
    const heart=beat*beat*(3-2*beat);
    const throb=1+.024*Math.sin(pulse*TAU/.57);
    ctx.globalCompositeOperation='source-over';
    for(const f of flakes){
      const x=f.x*width+Math.sin(f.x*100+time*f.speed*7)*23;
      stamp(flake,x,((f.y+time*f.speed)%1)*height,f.size,.38+f.speed*5);
    }
    ctx.globalCompositeOperation='lighter';
    ctx.save();
    ctx.translate(cx,top+scale*.941);
    ctx.scale(1,.14);
    stamp(sparkle,0,0,scale*1.03,.32*(1-mix));
    stamp(rose,0,0,scale*1.45,.45*heart);
    ctx.restore();
    const density=compact ? 1.32 : 1.08;
    const intro=moving ? 1+time*4 : 3;
    const factor=scale*density;
    for(let i=0;i<points.length;i++){
      const p=points[i];
      if(spread===1 && i%6) continue;
      const depth=p.x*sin+p.z*cos;
      const perspective=1+depth*.37;
      const x=(p.x*cos-p.z*sin)*perspective;
      const y=p.y+depth*(.17-p.y*.075);
      const twinkle=Math.sin(p.seed*36+time*(1.4+p.seed*.32));
      const opacity=(p.light ? .72 : .51)+depth*.82+twinkle*.22;
      const fade=(i%6 ? 1-mix : 1-mix*.42)*clamp(intro-2*p.y+mix);
      const size=Math.max(2.8,p.size*factor*perspective*(1+.17*twinkle))*(1+mix*.23);
      const drift=spread*twinkle*.012;
      const px=cx+scale*(x+(p.ex-x)*mix+(p.hx*throb-x)*heart+drift);
      const py=top+scale*(y+(p.ey-y)*mix+(p.hy-y)*heart+drift);
      const heartTint=heart>0 && (i%37)/37<heart;
      stamp(heartTint?(p.light?cherry:rose):p.paint,px,py,
        size,opacity*fade*(lit?1.08:1));
      if(p.light && size>factor*.016 && twinkle>.78 && mix===0){
        const light=(twinkle-.78)*3.3*fade;
        ctx.globalAlpha=light;
        ctx.drawImage(sparkle,px-size,py-size*.07,size*2,size*.14);
        ctx.drawImage(sparkle,px-size*.07,py-size,size*.14,size*2);
      }
    }
    // A loose helix of gold dust rises around the folded tree.
    if(!open && moving){
      const t=(time*.128)%1;
      for(let i=0;i<98;i++){
        const u=t-i*.0015;
        if(u<0)break;
        const a=angle+u*TAU*2.5, radius=(.46-.41*u)*scale;
        const jitter=scale*(i*.0001);
        stamp(sparkle,cx+Math.cos(a)*radius+jitter*Math.sin(17*i),
          top+scale*(.94-.9*u)+Math.sin(a)*radius*.1+jitter*Math.cos(43*i),
          scale*(i ? .012 : .046),clamp(1.4-i/72)*clamp((1-u)*16)*(1-heart)*(1-mix));
      }
    }
    for(const dot of trail){
      const life=(time-dot.born)/.8;
      if(life<1)stamp(sparkle,dot.x,dot.y+life*39,dot.size*(1-life),1-life);
    }
    while(trail.length&&time-trail[0].born>.8)trail.shift();
    if(pulse>=0 && pulse<2.6 && moving){
      for(let i=0;i<135;i++){
        const p=points[i], f=pulse/2.6;
        const r=scale*(.22+.27*(i%9)/9)*(1-(1-f)**3);
        stamp(sparkle,cx+r*Math.cos(p.seed),top+scale*(.034+.7*f*f)+r*Math.sin(p.seed),scale*(.008+.008*(i%5)),1-f);
      }
    }
    ctx.globalCompositeOperation='source-over';
    stamp(star,cx,top+scale*.055,scale*(lit ? .25 : .216)*(1+.028*Math.sin(time*2)),(1-mix)*(1-heart));
    ctx.globalAlpha=1;
  }
  function request(){
    if(!frame && !document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    const dt=Math.min(.05,(now-(last||now))/1000);
    if(moving && last && now-last<15 && !drag){request();return;}
    last=now;
    if(moving){
      time+=dt;
      spread=clamp(spread+dt*(open?1.32:-1.32));
      if(!drag) {
        angle+=dt*(.16+velocity);
        velocity*=Math.exp(-dt*3.4);
      }
    }else spread=Number(open);
    draw();
    if(moving)request();
  }
  const observer=new ResizeObserver(place);
  observer.observe(stage);
  addEventListener('resize',resize);
  addEventListener('scroll',place,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;}
    else {last=0;request();}
  });
  resize();
  return {
    set({opened,complete,animate}){
      if(!complete||!animate)burst=-10;
      if(!animate)trail.length=0;
      moving=animate;open=opened;lit=complete;
      if(open){drag=null;velocity=0;}
      place();
    },
    celebrate(){if(moving)burst=time+(spread ? .6 : -.3);},
    turn(amount){angle+=amount;request();},
    grab(x){drag={x,time:performance.now()};velocity=0;},
    slide(x,y){
      if(!drag)return;
      if(moving&&trail.length<95)trail.push({x,y,born:time,size:11+Math.random()*16});
      const now=performance.now(),delta=(x-drag.x)*5/scale;
      velocity=Math.max(-4,Math.min(4,1000*delta/Math.max(10,now-drag.time)));
      angle+=delta;drag={x,time:now};request();
    },
    release(){if(drag&&performance.now()-drag.time>85)velocity=0;drag=null;},
  };
}
