import { readFile, writeFile } from 'node:fs/promises';
const read = name => readFile(new URL(name,import.meta.url),'utf8');
const parts = await Promise.all(['core.mjs','language.mjs','../examples/demo.mjs','page.mjs'].map(read));
const code = parts.join('\n').replace(/^export /gm,'');
if (/<\/script/i.test(code)) throw new Error('Unexpected script tag');
const html = (await read('page.html')).replace('/* BUNDLE */', () => code);
const notices = (await Promise.all(['../NOTICE','../LICENSE'].map(read))).join('\n');
if (notices.includes('-->')) throw new Error('Invalid notice delimiter');
await writeFile(new URL('../Job-Search-Relay.html',import.meta.url),html + '<!--\n' + notices + '-->\n');
