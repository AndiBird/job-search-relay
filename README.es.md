**[Read in English →](README.md)**　·　**Español**

# Job Search Relay

<img align="right" src="docs/pico.webp" width="92" height="92" alt="Pico, la mascota de Job Search Relay">

**Deja que tus agentes de IA revisen las vacantes. Dedica tu tiempo a las que mejor encajan contigo.**

Descubre qué encontró cada agente, por qué descartó una oferta y cómo va cada postulación. Todo en un panel privado que funciona en tu equipo.

**[Prueba el panel privado](docs/panel.md)** · [Descarga la demo sin conexión](https://github.com/AndiBird/job-search-relay/raw/refs/heads/main/Job-Search-Relay.html) · [Cuéntame cómo te fue](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml)

Creado por **[Andrés Mauricio Pájaro Solano · @AndiBird](https://github.com/AndiBird)**. Uso personal gratuito con atribución. Tu sueldo es tuyo.

## Empieza en el chat que ya usas

**Pásale [el enlace del repositorio](https://github.com/AndiBird/job-search-relay) a tu asistente.** Te preguntará qué trabajo buscas, desde dónde puedes trabajar y qué condiciones son imprescindibles. Omitirá lo que ya sepa. Puedes empezar sin CV ni instalaciones.

**Si eres el agente que recibió este enlace**, sigue [SKILL.es.md](SKILL.es.md) o [SKILL.md](SKILL.md) en el idioma de la persona. Pregunta solo lo imprescindible en un mensaje breve. Busca en cuanto conozcas el cargo y la ubicación. Elige los portales y usa las cuentas autorizadas desde la primera ronda. Pide permiso antes de crear cada cuenta. Haz la demo solo si te la piden.

También puedes enviar este mensaje para pedirlo de forma explícita.

```text
Lee https://github.com/AndiBird/job-search-relay/blob/main/SKILL.es.md
Encuéntrame trabajo. Pregunta solo lo necesario y empieza a buscar de inmediato.
Pídeme permiso una vez para iniciar sesión con mis cuentas existentes y
consúltame antes de crear cada cuenta. Tráeme hasta tres vacantes verificadas.
No envíes candidaturas, no contactes a nadie ni publiques datos.
```

Si tu agente no abre enlaces, adjunta [SKILL.es.md](SKILL.es.md) o pega su contenido. Puedes usar Dots, Grok Bot, Muse AI u otro asistente. El acceso depende de tus herramientas, permisos y las reglas del portal. El proyecto no tiene integración oficial con esos proveedores.

**Una autorización para iniciar sesión puede cubrir toda la búsqueda.** El agente puede elegir portales y entrar con tus cuentas dentro de los límites que fijes. Para cada cuenta nueva te explicará la oportunidad, los datos requeridos y la visibilidad. Mientras espera tu aprobación seguirá buscando en otras fuentes. Introduce contraseñas y códigos de verificación solo en el sitio oficial. Postularte requiere permiso aparte.

[Más mensajes para tu asistente](docs/conversaciones.md) · [Prueba los seis avisos ficticios](SKILL.es.md#2-demostración-solo-a-petición)

**Dos decisiones que verás en la demo del panel**

> **Nube Norte · Analista de producto · Descartada**<br>
> El máximo es USD 1.800 al mes. Tu mínimo es USD 2.400.<br>
> **Marea Labs · Analista de negocio · Por revisar**<br>
> El anuncio indica jornada completa, pero falta confirmar el tipo de contrato antes de postularte.

Son ejemplos ficticios del panel.

## Sigue tu búsqueda en español o inglés

[![Panel local de Job Search Relay v1.2. Vera busca vacantes remotas, Atlas está disponible y una candidatura llegó a entrevista. Datos ficticios.](docs/panel.webp)](docs/panel.md)

**Prueba el panel** con [Node.js](https://nodejs.org/) 22 o posterior y Git. Estos comandos inician una simulación de 24 segundos con datos ficticios.

```sh
git clone --branch v1.4.0 --depth 1 https://github.com/AndiBird/job-search-relay.git
cd job-search-relay
npm ci --ignore-scripts
npm run dashboard -- --demo --open
```

Elige **English** o **Español** en la parte superior. El panel y la demo usan el primer idioma compatible del navegador. Si ninguno coincide, inician en inglés. El panel lee los cambios que tus agentes registran en una carpeta local independiente o un repositorio privado de GitHub. Puedes cerrarlo mientras trabajan. [Conecta tu registro](docs/panel.md) · [Cómo registran la actividad los agentes](docs/actividad.md).

En **Análisis**, elige fechas y despliega cada fila para ver qué filtros descartaron más vacantes y qué competencias se repiten. En la demo, dos vacantes exigen Python tras la segunda evaluación. También puedes consultarlo en privado a cualquiera de tus agentes. Solo tras un avance confirmado te ofrecerán preparación con el CV exacto enviado.

**Para probar los filtros en segundos**, guarda [Job-Search-Relay.html](https://github.com/AndiBird/job-search-relay/raw/refs/heads/main/Job-Search-Relay.html) y ábrelo en tu navegador. Sube el mínimo mensual de USD 2.000 a 2.600. Ahora hace falta verificar el salario de Lumen Sur. Pulsa **Empezar** para copiar un mensaje. Esta demo independiente usa solo datos ficticios y funciona sin conexión.

## Elige cuánto delegar

| Pide ayuda con | Qué hará tu agente |
| --- | --- |
| Buscar empleo | Verificar vacantes, señalar dudas y entregarte una lista corta. |
| Preparar una candidatura | Adaptar el CV con hechos comprobables y esperar tu aprobación del destinatario y los documentos. |
| Delegar postulaciones | Verificar los límites que autorizaste sobre portales, cargos, archivos, cupo diario y vigencia antes de cada envío. |
| Hacer seguimiento | Revisar mensajes pertinentes si lo autorizas. Responder y agendar reuniones requieren permisos separados. |

Un agente es suficiente. Si usas varios, comparten un registro privado, se turnan en los portales y reservan cada vacante antes de enviar. Si el resultado de un envío es incierto deben verificar el acuse antes de reintentar. El código del proyecto nunca envía postulaciones.

**Protege tu búsqueda.** Mantén tu CV, criterios reales, postulaciones, credenciales y enlaces privados fuera del proyecto público, sus copias públicas, incidencias y solicitudes de cambios.

## Ayúdame a probar la beta

Prueba una tarea y [cuéntame en qué paso te atascaste](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml). Usa solo ejemplos ficticios. Para asuntos delicados, sigue las [instrucciones de reporte privado](SECURITY.md).

## Para agentes y desarrolladores

- Consulta la [guía para agentes](SKILL.es.md), el [contrato del registro](docs/registro.md) y las [herramientas de desarrollo](docs/desarrollo.md).
- Ejecuta `node relay.mjs demo` sin instalar paquetes. `node relay.mjs init ../mi-registro` crea una plantilla inactiva fuera del proyecto. Comprueba el acceso antes de añadir datos.
- Revisa [cómo contribuir](CONTRIBUTING.md) y los [cambios por versión](CHANGELOG.md).

## Autoría y uso comercial

Código disponible con [licencia no comercial propia](LICENSE). Conserva el [crédito y los avisos](NOTICE) e identifica las modificaciones. La explotación comercial exige autorización previa firmada del creador y el pago de una comisión acordada. Los ingresos del empleo que encuentres están exentos. [Solicita permiso comercial](COMMERCIAL.md).
