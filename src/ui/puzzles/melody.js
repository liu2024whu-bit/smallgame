import {MUSIC_CAMERA,MUSIC_REWARD_CAMERA} from '../../data/melody-apparatus.js';
import {musicModel} from '../melody-props.js';

export function renderMelody(p,{state,view={}}){
 const done=state.solved.includes('melody'),camera=done?MUSIC_REWARD_CAMERA:MUSIC_CAMERA,reading=!!view.musicReading;
 return `<div class="melody-workbench" data-button-taps><div class="melody-viewport" style="--music-aspect:${camera[2]/camera[3]}"><div class="music-apparatus" ${reading?'data-reading':''} data-source-camera="${camera}" data-music-pose="${p.notes.join(',')}">${musicModel(p,{done,reading})}</div></div><span class="sr-only">盒盖的两张纸笺记着六个音钉的高低关系，点一下就能拿近看。音钉可轻拖，也可点槽，方向键上下挪一格。右侧的摇柄可以轻点或转一转来试听；声音不影响判断。${done?'风铃在盒子的左手边，可以拿近看。':''}</span></div>`;
}
