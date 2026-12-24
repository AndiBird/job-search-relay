// UI text only. The keys in a ledger always keep their protocol spelling.
const words = {
  tabs: [['Overview','Jobs','Applications','Performance','Runs','Insights'], ['Resumen','Vacantes','Postulaciones','Rendimiento','Ejecuciones','Análisis']],
  range: ['Decision dates','Fechas de decisión'],
  from: ['From','Desde'], to: ['Through','Hasta'], reset: ['Clear dates','Borrar fechas'],
  invalidDates: ['Check the order of the dates.','Revisa el orden de las fechas.'],
  coverage: ['Classified jobs','Vacantes clasificadas'],
  unclassified: ['Unclassified decisions','Decisiones sin clasificar'],
  unidentified: ['Without a reliable ID or link','Sin ID o enlace fiable'],
  definition: ['Last assessment per job in this period. A job can count toward several filters. Open a row to see the evidence.',
    'Última evaluación por vacante del período. Una vacante puede contar en varios filtros. Abre una fila para ver las pruebas.'],
  diagnostic: ['What limits my search?','¿Qué limita mi búsqueda?'],
  excluded: ['Definitive exclusions','Descartes definitivos'],
  unreported: ['Not listed','Sin informar'], pending: ['To verify','Por verificar'],
  radar: ['Skills in demand','Radar de competencias'],
  radarHint: ['Distinct near matches requiring each undocumented skill.','Vacantes afines distintas que exigieron cada competencia sin acreditar.'],
  near: ['Near matches','Vacantes afines'],
  met: ['Documented skills','Competencias acreditadas'],
  gaps: ['Required and undocumented','Obligatorias sin acreditar'],
  optional: ['Preferred','Deseables'],
  confirmed: ['Confirmed step','Avance confirmado'],
  prep: ['Ask your agent to prepare with the original job description and the exact résumé sent.','Pide a tu agente que prepare contigo esta etapa usando la descripción original y el CV exacto enviado.'],
  names: [['Found','Skipped','Needs review','Submitted','Interviews','Offers'], ['Encontradas','Descartadas','Por revisar','Enviadas','Entrevistas','Ofertas']],
  language: ['Language','Idioma'],
  missing: ['No record','Sin registro'],
  staleHint: ['Check the last update before stepping in.','Comprueba la última señal antes de intervenir.'],
  owns: ['Has the job board reserved.','Tiene el turno del portal.'],
  checking: ['Checking for updates.','Revisando novedades.'],
  idleHint: ['No task in progress.','Sin actividad en curso.'],
  last: ['Last update','Último registro'],
  next: ['Next shift','Próximo turno'],
  email: ['Email','Correo'],
  portal: ['Job board','Portal'],
  unscheduled: ['No shift scheduled','Sin turno programado'],
  recent: ['Recent activity','Actividad reciente'],
  more: ['Show more activity','Ver más actividad'],
  empty: ['No records in this view.','Sin registros para esta vista.'],
  search: ['Search','Buscar'],
  placeholder: ['Search company, role or reason','Buscar empresa, cargo o motivo'],
  status: ['Status','Estado'],
  allStatuses: ['All statuses','Todos los estados'],
  followUp: ['Follow-up','Seguimiento'],
  legacy: ['Historical','Histórico'],
  pay: ['Posted pay','Salario publicado'],
  unknown: ['Not listed','Sin información'],
  modality: ['Work location','Modalidad'],
  schedule: ['Hours','Jornada'],
  contract: ['Contract','Contrato'],
  level: ['Level','Nivel'],
  requirements: ['Requirements','Requisitos'],
  company: ['Company','Empresa'],
  role: ['Responsibilities','Funciones'],
  fit: ['Profile fit','Perfil'],
  source: ['Source','Fuente'],
  ref: ['Reference','Referencia'],
  resume: ['Résumé used','CV utilizado'],
  archive: ['Private copy','Copia privada'],
  detail: ['Job details','Detalle de la vacante'],
  close: ['Close','Cerrar'],
  why: ['Why it was skipped','Motivo del descarte'],
  assessment: ['Assessment','Evaluación'],
  history: ['Application history','Historial de postulación'],
  legacyHint: ['Some fields may be missing from this historical record.','Registro histórico. Algunos datos pueden estar incompletos.'],
  open: ['Open listing','Abrir la vacante'],
  decisions: ['Recorded decisions','Decisiones registradas'],
  noSource: ['Unknown source','Sin fuente'],
  byAgent: ['Results by agent','Resultados por agente'],
  agent: ['Agent','Agente'],
  conversion: ['All-time interview rate','Conversión histórica'],
  formula: ['Interview rate = applications that reached an interview ÷ confirmed submissions. A dash means there are no confirmed submissions yet.','Conversión histórica = postulaciones que llegaron a entrevista ÷ envíos confirmados. Un guion indica que aún no hay envíos.'],
  sources: ['Sources · all time','Fuentes · histórico'],
  auth: ['Open the full private link from your terminal.','Abre el enlace privado completo desde la terminal.'],
  denied: ['Access blocked. Check the private repository, its ID, permissions and file formats.','Lectura bloqueada. Verifica que el registro sea privado, su ID, los permisos y el formato de los archivos.'],
  unavailable: ['Could not read the ledger. Check the source. Retrying automatically.','Lectura interrumpida. Comprueba el registro. Se reintentará automáticamente.'],
  offline: ['Connection lost. Check that the dashboard is still running on your computer.','Conexión interrumpida. Comprueba que el panel siga abierto en tu equipo.'],
  disconnected: ['Offline','Sin conexión'],
  connected: ['Connected','Conectado'],
  connecting: ['Connecting','Conectando'],
  previous: ['Showing the last successful update.','Mostrando la última lectura.'],
  title: ['My job search','Mi búsqueda'],
  demo: ['Sample data','Datos ficticios'],
  local: ['Local folder','Carpeta local'],
  github: ['Private GitHub','GitHub privado'],
  allAgents: ['All agents','Todos los agentes'],
  today: ['Today','Hoy'],
  total: ['All time','Total'],
  pause: ['Search paused. Review your criteria before resuming.','Búsqueda en pausa. Revisa los criterios antes de retomar.'],
  invalid: ['Incomplete activity records omitted','Registros de actividad incompletos omitidos'],
  check: ['Check reservations and unconfirmed submissions before retrying.','Revisa las reservas y los envíos sin confirmar antes de reintentar.'],
  view: ['View applications','Ver postulaciones'],
  stats: ['Key figures','Indicadores'],
  agents: ['My agents','Mis agentes'],
  recorded: ['recorded','registrados'],
  start: ['Start','Inicio'],
  signal: ['Last signal','Última señal'],
  footer: ['Read-only · Today and All time change the counts. History always shows all dates.','Solo lectura · Hoy y Total cambian los indicadores. El historial conserva todas las fechas.']
};
const labels = {
  skills: ['Skills','Competencias'], salary: ['Pay','Salario'], modality: ['Work arrangement','Modalidad'],
  location: ['Location','Ubicación'], contract: ['Contract type','Tipo de contrato'], experience: ['Experience','Experiencia'],
  role: ['Role','Cargo'], schedule: ['Schedule','Jornada'], language: ['Language','Idioma'],
  education: ['Education','Formación'], seniority: ['Seniority','Nivel'], other: ['Other','Otro'],
  next_stage: ['Next stage','Siguiente filtro'], virtual_interview: ['Virtual interview','Entrevista virtual'],
  onsite_interview: ['In-person interview','Entrevista presencial'],
  found: ['Found','Encontrada'], shortlist: ['Shortlisted','Preseleccionada'], skip: ['Skipped','Descartada'],
  review: ['Needs review','Por revisar'], hold: ['On hold','En espera'], risk: ['Risk','Riesgo'],
  duplicate: ['Duplicate','Duplicada'], submitted: ['Submitted','Enviada'], reserved: ['Reserved','Reservada'],
  uncertain: ['Unconfirmed','Sin confirmar'], not_submitted: ['Not submitted','Sin envío'],
  under_review: ['Under review','En revisión'], interview: ['Interview','Entrevista'], offer: ['Offer','Oferta'],
  rejected: ['Rejected','Rechazada'], withdrawn: ['Withdrawn','Retirada'], searching: ['Searching','Buscando'],
  evaluating: ['Evaluating','Evaluando'], preparing: ['Preparing','Preparando'], submitting: ['Applying','Postulando'],
  starting: ['Starting','Iniciando'], following: ['Following up','Seguimiento'], closing: ['Wrapping up','Cerrando'],
  waiting: ['Waiting','En espera'], finished: ['Finished','Finalizada'], failed: ['Failed','Con error'],
  locked: ['Portal in use','Portal ocupado'], stale: ['No recent signal','Sin señal reciente'],
  idle: ['Available','Disponible'], inactive: ['Inactive','Inactivo'], pending: ['Pending','Pendiente'], paused: ['Paused','Pausado'],
  hour: ['per hour','por hora'], day: ['per day','al día'], week: ['per week','por semana'],
  month: ['per month','al mes'], year: ['per year','al año'], gross_base: ['gross base','base bruta'],
  net_base: ['net base','base neta'], total: ['total','total']
};

function makeLocale(lang) {
  const i=lang==='es'?1:0, locale=i?'es-CO':'en-US';
  const t=Object.fromEntries(Object.entries(words).map(([key,pair])=>[key,pair[i]]));
  const label=key=>Object.hasOwn(labels,key)?labels[key][i]:key;
  function time(value,tz,format='full') {
    if(!value || isNaN(Date.parse(value)))return t.missing;
    const date=new Date(value);
    // A calendar date is not an instant; never shift it into the previous day.
    if(value.length===10)return date.toLocaleDateString(locale,{timeZone:'UTC',dateStyle:'medium'});
    return date.toLocaleString(locale,{timeZone:tz,hour:'2-digit',minute:'2-digit',
      ...(format==='clock'?{second:'2-digit'}:{month:'short',day:'numeric',...(format==='year'?{year:'numeric'}:{})})});
  }
  function pay(p) {
    if(!p || typeof p==='string')return p || t.unknown;
    const range=p.min.toLocaleString(locale)+' – '+p.max.toLocaleString(locale);
    return [p.currency,range,label(p.period),label(p.basis)].filter(Boolean).join(' ');
  }
  const rate=m=>m.conversion===null?'—':m.conversion.toLocaleString(locale)+' %';
  return {t,lang,label,time,pay,rate};
}
export const locales={en:makeLocale('en'),es:makeLocale('es')};
