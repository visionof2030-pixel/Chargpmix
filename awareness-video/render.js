const { chromium } = require('playwright'); const { spawn } = require('child_process');
(async () => {
  const FPS = 25; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('file://' + process.cwd() + '/anim.html'); await p.waitForFunction('window.READY');
  const total = await p.evaluate('TOTAL'); const n = Math.ceil(total * FPS);
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-i','narration.wav',
    '-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','maa_did_alfasad_jassar.mp4'], { stdio: ['pipe','inherit','inherit'] });
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => setTime(t), i / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 250 === 0) console.log('frame', i, '/', n);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done');
})();
