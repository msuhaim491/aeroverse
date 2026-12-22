const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1200,height:760},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 assert.equal(await p.innerText('#time'),'1h 43m')
 for(const name of ['VECTOR','KESTREL','STRATOS']){
   await p.click('#next')
   assert.equal(await p.innerText('#name'),name)
 }
 await p.click('#sound');assert.equal(await p.getAttribute('#sound','aria-pressed'),'true');await p.click('#sound')
 await p.click('#plus');await p.click('#minus');await p.click('#reset')
 await p.mouse.move(520,400);await p.mouse.down();await p.mouse.move(690,440);await p.mouse.up()
 await p.click('article:nth-child(2) button')
 assert(await p.isVisible('#note'))
 await p.click('#back')
 await p.selectOption('#choice','2')
 await p.locator('#distance').press('End')
 assert.match(await p.innerText('#status'),/stop is needed/)
 for(const width of [320,375,390,768,1440]){
   await p.setViewportSize({width,height:812})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert.deepEqual(errors,[])
 console.log('Chrome interaction and layout checks passed')
 }finally{await browser.close()}
})()
