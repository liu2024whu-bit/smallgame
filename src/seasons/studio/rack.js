// Only the photo tab needs the interactive paper. Keep the original display
// and its hit targets together when the paper moves in or out of the drawer.
export function paperRack($){
  const display=$('display'),mounts=$('mount-proof'),panel=$('editor');
  const preview=()=>display.parentElement===mounts;
  function sync(section,onStage=false,photos=false){
    const on=!!(section==='photo'&&onStage&&photos);
    mounts.hidden=!on;
    if(on===preview())return;
    if(on)mounts.append(display);
    else panel.before(display);
  }
  return {sync,preview};
}
