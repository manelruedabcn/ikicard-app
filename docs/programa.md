# «Un mes conociendo tu ikigai» — programa gratuito de 4 semanas

Continuación del [Inventario honesto](inventario.md). Se entra con cuenta desde
la página del programa o al terminar el test. El flujo anterior por correo
se conserva para las inscripciones antiguas. Es la herramienta de
conversión del embudo: quien llega al final ha trabajado un mes y conoce a Manel.

## Cómo funciona

- **Con cuenta.** Para hacer el programa hay que tener cuenta (con Google, un
  clic). «Empezar el mes gratis» —en la página del programa o al final del
  test— lleva a `/[locale]/programa/empezar` (con `?intento=<id>` si viene del
  test). Sin sesión, pasa por el registro (`/login?modo=registro&next=…`) y
  vuelve. Con sesión, `inscribirConCuenta()` crea la inscripción **activa**
  directamente (la cuenta ya verifica el correo: no hace falta «Confirmar mi
  plaza»), da la herramienta **«programa»** en el panel (`entitlements`) y
  envía la bienvenida. Sin test, el calendario espera y se envía un único
  recordatorio cuando han pasado 48 horas desde la confirmación. Si viene del test, ese intento es su punto de partida y
  su devolución se le envía al correo.
- **El panel del programa (`/[locale]/mes`)**: calendario de las cuatro
  semanas (cada correo se abre el día que sale), el mismo contenido de los
  correos, los campos de su **libreta** (`programa_respuestas`, RLS por
  usuario: solo los ve quien los escribe; se guardan solos; «Tu libreta» los
  junta en orden y se pueden borrar) y el «¿lo has hecho?» del jueves con
  botones. Campos por correo: `PROGRAMA_LIBRETA` en `lib/programa.ts`.
- **Correos** de quien tiene cuenta: llevan «Abrir tu mes» tras el primer
  párrafo; el cierre le cita su frase del primer día y su «Cuando el ruido
  baja, yo soy…», si las escribió en el panel.
- El flujo anterior solo por correo (`/api/programa/inscribir`, botón
  «Confirmar mi plaza») sigue funcionando para quien ya se apuntó así, pero
  ninguna página lo usa ya.
- **Flujo anterior por correo** (solo para inscripciones antiguas).
  Las dos entradas siguientes describen ese flujo; las páginas actuales usan cuenta.
  **Dos entradas al mismo programa** (columna `origen`):
  - **Test** (`origen = test`): al acabar el test, el recuadro final presenta
    el programa como siguiente paso. «Empezar el mes gratis» lo pide; «Solo
    envíame esta devolución», no.
  - **Página del programa** (`/[locale]/programa`, `origen = programa`): para
    redes, talleres, newsletter o QR. Solo pide el correo; llega «Confirma tu
    plaza» por separado (reenvío limitado a uno cada 10 minutos). Al confirmar,
    la bienvenida le pide **hacer el test primero** con su enlace personal
    (`/inventario?prog=token`): ese test es su punto de partida, se guarda como
    `first_answers` y la devolución se le envía sola a su correo. Si llega al
    primer correo semanal sin test, la semana 1 se lo vuelve a pedir.
  - El mismo enlace personal repite el test en la semana 4. Antes de la
    semana 4, repetirlo no compara nada.
- **Doble confirmación:** pedir el programa crea la inscripción **pendiente**.
  El correo de la devolución abre con un recuadro «Confirma tu plaza» y un
  botón; solo al pulsarlo entra en el programa (`/api/programa/confirmar`).
  Quien no lo pulsa recibe su devolución y nada más. Si tiene sesión en la
  app con ese mismo correo ya verificado, entra directamente. Repetir el test
  antes de confirmar actualiza la misma pendiente (mismo enlace).
- **Inicio:** para las nuevas inscripciones las cuatro semanas empiezan al
  terminar el test inicial (fecha de Madrid). Si ya lo hizo al apuntarse,
  empiezan al confirmar la inscripción. Semana 1 se envía al momento; si
  falla, la tarea programada la recupera. Semanas 2, 3 y 4 a los 7, 14 y 21
  días del inicio, y cierre el día 28. El panel espera al test y no muestra
  fechas provisionales como si las semanas ya hubieran empezado.
- **Compatibilidad:** quien ya recibió `semana1` conserva su calendario,
  aunque todavía no tenga el test. No se borran envíos ni se reinician sus
  fechas. Completar el primer test más tarde solo fija un inicio nuevo si
  aún no se había enviado esa primera semana.
- **Correos:** bienvenida + cuatro semanales + cuatro de mitad de semana +
  cierre = diez. Además, un recordatorio si falta el test a las 48 horas y
  los avisos de encuentros que correspondan. La bienvenida y la primera
  semana se intentan al confirmar/terminar el test. Los restantes salen
  **a partir de las 8:00 de Madrid**, en la siguiente ejecución disponible
  de GitHub Actions (cada hora). No se promete una hora exacta de entrega.
- **Servicio de envío:** Resend. Los correos del programa salen como
  `Manel Rueda <manel@ikigaier.com>` (variable `PROGRAMA_FROM` para cambiarlo);
  el resto de correos de la app, como `IKIGAIER <hola@ikigaier.com>`.
  Es distinto del SMTP de Brevo configurado en Gmail para el correo manual.

Cuatro semanas con nombre humano. Por debajo siguen las cuatro fases del
sistema (Despertar · Descender · Atravesar · Retornar) y sus umbrales del
mazo; **las fases nunca se nombran**. La PNL también va por debajo
(atención de estado, reencuadre de la intención positiva, preguntas de
precisión sobre la frase madre, gesto ancla) y **ningún término suyo aparece**.
Libros: IKIGAI = «El Ikigai que no te contaron»; NOTODO = «No todo lo que te
frena es tuyo».

| Día | Correo | Contenido | Fuente |
|---|---|---|---|
**Versión de diciembre de 2026** (revisada con Manel el 04-12-2026). Criterios:
el mes es para **conocerte**; probar es del curso (Plan de 30 días) y mantener,
del Viaje. Por eso salen del mes el VOLver, «Tu ikigai en el tiempo», «Encuentra
tu cotidiano», la acción mínima diaria y la revisión mensual, que están en el
curso. Un solo hilo (la frase madre), un ejercicio por semana que el jueves
refuerza, y un solo hábito al final (el gesto de cada noche). Marco ikigaier:
practicar el ikigai, no buscarlo. Cada semana anuncia la siguiente. Dos
historias de Manel sacadas de sus libros (los cuarenta y pocos, de «La
bisagra»; las galletas, de NOTODO).

| Día | Correo | Contenido | Fuente |
|---|---|---|---|
| 0 (al terminar el test) | Semana 1 · Lo que ya hay | Ejercicio de su test + frase ancla del primer día + historia de los cuarenta y pocos (las dos mitades) | Su devolución · IKIGAI «La bisagra» · cita IKIGAI cap. 1 |
| 3 (mitad de semana) | Jueves 1 | ¿Qué has notado que no esperabas? + «¿lo has hecho?» | — |
| 7 | Semana 2 · Lo que hay debajo | Historia de las galletas · La autopsia amable con dos intentos (frase madre) · Encontrar la voz (de quién, qué edad) · aviso «no soy terapeuta» | NOTODO caps. 2 y 7 |
| 10 | Jueves 2 | Las tres preguntas (de quién es la voz, qué protegía, si protege hoy algo en peligro) + frase de cierre | NOTODO cap. 10 |
| 14 | Semana 3 · Hacer distinto | Umbral: leer en voz alta la frase de cierre · su hijo en La Voz Kids · La conducta mínima (un paso contra la frase madre) | NOTODO cap. 11 |
| 17 | Jueves 3 | Qué pasó de verdad · preguntas a la frase madre (¿siempre?, ¿según quién?, la excepción) | NOTODO cap. 11 |
| 21 | Semana 4 · Volver a ti | Repetir el test y comparar · releer la libreta · Los momentos sin ruido («Cuando el ruido baja, yo soy…») y el suyo, escribir · un gesto cada noche | NOTODO cap. 3 · IKIGAI cap. 4 (Emiko) |
| 24 | Jueves 4 | El gesto de cada noche, pegado a algo de siempre + invitación a responder con su frase | — |
| 28 | Cierre | Lo que tiene ahora en la libreta · el gesto · curso (solo si `PROGRAMA_CURSO_URL`), libros, taller, PASO, responder | Epílogo |

`ejerciciosSemana3` en `lib/programa-server.ts` sigue calculándose, pero la
semana 3 ya no lo usa. Los campos de la libreta de la versión anterior
(`PROGRAMA_LIBRETA_ANTERIOR`) ya no se piden, pero se siguen mostrando a quien
los escribió.

Historias de Manel por semana, todas de sus libros: semana 1, los cuarenta y
pocos (IKIGAI, «La bisagra»); semana 2, las galletas (NOTODO cap. 2); semana 3,
su hijo en La Voz Kids, la sentencia que no llegó (NOTODO cap. 2); semana 4,
escribir como su momento sin ruido (NOTODO, cierre).

**Cierre, decidido el 04-12-2026:** quien al releer la libreta encuentra una
decisión aplazada puede contársela a Manel respondiendo o con el botón
«Cuéntamelo» (abre un correo a manel@ikigaier.com con el asunto escrito). Manel
lee y contesta.

- **«¿Has hecho el ejercicio de esta semana?»** (correos del jueves): un clic
  con «Sí · A medias · Esta semana no». **No bloquea nada**: el correo de la semana siguiente
  llega igual; si respondió «no» o «a medias», empieza reconociéndolo («No
  pasa nada si la semana pasada no pudo ser…»). Se guarda en
  `programa_checkins` y sirve para saber quién se implica de verdad. Como
  algunos gestores de correo abren los enlaces solos para analizarlos, el
  clic solo se registra cuando el navegador de la persona lo confirma.
- Si la tarea programada falla varios días, los correos de inicio de semana y el cierre pendientes
  se recuperan, pero un recordatorio de jueves atrasado se descarta.

- **Encuentros en grupo** (opcionales, online): se dan de alta en la tabla
  `programa_encuentros` (fecha y hora, enlace, lengua; vacía = todas). A cada
  persona se le invita a los que caen dentro de su mes (30 días desde su
  inicio): aparecen en los correos de bienvenida y de las semanas 2 y 4 (si no hay ninguno,
  esos correos solo dicen «si los hay, te aviso»), y se
  avisa **la víspera** con su propio correo.
- **Semana 4:** el enlace `…/inventario?prog=<token>` guarda el nuevo intento
  como final y muestra «Hace un mes y hoy»: solo las respuestas que han
  cambiado, una al lado de la otra, sin interpretar.
- **PASO (en el cierre):** por defecto, el enlace lleva directo a `/paso`, sin
  registro (y se invita a crear cuenta). Con `PROGRAMA_PASO_CON_CUENTA=1`, lleva
  a registrarse/entrar y vuelve a `/paso`; con sesión, el resultado queda
  guardado (y IKIBOARD lo lee). Activarlo **solo** cuando el correo de
  verificación de cuentas de Supabase funcione (servidor de correo propio). El
  correo aclara que la «máscara» de PASO es la forma adaptada de actuar, no
  las siete máscaras del libro (que quedan para el curso).
- **Cierre:** el botón del curso usa `PROGRAMA_CURSO_URL` (variable de
  entorno). Mientras no exista, lleva a la página de talleres de cada lengua.

Reglas de contenido: en el mes no entran el miedo, las máscaras ni el diálogo
interno como temas (son del curso), ni cartas del mazo (son del Viaje). Sin
rachas ni reproches: si alguien se salta una semana, el siguiente correo llega igual.

## Datos

`migrations/programa.sql` (requiere `inventario.sql`). RLS sin políticas: solo
el servidor.

- `programa_inscripciones`: una por persona y edición; una sola **activa** por
  email. Guarda las respuestas y el ejercicio con los que entró, el token del
  enlace de la semana 4 y los intentos inicial y final.
- `programa_envios`: aceptación del proveedor por inscripción + mensaje.
  Las filas `reserva:<mensaje>` son reservas temporales, no correos enviados;
  caducan tras 15 minutos y no se cuentan en administración. Tras aceptar
  Resend, se registra la fila definitiva. Se usa también una clave estable
  de idempotencia de Resend para reintentos inmediatos. No equivale a una
  garantía de entrega ni de apertura: para eso se consulta el proveedor.
  Su protección de idempotencia tiene una ventana limitada; una caída larga
  entre aceptación y registro necesita contrastarse con los registros de
  Resend antes de reenviar manualmente.
- `programa_encuentros`: los encuentros, que da de alta Manel.
- `programa_checkins`: la respuesta de un clic de cada jueves (semana 1-4).

Baja: cada correo lleva un enlace firmado `prog:<id>` que pasa la inscripción
a `baja` (no toca el consentimiento de marketing, que es aparte). CRM: origen
`programa`, etiqueta «Un mes conociendo tu ikigai». Quien empieza desde la
plantilla ikigai de la web (`/programa/empezar?src=plantilla`) queda con
`origen = plantilla` en la inscripción y suma el origen `plantilla` en el CRM.
Cualquier otro `src` se ignora en esa ruta.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Calendario (sin texto) | `lib/programa.ts` |
| Textos de los correos (castellano, catalán, inglés) | `lib/programa-content.ts` |
| Inscribir, construir y enviar sin duplicados | `lib/programa-server.ts` |
| Plantilla del correo | `sendProgramaEmail` en `lib/email.ts` |
| Tarea programada | `app/api/cron/programa` + `.github/workflows/programa.yml` |
| Casilla de inscripción y comparación de la semana 4 | `app/[locale]/inventario/` |

## Pendiente de revisión de Manel

Todos los textos de `lib/programa-content.ts` que no son citas ni ejercicios
del libro (bienvenida, frases de unión, cierre, aviso de encuentro) y las
traducciones al catalán y al inglés.

## Panel de administración

`/es/admin/programa` (botón «Programa · un mes» en Administración):

- El embudo: tests de ikigai hechos, emails dejados, personas en el programa,
  terminadas, cuántas repitieron el test y bajas.
- Cada persona: lengua, fecha de inicio, semana en curso, lo que respondió cada
  jueves y si repitió el test.
- Los encuentros en grupo: alta (fecha y hora de Madrid, enlace, lengua, nota
  interna) y borrado, sin entrar en Supabase.

## Correcciones y verificación · 17/11/2026

- Bienvenida fallida: ya se reintenta después del día de alta.
- Un fallo al leer el historial de envíos detiene la ejecución: no se supone
  que todo está pendiente. Los errores de envío hacen fallar la tarea para
  que queden visibles en GitHub Actions.
- Si el cierre llegó a registrarse pero falló completar la inscripción,
  la siguiente ejecución recupera el estado sin volver a enviar el cierre.
  Una reserva ajena no se interpreta como un cierre enviado.
- Administración muestra personas pendientes del test, número de envíos
  registrados y fecha del último. No presenta esos datos como aperturas.
- La web enlaza directamente al registro del programa; la entrada de la app
  no se indexa. La promesa ES/CA/EN es de dos correos semanales más bienvenida
  y cierre. El curso solo se ofrece en los correos si tiene URL configurada.
- Pruebas sin destinatarios reales: `npm test`. Cubren calendario, espera,
  48 horas y cambio horario, compatibilidad con inscripciones anteriores,
  reservas y reintentos, primera semana, semana 4, cierre y errores.
- Verificación de compilación y tipos: `npm run build`.

No se han cambiado DNS, SMTP, claves ni tablas de Supabase. El seguimiento
individual de entregas, rebotes, aperturas y clics sigue correspondiendo a
Resend; no se ha activado seguimiento adicional de personas.

## Aperturas y clics (04-12-2026)

Cada correo del programa lleva etiquetas de Resend (`tipo=programa`,
`mensaje=<semana1…>`, `inscripcion=<id>`); el seguimiento del test, `tipo=seguimiento`.
Resend avisa de cada evento a `/api/resend/webhook` (firma con
`RESEND_WEBHOOK_SECRET`) y se guarda en `email_eventos`; la vista `email_resumen`
da una fila por correo (enviado, entregado, primera apertura, aperturas, clics,
rebote). Ver `migrations/email-eventos.sql`. La apertura es orientativa (Apple
Mail la marca sola; quien no carga imágenes no la registra); los botones de un
clic (`programa_checkins`, `inventario_seguimientos`) son la señal fiable.
