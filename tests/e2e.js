const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
const fs=require('fs');
const WAV=(()=>{const n=4000,b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(16000,24);b.writeUInt32LE(32000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);return b})();
const res=[];const ok=(c,m)=>{res.push((c?'PASS ':'FAIL ')+m)};
async function setup(b,vp){const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();p.errs=[];p.tts=[];p.mm=[];
 p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|favicon/.test(m.text()))p.errs.push(m.text())});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,body:''}));
 await ctx.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/pdf\.js\/3\.11\.174\/(.*)$/,r=>{const f=r.request().url().split('/').pop();r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync('/tmp/t/node_modules/pdfjs-dist/build/'+f)})});
 await ctx.route(/translate\.google\.com\/translate_tts/,r=>{p.tts.push(new URL(r.request().url()).searchParams.get('tl'));r.fulfill({status:200,contentType:'audio/wav',body:WAV})});
 await ctx.route(/api\.mymemory\.translated\.net/,r=>{const u=new URL(r.request().url());p.mm.push(u.searchParams.get('langpair'));const to=u.searchParams.get('langpair').split('|')[1];r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({responseStatus:200,responseData:{translatedText:'['+to+'] '+u.searchParams.get('q')}})})});
 await p.goto('http://localhost:8765/');return p}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
for(const vp of [{width:1280,height:850,name:'desktop'},{width:390,height:844,name:'phone'}]){
 const p=await setup(b,vp);const N=vp.name;
 await p.waitForTimeout(700);ok(await p.isVisible('.welcome'),N+': welcome guide shows on first visit');
 await p.screenshot({path:`/tmp/t/${N}-welcome.png`});
 await p.click('[data-act=seen]');ok(!(await p.isVisible('.welcome')),N+': welcome closes');
 await p.reload();await p.waitForTimeout(700);ok(!(await p.isVisible('.welcome')),N+': welcome not shown again');
 await p.click('[data-act=help]');ok(await p.isVisible('.welcome'),N+': help button reopens guide');await p.click('[data-act=seen]');
 ok(await p.$$eval('.how li',e=>e.length)===4,N+': how-it-works steps on home');
 await p.screenshot({path:`/tmp/t/${N}-home.png`,fullPage:true});
 await p.click('[data-act=try]');ok((await p.inputValue('#tx')).includes('Basile'),N+': sample story loaded');
 ok(await p.$eval('[data-act=lang].on',e=>e.dataset.l)==='fr',N+': language auto-detected fr');
 await p.click('[data-act=create]');await p.waitForSelector('#pager');
 const pg=()=>p.$eval('.pgn',e=>e.textContent);
 ok(/1\/3/.test(await pg())&&await p.isDisabled('[data-act=prev]'),N+': reader page 1, previous disabled');
 await p.screenshot({path:`/tmp/t/${N}-reader.png`});
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),N+': no horizontal overflow in reader');
 await p.click('[data-act=next]');ok(/2\/3/.test(await pg()),N+': next goes to page 2');
 await p.click('[data-act=prev]');ok(/1\/3/.test(await pg()),N+': previous back to page 1');
 await p.keyboard.press('ArrowRight');ok(/2\/3/.test(await pg()),N+': arrow key turns page');await p.keyboard.press('ArrowLeft');
 // listen with auto page turn
 await p.click('[data-act=readall]');await p.waitForTimeout(300);ok(p.tts.length>0&&p.tts[0]==='fr',N+': listen uses voice in fr');
 ok(await p.$('.para.on')!==null,N+': spoken paragraph highlighted');
 await p.waitForFunction(()=>/2\/3/.test(document.querySelector('.pgn').textContent),null,{timeout:20000}).then(()=>ok(true,N+': listening turns page automatically'),()=>ok(false,N+': listening turns page automatically'));
 await p.click('[data-act=readall]');await p.waitForTimeout(200);
 await p.click('[data-act=prev]');
 // language switch
 await p.click('[data-act=vl][data-l=en]');await p.waitForSelector('.text[lang=en]');ok((await p.textContent('.text')).includes('[en]'),N+': switch to English shows translated text');
 await p.click('[data-act=readall]');await p.waitForTimeout(300);ok(p.tts.includes('en'),N+': listen in English');await p.click('[data-act=readall]');
 await p.click('[data-act=vl][data-l=ar]');await p.waitForSelector('.text[lang=ar]');ok(await p.$eval('.text',e=>e.dir)==='rtl',N+': Arabic shown right-to-left');
 await p.click('[data-act=readall]');await p.waitForTimeout(300);ok(p.tts.includes('ar'),N+': listen in Arabic uses online voice');await p.click('[data-act=readall]');
 const before=p.mm.length;await p.click('[data-act=vl][data-l=en]');await p.waitForSelector('.text[lang=en]');ok(p.mm.length===before,N+': translation cached, no new request');
 await p.click('[data-act=vl][data-l=fr]');await p.waitForSelector('.text[lang=fr]');
 // word
 await p.click('.w >> nth=8');ok(await p.isVisible('#ov'),N+': tapping a word opens card');await p.click('[data-act=askw]');await p.waitForSelector('.tri');ok((await p.textContent('.tri')).includes('[ar]'),N+': word translated to 3 languages');
 await p.click('[data-act=addlook]');await p.click('[data-act=close]');
 // end page
 await p.click('[data-act=next]');await p.click('[data-act=next]');ok(/3\/3/.test(await pg()),N+': reached chapter end page');
 const qs=await p.$$eval('.q legend',e=>e.map(x=>x.textContent));ok(qs.length>=3,N+': '+qs.length+' story questions');if(N==='desktop')console.log('QUESTIONS FR:\n'+qs.join('\n'));
 const nv=await p.$$eval('.vc',e=>e.length);ok(nv>0,N+': treasure words shown ('+nv+')');
 for(let k=0;k<nv;k++)await p.click(`[data-act=addv][data-j="${k}"]`);
 for(let k=0;k<qs.length;k++)await p.click(`.opt[data-k="${k}"] >> nth=0`);
 const xp0=await p.evaluate(()=>JSON.parse(localStorage.getItem('fadi-reader-v1')).xp);
 await p.click('[data-act=check]');await p.waitForTimeout(300);const xp1=await p.evaluate(()=>JSON.parse(localStorage.getItem('fadi-reader-v1')).xp);
 ok(xp1>xp0,N+': answering earns XP ('+xp0+'→'+xp1+')');ok(await p.$$eval('.opt.right',e=>e.length)===qs.length,N+': correct answers revealed');
 await p.screenshot({path:`/tmp/t/${N}-quiz.png`,fullPage:true});
 await p.click('#endz [data-act=chap]');ok(/Chapitre 2\/2 · Page 1/.test(await pg()),N+': next chapter opens');
 await p.click('[data-act=prev]');ok(/Chapitre 1\/2/.test(await pg()),N+': previous goes back to chapter 1');
 // english quiz
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);
 // txt upload
 await p.click('[data-act=new]');await p.setInputFiles('#f','/tmp/t/story.txt');await p.waitForFunction(()=>document.querySelector('#tx').value.includes('Leo'));
 ok(await p.$eval('[data-act=lang].on',e=>e.dataset.l)==='en',N+': TXT upload, detected English');
 await p.click('[data-act=create]');await p.waitForSelector('#pager');
 for(let k=0;k<5&&!(await p.$('.q'));k++)await p.click('[data-act=next]');
 const qe=await p.$$eval('.q legend',e=>e.map(x=>x.textContent));ok(qe.length>=3,N+': English story has '+qe.length+' questions');if(N==='desktop')console.log('QUESTIONS EN:\n'+qe.join('\n'));
 // pdf upload
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);await p.click('[data-act=new]');await p.setInputFiles('#f','/tmp/t/story.pdf');
 await p.waitForFunction(()=>document.querySelector('#tx').value.includes('Rusty'),null,{timeout:20000}).then(()=>ok(true,N+': PDF text extracted'),()=>ok(false,N+': PDF text extracted'));
 await p.click('[data-act=create]');await p.waitForSelector('#pager');
 // home
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);ok(await p.$$eval('.book',e=>e.length)===3,N+': library shows 3 books');
 // dico & game
 await p.click('[data-act=nav][data-h=dico]');await p.waitForTimeout(250);const nw=await p.$$eval('.dw',e=>e.length);ok(nw>=4,N+': dictionary has '+nw+' words');
 await p.click('[data-act=nav][data-h=play]');await p.waitForTimeout(250);ok(await p.isVisible('.pq'),N+': word challenge starts');
 for(let k=0;k<12&&await p.$('[data-act=pans]');k++){await p.click('[data-act=pans] >> nth=0');await p.waitForTimeout(2000)}
 ok(await p.isVisible('text=/\\d+\\/\\d+/'),N+': word challenge finishes with score');
 // settings to Arabic UI
 await p.click('[data-act=settings]');await p.click('[data-act=uil][data-l=ar]');await p.fill('#nm','Fadi');await p.click('[data-act=saveset]');
 ok(await p.evaluate(()=>document.documentElement.dir)==='rtl',N+': app in Arabic is right-to-left');
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);await p.screenshot({path:`/tmp/t/${N}-home-ar.png`});
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),N+': no overflow in Arabic UI');
 await p.click('.book .cover >> nth=2');await p.waitForSelector('#pager');await p.screenshot({path:`/tmp/t/${N}-reader-ar.png`});
 ok(p.errs.length===0,N+': no script errors '+JSON.stringify(p.errs.slice(0,3)));
}
console.log(res.join('\n'));console.log(res.filter(x=>x.startsWith('FAIL')).length+' failed / '+res.length);await b.close()})().catch(e=>{console.log(res.join('\n'));console.log('CRASH',e.message);process.exit(1)});
