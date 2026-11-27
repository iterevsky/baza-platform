import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const assets=['index.html','style.css','config.js','app.js','pwa.js','manifest.webmanifest','favicon.svg','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png'];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const entries=await Promise.all(assets.map(async p=>[p,hash(await readFile(new URL(p,import.meta.url)))]));
const body=await readFile(new URL('sw-template.js',import.meta.url),'utf8');
await writeFile(new URL('sw.js',import.meta.url),`const ASSETS=${JSON.stringify(entries)};\nconst VERSION=${JSON.stringify(hash(JSON.stringify(entries)+body).slice(0,20))};\n${body}`);
console.log(`PWA: ${entries.length} assets`);
