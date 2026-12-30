import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile, readdir, lstat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { criteria,jobs } from '../examples/demo.mjs';

const base = dirname(dirname(fileURLToPath(import.meta.url)));
const file = name => readFile(join(base,name),'utf8');
const run = (...args) => spawnSync(process.execPath, [join(base,'relay.mjs'),...args], {encoding:'utf8'});
function result(...args) {
  const r = run(...args);
  assert.equal(r.status,0,r.stderr);
  return JSON.parse(r.stdout);
}
test('initialization is inert, separate and never overwrites', async t => {
  const root = await mkdtemp(join(tmpdir(),'relay-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const dir = join(root,'private');
  assert.equal(result('init',dir).submissions,false);
  assert.equal(run('init',dir).status,1);
  assert.equal(run('init',join(base,'private')).status,1);
  assert.deepEqual(result('check',dir),{valid:true,criteria:'draft',lock:'idle',active_agents:0,applications:0});
  assert.equal(result('digest',dir).total,0);
  for (const guide of ['SKILL.md','SKILL.es.md',...['registro','panel','actividad'].flatMap(name=>['docs/'+name+'.md','docs/'+name+'.en.md'])]) {
    assert.equal(await readFile(join(dir,guide),'utf8'),await file(guide));
  }
  const path = join(root,'job.json');
  await writeFile(path,JSON.stringify(jobs[0]));
  assert.equal(result('review',dir,path).decision,'hold');
  await writeFile(join(dir,'criteria/job-search.json'),JSON.stringify(criteria));
  assert.equal(result('review',dir,path).decision,'shortlist');
  await writeFile(join(dir,'applications/broken.json'),'{');
  assert.equal(run('check',dir).status,1);
});
test('demo has no hidden network calls or stale generated code', async () => {
  const html = await file('Job-Search-Relay.html');
  const parts = await Promise.all(['src/core.mjs','src/language.mjs','examples/demo.mjs','src/page.mjs'].map(file));
  const code = parts.join('\n').replace(/^export /gm,'');
  const notice = (await Promise.all(['NOTICE','LICENSE'].map(file))).join('\n');
  assert.equal(html,(await file('src/page.html')).replace('/* BUNDLE */',()=>code) + '<!--\n' + notice + '-->\n');
  assert(!/\b(fetch|XMLHttpRequest|WebSocket|localStorage|sendBeacon)\b/.test(code));
  assert(html.includes("connect-src 'none'"));
  assert.equal(result('demo').length,6);
  const subtitle=html.match(/sub:\['([^']+)','([^']+)'\]/);
  assert.equal(subtitle[1],'Prueba los filtros con datos ficticios. Cuando quieras buscar de verdad, pulsa Empezar y copia el mensaje en tu asistente.');
  assert.equal(subtitle[2],'Try the filters with fictional data. When you want a real search, select Start and copy the message into your assistant.');
  assert.doesNotMatch(subtitle[1]+subtitle[2],/\bnpm\b|docs\/panel|npm run dashboard/);
});

test('Claude Code plugin manifest matches package and skill versions', async () => {
  const raw = await file('.claude-plugin/plugin.json');
  const plugin = JSON.parse(raw);
  const pkg = JSON.parse(await file('package.json'));
  assert.equal(plugin.name, 'job-search-relay');
  assert.equal(plugin.version, pkg.version);
  assert.equal(typeof plugin.description, 'string');
  assert.ok(plugin.description);
  assert.equal(plugin.author.name, pkg.author);
  assert.equal(plugin.homepage, 'https://andibird.github.io/job-search-relay/');
  assert.equal(plugin.repository, 'https://github.com/AndiBird/job-search-relay');
  assert.equal('skills' in plugin, false);
  assert.equal(plugin.license, 'Apache-2.0');
  assert.equal(pkg.license, 'Apache-2.0');
  const license = await file('LICENSE');
  const notice = await file('NOTICE');
  assert.match(license, /Apache License/);
  assert.match(license, /Version 2\.0, January 2004/);
  assert.match(license, /Copyright 2026 Andrés Mauricio Pájaro Solano \(AndiBird\)/);
  assert.doesNotMatch(license, /noncommercial|COMMERCIAL\.md|SEE LICENSE/i);
  assert.match(notice, /Copyright 2026 Andrés Mauricio Pájaro Solano \(AndiBird\)/);
  assert.doesNotMatch(notice, /noncommercial|no comercial|COMMERCIAL\.md|commission|comisión/i);
  await assert.rejects(file('COMMERCIAL.md'), { code: 'ENOENT' });
  for (const path of ['SKILL.md','SKILL.es.md']) {
    const version = (await file(path)).match(/^  version: "([^"]+)"/m)?.[1];
    assert.equal(plugin.version, version, path);
  }
  for (const name of ['SKILL.md','SKILL.es.md','LICENSE','NOTICE']) {
    const info = await lstat(join(base,name));
    assert.equal(info.isSymbolicLink(), false, name);
    assert.equal(info.isFile(), true, name);
  }
});

test('both guides model a short first chat and distinct approval for a new account', async () => {
  const {version} = JSON.parse(await file('package.json'));
  for (const [path,signIn,signup] of [
    ['SKILL.md',/sign in/i,/before creating each account/i],
    ['SKILL.es.md',/iniciar sesión/i,/antes de crear cada cuenta/i]
  ]) {
    const guide = await file(path);
    assert.ok(guide.includes(`version: "${version}"`),path);
    const start = guide.split('## 1. ')[1].split('## 2. ')[0];
    const [first, registration] = start.match(/^> .+/gm);
    assert.ok(first.split(/\s+/).length <= 60,path);
    assert.ok(first.split('?').length-1 <= 3,path);
    assert.match(first,signIn);
    assert.match(first,signup);
    assert.match(registration,/https:\/\/[a-z]+\.example\)/);
    assert.match(registration,/\?$/);
  }
});

// Minimal DOM fixture for offline interaction tests. Visual layout requires a separate browser check.
test('all slider combinations, languages, details, prompts and clipboard fallback', async () => {
  const html = await file('Job-Search-Relay.html');
  const nodes = new Map();
  class Tag {
    constructor() { this.children = []; this.dataset = {}; }
    set id(v) { nodes.set(v,this); }
    setAttribute(k,v) {this[k]=v;}
    append(...items) {this.children.push(...items);}
    replaceChildren() {this.children=[];}
    addEventListener(k,fn) {this[k]=fn;}
    focus() {}
    select() {this.selected=true;}
    showModal() {this.open=true;}
    close() {this.open=false;}
  }
  const get = id => nodes.get(id);
  const labels = [];
  for (const [tag] of html.matchAll(/<[^>]+(?:\sid="|data-t=")[^>]+>/g)) {
    const n = new Tag();
    n.id = tag.match(/\sid="(.*?)"/)?.[1];
    if (tag.includes('data-t=')) {
      n.dataset.t = tag.match(/data-t="(.*?)"/)[1];
      labels.push(n);
    }
  }
  const modes = Array.from(html.matchAll(/<option value="([^"]+)"/g), match=>match[1]);
  const [defaultMode] = modes;
  assert.equal(defaultMode,'research');
  get('mode').value=defaultMode;
  get('floor').value='2000';
  get('guard').checked=true;
  const doc = {createElement:()=>new Tag(),getElementById:get,documentElement:{},querySelectorAll:()=>labels};
  const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  runInNewContext(script,{document:doc,structuredClone,TextEncoder,URL,navigator:{}},{timeout:2000});
  assert.equal(get('headline').textContent,'One priority.');
  for(const lang of ['es','en']) {
    get('mode').value=defaultMode;
    get(lang).onclick();
    assert(labels.every(n=>n.textContent));
    for(const guard of [true,false]) for(const unknown of [true,false]) for(let floor=1500;floor<=3500;floor+=100) {
      get('guard').checked=guard;
      get('unknown').checked=unknown;
      get('floor').value=String(floor);
      get('floor').oninput();
      assert(get('headline').textContent);
      const rows = get('rows').children;
      assert.equal(rows.length,12);
      const statuses = rows.filter((_,i)=>i%2===0).map(r=>r.children[2].className);
      assert.equal(statuses.filter(x=>x.includes('shortlist')).length,
        Number(floor<=2400)+Number(unknown)+Number(!guard && floor<=2900));
      assert.deepEqual([statuses[1],statuses[4],statuses[5]],['status duplicate','status hold','status risk']);
    }
    get('reset').onclick();
    get('btn4').click();
    assert.equal(get('more4').hidden,false);
    get('start').onclick();
    assert(get('dialog').open);
    const readme = await file(lang==='es'?'README.es.md':'README.md');
    const firstPrompt = readme.match(/```text\n([^]*?)\n```/)[1];
    const compact = s => s.trim().replace(/\s+/g,' ');
    assert.equal(compact(get('prompt').value),compact(firstPrompt));
    assert.match(firstPrompt,lang==='es'?/iniciar sesión/i:/sign in/i);
    assert.match(firstPrompt,lang==='es'?/antes de crear cada cuenta/i:/before creating each account/i);
    for (const v of modes) {
      get('mode').value=v;
      get('mode').onchange();
      const p = get('prompt').value;
      assert(p.includes(lang==='es'?'SKILL.es.md':'SKILL.md') && !p.includes('Perú') && !p.includes('undefined'));
      assert.match(p,lang==='es'?/No envíes candidaturas/i:/Do not submit/i);
      if (v==='demos') assert.match(p,lang==='es'?/sin usar mis datos ni abrir portales/i:/without using my data or visiting job sites/i);
      if (v!=='research') assert.doesNotMatch(p,/iniciar sesión|sign in/i);
    }
    await get('copy').onclick();
    assert(get('prompt').selected);
    get('close').onclick();
    assert(!get('dialog').open);
  }
});
test('Sprint 1 docs keep chat first, the live demo, and draft versus paused copy', async () => {
  const readme = await file('README.md'), spanish = await file('README.es.md');
  assert.match(readme, /\[Start in chat, nothing to install\]/);
  assert.ok(readme.indexOf('Start in chat, nothing to install') < readme.indexOf('See the demo'));
  assert.ok(readme.indexOf('See the demo') < readme.indexOf('Optional local dashboard'));
  assert.match(spanish, /\[Empieza en el chat, sin instalar nada\]/);
  assert.ok(spanish.indexOf('Empieza en el chat, sin instalar nada') < spanish.indexOf('Mira la demo'));
  assert.ok(spanish.indexOf('Mira la demo') < spanish.indexOf('Panel local opcional'));
  for (const body of [readme, spanish, await file('README.en.md')])
    assert.match(body, /https:\/\/andibird\.github\.io\/job-search-relay\//);
  for (const body of [readme, spanish]) assert.match(body, /Job-Search-Relay\.html/);
  assert.match(readme, /npx skills add AndiBird\/job-search-relay/);
  assert.match(readme, /openclaw skills install git:AndiBird\/job-search-relay@main/);
  assert.match(readme, /raw Markdown URL of `SKILL\.md` to Hermes/i);
  assert.match(readme, /https:\/\/raw\.githubusercontent\.com\/AndiBird\/job-search-relay\/main\/SKILL\.md/);
  assert.match(readme, /Hermes installs only `SKILL\.md` as a single file/);
  assert.match(readme, /does not copy `LICENSE`, `NOTICE`, or `SKILL\.es\.md`/);
  assert.doesNotMatch(readme, /hermes skills install/);
  assert.doesNotMatch(readme, /github\.com\/AndiBird\/job-search-relay\/blob\/main\/SKILL\.md\]/);
  assert.doesNotMatch(readme, /docs\/ecosistemas/);
  assert.match(spanish, /npx skills add AndiBird\/job-search-relay/);
  assert.match(spanish, /openclaw skills install git:AndiBird\/job-search-relay@main/);
  assert.match(spanish, /URL raw en Markdown de `SKILL\.es\.md`/i);
  assert.match(spanish, /https:\/\/raw\.githubusercontent\.com\/AndiBird\/job-search-relay\/main\/SKILL\.es\.md/);
  assert.match(spanish, /Hermes instala solo `SKILL\.es\.md` como un único archivo/);
  assert.match(spanish, /No copia `LICENSE`, `NOTICE` ni `SKILL\.md`/);
  assert.doesNotMatch(spanish, /hermes skills install/);
  assert.doesNotMatch(spanish, /github\.com\/AndiBird\/job-search-relay\/blob\/main\/SKILL\.es\.md\]/);
  assert.doesNotMatch(spanish, /docs\/ecosistemas/);
  const panel = await file('docs/panel.en.md'), panelEs = await file('docs/panel.md');
  assert.match(panel, /Your ledger is ready, but the search hasn't started yet/);
  assert.match(panel, /No activity yet\. Ask your assistant to search for jobs with Job Search Relay/);
  assert.match(panel, /Search paused\. Review your criteria before resuming/);
  assert.doesNotMatch(panel, /treats any status other than active as paused/);
  assert.match(panelEs, /Tu registro está listo, pero la búsqueda aún no empieza/);
  assert.match(panelEs, /Todavía no hay actividad\. Pídele a tu asistente que busque empleo con Job Search Relay/);
  assert.match(panelEs, /Búsqueda en pausa\. Revisa los criterios antes de retomar/);
  assert.doesNotMatch(panelEs, /trata como pausa cualquier estado distinto de activo/);
  assert.ok(panel.indexOf('Local folder') < panel.indexOf('Private GitHub (advanced option)'));
  assert.ok(panelEs.indexOf('Carpeta privada local') < panelEs.indexOf('GitHub privado (opción avanzada)'));
  assert.match(await file('AGENTS.md'), /\[README\.es\.md\]\(README\.es\.md\)/);
});
test('no broken relative Markdown links', async () => {
  for (const path of (await readdir(base,{recursive:true})).filter(p => p.endsWith('.md') && !p.startsWith('.git/') && !p.startsWith('node_modules/'))) {
    const body = await file(path);
    for (const [,link] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|#)/.test(link)) continue;
      const dest=resolve(base,dirname(path),link.split('#')[0]);
      assert(dest.startsWith(base));
      await readFile(dest);
    }
  }
});
for (const doc of ['docs/registro.md','docs/registro.en.md'])
test(doc+' has an executable example and the cutoff changes the decision', async () => {
  const root = await mkdtemp(join(tmpdir(),'relay-docs-'));
  try {
    const dir = join(root,'data');
    result('init',dir);
    const examples = Array.from((await file(doc)).matchAll(/```json\n([^]*?)\n```/g),x=>JSON.parse(x[1]));
    const [rules,job] = examples;
    const input = join(root,'job.json');
    await writeFile(input,JSON.stringify(job));
    for (const [cutoff,expected] of [[2000,'shortlist'],[2600,'review'],[3000,'skip']]) {
      rules.compensation.minimum = cutoff;
      await writeFile(join(dir,'criteria/job-search.json'), JSON.stringify(rules));
      assert.equal(result('review',dir,input).decision,expected);
    }
  } finally { await rm(root,{recursive:true,force:true}); }
});

test('published demo does not call itself offline and links to the repository and guide', async () => {
  const html = await file('Job-Search-Relay.html');
  assert.doesNotMatch(html, /Demo sin conexión · Datos ficticios|Offline demo · Fictional data/);
  assert.match(html, /id="repo-link"[^>]*href="https:\/\/github\.com\/AndiBird\/job-search-relay"/);
  assert.match(html, /id="skill-link"[^>]*href="https:\/\/github\.com\/AndiBird\/job-search-relay\/blob\/main\/SKILL\.md"/);
  assert.doesNotMatch(html, /\.note\{display:none\}/);
});
