// Only the built-in fictional scenario has a second set of copy.
// Never translate, send or normalize text from a user's ledger.
const samples = new Map([
  ['Portal directo','Company careers page'], ['Bolsa regional','Regional job board'],
  ['Latinoamérica','Latin America'], ['Remoto','Remote'], ['Híbrido','Hybrid'],
  ['Indefinido','Permanent'], ['Tiempo completo','Full time'],
  ['Análisis de datos','Data analysis'], ['Visualización','Visualization'],
  ['USD 2.800 – 3.400 / mes','USD 2,800 – 3,400 per month'],
  ['USD 1.500 – 1.800 / mes','USD 1,500 – 1,800 per month'],
  ['Analista de datos','Data Analyst'], ['Analista de producto','Product Analyst'],
  ['Especialista en datos','Data Specialist'], ['Analista de negocio','Business Analyst'],
  ['Analista de operaciones','Operations Analyst'],
  ['Experiencia en SQL y visualización. Modalidad remota confirmada.','You have SQL and data visualization experience. Remote work is confirmed.'],
  ['Acepta candidatos de toda Latinoamérica.','Open to candidates across Latin America.'],
  ['El salario supera tu mínimo y cumples los requisitos.','The pay exceeds your minimum and you meet the requirements.'],
  ['Falta confirmar el tipo de contrato.','The contract type still needs confirmation.'],
  ['Cumples los demás requisitos. Falta acreditar Python.','You meet the other requirements. Python is undocumented.'],
  ['Proyecto de inventario en el CV aprobado.','Inventory project in the approved résumé.'],
  ['La sección de requisitos exige Python. El perfil no lo acredita.','The listing requires Python. It is undocumented in the profile.'],
  ['El anuncio exige dbt en producción. Falta evidencia.','The listing requires production experience with dbt. Evidence is missing.'],
  ['Exige tres días presenciales. Buscas trabajo remoto.','Requires three days on site. You want a remote job.'],
  ['El máximo es USD 1.800 al mes. Tu mínimo es USD 2.400.','The job pays up to $1,800 a month. Your minimum is $2,400.'],
  ['Buscando vacantes remotas en tecnología.','Searching for remote jobs in tech.'],
  ['Validando el salario y los requisitos.','Checking pay and requirements.'],
  ['Preparando una selección para tu revisión.','Preparing a shortlist for you to review.'],
  ['Revisando las páginas de empleo de las empresas.','Checking company careers pages.'],
  ['Comparando horarios y modalidades de trabajo.','Comparing working hours and remote options.'],
  ['Consolidando los hallazgos de esta búsqueda.','Putting the search results together.'],
  ['Buen encaje en SQL y producto. Faltan pruebas de Python y dbt.','Strong SQL and product fit. Python and dbt are undocumented.'],
  ['Falta confirmar si acepta trabajo desde tu país.','The employer has yet to confirm whether you can work from your country.'],
  ['CV · Análisis de datos (ES)','Résumé · Data analysis (EN)'], ['CV-datos-ES.pdf','Resume-data-EN.pdf'],
  ['Búsqueda finalizada. Dos vacantes necesitan tu revisión.','Search complete. Two jobs need your review.']
]);

function english(value) {
  if (Array.isArray(value)) return value.map(english);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,english(item)]));
  }
  return samples.get(value) ?? value;
}

export function displayData(data, source, lang) {
  return source==='demo' && lang==='en' ? english(data) : data;
}
