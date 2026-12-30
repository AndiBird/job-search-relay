const el = id => document.getElementById(id);
const words = {
  start:['Empezar','Start'], sample:['Demo · Datos ficticios','Demo · Sample data'],
  lead:['Seis avisos.','Six listings.'], sub:['Prueba los filtros con datos ficticios. Cuando quieras buscar de verdad, pulsa Empezar y copia el mensaje en tu asistente.','Try the filters with fictional data. When you want a real search, select Start and copy the message into your assistant.'],
  rules:['Criterios','Criteria'], reset:['Restablecer','Reset'], profile:['Analítica de datos o producto. Trabajo remoto desde Perú. Experiencia en SQL y tableros.','Data or product analytics. Remote from Peru. Experience with SQL and dashboards.'],
  floor:['Base bruta mínima al mes','Minimum monthly base, gross'],
  unknown:['Aceptar salario sin publicar','Allow undisclosed pay'], guard:['Excluir guardias obligatorias','Exclude mandatory on-call work'],
  tip:['Prueba con USD 2.600','Try USD 2,600'], tipbody:['La banda de Lumen Sur cruza ese mínimo. Tu agente tendrá que confirmar el salario antes de avanzar.','The range at Lumen Sur crosses that threshold. Your assistant will need to confirm pay first.'],
  decisions:['Decisiones del agente','Assistant decisions'], total:['5 vacantes únicas','5 distinct jobs'], creator:['Creado por','Created by'],
  footer:['Apache-2.0 · Cero envíos','Apache-2.0 · No applications sent'],
  shortlist:['Priorizar','Shortlist'], review:['Verificar','Check'], skip:['Descartar','Skip'], risk:['Riesgo','Risk'],
  hold:['No reenviar','Do not retry'], duplicate:['Duplicada','Duplicate'],
  title:['Empieza con tu asistente','Start with your assistant'], intro:['Copia el mensaje en tu chat habitual. Para buscar vacantes, tu asistente debe poder abrir enlaces y navegar; si no, podrás pegarle ofertas para que las analice. Si no puede leer el enlace, adjunta el archivo SKILL.es.md. Los criterios ficticios se quedan en esta demo.','Paste this into your regular chat. To search for openings, your assistant must be able to open links and browse; otherwise you can paste listings for it to analyze. If it cannot read the link, attach SKILL.md. Sample criteria stay in this demo.'],
  skillfile:['Abrir SKILL.es.md','Open SKILL.md'], repo:['Repositorio en GitHub','Repository on GitHub'],
  mode:['Objetivo inicial','First goal'], demo:['Probar seis avisos ficticios','Try six fictional listings'],
  find:['Encontrar oportunidades','Find opportunities'],draft:['Preparar mi candidatura','Prepare my application'],prompt:['Mensaje para tu agente','Message for your assistant'],
  copy:['Copiar mensaje','Copy message'],copied:['Mensaje copiado','Copied'],manual:['Texto seleccionado. Usa Copiar en tu dispositivo.','Text selected. Use Copy on your device.'],close:['Cerrar','Close'],
  board:['Otra bolsa','Other board'], unsaid:['Salario sin publicar','Pay not listed'],
  more:['Próximo paso','Next step'], month:['al mes','per month'],
  demos:['Haz la demostración con los avisos ficticios. Explica tus decisiones sin usar mis datos ni abrir portales.','Run the fictional listings. Explain your decisions without using my data or visiting job sites.'],
  research:['Encuéntrame trabajo. Pregunta solo lo necesario y empieza a buscar de inmediato. Pídeme permiso una vez para iniciar sesión con mis cuentas existentes y consúltame antes de crear cada cuenta. Tráeme hasta tres vacantes verificadas.', "Find me a job. Ask only what's needed and start searching right away. Ask once for permission to sign in with my existing accounts and ask me before creating each account. Send me up to three verified openings."],
  prepare:['Ayúdame a comparar una oferta con mi CV en privado. Dime qué requisitos puedo demostrar y prepara los cambios para mi revisión. No inventes experiencia.','Compare an opening with my résumé privately. Show evidence and prepare edits for review. Never invent experience.'],
  prefix:['Lee https://github.com/AndiBird/job-search-relay/blob/main/SKILL.es.md','Read https://github.com/AndiBird/job-search-relay/blob/main/SKILL.md'],
  suffix:['No envíes candidaturas, no contactes a nadie ni publiques datos.','Do not submit applications, contact anyone or publish data.']
};
let lang = 0, opened = 0;
const t = id => words[id][lang];
const pick = (a,b) => lang ? b : a;
const fmt = n => n.toLocaleString(lang ? 'en-US' : 'es-CO');
const phrase = count => (lang ? ['None ready.','One priority.','Two priorities.','Three priorities.'] :
 ['Ninguna elegible.','Una prioridad.','Dos prioridades.','Tres prioridades.'])[count];

function explanation(j, decision, reasons) {
  const salary = j.vacancy_details.salary_posted;
  if (decision === 'duplicate') return [
    pick('La bolsa enlaza a la misma requisición L-41 de Lumen Sur.','The board links to the same Lumen Sur requisition, L-41.'),
    pick('Conservar una sola ficha con el enlace oficial.','Keep just one record with the official link.')];
  if (decision === 'hold') return [
    pick('Otro agente perdió la conexión tras pulsar Enviar. No hay acuse.','Another assistant lost the connection after clicking Submit. There is no receipt.'),
    pick('Comprobar el portal o el correo autorizado sin repetir la solicitud.','Check the portal or authorized inbox without resubmitting.')];
  if (decision === 'risk') return [
    pick('El supuesto reclutador pide un pago para acceder a la entrevista.','The purported recruiter asks for money to arrange an interview.'),
    pick('Detener el proceso y verificar la identidad por un canal oficial.','Stop and check identity through an official channel.')];
  if (reasons.includes('oncall')) return [
    pick('El anuncio exige guardias. El salario no compensa una condición excluyente.','On-call work is mandatory. Pay cannot override a hard exclusion.'),
    pick('Excluir esta vacante de la selección.','Remove this opening from consideration.')];
  if (decision === 'skip') return [
    pick('Incluso el máximo está por debajo de tu mínimo.','Even the top of the range falls below the minimum.'),
    pick('Archivar el motivo del descarte.','Record the reason for skipping.')];
  if (decision === 'review') return [
    salary ? pick('Parte del rango queda por debajo del mínimo.','Part of the range falls below the minimum.') :
      pick('El anuncio no incluye el salario.','Pay is missing from the listing.'),
    pick('Verificar la base bruta mensual antes de proponer el envío.','Confirm the monthly gross base before suggesting an application.')];
  return [pick('Admite trabajo remoto desde Perú. El proyecto de inventario demuestra SQL y tableros.', 'Remote work from Peru is allowed. The inventory project demonstrates SQL and dashboards.') +
    (j.job_id === 'L-41' ? pick(' Ofrece mentoría semanal.',' There is weekly mentoring.') : ''),
    salary ? pick('Preparar un borrador con ese proyecto y confirmar el tipo de contrato.','Draft with that project and check the contract type.') :
      pick('Incluir en la selección y señalar el salario pendiente.','Shortlist it and flag the undisclosed pay.')];
}
function block(tag, cls, content) {
  const n = document.createElement(tag);
  n.className = cls;
  if (content !== undefined) n.textContent = content;
  return n;
}
function render() {
  const c = structuredClone(criteria);
  c.compensation.minimum = Number(el('floor').value);
  c.compensation.unknown = el('unknown').checked ? 'allow' : 'review';
  if (!el('guard').checked) c.exclude_if = {};
  el('money').textContent = 'USD ' + fmt(c.compensation.minimum);
  const results = triage(c,jobs,previous);
  el('headline').textContent = phrase(results.filter(r => r.decision === 'shortlist').length);
  el('rows').replaceChildren();
  results.forEach(({job:j, decision, reasons}, i) => {
    const b = block('button','row');
    b.id = 'btn'+i;
    b.setAttribute('aria-expanded',String(opened === i));
    b.setAttribute('aria-controls','more'+i);
    const name = j.company.split(' ').map(w => w[0]).join('');
    const logo = block('span','initials i'+i,name);
    logo.setAttribute('aria-hidden','true');
    const summary = block('span','summary');
    const pay = j.vacancy_details.salary_posted;
    const title = lang ? (j.role.endsWith('producto') ? 'Product analyst' : 'Data analyst') : j.role;
    const salary = pay ? 'USD '+fmt(pay.min)+'–'+fmt(pay.max)+' '+t('month') : t('unsaid');
    summary.append(block('strong','',j.company),block('span','identifier',j.job_id),
      block('small','',title+' · '+ (i===1 ? t('board') : salary)));
    const symbol = block('span','symbol',opened === i ? '−' : '+');
    symbol.setAttribute('aria-hidden','true');
    b.append(logo,summary,block('span','status '+decision,t(decision)),symbol);
    const desc = block('div','explain');
    desc.hidden = opened !== i;
    desc.id = 'more'+i;
    const [why, step] = explanation(j, decision, reasons);
    const next = block('p','');
    next.append(block('b','',t('more')+' · '),step);
    desc.append(block('p','',why),next);
    el('rows').append(b,desc);
    b.addEventListener('click',() => {
      opened = opened === i ? -1 : i;
      render();
      el('btn'+i).focus({preventScroll:true});
    });
  });
}
function promptText() {
  el('prompt').value = [t('prefix'),t(el('mode').value),t('suffix')].join('\n');
  el('copied').textContent = '';
}
function language(n) {
  lang = n;
  document.documentElement.lang = n ? 'en' : 'es';
  document.querySelectorAll('[data-t]').forEach(node=>{node.textContent=t(node.dataset.t);});
  for (const id of ['es','en']) el(id).setAttribute('aria-pressed',String(id===document.documentElement.lang));
  el('close').setAttribute('aria-label',t('close'));
  el('skill-link').href = 'https://github.com/AndiBird/job-search-relay/blob/main/' + pick('SKILL.es.md','SKILL.md');
  promptText();
  render();
}
el('es').onclick = () => language(0);
el('en').onclick = () => language(1);
el('reset').onclick = () => {
  el('floor').value = '2000';
  el('guard').checked = true;
  el('unknown').checked = false;
  opened = 0;
  render();
};
for (const id of ['floor','unknown','guard']) el(id).oninput = render;
el('start').onclick = () => {promptText();el('dialog').showModal();};
el('close').onclick = () => el('dialog').close();
el('mode').onchange = promptText;
el('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(el('prompt').value); el('copied').textContent = t('copied'); }
  catch { el('prompt').select(); el('copied').textContent = t('manual'); }
};
language(detectLanguage(navigator.languages, navigator.language) === 'es' ? 0 : 1);
