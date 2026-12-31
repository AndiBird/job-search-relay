**[Read in English →](README.md)**　·　**Español**

# Job Search Relay

<img align="right" src="docs/pico.webp" width="92" height="92" alt="Pico, la mascota de Job Search Relay">

**Deja que tus agentes de IA revisen las vacantes. Dedica tu tiempo a las que mejor encajan contigo.**

Descubre qué encontró cada agente, por qué descartó una oferta y cómo va cada postulación. Todo en un panel privado que funciona en tu equipo.

**[Empieza en el chat, sin instalar nada](#1-empieza-en-el-chat-sin-instalar-nada)** · [Mira la demo](#2-mira-la-demo) · [Panel local opcional](#3-panel-local-opcional) · [Cuéntame cómo te fue](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml) · [Cambios por versión](CHANGELOG.md)

Creado por **[Andrés Mauricio Pájaro Solano · @AndiBird](https://github.com/AndiBird)**. Licencia [Apache-2.0](LICENSE).

## Empieza aquí

### 1. Empieza en el chat, sin instalar nada

**Pásale [el enlace del repositorio](https://github.com/AndiBird/job-search-relay) a tu asistente.** Te preguntará qué trabajo buscas, desde dónde puedes trabajar y qué condiciones son imprescindibles. Omitirá lo que ya sepa. Puedes empezar sin CV ni instalaciones.

También puedes enviar este mensaje para pedirlo de forma explícita.

```text
Lee https://github.com/AndiBird/job-search-relay/blob/main/SKILL.es.md
Encuéntrame trabajo. Pregunta solo lo necesario y empieza a buscar de inmediato.
Pídeme permiso una vez para iniciar sesión con mis cuentas existentes y
consúltame antes de crear cada cuenta. Tráeme hasta tres vacantes verificadas.
No envíes candidaturas, no contactes a nadie ni publiques datos.
```

Tu asistente te preguntará qué trabajo buscas y desde dónde puedes trabajar, y te traerá hasta tres vacantes verificadas. Para buscar vacantes, tu asistente necesita abrir enlaces y navegar por la web. Si solo puede leer texto, podrás pegarle ofertas para que las analice, pero no buscará por ti. Si no puede abrir enlaces, adjunta [SKILL.es.md](SKILL.es.md) o pega su contenido. Puedes usar Dots, Grok Bot, Muse AI u otro asistente. El acceso depende de tus herramientas, permisos y las reglas del portal. El proyecto no tiene integración oficial con esos proveedores.

**Una autorización para iniciar sesión puede cubrir toda la búsqueda.** El agente puede elegir portales y entrar con tus cuentas dentro de los límites que fijes. Para cada cuenta nueva te explicará la oportunidad, los datos requeridos y la visibilidad. Mientras espera tu aprobación seguirá buscando en otras fuentes. Introduce contraseñas y códigos de verificación solo en el sitio oficial. Postularte requiere permiso aparte.

[Más mensajes para tu asistente](docs/conversaciones.md) · [Prueba los avisos ficticios](SKILL.es.md#2-demostración-solo-a-petición)

**Dos decisiones que verás en la demo del panel**

> **Nube Norte · Analista de producto · Descartada**<br>
> El máximo es USD 1.800 al mes. Tu mínimo es USD 2.400.<br>
> **Marea Labs · Analista de negocio · Por revisar**<br>
> El anuncio indica jornada completa, pero falta confirmar el tipo de contrato antes de postularte.

Son ejemplos ficticios del panel.

### 2. Mira la demo

Abre la [demo interactiva](https://andibird.github.io/job-search-relay/). Funciona en el navegador y usa solo datos ficticios. Sube el mínimo mensual de USD 2.000 a USD 2.600. Ahora hace falta verificar el salario de Lumen Sur. Pulsa **Empezar** para copiar un mensaje para tu asistente.

En el celular, usa la demo interactiva de arriba. Para usar la demo sin conexión en una computadora, [descarga Job-Search-Relay.html](https://github.com/AndiBird/job-search-relay/raw/refs/heads/main/Job-Search-Relay.html) y abre el archivo guardado desde tu carpeta de descargas, por ejemplo con doble clic. Si el navegador muestra el código de la página en vez de la demo, guarda el archivo y abre esa copia guardada. El archivo sin conexión funciona sin red.

### 3. Panel local opcional

El panel es opcional. Tu asistente te lo ofrece después de los primeros resultados si resulta útil. Muestra qué encontró cada agente, por qué descartó una vacante y cómo va cada postulación. Necesita [Node.js](https://nodejs.org/) 22 o posterior y Git.

Para que tu asistente lo prepare, dile: «Quiero el panel privado». La [guía del panel](docs/panel.md) explica qué vas a ver y cómo conectar tu registro.

## Sigue tu búsqueda en español o inglés

[![Panel local de Job Search Relay. Vera busca vacantes remotas, Atlas está disponible y una candidatura llegó a entrevista. Datos ficticios.](docs/panel.webp)](docs/panel.md)

**Prueba el panel** con [Node.js](https://nodejs.org/) 22 o posterior y Git. Estos comandos inician una simulación de 24 segundos con datos ficticios.

```sh
git clone --depth 1 https://github.com/AndiBird/job-search-relay.git
cd job-search-relay
npm ci --ignore-scripts
npm run dashboard -- --demo --open
```

Elige **English** o **Español** en la parte superior. El panel y la demo usan el primer idioma compatible del navegador. Si ninguno coincide, inician en inglés. El panel lee los cambios que tus agentes registran en una carpeta local independiente o un repositorio privado de GitHub. Puedes cerrarlo mientras trabajan. [Conecta tu registro](docs/panel.md) · [Cómo registran la actividad los agentes](docs/actividad.md).

En **Análisis**, elige fechas y despliega cada fila para ver qué filtros descartaron más vacantes y qué competencias se repiten. En la demo, dos vacantes exigen Python tras la segunda evaluación. También puedes consultarlo en privado a cualquiera de tus agentes. Solo tras un avance confirmado te ofrecerán preparación con el CV exacto enviado.

## Elige cuánto delegar

| Pide ayuda con | Qué hará tu agente |
| --- | --- |
| Buscar empleo | Verificar vacantes, señalar dudas y entregarte una lista corta. |
| Preparar una candidatura | Adaptar el CV con hechos comprobables y esperar tu aprobación del destinatario y los documentos. |
| Delegar postulaciones | Verificar los límites que autorizaste sobre portales, cargos, archivos, cupo diario y vigencia antes de cada envío. |
| Hacer seguimiento | Revisar mensajes pertinentes si lo autorizas. Responder y agendar reuniones requieren permisos separados. |

Un agente es suficiente. Si usas varios, comparten un registro privado, se turnan en los portales y reservan cada vacante antes de enviar. Si el resultado de un envío es incierto deben verificar el acuse antes de reintentar. El código del proyecto nunca envía postulaciones. Cuando varios agentes, o tú, registran cambios en la misma postulación, cada evento del historial puede incluir un `actor` opcional que nombra a quien lo registró, por ejemplo `"human"` o el nombre del agente. Consulta el [contrato del registro](docs/registro.md).

**Protege tu búsqueda.** Mantén tu CV, criterios reales, postulaciones, credenciales y enlaces privados fuera del proyecto público, sus copias públicas, incidencias y solicitudes de cambios.

## Ayúdame a probar la beta

Prueba una tarea y [cuéntame en qué paso te atascaste](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml). También puedes dejar dos líneas en [este hilo](https://github.com/AndiBird/job-search-relay/discussions/6): si te funcionó, con qué agente la probaste y si te trabaste en algún paso. Usa solo ejemplos ficticios. Para asuntos delicados, sigue las [instrucciones de reporte privado](SECURITY.md).

## Para agentes y desarrolladores

**Si eres el agente que recibió este enlace**, sigue [SKILL.es.md](SKILL.es.md) o [SKILL.md](SKILL.md) en el idioma de la persona, y [AGENTS.md](AGENTS.md). Pregunta solo lo imprescindible en un mensaje breve. Busca en cuanto conozcas el cargo y la ubicación. Elige los portales y usa las cuentas autorizadas desde la primera ronda. Pide permiso antes de crear cada cuenta. Haz la demo solo si te la piden.

- Consulta la [guía para agentes](SKILL.es.md), el [contrato del registro](docs/registro.md) y las [herramientas de desarrollo](docs/desarrollo.md).
- Ejecuta `node relay.mjs demo` sin instalar paquetes. `node relay.mjs init ../mi-registro` crea una plantilla inactiva fuera del proyecto. Comprueba el acceso antes de añadir datos.
- Revisa [cómo contribuir](CONTRIBUTING.md) y los [cambios por versión](CHANGELOG.md).

### Instalación en un agente compatible

Pegar el enlace del repositorio en el chat no instala nada. Estos comandos son solo para quien quiera instalar la guía en un agente compatible. Job Search Relay es código abierto bajo la [licencia Apache 2.0](LICENSE). Conserva [LICENSE](LICENSE) y [NOTICE](NOTICE) en cualquier copia instalada.

**CLI de skills.** Copia el repositorio, incluidos `SKILL.md`, `SKILL.es.md`, `LICENSE` y `NOTICE`.

```sh
npx skills add AndiBird/job-search-relay
```

**OpenClaw, desde Git.** Las instalaciones desde Git esperan `SKILL.md` en la raíz del origen, que es donde está en este repositorio. Copia el repositorio, incluidos `SKILL.md`, `SKILL.es.md`, `LICENSE` y `NOTICE`.

```sh
openclaw skills install git:AndiBird/job-search-relay@main
```

**Hermes Agent.** Pásale a Hermes la URL raw en Markdown de `SKILL.es.md`: [https://raw.githubusercontent.com/AndiBird/job-search-relay/main/SKILL.es.md](https://raw.githubusercontent.com/AndiBird/job-search-relay/main/SKILL.es.md). Hermes instala solo `SKILL.es.md` como un único archivo. No copia `LICENSE`, `NOTICE` ni `SKILL.md`. Conserva la cabecera de atribución, y conserva [LICENSE](LICENSE) y [NOTICE](NOTICE) de este repositorio si distribuyes copias. Hermes Agent 0.19.0, la versión de PyPI, rechaza esta URL en su revisión de instalación porque la guía menciona `AGENTS.md`. Desde Hermes 1.0, la revisión solo anota esa mención como informativa. Todavía no se ha probado una instalación completa con Hermes 1.x. Con 0.19.0, empieza en el chat sin instalar nada, o usa `npx skills` u OpenClaw.

**Claude Code.** El repositorio incluye un manifiesto de plugin, [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json), y mantiene `SKILL.md` en la raíz como única fuente de la guía, junto a `SKILL.es.md`, `LICENSE` y `NOTICE`. No hay una carpeta `skills/` aparte.

Después de instalar, comprueba que la copia siga incluyendo [LICENSE](LICENSE) y [NOTICE](NOTICE). Si no los incluye, conserva ambos archivos de este repositorio junto a la guía instalada.

## Licencia

Este proyecto es código abierto bajo la [licencia Apache 2.0](LICENSE). Conserva [NOTICE](NOTICE) en las copias e identifica las modificaciones.
