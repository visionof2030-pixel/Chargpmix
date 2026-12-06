const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + process.cwd() + '/anim.html'); await p.waitForFunction('window.READY');
  fs.writeFileSync('events.json', JSON.stringify(await p.evaluate('getEvents()'))); await b.close(); })();
