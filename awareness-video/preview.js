const { chromium } = require('playwright');
(async () => {
  const times = process.argv.slice(2).map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + process.cwd() + '/anim.html'); await p.waitForFunction('window.READY');
  for (const t of times) { await p.evaluate(t => setTime(t), t); await p.screenshot({ path: `/tmp/claude-0/s/785994195658/scratchpad/p_${t}.png` }); }
  await b.close();
})();
