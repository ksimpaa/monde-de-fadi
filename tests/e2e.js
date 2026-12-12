const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
const fs=require('fs');
const WAV=(()=>{const n=4000,b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(16000,24);b.writeUInt32LE(32000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);return b})();
const PNG=fs.readFileSync('/tmp/t/pic.png');
const STORY=`Lila la petite cane

Lila était une petite cane jaune qui vivait au bord d’un grand lac bleu avec sa maman et ses six frères. Elle rêvait de voir la mer.

Un matin, Lila rencontra Max, une grenouille très drôle qui chantait sur une feuille de nénuphar. Max connaissait le chemin de la rivière.

Ensemble, ils suivirent la rivière pendant toute la journée. Ils virent un moulin, un pont de pierre et un village avec des maisons rouges.

Le soir, ils dormirent sous un grand arbre. Une chouette gentille, Madame Plume, leur raconta des histoires sous les étoiles.

Le lendemain, la rivière devint plus large et plus salée. Lila sentit le vent du large dans ses plumes et poussa un cri de joie.

Enfin, ils arrivèrent à la mer. Les vagues étaient immenses et brillantes. Lila nagea dans l’eau fraîche et rit avec Max.

Un vieux crabe leur montra des coquillages de toutes les couleurs. Lila en choisit un blanc pour sa maman et un bleu pour chaque frère.

Quand Lila rentra au lac, toute sa famille l’attendait. Elle raconta son voyage, et tout le monde voulut voir la mer à son tour.`;
const WSHTML='<div class="mw-parser-output"><div class="ws-header">Contes</div><p>Il faisait bien beau à la campagne ; c’était l’été. Les blés étaient jaunes, l’avoine verte, le foin en meules dans les prairies vertes.</p><p><img src="//upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Canard.jpg/300px-Canard.jpg" width="300" height="200"></p><p>Au milieu des rayons du soleil s’élevait un vieux château entouré de fossés profonds, et au pied des murs poussaient des feuilles énormes.</p><p>Là, une cane avait établi son nid ; elle couvait ses petits canards, mais cela commençait à l’ennuyer beaucoup, car ses petits tardaient bien à venir.</p><p>Enfin un œuf craqua après l’autre : pip ! pip ! Tous les jaunes d’œufs étaient devenus vivants et sortaient la tête.</p><p>Mais le plus gros œuf était toujours là. Le dernier petit canard qui en sortit était grand et bien laid, tout gris.</p></div>';
const res=[];const ok=(c,m)=>{res.push((c?'PASS ':'FAIL ')+m)};
async function setup(b,vp){const ctx=await b.newContext({viewport:vp,serviceWorkers:'block'});
 await ctx.addInitScript(()=>{class FakeSR{constructor(){this.lang=''}start(){window.__rec=this;setTimeout(()=>{const txt=window.__say||'';if(txt){const r=[[{transcript:txt}]];this.onresult&&this.onresult({results:r})}setTimeout(()=>this.onend&&this.onend(),50)},100)}stop(){}}window.SpeechRecognition=FakeSR;window.webkitSpeechRecognition=FakeSR;});const p=await ctx.newPage();p.errs=[];p.tts=[];p.mm=[];
 p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|favicon|402/.test(m.text()))p.errs.push(m.text())});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,body:''}));
 await ctx.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/pdf\.js\/3\.11\.174\/(.*)$/,r=>{const f=r.request().url().split('/').pop();r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync('/tmp/t/node_modules/pdfjs-dist/build/'+f)})});
 await ctx.route(/translate\.google\.com\/translate_tts/,r=>{p.tts.push(new URL(r.request().url()).searchParams.get('tl'));r.fulfill({status:200,contentType:'audio/wav',body:WAV})});
 await ctx.route(/api\.mymemory\.translated\.net/,r=>{const u=new URL(r.request().url());p.mm.push(u.searchParams.get('langpair'));const to=u.searchParams.get('langpair').split('|')[1];r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({responseStatus:200,responseData:{translatedText:'['+to+'] '+u.searchParams.get('q')}})})});


 p.gt=[];await ctx.route(/translate\.googleapis\.com\/translate_a\/single/,r=>{const u=new URL(r.request().url());const q=u.searchParams.get('q'),to=u.searchParams.get('tl'),sl=u.searchParams.get('sl');p.gt.push(sl+'|'+to);
  if(q==='mer'&&sl!=='auto')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([[[q,q,null,null,10]],null,sl])});
  const out=(to==='ar'?'ترجمة ':'')+'['+to+'] '+q;r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([[[out,q,null,null,3]],null,sl])})});
 p.ai=0;p.aiMode='wait';p.img=0;p.ws=[];
 await ctx.route(/text\.pollinations\.ai/,r=>{p.ai++;if(p.aiMode==='wait')return r.fulfill({status:402,contentType:'application/json',body:'{"error":"Queue full. Please wait 2 seconds before your next request."}'});r.fulfill({status:200,contentType:'text/plain',body:STORY})});
 await ctx.route(/image\.pollinations\.ai/,r=>{p.img++;r.fulfill({status:200,contentType:'image/png',body:PNG})});
 await ctx.route(/upload\.wikimedia\.org/,r=>r.fulfill({status:200,contentType:'image/png',body:PNG}));
 await ctx.route(/cdn\.jsdelivr\.net\/npm\/page-flip@2\.0\.7/,r=>r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync('/tmp/t/node_modules/page-flip/dist/js/page-flip.browser.js')}));
 await ctx.route(/wikisource\.org\/w\/api\.php/,r=>{const u=new URL(r.request().url());p.ws.push(u.searchParams.get('action')+':'+(u.searchParams.get('list')||''));let j;
  if(u.searchParams.get('list')==='search')j={query:{search:[{title:'Contes d’Andersen/Le Vilain Petit Canard'},{title:'Contes d’Andersen/Les Souliers rouges'},{title:'Contes d’Andersen/La Petite Sirène/Notes'},{title:'Contes d’Andersen/Les Cygnes sauvages'}]}};
  else if(u.searchParams.get('list')==='prefixsearch')j={query:{prefixsearch:[{title:'Contes d’Andersen/La Princesse sur un pois'},{title:'Contes d’Andersen/Le Briquet'},{title:'Contes d’Andersen/La Petite Fille aux allumettes'}]}};
  else j={parse:{title:u.searchParams.get('page'),text:WSHTML}};
  r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(j)})});
 await p.goto('http://localhost:8765/');return p}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
for(const vp of [{width:1280,height:850,name:'desktop'},{width:390,height:844,name:'phone'}]){
 const p=await setup(b,vp);const N=vp.name;
 await p.waitForTimeout(900);ok(await p.isVisible('#tour .tbub'),N+': Plume guide starts on first visit');
 await p.screenshot({path:`/tmp/t/${N}-tour1.png`});
 const seenAt=[];let spots=0,n=0;
 for(;n<25&&await p.isVisible('#tour .tbub');n++){
   const sp=await p.$eval('#tour .tspot',e=>!e.classList.contains('none')&&e.getBoundingClientRect().width>0);if(sp)spots++;
   seenAt.push((await p.evaluate(()=>location.hash))||'#');
   const inView=await p.$eval('#tour .tbub',e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1});if(!inView)ok(false,N+': bubble '+n+' inside the screen');
   if(n===6)await p.screenshot({path:`/tmp/t/${N}-tour-add.png`});if(n===10)await p.screenshot({path:`/tmp/t/${N}-tour-read.png`});
   await p.click('#tour [data-act=tnext]');await p.waitForTimeout(450)}
 ok(n>=14,N+': guide has '+n+' steps');ok(spots>=n-2,N+': guide points at a button on '+spots+' steps');
 ok(seenAt.some(h=>h==='#add')&&seenAt.some(h=>h.startsWith('#book-')),N+': guide visits the add page and a story');
 ok(p.tts.length>0,N+': Plume speaks the guide aloud');
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('fadi-reader-v1')).seen===1),N+': guide remembered as seen');
 await p.reload();await p.waitForTimeout(800);ok(!(await p.isVisible('#tour .tbub')),N+': guide not shown again');
 await p.click('[data-act=help]');await p.waitForTimeout(500);ok(await p.isVisible('#tour .tbub'),N+': "?" button replays the guide');
 await p.click('#tour [data-act=tskip]');await p.waitForTimeout(200);ok(!(await p.isVisible('#tour .tbub')),N+': guide can be skipped');
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(300);
 ok(await p.isVisible('.daily'),N+': daily challenge shown on home');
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
 const before=p.gt.length+p.mm.length;await p.click('[data-act=vl][data-l=en]');await p.waitForSelector('.text[lang=en]');ok(p.gt.length+p.mm.length===before,N+': translation cached, no new request');
 await p.click('[data-act=vl][data-l=fr]');await p.waitForSelector('.text[lang=fr]');
 // read aloud with the mic
 await p.evaluate(()=>{window.__say=[...document.querySelectorAll('#chap .text .w')].slice(0,12).map(e=>e.textContent).join(' ')});
 const xpa=await p.evaluate(()=>JSON.parse(localStorage.getItem('fadi-reader-v1')).xp);
 await p.click('[data-act=mic]');await p.waitForTimeout(800);const nok=await p.$$eval('#chap .w.ok',e=>e.length);ok(nok>=8,N+': mic reading marks '+nok+' words read well');
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('fadi-reader-v1')).xp)>xpa,N+': reading aloud earns XP');
 // word
 await p.click('.w >> nth=8');ok(await p.isVisible('#ov'),N+': tapping a word opens card');await p.click('[data-act=askw]');await p.waitForSelector('.tri');ok(/[\u0600-\u06FF]/.test(await p.textContent('.tri'))&&(await p.textContent('.tri')).includes('[en]'),N+': word translated, Arabic row is in Arabic');
 await p.click('[data-act=addlook]');await p.click('[data-act=close]');
 // a service answering with the untranslated word must not be shown
 const merH=await p.evaluateHandle(()=>[...document.querySelectorAll('.text .w')].find(e=>/^mer\W*$/.test(e.textContent)));
 if(await merH.evaluate(e=>!!e)){await merH.click();await p.click('[data-act=askw]');await p.waitForSelector('.tri');const ar=await p.$eval('.tri div:first-child span',e=>e.textContent);ok(/[؀-ۿ]/.test(ar)&&ar!=='mer',N+': untranslated answer refused, Arabic shown ("'+ar+'")');await p.click('[data-act=close]')}
 else ok(false,N+': word "mer" on page');
 // an old wrong translation saved earlier gets fixed by itself
 await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('fadi-reader-v1'));s.words.push({w:'long',lang:'en',meaning:'',fr:'long',en:'long',ar:'long'});localStorage.setItem('fadi-reader-v1',JSON.stringify(s))});await p.reload();await p.waitForSelector('#pager');await p.waitForTimeout(300);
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
 await p.click('[data-act=new]');await p.waitForTimeout(200);await p.click('[data-act=tab][data-k=own]');await p.setInputFiles('#f','/tmp/t/story.txt');await p.waitForFunction(()=>document.querySelector('#tx').value.includes('Leo'));
 ok(await p.$eval('[data-act=lang].on',e=>e.dataset.l)==='en',N+': TXT upload, detected English');
 await p.click('[data-act=create]');await p.waitForSelector('#pager');
 for(let k=0;k<5&&!(await p.$('.q'));k++)await p.click('[data-act=next]');
 const qe=await p.$$eval('.q legend',e=>e.map(x=>x.textContent));ok(qe.length>=3,N+': English story has '+qe.length+' questions');if(N==='desktop')console.log('QUESTIONS EN:\n'+qe.join('\n'));
 // pdf upload
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);await p.click('[data-act=new]');await p.waitForTimeout(200);await p.click('[data-act=tab][data-k=own]');await p.setInputFiles('#f','/tmp/t/story.pdf');
 await p.waitForFunction(()=>document.querySelector('#tx').value.includes('Rusty'),null,{timeout:20000}).then(()=>ok(true,N+': PDF text extracted'),()=>ok(false,N+': PDF text extracted'));
 await p.click('[data-act=create]');await p.waitForSelector('#pager');
 // home
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);ok(await p.isVisible('.daily.done'),N+': daily challenge done after a chapter');ok(await p.$$eval('.book',e=>e.length)===4,N+': library shows 4 books (with the guide story)');

 // ---- create a story ----
 const title=()=>p.$eval('.bhead h1',e=>e.textContent);
 await p.click('[data-act=new]');await p.waitForTimeout(250);
 ok(await p.$eval('.tab.on',e=>e.dataset.k)==='make',N+': add page opens on "create my story" tab');
 await p.screenshot({path:`/tmp/t/${N}-make.png`});await p.click('.chip2 >> nth=0');ok((await p.inputValue('#tp')).length>2,N+': idea chip fills the topic');
 await p.click('[data-act=lang][data-l=fr]');
 await p.click('[data-act=make]');
 await p.waitForSelector('[data-act=tpl]',{timeout:8000}).then(()=>ok(true,N+': busy free service: countdown + ready-made story offered'),()=>ok(false,N+': busy free service: countdown + ready-made story offered'));
 ok(/\d/.test(await p.textContent('#msg')),N+': countdown shown "'+(await p.textContent('#msg')).trim()+'"');
 await p.waitForFunction(()=>window.__x||document.querySelector('#msg')&&!/\d/.test(document.querySelector('#msg').textContent),null,{timeout:9000}).catch(()=>{});
 ok(p.ai>=2,N+': retries automatically after waiting ('+p.ai+' calls)');
 await p.click('[data-act=tpl]');await p.waitForSelector('#pager');ok(/Sami/.test(await title()),N+': ready-made story opens ('+await title()+')');
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);await p.click('[data-act=new]');await p.waitForTimeout(250);
 p.aiMode='ok';await p.fill('#tp','des canards');await p.click('[data-act=make]');await p.waitForSelector('#pager',{timeout:10000});
 ok(/Lila/.test(await title()),N+': created story opens ('+await title()+')');
 await p.waitForSelector('.pic img.ok',{timeout:8000}).then(()=>ok(true,N+': drawn picture shown'),()=>ok(false,N+': drawn picture shown'));
 const isrc=await p.$eval('.pic img',e=>e.src).catch(()=>'');ok(/image\.pollinations\.ai\/prompt\/.*safe=true/.test(isrc),N+': picture uses safe mode');
 // ---- book mode (3D) ----
 await p.click('[data-act=bookmode]');await p.waitForSelector('#flip .b3',{timeout:8000}).then(()=>ok(true,N+': 3D book opens'),()=>ok(false,N+': 3D book opens'));
 await p.waitForTimeout(600);await p.screenshot({path:`/tmp/t/${N}-book.png`});
 const pgi=async()=>+(await pg()).match(/(\d+)\/\d+\s*$/)[1];
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),N+': no overflow in book mode');
 const land=await p.$eval('#flip .b3',e=>e.classList.contains('land'));ok(land===(N==='desktop'),N+': '+(land?'two-page spread':'single page')+' layout');
 const bb=await p.$eval('#flip .b3',e=>{const r=e.getBoundingClientRect();return{x:r.right,y:r.bottom,l:r.left,t:r.top,w:r.width,h:r.height}});
 ok(bb.y<=(await p.$eval('#pager',e=>e.getBoundingClientRect().top)),N+': whole book fits above the buttons');
 ok(await p.$$eval('#flip .leaf.pg .text',es=>es.every(x=>x.scrollHeight<=x.clientHeight+2)),N+': text fits on every page');
 const p0=await pgi();await p.click('[data-act=next]');await p.waitForTimeout(250);
 ok(await p.$('#flip .leaf.anim .strip .strip')!==null,N+': page bends while turning (curl strips)');
 await p.waitForTimeout(800);const p1=await pgi();ok(p1>p0,N+': Next turns the page ('+p0+'→'+p1+')');
 await p.click('[data-act=prev]');await p.waitForTimeout(1000);ok(await pgi()===p0,N+': Previous turns back');
 // drag with mouse from right edge to the left
 const sx=land?bb.x-20:bb.x-20,sy=bb.t+bb.h*0.6;await p.mouse.move(sx,sy);await p.mouse.down();
 for(let k=1;k<=10;k++){await p.mouse.move(sx-(bb.w*0.8)*k/10,sy-k*2);await p.waitForTimeout(16)}
 ok(await p.$('#flip .leaf.anim')!==null,N+': page follows the mouse while dragging');
 await p.mouse.up();await p.waitForTimeout(900);ok(await pgi()>p0,N+': dragging turns the page ('+await pgi()+')');
 await p.click('[data-act=prev]');await p.waitForTimeout(1000);
 // small drag then release: page falls back
 await p.mouse.move(sx,sy);await p.mouse.down();for(let k=1;k<=5;k++){await p.mouse.move(sx-k*12,sy);await p.waitForTimeout(30)}await p.waitForTimeout(200);await p.mouse.up();await p.waitForTimeout(700);ok(await pgi()===p0,N+': short drag lets the page fall back');
 await p.click('[data-act=readall]');await p.waitForTimeout(400);ok(await p.$('#flip .para.on')!==null,N+': listening highlights text inside the book');await p.click('[data-act=readall]');
 const wi=await p.$$eval('#flip .leaf.pg .w',es=>es.findIndex(e=>{const r=e.getBoundingClientRect();return r.width>0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}));await p.click(`#flip .leaf.pg .w >> nth=${wi}`);ok(await p.isVisible('#ov'),N+': tapping a word in the book opens its card');await p.click('[data-act=close]');
 for(let k=0;k<8&&!(await p.$('.q'));k++){await p.click('[data-act=next]');await p.waitForTimeout(950)}
 ok(await p.$('.q')!==null,N+': last page of the book leads to the questions');
 await p.click('[data-act=prev]');await p.waitForTimeout(600);ok(await p.$('#flip .b3')!==null,N+': going back from questions reopens the book');
 await p.click('[data-act=vl][data-l=ar]');await p.waitForSelector('#flip .b3.rtl .text[lang=ar]',{timeout:8000,state:'attached'}).then(()=>ok(true,N+': Arabic book opens right-to-left'),()=>ok(false,N+': Arabic book opens right-to-left'));
 await p.waitForTimeout(400);await p.click('[data-act=prev]');await p.waitForTimeout(350);await p.screenshot({path:`/tmp/t/${N}-book-ar-turn.png`});await p.waitForTimeout(700);await p.screenshot({path:`/tmp/t/${N}-book-ar.png`});
 await p.click('[data-act=vl][data-l=fr]');await p.waitForTimeout(400);
 await p.click('[data-act=bookmode]');await p.waitForSelector('.text');ok(await p.$('#flip')===null,N+': back to page mode');
 // ---- find a story ----
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);await p.click('[data-act=new]');await p.waitForTimeout(250);
 await p.click('[data-act=tab][data-k=find]');await p.fill('#tp','canard');await p.click('[data-act=find]');await p.waitForSelector('.resb',{timeout:8000});
 await p.screenshot({path:`/tmp/t/${N}-find.png`});const rs=await p.$$eval('.resb b',e=>e.map(x=>x.textContent));ok(rs.length===2&&!rs.some(x=>/Souliers|Notes/.test(x)),N+': web results filtered for kids '+JSON.stringify(rs));
 await p.click('.resb >> nth=0');await p.waitForSelector('#pager',{timeout:10000});ok(/Canard/.test(await title()),N+': web story opens ('+await title()+')');
 await p.waitForSelector('.pic img.web.ok',{timeout:8000}).then(()=>ok(true,N+': original book illustration shown'),()=>ok(false,N+': original book illustration shown'));
 for(let k=0;k<5&&!(await p.$('.q'));k++)await p.click('[data-act=next]');
 ok(await p.$('a[href*="wikisource.org"]')!==null,N+': source credited on end page');
 await p.click('[data-act=nav][data-h=home]');await p.waitForTimeout(250);await p.click('[data-act=new]');await p.waitForTimeout(250);await p.click('[data-act=tab][data-k=find]');
 await p.fill('#tp','');await p.click('[data-act=find]');await p.waitForSelector('.resb',{timeout:8000});const rs2=await p.$$eval('.resb b',e=>e.map(x=>x.textContent));
 ok(rs2.length===2&&!rs2.some(x=>/allumettes/.test(x)),N+': empty search proposes safe random tales '+JSON.stringify(rs2));
 // dico & game
 await p.click('[data-act=nav][data-h=dico]');await p.waitForTimeout(250);await p.waitForTimeout(800);ok(await p.evaluate(()=>{const w=JSON.parse(localStorage.getItem('fadi-reader-v1')).words.find(x=>x.w==='long');return !w||/[؀-ۿ]/.test(w.ar)}),N+': old wrong translation in dico fixed');const nw=await p.$$eval('.dw',e=>e.length);ok(nw>=4,N+': dictionary has '+nw+' words');
 await p.click('[data-act=cards]');let nc=0;for(;nc<30&&await p.$('.wcard');nc++){await p.click('[data-act=cardflip]');await p.waitForTimeout(80);if(nc===0)ok(await p.isVisible('.wcard .wb'),N+': card shows the translation when tapped');await p.click('[data-act=card][data-ok="1"]');await p.waitForTimeout(80)}
 ok(nc>=4&&(await p.textContent('#sheet')).length>5&&!(await p.$('.wcard')),N+': reviewed '+nc+' word cards');
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('fadi-reader-v1')).words.every(w=>w.due>new Date().toISOString().slice(0,10))),N+': reviewed words come back on a later day');
 await p.click('#sheet [data-act=close]');
 await p.click('[data-act=settings]');await p.click('[data-act=parents]');await p.waitForSelector('.pgrid');const pv=await p.$$eval('.pgrid b',e=>e.map(x=>x.textContent));ok(+pv[1]>=1&&/%/.test(pv[2]),N+': parents see chapters and scores '+JSON.stringify(pv));
 ok(await p.$$eval('.ptab tbody tr',e=>e.length)===7,N+': parents see the last 7 days');await p.screenshot({path:`/tmp/t/${N}-parents.png`});await p.click('#sheet [data-act=close]');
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
// offline: service worker keeps the app
{const ctx=await b.newContext();const p=await ctx.newPage();await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,body:''}));await p.goto('http://localhost:8765/');
 const ctl=await p.evaluate(async()=>{await navigator.serviceWorker.ready;for(let k=0;k<30&&!navigator.serviceWorker.controller;k++)await new Promise(r=>setTimeout(r,100));return !!navigator.serviceWorker.controller}).catch(()=>false);
 if(!ctl){await p.reload();await p.waitForTimeout(500)}
 await ctx.setOffline(true);await p.reload().catch(()=>{});await p.waitForTimeout(800);ok(await p.isVisible('.hero, #tour .tbub'),'offline: app opens without internet');await ctx.close()}
console.log(res.join('\n'));console.log(res.filter(x=>x.startsWith('FAIL')).length+' failed / '+res.length);await b.close()})().catch(e=>{console.log(res.join('\n'));console.log('CRASH',e.message);process.exit(1)});
