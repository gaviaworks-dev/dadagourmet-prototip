// Yerel Gastro (8971) demo üye render'ı. Tek yazma: giriş POST'u. Parola seeder sabitinden okunur, hiçbir yere basılmaz.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(process.env.PW_KOK ?? process.cwd() + '/package.json');
const { chromium } = require('playwright');
const [,, OUT, DON, EPOSTA] = process.argv; const B='http://127.0.0.1:8971';
const m=fs.readFileSync(path.join(DON,'database/seeders/UyeCekirdekTohumu.php'),'utf8').match(/const\s+SIFRE\s*=\s*'([^']+)'/); if(!m){console.log('sabit yok');process.exit(1);}
const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1440,height:900},locale:'tr-TR'});
let girdi=false;
await c.route('**/*',r=>{const q=r.request(); if(q.method()==='GET')return r.continue(); if(!girdi&&q.url()===B+'/giris'){return r.continue();} return r.abort();});
const p=await c.newPage();
await p.goto(B+'/giris',{waitUntil:'load'}); await p.waitForTimeout(3500);
await p.fill('#giEmail',EPOSTA); await p.fill('#giPass',m[1]);
await Promise.all([p.waitForNavigation({timeout:20000}).catch(()=>{}),p.click('#formGiris button[type=submit]')]); await p.waitForTimeout(800); girdi=true;
console.log('giris sonrasi',p.url().replace(B,''));
const res=[]; p.on('response',async x=>{try{const t=x.request().resourceType();if(!['stylesheet','script','font'].includes(t))return;const u=new URL(x.url());res.push([t,x.status(),u.pathname]);if(x.status()===200&&u.hostname==='127.0.0.1'){const f=path.join(OUT,'assets/dadagastro.com',u.pathname);if(!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,await x.body());}}}catch(e){}});
const r=await p.goto(B+'/hesabim/ayarlar',{waitUntil:'load'}); await p.waitForTimeout(1800);
console.log('ayarlar',r.status(),p.url().replace(B,''));
const html=await p.evaluate(()=>'<!doctype html>\n'+document.documentElement.outerHTML);
fs.writeFileSync(path.join(OUT,'dom/gl-hesabim.html'),html); fs.writeFileSync(path.join(OUT,'dom/gl-hesabim.res.json'),JSON.stringify(res));
console.log(html.length,res.length,res.filter(x=>x[1]>=400).length);
await b.close();
