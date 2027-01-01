// Only the original plates have measured daylight. Choices such as an aurora,
// a hand-picked window or a drawing in points of light use the dark ground.
const paints=[
  // sky, reflection, writing, seal, paper, pictures
  ['#f2e2d9','#f3b99c','#493846','#923f32','#fff4e3',['newyear','mothers-day','birthday']],
  ['#e2efdc','#f6d997','#244a40','#94411e','#fbf7df',['arbor','equinox','womens-day','minor-heat']],
  ['#d3e8ed','#f4e5b8','#213f51','#794116','#fbf8e8',['childrens-day','dragon-head','solstice','start-autumn']],
  ['#dfe8e3','#abc7bd','#233f45','#744229','#f3f3e9',['reading','qingming','white-dew']],
  ['#f3e6ce','#edc385','#4b352b','#8c361d','#fff5dc',['national','autumn','chongyang','meeting']],
  ['#eee5cc','#b9d0b9','#393f30','#923d24','#fff8e9',['ordinary','graduation']],
  ['#efe6df','#a6b9c9','#373d51','#853134','#fff5e8',['start-winter']],
];
const editions=new Map(paints.flatMap(([sky,glow,ink,seal,paper,days])=>
  days.map(id=>[id,{sky,glow,ink,seal,paper}])));
const vertical=new Set(['qingming','white-dew','chongyang','start-autumn']);
export function daylight(card){
  const look=card.design;
  if(card.motion==='ink'||card.lights||card.sketch||look?.view||look?.palette||look?.vignette||look?.sky)return;
  return editions.get(card.id);
}
export function setPaper(element,card){
  const light=daylight(card);
  if(!light){delete element.dataset.daylight;return;}
  element.dataset.daylight=vertical.has(card.id)&&!card.cover?'poem':'sun';
  for(const [key,value] of Object.entries(light))element.style.setProperty('--day-'+key,value);
}

// Preserve the horizon while changing the foreground. The same transform is
// used for the fingers, camera, photographs, particles, stills and movie.
const framing={
  // Scale, then move in fractions of the original picture width.
  ordinary:[.393,-.144,-.068],autumn:[.56,.146,-.105],national:[.54,.115,-.091],
  meeting:[.967,.042,.018],chongyang:[.747,-.169,.117],equinox:[.746,.192,.109],
  reading:[.926,.061,.011],arbor:[.95,-.073,.017],
  'dragon-head':[.85,.078,-.013],graduation:[.771,.056,-.107],
  'start-winter':[.69,-.119,-.083],'white-dew':[.849,.097,.031],
};
// Small subjects stay on their painted marks until the colour has lifted.
// The free-standing sculpture can then fill the space in front of the scene.
export function subjectFrame(card,field,bearing=0){
  const f=framing[card.id];
  if(!f||!daylight(card)||card.design?.pendant)return field;
  const {x,y,size,tall}=field;
  const v=f[0]<.8?Math.max(0,Math.min(1,(1-Math.cos(bearing)-.035)/.47)):0;
  const pull=v*v*(3-2*v);
  return {x:x+f[1]*size*(1-pull),y:y+f[2]*size*(1-pull),size:(f[0]+(.89-f[0])*pull)*size,tall};
}

// Extend the unpainted sky with a graded wash. The edge of each original
// sheet vanishes underneath it. Nothing is sampled from a player's photos.
export function morning(ctx,w,h,view,position,light,fibre){
  const {sky,glow,paper}=light;
  const {Y,H}=position;
  const {x,y,size,tall}=view;
  const wash=g=>{ctx.fillStyle=g;ctx.fillRect(0,0,w,h);};
  const seam=ctx.createLinearGradient(0,Y,0,Y+H);
  seam.addColorStop(0,sky);seam.addColorStop(.095,sky+'b2');
  seam.addColorStop(.26,sky+'38');seam.addColorStop(.6,sky+'11');
  seam.addColorStop(.93,paper+'05');seam.addColorStop(1,sky+'15');
  if(Y>1){
    ctx.save();ctx.beginPath();ctx.rect(0,Y-1,w,h);ctx.clip();wash(seam);ctx.restore();
  }else wash(seam);
  const front=tall&&y>h*.615;
  if(front){
    const air=ctx.createLinearGradient(0,0,0,h);
    air.addColorStop(0,sky+'47');air.addColorStop(.26,paper+'61');
    air.addColorStop(.42,paper+'1e');air.addColorStop(.59,sky+'00');
    wash(air);
    const sheet=ctx.createRadialGradient(.48*w,.254*h,0,.47*w,.26*h,.68*w);
    sheet.addColorStop(0,paper+'ac');sheet.addColorStop(.42,paper+'4e');sheet.addColorStop(1,paper+'00');wash(sheet);
    const sun=ctx.createRadialGradient(.84*w,.36*h,0,.84*w,.36*h,.57*h);
    sun.addColorStop(0,glow+'39');sun.addColorStop(1,glow+'00');wash(sun);
  }else if(!tall&&x>w*.55){
    const quiet=ctx.createLinearGradient(0,0,w*.69,0);
    quiet.addColorStop(0,paper+'46');quiet.addColorStop(.193,paper+'9b');
    quiet.addColorStop(.44,paper+'ef');quiet.addColorStop(.72,paper+'88');
    quiet.addColorStop(1,paper+'00');wash(quiet);
  }
  const edge=ctx.createLinearGradient(0,0,0,h*.19);
  edge.addColorStop(0,sky+'da');edge.addColorStop(.44,sky+'5b');edge.addColorStop(1,sky+'00');wash(edge);
  const veil=ctx.createRadialGradient(x,y,.06*size,x,y,.53*size);
  veil.addColorStop(0,paper+'60');veil.addColorStop(1,paper+'00');wash(veil);
  if(fibre?.naturalWidth){
    ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.29;
    const d=Math.max(w/fibre.naturalWidth,h/fibre.naturalHeight);
    ctx.drawImage(fibre,(w-d*fibre.naturalWidth)/2,0,d*fibre.naturalWidth,d*fibre.naturalHeight);
  }
}
