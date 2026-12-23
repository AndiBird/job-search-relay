# Job Search Relay

**Dale este enlace a tu agente. Recibe una lista corta de oportunidades y una explicación de por qué vale la pena postularte.**

[English](README.en.md) · [Guía para agentes](SKILL.md) · [Demo interactiva](Job-Search-Relay.html) · [Uso comercial](COMMERCIAL.md)

Creado por **[Andrés Mauricio Pájaro Solano · @AndiBird](https://github.com/AndiBird)**. Uso personal gratuito con atribución. Tu sueldo es tuyo.

## Nuevo en v1.1 · Tu búsqueda en vivo

**¿Qué encontró tu agente y por qué descartó esa vacante?** Abre el panel privado, filtra por agente y sigue cada candidatura desde la reserva hasta la entrevista o la oferta. El navegador se actualiza con los cambios que el agente registra. Funciona en tu equipo, incluso si los agentes trabajan desde otros dispositivos con tu registro privado de GitHub.

![Panel local con dos agentes, vacantes descartadas y una entrevista. Datos ficticios.](docs/panel.webp)

[Conectar mi registro y ver los requisitos](docs/panel.md) · [Formato para agentes](docs/actividad.md) · [Ver los cambios](CHANGELOG.md)

Pídele a tu agente «Configura el panel local de Job Search Relay siguiendo docs/panel.md y comprueba que muestre mi historial». Para probarlo con datos ficticios, desde la raíz del proyecto con Node.js 22 o posterior ejecuta lo siguiente.

```sh
npm ci --ignore-scripts
npm run dashboard -- --demo --open
```

El panel es opcional. El chat y la demo HTML siguen funcionando sin instalar paquetes.

## Empieza en el chat que ya usas

Copia este mensaje en tu conversación con Dots, Grok Bot, Muse AI u otro asistente que pueda leer instrucciones. Puedes hacerlo sin instalar nada.

```text
Lee SKILL.md en https://github.com/AndiBird/job-search-relay
Quiero buscar trabajo en privado. Primero haz la demo con los seis avisos
ficticios y dime qué puedes hacer en este chat. Después pregúntame solo
lo que te falte para encontrar hasta tres opciones que encajen conmigo.
No envíes postulaciones, no contactes a nadie ni publiques datos.
```

Si tu agente no abre enlaces, adjunta [SKILL.md](SKILL.md) y dile «Sigue esta guía y empieza por la demostración». Si solo admite texto, pega la guía. El agente debe indicarte si puede navegar, guardar el historial o programar tareas. Las capacidades dependen de la cuenta y del proveedor. No hay integraciones oficiales con las marcas mencionadas.

> **Este repositorio es público.** Nunca subas aquí tu hoja de vida, tus preferencias, enlaces privados o candidaturas. Un agente que empieza preguntándote por una contraseña no está siguiendo la guía.

## Así debería responderte

> **Priorizaría Lumen Sur.** Acepta trabajo remoto desde Perú y ofrece entre USD 2.400 y 2.800 al mes. Tu proyecto de inventario demuestra las dos competencias principales, SQL y tableros. Hay que confirmar el tipo de contrato.
>
> Vi seis avisos. Uno está repetido, uno omite el salario, uno exige guardias y otro pide dinero. El último ya tiene un envío sin confirmar, así que comprobaría el acuse antes de hacer nada más.
>
> **¿Preparo un borrador para Lumen Sur?** Aún no se ha enviado nada.

Es un ejemplo ficticio. Para experimentar, descarga [Job-Search-Relay.html](Job-Search-Relay.html) con el botón de descarga de GitHub y ábrelo en un navegador moderno. Sube el salario mínimo a USD 2.600 y observa por qué la oferta pasa a verificación. Prueba «Empezar» para copiar un mensaje en español o inglés. Funciona sin conexión y sin ingresar datos personales.

## Elige cuánto delegar

| Lo que necesitas | Díselo así | Qué queda pendiente |
| --- | --- | --- |
| Descubrir oportunidades | «Dame tres opciones verificadas. Indica la fuente, los requisitos que cumplo y lo que falta confirmar». | Tú eliges cuáles preparar. |
| Preparar una candidatura | «Adapta mi CV con hechos comprobables y muéstrame los cambios». | Tú apruebas el contenido y el destinatario antes de compartir datos. |
| Delegar con límites | «Propón un permiso con portales, condiciones, CV, cupo diario y fecha de fin. Espera mi aprobación». | El agente comprueba permiso, registro y herramientas para cada envío. |
| Retomar la búsqueda | «Dime qué cambió desde el último resumen, qué vence y qué decisión necesitas de mí». | El acceso al correo y a la agenda se autoriza por separado. |

**Para empezar basta un agente.** Puedes añadir otros a un mismo registro privado. El bloqueo coordina el acceso a portales y la reserva protege cada candidatura. Si dos agentes encuentran el mismo anuncio por caminos distintos, deben compartir un único expediente. Si después del clic falta un acuse, se marca como incierto y se bloquea el reenvío.

## Qué incluye

| Si quieres… | Abre… |
| --- | --- |
| Dar instrucciones a un asistente | [Guía autocontenida](SKILL.md) y [ejemplos de conversación](docs/conversaciones.md) |
| Usar uno o varios agentes con historial | [Configuración del registro privado](docs/registro.md) |
| Comprobar los filtros con datos de prueba | [Ejemplo ejecutable](examples/demo.mjs) y [herramientas opcionales](docs/desarrollo.md) |
| Entender los límites de privacidad | [Seguridad y recuperación](SECURITY.md) |
| Sugerir una mejora | [Cómo contribuir](CONTRIBUTING.md) y [cambios por versión](CHANGELOG.md) |

## Para quienes desarrollan herramientas

La demostración de consola usa solo Node.js 22 o posterior. Para las pruebas del panel instala también las dependencias.

```sh
node relay.mjs demo
npm ci --ignore-scripts
node --test
```

El código evalúa datos estructurados, revisa el registro y proporciona controles de coordinación. El agente aporta la lectura de portales, la valoración de pruebas, los documentos y los permisos. El proyecto no inicia sesiones, envía formularios ni programa tareas por sí mismo.

## Autoría y uso comercial

Job Search Relay tiene el código disponible públicamente bajo una [licencia propia](LICENSE). Puedes estudiarlo, modificarlo y compartirlo sin fines comerciales conservando el [reconocimiento](NOTICE). Para monetizarlo necesitas **permiso escrito previo del creador y una comisión acordada**. [Solicitar licencia comercial](COMMERCIAL.md).
