import {atlas,icon} from './dom.js';
import {GAME_DATE} from '../data/calendar.js';

export const INVITATION_DATE=[GAME_DATE.month,GAME_DATE.day].map(n=>String(n).padStart(2,'0')).join(' / ');

const STEPS=[
 {heading:'门口有封信。',copy:'咦，封口还盖了颗小星星。'},
 {heading:'画册还没来得及装订。',copy:'刚一开窗，风就抢着翻页，<br>几张画都给它翻跑了。'},
 {heading:'还好，蛋糕没飞走。',copy:'等咱们把画册缝好，<br>就去切蛋糕。'},
];
const choices=step=>`${step===0?'':step===1?`<button class="primary-button" data-action="intro-next">翻到背面${icon('right')}</button>`:`<button class="primary-button" data-action="welcome-enter">进去看看${icon('right')}</button>`}${step<2?'<button class="text-button intro-skip" data-action="welcome-enter">直接进屋</button>':''}`;
function envelope(step){
 return `<div class="invitation-art" aria-label="奶油色信封和一张画着小叶子的邀请"><div class="envelope-body">${atlas('invitation',0,{className:'envelope-back'})}<span class="invitation-card"><span class="invitation-card-turner"><span class="invitation-card-face card-front" ${step===2?'inert':''}>${atlas('invitation',3,{className:'invitation-paper'})}<span class="invitation-ink">${icon('star')}<b>20</b></span></span><span class="invitation-card-face card-reverse" ${step!==2?'inert':''}>${atlas('invitation',3,{className:'invitation-paper'})}<span class="invitation-ink invitation-greeting">生日快乐<small>${INVITATION_DATE}</small></span></span></span><button class="invitation-turn" data-action="intro-next" aria-label="看看邀请的背面" ${step===1?'':'hidden'}></button></span>${atlas('invitation',1,{className:'envelope-pocket'})}<span class="envelope-lid">${atlas('invitation',2,{className:'envelope-flap-art'})}<span class="invitation-seal">${icon('star')}</span></span><span class="envelope-name">给你</span></div><button class="invitation-open" data-action="intro-unfold" aria-label="拆开信封" ${step?'hidden':''}></button></div>`;
}
export function introContent(step=0){
 const s=STEPS[step]??STEPS[0];
  return `<div class="invitation" data-step="${step}"><p class="welcome-date">六月 · 晴</p><h1 id="welcome-heading" tabindex="-1">${s.heading}</h1>${envelope(step)}<div class="invitation-copy"><p>${s.copy}</p></div><div class="intro-choices">${choices(step)}</div><button class="welcome-back text-button" data-action="welcome-back">回到门口</button></div>`;
}
export function updateIntro(host,step){
 const root=host.querySelector('.invitation'),s=STEPS[step];if(!root||!s)return false;
 root.dataset.step=step;root.querySelector('h1').textContent=s.heading;
 root.querySelector('.invitation-copy p').innerHTML=s.copy;root.querySelector('.intro-choices').innerHTML=choices(step);
 root.querySelector('.invitation-open').hidden=step!==0;root.querySelector('.invitation-turn').hidden=step!==1;root.querySelector('.card-front').inert=step===2;root.querySelector('.card-reverse').inert=step!==2;root.querySelector('h1').focus({preventScroll:true});return true;
}
