// Run from aiux-hosted. No record mutations, page screenshots or user data in output.
const {chromium}=require('playwright');
const path=require('node:path');
const [alias,origin]=process.argv.slice(2);
async function verify(){
  const app=process.cwd();
  const config=require(path.join(app,'aiux.json'));
  const sdk=require(path.join(app,'node_modules/@servicenow/sdk-cli/dist/auth/index.js'));
  const auth=await sdk.getCredentials(alias);
  if(!alias || auth.type!=='basic' || new URL(auth.instanceUrl).origin!==origin ||
     !/^https:\/\/[\w-]+\.service-now\.com$/.test(origin) || config.basename!=='wisr-demo') throw Error('Target mismatch');
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const context=await browser.newContext();
    let p=await context.newPage();
    p.setDefaultTimeout(180000);
    await p.goto(origin+'/login.do',{waitUntil:'domcontentloaded'});
    if(new URL(p.url()).origin!==origin) throw Error('External login');
    await p.locator('#user_name').fill(auth.username);
    await p.locator('#user_password').fill(auth.password);
    await p.locator('#sysverb_login').click();
    await p.waitForURL(u=>u.origin===origin && !['/login.do','/navpage.do'].includes(u.pathname),{waitUntil:'commit'});
    p=await context.newPage();
    const isolated=process.env.W13_CHECK==='1';
    const expected={home:/440,?000/,recovery:/284,?000/,submit:/dealer/i,claims:/WC-20[0-9]{2}-[0-9]+/i,
      patterns:/CP-417/i,quality:/WQI[0-9]+/i,demo:/the problem/i};
    if(isolated) Object.assign(expected,{claims:/T13-20[0-9]{2}-[0-9]+/i,quality:/WQ13[0-9]+/i});
    for(const route of ['home','recovery','submit','claims','patterns','quality','demo']){
      if (process.argv.length>4 && !process.argv.slice(4).includes(route)) continue;
      const url=origin+(isolated?'/aiux/w13-demo/':'/aiux/wisr-demo/')+route;
      let response=await p.goto(url,{waitUntil:'domcontentloaded',timeout:180000});
      if(!response) response=await p.reload({waitUntil:'domcontentloaded',timeout:180000});
      const tag=(isolated?'x-jdemo-w13-w13-demo-':'x-jdemo-wisr-wisr-demo-')+({home:'command-center',submit:'submit-claim',claims:'warranty-claims',
        patterns:'failure-patterns',quality:'quality-investigations',recovery:'supplier-recovery',demo:'demo-guide'})[route]+'-page';
      const marker=await p.locator(tag).first().waitFor({state:'attached',timeout:90000}).then(()=>true,()=>false);
      const content=await p.getByText(expected[route]).first().waitFor({state:'visible',timeout:90000}).then(()=>true,()=>false);
      const body=await p.locator('body').innerText();
      const ok=content && response?.status()===200 && p.url().split('?')[0]===url && marker && !/experience not available|error loading|not authorized/i.test(body);
      console.log(JSON.stringify({route,status:response?.status(),marker,content,ok,
        evidenceButton:await p.getByText('Check diagnostic evidence',{exact:true}).count(),
        loadedBalance:route==='recovery' && await p.getByText(/30,?000/).count()>0}));
      if(!ok) process.exitCode=1;
      if(ok && isolated && route==='submit' && process.env.W13_INFERENCE==='1'){
        const field=p.locator('[name="u_failure_description"]');
        for(const [note,code] of [['Coolant pump impeller seized.',true],
          ['Inspection ruled out pump seizure and the impeller rotates freely.',false]]){
          await field.fill(note);
          await p.getByRole('button',{name:'Check diagnostic evidence',exact:true}).click();
          await p.locator('blockquote').filter({hasText:note}).first()
            .waitFor({state:'visible',timeout:90000});
          const suggested=await p.getByText(/Suggested code: CP-417/).count()>0;
          console.log({suggested,expected:code});
          if(suggested!==code) process.exitCode=1;
        }
      }
    }
  }finally{await browser.close();}
}
verify().catch(e=>{console.error('Read-only check stopped:',e.name,e.message.split('\n')[0].slice(0,90));process.exitCode=2});
