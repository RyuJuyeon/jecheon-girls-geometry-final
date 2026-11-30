import assert from 'node:assert/strict';
export async function verifyAccountsUI(browser,base='http://127.0.0.1:4175/dist/'){
 const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
 let external=0;
 page.on('request',r=>{if(r.url().startsWith('https:'))external++});
 await page.goto(base+'learning.html');await page.waitForSelector('#account-content form');assert.equal(await page.getByRole('button',{name:'로그인',exact:true}).isDisabled(),true);assert.equal(external,0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await context.route('**/account-config.js',r=>r.fulfill({contentType:'text/javascript',body:"window.GeometryCloudConfig={enabled:true,apiKey:'test',apiBase:'https://test.invalid'}"}));
 let stored={revision:0,data:null},offline=false;
 await context.route('https://test.invalid/**',async r=>{const url=new URL(r.request().url());if(offline)return r.abort();if(url.pathname.endsWith('/records/state')){if(r.request().method()==='PUT'){const body=r.request().postDataJSON();if(body.revision!==stored.revision)return r.fulfill({status:409,json:{error:'conflict'}});stored={revision:stored.revision+1,data:body.data}}return r.fulfill({json:stored})}return r.fulfill({json:{records:[]}})});
 await page.evaluate(()=>{sessionStorage.setItem('geometry-session-v1',JSON.stringify({uid:'s1',role:'student',loginId:'s-123456789abc',idToken:'test',expiresAt:Date.now()+3600000}));localStorage.setItem('geometry-bank-grade-v1',JSON.stringify({guest:{tries:99}}))});
 await page.goto(base+'bank.html');await page.evaluate(()=>GeometryStorage.setItem('geometry-bank-grade-v1',JSON.stringify({'b-s01':{tries:2,solved:true}})));await page.evaluate(()=>GeometryAccount.sync());assert.equal(stored.revision,1);assert.equal(stored.data['geometry-bank-grade-v1']['b-s01'].tries,2);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('geometry-bank-grade-v1')).guest.tries),99);
 offline=true;await page.evaluate(()=>GeometryStorage.setItem('geometry-bank-grade-v1',JSON.stringify({'b-s01':{tries:3}})));await page.evaluate(()=>GeometryAccount.sync());assert.equal(await page.evaluate(()=>GeometryAccount.meta().state.dirty),true);offline=false;stored.revision=2;await page.evaluate(()=>GeometryAccount.sync());assert.equal(await page.evaluate(()=>GeometryAccount.meta().state.conflict),true);assert.equal(stored.data['geometry-bank-grade-v1']['b-s01'].tries,2);
 await page.evaluate(()=>GeometryAccount.resolve('state',true));assert.equal(stored.data['geometry-bank-grade-v1']['b-s01'].tries,3);
 await page.evaluate(()=>{const s=JSON.parse(sessionStorage.getItem('geometry-session-v1'));s.uid='s2';sessionStorage.setItem('geometry-session-v1',JSON.stringify(s))});await page.reload();assert.equal(await page.evaluate(()=>GeometryStorage.getItem('geometry-bank-grade-v1')),null);
 await context.close();
 const second=await browser.newContext(),other=await second.newPage();
 await second.route('**/account-config.js',r=>r.fulfill({contentType:'text/javascript',body:"window.GeometryCloudConfig={enabled:true,apiKey:'test',apiBase:'https://test.invalid'}"}));
 await second.addInitScript(()=>sessionStorage.setItem('geometry-session-v1',JSON.stringify({uid:'s1',role:'student',loginId:'s-123456789abc',idToken:'test',expiresAt:Date.now()+3600000})));
 await second.route('https://test.invalid/**',r=>r.fulfill({json:stored}));
 await other.goto(base+'bank.html');await other.evaluate(()=>GeometryAccount.pull('state'));assert.equal(await other.evaluate(()=>JSON.parse(GeometryStorage.getItem('geometry-bank-grade-v1'))['b-s01'].tries),3);await second.close();
 const teacher=await browser.newContext({viewport:{width:768,height:1024}}),dashboard=await teacher.newPage();
 await teacher.route('**/account-config.js',r=>r.fulfill({contentType:'text/javascript',body:"window.GeometryCloudConfig={enabled:true,apiKey:'test',apiBase:'https://test.invalid'}"}));
 await teacher.addInitScript(()=>sessionStorage.setItem('geometry-session-v1',JSON.stringify({uid:'t1',role:'teacher',loginId:'t-123456789abc',idToken:'test',expiresAt:Date.now()+3600000})));
 await teacher.route('https://test.invalid/**',r=>r.fulfill({json:r.request().url().endsWith('/students')?{students:[{uid:'s1',loginId:'s-123456789abc'}]}:{records:[{key:'state',...stored},{key:'note-1-01',data:{version:1,text:'<script>throw Error()</script>',strokes:[{tool:'pen',width:2,points:[[0.1,0.1],[0.8,0.8]]}]}}]}}));
 await dashboard.goto(base+'learning.html');await dashboard.getByRole('button',{name:'학습 기록 보기',exact:true}).click();await dashboard.getByText('1-01',{exact:false}).last().waitFor();assert.equal(await dashboard.locator('#account-content canvas').count(),1);assert.equal(await dashboard.locator('#account-content pre').last().textContent(),'<script>throw Error()</script>');assert.equal(await dashboard.locator('#account-content script').count(),0);assert.ok(await dashboard.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await teacher.close();
}
