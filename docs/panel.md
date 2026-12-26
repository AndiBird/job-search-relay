# Panel privado · Job Search Relay 1.4

**[Read in English](panel.en.md)** · Español

Para que tu agente lo prepare, dile «Quiero el panel privado. Verifica si puedes usar mi equipo y mi registro de forma segura. Si tienes acceso autorizado, instala la versión aprobada, prueba la lectura y déjame un acceso directo. Mantén mis rutinas y permisos. Muéstrame el último registro real sin publicar nada».

La demostración HTML sigue siendo independiente y funciona sin conexión. El panel usa Node.js 22 o posterior y React. Se ejecuta en el equipo donde se abre el navegador. El código público y los datos privados se guardan por separado. No necesitas un servicio en la nube adicional.

## ¿Qué vas a ver?

El panel es de solo lectura. Tiene seis pestañas: **Resumen**, **Vacantes**, **Postulaciones**, **Rendimiento**, **Ejecuciones** y **Análisis**. En **Resumen** están los indicadores Encontradas, Descartadas, Por revisar, Enviadas, Entrevistas y Ofertas, la lista **Mis agentes** y **Actividad reciente**. Al abrir una vacante ves el anuncio, el motivo si fue descartada y el historial.

Según con qué lo abras, verás una de estas situaciones:

1. **Demo.** Datos ficticios, marcados como «Datos ficticios», para conocer el panel. La actividad de ejemplo cambia durante 24 segundos.
2. **Registro nuevo.** Un registro creado con `node relay.mjs init ../mi-registro` todavía no tiene actividad. El panel muestra el aviso informativo «Tu registro está listo, pero la búsqueda aún no empieza. Cuando tu asistente registre la primera búsqueda, verás aquí la actividad.» Las listas muestran «Todavía no hay actividad. Pídele a tu asistente que busque empleo con Job Search Relay; lo que registre aparecerá aquí.» hasta que tu asistente registre la búsqueda.
3. **Búsqueda en pausa.** Si el titular pausa la búsqueda con `criteria.status = "paused"`, el panel muestra «Búsqueda en pausa. Revisa los criterios antes de retomar.»
4. **Tu búsqueda.** La actividad real que tus agentes guardaron en la carpeta local o en el repositorio privado.

Si abres la dirección sin la clave de sesión, verás «Abre el enlace privado completo desde la terminal.». Usa el enlace completo que imprime la terminal al iniciar el panel.

Para pedirle a tu asistente que prepare el panel, usa el mensaje del inicio de esta guía.

> **[Ejemplo ficticio]** Laura busca trabajo remoto de atención al cliente desde Colombia. Pega el enlace del repositorio en su asistente, recibe tres vacantes y después le pide: «Quiero ver el panel privado de mi búsqueda».

## Probar el panel

En una terminal del equipo local, desde una carpeta de proyectos, ejecuta lo siguiente.

```sh
git clone --branch v1.4.0 --depth 1 https://github.com/AndiBird/job-search-relay.git
cd job-search-relay
npm ci --ignore-scripts
npm run dashboard -- --demo --open
```

Verás cambios ficticios durante 24 segundos. Ciérralo con Ctrl+C. Sin opciones ni variables de repositorio, `npm run dashboard` también abre el modo de datos ficticios e imprime el enlace. Con `--open` intenta abrir el navegador automáticamente.

**Idioma.** El panel y la demo usan el primer idioma compatible del navegador. Si ninguno coincide, inician en inglés. Elige **English** o **Español** en el encabezado. El panel conserva la elección en la sesión de esa pestaña y mantiene los filtros al cambiar de idioma. Las notas de los agentes y los registros privados conservan su texto original. La demo HTML no guarda preferencias. Pico se muestra sin animación si tu dispositivo solicita reducir el movimiento.

**Actualizar desde 1.3.** Revisa las guías antes de incorporarlas a tu registro. La versión 1.4 cambia cómo empieza una búsqueda en el chat. Conserva los datos, horarios y permisos. La actualización no concede acceso a cuentas.

**Actualizar desde 1.1 o 1.2.** Prueba primero la demo en una carpeta nueva. En una revisión privada sin operación crítica en curso, conserva las instrucciones propias e incorpora las guías aprobadas y su versión. La base sigue en 1.1. La carpeta opcional `assessments/` se crea en la primera escritura autorizada. No inicialices, reclasifiques ni reescribas registros. Compara antes y después los identificadores de archivo de criterios, coordinación, horarios, CV, conciliación, postulaciones y bitácoras. Ejecuta `node relay.mjs check ../mi-registro` y comprueba los recuentos y lecturas con `node relay.mjs insights ../mi-registro` en privado. Ante diferencias, revisa los cambios de rama. Para volver atrás conserva las evaluaciones y todo el historial, restaura solo las instrucciones y versión anteriores y abre el código previo.

## Análisis bajo consulta

En **Análisis** selecciona fechas inclusivas de decisión en la zona del registro. El rango personalizado se aplica a esta pestaña. Borrar las fechas recupera «Hoy» o «Total». Despliega cada criterio para ver el motivo, la prueba, el agente y la referencia. Una plaza puede tener varios motivos. Los datos omitidos y las dudas quedan fuera de los descartes definitivos. Los motivos sin clasificación aparecen aparte.

El **Radar de competencias** cuenta vacantes afines distintas por requisito obligatorio sin acreditar. Abre **Vacantes afines** para comparar lo demostrado, lo que falta acreditar y las competencias deseables. En **Postulaciones**, un avance confirmado permite pedir preparación a tu agente. El panel no lee archivos de CV ni mensajes. Consulta [el cálculo](actividad.md) y [las reglas de preparación](registro.md).

## Conectar tu registro

Empieza por la carpeta privada local si tus agentes escriben en el mismo equipo. No necesita GitHub CLI ni token. La conexión por GitHub privado queda como opción avanzada.

**Carpeta privada local.** Si tus agentes escriben en el mismo sistema de archivos, usa la ruta al registro. La carpeta debe estar fuera del proyecto público. Si es una copia de Git, solo refleja los cambios que ya llegaron a ella. Este modo no hace `pull` ni usa GitHub.

```sh
npm run dashboard -- --dir ../mi-registro --open
```

**GitHub privado (opción avanzada).** Sustituye ambos valores en el siguiente ejemplo. Obtén el identificador numérico una vez con `gh api repos/cuenta/registro --jq .id` desde tu cuenta autorizada. Confirma el propietario, la privacidad, la rama principal `main` y el ID antes de conectar. Debe ser un repositorio privado independiente y activo.

```sh
npm run dashboard -- --repo cuenta/registro --id 123456 --open
```

Usa de preferencia un token de alcance limitado al registro con lectura de metadatos y contenido, inyectado por un gestor seguro en `JOB_RELAY_TOKEN`. Si falta, se consulta la sesión local de GitHub CLI (`gh`), cuyos permisos pueden ser más amplios. El panel realiza únicamente peticiones GET a la API de GitHub y no transmite credenciales al navegador. Nunca pegues tokens en el chat, una URL, un archivo, un acceso directo o la línea de comandos. Para evitar escribir el nombre e ID en cada inicio puedes definir `JOB_RELAY_REPO` y `JOB_RELAY_REPO_ID` en tu entorno.

**Acceso directo.** Si lo solicitas y tu agente controla el equipo, pídele crear un lanzador privado del sistema con el directorio de trabajo del código, el comando probado y `--open`. En Windows puede apuntar a `npm.cmd` con argumentos `run dashboard -- --repo cuenta/registro --id 123456 --open` e «Iniciar en» igual a la carpeta del proyecto. Comprueba el destino y prueba el acceso. Guarda únicamente nombre e ID en tu equipo. No guardes el enlace de sesión, que cambia cada vez. El panel no se debe ejecutar en un PC compartido sin un perfil de usuario privado.

## Cómo leer los datos

- El panel consulta GitHub cada 25 segundos durante actividad y cada 90 segundos en reposo. El primer hito puede tardar un ciclo de reposo. Respeta límites y retrocesos por errores. En carpeta local comprueba cambios cada dos segundos. Las pestañas comparten una lectura. Sin pestañas conectadas se detienen las consultas. Cada actualización llega al navegador por un flujo local de eventos (SSE).
- «Conectado» indica comunicación con el registro. Verás lo que escriben los agentes, con la hora de la última lectura. Una señal con más de cinco minutos se muestra como antigua. El próximo turno viene del calendario declarado y no confirma que el proveedor lo ejecutará. El panel no inicia búsquedas, lee correos ni envía solicitudes.
- «Encontradas» cuenta vacantes registradas, incluidas postulaciones previas. Identifica por empresa, ATS e ID o por URL y alias conocidos. Sin identidad fiable no se pueden agrupar dos observaciones con certeza. «Descartadas» cuenta el último estado `skip`. «Por revisar» incluye `found`, `review` y `hold`. Los motivos y riesgos se consultan en Vacantes. Una vacante postulada muestra el estado de su expediente.
- «Hoy» aplica la zona de los criterios a la primera detección, decisión vigente o primer hito de cada fase, según el indicador. Un día histórico sin hora se conserva tal cual. Se atribuyen expedientes al titular del envío. Las entrevistas y ofertas se cuentan por candidatura, una vez por fase. Una reserva o envío incierto nunca cuenta como envío confirmado. Los indicadores no son sumables entre fases.
- En la ficha abre el anuncio, revisa el historial y consulta el CV usado cuando conste. Para copias con `private_verified: true`, una referencia `drive:ID` permite construir un enlace a Drive. En registros con IDs sin prefijo se requiere `"cv_archive_provider":"drive"` en `PROTOCOL_VERSION.json`. Los permisos los controla Drive. Abrir un enlace externo sale del panel. No se descargan adjuntos automáticamente.

## Pasar desde la versión 1.0

1. Comprueba el último estado válido y la ausencia de una operación crítica en curso. No vuelvas a inicializar un registro en uso. Mantén intactos sus expedientes, criterios, horarios, documentos y permisos.
2. Añade `runs/`, `activity/`, `vacancies/` y ambos idiomas de las guías `docs/actividad.md` y `docs/panel.md`. Incorpora las instrucciones nuevas en las guías privadas conservando las personalizaciones. Fija la versión revisada. Los agentes deben leer [el formato de actividad](actividad.md) en cada turno. Los registros antiguos se pueden visualizar sin inventar eventos. `reconciliation/legacy-applications.json` debe contener una lista `entries` de candidaturas identificables si se usa.
3. Comprueba que coincidan agentes, turnos e historial. Si hace falta revertir la instrumentación, cierra el panel y revierte solo los cambios de instrucciones y versión. Preserva las bitácoras y cualquier cambio operativo posterior. Nunca retrocedas la rama completa.

**Privacidad.** El servidor escucha en `127.0.0.1` con puerto aleatorio. Usa el enlace completo que imprime al iniciar. Su clave temporal se retira de la barra y se conserva en la sesión de la pestaña. No compartas ese enlace, la terminal, capturas reales ni la pantalla del panel. Evita túneles, reenvío de puertos, servidores web públicos y extensiones no confiables. Con Ctrl+C caduca la sesión. La caché del servidor está en memoria. GitHub, el navegador y el sistema operativo mantienen sus propios controles y registros.

**Si faltan datos**, comprueba que saliste de «Demo», que los agentes lean la versión aprobada y que su último commit esté disponible. En caso de error revisa la ruta, el ID, las credenciales, los archivos JSON y la conexión. Si se retira el acceso o cambia la privacidad se bloquea la vista. Ante una interrupción temporal el último resultado se marca desactualizado. Nunca resuelvas un problema de lectura haciendo público el registro.
