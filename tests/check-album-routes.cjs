// Run against `wrangler dev --local --ip 127.0.0.1 --port 8790`.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  const result={tests:[],errors:[],audioResponses:[],externalAudioReady:false};
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.on('pageerror',e=>result.errors.push(e.message));
    page.on('response',r=>{if(r.url().startsWith('https://audio.jorecamilo.com/'))result.audioResponses.push({url:r.url(),status:r.status()});});
    const base='http://127.0.0.1:8790', song='/pecado-original/la-madravilla';
    const response=await page.goto(base+song);
    assert.equal(response.status(),200); assert.equal(new URL(page.url()).pathname,song);
    await page.waitForFunction(()=>document.querySelector('#pieza-campo').dataset.cancion==='madravilla');
    assert.equal(await page.locator('#parte-claridad').getAttribute('aria-expanded'),'true');
    assert.equal(await page.locator('.audio-prueba').isVisible(),true);
    assert.equal(await page.locator('.cancion-trigger').getAttribute('href'),song);
    assert.equal(await page.locator('.cancion-trigger').getAttribute('aria-current'),'page');
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://jorecamilo.com'+song);
    result.tests.push('Direct HTTP 200 rewrite retains permanent URL, selects song and expands CLARIDAD');
    await page.waitForFunction(()=>!document.querySelector('.audio-play').disabled,null,{timeout:20000}).then(()=>result.externalAudioReady=true).catch(()=>{});
    if(result.externalAudioReady) {
      assert.equal(await page.locator('.audio-prueba audio').evaluate(a=>a.paused),true);
      await page.locator('.audio-play').click();
      await page.waitForFunction(()=>document.querySelector('.audio-prueba audio').currentTime>0.2);
      await page.locator('.audio-play').click();
      result.tests.push('Real remote audio metadata loaded; initial pause, play and pause verified without fixture substitution');
    }
    await page.reload(); await page.waitForFunction(()=>document.querySelector('#pieza-campo').dataset.cancion==='madravilla');
    result.tests.push('Reload restores selected song');
    await page.locator('#album-vista-trigger').click();
    assert.equal(new URL(page.url()).pathname,'/pecado-original');
    await page.goBack(); await page.waitForFunction(()=>document.querySelector('#pieza-campo').dataset.cancion==='madravilla');
    await page.goForward(); await page.waitForFunction(()=>document.querySelector('#pieza-campo').dataset.cancion==='album');
    result.tests.push('Back and forward restore album/song without replacing player');
    await page.locator('#parte-claridad').click(); await page.locator('.cancion-trigger').click();
    assert.equal(new URL(page.url()).pathname,song);
    result.tests.push('Album index updates shareable URL');
    await page.goto(base+song+'/');
    assert.equal(new URL(page.url()).pathname,song);
    await page.waitForFunction(()=>document.querySelector('#pieza-campo').dataset.cancion==='madravilla');
    result.tests.push('Trailing slash canonicalized');
    await page.waitForFunction(()=>!document.querySelector('.audio-play').disabled);
    await page.waitForTimeout(1000); // Let the existing theme/accordion transitions finish.
    const assets=await page.evaluate(()=>[...document.querySelectorAll('img,script[src],source')].map(e=>e.src||e.srcset).filter(Boolean));
    assert.ok(!assets.some(url=>url.includes('/pecado-original/')&&!url.includes('audio.jorecamilo')));
    if(process.env.ALBUM_ARTIFACT_DIR)await page.screenshot({path:path.join(process.env.ALBUM_ARTIFACT_DIR,'madravilla-desktop.png'),fullPage:true});
    await page.setViewportSize({width:390,height:844});
    await page.reload(); await page.waitForFunction(()=>document.querySelector('#pieza-campo').dataset.cancion==='madravilla');
    await page.waitForFunction(()=>!document.querySelector('.audio-play').disabled);
    await page.waitForTimeout(1000);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    if(process.env.ALBUM_ARTIFACT_DIR)await page.screenshot({path:path.join(process.env.ALBUM_ARTIFACT_DIR,'madravilla-mobile.png'),fullPage:true});
    result.tests.push('390px mobile direct entry without horizontal overflow');
    assert.deepEqual(result.errors,[]);
    const unknown=await page.request.get(base+'/pecado-original/cancion-inexistente');
    result.unknownRouteStatus=unknown.status();
    console.log(JSON.stringify(result,null,2));
    if(process.env.ALBUM_ARTIFACT_DIR)fs.writeFileSync(path.join(process.env.ALBUM_ARTIFACT_DIR,'album-route-results.json'),JSON.stringify(result,null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
