// The seven original titles share one transparent sheet. Keep the actual
// heading text in its element for sharing, screen readers and slow connections.
const titles=new Map([
  ['零点来信',[286,9,818,168]],['花灯迎春',[308,181,786,165]],
  ['隔河拾星',[378,354,712,155]],['花店门口',[332,510,758,149]],
  ['江上日出',[315,660,787,147]],['灯市初上',[335,809,753,152]],
  ['月上桂梢',[307,962,797,148]],
]);
let ready;
export async function brushFor(title){
  const crop=titles.get(title);
  if(!crop)return {};
  ready??=new Promise(resolve=>{
    const ink=new Image();
    ink.onload=()=>resolve(ink);ink.onerror=()=>resolve(null);
    ink.src='assets/seasons/dusk-brush.webp';
  });
  return {img:await ready,crop};
}
const requests=new WeakMap();
export function signTitle(heading,on=true,original=false){
  const title=heading.textContent;
  const crop=on&&titles.get(title);
  // Keep the letters in the DOM. A changed title, including a player's own
  // words, must shed the previous inscription before its ink can arrive.
  heading.classList.toggle('inscribed',on&&!crop&&(original||heading.id==='name'));
  const existing=heading.querySelector('canvas');
  if(existing&&existing.dataset.title===title&&crop)return;
  const request={};
  requests.set(heading,request);
  existing?.remove();
  heading.classList.remove('brushed');
  if(!crop)return;
  brushFor(title).then(({img})=>{
    if(!img||requests.get(heading)!==request||heading.textContent!==title||heading.hidden||heading.querySelector('canvas'))return;
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');canvas.dataset.title=title;
    canvas.width=crop[2];canvas.height=crop[3];
    canvas.getContext('2d').drawImage(img,...crop,0,0,canvas.width,canvas.height);
    heading.classList.add('brushed');heading.append(canvas);
  });
}
