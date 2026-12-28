// Only the moving ink has a budget. Text, the watercolour, photo crops and
// saved artwork always use their own resolution. A hidden page costs no frames.
const {min,max,round}=Math;
export function surfacePixels(w,h,ratio,outer,small,zoom=1){
  if(!w||!h)return [0,0];
  const edge=outer?(small?1040:1680):1920;
  const cap=outer?(small?1.24:1.6):small?2.5:2;
  const base=min(ratio||1,cap,edge/max(w,h),Math.sqrt((outer?1540000:2260000)/(w*h)));
  // The lens enlarges the print, never the distant scenery. Only the settled
  // view may spend more pixels, at most 2.46 MP on touch or 3.84 MP on desktop.
  const scale=outer||zoom<=1?base:min(base*zoom,(small?1920:2400)/max(w,h),
    Math.sqrt((small?2457600:3840000)/(w*h)));
  return [round(w*scale),round(h*scale)];
}

// Skip the quieter background on alternate ticks. During a tap it follows
// the finger at full speed. No phase drift: both layers use one time source.
export function intervals(book,soft,small,editing,seen,active){
  const main=book||soft?30:60;
  const back=active?main:editing&&small?15:small?24:30;
  return [1000/(seen?main:back)-1,1000/back-1];
}
