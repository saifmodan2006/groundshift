const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.GROUNDSHIFT_URL||'http://127.0.0.1:4182/';
(async()=>{
  const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH&&{executablePath:process.env.CHROMIUM_PATH}});
  try{
    const c=await browser.newContext({viewport:{width:1024,height:910},acceptDownloads:true});
    const p=await c.newPage();const unexpected=[],errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',async route=>{
      if(new URL(route.request().url()).origin!==new URL(url).origin){unexpected.push(route.request().url());await route.abort();}else await route.continue();
    });
    await p.goto(url);
    assert.equal(await p.locator('meta[name="referrer"]').getAttribute('content'),'no-referrer');
    await p.getByRole('status').filter({hasText:'No Firebase project configured'}).waitFor();
    const notes=p.getByLabel('One note per line');
    assert.equal(await p.getByRole('button',{name:'Propose on this device'}).isDisabled(),true);
    assert.equal(await p.evaluate(async()=>{try{await fetch('https://firebasevertexai.googleapis.com/');return false;}catch{return true;}}),true);
    await notes.fill('Synthetic test marker <b>ignored markup</b>\nCounted the cones.');
    await p.getByRole('button',{name:'Manual worksheet'}).focus();
    await p.keyboard.press('Enter');
    await p.getByText('Manual worksheet · No AI',{exact:true}).waitFor();
    assert.equal(await p.locator('#rows b').count(),0);
    assert.match(await p.locator('#rows').textContent(),/<b>ignored markup<\/b>/);
    const approve=p.getByLabel('I reviewed the categories');
    const download=p.getByRole('button',{name:'Download reviewed text'});
    assert.equal(await download.isDisabled(),true);
    await approve.check();
    await p.getByLabel('Category for line 1').selectOption('Observe');
    assert.equal(await download.isDisabled(),true);
    await approve.check();
    const [saved]=await Promise.all([p.waitForEvent('download'),download.click()]);
    assert.equal(saved.suggestedFilename(),'groundshift-reviewed-handoff.txt');
    const chunks=[];for await(const bytes of await saved.createReadStream())chunks.push(bytes);
    assert.match(Buffer.concat(chunks).toString(),/OBSERVE\n\[L1\] Synthetic test marker/);
    await notes.fill('New source draft');
    assert.equal(await p.getByRole('heading',{name:'2. Verify the handoff'}).isVisible(),false);
    await p.getByRole('link',{name:'Fictional hybrid lab'}).click();
    await p.getByRole('heading',{name:/Test the fallback/}).waitFor();
    assert.equal(await p.locator('meta[name="referrer"]').getAttribute('content'),'strict-origin');
    assert.equal(await p.locator('textarea').count(),0);
    assert.doesNotMatch(await p.locator('body').textContent(),/New source draft/);
    const consent=p.getByLabel('Allow Firebase to process these fictional notes');
    const run=p.getByRole('button',{name:'Try hybrid inference'});
    assert.equal(await run.isDisabled(),true);
    await consent.check();
    await run.click();
    await p.getByRole('status').filter({hasText:'No sample was sent'}).waitFor();
    await p.getByRole('button',{name:'Load preset'}).click();
    await p.getByText('Fictional preset · No AI',{exact:true}).waitFor();
    await p.getByRole('link',{name:'Back to private desk'}).click();
    assert.equal(await notes.inputValue(),'');
    assert.deepEqual(unexpected,[]);
    assert.deepEqual(errors,[]);
    // Exercise the actual Firebase SDK adapter against a stub of Chrome's
    // Prompt API. No real credentials, model execution, or remote calls.
    const mocked=await browser.newContext();
    await mocked.addInitScript(()=>{
      window.__fakePromptInputs=[];
      Object.defineProperty(window,'LanguageModel',{configurable:true,value:{
        availability:async()=> 'available',
        create:async()=>({prompt:async contents=>{
          window.__fakePromptInputs.push(contents);
          return '{"followUp":[1],"complete":[],"observe":[]}';
        },destroy:()=>{}})
      }});
    });
    const adapter=await mocked.newPage(), mockOutbound=[];
    await adapter.route('**/*', async route=>{
      const target=new URL(route.request().url());
      if (target.origin!==new URL(url).origin){mockOutbound.push(target.href);await route.abort();return;}
      if (target.pathname.endsWith('/config.js')) {
        await route.fulfill({contentType:'application/javascript',body:'export const firebaseConfig={apiKey:"NOT_A_REAL_KEY",projectId:"groundshift-test",appId:"mock-app"}; export const appCheckSiteKey="";'});
        return;
      }
      await route.continue();
    });
    await adapter.goto(url);
    await adapter.getByLabel('One note per line').fill('Test-only fake prompt marker.');
    await adapter.getByRole('button',{name:'Propose on this device'}).click();
    await adapter.getByText('Gemini Nano · On-device',{exact:true}).waitFor();
    assert.equal(await adapter.getByLabel('Category for line 1').inputValue(),'Follow-up');
    assert.match(await adapter.evaluate(()=>JSON.stringify(window.__fakePromptInputs)),/Test-only fake prompt marker/);
    assert.deepEqual(mockOutbound,[]);
    await mocked.close();
    for(const width of [320,390,1024]){
      const d=await browser.newContext({viewport:{width,height:900},hasTouch:width<600,isMobile:width<600});
      const q=await d.newPage();await q.goto(url);
      await q.getByRole('status').filter({hasText:'No Firebase project configured'}).waitFor();
      for(const name of ['Use fictional notes','Manual worksheet']){
        const button=q.getByRole('button',{name});if(width<600)await button.tap();else await button.click();
      }
      await q.getByText('Manual worksheet · No AI',{exact:true}).waitFor();
      assert.ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(process.env.PREVIEW_DIR&&width!==320)await q.screenshot({path:process.env.PREVIEW_DIR+'/groundshift-'+width+'.png',fullPage:true});
      await d.close();
    }
    console.log('Passed: unconfigured SDK fails closed, browser blocks network, manual review/download, sample consent/isolated notes, real SDK with mocked Chrome Prompt API, keyboard and 320/390/1024 widths.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
