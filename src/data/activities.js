import { READING } from './memories.js';
import { EVIDENCE_IDS } from './ciphers.js';
import {YANYUN_PAGES} from './yanyun.js';

export const MEMORY_IDS = ['sky', 'naruto', 'hashira', 'genshin', 'hei', 'prince', 'cities'];
export const ACTIVITY_IDS = Object.freeze([
  'pet:cat', 'pet:dog', 'art:color', 'cinema:play',
  'birthday:fries', 'birthday:unwrap',
  ...EVIDENCE_IDS.map(id => `evidence:${id}`),
  'campus:whu', 'campus:nju',
  'campus:duxia', 'campus:plum',
  'campus:desk',
  ...[0, 1, 2].map(index => `art:detail:${index}`),
  ...['rose', 'daisy', 'tulip', 'lavender'].map(id => `flower:${id}`),
  ...READING.map((_, index) => `reading:${index}`),
  ...MEMORY_IDS.map(id => `memory:${id}`),
  'memory:yanyun','yanyun:open',...YANYUN_PAGES.map(p=>`yanyun:person:${p.id}`),'piano:letter',
]);

export const ACHIEVEMENTS = Object.freeze([
  {id:'party',title:'偷偷准备的',intro:'甜点装盘之前，贺卡藏哪儿好呢？',hint:'准备台一边摆着碟子，一边放着生日匣。',text:'甜点分好了，生日匣也开了。',puzzles:['sweets','ribbons','birthdayLock'],motif:'star'},
  { id:'xianlin', title:'课本之外', intro:'书里那页，拿什么当书签好呢？', hint:'仙林的折页里，还夹着一张拓纸。', text:'窗边多了一张拓印。', keys:['campus:duxia','campus:plum','campus:desk'], motif:'leaf' },
  { id:'campuses', title:'两枚邮戳', intro:'纸上也能逛校园。', hint:'两张折页里，还有地方没走到。', text:'两张折页，都盖好印了。', keys:['campus:whu','campus:nju'], motif:'envelope' },
  { id:'pets', title:'毛茸茸的', intro:'嘘，好像有谁在打呼噜。', hint:'一个守着书桌，一个守着门。', text:'猫和狗都醒了。嗯，就一小会儿。', keys:['pet:cat','pet:dog'], motif:'paw' },
  { id:'flowers', title:'一小束', intro:'每朵花，都有一句祝福。', hint:'还可以换一朵看看。', text:'四朵花，凑成了小小一束。', keys:['rose','daisy','tulip','lavender'].map(id=>`flower:${id}`), motif:'daisy' },
  { id:'reading', title:'下一本', intro:'想看的书和电影，快写满一张纸了。', hint:'单子里还有几行没翻过。', text:'整张单子都翻过一遍了，先看哪部呢？', keys:READING.map((_,index)=>`reading:${index}`), motif:'book' },
  { id:'sketch', title:'添点颜色', intro:'这张画，还差一点颜色。', hint:'铅笔就搁在画边呢。', text:'画里有了颜色。', keys:['art:color'], motif:'leaf' },
  { id:'details', title:'画出来的', intro:'画里的两个人，后来还去了哪儿？', hint:'画稿旁边，还有几样。', text:'稿本、明信片，还有挂件。', keys:[0,1,2].map(index=>`art:detail:${index}`), motif:'envelope' },
  { id:'cinema', title:'再放一遍', intro:'灯暗下来，电影就要开场。', hint:'票夹里留着那一晚。', text:'又看了一小段。', keys:['cinema:play'], motif:'moon' },
  { id:'memories', title:'翻到这里', intro:'有的藏在画里，有的就站在窗边。', hint:'手账的收藏页里还空着几处。', text:'熟悉的身影，都见到了。', keys:MEMORY_IDS.map(id=>`memory:${id}`), motif:'cloud' },
  { id:'keepsakes', title:'一直留着', intro:'一只小盒子，快装不下了。', hint:'还有几样，藏在这些小机关里。', text:'都收进盒子里了。', total:14, motif:'rose', hideCount:true },
  { id:'birthday', title:'留给今天', intro:'薯条趁热吃，礼物呢？', hint:'许完愿，蛋糕旁的礼物袋就能拆了。', text:'薯条咔嚓响，小兔倒是很安静。', keys:['birthday:fries','birthday:unwrap'], motif:'star' },
  {id:'jianghu',title:'清河与故人',intro:'九流门、天泉，还有清河的熟面孔。',hint:'雨廊桌下的画，还没翻完。',text:'江叔、寒姨……这回一个也没落下。',keys:YANYUN_PAGES.map(p=>p.id==='pair'?'yanyun:open':`yanyun:person:${p.id}`),motif:'leaf',extra:true},
  {id:'piano',title:'再弹一会儿',intro:'弹完最后一个音，琴里还有回声。',hint:'踏板踩下去，琴腹的盖板会有动静吗？',text:'短笺读完了。接下来，弹首自己喜欢的？',puzzles:['piano'],keys:['piano:letter'],motif:'music',extra:true},
]);
