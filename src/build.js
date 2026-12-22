const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const seed=fs.existsSync(__dirname+'/seed.json')?r('seed.json').replace(/</g,'\\u003c'):'';
/* sổ án hình sự: chạy trong phạm vi riêng, dùng chung dữ liệu D.an với sổ tin báo */
const dong=k=>JSON.stringify(r(`an/b${k}.txt`).split('\n').filter(x=>x.trim()));
const an="const AN=(function(G){ 'use strict';\n"+['co.js','zip.js','toidanh.js','mau.js','nghiepvu.js','bieu.js'].map(f=>r('an/'+f)).join('\n')+`\nDONG['02']=${dong('02')};DONG['03']=${dong('03')};\n`+['app.js','app2.js'].map(f=>r('an/'+f)).join('\n')
 +"\n})({goc:()=>D, tin:()=>D.ky.flatMap(k=>k.ds), luu:()=>{ D.sua=(D.sua||0)+1; luu(); henGui(); }, chiXem:()=>chiXem(), phanLoai:nd=>phanLoai(nd), trongAn:e=>trongAn(e)});";
const js=['cauhinh.js','core.js','xlsx.js','toidanh.js','b01tpl.js','b01.js','b01ui.js','tdcui.js','app.js','dongbo.js'].map(r).join('\n').replace('/*KHOIDONG*/','')+'\n'+an+'\n'+r('khoidong.js');
if(js.includes('</script')) throw 1;
let t=r('index.tpl.html');
if(process.argv[3]==='web') t=t.replace("img-src data:;","img-src 'self' data:; manifest-src 'self'; worker-src 'self';"+(r('cauhinh.js').includes('projectId')?` connect-src 'self' https://*.googleapis.com https://www.gstatic.com; frame-src https://*.firebaseapp.com https://accounts.google.com;`:"")).replace("script-src 'unsafe-inline'","script-src 'unsafe-inline'"+(r('cauhinh.js').includes('projectId')?' https://www.gstatic.com https://apis.google.com':'')).replace('<title>','<meta name="robots" content="noindex"><meta name="theme-color" content="#174a39"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png">\n<title>');
fs.writeFileSync(process.argv[2],t.replace('/*CSS*/',()=>r('style.css')).replace('/*SEED*/',()=>process.argv[3]?'':seed).replace('/*JS*/',()=>js));
