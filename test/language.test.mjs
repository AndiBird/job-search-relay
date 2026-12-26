import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {detectLanguage} from '../src/language.mjs';
import {statuses} from '../src/core.mjs';
import {decisions,progressFiles} from '../src/journal.mjs';
import {demoSource} from '../dashboard/demo.mjs';
import {displayData} from '../dashboard/demo-language.mjs';
import {locales} from '../dashboard/i18n.mjs';
import {project} from '../dashboard/model.mjs';

test('browser preferences use the first supported regional language, with English fallback',()=>{
  assert.equal(detectLanguage(['fr-FR','es-CO','en'],'en-US'),'es');
  assert.equal(detectLanguage(['en-GB','es-419'],'es'),'en');
  assert.equal(detectLanguage(['ES_mx']),'es');
  assert.equal(detectLanguage(undefined,'es-ES'),'es');
  assert.equal(detectLanguage(['pt','it','et']),'en');
  assert.equal(detectLanguage(),'en');
});

test('both dashboards cover every status, calendar dates and structured pay',()=>{
  const pay={min:2400,max:3300,currency:'USD',period:'month',basis:'gross_base'};
  for(const {t,label,time,pay:format} of Object.values(locales)){
    for(const x of Object.values(t))assert.ok(x && (!Array.isArray(x)||x.every(Boolean)));
    for(const key of [...statuses,...decisions,'starting','searching','evaluating','preparing',
      'submitting','following','closing','waiting','finished','failed','stale','paused','idle','locked']){
      assert.ok(label(key) && label(key)!==key,key);
    }
    assert.equal(time('2026-05-17','America/Bogota'),time('2026-05-17','Asia/Tokyo'));
    assert.match(time('2026-05-17','America/Bogota'),/17/);
    assert.equal(time(null),t.missing);
    assert.equal(format('Private wording'),'Private wording');
  }
  assert.equal(locales.en.pay(pay),'USD 2,400 – 3,300 per month gross base');
  assert.equal(locales.es.pay(pay),'USD 2.400 – 3.300 al mes base bruta');
  assert.equal(locales.es.rate({conversion:16.7}),'16,7 %');
  assert.equal(locales.en.t.draft,"Your ledger is ready, but the search hasn't started yet. When your assistant records the first search, you'll see activity here.");
  assert.equal(locales.es.t.draft,'Tu registro está listo, pero la búsqueda aún no empieza. Cuando tu asistente registre la primera búsqueda, verás aquí la actividad.');
  assert.equal(locales.en.t.blank,'No activity yet. Ask your assistant to search for jobs with Job Search Relay; what it records will appear here.');
  assert.equal(locales.es.t.blank,'Todavía no hay actividad. Pídele a tu asistente que busque empleo con Job Search Relay; lo que registre aparecerá aquí.');
});

test('sample language changes never touch private data, identities, decisions or totals',async()=>{
  let now=Date.parse('2026-05-01T12:00:00Z');
  const source=demoSource(()=>now);
  for(let stage=0;stage<=6;stage++,now+=4000){
    const data=project(await source.read(),now), original=structuredClone(data);
    for(const kind of ['local','github',undefined]){
      assert.equal(displayData(data,kind,'en'),data);
      assert.equal(displayData(data,kind,'es'),data);
    }
    assert.equal(displayData(data,'demo','es'),data);
    const en=displayData(data,'demo','en');
    assert.deepEqual(data,original);
    assert.deepEqual(en.totals,data.totals);
    assert.deepEqual(en.runs,data.runs);
    assert.deepEqual(en.vacancies.map(v=>[v.key,v.status]),data.vacancies.map(v=>[v.key,v.status]));
    for(const [i,v] of en.vacancies.entries()){
      assert.notEqual(v.role,data.vacancies[i].role);
      assert.notEqual(v.reason,data.vacancies[i].reason);
      assert.equal(v.location,'Latin America');
    }
    for(const [i,v] of en.stream.entries()){
      if(v.text)assert.notEqual(v.text,data.stream[i].text);
    }
    assert.match(en.vacancies.find(v=>v.company==='Nube Norte').reason,/\$1,800/);
    if(stage===6)assert.ok(en.stream.some(v=>v.text?.startsWith('Search complete.')));
  }
});

test('examples in both activity guides follow the same ledger schema',async()=>{
  for (const doc of ['actividad.md','actividad.en.md']) {
    const body=await readFile(new URL('../docs/'+doc,import.meta.url),'utf8');
    const [run,activity,vacancies,extra,assessments]=Array.from(body.matchAll(/```json\n([^]*?)\n```/g),x=>JSON.parse(x[1]));
    const files=progressFiles({run,events:activity.events,items:vacancies.items});
    assert.deepEqual(files,{'runs/r-01.json':run,'activity/r-01.json':activity,'vacancies/r-01.json':vacancies});
    const extended=progressFiles({run,items:[...vacancies.items,extra],assessments:assessments.items});
    assert.deepEqual(extended['assessments/r-01.json'],assessments);
  }
});
