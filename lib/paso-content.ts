// AUTO-GENERADO desde preguntas_paso.json / patrones_paso.json. No editar a mano.
// Regenerar con scripts/gen-paso.py si cambian los datos de origen.
// Lógica de cálculo portada de paso-logic.js (validada en prototipo).

import { PASO_GROUPS_EN, PASO_PATTERNS_EN } from './paso-content-en'
import { PASO_GROUPS_CA, PASO_PATTERNS_CA } from './paso-content-ca'

export type Dim = 'P' | 'A' | 'S' | 'O'
export const DIMS: Dim[] = ['P', 'A', 'S', 'O']
export const TOTAL_GRUPOS = 28

// Umbrales de la lógica. APROXIMADOS de prototipo — calibrar con datos reales.
export const MARGEN_DOMINANCIA = 3
export const UMBRAL_CONTRADICCION = 3

export interface Grupo {
  grupo: number
  P: string
  A: string
  S: string
  O: string
}

export interface Patron {
  codigo: string
  nombre: string
  retrato: string
  motivacion: string
  bajo_presion: string
  teme: string
  seria_mas_eficaz_si: string
  libro_recomendado: string
}

export interface Answer {
  grupo: number
  mas: Dim
  menos: Dim
}

export interface InformePaso {
  scores: Record<Dim, number>
  mascara: Record<Dim, number>
  natural: Record<Dim, number>
  codigoPatron: string
  brechas: { dimension: Dim; valor: number; direccion: 'exige_de_mas' | 'esconde' | 'alineado' }[]
  puntoCiego: Dim
  contradicciones: Dim[]
}

export const PASO_GRUPOS: Grupo[] = [
  {
    "grupo": 1,
    "P": "Tomo decisiones con facilidad",
    "A": "Conecto fácilmente con la gente",
    "S": "Me tomo las cosas con calma",
    "O": "Actúo con precaución"
  },
  {
    "grupo": 2,
    "P": "Defiendo mi postura",
    "A": "Trato a los demás con cercanía",
    "S": "Espero sin impacientarme",
    "O": "Lo pienso antes de responder"
  },
  {
    "grupo": 3,
    "P": "Voy de frente",
    "A": "Me abro a los demás",
    "S": "Mantengo un ritmo constante",
    "O": "Cuido el detalle"
  },
  {
    "grupo": 4,
    "P": "Me atrevo con lo difícil",
    "A": "Conecto con facilidad",
    "S": "Mantengo la calma ante los cambios",
    "O": "Presto atención a los detalles"
  },
  {
    "grupo": 5,
    "P": "Llevo las cosas hasta el final",
    "A": "Comparto con facilidad lo que me pasa",
    "S": "Permanezco al lado de quien cuenta conmigo",
    "O": "Hago las cosas con rigor"
  },
  {
    "grupo": 6,
    "P": "No me rindo",
    "A": "Miro el lado bueno",
    "S": "Mantengo la calma",
    "O": "Voy con prudencia"
  },
  {
    "grupo": 7,
    "P": "Me exijo para alcanzar mis objetivos",
    "A": "Suelo convencer a los demás",
    "S": "No me altero fácilmente",
    "O": "Reviso antes de darlo por bueno"
  },
  {
    "grupo": 8,
    "P": "Me las arreglo por mi cuenta",
    "A": "Me entusiasmo con facilidad",
    "S": "Actúo con discreción",
    "O": "Prefiero observar antes de abrirme"
  },
  {
    "grupo": 9,
    "P": "Asumo riesgos cuando hace falta",
    "A": "Expreso lo que siento",
    "S": "Mantengo mis compromisos con los demás",
    "O": "Sigo un proceso paso a paso"
  },
  {
    "grupo": 10,
    "P": "Actúo sin darle demasiadas vueltas",
    "A": "Hago las cosas con alegría",
    "S": "Me siento bien sin ser protagonista",
    "O": "Analizo las cosas en profundidad"
  },
  {
    "grupo": 11,
    "P": "Actúo con rapidez",
    "A": "Me relaciono con facilidad",
    "S": "Actúo con constancia",
    "O": "Actúo con cautela"
  },
  {
    "grupo": 12,
    "P": "Insisto hasta lograrlo",
    "A": "Creo cercanía con facilidad",
    "S": "Escucho con paciencia",
    "O": "Hago las cosas de forma ordenada"
  },
  {
    "grupo": 13,
    "P": "Pongo energía en lo que hago",
    "A": "Transmito entusiasmo a los demás",
    "S": "Mantengo mi palabra",
    "O": "Comparo opciones antes de elegir"
  },
  {
    "grupo": 14,
    "P": "Me propongo metas ambiciosas",
    "A": "Me uno con entusiasmo a los planes",
    "S": "Mantengo un ritmo tranquilo",
    "O": "Busco precisión en lo que hago"
  },
  {
    "grupo": 15,
    "P": "Afronto las cosas con decisión",
    "A": "Me muestro tal como soy",
    "S": "Evito presumir de lo que hago",
    "O": "Me reservo parte de lo que pienso"
  },
  {
    "grupo": 16,
    "P": "Tomo mis propias decisiones",
    "A": "Me expreso con soltura",
    "S": "Busco que los demás estén a gusto",
    "O": "Sigo un sistema definido"
  },
  {
    "grupo": 17,
    "P": "Tomo decisiones con rapidez",
    "A": "Animo a los demás",
    "S": "Mantengo el esfuerzo con el tiempo",
    "O": "Hago las cosas con esmero"
  },
  {
    "grupo": 18,
    "P": "Me centro en conseguir resultados",
    "A": "Genero un ambiente agradable",
    "S": "Me doy tiempo para hacer las cosas",
    "O": "Reflexiono antes de decidir"
  },
  {
    "grupo": 19,
    "P": "Tomo la iniciativa",
    "A": "Dejo ver lo que siento",
    "S": "Mantengo una forma estable de actuar",
    "O": "Calculo antes de actuar"
  },
  {
    "grupo": 20,
    "P": "Tomo el mando cuando hace falta",
    "A": "Conecto con personas diferentes",
    "S": "Busco un punto medio",
    "O": "Reviso para evitar errores"
  },
  {
    "grupo": 21,
    "P": "Digo las cosas con claridad",
    "A": "Me expreso con cercanía",
    "S": "Confío en la gente",
    "O": "Aplico el mismo criterio a todos"
  },
  {
    "grupo": 22,
    "P": "Doy el primer paso",
    "A": "Hago que los demás se sientan en confianza",
    "S": "Mantengo un ritmo estable",
    "O": "Sigo las normas al pie de la letra"
  },
  {
    "grupo": 23,
    "P": "Actúo con determinación",
    "A": "Me gano la confianza de la gente",
    "S": "Actúo con humildad",
    "O": "Hago las cosas con cuidado"
  },
  {
    "grupo": 24,
    "P": "No me dejo intimidar",
    "A": "Hago buenas migas con facilidad",
    "S": "Mantengo la calma bajo presión",
    "O": "Me reservo mis asuntos personales"
  },
  {
    "grupo": 25,
    "P": "Expreso lo que pienso con franqueza",
    "A": "Trato a los demás con amabilidad",
    "S": "Ayudo cuando hace falta",
    "O": "Reflexiono sobre lo que siento"
  },
  {
    "grupo": 26,
    "P": "Resuelvo las cosas con autonomía",
    "A": "Encuentro la forma de llegar a la gente",
    "S": "Avanzo sin prisas",
    "O": "Cuido los detalles hasta el final"
  },
  {
    "grupo": 27,
    "P": "Afronto las cosas con energía",
    "A": "Transmito buen humor",
    "S": "Estoy pendiente de los demás",
    "O": "Me aseguro de que las cosas queden bien"
  },
  {
    "grupo": 28,
    "P": "Sigo adelante aunque haya dificultades",
    "A": "Inspiro a los demás",
    "S": "Espero con paciencia",
    "O": "Considero distintos puntos de vista antes de decidir"
  }
]

export const PASO_PATRONES: Patron[] = [
  {
    "codigo": "PPPP",
    "nombre": "Caminante Frontal",
    "retrato": "Caminas de frente, sin rodeos. Donde otros aún miran el mapa, tú ya has dado el primer paso: para ti moverte es la prueba de que la vida avanza. Tu fuerza es que nada te frena; tu reto, recordar que no todo tramo se gana por velocidad, algunos piden presencia.",
    "motivacion": "Llegar, resolver, tener algo que mostrar al final del día. El movimiento mismo es la prueba de que la vida avanza.",
    "bajo_presion": "Te vuelves más tajante, no más despacio. Decides rápido y exiges que los demás sigan el ritmo.",
    "teme": "La irrelevancia. Quedarte sin avanzar, sin nada que conquistar, te pesa más que cualquier fracaso.",
    "seria_mas_eficaz_si": "Aceptaras que algunos tramos del camino no piden velocidad, piden presencia.",
    "libro_recomendado": "El Ikigai que no te contaron"
  },
  {
    "codigo": "AAAA",
    "nombre": "Caminante en Compañía",
    "retrato": "Caminas hacia la gente. Los pasos te saben distintos cuando hay alguien al lado con quien compartirlos, y tu energía crece con la del grupo. Tu don es unir a la gente; tu aprendizaje, descubrir que los tramos en soledad también son tuyos y también te sostienen.",
    "motivacion": "Que el camino se comparta. Un logro sin nadie que lo celebre casi no cuenta como logro.",
    "bajo_presion": "Dispersas energía en conversación y validación, y a veces confundes hablar del problema con resolverlo.",
    "teme": "El camino silencioso, sin testigos ni reconocimiento.",
    "seria_mas_eficaz_si": "Te entrenaras en sostener tramos en soledad, sin que eso signifique perder el rumbo.",
    "libro_recomendado": "Camina sin separarte de ti"
  },
  {
    "codigo": "SSSS",
    "nombre": "Caminante que Sostiene",
    "retrato": "Caminas a paso constante, sin sobresaltos ni prisas. Tu terreno es la fiabilidad: los demás saben que estarás ahí, mañana y pasado, al mismo ritmo firme. Tu fuerza es la constancia; tu reto, atreverte a acelerar cuando el momento de verdad lo pide.",
    "motivacion": "Un paso constante, sin sobresaltos. La fiabilidad es tu forma de excelencia.",
    "bajo_presion": "Te repliegas y buscas que todo vuelva cuanto antes al cauce conocido; el cambio brusco te cuesta más que el esfuerzo.",
    "teme": "Que te obliguen a cambiar de ruta sin aviso.",
    "seria_mas_eficaz_si": "Te permitieras acelerar cuando el momento realmente lo pide, en vez de proteger el ritmo por sistema.",
    "libro_recomendado": "Disciplina para indisciplinados"
  },
  {
    "codigo": "OOOO",
    "nombre": "Caminante que Observa",
    "retrato": "Antes de pisar, miras. Estudias el terreno, calculas la ruta y solo entonces avanzas, porque para ti un paso bien pensado vale por diez dados a ciegas. Tu don es la lucidez; tu trampa, creer que el mapa puede estar completo antes de caminar.",
    "motivacion": "Entender el terreno antes de pisarlo. Un paso bien calculado vale más que diez dados a ciegas.",
    "bajo_presion": "Te repliegas hacia el análisis y revisas una vez más antes de decidir; el riesgo es que la revisión no termine nunca.",
    "teme": "Equivocarte por no haber mirado bien.",
    "seria_mas_eficaz_si": "Aceptaras que ningún mapa está completo antes de caminar, y que parte del terreno solo se conoce pisándolo.",
    "libro_recomendado": "No todo lo que te frena es tuyo"
  },
  {
    "codigo": "PA",
    "nombre": "Caminante que Arrastra",
    "retrato": "Avanzas rápido y sueles llevar a otros en tu impulso: pocas veces caminas del todo en soledad. Necesitas tanto llegar como que se note lo lejos que has llegado. Tu fuerza mueve a grupos enteros; tu reto, mirar atrás y preguntar antes de arrastrar.",
    "motivacion": "Moverte rápido y llevar a otros contigo. Necesitas tanto el resultado como el aplauso que lo acompaña.",
    "bajo_presion": "Impones el ritmo sin pedir permiso, y puedes arrollar sin darte cuenta a quien camina más despacio.",
    "teme": "Que el grupo avance sin tu empuje, o que nadie note lo lejos que has llegado.",
    "seria_mas_eficaz_si": "Aprendieras a preguntar antes de arrastrar, y a celebrar el paso de otros sin necesitar protagonizarlo.",
    "libro_recomendado": "El Ikigai que no te contaron"
  },
  {
    "codigo": "PO",
    "nombre": "Caminante que Calcula",
    "retrato": "Avanzas, sí, pero solo cuando entiendes el terreno. Analizas primero y luego decides rápido, sin titubear. Tu don es unir cabeza y acción; tu trampa, exigir un análisis perfecto que nunca acaba de llegar.",
    "motivacion": "Avanzar, pero solo después de haber entendido el terreno. Decides rápido una vez que has analizado.",
    "bajo_presion": "Te vuelves distante y cortante, priorizando la eficacia sobre cualquier consideración que la ralentice.",
    "teme": "Actuar sobre información incompleta y que el error sea evidente para todos.",
    "seria_mas_eficaz_si": "Aceptaras que el análisis perfecto no existe, y que parte de caminar es tolerar la incertidumbre.",
    "libro_recomendado": "No todo lo que te frena es tuyo"
  },
  {
    "codigo": "AS",
    "nombre": "Caminante que Acoge",
    "retrato": "Caminas pendiente de que nadie se quede atrás. El ritmo lo marca quien va más despacio, porque tiendes a sentir que el camino sabe mejor si se recorre en compañía y en calma. Tu don es acoger; tu aprendizaje, entender que sostener a alguien no siempre es complacerlo.",
    "motivacion": "Que nadie se quede atrás. El camino solo tiene sentido si se recorre en buena compañía y sin prisa.",
    "bajo_presion": "Evitas el conflicto a toda costa, incluso cuando decir algo incómodo sería lo más útil.",
    "teme": "Romper la armonía del grupo, aunque eso signifique callar algo importante.",
    "seria_mas_eficaz_si": "Entendieras que sostener no siempre significa complacer.",
    "libro_recomendado": "Camina sin separarte de ti"
  },
  {
    "codigo": "SO",
    "nombre": "Caminante del Método",
    "retrato": "Confías en el proceso más que en el impulso. Un camino claro, sin atajos ni sorpresas, es tu terreno seguro. Tu fuerza es el orden; tu reto, improvisar cuando el mapa ya no describe lo que estás pisando.",
    "motivacion": "Un proceso claro, sin sorpresas ni atajos. Confías en el sistema más que en el impulso.",
    "bajo_presion": "Te aferras al procedimiento incluso cuando la situación pide flexibilidad.",
    "teme": "El caos, el cambio sin estructura previa que lo sostenga.",
    "seria_mas_eficaz_si": "Te permitieras improvisar cuando el mapa ya no describe el terreno real.",
    "libro_recomendado": "Disciplina para indisciplinados"
  },
  {
    "codigo": "PS",
    "nombre": "Caminante que no se Desvía",
    "retrato": "Cuando eliges una dirección, la sostienes cueste lo que cueste. Tu determinación no se mide en velocidad, sino en que no te desvías. Tu fuerza es esa persistencia; tu trampa, confundir sostener el rumbo con negarte a mirar de nuevo el mapa.",
    "motivacion": "Llegar a la meta sin desviarte, cueste lo que cueste. La determinación es tu fuerza, no la velocidad.",
    "bajo_presion": "Te cierras en una sola dirección y te cuesta reconsiderar, aunque el terreno haya cambiado.",
    "teme": "Haber invertido esfuerzo en un camino equivocado y tener que reconocerlo.",
    "seria_mas_eficaz_si": "Distinguieras entre perseverancia y obstinación: no es lo mismo sostener el rumbo que negarte a mirar el mapa de nuevo.",
    "libro_recomendado": "Disciplina para indisciplinados"
  },
  {
    "codigo": "AO",
    "nombre": "Caminante que Observa en Compañía",
    "retrato": "Miras a las personas antes que al terreno. Escuchas, observas y procesas en silencio antes de opinar, porque entender a quien tienes al lado es tu brújula. Tu don es la lectura fina; tu reto, atreverte a compartir lo que ves aunque aún no esté del todo verificado.",
    "motivacion": "Entender profundamente a quienes te rodean, más que al terreno en sí. Escuchas antes de opinar.",
    "bajo_presion": "Te retraes, procesas en silencio, y puedes parecer distante justo cuando más se te necesita cerca.",
    "teme": "Malinterpretar a alguien importante, o que te malinterpreten sin oportunidad de explicarte.",
    "seria_mas_eficaz_si": "Confiaras en compartir una primera impresión, aunque no esté aún del todo verificada.",
    "libro_recomendado": "Camina sin separarte de ti"
  },
  {
    "codigo": "PAO",
    "nombre": "Caminante Estratega",
    "retrato": "Avanzas con otros, pero por una ruta que ya has estudiado. Combinas impulso, relación y cálculo casi a partes iguales, y sueles tomar el mando con un plan bajo el brazo. Tu don es dirigir con criterio; tu reto, dejar sitio al plan que no es el tuyo.",
    "motivacion": "Avanzar con otros, pero solo por una ruta ya estudiada. Combinas impulso, relación y cálculo a partes iguales.",
    "bajo_presion": "Tomas el mando del grupo con un plan ya trazado, aunque no siempre lo consultes antes.",
    "teme": "Que el grupo se disperse por falta de dirección clara.",
    "seria_mas_eficaz_si": "Dejaras espacio para el plan que no es el tuyo, y confiaras en que el grupo también sabe leer el terreno.",
    "libro_recomendado": "El Ikigai que no te contaron"
  },
  {
    "codigo": "ASO",
    "nombre": "Caminante que Cuida el Proceso",
    "retrato": "Caminas para que el grupo llegue entero, con cada paso bien dado y sin forzar a nadie a correr. Cuidas el ritmo y el proceso por igual. Tu don es que nadie se pierda por el camino; tu aprendizaje, ver que a veces cuidar bien también significa avanzar.",
    "motivacion": "Que el grupo llegue entero, con cada paso bien dado y sin forzar a nadie a correr.",
    "bajo_presion": "Ralentizas aún más para no dejar a nadie atrás, incluso cuando la situación pide avanzar.",
    "teme": "Que tu cuidado se confunda con lentitud, o que alguien se sienta al margen del camino.",
    "seria_mas_eficaz_si": "Aceptaras que a veces cuidar bien también significa avanzar, no solo esperar.",
    "libro_recomendado": "No todo lo que te frena es tuyo"
  },
  {
    "codigo": "PAS",
    "nombre": "Caminante Motor",
    "retrato": "Mantienes al grupo en marcha: empujas con energía, cercanía y ritmo, sin frenar pero sin quemar a nadie. Decides sobre la marcha y ya revisarás después. Tu fuerza es sostener el movimiento; tu reto, parar a pensar antes de empujar, no después.",
    "motivacion": "Que el grupo avance de forma constante, sin frenar pero sin quemar a nadie. Combinas impulso, cercanía y ritmo sostenido.",
    "bajo_presion": "Empujas con energía pero te guardas el análisis para después: decides y ya revisarás sobre la marcha.",
    "teme": "Que el grupo pierda la cohesión por ir demasiado rápido, o el ritmo por pararte a pensar de más.",
    "seria_mas_eficaz_si": "Te detuvieras antes de empujar, no después: la prisa por mantener unido al grupo a veces te impide ver que el rumbo no es el correcto.",
    "libro_recomendado": "Camina sin separarte de ti"
  },
  {
    "codigo": "PSO",
    "nombre": "Caminante de Paso Firme",
    "retrato": "Avanzas con paso firme, sin prisa pero sin pausa, y siempre sobre terreno ya comprobado. Tu método es tu roca. Tu fuerza es esa solidez; tu trampa, volverte inflexible justo cuando el propio método pide cambiar.",
    "motivacion": "Avanzar con paso firme, sin prisa pero sin pausa, y siempre sobre terreno ya comprobado.",
    "bajo_presion": "Te vuelves inflexible: confías tanto en tu método que te cuesta admitir que quizá haya que cambiarlo.",
    "teme": "El error por descuido, y también el caos que rompería tu sistema de avance.",
    "seria_mas_eficaz_si": "Aceptaras pequeñas dosis de improvisación como parte legítima del camino, no como fallo del plan.",
    "libro_recomendado": "Disciplina para indisciplinados"
  },
  {
    "codigo": "PASO",
    "nombre": "Caminante en Equilibrio",
    "retrato": "Ningún eje manda por encima de los demás: decides, acompañas, sostienes y observas según lo pida cada momento. No tienes un modo por defecto, los tienes todos disponibles. Tu don es la versatilidad; tu reto, confiar en que esa adaptabilidad ya es una fuerza, no algo que compensar.",
    "motivacion": "Ningún eje domina con claridad sobre los demás: decides, acompañas, sostienes y observas según lo pida cada momento, no según un patrón fijo.",
    "bajo_presion": "Respondes con la energía que la situación necesita, aunque puedes dudar unos instantes de más al no tener un modo por defecto claro.",
    "teme": "Perder esa capacidad de adaptarte y caer en un solo modo de caminar.",
    "seria_mas_eficaz_si": "Confiaras en que esa versatilidad ya es una fuerza en sí misma, y no algo que compensar por no tener un tipo definido.",
    "libro_recomendado": "Sin uno que destaque especialmente: es el perfil que más se beneficia de ver el método completo"
  }
]

// ---------- Lógica de cálculo (pura) ----------

function contarElecciones(answers: Answer[]) {
  const maskCount: Record<Dim, number> = { P: 0, A: 0, S: 0, O: 0 }
  const menosCount: Record<Dim, number> = { P: 0, A: 0, S: 0, O: 0 }
  for (const a of answers) {
    maskCount[a.mas]++
    menosCount[a.menos]++
  }
  return { maskCount, menosCount }
}

// Punto neutro por dimensión: si eligieras al azar, cada eje saldría BASE veces
// como MÁS y BASE como MENOS. Es el "cero" contra el que se miden ambos gráficos.
const BASE = TOTAL_GRUPOS / DIMS.length

// Máscara (adaptado): cuánto MÁS que el neutro PRESENTAS ese rasgo. Sale de los
// MÁS. Positivo = lo muestras por encima de lo esperable; negativo = lo ocultas.
function calcularMascara(maskCount: Record<Dim, number>): Record<Dim, number> {
  const mascara = {} as Record<Dim, number>
  for (const d of DIMS) mascara[d] = maskCount[d] - BASE
  return mascara
}

// Natural (instintivo): tu nivel real del rasgo. Sale de los MENOS: rechazarlo
// mucho lo baja. Positivo = tu instinto lo sostiene; negativo = tu instinto lo
// rechaza. Misma escala que la máscara (ambos centrados en el neutro), para que
// la brecha entre ambos sea comparable y pueda ir en las dos direcciones.
function calcularNatural(menosCount: Record<Dim, number>): Record<Dim, number> {
  const natural = {} as Record<Dim, number>
  for (const d of DIMS) natural[d] = BASE - menosCount[d]
  return natural
}

function calcularNetScores(
  maskCount: Record<Dim, number>,
  menosCount: Record<Dim, number>
): Record<Dim, number> {
  const net = {} as Record<Dim, number>
  for (const d of DIMS) net[d] = maskCount[d] - menosCount[d]
  return net
}

// Dimensiones dentro de MARGEN_DOMINANCIA del máximo forman el código,
// siempre en orden P-A-S-O. Una sola dominante => se repite 4 veces.
function resolverCodigoPatron(netScores: Record<Dim, number>, margen = MARGEN_DOMINANCIA): string {
  const max = Math.max(...DIMS.map(d => netScores[d]))
  const dominantes = DIMS.filter(d => max - netScores[d] <= margen)
  if (dominantes.length === 1) return dominantes[0].repeat(4)
  if (dominantes.length === 4) return 'PASO'
  return DIMS.filter(d => dominantes.includes(d)).join('')
}

// Brecha por eje = máscara − natural, ambos ya en la misma escala (desviación
// del neutro). Positivo => te exiges de más (presentas el rasgo por encima de tu
// instinto). Negativo => guardas más (tu instinto lo sostiene más de lo que
// muestras). Cero => alineado. Ordenadas por magnitud de la separación.
function calcularBrechas(mascara: Record<Dim, number>, natural: Record<Dim, number>) {
  return DIMS.map(d => {
    const valor = mascara[d] - natural[d]
    return {
      dimension: d,
      valor,
      direccion: (valor > 0 ? 'exige_de_mas' : valor < 0 ? 'esconde' : 'alineado') as
        | 'exige_de_mas'
        | 'esconde'
        | 'alineado',
    }
  }).sort((a, b) => Math.abs(b.valor) - Math.abs(a.valor))
}

function calcularPuntoCiego(
  maskCount: Record<Dim, number>,
  menosCount: Record<Dim, number>
): Dim {
  const total = {} as Record<Dim, number>
  for (const d of DIMS) total[d] = maskCount[d] + menosCount[d]
  return DIMS.reduce((a, b) => (total[a] <= total[b] ? a : b))
}

function calcularContradicciones(
  maskCount: Record<Dim, number>,
  menosCount: Record<Dim, number>,
  umbral = UMBRAL_CONTRADICCION
): Dim[] {
  return DIMS.filter(d => Math.min(maskCount[d], menosCount[d]) >= umbral)
}

export function calcularInformePaso(answers: Answer[]): InformePaso {
  if (!Array.isArray(answers) || answers.length !== TOTAL_GRUPOS) {
    throw new Error(`calcularInformePaso espera ${TOTAL_GRUPOS} respuestas, recibió ${answers?.length ?? 0}`)
  }
  const { maskCount, menosCount } = contarElecciones(answers)
  const mascara = calcularMascara(maskCount)
  const natural = calcularNatural(menosCount)
  const netScores = calcularNetScores(maskCount, menosCount)
  return {
    scores: netScores,
    mascara,
    natural,
    codigoPatron: resolverCodigoPatron(netScores),
    brechas: calcularBrechas(mascara, natural),
    puntoCiego: calcularPuntoCiego(maskCount, menosCount),
    contradicciones: calcularContradicciones(maskCount, menosCount),
  }
}

export function getPatron(codigo: string): Patron | undefined {
  return PASO_PATRONES.find(p => p.codigo === codigo)
}

export function getPasoGroups(locale: string): Grupo[] {
  if (locale === 'en') return PASO_GROUPS_EN
  if (locale === 'ca') return PASO_GROUPS_CA
  return PASO_GRUPOS
}

export function getPasoPatterns(locale: string): Patron[] {
  if (locale === 'en') return PASO_PATTERNS_EN
  if (locale === 'ca') return PASO_PATTERNS_CA
  return PASO_PATRONES
}

export function getLocalizedPatron(codigo: string, locale: string): Patron | undefined {
  return getPasoPatterns(locale).find(p => p.codigo === codigo)
}
