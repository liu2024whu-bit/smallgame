const [C, D, E, F, G] = [0, 2, 4, 5, 7];
const bells = [C, E, G, C + 12];
export const CAROL_BEAT = .285;

// The last eight bars of Jingle Bells, with a soft bass on the first beat.
const carol = [
  [C, E, E, E],    [C, E, E, E],
  [C, E, G, C, D], [C, E],
  [F, F, F, F, F], [C, F, E, E, E],
  [G, G, G, F, D], [C, C],
];

// Two original eight-bar phrases share the length of the light animation.
// The first four beats double as the little bell when a letter is opened.
const songs=[carol,[
  [C,G,E,D,E],[F,F,G,9],[E,G,E,D,C],[G,D],
  [F,F,9,12,9],[E,G,E,G],[D,F,E,D],[C,C],
],[
  [C,C,G,12,9],[E,G,E,C],[F,F,9,G,F],[G,D],
  [E,E,G,11,12],[F,9,G,F],[G,D,E,G],[C,C],
],[
  [C,G],[F,9],[G,11],[C,12,G,E,G],
  [F,9,12,9],[E,G,12,E],[G,D,9,G,D],[C,C],
]];
export const openNotes=[[C,E,G,12],[G,E,D,E],[C,G,12,9],[12,G,9,12]];

// Use the same rests and pitches for the moving pool of light and the bells.
// Return the tail of the preceding note as well, so the glow never snaps off.
export function chimeLights(elapsed,tune=0){
  if(elapsed<0||elapsed>=32*CAROL_BEAT)return [];
  const beat=elapsed/CAROL_BEAT,notes=[];
  for(let index=Math.floor(beat);index>=0&&beat-index<2.7;index--){
    const pitch=index===29?G:index===30?C+12:songs[tune][index>>2][1+index%4];
    if(pitch===undefined)continue;
    const age=beat-index;
    notes.push({height:.78-pitch*.055-age*.074,
      power:Math.min(1,age*5)*Math.exp(-age*1.42),accent:index%4===0||index===30});
  }
  return notes;
}

// A single struck tine. Slightly detuned partials shimmer as the attack dies away.
function makeTine(context) {
  const rate = 24000;
  const buffer = context.createBuffer(1, rate * 2, rate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const time = i / rate;
    const phase = 2 * Math.PI * 523.25 * time;
    const body = (.75 * Math.sin(phase) + .25 * Math.sin(phase * 1.002)) * Math.exp(-3.9 * time);
    const ring = .18 * Math.sin(phase * 2.008) * Math.exp(-7 * time);
    const strike = .08 * Math.sin(phase * 4.19) * Math.exp(-36 * time);
    samples[i] = .12 * Math.min(1, time / .005) * (body + ring + strike);
  }
  return buffer;
}

export function createChimes(output) {
  let context = output?.context, tine, enabled = false;
  const voices = new Map();

  function stop() {
    for (const [source, gain] of voices) {
      gain.gain.setTargetAtTime(0, context.currentTime, .009);
      source.stop(context.currentTime + .05);
    }
    voices.clear();
  }

  function setEnabled(value) {
    enabled = false;
    if (!value) {
      stop();
      return false;
    }
    try {
      if (!context || context.state === 'closed') {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Audio) return false;
        context = new Audio();
        tine = null;
      }
      tine ??= makeTine(context);
      if (!context.startRendering && context.state !== 'running') context.resume().catch(stop);
      enabled = true;
    } catch {
      stop();
    }
    return enabled;
  }

  function play(score) {
    if (!enabled || document.hidden || context.state === 'closed') return;
    stop();
    const start = context.currentTime;
    score((pitch, delay = 0, level = 1) => {
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = tine;
      source.playbackRate.value = 2 ** (pitch / 12);
      gain.gain.value = level;
      source.connect(gain).connect(output ?? context.destination);
      voices.set(source, gain);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        voices.delete(source);
      };
      source.start(start + delay);
    });
  }

  function note(index) {
    if (bells[index] !== undefined) play(chime => chime(bells[index]));
  }

  function scatter() {
    play(chime => bells.forEach((pitch, i) => chime(pitch, i * .085, .66 - i * .1)));
  }

  function opening(tune=0){
    play(chime=>openNotes[tune].forEach((pitch,i)=>chime(pitch,i*.19,.83-i*.08)));
  }
  function clock(number,tune=3){
    if(number==='2027')opening(tune);
    else play(chime=>{chime(-5,.01,.27);chime([0,11,9,G][Number(number)],0,.72);});
  }

  function celebrate(tune=0) {
    play(chime => {
      const beat = CAROL_BEAT;
      songs[tune].forEach(([bass, ...melody], bar) => {
        const at = bar * 4 * beat;
        chime(bass - 12, at, .38);
        melody.forEach((pitch, i) => chime(pitch, at + i * beat, i ? .68 : .82));
      });
      chime(G, beat * 29, .4);
      chime(C + 12, beat * 30, .36);
    });
  }

  return { setEnabled, note, scatter, clock, opening, celebrate, stop };
}
