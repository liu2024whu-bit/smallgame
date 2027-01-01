import {sections,leaves} from './catalog.js';
import {records,selection} from './soundscape.js';

// A single bedside radio for both stages. No extra screen between the
// button and the music. The tuning dial uses the existing radio watercolour.
export function wireRadio(button,radio,{bells}={}){
  const panel=document.createElement('section');
  panel.id='tuner';
  panel.setAttribute('aria-label','小收音机');
  panel.setAttribute('popover','manual');
  const native=typeof panel.showPopover==='function';
  panel.hidden=true;
  panel.innerHTML=`
    <div class="tuner-title"><div aria-hidden="true" class="dial"></div>
      <div><small>正在听</small><strong aria-live="polite"></strong></div>
      <button class="power" aria-label="播放配乐"></button></div>
    <div class="tuner-volume">
      <label for="air-level">音量</label><input id="air-level" type="range" min="0" max="100" step="1">
    </div>
    <div class="programme" role="group" aria-label="选曲"><select aria-label="按节日选曲"></select></div>
    <div class="foley"></div>`;
  document.body.append(panel);
  const find=s=>panel.querySelector(s);
  const level=find('input'),power=find('.power'),programme=find('.programme');
  const title=find('strong'),running=find('small'),sounds=find('.foley');
  const other=find('select');
  const placeholder=new Option('更多曲子','');
  other.add(placeholder);
  sections.forEach((label,section)=>{
    const group=document.createElement('optgroup');
    group.label=label;
    for(const day of leaves){
      if(day.section!==section||day.id==='birthday')continue;
      group.append(new Option(day.name+' · '+selection(day.id).name,day.id));
    }
    other.append(group);
  });
  other.onchange=()=>radio.tune(other.value);
  const playlist=[{name:'随节日换曲',id:''},...records];
  const choices=playlist.map(item=>{
    const choice=document.createElement('button');
    choice.textContent=item.name;
    choice.onclick=()=>radio.tune(item.id);
    programme.insertBefore(choice,other);
    return choice;
  });
  const effects=document.createElement('button');
  effects.textContent='画中声';
  effects.onclick=()=>radio.change({effects:!radio.prefs.effects});
  effects.title='风铃、雨滴等画里的声音';
  sounds.append(effects);
  if(bells)sounds.append(bells);
  power.onclick=()=>{
    if(radio.playing)radio.change({on:false});
    else radio.change({on:true,level:radio.prefs.level||.53});
  };
  level.oninput=()=>radio.change({level:+level.value/100,on:+level.value>0});
  button.setAttribute('aria-controls','tuner');button.setAttribute('aria-expanded','false');
  button.innerHTML='<i aria-hidden="true"></i><b>配乐</b>';
  function reflect(){
    const {playing,failed,prefs,automatic}=radio;
    const song=radio.track();
    other.value=automatic||records.includes(song)?'':song.id;
    placeholder.text=other.value?'随节日换曲':'更多曲子';
    level.value=Math.round(prefs.level*100);
    const label=failed?'暂时没接上':playing?'正在听':prefs.on?'这一首':'已暂停';
    if(running.textContent!==label)running.textContent=label;
    if(title.textContent!==song.name)title.textContent=song.name;
    const act=playing?'暂停':failed?'重试':'播放';
    power.textContent=act;power.setAttribute('aria-label',act+'配乐');
    button.dataset.playing=String(playing);
    button.title='配乐与画中声'+(playing?'，正在听《'+song.name+'》':'');
    button.setAttribute('aria-label',button.title);
    panel.dataset.active=String(playing);
    for(const [i,choice] of choices.entries())choice.setAttribute('aria-pressed',String(automatic?i===0:playlist[i].id===song.id));
    effects.setAttribute('aria-pressed',String(prefs.effects));
  }
  radio.observe(reflect);
  function place(){
    if(panel.hidden)return;
    const {left,bottom,width}=button.getBoundingClientRect();
    const x=Math.max(12,Math.min(innerWidth-panel.offsetWidth-12,left+width*.5-panel.offsetWidth*.49));
    panel.style.left=x+'px';
    panel.style.top=Math.max(5,Math.min(bottom+5,innerHeight-panel.offsetHeight-8))+'px';
  }
  function hide(restore=false){
    if(panel.hidden)return;
    button.setAttribute('aria-expanded','false');
    if(native&&panel.matches(':popover-open'))panel.hidePopover();
    panel.hidden=true;
    if(restore)button.focus({preventScroll:true});
  }
  button.onclick=()=>{
    if(!panel.hidden)return hide(true);
    button.setAttribute('aria-expanded','true');
    panel.hidden=false;
    if(native)panel.showPopover();
    place();
    power.focus({preventScroll:true});
  };
  function outside(e){
    if(!panel.hidden&&!panel.contains(e.target)&&!button.contains(e.target))hide();
  }
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('focusin',outside,true);
  document.addEventListener('keydown',e=>{
    if(panel.hidden||e.key!=='Escape')return;
    e.stopPropagation();e.preventDefault();hide(true);
  },true);
  window.addEventListener('hashchange',()=>hide());
  window.addEventListener('resize',place);
  return hide;
}
