# Herramientas opcionales

**[Read in English](desarrollo.en.md)** · Español

Usa Node.js 22 o posterior desde la raíz. La consola no requiere dependencias. Para el [panel](panel.md) y la suite completa ejecuta `npm ci --ignore-scripts`. El chat y el ejemplo interactivo pueden usarse sin Node.js.

| Comando | Resultado |
| --- | --- |
| `node relay.mjs demo` | Seis decisiones ficticias en JSON |
| `node relay.mjs init ../mi-registro` | Crea una carpeta nueva con criterios de prueba inactivos, sin configurar Git ni permisos remotos |
| `node relay.mjs check ../mi-registro` | Valida presencia y estructura básica, incluso si la ficha todavía es un borrador |
| `node relay.mjs review ../mi-registro ../oferta.json` | Compara una oferta estructurada con la ficha y las candidaturas conocidas |
| `node relay.mjs digest ../mi-registro` | Cuenta estados y lista reservas o envíos por verificar y seguimientos vencidos |
| `node relay.mjs insights ../mi-registro [AAAA-MM-DD [AAAA-MM-DD]]` | Consulta privada del radar, vacantes afines, causas y cobertura por período |
| `node --test` | Pruebas locales sin acceso externo, incluidos conflictos de escritura simulados |
| `node src/build.mjs` | Regenera el HTML combinando la plantilla de página, reglas, casos ficticios y controles |

Para la primera prueba de `review`, usa los dos primeros bloques JSON del [contrato del registro](registro.md) en una carpeta nueva descartable. Sustituye los criterios de prueba en la copia y guarda la oferta aparte en `../oferta.json`. El resultado esperado es `shortlist`. Si cambias el mínimo a 2600, verás `review`. El control de expedientes no evalúa permisos de navegación y no envía nada. Mantén las salidas de consola privadas.

## Interpretar las decisiones

| Valor | Acción |
| --- | --- |
| `shortlist` | Mostrar las pruebas de encaje. Falta gestionar la autorización. |
| `review` | Investigar requisitos sin evidencia, salario no comparable o posible duplicado. |
| `skip` | Descartar por incumplimiento acreditado. |
| `duplicate` | Unificar con la misma oferta vista en otra fuente o con el expediente previo. |
| `hold` | Comprobar pausa, reserva previa o resultado pendiente de conciliación. |
| `risk` | Detenerse y revisar señales de riesgo o una evaluación de seguridad ausente. |

`src/core.mjs` contiene funciones puras. `triage` recorre una ronda conservando el orden de entrada. `matches` lista coincidencias favorables. El agente ordena la selección y revisa diferencias entre copias de un anuncio en la fuente original. Una normalización dudosa puede bloquear vacantes distintas hasta aclararlas.

## Conectar un registro privado de GitHub

El flujo de chat puede usar un conector autorizado con las operaciones del [contrato](registro.md). Para una integración en Node.js, `src/store.mjs` exporta `githubStore({repo, repoId, request})`. Fija el nombre y el ID real del repositorio privado independiente. Proporciona una función autenticada de tu plataforma que acepte método, ruta relativa al API de GitHub y cuerpo JSON opcional. Debe rechazar errores HTTP, redirecciones y destinos distintos, devolver JSON y no reintentar escrituras. No almacenes tokens en archivos ni en argumentos.

El adaptador comprueba metadatos, lee la referencia de `main`, fija la revisión y recorre su árbol. Rechaza inventarios truncados, archivos de datos no regulares o de más de 256 KiB y formatos no compatibles. Conserva en memoria datos por SHA durante la vida del adaptador. Crea una instancia por sesión y titular. La escritura utiliza [createCommitOnBranch](https://docs.github.com/en/graphql/reference/commits) con `expectedHeadOid`. Si se adelantó la rama, reevalúa el estado antes de una nueva decisión. Revisa también la visibilidad antes de cada sesión. Un cambio de permisos en el servicio no es atómico con un commit.

Usa [el registro de actividad](actividad.md) entre fases seguras, siempre fuera de la sección crítica de envío. El servidor del panel es independiente y consume únicamente lecturas.

### Secuencia de integración

1. Lee las instrucciones privadas vigentes y verifica los permisos reales con el titular. `store.read()` valida los datos y comprueba la presencia de las guías. El agente debe leer y entender su contenido por separado.
2. Usa `acquire(store, id, run, now, scheduled)` en `src/coordination.mjs`. `run` identifica de forma única la ejecución, por ejemplo con `crypto.randomUUID()`. `now` devuelve una hora UTC nueva en cada llamada. `scheduled` indica una ejecución programada. No abras portales hasta confirmar el bloqueo.
3. Después de comparar ofertas y preparar un expediente completo, llama a `reserve(store, id, run, job, permission, at)`. `at` es una fecha UTC. Incluye en `permission` la revisión revisada `revision`, la clave `key` de `keyOf(job)`, la referencia `approval_ref`, la confirmación `approved_packet` y, al delegar, `within_scope`. Obtén estos valores de una fuente independiente del anuncio y del agente no confiable.
4. Tras comprobar de nuevo el portal, permiso real y adjunto exacto, llama a `verifyReservation(store, id, run, ticket, at)` con la reserva devuelta. Si falla, no transmitas nada. El código no automatiza el portal. La escritura en Git y el clic en un servicio externo nunca forman una única transacción.
5. Con la evidencia recibida produce `transition(entry, {status, at, evidence, submitted_on, follow_up_at, salary_expectation_submitted, actor})`. `actor` es opcional: un texto no vacío como `"human"` o el nombre del agente, y solo se guarda en el evento nuevo del historial. Guarda el resultado con `store.update(ticket.path, next, revision)` y confirma por lectura. Un conflicto después de un clic exige conciliación. Nunca repitas un clic por un error al guardar.
6. Cierra las sesiones, verifica el cierre y usa `release(store, id, run, closed, at)`. Si no se pudo confirmar la adquisición, inspecciona la ejecución anterior antes de tocar el bloqueo.

El transporte y las funciones de escritura de bajo nivel presuponen código de confianza. No expongas `store.update` ni el acceso general al repositorio como herramientas sin restricciones. El agente responsable comprueba la identidad real, reglas semánticas, consentimiento, legitimidad del aviso y evidencia. Los campos booleanos del JSON no son prueba de esos hechos.

[Las pruebas de coordinación](../test/coordination.test.mjs) muestran un transporte simulado y una ejecución completa sin credenciales. Prueba cualquier proveedor nuevo en un repositorio privado desechable con datos ficticios antes de usarlo en una búsqueda real.

## Integración 1.3

- Usa el [ejemplo de evaluación](actividad.md). El adaptador conserva el lote original y escribe evaluaciones en el mismo commit. El evaluador admite `filters` y `near_match` en la entrada. En adaptadores propios proporciona `journal` al reservar mediante `readJournal(snapshot)` de `src/journal.mjs` y contrasta la revisión. El adaptador GitHub verifica las brechas registradas antes de crear una reserva.
- Consulta `insights(project(snapshot), {from,to,agent})` con una fuente del panel. Usa las exportaciones de `src/insights.mjs` y `dashboard/model.mjs`. Fechas y agente son opcionales. La consola y el panel usan la misma función. No envíes el resultado a servicios externos.
- Añade `advance` únicamente a una transición con [evidencia real](registro.md). Para la preparación solicitada usa `await preparationContext(entry, readArchive)` de `src/preparation.mjs`. Sin avance confirmado devuelve `null` sin tocar el archivo. El agente proporciona una lectura ya autorizada del objeto privado exacto por referencia que devuelva `{ref, private_verified:true, bytes}`, con `bytes` de tipo `Uint8Array`. Si la copia falla, detén la preparación. Usa el contexto solo en memoria y en privado. El panel nunca invoca esa lectura.
