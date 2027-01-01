import {rise} from './growth.js';

// The movie samples an absolute angle. A slow phone dropping preview
// frames will still finish on the original view at the same instant.
export function filmTurn(t,lead,seconds=fullTurn){
  return 2*Math.PI*rise((t-lead)/seconds);
}

// A stopped scene stays stopped. A short step is still available for
// reaching a photo on the far side with a single thumb.
export const rotation=[0,.11,.42];
export const frontAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const fullTurn=6.3;
export function syncTurn(button,angle,seeking,quiet){
  const home=!quiet&&(!!seeking||Math.abs(frontAngle(angle))>.085);
  const name=quiet?'转一格':home?'回正':'转一圈';
  // A different page can reuse the button with its last caption intact.
  if(button.hidden)button.hidden=false;
  if(button.dataset.turn===name)return;
  button.dataset.turn=name;
  button.textContent=name;
  button.dataset.home=String(home);
}
