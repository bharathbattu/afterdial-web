// Run against a local production build. Never send test addresses off-device.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
const live = process.argv.includes('--live')
const prefix = live ? 'live' : 'pre'
await mkdir('.qa', {recursive:true})
const server = await preview({ preview: {host:'127.0.0.1',port:4182, strictPort:true} })
let browser
try {
  browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'})
  for (const width of [1440,390]) {
    const page = await browser.newPage({ viewport:{width,height:width===390 ? 844 : 900}, reducedMotion:'reduce' })
    page.setDefaultTimeout(5500)
    let videos=0, submissions=0
    const problems=[]
    await page.addInitScript(()=>{
      window.shifts=[]
      new PerformanceObserver(list=>{
        for(const entry of list.getEntries()) if(!entry.hadRecentInput) window.shifts.push(entry.value)
      }).observe({type:'layout-shift',buffered:true})
    })
    page.on('pageerror', err=>problems.push(err.message))
    page.on('console', msg=>{if(msg.text().includes('Minified React error')) problems.push(msg.text())})
    page.on('request', req=>{if(req.url().includes('.mp4')) videos++})
    await page.route('**/api/waitlist',async route=>{
      const request=route.request()
      assert.equal(request.method(),'POST')
      assert.deepEqual(request.postDataJSON(),{email:'test@example.org'})
      submissions++
      await route.fulfill({status:submissions===1?503:200, json:{ok:submissions>1}})
    })
    const button=name=>page.getByRole('button',{name,exact:true})
    const snap=async(name,el=page)=>el.screenshot({path:'.qa/'+prefix+width+'-'+name+'.png'})
    const stage=async value=>page.locator('#sample[data-stage="'+value+'"]').waitFor()
    await page.goto('http://127.0.0.1:4182/')
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.loading==='eager').map(i=>i.decode()))})
    assert.equal(await page.evaluate(()=>document.getAnimations().length),0,'Motion enabled under reduced motion')
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    assert.equal(await page.locator('meta[name="apple-itunes-app"]').count(),live?1:0)
    assert.equal(await page.getByRole('button',{name:'Age 50'}).count(),0)
    assert.equal(await page.locator('.portal figcaption').count(),0)
    const privacyLink=page.locator('.privacy a')
    assert.equal(await privacyLink.count(),1)
    assert.equal(await privacyLink.getAttribute('href'),'/privacy')
    assert.equal((await privacyLink.innerText()).trim(),'Read our Privacy Policy')
    await snap('hero')
    for (const area of ['hero','final']) {
      const block=page.locator('#'+area+'-cta')
      const apple=block.locator('.app-store')
      const play=block.locator('.google-play')
      const [a,g]=await Promise.all([apple.boundingBox(),play.boundingBox()])
      assert.equal(a.height,54)
      assert.equal(g.height,54)
      assert.equal(a.width,g.width)
      assert.equal(a.y,g.y)
      assert.equal(g.x-a.x-a.width,width===390?10:12)
      assert.ok(a.x>=20 && g.x+g.width<=width-20)
      assert.equal(await block.locator('.fine').textContent(),area==='hero'?'First call free':'First call free · No card required')
      assert.equal(await play.getAttribute('aria-disabled'),'true')
      assert.equal(await play.evaluate(el=>el.matches('a,button,[tabindex]')),false)
      assert.equal(await apple.locator('small').textContent(),live?'Download on the':'Coming to the')
      assert.equal(await apple.locator('strong').textContent(),'App Store')
      assert.equal(await play.locator('small').textContent(),'COMING SOON')
      assert.equal(await play.locator('strong').textContent(),'Google Play')
      if (live) {
        assert.equal(await apple.getAttribute('href'),'https://apps.apple.com/app/id6843984162')
        assert.equal(await block.locator('.qr').isVisible(),width===1440)
      } else {
        assert.equal(await block.locator('a').count(),0)
        await apple.click()
        assert.equal(await block.locator('input').evaluate(el=>el===document.activeElement),true)
        assert.equal(submissions,0)
      }
    }
    await page.locator('#get').evaluate(el=>el.scrollIntoView({block:'center'}))
    await page.locator('.page-header[data-scrolled]').waitFor()
    await snap('final')
    await page.evaluate(()=>window.scrollTo(0,0))
    const sample=page.locator('#sample')
    // Compare document coordinates, independent of automatic scrolling to the clicked button.
    const layout=()=>page.evaluate(()=>['h1','#hero-cta','#sample','.share-frame','.footer'].map(selector=>{
      const box=document.querySelector(selector).getBoundingClientRect()
      return [box.x,box.y+scrollY,box.width,box.height]
    }))
    const initial=await layout()
    const checkLayout=async stage=>assert.deepEqual(await layout(),initial,'Layout moved at '+stage)
    await button('Decline sample call').click()
    await stage('declined')
    await checkLayout('decline')
    await snap('decline',sample)
    await button('Restart sample').click()
    await stage('incoming')
    assert.equal(videos,0,'MP4 downloaded before Answer')
    await button('Answer sample call').click()
    await stage('playing')
    assert.ok(videos>0)
    await sample.locator('.caption').waitFor()
    await checkLayout('answer')
    await button('Mute sample').click()
    assert.ok(await sample.locator('video').evaluate(el=>el.muted))
    await button('Unmute sample').click()
    await button('Pause sample').click()
    await stage('paused')
    await snap('pause',sample)
    await button('Captions').click()
    assert.equal(await sample.locator('.caption').count(),0)
    await checkLayout('captions off')
    await button('Captions').click()
    await button('Resume sample').click()
    await stage('playing')
    await sample.locator('video').evaluate(el=>{el.currentTime=10.25})
    await stage('ended')
    const endAction=sample.locator('.end-screen .pill')
    await endAction.hover()
    const contrast=await endAction.evaluate(el=>{
      const luminance=rgb=>{
        const [r,g,b]=rgb.match(/[\d.]+/g).map(n=>n/255)
          .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
        return .2126*r+.7152*g+.0722*b
      }
      const style=getComputedStyle(el)
      const fg=luminance(style.color),bg=luminance(style.backgroundColor)
      return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)
    })
    assert.ok(contrast>=4.5,'End-of-call CTA loses contrast on hover')
    await snap('end',sample)
    await button('Replay').click()
    await stage('playing')
    await button('Hear the call').click()
    await button('Pause call').waitFor()
    await stage('paused')
    await button('Pause call').click()
    await snap('card',page.locator('.challenge'))
    await button('Video').click()
    const indicator=await page.locator('.share-demo .toggle span').boundingBox()
    const selected=await button('Video').boundingBox()
    assert.equal(indicator.x,selected.x)
    assert.equal(indicator.width,selected.width)
    await checkLayout('video tab')
    await button('Play sample video').click()
    await page.locator('.clip-preview[data-stage="playing"]').waitFor()
    await snap('clip',page.locator('.clip-preview'))
    await page.locator('.clip-preview video').evaluate(el=>{el.currentTime=10.3})
    await button('Replay sample video').waitFor()
    await snap('replay',page.locator('.clip-preview'))
    await button('Replay sample video').click()
    await page.locator('.clip-preview[data-stage="playing"]').waitFor()
    await button('Card').click()
    assert.equal(await page.locator('.clip-preview').count(),0)
    if (live) {
      assert.equal(await page.locator('.signup').count(),0)
      if(width===390) {
        await page.locator('.sticky-download').waitFor()
        await snap('sticky')
        await page.locator('#get').scrollIntoViewIfNeeded()
        await page.locator('.sticky-download').waitFor({state:'hidden'})
      }
    } else {
      const form=page.locator('#hero-cta form')
      const input=form.locator('input')
      await input.fill('bad')
      await form.locator('button').click()
      assert.equal(await input.getAttribute('aria-invalid'),'true')
      await checkLayout('invalid email')
      assert.equal(submissions,0)
      await input.fill('test@example.org')
      await form.locator('button').click()
      await page.getByText(/couldn’t save/).waitFor()
      await checkLayout('signup failure')
      await form.locator('button').click()
      await page.getByText(/on the list/).waitFor()
      await checkLayout('signup success')
      assert.equal(submissions,2)
    }
    assert.deepEqual(await page.evaluate(()=>window.shifts),[],'Unexpected layout shift')
    for (const path of ['/overview','/privacy','/terms','/support']) {
      assert.equal(await page.locator('.footer a[href="'+path+'"]').count(),1)
      const response=await page.goto('http://127.0.0.1:4182'+path)
      assert.equal(response.status(),200)
      await page.evaluate(()=>document.fonts.ready)
      assert.equal(await page.locator('.doc-tabs [aria-current]').getAttribute('href'),path)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
      if (path==='/privacy'||path==='/terms') {
        const link=page.locator('.contents a').nth(2)
        await link.click()
        await page.locator('.contents a:nth-of-type(3)[aria-current="location"]').waitFor()
        assert.equal(await page.locator('.chapter').count(),7)
      }
      if (path==='/support') {
        await page.evaluate(()=>{navigator.clipboard.writeText=async text=>{window.copied=text}})
        await button('Copy email').click()
        await button('Copied').waitFor()
        assert.equal(await page.evaluate(()=>window.copied),'bk9761790@gmail.com')
      }
      assert.deepEqual(await page.evaluate(()=>window.shifts),[])
    }
    assert.deepEqual(problems,[])
    console.log(prefix,width,'passed, no page errors')
    await page.close()
  }
}finally{await browser?.close();await server.close()}
