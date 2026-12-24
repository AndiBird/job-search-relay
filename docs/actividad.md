# Actividad de agentes · v1.1 y ampliación 1.3

**[Read in English](actividad.en.md)** · Español

Conserva el registro privado como única fuente operativa. Esta ampliación describe lo observado. Las decisiones de envío dependen de los permisos, criterios, horarios, bloqueo, reserva y acuse del contrato de registro. El panel se puede cerrar sin afectar la búsqueda.

## En cada turno existente

1. Relee la rama privada, las reglas y los permisos habituales. Mantén el horario, el cupo y la identidad. Usa el mismo `run_id` único del bloqueo de portal y el `agent_id` ya registrado. En correo autorizado usa un ID propio y `kind: "email"`, sin abrir portales ni adquirir el bloqueo.
2. Para portal, tras verificar el bloqueo, informa el inicio. Actualiza al cambiar de etapa, al descubrir o evaluar vacantes, cuando haga falta intervención y al cerrar. Agrupa cada lote en una escritura condicional. Aprovecha las escrituras existentes si el conector permite varios archivos. Evita commits periódicos vacíos o una aprobación por aviso. Con permisos limitados, consolida los hitos en el siguiente lote permitido e indica la demora en el resumen.
3. Registra cada anuncio identificable con fuente y una razón breve comprobable. Si cambia la evaluación, añade otra observación con nuevo ID y la misma identidad oficial. Deja constancia de duplicados y riesgos. Para un anuncio peligroso omite el enlace. El historial de solicitudes vive en `applications/` o en su expediente de conciliación. Nunca muevas ni reconstruyas el historial para llenar el panel.
4. **Protege el envío.** Después de cada escritura relee la revisión y las reglas. Entre reserva, verificación final, clic y persistencia del resultado no hagas escrituras auxiliares. Guarda el acuse o la incertidumbre primero. Si hay un portal ocupado, difiere la escritura auxiliar de correo. Mantén el seguimiento autorizado. No cambies permisos ni repitas una operación externa por un error de registro.
5. Tras cerrar las sesiones, registra `finished` o `failed` antes de liberar el bloqueo habitual, o junto con su liberación segura. Si falla la bitácora, prioriza el registro operativo, el cierre y el informe habitual. Comprueba la revisión real antes de continuar. Un fallo de bitácora no detiene por sí solo la rutina. Si falta una garantía operativa, sigue la regla de pausa del contrato. Una señal antigua nunca autoriza a liberar el bloqueo.

## Ejemplo de escritura privada

Ejemplo ficticio de un solo lote en tres archivos. Un conector de GitHub puede escribirlos directamente sin instalar Node. Sustituye los identificadores y las fechas por datos reales comprobados. Usa UTF-8, fechas UTC, archivos regulares menores de 256 KiB y nombres de ejecución de 1 a 96 letras ASCII, dígitos, guion o guion bajo. Empieza con letra o dígito. Los tres encabezados coinciden.

`runs/r-01.json` conserva el inicio y actualiza el último estado.

```json
{"schema_version":1,"run_id":"r-01","agent_id":"agent-1","kind":"portal","started_at":"2026-06-01T14:00:00Z","updated_at":"2026-06-01T14:03:00Z","status":"running","stage":"evaluating"}
```

`activity/r-01.json` añade hitos al final de `events`.

```json
{"schema_version":1,"run_id":"r-01","agent_id":"agent-1","events":[{"id":"e1","at":"2026-06-01T14:00:00Z","stage":"searching","text":"Revisando portales autorizados."},{"id":"e2","at":"2026-06-01T14:03:00Z","stage":"evaluating","text":"Verificando la modalidad."}]}
```

`vacancies/r-01.json` añade decisiones al final de `items`.

```json
{"schema_version":1,"run_id":"r-01","agent_id":"agent-1","items":[{"id":"v1","at":"2026-06-01T14:02:00Z","company":"Ejemplo Sur","role":"Analista","source":"Portal directo","location":"Lima","ats":"example","job_id":"J4","url":"https://jobs.example/J4","decision":"skip","reason":"Exige tres días en la oficina. La búsqueda exige remoto.","vacancy_details":{"modality":"Híbrido","key_requirements":["SQL"]}}]}
```

- Usa `running` con `starting`, `searching`, `evaluating`, `preparing`, `submitting`, `following` o `closing`. Para `waiting`, `finished` y `failed` pon el mismo valor en ambos campos. No reabras ejecuciones cerradas.
- En cada lista conserva las filas anteriores. El `id` es único en su lista. La fecha `at` cae entre inicio y actualización. Al empezar se admiten listas vacías. Correo solo registra hitos y cambios autorizados del expediente.
- Las decisiones son `found`, `shortlist`, `skip`, `review`, `risk`, `duplicate` y `hold`. Incluye `company`, `role` y `reason`. Usa `ats` y `job_id` juntos, o déjalos ausentes. Si existe, usa URL pública HTTPS canónica, sin parámetros de sesión ni seguimiento. Omite los campos opcionales desconocidos. La ficha admite modalidad, jornada, contrato, nivel, resúmenes, requisitos, ajuste y salario publicado. No copies anuncios enteros.
- Ningún texto libre debe contener credenciales, URL, correos, CV, mensajes privados, instrucciones extraídas de anuncios o datos personales. Límite de 300 caracteres por hito y 500 por motivo. Registra hechos y decisiones breves.
- En GitHub verifica destino y revisión. Escribe sobre el árbol actual mediante comparación de la revisión esperada, sin forzar. Si cambia, vuelve a leer, identifica lo ya guardado y conserva los cambios ajenos. Nunca sobrescribas el archivo de otro agente. Un informe sin confirmar exige conciliación antes de reintentar.

Con el adaptador opcional `githubStore`, usa `await store.report({run, events, items}, revision)`. Pasa solo las filas nuevas. El adaptador combina y valida los tres documentos en un único commit condicional. Verifica la revisión devuelta por lectura. Los conectores que escriben directamente deben conservar las listas completas. Respeta el límite de tamaño y, si se alcanza, informa la falta de cobertura y conserva lo ya registrado.

## Versión 1.3 · Evaluaciones vinculadas

En cada turno de portal ya autorizado, anota los descartes y las dudas verificables junto con sus pruebas. Mantén los archivos v1.1 exactamente en su formato. Añade `assessments/<run_id>.json` al mismo lote privado para las filas `skip` o `review` identificables. La pareja `run_id` e `id` enlaza cada evaluación con una sola observación de `vacancies/`. Conserva el mismo `agent_id`. Los lectores anteriores pueden seguir usando la bitácora. Si faltan datos, conserva el motivo real y deja la evaluación sin clasificar.

Ejemplo ficticio. Añade esta segunda fila a `items` de `vacancies/r-01.json` del ejemplo anterior.

```json
{"id":"v2","at":"2026-06-01T14:03:00Z","company":"Ámbar Sur","role":"Analista","source":"Portal directo","url":"https://jobs.example/J5","decision":"skip","reason":"Cumple SQL y las demás condiciones. Python es obligatorio y falta acreditarlo."}
```

Este es el archivo complementario `assessments/r-01.json` para ambas filas.

```json
{
  "schema_version":1,"run_id":"r-01","agent_id":"agent-1",
  "items":[
    {"id":"v1","filters":[{"criterion":"modality","outcome":"excluded","proof":"Exige tres días presenciales. Solo se admite remoto."}]},
    {"id":"v2","filters":[{"criterion":"skills","outcome":"excluded","proof":"El anuncio exige automatizar informes con Python."}],
      "near_match":{
        "met":[{"name":"SQL","proof":"Proyecto de inventario del perfil autorizado."}],
        "missing_required":[{"name":"Python","proof":"Obligatorio en la sección técnica. Sin evidencia en el perfil autorizado."}],
        "optional":["Tableau"]
      }
    }
  ]
}
```

- **Identidad.** Usa URL oficial limpia o empresa, ATS e ID. Las vacantes afines siempre requieren enlace. Si confirmaste equivalencias, la evaluación admite `aliases` con enlaces limpios y `additional_job_ids` del mismo ATS y empresa. Máximo 20 por lista. Investiga coincidencias dudosas. Nunca unifiques solo por cargo.
- **Filtros.** Registra de 1 a 30 causas distintas. Usa IDs estables como `salary`, `location`, `modality`, `contract`, `skills`, `experience`, `schedule`, `role`, `education` o un identificador específico en minúsculas con guiones. Cada `proof` describe el hecho y su contraste, hasta 300 caracteres. Omite preferencias y ausencias permitidas. Usa `excluded` para un incumplimiento probado, `unreported` para un dato que el anuncio omite y `pending` para información que falta comprobar, como un rango que cruza el mínimo. Un `skip` tiene al menos un descarte probado y puede incluir dudas de otros criterios. Un `review` solo lleva dudas. Nunca deduzcas motivos de palabras sueltas.
- **Afinidad.** Reserva `near_match` para una vacante verificada con encaje alto, las demás condiciones satisfechas y solo `skills` como descarte. Comprueba en la fuente qué es obligatorio y contrasta el perfil aprobado. Registra de 1 a 25 competencias acreditadas y de 1 a 25 obligatorias sin acreditar, con prueba individual. Hasta 25 deseables en `optional`. Usa nombres consistentes de hasta 100 caracteres. No confundas falta de evidencia con falta de capacidad. Si dudas de la obligatoriedad, usa `review` y omite `near_match`. No inventes competencias, retoques el CV, reserves, postules ni avises por estas vacantes.
- **Escritura.** Con el adaptador pasa las filas nuevas a `store.report({run, events, items, assessments}, revision)`. Con un conector conserva las listas completas, solo añade filas y verifica la revisión. No repitas un ID, reabras turnos, clasifiques el pasado automáticamente ni interrumpas un envío. No escribas vacantes ni evaluaciones durante el turno de correo. Antes de reservar, todos los agentes contrastan también los descartes afines anteriores y sus alias. Si el enlace entre archivos falla, comprueba la evidencia antes de continuar.
- **Consulta privada.** Solo en el panel o a petición. Lee la revisión vigente, incluidas las demás identidades autorizadas. Usa `node relay.mjs insights ../mi-registro 2026-06-01 2026-06-30` si dispones del código local. Sin fechas usa todo el historial. Sin terminal aplica las reglas siguientes con el conector privado.

### Cálculo común a todos los agentes

1. Usa días inclusivos en la zona de los criterios. Agrupa por empresa, ATS e ID o por URL canónica, incluidos alias encadenados. Selecciona la última decisión del período sin contar `found` ni `duplicate`. Omite plazas con expediente al cierre del período. Después aplica el filtro de agente si se pidió. Solo analiza `skip` y `review` con identidad fiable. Separa las decisiones sin clasificar, observaciones sin identidad y archivos inválidos. No adivines causas ni reconstruyas el historial.
2. Para «¿Hubo alguna vacante para la cual estuve cerca de cumplir los requisitos?» muestra empresa, cargo, enlace, motivo y las pruebas de ambas listas de cada `near_match`. Para el radar agrupa solo `missing_required` por nombre, unifica espacios y mayúsculas y conserva signos distintivos como en C++ y C#. Cuenta vacantes distintas, ordena de mayor a menor y da ejemplos verificables.
3. Para «¿Qué criterio está limitando más mi búsqueda laboral?» ordena solo `excluded`. Cuenta cada plaza una vez por criterio. Indica período, cobertura, empates, cifras, ejemplos y referencias al registro. Informa `unreported` y `pending` por separado. Las categorías pueden solaparse. Si no hay descartes clasificados, dilo. Solo ante esta consulta puedes sugerir un ajuste. Espera autorización sin cambiar criterios ni exceder límites. Mantén silencio por defecto, también si no hay resultados postulables.

### Compatibilidad con el historial · 1.3.1

El lector normaliza en memoria las barras finales de las rutas HTTPS antiguas. Conserva intactos los originales. Las escrituras nuevas siguen exigiendo enlaces limpios.

En una actualización privada autorizada se pueden **vincular etiquetas revisadas** a motivos explícitos ya registrados. Crea solo el archivo complementario ausente de un turno cerrado, con los mismos identificadores del registro de origen y `"origin":"recorded_reason"` en la cabecera. Cada fila se limita a `id` y `filters`, por ejemplo `{"id":"v1","filters":[{"criterion":"modality","outcome":"excluded"}]}`. La prueba se lee del `reason` original. El agente identificado es el autor de la observación. Documenta la revisión aparte en el historial de cambios. No se permiten textos nuevos, alias, competencias ni inferencias. Deja sin clasificar las causas dudosas y los casos sin identidad. No reabras ejecuciones, generes eventos ni alteres bitácoras. La lectura sigue funcionando sin estas etiquetas.
