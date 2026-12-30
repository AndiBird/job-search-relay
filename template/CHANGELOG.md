# Private changelog · Historial privado

## 1.5.0 · 2026-12-30

- Application `history` events may include an optional `actor`. Records without it stay valid. No migration, new permissions or schedule changes.
- A ledger in `draft` shows that the search has not started yet. A `paused` ledger still shows **Search paused**.
- The project is licensed under Apache-2.0 from this version on.

### Español

- Los eventos de `history` pueden incluir `actor` opcional. Los registros sin él siguen siendo válidos. Sin migración, permisos nuevos ni cambios de horario.
- Un registro en `draft` indica que la búsqueda aún no empieza. Un registro en `paused` sigue mostrando **Búsqueda en pausa**.
- Desde esta versión el proyecto usa la licencia Apache-2.0.

## 1.4.0 · 2026-12-25

- Share the repository link to start a real job search. The assistant asks only for missing essentials and starts once it knows the role and location. The fictional demo is available on request.
- One permission can cover sign-in with existing accounts on relevant job sites. The assistant asks before creating each account and keeps checking other sources while waiting.
- The English and Spanish guides, project page and offline prompts follow the same flow. Review the guides before adopting them in an existing ledger. No data migration, new permissions, schedule changes or automatic applications.

### Español

- Comparte el enlace del repositorio para buscar trabajo. El agente pregunta solo lo que falta y empieza en cuanto conoce el cargo y la ubicación. La demo ficticia queda disponible a petición.
- Una autorización puede cubrir el inicio de sesión con cuentas existentes en los portales pertinentes. El agente pide permiso antes de crear cada cuenta y sigue buscando en otras fuentes mientras espera.
- Las guías, la portada y los mensajes de la demo sin conexión comparten el mismo flujo en inglés y español. Revisa las guías antes de adoptarlas en un registro existente. Se conservan datos, permisos y horarios. No se activan envíos automáticos.

## 1.3.1 · 2026-12-24

- Read older listing paths with trailing slashes in memory. Reviewed filter labels can reference an existing reason without altering the original record.
- El lector admite rutas antiguas con barra final sin cambiar los archivos. Las etiquetas revisadas de filtros pueden referirse al motivo original sin duplicarlo ni reconstruir el historial.

## 1.3.0 · 2026-12-24

- Find near matches, recurring mandatory skills and the most limiting filters in **Insights** or with a private agent query. Counts use distinct jobs and separate missing information from exclusions.
- Agents offer preparation after verified progress, using the original listing and the exact résumé sent.
- Optional linked assessments preserve the v1.1 journal. Upgrade guides and code together. No history rewrite, new permissions, unsolicited reports or schedule changes.

### Español

- Consulta vacantes afines, competencias obligatorias recurrentes y filtros por período en **Análisis** o mediante un agente. El recuento distingue vacantes únicas, descartes y datos pendientes o ausentes.
- Los agentes ofrecen preparación tras un avance verificado, con el anuncio y el CV exacto enviado.
- Las evaluaciones vinculadas conservan la bitácora v1.1. Actualiza las guías y el código juntos. Se mantienen historial, permisos, silencio y horarios.

## 1.2.0 · 2026-12-23

- English is the default on GitHub, with a visible Spanish link, bilingual agent and setup guides and a public beta feedback form.
- The dashboard and offline demo detect browser preferences and support manual language switching. Pico appears on the project page and the local dashboard.
- The v1.1 ledger format, private records, permissions and schedules remain unchanged. Existing ledgers need no migration.

### Español

- Portada en inglés con enlace destacado al español, guías en ambos idiomas y formulario público para comentarios de la beta.
- El panel y la demo detectan el idioma del navegador y permiten cambiarlo. Pico acompaña la portada y el panel local.
- Se conserva el formato de datos v1.1. Los registros existentes, permisos y horarios no requieren migración.

## 1.1.0 · 23 de diciembre de 2026

- Panel local opcional con actualizaciones automáticas, detalle de vacantes, actividad por agente y resultados por fuente.
- Bitácoras privadas de ejecuciones, hitos y decisiones, compatibles con registros anteriores.
- Lectura de expedientes históricos y detección de identificadores alternativos. Sin cambios en los permisos de envío.

## 1.0.0

Configuración inicial en borrador. Ningún agente habilitado, permiso de envío, rutina ni acceso al correo. Al aprobar un cambio registra fecha UTC, alcance, versión anterior y próxima acción, sin datos personales.
