import {occasion} from './catalog.js';

export const sceneOf=id=>occasion(id)?.scene;
export const views=['desk','pine','orchard','lake','canal','summer','rain','autumn','evening'];
export const backdrop=view=>'assets/seasons/'+(view==='desk'?view:'view-'+view)+'.webp';
export const motions=['still','soft','live','ink'];
export const choice=id=>[...motions.slice(0,2).map((value,i)=>[value,['静画','微光'][i]]),['live',sceneOf(id).name],['ink','星尘成画']];
export const strength=style=>style==='still'?0:style==='soft'?.45:1;
