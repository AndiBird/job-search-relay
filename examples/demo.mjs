// Fictional event. Domains under .example are never contacted.
export const criteria = {
  schema_version: 1, status: 'active', updated_at: '2026-06-01T12:00:00Z', timezone: 'America/Lima',
  target_roles: ['Analista de datos', 'Analista de producto'], locations: ['Remoto desde Perú'],
  required: {
    role: 'Analítica de datos o producto', location: 'Admite trabajo remoto desde Perú',
    skills: 'SQL y tableros demostrables'
  },
  exclude_if: { oncall: 'Guardias obligatorias' },
  prefer: { mentoring: 'Hay mentoría' },
  compensation: { currency: 'USD', period: 'month', basis: 'gross_base', minimum: 2000, inclusive: true, unknown: 'review' },
  official_cv: ['base-es-v1'], private_search: true, report_limit: 3
};
export const jobs = [
  ['Lumen Sur', 'Analista de producto', 'L-41', 2400, 2800, 'Empresa'],
  ['Lumen Sur', 'Analista de producto', 'L-41', 2400, 2800, 'Bolsa'],
  ['Río Nube', 'Analista de datos', 'R-12', null, null, 'Empresa'],
  ['Taller Cobre', 'Analista de datos', 'T-28', 2900, 3300, 'Empresa'],
  ['Marea Azul', 'Analista de producto', 'M-05', 2600, 3100, 'Empresa'],
  ['Papel Norte', 'Analista de datos', 'P-61', 3000, 3600, 'Bolsa']
].map(([company, role, job_id, min, max, source], index) => ({
  company, role, job_id, source, location: 'Remoto · Perú', ats: 'example',
  url: 'https://jobs.example/' + job_id + (index === 1 ? '?utm_source=board' : ''),
  verified: index !== 5, flags: index === 5 ? ['Solicita un pago para continuar'] : [],
  evidence: {
    role: { value: 'yes', proof: role },
    location: { value: 'yes', proof: 'Remoto desde Perú' },
    skills: { value: 'yes', proof: 'Anuncio y CV base-es-v1, proyecto de tableros en SQL' },
    oncall: index === 3 ? { value: 'yes', proof: 'Guardias obligatorias' } : { value: 'unknown' },
    mentoring: index < 2 ? { value: 'yes', proof: 'Mentoría semanal' } : { value: 'unknown' }
  },
  vacancy_details: {
    modality: 'Remoto desde Perú', work_schedule: 'Tiempo completo', contract_type: null, seniority: null,
    salary_posted: min === null ? null : { min, max, currency: 'USD', period: 'month', basis: 'gross_base', proof: 'Banda del anuncio' },
    company_summary: 'Empresa ficticia de análisis de inventario',
    role_summary: 'Medir el uso del producto y explicar cambios en los indicadores',
    key_requirements: ['SQL','Tableros'], fit_notes: 'El proyecto de inventario respalda SQL y tableros. Validar el equipo.',
    cv_used: 'base-es-v1', cv_sent_archive: null, no_attachment_reason: 'Simulación sin archivo'
  }
}));
export const previous = [{
  ...jobs[4], owner_agent: 'Agent 1', status: 'uncertain', run_id: 'sample-1',
  reserved_at: '2026-06-02T12:00:00Z', submitted_on: null, updated_at: '2026-06-02T12:01:00Z',
  note: 'Se cortó la conexión después del clic. Verificar acuse antes de actuar.'
}];
