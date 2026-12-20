// Measured from the painted keybed: two octaves with their final C, C4–C6.
export const PIANO_WHITE_NOTES=Object.freeze([0,2,4,5,7,9,11,12,14,16,17,19,21,23,24]);
export const PIANO_BLACK_NOTES=Object.freeze([1,3,6,8,10,13,15,18,20,22]);
export const PIANO_FRAGMENTS=Object.freeze([
 {notes:[0,4],face:1,left:'leaf',right:'moon'},
 {notes:[7,5],face:0,left:'star',right:null},
 {notes:[2,9],face:1,left:null,right:'leaf'},
 {notes:[4,0],face:0,left:'moon',right:'star'},
]);
export const PIANO_ORDER=Object.freeze([2,0,3,1]);
export const PIANO_RESPONSE=Object.freeze(PIANO_ORDER.flatMap(id=>PIANO_FRAGMENTS[id].notes).reverse().map(note=>note+12));
export const PIANO_SIZE=Object.freeze([1536,1024]);
export const PIANO_CAMERA=Object.freeze([90,145,1360,765]);
export const PIANO_TOUCH_CAMERAS=Object.freeze({whole:PIANO_CAMERA,low:[166,500,601,226],high:[767,500,605,226]});
export const PIANO_WHITE_BACK=Object.freeze([253,320,393,468,538,616,692,767,839,911,979,1045,1114,1183,1238,1289]);
export const PIANO_WHITE_FRONT=Object.freeze([184,264,349,433,512,595,682,767,844,923,999,1072,1146,1220,1290,1350]);
// The painted sharps have a separate vertical face, with narrower corners than their shadows.
export const PIANO_BLACK_POLYGONS=Object.freeze([
 [308,334,276,318,271,308],[382,409,356,397,353,390],
 [521,548,503,542,499,538],[601,629,588,627,586,625],[683,712,674,712,673,711],
 [822,851,820,858,821,859],[899,926,900,938,903,940],
 [1028,1057,1035,1074,1039,1077],[1100,1128,1111,1150,1117,1154],[1177,1206,1189,1231,1196,1234],
].map(([a,b,c,d,e,f])=>[[a,535],[b,535],[d,600],[f,622],[e,622],[c,600]]));
export const PIANO_FRAGMENT_WIDTH=184;
export const PIANO_KEY_CODES=Object.freeze(['KeyZ','KeyS','KeyX','KeyD','KeyC','KeyV','KeyG','KeyB','KeyH','KeyN','KeyJ','KeyM','KeyQ','Digit2','KeyW','Digit3','KeyE','KeyR','Digit5','KeyT','Digit6','KeyY','Digit7','KeyU','KeyI']);
export const pianoKeyboardLabel=note=>PIANO_KEY_CODES[note]?.replace(/Key|Digit/g,'')??'';
export const PIANO_ROOM_REGION=Object.freeze([50.5,26.8,12.5,13]);
export const PIANO_NOTE_NAMES=Object.freeze(['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']);
export const pianoNoteName=note=>PIANO_NOTE_NAMES[note%12]+(4+Math.floor(note/12));
export const pianoScaleNumber=note=>['1','♯1','2','♯2','3','4','♯4','5','♯5','6','♯6','7'][note%12];
export const PIANO_FLAP=Object.freeze({
 front:[[522,725],[1007,725],[1007,798],[522,798]],
 inside:[[522,796],[1007,796],[1028,822],[500,822]],
 lip:[[500,822],[1030,822],[1030,837],[500,837]],
});
// Project a lower horizontal hinge into the original down-looking camera.
// The two hinge endpoints stay fixed while the free edge moves toward us.
export function pianoFlapPose(position){
 const a=Math.max(0,Math.min(1,position))*Math.PI/2,s=Math.sin(a),c=Math.cos(a);
 const left=522-22*s,right=1007+21*s,y=798-73*c+24*s;
 return {front:[[left,y],[right,y],[1007,798],[522,798]],inside:[[522,798],[1007,798],[right,y],[left,y]],lip:[[left,y],[right,y],[right,y+15*s],[left,y+15*s]],insideVisible:y>798,edgeOn:Math.abs(y-798)<.4};
}
