import { bounded, indexIn, mod, same } from './common.js';
import { POSTAL_CODE, LETTER_CODE } from '../data/ciphers.js';

// A complete device-keyboard entry turns the same wheels as individual
// keystrokes but produces one undo step, one save and one repaint.
export function submitCode(state,action,count,move){
  const values=action.values;
  if(!bounded(values,state.values.length,count))return state;
  const type=count===26?'key':'set';
  const filled=values.reduce((p,value,index)=>move(p,{type,index,value}),state);
  return move(filled,{type:'submit'});
}

function lock(code, count, seed) {
  const size = code.length;
  return {
    create: () => ({ values: Array(size).fill(seed), cursor: 0, attempts: 0, opened: false }),
    valid: state => bounded(state?.values, size, count + (seed === count ? 1 : 0)) && indexIn(state.cursor, size) && Number.isInteger(state.attempts) && state.attempts >= 0 && state.attempts < 100 && typeof state.opened === 'boolean' && (!state.opened || same(state.values, code)),
    move:function move(state,action) {
      if (state.opened) return state;
      if (action.type==='enter-code')return submitCode(state,action,count,move);
      if(['key','erase'].includes(action.type)&&action.index!==undefined&&!indexIn(action.index,size))return state;
      if (action.type === 'submit') return { ...state, attempts: (state.attempts + 1) % 100, opened: same(state.values, code) };
      if (action.type === 'cursor' && indexIn(action.index, size)) return { ...state, cursor: action.index };
      if (action.type === 'turn' && indexIn(action.index, size) && [-1, 1].includes(action.direction)) return { ...state, values: state.values.map((value, i) => i === action.index ? mod(value + action.direction, count) : value), cursor: action.index, attempts: 0 };
      if (action.type === 'set' && indexIn(action.index, size) && indexIn(action.value, count)) return { ...state, values: state.values.map((value, i) => i === action.index ? action.value : value), cursor: Math.min(size - 1, action.index + 1), attempts: 0 };
      if (action.type === 'key' && indexIn(action.value, count)) { const cursor=indexIn(action.index,size)?action.index:state.cursor; return { ...state, values: state.values.map((value, i) => i === cursor ? action.value : value), cursor: Math.min(size - 1, cursor + 1), attempts: 0 }; }
      if (action.type === 'erase') {
        const at=indexIn(action.index,size)?action.index:state.cursor;
        const cursor = state.values[at] === seed && at > 0 ? at - 1 : at;
        return { ...state, cursor, values: state.values.map((value, i) => i === cursor ? seed : value), attempts: 0 };
      }
      return state;
    },
    solved: state => state.opened && same(state.values, code),
  };
}

export const postbox = lock(POSTAL_CODE, 10, 0);
export const numberLock = code => lock(code, 10, 0);
export const wordlock = lock(LETTER_CODE.map(letter => letter.charCodeAt(0) - 65), 26, 26);
