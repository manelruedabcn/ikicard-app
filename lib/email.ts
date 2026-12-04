import { Resend } from 'resend'
import { DIMS, getPasoPatterns, getLocalizedPatron, type Dim, type InformePaso } from '@/lib/paso-content'
import { calcularSegmentos } from '@/lib/paso-segments'
import { generarNarrativa } from '@/lib/paso-narrativa'
import { generarTitulares } from '@/lib/paso-titulares'
import { getRareza } from '@/lib/paso-rareza'
import { getInvCopy, type InvDevolucion } from '@/lib/inventario-content'
import { getProgramaTexts, type ProgramaMail } from '@/lib/programa-content'
import { getSeguimientoTexts, SEGUIMIENTO_RESPUESTAS, type SeguimientoRespuesta } from '@/lib/inventario-seguimiento-content'

// El cliente se crea al primer envío, no al cargar el módulo: así la
// compilación no exige RESEND_API_KEY (los despliegues de prueba no la tienen).
let client: Resend | null = null
function resend(): Resend {
  return (client ??= new Resend(process.env.RESEND_API_KEY))
}

const FROM = 'IKIGAIER <hola@ikigaier.com>'
// Los correos del programa van firmados por Manel y salen a su nombre: las
// respuestas («La leo yo») le llegan directamente. Se puede cambiar sin tocar
// código con PROGRAMA_FROM.
const FROM_PROGRAMA = process.env.PROGRAMA_FROM || 'Manel Rueda <manel@ikigaier.com>'
const APP_URL = 'https://app.ikigaier.com'

type Lang = 'es' | 'ca' | 'en'

function shell(inner: string): string {
  return `
  <div style="background:#FDFBF7;padding:32px 0;font-family:Georgia,'Times New Roman',serif;color:#272727;">
    <div style="max-width:520px;margin:0 auto;padding:0 24px;">
      <p style="letter-spacing:0.3em;font-size:13px;color:#272727;text-align:center;margin:0 0 28px;">IKIGAIER</p>
      ${inner}
    </div>
  </div>`
}

function button(href: string, label: string): string {
  return `<div style="text-align:center;margin:28px 0;">
    <a href="${href}" style="display:inline-block;background:#272727;color:#FDFBF7;text-decoration:none;font-size:12px;letter-spacing:0.2em;padding:16px 32px;">${label}</a>
  </div>`
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[char] || char)
}

// ── Enrollment (al comenzar el Viaje) ────────────────────────
const enrollmentCopy: Record<Lang, { subject: string; html: (unsubUrl: string) => string }> = {
  es: {
    subject: 'Has comenzado tu Viaje de 20 días',
    html: unsubUrl => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Has comenzado tu Viaje</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        Durante los próximos 20 días caminas contigo. Cada día recibes tres cartas —mañana, mediodía y noche— y de cada una te llevas una palabra.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        No hay atajos. Si un día no apareces, ese día se pierde: forma parte del viaje. Ve a tu ritmo, pero ve cada día.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        Atraviesas cuatro fases: <em>Despertar, Descender, Atravesar y Retornar</em>. Al final tendrás el mapa completo de tu viaje.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        Te enviaré un recordatorio suave cada mañana para que no pierdas el día.
      </p>
      ${button(APP_URL, 'ABRIR MI VIAJE')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        Si no quieres recibir recordatorios, <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">desactívalos aquí</a>.
      </p>
    `),
  },
  ca: {
    subject: 'Has començat el teu Viatge de 20 dies',
    html: unsubUrl => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Has començat el teu Viatge</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        Durant els propers 20 dies camines amb tu. Cada dia reps tres cartes —matí, migdia i nit— i de cadascuna te n'emportes una paraula.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        No hi ha dreceres. Si un dia no hi apareixes, aquell dia es perd: forma part del viatge. Ves al teu ritme, però ves-hi cada dia.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        Travesses quatre fases: <em>Despertar, Descendir, Travessar i Retornar</em>. Al final tindràs el mapa complet del teu viatge.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        T'enviaré un recordatori suau cada matí perquè no perdis el dia.
      </p>
      ${button(APP_URL, 'OBRIR EL MEU VIATGE')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        Si no vols rebre recordatoris, <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">desactiva'ls aquí</a>.
      </p>
    `),
  },
  en: {
    subject: 'You have begun your 20-day Journey',
    html: unsubUrl => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">You have begun your Journey</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        For the next 20 days you walk with yourself. Each day you receive three cards —morning, midday and night— and from each one you keep a word.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        No shortcuts. If you don't show up one day, that day is lost: it's part of the journey. Go at your pace, but go every day.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        You move through four phases: <em>Awaken, Descend, Cross and Return</em>. At the end you'll have the full map of your journey.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        I'll send you a gentle reminder each morning so you don't lose the day.
      </p>
      ${button(APP_URL, 'OPEN MY JOURNEY')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        If you'd rather not get reminders, <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">turn them off here</a>.
      </p>
    `),
  },
}

// ── Recordatorio diario ──────────────────────────────────────
const reminderCopy: Record<Lang, { subject: (day: number) => string; html: (day: number, unsubUrl: string) => string }> = {
  es: {
    subject: day => `Tu Viaje · Día ${day} de 20`,
    html: (day, unsubUrl) => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Día ${day} de 20</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);text-align:center;">
        Hoy te esperan tres cartas. Tómate un momento, léelas con calma y quédate con una palabra de cada una.
      </p>
      ${button(APP_URL, 'ENTRAR AL VIAJE')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">Desactivar recordatorios</a>
      </p>
    `),
  },
  ca: {
    subject: day => `El teu Viatge · Dia ${day} de 20`,
    html: (day, unsubUrl) => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Dia ${day} de 20</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);text-align:center;">
        Avui t'esperen tres cartes. Pren-te un moment, llegeix-les amb calma i queda't amb una paraula de cadascuna.
      </p>
      ${button(APP_URL, 'ENTRAR AL VIATGE')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">Desactivar els recordatoris</a>
      </p>
    `),
  },
  en: {
    subject: day => `Your Journey · Day ${day} of 20`,
    html: (day, unsubUrl) => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Day ${day} of 20</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);text-align:center;">
        Three cards await you today. Take a moment, read them calmly and keep one word from each.
      </p>
      ${button(APP_URL, 'ENTER THE JOURNEY')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">Turn off reminders</a>
      </p>
    `),
  },
}

// ── Bienvenida del lead (al capturar email en el test PASO) ──
// Promesa abierta: recibir las herramientas de IKIGAIER a medida que se
// abren. Sin fechas ni cadencia. Refuerza el intercambio y calienta el
// dominio en Resend.
const leadWelcomeCopy: Record<Lang, { subject: string; html: (unsubUrl: string) => string }> = {
  es: {
    subject: 'Bienvenido a IKIGAIER',
    html: unsubUrl => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Gracias por dejar tu rastro</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        Acabas de ver la primera forma de cómo caminas. Es solo un esbozo.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        IKIGAIER es un universo de herramientas para conocerte mejor, y las voy abriendo poco a poco. Te avisaré cuando llegue la siguiente —sin ruido, sin prisa.
      </p>
      ${button(APP_URL, 'VOLVER A IKIGAIER')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        Si prefieres no recibir nada, <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">date de baja aquí</a>.
      </p>
    `),
  },
  ca: {
    subject: 'Benvingut a IKIGAIER',
    html: unsubUrl => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Gràcies per deixar el teu rastre</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        Acabes de veure la primera forma de com camines. És només un esbós.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        IKIGAIER és un univers d'eines per conèixer-te millor, i les vaig obrint a poc a poc. T'avisaré quan arribi la següent —sense soroll, sense pressa.
      </p>
      ${button(APP_URL, 'TORNAR A IKIGAIER')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        Si prefereixes no rebre res, <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">dona't de baixa aquí</a>.
      </p>
    `),
  },
  en: {
    subject: 'Welcome to IKIGAIER',
    html: unsubUrl => shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Thank you for leaving your trace</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        You've just seen the first shape of how you walk. It's only a sketch.
      </p>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);">
        IKIGAIER is a universe of tools to know yourself better, and I open them little by little. I'll let you know when the next one arrives —no noise, no rush.
      </p>
      ${button(APP_URL, 'BACK TO IKIGAIER')}
      <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">
        If you'd rather not hear from me, <a href="${unsubUrl}" style="color:rgba(39,39,39,0.5);">unsubscribe here</a>.
      </p>
    `),
  },
}

function lang(l?: string): Lang {
  if (l === 'en') return 'en'
  if (l === 'ca') return 'ca'
  return 'es'
}

export async function sendEnrollmentEmail(to: string, locale: string, unsubUrl: string) {
  const c = enrollmentCopy[lang(locale)]
  return resend().emails.send({ from: FROM, to, subject: c.subject, html: c.html(unsubUrl) })
}

export async function sendReminderEmail(to: string, locale: string, day: number, unsubUrl: string) {
  const c = reminderCopy[lang(locale)]
  return resend().emails.send({ from: FROM, to, subject: c.subject(day), html: c.html(day, unsubUrl) })
}

export async function sendLeadWelcomeEmail(to: string, locale: string, unsubUrl: string) {
  const c = leadWelcomeCopy[lang(locale)]
  return resend().emails.send({ from: FROM, to, subject: c.subject, html: c.html(unsubUrl) })
}

// ── Resultado del test (transaccional) ───────────────────────
// Lo pidió la persona al terminar el test. El correo reproduce la lectura
// personal calculada con sus valores; el enlace sirve para volver a la ficha
// estable de su Caminante, pero ya no sustituye al informe completo.
export async function sendResultEmail(to: string, locale: string, codigo: string, inf: InformePaso) {
  const l = lang(locale)
  const patron = getLocalizedPatron(codigo, l)
  const nombre = patron?.nombre ?? ''
  const url = `${APP_URL}/${l}/paso/forma/${encodeURIComponent(codigo)}`
  const segmentos = calcularSegmentos(inf.scores)
  const dominante = DIMS.reduce((a, b) => (segmentos[a] >= segmentos[b] ? a : b))
  const titulares = generarTitulares(inf, dominante, l)
  const narrativa = generarNarrativa(inf, l)
  const rareza = getRareza(codigo)

  const eje: Record<Lang, Record<Dim, string>> = {
    es: { P: 'Pisar firme', A: 'Acompañar', S: 'Sostener', O: 'Observar' },
    ca: { P: 'Trepitjar fort', A: 'Acompanyar', S: 'Sostenir', O: 'Observar' },
    en: { P: 'Press on', A: 'Accompany', S: 'Sustain', O: 'Observe' },
  }
  const rarezaTexto: Record<Lang, Record<typeof rareza, string>> = {
    es: { frecuente: 'Una forma frecuente de caminar', habitual: 'Una forma habitual de caminar', poco: 'Una forma poco frecuente de caminar' },
    ca: { frecuente: 'Una forma freqüent de caminar', habitual: 'Una forma habitual de caminar', poco: 'Una forma poc freqüent de caminar' },
    en: { frecuente: 'A frequent way of walking', habitual: 'A usual way of walking', poco: 'A less frequent way of walking' },
  }
  const labels = l === 'ca'
    ? { reading: 'La teva lectura personal', gap: 'La distància entre la teva màscara i la teva naturalesa', gapIntro: "Cada fila compara com et mostres per adaptar-te amb com ets quan no necessites representar cap paper. Els punts mesuren separació, no capacitat: com més punts, més gran és l'esforç d'adaptació.", gapRepeat: 'Una distància petita parla de coherència entre dins i fora. Una distància gran assenyala una forma que la teva màscara amplifica o conté.', shown: 'Com et mostres', inside: 'Com camines per dins', motivation: "El que et mou", pressure: 'Sota pressió', fear: 'El que tems', effective: 'Series més eficaç si…', book: 'Un llibre per continuar caminant', cta: 'TORNAR A LA MEVA FORMA', note: 'Aquest correu conté la lectura calculada amb les teves respostes.' }
    : l === 'es'
    ? { reading: 'Tu lectura personal', gap: 'La distancia entre tu máscara y tu naturaleza', gapIntro: 'Cada fila compara cómo te muestras para adaptarte con cómo eres cuando no necesitas representar ningún papel. Los puntos miden separación, no capacidad: cuantos más puntos, mayor es el esfuerzo de adaptación.', gapRepeat: 'Una distancia pequeña habla de coherencia entre dentro y fuera. Una distancia grande señala una forma que tu máscara amplifica o contiene.', shown: 'Cómo te muestras', inside: 'Cómo caminas por dentro', motivation: 'Lo que te mueve', pressure: 'Bajo presión', fear: 'Lo que temes', effective: 'Serías más eficaz si…', book: 'Un libro para seguir caminando', cta: 'VOLVER A MI FORMA', note: 'Este correo contiene la lectura calculada con tus respuestas.' }
    : { reading: 'Your personal reading', gap: 'The distance between your mask and your nature', gapIntro: 'Each row compares how you show up in order to adapt with who you are when you do not need to play a role. Points measure separation, not ability: the more points, the greater the effort of adaptation.', gapRepeat: 'A small distance suggests coherence between inside and outside. A large distance points to a way your mask amplifies or holds back.', shown: 'How you show up', inside: 'How you walk inside', motivation: 'What moves you', pressure: 'Under pressure', fear: 'What you fear', effective: 'You would be more effective if…', book: 'A book to keep walking', cta: 'RETURN TO MY SHAPE', note: 'This email contains the reading calculated from your answers.' }

  const graphRows = DIMS.map(d => {
    const maskWidth = Math.max(4, Math.min(100, ((inf.mascara[d] + 28) / 56) * 100))
    const naturalWidth = Math.max(4, Math.min(100, ((inf.natural[d] + 28) / 56) * 100))
    return `<tr>
      <td style="padding:10px 8px 10px 0;width:105px;font-size:13px;color:#272727;">${eje[l][d]}</td>
      <td style="padding:7px 0;">
        <div style="font-size:12px;color:#8b8179;margin-bottom:3px;">${labels.shown}: ${inf.mascara[d]}</div>
        <div style="height:7px;background:#eee9e3;"><div style="height:7px;width:${maskWidth}%;background:#c2866b;"></div></div>
        <div style="font-size:12px;color:#8b8179;margin:5px 0 3px;">${labels.inside}: ${inf.natural[d]}</div>
        <div style="height:7px;background:#eee9e3;"><div style="height:7px;width:${naturalWidth}%;background:#7a8b6f;"></div></div>
      </td>
    </tr>`
  }).join('')

  const signatureRows = DIMS.map(d => {
    const zone = segmentos[d]
    const width = Math.max(8, (zone / 7) * 100)
    const active = d === dominante
    return `<tr>
      <td style="padding:10px 10px 10px 0;width:105px;font-size:13px;color:#272727;">${eje[l][d]}</td>
      <td style="padding:10px 0;">
        <div style="height:14px;background:#e8e2dc;border-radius:7px;overflow:hidden;"><div style="height:14px;width:${width}%;background:${active ? '#c2866b' : '#7a8b6f'};border-radius:7px;"></div></div>
      </td>
      <td style="padding:10px 0 10px 12px;width:52px;font-size:13px;font-weight:bold;color:#5c554f;text-align:right;">${zone}/7</td>
    </tr>`
  }).join('')

  const gapRows = inf.brechas.map((b, index) => {
    const abs = Math.abs(b.valor)
    const traits: Record<Lang, Record<Dim, string>> = {
      es: { P: 'la decisión y el impulso para avanzar', A: 'la conexión y la cercanía con los demás', S: 'la calma y la constancia', O: 'la observación y el análisis' },
      ca: { P: "la decisió i l'impuls per avançar", A: 'la connexió i la proximitat amb els altres', S: 'la calma i la constància', O: "l'observació i l'anàlisi" },
      en: { P: 'decision and the drive to move forward', A: 'connection and closeness with others', S: 'calm and steadiness', O: 'observation and analysis' },
    }
    const degree = l === 'es'
      ? (abs >= 7 ? 'mucho más' : abs >= 3 ? 'algo más' : 'ligeramente más')
      : l === 'ca'
      ? (abs >= 7 ? 'molt més' : abs >= 3 ? 'una mica més' : 'lleugerament més')
      : (abs >= 7 ? 'much more' : abs >= 3 ? 'somewhat more' : 'slightly more')
    const trait = traits[l][b.dimension]
    const direction = l === 'ca'
      ? (b.direccion === 'exige_de_mas'
          ? `La teva màscara amplifica ${trait}: per fora expressa ${degree} del que et neix de manera natural.`
          : b.direccion === 'esconde'
            ? `La teva màscara conté ${trait}: per dins n'hi ha ${degree} del que deixes veure.`
            : `La teva màscara i la teva naturalesa mostren un nivell molt semblant de ${trait}.`)
      : l === 'es'
      ? (b.direccion === 'exige_de_mas'
          ? `Tu máscara amplifica ${trait}: por fuera expresa ${degree} de lo que te nace naturalmente.`
          : b.direccion === 'esconde'
            ? `Tu máscara contiene ${trait}: por dentro hay ${degree} de lo que dejas ver.`
            : `Tu máscara y tu naturaleza muestran un nivel muy parecido de ${trait}.`)
      : (b.direccion === 'exige_de_mas'
          ? `Your mask amplifies ${trait}: outwardly it appears ${degree} than comes naturally to you.`
          : b.direccion === 'esconde'
            ? `Your nature carries ${degree} ${trait} than your mask allows others to see.`
            : `Your mask and your nature show a very similar level of ${trait}.`)
    return `<li style="margin:0 0 9px;"><strong>${index + 1}. ${eje[l][b.dimension]}</strong>: ${escapeHtml(direction)}${b.valor ? ` (${abs} ${l === 'es' ? 'puntos de separación' : l === 'ca' ? 'punts de separació' : 'points of separation'})` : ''}</li>`
  }).join('')

  const patternFields = patron ? [
    [labels.motivation, patron.motivacion],
    [labels.pressure, patron.bajo_presion],
    [labels.fear, patron.teme],
    [labels.effective, patron.seria_mas_eficaz_si],
  ].map(([label, text]) => `<div style="margin:0 0 18px;"><p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#c2866b;margin:0 0 5px;">${escapeHtml(label)}</p><p style="font-size:14px;line-height:1.65;margin:0;color:#403b37;">${escapeHtml(text)}</p></div>`).join('') : ''
  const pasoMeaning = l === 'ca'
    ? [
        ['Trepitjar fort', "L'energia per decidir, prendre posició i avançar. En equilibri aporta determinació i valentia; quan domina es pot convertir en pressió, impaciència o necessitat de control."],
        ['Acompanyar', "L'energia per connectar, expressar-te i crear pertinença. En equilibri aporta proximitat, entusiasme i capacitat d'unir; quan domina pots buscar aprovació o adaptar-te massa."],
        ['Sostenir', "L'energia per conservar la calma, cuidar el ritme i mantenir els compromisos. En equilibri aporta estabilitat, paciència i confiança; quan domina et pot costar canviar, posar límits o afrontar un conflicte."],
        ['Observar', "L'energia per llegir el terreny, comprendre els matisos i buscar claredat. En equilibri aporta criteri, precisió i profunditat; quan domina pots sobreanalitzar, dubtar o esperar massa abans d'actuar."],
      ]
    : l === 'es'
    ? [
        ['Pisar firme', 'La energía para decidir, tomar posición y avanzar. En equilibrio aporta determinación y valentía; cuando domina puede convertirse en presión, impaciencia o necesidad de control.'],
        ['Acompañar', 'La energía para conectar, expresarte y crear pertenencia. En equilibrio aporta cercanía, entusiasmo y capacidad de unir; cuando domina puedes buscar aprobación o adaptarte demasiado.'],
        ['Sostener', 'La energía para conservar la calma, cuidar el ritmo y mantener los compromisos. En equilibrio aporta estabilidad, paciencia y confianza; cuando domina puede costarte cambiar, poner límites o afrontar un conflicto.'],
        ['Observar', 'La energía para leer el terreno, comprender los matices y buscar claridad. En equilibrio aporta criterio, precisión y profundidad; cuando domina puedes sobreanalizar, dudar o esperar demasiado antes de actuar.'],
      ]
    : [
        ['Press on', 'The energy to decide, take a stand and move forward. In balance it brings determination and courage; when it dominates it can become pressure, impatience or a need for control.'],
        ['Accompany', 'The energy to connect, express yourself and create belonging. In balance it brings warmth, enthusiasm and unity; when it dominates you may seek approval or adapt too much.'],
        ['Sustain', 'The energy to remain calm, protect your pace and keep commitments. In balance it brings stability, patience and trust; when it dominates change, boundaries or conflict may become difficult.'],
        ['Observe', 'The energy to read the terrain, understand nuance and seek clarity. In balance it brings judgement, precision and depth; when it dominates you may overanalyse, doubt or wait too long before acting.'],
      ]
  const mapHtml = getPasoPatterns(l).map(p => `<li style="margin:0 0 5px;${p.codigo === codigo ? 'font-weight:bold;color:#272727;' : 'color:#77706a;'}">${p.codigo === codigo ? '● ' : ''}${escapeHtml(p.nombre)}</li>`).join('')

  const c = l === 'en'
    ? {
        subject: `Your way of walking: ${nombre}`,
        heading: 'Your complete result',
        intro: 'This is the personal reading drawn by your answers:',
      }
    : l === 'ca'
    ? {
        subject: `La teva manera de caminar: ${nombre}`,
        heading: 'El teu resultat complet',
        intro: 'Aquesta és la lectura personal que dibuixen les teves respostes:',
      }
    : {
        subject: `Tu forma de caminar: ${nombre}`,
        heading: 'Tu resultado completo',
        intro: 'Esta es la lectura personal que dibujan tus respuestas:',
      }

  const delivery = await resend().emails.send({
    from: FROM,
    to,
    subject: c.subject,
    html: shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">${c.heading}</h1>
      <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);text-align:center;">${c.intro}</p>
      <p style="font-family:Georgia,serif;font-size:30px;text-align:center;color:#272727;margin:12px 0 4px;">${escapeHtml(nombre)}</p>
      <p style="font-size:12px;text-align:center;color:#8b8179;margin:5px 0;">${escapeHtml(rarezaTexto[l][rareza])}</p>
      ${titulares.map((text, i) => `<p style="${i === 0 ? 'font-family:Georgia,serif;font-size:24px;color:#272727;' : 'font-size:14px;color:#766e68;'}line-height:1.5;text-align:center;margin:${i === 0 ? '0 0 10px' : '3px 0'};">${escapeHtml(text)}</p>`).join('')}
      ${patron?.retrato ? `<p style="font-size:15px;line-height:1.7;color:#5c554f;text-align:center;margin:28px 0;">${escapeHtml(patron.retrato)}</p>` : ''}
      <div style="background:#faf7f2;padding:18px 20px;margin:24px 0;"><p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8b8179;margin:0 0 12px;">${l === 'es' ? 'Qué mide PASO' : l === 'ca' ? 'Què mesura PASO' : 'What PASO measures'}</p>${pasoMeaning.map(([name, text]) => `<p style="font-size:13px;line-height:1.55;margin:0 0 10px;color:#5c554f;"><strong>${escapeHtml(name)}</strong><br>${escapeHtml(text)}</p>`).join('')}</div>
      <div style="background:#f5f1eb;padding:18px 20px;margin:24px 0;">
        <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8b8179;margin:0 0 8px;">${l === 'es' ? 'Tu firma PASO' : l === 'ca' ? 'La teva signatura PASO' : 'Your PASO signature'}</p>
        <p style="font-size:13px;line-height:1.55;color:#5c554f;margin:0 0 12px;">${l === 'es' ? 'Esta combinación origina el nombre de tu Caminante. Cada barra sitúa una dimensión entre la zona 1 (presencia muy baja) y la zona 7 (presencia muy alta).' : l === 'ca' ? 'Aquesta combinació dona nom al teu Caminant. Cada barra situa una dimensió entre la zona 1 (presència molt baixa) i la zona 7 (presència molt alta).' : 'This combination gives your Walker its name. Each bar places one dimension between zone 1 (very low presence) and zone 7 (very high presence).'}</p>
        <table role="presentation" style="width:100%;border-collapse:collapse;">${signatureRows}</table>
      </div>
      ${patternFields}
      <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#c2866b;margin:30px 0 8px;">${labels.reading}</p>
      <table role="presentation" style="width:100%;border-collapse:collapse;background:#faf7f2;padding:12px;">${graphRows}</table>
      <div style="margin:28px 0;">
        <p style="font-size:14px;line-height:1.7;color:#5c554f;">${escapeHtml(narrativa.intro)}</p>
        ${narrativa.lineas.map(line => `<p style="font-size:15px;line-height:1.7;border-left:2px solid #c2866b;padding-left:14px;color:#403b37;">${escapeHtml(line)}</p>`).join('')}
        ${narrativa.sintesis ? `<p style="font-size:14px;line-height:1.7;color:#272727;">${escapeHtml(narrativa.sintesis)}</p>` : ''}
        ${narrativa.invitacion ? `<p style="font-family:Georgia,serif;font-size:20px;color:#c2866b;">${escapeHtml(narrativa.invitacion)}</p>` : ''}
      </div>
      <div style="background:#f5f1eb;padding:18px 20px;margin:24px 0;"><p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8b8179;margin:0 0 8px;">${labels.gap}</p><p style="font-size:13px;line-height:1.55;color:#5c554f;margin:0 0 14px;">${escapeHtml(labels.gapIntro)}</p><ol style="font-size:13px;line-height:1.55;color:#5c554f;margin:0;padding-left:18px;list-style:none;">${gapRows}</ol><p style="font-size:12px;line-height:1.5;color:#8b8179;border-top:1px solid #ded8d1;margin:14px 0 0;padding-top:12px;">${escapeHtml(labels.gapRepeat)}</p></div>
      <div style="background:#f5f1eb;padding:18px 20px;margin:24px 0;"><p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8b8179;margin:0 0 12px;">${l === 'es' ? 'Las 15 formas de caminar' : l === 'ca' ? 'Les 15 maneres de caminar' : 'The 15 ways of walking'}</p><ul style="font-size:13px;line-height:1.45;margin:0;padding-left:18px;">${mapHtml}</ul></div>
      ${patron?.libro_recomendado ? `<div style="border:1px solid #e1c7ba;background:#fbf4f0;padding:18px;text-align:center;margin:28px 0;"><p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#c2866b;margin:0 0 8px;">${labels.book}</p><p style="font-family:Georgia,serif;font-size:21px;margin:0;">${escapeHtml(patron.libro_recomendado)}</p></div>` : ''}
      ${button(url, labels.cta)}
      <p style="font-size:12px;color:rgba(39,39,39,0.5);text-align:center;margin-top:8px;">${labels.note}</p>
    `),
  })
  if (delivery.error) throw new Error(delivery.error.message)
  return delivery
}

// ── Aviso interno · nueva inscripción a taller ───────────────
export async function sendWorkshopAdminEmail(input: {
  nombre: string
  contacto: string
  tipoContacto: string
  createdAt: string
}) {
  const notifyTo = process.env.WORKSHOP_NOTIFY_EMAIL || 'manelrueda@gmail.com'
  const safe = (s: string) => s.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[c] || c)

  return resend().emails.send({
    from: FROM,
    to: notifyTo,
    subject: `Nueva inscripción al taller · ${input.nombre}`,
    html: shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">Nueva inscripción</h1>
      <p style="font-size:15px;line-height:1.8;color:rgba(39,39,39,0.8);">
        <strong>Nombre:</strong> ${safe(input.nombre)}<br>
        <strong>Contacto:</strong> ${safe(input.contacto)}<br>
        <strong>Tipo:</strong> ${safe(input.tipoContacto)}<br>
        <strong>Taller:</strong> 29 de septiembre · 19:00 h · Vilanova i la Geltrú<br>
        <strong>Registro:</strong> ${safe(new Date(input.createdAt).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' }))}
      </p>
      ${button(`${APP_URL}/es/admin`, 'VER INSCRIPCIONES')}
    `),
  })
}

// ── Aviso interno · mensaje desde el guía de la web ──────────
// El guía (la burbuja con la cara de Manel en ikigaier.com) no usa IA: son
// preguntas cerradas. Cuando alguien pide una llamada, escribe o pide aviso
// de talleres, llega aquí. «Responder» contesta directamente a esa persona.
export async function sendGuiaAdminEmail(input: {
  tipo: 'escribir' | 'llamada' | 'aviso'
  nombre: string
  email: string
  telefono: string
  cuando: string
  mensaje: string
  ruta: string[]
  pagina: string
  lang: string
}) {
  const notifyTo = process.env.GUIA_NOTIFY_EMAIL || process.env.WORKSHOP_NOTIFY_EMAIL || 'manelrueda@gmail.com'
  const safe = (s: string) => s.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[c] || c)
  const quien = input.nombre || input.email
  const asunto = {
    llamada: `Quiere una llamada · ${quien}`,
    escribir: `Mensaje desde la web · ${quien}`,
    aviso: `Aviso de talleres · ${input.email}`,
  }[input.tipo]
  const titulo = { llamada: 'Quiere una llamada', escribir: 'Te ha escrito', aviso: 'Quiere aviso de talleres' }[input.tipo]
  const fila = (k: string, v: string) => v ? `<strong>${k}:</strong> ${safe(v)}<br>` : ''

  const delivery = await resend().emails.send({
    from: FROM,
    to: notifyTo,
    replyTo: input.email,
    subject: `Guía · ${asunto}`,
    html: shell(`
      <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 20px;">${titulo}</h1>
      <p style="font-size:15px;line-height:1.8;color:rgba(39,39,39,0.8);">
        ${fila('Nombre', input.nombre)}${fila('Correo', input.email)}${fila('Teléfono', input.telefono)}${fila('Cuándo le va bien', input.cuando)}
      </p>
      ${input.mensaje ? `<p style="font-size:16px;line-height:1.8;white-space:pre-wrap;border-left:2px solid #c2866b;padding-left:16px;">${safe(input.mensaje)}</p>` : ''}
      <p style="font-size:13px;line-height:1.7;color:rgba(39,39,39,0.55);">
        ${fila('Lo que eligió en el guía', input.ruta.join(' → '))}${fila('Página', input.pagina)}${fila('Idioma', input.lang)}
      </p>
      <p style="font-size:13px;color:rgba(39,39,39,0.55);">Para contestar, responde a este correo.</p>
    `),
  })
  if (delivery.error) throw new Error(delivery.error.message)
  return delivery
}

// ── Inventario honesto · devolución (transaccional) ──────────
// La pidió la persona al terminar el test. Reproduce la misma devolución que
// vio en pantalla (mismas reglas, recalculada en el servidor). El enlace de
// baja solo aparece si dio consentimiento de marketing: sin él no hay más
// correos que este.
export async function sendInventarioEmail(
  to: string,
  locale: string,
  d: InvDevolucion,
  unsubLink: string | null,
  // Pidió el programa de un mes: el correo abre con «Confirma tu plaza».
  programa: { url: string; texts: { title: string; text: string; button: string; note: string } } | null = null,
  // Siguiente paso: quien no está en el programa ve al final la invitación a
  // «Un mes conociendo tu ikigai», con este mismo test como punto de partida.
  siguiente: { url: string; texts: { title: string; body: string; button: string } } | null = null,
) {
  const copy = getInvCopy(locale)
  const p = (text: string, extra = '') =>
    `<p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);margin:0 0 12px;${extra}">${escapeHtml(text)}</p>`
  const h2 = (text: string) =>
    `<p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#c2866b;margin:30px 0 10px;">${escapeHtml(text)}</p>`
  const [qo, qc] = copy.q
  const quote = (q?: string, cite?: string) =>
    q ? `<p style="font-family:Georgia,serif;font-style:italic;font-size:18px;line-height:1.5;border-left:2px solid #c2866b;padding-left:14px;color:#403b37;margin:0 0 12px;">${qo}${escapeHtml(q)}${qc}<br><span style="font-family:Arial,sans-serif;font-style:normal;font-size:12px;color:#8b8179;">${escapeHtml(cite || '')} · ${escapeHtml(copy.book)}</span></p>` : ''
  const list = (items: string[]) =>
    `<ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.6;color:#403b37;">${items.map(i => `<li style="margin:0 0 6px;">${escapeHtml(i)}</li>`).join('')}</ul>`

  const supports = d.supports.length
    ? d.supports.map(s => p(`${s.dim}. ${s.text}`) + quote(s.quote, s.cite)).join('')
    : p(d.noSupport)
  const attention = d.attention.kind === 'route'
    ? p(d.attention.text) + quote(d.attention.quote, d.attention.cite)
    : p(d.attention.main.lead) + p(d.attention.main.intro, 'font-size:14px;color:#8b8179;')
      + quote(d.attention.main.quote, d.attention.main.cite)
      + (d.attention.main.note ? p(d.attention.main.note) : '')
      + (d.attention.also ? p(d.attention.also, 'font-size:14px;color:#8b8179;') : '')

  const confirmar = programa
    ? `<div style="border:1px solid #c2866b;padding:22px 20px 6px;margin:0 0 32px;text-align:center;">
        <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#c2866b;margin:0 0 10px;">${escapeHtml(programa.texts.title)}</p>
        ${p(programa.texts.text, 'text-align:center;')}
        ${button(programa.url, escapeHtml(programa.texts.button))}
        ${p(programa.texts.note, 'font-size:13px;color:#8b8179;text-align:center;')}
      </div>`
    : ''

  const html = shell(`
    ${confirmar}
    <h1 style="font-size:26px;font-weight:normal;text-align:center;margin:0 0 12px;">${escapeHtml(copy.resultTitle)}</h1>
    ${p(copy.resultIntro, 'text-align:center;')}
    ${h2(`${copy.activoTitle} · ${copy.activoSub}`)}${list(d.activo)}
    ${h2(`${copy.conscTitle} · ${copy.conscSub}`)}${list(d.consciente)}
    ${p(`${copy.between} ${d.between}`, 'font-size:14px;margin-top:14px;')}
    ${h2(copy.supportsTitle)}${supports}
    ${h2(copy.attentionTitle)}${attention}${d.pair ? p(d.pair, 'font-size:14px;color:#8b8179;') : ''}
    ${d.texto ? h2(copy.writtenTitle) + `<p style="font-family:Georgia,serif;font-size:20px;line-height:1.4;margin:0 0 8px;">${qo}${escapeHtml(d.texto)}${qc}</p>` + p(copy.writtenNote, 'font-size:14px;color:#8b8179;') : ''}
    <div style="background:#f5f1eb;padding:18px 20px;margin:28px 0;">
      <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8b8179;margin:0 0 6px;">${escapeHtml(`${copy.exerciseEyebrow} ${d.exercise.cap}`)}</p>
      <p style="font-family:Georgia,serif;font-size:22px;margin:0 0 12px;">${escapeHtml(d.exercise.title)}</p>
      ${d.exercise.steps.map(s => p(s, 'font-size:14px;')).join('')}
    </div>
    ${p(d.close, 'font-size:14px;color:#5c554f;')}
    ${siguiente ? `<div style="border-top:1px solid #e1c7ba;margin:32px 0 0;padding:26px 0 0;text-align:center;">
        <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#c2866b;margin:0 0 10px;">${escapeHtml(siguiente.texts.title)}</p>
        ${p(siguiente.texts.body, 'text-align:center;')}
        ${button(siguiente.url, escapeHtml(siguiente.texts.button))}
      </div>` : ''}
    ${unsubLink ? `<p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:24px;">${copy.mail.unsubscribe(unsubLink)}</p>` : ''}
  `)

  const delivery = await resend().emails.send({
    from: FROM,
    to,
    subject: copy.mail.subject,
    html,
  })
  if (delivery.error) throw new Error(delivery.error.message)
  return delivery
}

// ── Seguimiento del Inventario a los 3 días ──────────────────
// Una sola pregunta y tres botones de un clic. Es comunicación, no la
// devolución: solo se envía con consentimiento y siempre lleva la baja.
export async function sendSeguimientoEmail(
  to: string,
  locale: string,
  links: Record<SeguimientoRespuesta, string>,
  unsubLink: string,
  idempotencyKey?: string,
  enPrograma = false,
  tags?: EmailTag[],
) {
  const s = getSeguimientoTexts(locale)
  const intro = enPrograma ? s.programa.intro : s.intro
  const unsub = getInvCopy(locale).mail.unsubscribe(unsubLink)
  const option = (r: SeguimientoRespuesta) =>
    `<a href="${links[r]}" style="display:block;border:1px solid #c2866b;color:#272727;text-decoration:none;font-size:15px;padding:14px 18px;margin:0 0 10px;text-align:center;">${escapeHtml(s.labels[r])}</a>`
  const html = shell(`
    <p style="font-size:15px;line-height:1.7;color:rgba(39,39,39,0.8);margin:0 0 18px;">${escapeHtml(intro)}</p>
    <p style="font-family:Georgia,serif;font-size:22px;line-height:1.4;margin:0 0 22px;">${escapeHtml(s.question)}</p>
    <div style="max-width:320px;margin:0 auto 18px;">${SEGUIMIENTO_RESPUESTAS.map(option).join('')}</div>
    <p style="font-size:14px;line-height:1.6;color:#8b8179;margin:0 0 6px;">${escapeHtml(s.note)}</p>
    <p style="font-size:15px;color:#403b37;margin:18px 0 0;">${escapeHtml(s.sign)}</p>
    <p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:28px;">${unsub}</p>
  `)
  const delivery = await resend().emails.send(
    { from: FROM, to, subject: s.subject, html, tags },
    idempotencyKey ? { idempotencyKey } : undefined,
  )
  if (delivery.error) throw new Error(delivery.error.message)
  return delivery
}

// ── Programa «Un mes conociendo tu ikigai» ───────────────────
// Cada correo del programa es una lista de bloques (lib/programa-content.ts):
// párrafos, citas del libro, el ejercicio de la semana, botones y encuentros.
// Siempre lleva enlace para dejar el programa.
// Etiquetas de Resend: vuelven en los eventos del webhook (entregado, abierto,
// clic) y permiten saber de qué correo y de qué persona se trata. Solo letras,
// números, guion y guion bajo.
export interface EmailTag { name: string; value: string }

export async function sendProgramaEmail(to: string, locale: string, mail: ProgramaMail, unsubLink: string | null, idempotencyKey?: string, tags?: EmailTag[]) {
  const t = getProgramaTexts(locale)
  const [qo, qc] = t.q
  const html = mail.blocks.map(b => {
    switch (b.kind) {
      case 'p':
        return `<p style="font-size:15px;line-height:1.7;color:${b.muted ? '#8b8179' : 'rgba(39,39,39,0.82)'};margin:0 0 14px;">${escapeHtml(b.text)}</p>`
      case 'quote':
        return `<p style="font-family:Georgia,serif;font-style:italic;font-size:18px;line-height:1.5;border-left:2px solid #c2866b;padding-left:14px;color:#403b37;margin:4px 0 16px;">${qo}${escapeHtml(b.text)}${qc}<br><span style="font-family:Arial,sans-serif;font-style:normal;font-size:12px;color:#8b8179;">${escapeHtml(b.cite)} · ${escapeHtml(b.book ?? t.book)}</span></p>`
      case 'exercise':
        return `<div style="background:#f5f1eb;padding:18px 20px;margin:20px 0;">
          <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8b8179;margin:0 0 6px;">${escapeHtml(b.eyebrow)}</p>
          <p style="font-family:Georgia,serif;font-size:22px;margin:0 0 12px;">${escapeHtml(b.title)}</p>
          ${b.steps.map(st => `<p style="font-size:14px;line-height:1.65;color:#403b37;margin:0 0 10px;">${escapeHtml(st)}</p>`).join('')}
        </div>`
      case 'cta':
        return button(b.href, escapeHtml(b.label))
      case 'encuentros':
        return `<div style="border:1px solid #e1c7ba;padding:16px 18px;margin:20px 0;">
          <p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#c2866b;margin:0 0 10px;">${escapeHtml(b.title)}</p>
          ${b.items.map(i => `<p style="font-size:14px;line-height:1.6;margin:0 0 8px;color:#403b37;">${escapeHtml(i.when)} · <a href="${i.url}" style="color:#c2866b;">${escapeHtml(b.joinLabel)}</a></p>`).join('')}
        </div>`
      case 'sign':
        return `<p style="font-family:Georgia,serif;font-size:18px;color:#272727;margin:22px 0 0;">${escapeHtml(b.text)}</p>`
      case 'checkin':
        return `<div style="border-top:1px solid rgba(39,39,39,0.12);margin:24px 0 0;padding-top:18px;text-align:center;">
          <p style="font-size:15px;color:#272727;margin:0 0 12px;">${escapeHtml(b.question)}</p>
          <p style="margin:0 0 10px;">${b.options.map(o => `<a href="${o.href}" style="display:inline-block;margin:4px;padding:9px 16px;border:1px solid #c2866b;color:#272727;text-decoration:none;font-size:13px;">${escapeHtml(o.label)}</a>`).join('')}</p>
          <p style="font-size:12px;color:#8b8179;margin:0;">${escapeHtml(b.note)}</p>
        </div>`
    }
  }).join('')

  const delivery = await resend().emails.send({
    from: FROM_PROGRAMA,
    to,
    subject: mail.subject,
    tags,
    html: shell(`
      <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8b8179;text-align:center;margin:0 0 22px;">${escapeHtml(t.name)}</p>
      ${html}
      ${unsubLink ? `<p style="font-size:12px;color:rgba(39,39,39,0.4);text-align:center;margin-top:28px;">${t.unsubscribe(unsubLink)}</p>` : ''}
    `),
  }, idempotencyKey ? { idempotencyKey } : undefined)
  if (delivery.error) throw new Error(delivery.error.message)
  return delivery
}
