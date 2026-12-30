import {render,title,description} from '../src/components/portfolio.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const css=readFileSync(new URL('../src/styles/site.css',import.meta.url),'utf8');
const js=readFileSync(new URL('../src/components/client.js',import.meta.url),'utf8');
const body=render('./public').replace(/(src|href)="(\.\/public\/uploads\/[^"]+)"/g,(_,key,path)=>{
const pdf=path.endsWith('.pdf');
return key+'="data:'+(pdf?'application/pdf':'image/png')+';base64,'+readFileSync(path).toString('base64')+'"';
});
writeFileSync(process.argv[2]||'preview.html',`<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${esc(description)}"><title>${esc(title)}</title><style>${css}</style></head><body>${body}<script>${js}</script></body></html>`);
