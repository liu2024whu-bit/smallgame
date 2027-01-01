import assert from 'node:assert/strict';

// Pass an isolated Playwright browser and the local serve.mjs origin.
// Exercise the built page, including the point when a chime is still playing.
export async function checkSceneSound(browser,origin){
  const start=new URL('seasons.html#book/qixi',origin);
  assert.ok(['localhost','127.0.0.1','[::1]'].includes(start.hostname));
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  const errors=[],tracks=[];
  const $=s=>page.locator(s);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{
    const url=new URL(r.url());
    if(url.pathname.endsWith('.mp3'))tracks.push([url.origin,url.pathname.split('/').at(-1),r.ok()]);
  });
  page.setDefaultTimeout(8000);
  try{
    await page.goto(start.href);
    await $('#book[data-ready]').waitFor();
    assert.equal(tracks.length,0);
    await $('#picture').tap();
    await $('#receiver[data-playing=true]').waitFor();
    await $('#stir').tap();
    await $('#scene-write').tap();
    await $('#envelope summary').tap();
    await $('#tune').selectOption({index:1});
    await $('#to-scene').tap();
    await $('#scene-letter').tap();
    await $('#scene-sound #read-music[aria-pressed=true]').waitFor();
    const header=await $('#prelude header button:visible').evaluateAll(buttons=>
      buttons.map(button=>{
        const {left,right}=button.getBoundingClientRect();
        return left>=0&&right<=innerWidth;
      }));
    assert.ok(header.every(Boolean));
    await $('#put-away').tap();
    await $('#scene-note').waitFor({state:'hidden'});
    assert.equal(await $('#projection #read-music').count(),1);
    await $('#receiver').tap();
    await $('#tuner .power').tap();
    await $('#receiver[data-playing=false]').waitFor();
    await $('#tuner .foley button').tap();
    await $('#tuner select').selectOption('dragon-boat');
    await $('#receiver[data-playing=true]').waitFor();
    assert.equal(await $('#tuner strong').textContent(),'竞渡');
    await $('#tuner .programme button').nth(2).tap();
    await $('#receiver[data-playing=true]').waitFor();
    await page.waitForFunction(()=>document.querySelector('#tuner strong').textContent==='慢慢翻页');
    await page.keyboard.press('Escape');
    assert.equal(await $('#tuner').isVisible(),false);
    await $('#to-folio').tap();
    await $('#book[data-ready]').waitFor();
    assert.equal(await $('#receiver').getAttribute('data-playing'),'false');
    await page.goto(new URL('christmas.html#spring',start).href);
    await $('#receiver').tap();
    assert.equal(await $('#tuner .foley button').first().getAttribute('aria-pressed'),'false');
    assert.equal(await $('#receiver').getAttribute('data-playing'),'false');
    assert.ok(tracks.every(([host,,ok])=>host===start.origin&&ok));
    assert.deepEqual(new Set(tracks.map(([,file])=>file)),new Set(['qixi.mp3','dragon-boat.mp3','pages.mp3']));
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}
