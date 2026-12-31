# Changelog · Cambios por versión

## 1.5.0 · 2026-12-30

This release packages the changes merged after 1.4.0. It is the first tagged release under Apache-2.0, and install commands now clone the default branch, which carries it. The `v1.4.0` tag keeps its original license and is not retagged.

- The fictional example in `SKILL.md` and `SKILL.es.md` now shows a posted range that crosses the minimum kept for review, a listed amount with an unclear base-versus-total basis kept for review, and two openings with nearly identical descriptions and distinct ATS IDs checked before they are treated as duplicates. README links and demo prompts no longer give a fixed count for that example.
- A new ledger in `draft` shows that the search has not started. A `paused` ledger still shows **Search paused**. Empty views explain the next step. A filter or search with no matches still shows **No records in this view.** The demo startup banner points to the ledger guide. The offline demo subtitle describes trying the filters and starting a real search.
- The fictional demo is available at https://andibird.github.io/job-search-relay/. `.github/workflows/pages.yml` publishes it from `main`. The English and Spanish project page and dashboard guides follow the same first-run path.
- Claude Code can load this repository as a plugin from `.claude-plugin/plugin.json`. Root `SKILL.md` remains the single skill source. Compatible-agent notes document `npx skills add AndiBird/job-search-relay` and `openclaw skills install git:AndiBird/job-search-relay@main`. Hermes Agent uses the raw Markdown URL of `SKILL.md` or `SKILL.es.md` and installs that single file. Keep `LICENSE` and `NOTICE` if you distribute copies.
- Application `history` events may include optional `actor` (`{ from, to, at, evidence, actor? }`). Records without `actor` stay valid. A provided `actor` must be a non-empty string. History remains append-only: earlier events keep their original fields. Ledger and developer docs in both languages describe the field. Existing ledgers need no migration, new permissions or schedule changes.
- The repository license is Apache-2.0. `LICENSE`, `NOTICE` and project notes now use that permissive open source license.
- First use is clearer. The README and the demo say that searching needs an assistant that can open links and browse, and what happens otherwise. The first chat message says that signing in with existing accounts is optional. The offline download is marked as a computer option.
- The demo works better on phones. Its label no longer says offline, the USD 2,600 tip stays visible, decisions come before criteria on narrow screens, switches and the slider have larger touch targets, and the Start dialog fits a 320 × 568 screen. The dialog links to the SKILL guide and the footer links to the repository.
- When a listing page shows no status or date, or only a cached copy loads, the guide asks the assistant to mark the opening as not confirmed open, with the date it saw, and to prefer confirmed openings.
- When a job board won't let the assistant read a listing, the guide asks it to look for the same opening on the employer's careers page or hiring platform before dropping it.
- The Hermes note in both READMEs explains that only Hermes 0.19.0 blocks the install over the `AGENTS.md` mention, and that Hermes 1.0 and later score it as informational.

### Español

Esta versión reúne los cambios incorporados después de 1.4.0. Es la primera versión etiquetada con Apache-2.0, y los comandos de instalación ahora clonan la rama principal, que la incluye. La etiqueta `v1.4.0` conserva su licencia original y no se vuelve a etiquetar.

- El ejemplo ficticio de `SKILL.md` y `SKILL.es.md` ahora muestra un rango publicado que cruza el mínimo y queda en revisión, un monto sin aclarar si es base o remuneración total que queda en revisión, y dos vacantes con descripciones casi idénticas e IDs de ATS distintos que se comprueban antes de tratarlas como duplicados. Los enlaces de la portada y los mensajes de la demo ya no fijan un número para ese ejemplo.
- Un registro nuevo en `draft` indica que la búsqueda aún no empieza. Un registro en `paused` sigue mostrando **Búsqueda en pausa**. Las vistas vacías explican el siguiente paso. Un filtro o búsqueda sin coincidencias sigue mostrando **Sin registros para esta vista.** El aviso de arranque de la demo apunta a la guía del registro. El subtítulo de la demo sin conexión describe la prueba de filtros y el inicio de una búsqueda real.
- La demo ficticia está en https://andibird.github.io/job-search-relay/. `.github/workflows/pages.yml` la publica desde `main`. La portada y las guías del panel en inglés y español siguen el mismo primer recorrido.
- Claude Code puede cargar este repositorio como plugin desde `.claude-plugin/plugin.json`. `SKILL.md` en la raíz sigue siendo la única fuente de la guía. Las notas de instalación documentan `npx skills add AndiBird/job-search-relay` y `openclaw skills install git:AndiBird/job-search-relay@main`. Hermes Agent usa la URL raw en Markdown de `SKILL.md` o `SKILL.es.md` e instala ese único archivo. Conserva `LICENSE` y `NOTICE` si distribuyes copias.
- Los eventos de `history` pueden incluir `actor` opcional (`{ from, to, at, evidence, actor? }`). Los registros sin `actor` siguen siendo válidos. Si se indica, `actor` debe ser un texto no vacío. El historial sigue siendo de solo anexado: los eventos anteriores conservan sus campos originales. Las guías del registro y de desarrollo en ambos idiomas describen el campo. Los registros existentes no requieren migración, permisos nuevos ni cambios de horario.
- La licencia del repositorio es Apache-2.0. `LICENSE`, `NOTICE` y las notas del proyecto usan esa licencia permisiva de código abierto.
- El primer uso es más claro. El README y la demo dicen que buscar requiere un asistente que pueda abrir enlaces y navegar, y qué pasa si no. El primer mensaje del chat aclara que iniciar sesión con cuentas existentes es opcional. La descarga sin conexión se presenta como opción para computadora.
- La demo funciona mejor en el celular. La etiqueta ya no dice «sin conexión», la sugerencia de USD 2.600 sigue visible, en pantallas angostas las decisiones aparecen antes que los criterios, los interruptores y el control deslizante tienen áreas táctiles más grandes, y el diálogo Empezar cabe en 320 × 568. El diálogo enlaza la guía SKILL y el pie enlaza el repositorio.
- Si la página de una vacante no muestra estado ni fecha, o solo carga una copia guardada, la guía pide marcarla como sin confirmar si sigue abierta, con la fecha de lo que se vio, y priorizar las confirmadas.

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

## 1.0.0 · 22 de diciembre de 2026

- Guía que el usuario puede entregar a su asistente existente y prueba con seis avisos ficticios.
- Modos de investigación, revisión y delegación limitada. Correo y agenda independientes.
- Configuración privada inicialmente inactiva, horarios por agente, control de acceso a portales, reservas por vacante y conciliación de envíos.
- Demostración local en español e inglés. Filtros verificables, resumen de seguimiento y adaptador opcional para un registro privado.
- Uso personal gratuito con reconocimiento al creador. Explotación comercial sujeta a licencia separada con comisión.

### Al adoptar esta versión

Prueba primero sin datos personales. No reemplaces registros en uso. Revisa con el titular los cambios que afecten permisos, adjuntos o criterios antes de incorporarlos al historial privado.
