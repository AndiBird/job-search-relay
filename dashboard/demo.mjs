// In-memory examples only. No client for GitHub, mail, job boards or agent APIs.
export function demoSource(clock=Date.now) {
  const start=clock(), date=seconds=>new Date(start+seconds*1000).toISOString();
  const names=['Vera','Atlas'];
  const registry={agents:names.map(name=>({id:name.toLowerCase(),owner_agent:name,status:'active'}))};
  const schedules=Object.fromEntries(registry.agents.map((a,i)=>[a.id,{timezone:'America/Bogota',routines:[
    {name:'Demo',from:'2020-01-01',through:null,type:i?'email':'portal',status:'active',days:[1,2,3,4,5,6,7],local_time:i?'15:30':'09:00'}]}]));
  const card=(n,company,role,decision,reason,t,source='Portal directo')=>({
    id:'v'+n,at:date(t),company,role,reason,decision,location:'Latinoamérica',
    url:'https://jobs.example/'+n,ats:'demo',job_id:'R'+n,source,
    vacancy_details:{modality:'Remoto',contract_type:'Indefinido',work_schedule:'Tiempo completo',
      key_requirements:['SQL','Análisis de datos','Visualización'],salary_posted:'USD 2.800 – 3.400 / mes'}
  });
  const fixed=[
    card(1,'Lumen Sur','Analista de datos','shortlist','Experiencia en SQL y visualización. Modalidad remota confirmada.',-172800),
    card(2,'Mar Azul','Analista de producto','shortlist','Acepta candidatos de toda Latinoamérica.',-84200,'Bolsa regional'),
    card(3,'Brisa Lab','Especialista en datos','shortlist','El salario supera tu mínimo y cumples los requisitos.',-5400),
    card(4,'Marea Labs','Analista de negocio','review','Falta confirmar el tipo de contrato.',-420,'Bolsa regional'),
    card(5,'Ámbar Sur','Analista de operaciones','skip','Cumples los demás requisitos. Falta acreditar Python.',-290),
    card(6,'Prisma Luz','Analista de datos','skip','Exige tres días presenciales. Buscas trabajo remoto.',-160,'Bolsa regional'),
    card(7,'Nube Norte','Analista de producto','skip','El máximo es USD 1.800 al mes. Tu mínimo es USD 2.400.',-44)
  ];
  fixed[5].vacancy_details.modality='Híbrido';
  fixed[6].vacancy_details.salary_posted='USD 1.500 – 1.800 / mes';
  fixed[3].vacancy_details.contract_type=null;
  fixed[4].vacancy_details.key_requirements=['SQL','Python'];
  const filter=(id,criterion,outcome,proof)=>({id:'v'+id,filters:[{criterion,outcome,proof}]});
  const near=(id,reason,extra=[])=>({
    ...filter(id,'skills','excluded',reason),
    near_match:{met:[{name:'SQL',proof:'Proyecto de inventario en el CV aprobado.'}],
      missing_required:[{name:'Python',proof:'La sección de requisitos exige Python. El perfil no lo acredita.'},...extra],
      optional:['Tableau']}
  });
  const changes=[
    ['searching','Buscando vacantes remotas en tecnología.'],
    ['evaluating','Validando el salario y los requisitos.'],
    ['preparing','Preparando una selección para tu revisión.'],
    ['searching','Revisando las páginas de empleo de las empresas.'],
    ['evaluating','Comparando horarios y modalidades de trabajo.'],
    ['closing','Consolidando los hallazgos de esta búsqueda.']
  ];
  return {kind:'demo',async read(){
    const n=Math.min(6,Math.floor((clock()-start)/4000));
    const rows=[...fixed];
    const assessments=[filter(4,'contract','unreported',rows[3].reason),near(5,rows[4].reason),
      filter(6,'modality','excluded',rows[5].reason),filter(7,'salary','excluded',rows[6].reason)];
    if(n>=1) {
      const job=card(8,'Órbita Sur','Analista de producto','skip','Buen encaje en SQL y producto. Faltan pruebas de Python y dbt.',4);
      job.vacancy_details.key_requirements=['SQL','Python','dbt'];
      rows.push(job);
      assessments.push(near(8,job.reason,[{name:'dbt',proof:'El anuncio exige dbt en producción. Falta evidencia.'}]));
    }
    if(n>=4) {
      rows.push(card(9,'Senda Uno','Analista de datos','review','Falta confirmar si acepta trabajo desde tu país.',16));
      assessments.push(filter(9,'location','pending',rows.at(-1).reason));
    }
    const entries=rows.slice(0,3).map((x,i)=>{
      const status=['interview','under_review','submitted'][i], submitted_on=date([-170000,-82000,-5300][i]);
      const updated_at=i===0?date(-105):i===1?date(-780):submitted_on;
      return {...x,status,owner_agent:names[i%2],updated_at,submitted_on,reserved_at:date([-171000,-83600,-5390][i]),
        receipt:'demo-receipt-'+i,
        history:i===0?[{to:'under_review',at:date(-67000)},{from:'under_review',to:status,at:updated_at,
          evidence:'demo-round-1',advance:{verified:true,kind:'virtual_interview',source:'portal',summary:'Entrevista técnica sobre SQL.'}}]:[],
        vacancy_details:{...x.vacancy_details,cv_used:'CV · Análisis de datos (ES)',cv_sent_archive:{private_verified:true,filename:'CV-datos-ES.pdf'}}};
    });
    const h={schema_version:1,agent_id:'vera',run_id:'demo-1'};
    const old={...h,agent_id:'atlas',run_id:'demo-0'};
    const done=n===6;
    const runs=[{...h,kind:'portal',status:done?'finished':'running',stage:done?'finished':changes[n][0],
      started_at:date(-480),updated_at:date(4*n)},{...old,kind:'portal',status:'finished',stage:'finished',
      started_at:date(-173000),updated_at:date(-510)}];
    const events=changes.slice(0,n+1).map(([stage,text],i)=>({id:'e'+i,stage,text,at:date(i*4)}));
    if(done)events.push({id:'end',at:date(24),stage:'finished',text:'Búsqueda finalizada. Dos vacantes necesitan tu revisión.'});
    return {criteria:{timezone:'America/Bogota',status:'active'},registry,schedules,
      lock:done?{status:'idle'}:{status:'active',run_id:h.run_id,owner_agent:'Vera',updated_at:date(4*n)},entries,
      journal:{runs,activity:[{...h,events}],vacancies:[{...h,items:rows.slice(3)},{...old,items:rows.slice(0,3)}],
        assessments:[{...h,items:assessments}],invalid:0}};
  }};
}
