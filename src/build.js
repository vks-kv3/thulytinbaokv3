const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const seed=fs.existsSync(__dirname+'/seed.json')?r('seed.json').replace(/</g,'\\u003c'):'';
const js=['cauhinh.js','core.js','xlsx.js','toidanh.js','b01tpl.js','b01.js','b01ui.js','tdcui.js','app.js','dongbo.js'].map(r).join('\n').replace('/*KHOIDONG*/','')+'\n'+r('khoidong.js');
if(js.includes('</script')) throw 1;
let t=r('index.tpl.html');
if(process.argv[3]==='web') t=t.replace("img-src data:;","img-src 'self' data:; manifest-src 'self'; worker-src 'self';"+(r('cauhinh.js').includes('projectId')?` connect-src 'self' https://*.googleapis.com https://www.gstatic.com; frame-src https://*.firebaseapp.com https://accounts.google.com;`:"")).replace("script-src 'unsafe-inline'","script-src 'unsafe-inline'"+(r('cauhinh.js').includes('projectId')?' https://www.gstatic.com https://apis.google.com':'')).replace('<title>','<meta name="robots" content="noindex"><meta name="theme-color" content="#174a39"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png">\n<title>');
fs.writeFileSync(process.argv[2],t.replace('/*CSS*/',()=>r('style.css')).replace('/*SEED*/',()=>process.argv[3]?'':seed).replace('/*JS*/',()=>js));
