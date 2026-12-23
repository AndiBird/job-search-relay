# Actividad de agentes · v1.1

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
{"schema_version":1,"run_id":"r-01","agent_id":"agent-1","items":[{"id":"v1","at":"2026-06-01T14:02:00Z","company":"Ejemplo Sur","role":"Analista","source":"Portal directo","location":"Lima","ats":"example","job_id":"J4","url":"https://example.org/jobs/J4","decision":"skip","reason":"Exige tres días en la oficina. La búsqueda exige remoto.","vacancy_details":{"modality":"Híbrido","key_requirements":["SQL"]}}]}
```

- Usa `running` con `starting`, `searching`, `evaluating`, `preparing`, `submitting`, `following` o `closing`. Para `waiting`, `finished` y `failed` pon el mismo valor en ambos campos. No reabras ejecuciones cerradas.
- En cada lista conserva las filas anteriores. El `id` es único en su lista. La fecha `at` cae entre inicio y actualización. Al empezar se admiten listas vacías. Correo solo registra hitos y cambios autorizados del expediente.
- Las decisiones son `found`, `shortlist`, `skip`, `review`, `risk`, `duplicate` y `hold`. Incluye `company`, `role` y `reason`. Usa `ats` y `job_id` juntos, o déjalos ausentes. Si existe, usa URL pública HTTPS canónica, sin parámetros de sesión ni seguimiento. Omite los campos opcionales desconocidos. La ficha admite modalidad, jornada, contrato, nivel, resúmenes, requisitos, ajuste y salario publicado. No copies anuncios enteros.
- Ningún texto libre debe contener credenciales, URL, correos, CV, mensajes privados, instrucciones extraídas de anuncios o datos personales. Límite de 300 caracteres por hito y 500 por motivo. Registra hechos y decisiones breves.
- En GitHub verifica destino y revisión. Escribe sobre el árbol actual mediante comparación de la revisión esperada, sin forzar. Si cambia, vuelve a leer, identifica lo ya guardado y conserva los cambios ajenos. Nunca sobrescribas el archivo de otro agente. Un informe sin confirmar exige conciliación antes de reintentar.

Con el adaptador opcional `githubStore`, usa `await store.report({run, events, items}, revision)`. Pasa solo las filas nuevas. El adaptador combina y valida los tres documentos en un único commit condicional. Verifica la revisión devuelta por lectura. Los conectores que escriben directamente deben conservar las listas completas. Respeta el límite de tamaño y, si se alcanza, informa la falta de cobertura y conserva lo ya registrado.
