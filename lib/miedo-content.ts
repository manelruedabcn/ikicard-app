// ============================================================
// ¿DE QUIÉN ES TU MIEDO? — Contenido de la herramienta.
// Test del libro en preparación sobre el miedo (proyecto "El miedo").
// Tres pasos: qué miedo te mueve (15 frases, cinco figuras), de dónde
// crees que viene (4 preguntas) y si te protege o te gobierna (3 frases).
//
// ⚠️ BORRADOR: las frases y los textos de resultado los propuso Claude
// el 19/12/2026 a partir del diseño del test; Manel los reescribirá con
// su voz, como en Máscaras. CA y EN son traducción del castellano.
//
// Trilingüe: castellano, catalán e inglés, elegido por locale con
// contentLang(). La lógica (códigos, ids, umbrales, orden) NO depende
// del idioma.
// ============================================================

import { contentLang } from './content-locale'
import type { MaskCode } from './masks-content'

export type FearCode = 'protector' | 'adaptador' | 'buscador' | 'controlador' | 'demostrador'

export const FEAR_CODES: FearCode[] = ['protector', 'adaptador', 'buscador', 'controlador', 'demostrador']

export interface FearStatement {
  // Id estable (no depende del orden ni del idioma), para guardar la
  // puntuación cruda. prot_1..3 · adap_1..3 · busc_1..3 · ctrl_1..3 · dem_1..3.
  id: string
  fear: FearCode
  text: string
}

// Las 15 frases ya en el orden en que se muestran: mezcladas, para que
// no se lean por bloques. Escala: 1 = casi nunca, 5 = casi siempre.
const STATEMENTS_ES: FearStatement[] = [
  { id: 'prot_1', fear: 'protector', text: 'Me cuesta desprenderme de cosas, lugares o personas aunque ya no me hagan bien.' },
  { id: 'adap_1', fear: 'adaptador', text: 'Antes de decidir algo importante, pienso en qué dirán los demás.' },
  { id: 'busc_1', fear: 'buscador', text: 'Cuando consigo algo, enseguida necesito una meta nueva.' },
  { id: 'ctrl_1', fear: 'controlador', text: 'Necesito saber qué va a pasar antes de dar un paso.' },
  { id: 'dem_1', fear: 'demostrador', text: 'Siento que tengo que ganarme mi sitio una y otra vez.' },
  { id: 'prot_2', fear: 'protector', text: 'Prefiero lo malo conocido a lo bueno por conocer.' },
  { id: 'adap_2', fear: 'adaptador', text: 'Evito discutir aunque eso signifique callarme lo que pienso.' },
  { id: 'busc_2', fear: 'buscador', text: 'Me inquieta estar quieto sin nada que hacer.' },
  { id: 'ctrl_2', fear: 'controlador', text: 'Repaso en mi cabeza todo lo que podría salir mal.' },
  { id: 'dem_2', fear: 'demostrador', text: 'Un error mío me pesa más que diez aciertos.' },
  { id: 'prot_3', fear: 'protector', text: 'Cuando algo va bien, pienso en cómo podría perderlo.' },
  { id: 'adap_3', fear: 'adaptador', text: 'No estoy tranquilo si alguien cercano está molesto conmigo.' },
  { id: 'busc_3', fear: 'buscador', text: 'Siento que mi vida de verdad todavía no ha empezado.' },
  { id: 'ctrl_3', fear: 'controlador', text: 'Me cuesta dejar algo en manos de otros.' },
  { id: 'dem_3', fear: 'demostrador', text: 'Necesito que se reconozca lo que hago.' },
]

const STATEMENTS_CA: FearStatement[] = [
  { id: 'prot_1', fear: 'protector', text: 'Em costa desprendre’m de coses, llocs o persones encara que ja no em facin bé.' },
  { id: 'adap_1', fear: 'adaptador', text: 'Abans de decidir alguna cosa important, penso en què diran els altres.' },
  { id: 'busc_1', fear: 'buscador', text: 'Quan aconsegueixo alguna cosa, de seguida necessito una meta nova.' },
  { id: 'ctrl_1', fear: 'controlador', text: 'Necessito saber què passarà abans de fer un pas.' },
  { id: 'dem_1', fear: 'demostrador', text: 'Sento que m’he de guanyar el meu lloc una vegada i una altra.' },
  { id: 'prot_2', fear: 'protector', text: 'Prefereixo el dolent conegut que el bo per conèixer.' },
  { id: 'adap_2', fear: 'adaptador', text: 'Evito discutir encara que això vulgui dir callar el que penso.' },
  { id: 'busc_2', fear: 'buscador', text: 'M’inquieta estar quiet sense res a fer.' },
  { id: 'ctrl_2', fear: 'controlador', text: 'Repasso al cap tot el que podria sortir malament.' },
  { id: 'dem_2', fear: 'demostrador', text: 'Un error meu em pesa més que deu encerts.' },
  { id: 'prot_3', fear: 'protector', text: 'Quan alguna cosa va bé, penso en com la podria perdre.' },
  { id: 'adap_3', fear: 'adaptador', text: 'No estic tranquil si algú proper està molest amb mi.' },
  { id: 'busc_3', fear: 'buscador', text: 'Sento que la meva vida de debò encara no ha començat.' },
  { id: 'ctrl_3', fear: 'controlador', text: 'Em costa deixar alguna cosa en mans dels altres.' },
  { id: 'dem_3', fear: 'demostrador', text: 'Necessito que es reconegui el que faig.' },
]

const STATEMENTS_EN: FearStatement[] = [
  { id: 'prot_1', fear: 'protector', text: 'I find it hard to let go of things, places or people, even when they no longer do me good.' },
  { id: 'adap_1', fear: 'adaptador', text: 'Before I decide something important, I think about what others will say.' },
  { id: 'busc_1', fear: 'buscador', text: 'When I achieve something, I immediately need a new goal.' },
  { id: 'ctrl_1', fear: 'controlador', text: 'I need to know what will happen before I take a step.' },
  { id: 'dem_1', fear: 'demostrador', text: 'I feel I have to earn my place again and again.' },
  { id: 'prot_2', fear: 'protector', text: 'I prefer the devil I know to the one I don’t.' },
  { id: 'adap_2', fear: 'adaptador', text: 'I avoid arguing, even if it means keeping quiet about what I think.' },
  { id: 'busc_2', fear: 'buscador', text: 'Being still with nothing to do makes me uneasy.' },
  { id: 'ctrl_2', fear: 'controlador', text: 'I go over everything that could go wrong in my head.' },
  { id: 'dem_2', fear: 'demostrador', text: 'One mistake weighs more on me than ten things done right.' },
  { id: 'prot_3', fear: 'protector', text: 'When something is going well, I think about how I could lose it.' },
  { id: 'adap_3', fear: 'adaptador', text: 'I can’t settle if someone close to me is upset with me.' },
  { id: 'busc_3', fear: 'buscador', text: 'I feel my real life hasn’t started yet.' },
  { id: 'ctrl_3', fear: 'controlador', text: 'I find it hard to leave things in other people’s hands.' },
  { id: 'dem_3', fear: 'demostrador', text: 'I need what I do to be recognised.' },
]

// Las cinco figuras del miedo.
//   name  = nombre de la figura.
//   fear  = el miedo de fondo, como sintagma ("el miedo a perder").
//   description = qué hace para protegerse, en dos líneas.
//   gift  = lo que te ha dado (sin juicio: te ha cuidado).
//   familyQuestion = una pregunta para hacer en tu familia.
//   step  = un paso pequeño.
export interface FearMeta {
  code: FearCode
  name: string
  fear: string
  description: string
  gift: string
  familyQuestion: string
  /** Situaciones cotidianas para que cada cual se reconozca (o no). */
  examples: string[]
  step: string
}

const FEARS_ES: FearMeta[] = [
  {
    code: 'protector',
    name: 'El Protector',
    fear: 'el miedo a perder',
    description:
      'Guarda lo que tiene porque perderlo le parece insoportable. Se queda en lo conocido, aunque ya le quede pequeño.',
    gift: 'Te ha enseñado a cuidar lo que importa y a no tirar por la borda lo que costó conseguir.',
    familyQuestion: '¿Qué perdió tu familia alguna vez que nunca dejó de temer perder otra vez?',
    step: 'Elige una cosa pequeña que guardas «por si acaso» y suéltala esta semana.',
    examples: [
      'Sigues en un trabajo que ya no te llena porque «al menos es seguro».',
      'Guardas cosas, dinero o relaciones «por si acaso», aunque te pesen.',
      'Te cuesta celebrar algo bueno porque enseguida piensas en que se puede acabar.',
    ],
  },
  {
    code: 'adaptador',
    name: 'El Adaptador',
    fear: 'el miedo al rechazo',
    description:
      'Se ajusta a lo que los demás esperan para no quedarse fuera. Cede, calla y complace antes de arriesgar el vínculo.',
    gift: 'Te ha dado una gran sensibilidad para leer a los demás y cuidar la convivencia.',
    familyQuestion: '¿Qué pasaba en tu casa cuando alguien decía lo que pensaba?',
    step: 'Di un «no» pequeño esta semana, sin dar más explicaciones de las necesarias.',
    examples: [
      'Dices que sí cuando querías decir que no, y luego te enfadas contigo.',
      'Antes de opinar en una reunión o en una cena, miras qué piensan los demás.',
      'Si alguien está serio contigo, das vueltas a qué habrás hecho mal.',
    ],
  },
  {
    code: 'buscador',
    name: 'El Buscador',
    fear: 'el miedo al vacío',
    description:
      'Necesita una meta, una experiencia o una respuesta nueva para no sentir el hueco. Confunde a veces moverse con avanzar.',
    gift: 'Te ha dado curiosidad, ganas de aprender y la capacidad de empezar de nuevo.',
    familyQuestion: '¿Alguien en tu familia sintió que su vida no fue la que quería vivir?',
    step: 'Regálate diez minutos al día sin hacer nada y observa qué aparece.',
    examples: [
      'Terminas un proyecto y, antes de disfrutarlo, ya estás pensando en el siguiente.',
      'Un domingo sin planes te inquieta, como si estuvieras perdiendo el tiempo.',
      'Cambias de curso, de libro o de afición cuando lo nuevo deja de emocionarte.',
    ],
  },
  {
    code: 'controlador',
    name: 'El Controlador',
    fear: 'el miedo a perder el control',
    description:
      'Anticipa, planifica y lo sujeta todo para que nada le sorprenda. Le cuesta confiar en lo que no depende de él.',
    gift: 'Te ha hecho una persona previsora, responsable y capaz de sostener mucho.',
    familyQuestion: '¿Qué sorpresa mala vivió tu familia que le enseñó a no fiarse de lo imprevisto?',
    step: 'Deja una decisión pequeña en manos de otra persona y no la revises.',
    examples: [
      'Repasas mentalmente lo que puede salir mal antes de un viaje o una reunión.',
      'Te cuesta delegar: prefieres hacerlo tú para que salga como debe.',
      'Un cambio de planes de última hora te descoloca más de lo que querrías admitir.',
    ],
  },
  {
    code: 'demostrador',
    name: 'El Demostrador',
    fear: 'el miedo a no estar a la altura',
    description:
      'Necesita demostrar una y otra vez que merece su lugar. Un error le pesa más que muchos aciertos.',
    gift: 'Te ha dado exigencia, capacidad de esfuerzo y ganas de hacer las cosas bien.',
    familyQuestion: '¿Qué tenías que hacer de pequeño para que en casa estuvieran orgullosos de ti?',
    step: 'Haz algo esta semana solo porque te gusta, sin contárselo a nadie.',
    examples: [
      'Un comentario crítico te dura días, aunque te hayan dicho muchas cosas buenas.',
      'Descansar te hace sentir culpable si no te lo has «ganado» antes.',
      'Revisas un trabajo una y otra vez antes de enseñarlo, por si no está a la altura.',
    ],
  },
]

const FEARS_CA: FearMeta[] = [
  {
    code: 'protector',
    name: 'El Protector',
    fear: 'la por de perdre',
    description:
      'Guarda el que té perquè perdre-ho li sembla insuportable. Es queda en el que coneix, encara que ja se li hagi quedat petit.',
    gift: 'T’ha ensenyat a cuidar el que importa i a no llençar el que va costar aconseguir.',
    familyQuestion: 'Què va perdre la teva família alguna vegada que mai no va deixar de témer tornar a perdre?',
    step: 'Tria una cosa petita que guardes «per si de cas» i deixa-la anar aquesta setmana.',
    examples: [
      'Continues en una feina que ja no t’omple perquè «almenys és segura».',
      'Guardes coses, diners o relacions «per si de cas», encara que et pesin.',
      'Et costa celebrar una cosa bona perquè de seguida penses que es pot acabar.',
    ],
  },
  {
    code: 'adaptador',
    name: 'L’Adaptador',
    fear: 'la por al rebuig',
    description:
      'S’ajusta al que els altres esperen per no quedar-se fora. Cedeix, calla i complau abans d’arriscar el vincle.',
    gift: 'T’ha donat una gran sensibilitat per llegir els altres i cuidar la convivència.',
    familyQuestion: 'Què passava a casa teva quan algú deia el que pensava?',
    step: 'Digues un «no» petit aquesta setmana, sense donar més explicacions de les necessàries.',
    examples: [
      'Dius que sí quan volies dir que no, i després t’enfades amb tu.',
      'Abans d’opinar en una reunió o en un sopar, mires què pensen els altres.',
      'Si algú està seriós amb tu, dones voltes a què deus haver fet malament.',
    ],
  },
  {
    code: 'buscador',
    name: 'El Cercador',
    fear: 'la por al buit',
    description:
      'Necessita una meta, una experiència o una resposta nova per no sentir el forat. De vegades confon moure’s amb avançar.',
    gift: 'T’ha donat curiositat, ganes d’aprendre i la capacitat de tornar a començar.',
    familyQuestion: 'Algú de la teva família va sentir que la seva vida no va ser la que volia viure?',
    step: 'Regala’t deu minuts al dia sense fer res i observa què apareix.',
    examples: [
      'Acabes un projecte i, abans de gaudir-lo, ja penses en el següent.',
      'Un diumenge sense plans et neguiteja, com si perdessis el temps.',
      'Canvies de curs, de llibre o d’afició quan el que és nou deixa d’emocionar-te.',
    ],
  },
  {
    code: 'controlador',
    name: 'El Controlador',
    fear: 'la por de perdre el control',
    description:
      'Anticipa, planifica i ho subjecta tot perquè res no el sorprengui. Li costa confiar en el que no depèn d’ell.',
    gift: 'T’ha fet una persona previsora, responsable i capaç de sostenir molt.',
    familyQuestion: 'Quina sorpresa dolenta va viure la teva família que li va ensenyar a no refiar-se de l’imprevist?',
    step: 'Deixa una decisió petita en mans d’una altra persona i no la revisis.',
    examples: [
      'Repasses mentalment què pot sortir malament abans d’un viatge o d’una reunió.',
      'Et costa delegar: prefereixes fer-ho tu perquè surti com cal.',
      'Un canvi de plans d’última hora et descol·loca més del que voldries admetre.',
    ],
  },
  {
    code: 'demostrador',
    name: 'El Demostrador',
    fear: 'la por de no estar a l’altura',
    description:
      'Necessita demostrar una vegada i una altra que mereix el seu lloc. Un error li pesa més que molts encerts.',
    gift: 'T’ha donat exigència, capacitat d’esforç i ganes de fer les coses bé.',
    familyQuestion: 'Què havies de fer de petit perquè a casa estiguessin orgullosos de tu?',
    step: 'Fes alguna cosa aquesta setmana només perquè t’agrada, sense explicar-ho a ningú.',
    examples: [
      'Un comentari crític et dura dies, encara que t’hagin dit moltes coses bones.',
      'Descansar et fa sentir culpable si no t’ho has «guanyat» abans.',
      'Revises una feina una vegada i una altra abans d’ensenyar-la, per si no està a l’altura.',
    ],
  },
]

const FEARS_EN: FearMeta[] = [
  {
    code: 'protector',
    name: 'The Protector',
    fear: 'the fear of losing',
    description:
      'Holds on to what it has because losing it feels unbearable. Stays with the familiar, even when it has grown too small.',
    gift: 'It has taught you to look after what matters and not to throw away what was hard to build.',
    familyQuestion: 'What did your family once lose that it never stopped fearing losing again?',
    step: 'Choose one small thing you keep “just in case” and let it go this week.',
    examples: [
      'You stay in a job that no longer fulfils you because \"at least it’s safe\".',
      'You keep things, money or relationships \"just in case\", even when they weigh on you.',
      'It’s hard to enjoy something good because you immediately think it could end.',
    ],
  },
  {
    code: 'adaptador',
    name: 'The Adapter',
    fear: 'the fear of rejection',
    description:
      'Adjusts to what others expect so as not to be left out. Gives way, keeps quiet and pleases rather than risk the bond.',
    gift: 'It has given you a fine sensitivity for reading others and caring for those around you.',
    familyQuestion: 'What happened in your home when someone said what they really thought?',
    step: 'Say one small “no” this week, without more explanation than you need.',
    examples: [
      'You say yes when you meant no, and then feel annoyed with yourself.',
      'Before giving your opinion at a meeting or a dinner, you check what others think.',
      'If someone seems cold with you, you keep wondering what you did wrong.',
    ],
  },
  {
    code: 'buscador',
    name: 'The Seeker',
    fear: 'the fear of emptiness',
    description:
      'Needs a new goal, experience or answer so as not to feel the gap. Sometimes mistakes moving for getting somewhere.',
    gift: 'It has given you curiosity, a love of learning and the ability to begin again.',
    familyQuestion: 'Did anyone in your family feel their life was not the one they wanted to live?',
    step: 'Give yourself ten minutes a day of doing nothing, and notice what turns up.',
    examples: [
      'You finish a project and, before enjoying it, you’re already thinking about the next one.',
      'A Sunday with no plans leaves you restless, as if you were wasting time.',
      'You switch courses, books or hobbies once the new thing stops exciting you.',
    ],
  },
  {
    code: 'controlador',
    name: 'The Controller',
    fear: 'the fear of losing control',
    description:
      'Anticipates, plans and holds everything tight so nothing comes as a surprise. Finds it hard to trust what does not depend on it.',
    gift: 'It has made you foresighted, responsible and able to carry a great deal.',
    familyQuestion: 'What bad surprise did your family live through that taught it not to trust the unexpected?',
    step: 'Leave one small decision in someone else’s hands, and don’t check it.',
    examples: [
      'Before a trip or a meeting, you go over everything that could go wrong.',
      'You find it hard to delegate: you’d rather do it yourself so it comes out right.',
      'A last-minute change of plans unsettles you more than you’d like to admit.',
    ],
  },
  {
    code: 'demostrador',
    name: 'The Prover',
    fear: 'the fear of not measuring up',
    description:
      'Needs to prove again and again that it deserves its place. One mistake weighs more than many things done right.',
    gift: 'It has given you high standards, stamina and the wish to do things well.',
    familyQuestion: 'What did you have to do as a child for your family to be proud of you?',
    step: 'Do something this week only because you enjoy it, and tell no one.',
    examples: [
      'One critical comment stays with you for days, even after plenty of praise.',
      'Resting makes you feel guilty unless you’ve \"earned\" it first.',
      'You check your work again and again before showing it, in case it isn’t good enough.',
    ],
  },
]

const INTRO_ES = {
  kicker: 'El miedo que te mueve',
  title: '¿De quién es tu miedo?',
  hook: 'Muchos de tus miedos no empezaron contigo. Este test te ayuda a ver cuál te mueve, de dónde crees que viene y si todavía te protege.',
  instructions:
    'Son tres pasos cortos. Responde pensando en quién eres hoy, en la mayoría de tus días. Puntúa cada frase del 1 al 5: 1 = casi nunca, 5 = casi siempre. Léelas sin pensar demasiado.',
}

const INTRO_CA = {
  kicker: 'La por que et mou',
  title: 'De qui és la teva por?',
  hook: 'Moltes de les teves pors no van començar amb tu. Aquest test t’ajuda a veure quina et mou, d’on creus que ve i si encara et protegeix.',
  instructions:
    'Són tres passos curts. Respon pensant en qui ets avui, la majoria dels teus dies. Puntua cada frase de l’1 al 5: 1 = gairebé mai, 5 = gairebé sempre. Llegeix-les sense pensar-hi massa.',
}

const INTRO_EN = {
  kicker: 'The fear that moves you',
  title: 'Whose fear is it?',
  hook: 'Many of your fears did not begin with you. This test helps you see which one moves you, where you think it comes from, and whether it still protects you.',
  instructions:
    'There are three short steps. Answer as the person you are today, on most days. Rate each statement from 1 to 5: 1 = almost never, 5 = almost always. Read them without overthinking.',
}

// ------------------------------------------------------------
// PASO 2. ¿De dónde crees que viene? Cuatro preguntas sobre el miedo
// dominante. Respuestas: si | no | ns (no lo sé).
// ------------------------------------------------------------
export type OriginCode = 'familia' | 'vivido' | 'entorno' | 'serie'
export const ORIGIN_CODES: OriginCode[] = ['familia', 'vivido', 'entorno', 'serie']
export type OriginAnswer = 'si' | 'no' | 'ns'

export interface OriginQuestion {
  code: OriginCode
  question: string
  // Lectura si la respuesta es "sí".
  reading: string
}

const ORIGIN_ES: OriginQuestion[] = [
  {
    code: 'familia',
    question: '¿Recuerdas a alguien de tu familia con este mismo miedo?',
    reading: 'Lo aprendiste en casa. Viste a alguien querido vivir con él, y tu cuerpo tomó nota.',
  },
  {
    code: 'vivido',
    question: '¿Hubo algo que viviste tú que te enseñó a temer esto?',
    reading: 'Lo viviste. Algo te pasó, y este miedo se quedó para que no volviera a pasar.',
  },
  {
    code: 'entorno',
    question: '¿Era un miedo normal en el lugar o la época en que creciste?',
    reading: 'Venía del aire que respirabas: del barrio, del país o del tiempo en que creciste.',
  },
  {
    code: 'serie',
    question: '¿Lo recuerdas desde muy pequeño, antes de saber por qué?',
    reading: 'Puede que forme parte de tu manera de ser desde el principio. También eso cuenta.',
  },
]

const ORIGIN_CA: OriginQuestion[] = [
  {
    code: 'familia',
    question: 'Recordes algú de la teva família amb aquesta mateixa por?',
    reading: 'La vas aprendre a casa. Vas veure algú estimat viure amb ella, i el teu cos en va prendre nota.',
  },
  {
    code: 'vivido',
    question: 'Va passar alguna cosa que vas viure tu que et va ensenyar a témer això?',
    reading: 'La vas viure. Et va passar alguna cosa, i aquesta por es va quedar perquè no tornés a passar.',
  },
  {
    code: 'entorno',
    question: 'Era una por normal al lloc o a l’època en què vas créixer?',
    reading: 'Venia de l’aire que respiraves: del barri, del país o del temps en què vas créixer.',
  },
  {
    code: 'serie',
    question: 'La recordes des de molt petit, abans de saber per què?',
    reading: 'Potser forma part de la teva manera de ser des del principi. També això compta.',
  },
]

const ORIGIN_EN: OriginQuestion[] = [
  {
    code: 'familia',
    question: 'Do you remember someone in your family with this same fear?',
    reading: 'You learnt it at home. You saw someone you loved live with it, and your body took note.',
  },
  {
    code: 'vivido',
    question: 'Did something you lived through teach you to fear this?',
    reading: 'You lived it. Something happened to you, and this fear stayed so it would not happen again.',
  },
  {
    code: 'entorno',
    question: 'Was it a common fear where or when you grew up?',
    reading: 'It came from the air you breathed: the neighbourhood, the country or the times you grew up in.',
  },
  {
    code: 'serie',
    question: 'Do you remember it from very early on, before you knew why?',
    reading: 'It may have been part of who you are from the start. That counts too.',
  },
]

const ORIGIN_NOTE_ES =
  'No es un diagnóstico de dónde viene tu miedo. Es dónde lo sitúas tú hoy, y eso ya es mucho.'
const ORIGIN_NOTE_CA =
  'No és un diagnòstic d’on ve la teva por. És on la situes tu avui, i això ja és molt.'
const ORIGIN_NOTE_EN =
  'This is not a diagnosis of where your fear comes from. It is where you place it today, and that is already a lot.'

const ORIGIN_NONE_ES =
  'Hoy no sabes de dónde viene. Es normal: muchos miedos se aprenden antes de tener palabras para ellos.'
const ORIGIN_NONE_CA =
  'Avui no saps d’on ve. És normal: moltes pors s’aprenen abans de tenir paraules per a elles.'
const ORIGIN_NONE_EN =
  'Today you don’t know where it comes from. That is normal: many fears are learnt before we have words for them.'

// ------------------------------------------------------------
// PASO 3. ¿Te protege o te gobierna? Tres frases 1-5.
//   vig_protege  → a favor de "protege".
//   vig_renuncia, vig_distinto → a favor de "gobierna".
// ------------------------------------------------------------
export interface VigenciaStatement {
  id: 'vig_protege' | 'vig_renuncia' | 'vig_distinto'
  text: string
}

const VIGENCIA_ES: VigenciaStatement[] = [
  { id: 'vig_protege', text: 'Lo que este miedo protegía sigue existiendo en mi vida de hoy.' },
  { id: 'vig_renuncia', text: 'Este miedo me ha hecho renunciar a algo que de verdad quería.' },
  { id: 'vig_distinto', text: 'Si este miedo bajara la voz, sabría qué haría distinto.' },
]

const VIGENCIA_CA: VigenciaStatement[] = [
  { id: 'vig_protege', text: 'El que aquesta por protegia continua existint a la meva vida d’avui.' },
  { id: 'vig_renuncia', text: 'Aquesta por m’ha fet renunciar a alguna cosa que de debò volia.' },
  { id: 'vig_distinto', text: 'Si aquesta por abaixés la veu, sabria què faria diferent.' },
]

const VIGENCIA_EN: VigenciaStatement[] = [
  { id: 'vig_protege', text: 'What this fear protected still exists in my life today.' },
  { id: 'vig_renuncia', text: 'This fear has made me give up something I truly wanted.' },
  { id: 'vig_distinto', text: 'If this fear lowered its voice, I would know what I would do differently.' },
]

export type Verdict = 'protege' | 'ambos' | 'gobierna'

const VERDICT_ES: Record<Verdict, { title: string; text: string }> = {
  protege: {
    title: 'Hoy te protege',
    text: 'Este miedo sigue cuidando algo real de tu vida. No hace falta pelearse con él: basta con saber que está y por qué.',
  },
  ambos: {
    title: 'Te protege y te frena a la vez',
    text: 'Una parte de este miedo cuida algo que todavía importa. Otra parte responde a algo que ya no está. Separarlas es el trabajo.',
  },
  gobierna: {
    title: 'Te gobierna más de lo que te protege',
    text: 'Este miedo decide por ti en cosas que quieres. Puede que proteja un mundo que ya no existe. No es culpa tuya: es una señal para mirarlo de cerca.',
  },
}

const VERDICT_CA: Record<Verdict, { title: string; text: string }> = {
  protege: {
    title: 'Avui et protegeix',
    text: 'Aquesta por continua cuidant alguna cosa real de la teva vida. No cal barallar-s’hi: n’hi ha prou de saber que hi és i per què.',
  },
  ambos: {
    title: 'Et protegeix i et frena alhora',
    text: 'Una part d’aquesta por cuida alguna cosa que encara importa. Una altra part respon a alguna cosa que ja no hi és. Separar-les és la feina.',
  },
  gobierna: {
    title: 'Et governa més del que et protegeix',
    text: 'Aquesta por decideix per tu en coses que vols. Potser protegeix un món que ja no existeix. No és culpa teva: és un senyal per mirar-la de prop.',
  },
}

const VERDICT_EN: Record<Verdict, { title: string; text: string }> = {
  protege: {
    title: 'Today it protects you',
    text: 'This fear is still looking after something real in your life. There is no need to fight it: it is enough to know it is there, and why.',
  },
  ambos: {
    title: 'It protects you and holds you back',
    text: 'Part of this fear looks after something that still matters. Another part answers to something that is no longer there. Telling them apart is the work.',
  },
  gobierna: {
    title: 'It rules you more than it protects you',
    text: 'This fear decides for you in things you want. It may be protecting a world that no longer exists. It is not your fault: it is a sign to look at it closely.',
  },
}

// Resultado del paso 1 cuando no hay un miedo claro o cuando empatan dos o
// más. En empate no decidimos nosotros: la persona elige cuál quiere mirar.
const RESULT_ES = {
  tieTitle: 'Han empatado',
  tie: (names: string) =>
    `${names} han sacado la misma puntuación. Hoy no hay un solo miedo hablando más fuerte. Lee los tres ejemplos de cada uno y elige el que más reconoces en ti; los demás también te mueven, y puedes volver al test para mirarlos.`,
  tieChoose: 'Este es el que más reconozco',
  tieChange: 'Elegir otro',
  tieResult: (names: string, chosen: string) =>
    `Empataron ${names}. Elegiste mirar ${chosen}. Los otros también te mueven: puedes repetir el test y elegir otro.`,
  allLow:
    'Ninguno de los cinco miedos parece mandar mucho ahora mismo. Seguimos con el que más ha puntuado, aunque sea bajo: a veces el miedo que menos se nota es el que mejor se esconde.',
}
const RESULT_CA = {
  tieTitle: 'Han empatat',
  tie: (names: string) =>
    `${names} han tret la mateixa puntuació. Avui no hi ha una sola por parlant més fort. Llegeix els tres exemples de cadascuna i tria la que més reconeixes en tu; les altres també et mouen, i pots tornar al test per mirar-les.`,
  tieChoose: 'Aquesta és la que més reconec',
  tieChange: 'Triar-ne una altra',
  tieResult: (names: string, chosen: string) =>
    `Van empatar ${names}. Vas triar mirar ${chosen}. Les altres també et mouen: pots repetir el test i triar-ne una altra.`,
  allLow:
    'Cap de les cinc pors no sembla manar gaire ara mateix. Continuem amb la que ha puntuat més, encara que sigui baixa: de vegades la por que menys es nota és la que millor s’amaga.',
}
const RESULT_EN = {
  tieTitle: 'A tie',
  tie: (names: string) =>
    `${names} got the same score. Today no single fear is speaking loudest. Read the three examples for each and choose the one you recognise most in yourself; the others move you too, and you can come back to the test to look at them.`,
  tieChoose: 'This is the one I recognise most',
  tieChange: 'Choose another',
  tieResult: (names: string, chosen: string) =>
    `${names} were tied. You chose to look at ${chosen}. The others move you too: you can repeat the test and choose another.`,
  allLow:
    'None of the five fears seems to be in charge right now. We will carry on with the highest score, even if it is low: sometimes the fear we notice least is the one that hides best.',
}

// Une nombres: «A, B y C» / «A, B i C» / «A, B and C».
export function joinNames(names: string[], locale: string): string {
  const y = locale === 'en' ? 'and' : locale === 'ca' ? 'i' : 'y'
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} ${y} ${names[names.length - 1]}`
}

// Cierre sin culpa (regla del libro: nadie sale culpable).
const CLOSING_ES =
  'No elegiste tus miedos. Te los dieron, los aprendiste o los necesitaste. Puedes darles las gracias, perdonar a quien te los pasó y perdonarte por haberlos obedecido. Y desde ahí, elegir.'
const CLOSING_CA =
  'No vas triar les teves pors. Te les van donar, les vas aprendre o les vas necessitar. Pots donar-los les gràcies, perdonar qui te les va passar i perdonar-te per haver-les obeït. I des d’aquí, triar.'
const CLOSING_EN =
  'You did not choose your fears. They were handed to you, you learnt them or you needed them. You can thank them, forgive whoever passed them on, and forgive yourself for having obeyed them. And from there, choose.'

const DISCLAIMER_ES =
  'Es un cuestionario de autoconocimiento, no un test psicológico validado ni un diagnóstico. Casi nadie tiene un solo miedo: lee el resultado junto con lo que ya sabes de ti, no solo el número.'
const DISCLAIMER_CA =
  'És un qüestionari d’autoconeixement, no un test psicològic validat ni un diagnòstic. Gairebé ningú no té una sola por: llegeix el resultat juntament amb el que ja saps de tu, no només el número.'
const DISCLAIMER_EN =
  'This is a self-knowledge questionnaire, not a validated psychological test or a diagnosis. Almost nobody has just one fear: read the result alongside what you already know about yourself, not just the number.'

// Cruce con Máscaras. Hipótesis razonada, no dato: la máscara es lo que
// se ve, el miedo es lo que la mueve.
export const MASK_TO_FEAR: Record<MaskCode, FearCode[]> = {
  complaciente: ['adaptador'],
  controladora: ['controlador'],
  exigente: ['demostrador'],
  impostora: ['demostrador'],
  jueza: ['demostrador', 'adaptador'],
  victima: ['protector'],
  manipuladora: ['adaptador', 'controlador'],
}

// Máscaras y miedos comparten nombres, pero una máscara no decide el miedo:
// solo «suele ir con». Por eso hay texto para cuando coinciden y para cuando no.
const crossConnectionEs = (maskName: string) =>
  `Tu máscara es lo que los demás ven: ${maskName}. Suele ir con este miedo, y en tu caso parece que es así.`
const crossConnectionCa = (maskName: string) =>
  `La teva màscara és el que els altres veuen: ${maskName}. Sol anar amb aquesta por, i en el teu cas sembla que és així.`
const crossConnectionEn = (maskName: string) =>
  `Your mask is what others see: ${maskName}. It often goes with this fear, and in your case it seems to.`

const crossOtherEs = (maskName: string) =>
  `Tu máscara es ${maskName}, que no suele ir con este miedo. No es un error: una misma máscara puede tapar miedos distintos. Quizá valga la pena mirar qué protege la tuya.`
const crossOtherCa = (maskName: string) =>
  `La teva màscara és ${maskName}, que no sol anar amb aquesta por. No és un error: una mateixa màscara pot tapar pors diferents. Potser val la pena mirar què protegeix la teva.`
const crossOtherEn = (maskName: string) =>
  `Your mask is ${maskName}, which does not usually go with this fear. That is not a mistake: the same mask can cover different fears. It may be worth looking at what yours protects.`

// El Buscador no suele verse en una máscara: se esconde en el movimiento.
const BUSCADOR_NOTE_ES = 'Este miedo rara vez se ve en una máscara: se esconde en estar siempre ocupado.'
const BUSCADOR_NOTE_CA = 'Aquesta por poques vegades es veu en una màscara: s’amaga a estar sempre ocupat.'
const BUSCADOR_NOTE_EN = 'This fear rarely shows as a mask: it hides in always being busy.'

const CROSS_INVITE_ES =
  'Tu miedo se nota por fuera en una máscara: la forma en que te proteges delante de los demás. El test de las máscaras te ayuda a verla.'
const CROSS_INVITE_CA =
  'La teva por es nota per fora en una màscara: la manera com et protegeixes davant dels altres. El test de les màscares t’ajuda a veure-la.'
const CROSS_INVITE_EN =
  'Your fear shows on the outside as a mask: the way you protect yourself in front of others. The masks test helps you see it.'

// Gráfica «Dónde estás hoy»: un punto por persona. Cada test pone un eje y
// ninguno decide el otro (no hay tabla máscara → miedo detrás).
//   x = cuánto te tapas: puntuación 1-5 de tu máscara dominante (Máscaras).
//   y = cuánto te gobierna el miedo: media de vig_renuncia y vig_distinto.
// Corte en 3,5 en los dos ejes (el «dominante» de Máscaras empieza en 4).
export type MapZone = 'doble' | 'vista' | 'costumbre' | 'ligero'
export const MAP_CUT = 3.5

export function computeMapPoint(maskScores: Record<string, number>, maskDominant: string | null, vig: Record<string, number>) {
  const x = maskDominant && maskScores[maskDominant] ? maskScores[maskDominant] : null
  if (x == null) return null
  const y = ((vig.vig_renuncia ?? 3) + (vig.vig_distinto ?? 3)) / 2
  const alto = (v: number) => v >= MAP_CUT
  const zone: MapZone = alto(x) ? (alto(y) ? 'doble' : 'costumbre') : alto(y) ? 'vista' : 'ligero'
  return { x, y, zone }
}

export interface MapCopy {
  kicker: string
  title: string
  intro: string
  axisX: string
  axisXYours: (mask: string) => string
  axisY: string
  axisYYours: (fear: string) => string
  little: string
  lot: string
  you: string
  othersLabel: string
  zones: Record<MapZone, { name: string; text: string; short: string }>
}

// Lenguaje para que lo entienda un niño despierto de ocho años: el miedo
// «te manda»; la máscara es «detrás de la que te escondes».
const MAP_ES: MapCopy = {
  kicker: 'Tu miedo y tu máscara',
  title: 'Dónde estás hoy',
  intro: 'Dos preguntas: ¿cuánto te manda tu miedo? ¿Cuánto te escondes detrás de tu máscara? El punto eres tú, hoy.',
  axisX: 'Cuánto te escondes',
  axisXYours: mask => `detrás de tu máscara: ${mask}`,
  axisY: 'Cuánto te manda el miedo',
  axisYYours: fear => `tu miedo: ${fear}`,
  little: 'poco',
  lot: 'mucho',
  you: 'Tú',
  othersLabel: 'Las otras zonas',
  zones: {
    doble: {
      name: 'Te manda y te escondes',
      text: 'Tu miedo decide muchas cosas por ti y, además, te escondes detrás de tu máscara. Llevas dos pesos a la vez. Para empezar basta con una cosa: darte cuenta de cuándo te la pones.',
      short: 'el miedo decide por ti y además te escondes.',
    },
    vista: {
      name: 'Te manda, pero se ve',
      text: 'Tu miedo decide muchas cosas por ti, pero no lo escondes: los demás lo ven. Eso tiene algo bueno. Lo que se ve se puede hablar, y se puede pedir ayuda.',
      short: 'el miedo decide por ti, pero no lo escondes.',
    },
    costumbre: {
      name: 'Te escondes por costumbre',
      text: 'Tu miedo ya no te manda tanto, pero sigues escondiéndote detrás de la máscara. Quizá es una costumbre de cuando sí la necesitabas. Prueba a quitártela un rato y mira qué pasa.',
      short: 'el miedo manda poco, pero sigues escondiéndote.',
    },
    ligero: {
      name: 'Vas con poco peso',
      text: 'Hoy tu miedo no te manda mucho y casi no te escondes. Disfrútalo. Si un día el miedo vuelve, no pasa nada: es normal, y ya sabes dónde mirar.',
      short: 'el miedo manda poco y casi no te escondes.',
    },
  },
}

const MAP_CA: MapCopy = {
  kicker: 'La teva por i la teva màscara',
  title: 'On ets avui',
  intro: 'Dues preguntes: quant et mana la teva por? Quant t’amagues darrere la teva màscara? El punt ets tu, avui.',
  axisX: 'Quant t’amagues',
  axisXYours: mask => `darrere la teva màscara: ${mask}`,
  axisY: 'Quant et mana la por',
  axisYYours: fear => `la teva por: ${fear}`,
  little: 'poc',
  lot: 'molt',
  you: 'Tu',
  othersLabel: 'Les altres zones',
  zones: {
    doble: {
      name: 'Et mana i t’amagues',
      text: 'La teva por decideix moltes coses per tu i, a més, t’amagues darrere la teva màscara. Portes dos pesos alhora. Per començar n’hi ha prou amb una cosa: adonar-te de quan te la poses.',
      short: 'la por decideix per tu i a més t’amagues.',
    },
    vista: {
      name: 'Et mana, però es veu',
      text: 'La teva por decideix moltes coses per tu, però no l’amagues: els altres la veuen. Això té una cosa bona. El que es veu se’n pot parlar, i es pot demanar ajuda.',
      short: 'la por decideix per tu, però no l’amagues.',
    },
    costumbre: {
      name: 'T’amagues per costum',
      text: 'La teva por ja no et mana tant, però continues amagant-te darrere la màscara. Potser és un costum de quan sí que la necessitaves. Prova de treure-te-la una estona i mira què passa.',
      short: 'la por mana poc, però continues amagant-te.',
    },
    ligero: {
      name: 'Vas amb poc pes',
      text: 'Avui la teva por no et mana gaire i gairebé no t’amagues. Gaudeix-ho. Si un dia la por torna, no passa res: és normal, i ja saps on mirar.',
      short: 'la por mana poc i gairebé no t’amagues.',
    },
  },
}

const MAP_EN: MapCopy = {
  kicker: 'Your fear and your mask',
  title: 'Where you are today',
  intro: 'Two questions: how much does your fear boss you around? How much do you hide behind your mask? The dot is you, today.',
  axisX: 'How much you hide',
  axisXYours: mask => `behind your mask: ${mask}`,
  axisY: 'How much fear bosses you',
  axisYYours: fear => `your fear: ${fear}`,
  little: 'a little',
  lot: 'a lot',
  you: 'You',
  othersLabel: 'The other zones',
  zones: {
    doble: {
      name: 'It bosses you and you hide',
      text: 'Your fear decides many things for you and, on top of that, you hide behind your mask. You carry two weights at once. To begin, one thing is enough: notice when you put it on.',
      short: 'fear decides for you and you hide as well.',
    },
    vista: {
      name: 'It bosses you, but it shows',
      text: 'Your fear decides many things for you, but you do not hide it: others can see it. That has a good side. What can be seen can be talked about, and you can ask for help.',
      short: 'fear decides for you, but you do not hide it.',
    },
    costumbre: {
      name: 'Hiding out of habit',
      text: 'Your fear no longer bosses you so much, but you keep hiding behind the mask. Maybe it is a habit from when you really needed it. Try taking it off for a while and see what happens.',
      short: 'fear has little say, but you keep hiding.',
    },
    ligero: {
      name: 'Travelling light',
      text: 'Today your fear does not boss you much and you hardly hide. Enjoy it. If fear comes back one day, that is fine: it is normal, and you know where to look.',
      short: 'fear has little say and you hardly hide.',
    },
  },
}

// Ejercicio de cierre (mismo patrón que Máscaras y Heridas).
export interface FearReflection {
  id: string
  prompt: string
  hint: string
}

const REFLECTION_ES: FearReflection[] = [
  { id: 'miedo_aprendi', prompt: 'Este miedo lo aprendí de…', hint: 'Una persona, un lugar, una época. Lo que te venga primero.' },
  { id: 'miedo_protegio', prompt: 'Me ha protegido de…', hint: 'Sé justo con él. No es un enemigo: te ha cuidado.' },
  { id: 'miedo_cuesta', prompt: 'Pero hoy me cuesta…', hint: '¿Qué te impide? ¿Qué precio pagas por obedecerlo?' },
  { id: 'miedo_seguro', prompt: 'Si me sintiera seguro y querido, empezaría por…', hint: 'Un gesto pequeño basta.' },
]

const REFLECTION_CA: FearReflection[] = [
  { id: 'miedo_aprendi', prompt: 'Aquesta por la vaig aprendre de…', hint: 'Una persona, un lloc, una època. El que et vingui primer.' },
  { id: 'miedo_protegio', prompt: 'M’ha protegit de…', hint: 'Sigues just amb ella. No és una enemiga: t’ha cuidat.' },
  { id: 'miedo_cuesta', prompt: 'Però avui em costa…', hint: 'Què t’impedeix? Quin preu pagues per obeir-la?' },
  { id: 'miedo_seguro', prompt: 'Si em sentís segur i estimat, començaria per…', hint: 'N’hi ha prou amb un gest petit.' },
]

const REFLECTION_EN: FearReflection[] = [
  { id: 'miedo_aprendi', prompt: 'I learnt this fear from…', hint: 'A person, a place, a time. Whatever comes first.' },
  { id: 'miedo_protegio', prompt: 'It has protected me from…', hint: 'Be fair to it. It is not an enemy: it has looked after you.' },
  { id: 'miedo_cuesta', prompt: 'But today it costs me…', hint: 'What does it hold you back from? What price do you pay for obeying it?' },
  { id: 'miedo_seguro', prompt: 'If I felt safe and loved, I would start with…', hint: 'One small gesture is enough.' },
]

// ------------------------------------------------------------
// Getters por idioma del contenido.
// ------------------------------------------------------------
type L = 'es' | 'ca' | 'en'
const pick = <T,>(locale: string, es: T, ca: T, en: T): T => {
  const l: L = contentLang(locale)
  return l === 'en' ? en : l === 'ca' ? ca : es
}

export const getFearStatements = (locale: string) => pick(locale, STATEMENTS_ES, STATEMENTS_CA, STATEMENTS_EN)
export const getFears = (locale: string) => pick(locale, FEARS_ES, FEARS_CA, FEARS_EN)
export const getMiedoIntro = (locale: string) => pick(locale, INTRO_ES, INTRO_CA, INTRO_EN)
export const getOrigin = (locale: string) => pick(locale, ORIGIN_ES, ORIGIN_CA, ORIGIN_EN)
export const getOriginNote = (locale: string) => pick(locale, ORIGIN_NOTE_ES, ORIGIN_NOTE_CA, ORIGIN_NOTE_EN)
export const getOriginNone = (locale: string) => pick(locale, ORIGIN_NONE_ES, ORIGIN_NONE_CA, ORIGIN_NONE_EN)
export const getVigencia = (locale: string) => pick(locale, VIGENCIA_ES, VIGENCIA_CA, VIGENCIA_EN)
export const getVerdictCopy = (locale: string) => pick(locale, VERDICT_ES, VERDICT_CA, VERDICT_EN)
export const getMiedoResultCopy = (locale: string) => pick(locale, RESULT_ES, RESULT_CA, RESULT_EN)
export const getMiedoClosing = (locale: string) => pick(locale, CLOSING_ES, CLOSING_CA, CLOSING_EN)
export const getMiedoDisclaimer = (locale: string) => pick(locale, DISCLAIMER_ES, DISCLAIMER_CA, DISCLAIMER_EN)
export const getMiedoCrossInvite = (locale: string) => pick(locale, CROSS_INVITE_ES, CROSS_INVITE_CA, CROSS_INVITE_EN)
export const getMapCopy = (locale: string) => pick(locale, MAP_ES, MAP_CA, MAP_EN)
export const getBuscadorNote = (locale: string) => pick(locale, BUSCADOR_NOTE_ES, BUSCADOR_NOTE_CA, BUSCADOR_NOTE_EN)
export const miedoCrossOther = (maskName: string, locale: string) =>
  pick(locale, crossOtherEs, crossOtherCa, crossOtherEn)(maskName)
export const miedoCrossConnection = (maskName: string, locale: string) =>
  pick(locale, crossConnectionEs, crossConnectionCa, crossConnectionEn)(maskName)
export const getMiedoReflection = (locale: string) => pick(locale, REFLECTION_ES, REFLECTION_CA, REFLECTION_EN)

// ------------------------------------------------------------
// LÓGICA DE PUNTUACIÓN (determinista, cero IA). Toda sobre códigos.
// ------------------------------------------------------------

// Suma por figura, rango 3-15 (tres frases 1-5).
//   3-7 baja · 8-11 presente · 12-15 dominante (media de 4 o más).
export const MIEDO_THRESHOLDS = {
  present: 8,
  dominant: 12,
  // Distancia máxima entre los dos primeros para considerarlo empate.
  tieGap: 0,
}

export type FearBand = 'baja' | 'presente' | 'dominante'

export function fearBand(sum: number): FearBand {
  if (sum >= MIEDO_THRESHOLDS.dominant) return 'dominante'
  if (sum >= MIEDO_THRESHOLDS.present) return 'presente'
  return 'baja'
}

export function computeFearSums(scores: Record<string, number>): Record<FearCode, number> {
  const sums = { protector: 0, adaptador: 0, buscador: 0, controlador: 0, demostrador: 0 } as Record<FearCode, number>
  for (const s of STATEMENTS_ES) sums[s.fear] += scores[s.id] ?? 0
  return sums
}

export type FearScenario = 'single' | 'tie' | 'allLow'

export interface MiedoResult {
  ordered: FearCode[]
  dominant: FearCode
  scenario: FearScenario
  tied: FearCode[]
  sums: Record<FearCode, number>
}

// Precedencia: allLow → tie → single. Empate = misma suma que el primero
// (tieGap 0). En empate, `tied` lleva TODOS los empatados y la persona elige
// cuál mirar; `dominant` es solo el primero en orden estable de FEAR_CODES.
export function computeMiedoResult(scores: Record<string, number>): MiedoResult {
  const sums = computeFearSums(scores)
  const ordered = [...FEAR_CODES].sort((a, b) => sums[b] - sums[a])
  const dominant = ordered[0]
  const allLow = ordered.every(c => fearBand(sums[c]) === 'baja')
  const top = ordered.filter(c => sums[ordered[0]] - sums[c] <= MIEDO_THRESHOLDS.tieGap)

  let scenario: FearScenario = 'single'
  let tied: FearCode[] = []
  if (allLow) scenario = 'allLow'
  else if (top.length > 1) {
    scenario = 'tie'
    tied = top
  }
  return { ordered, dominant, scenario, tied, sums }
}

// Veredicto del paso 3. protege = vig_protege; gobierna = media de
// vig_renuncia y vig_distinto.
export function computeVerdict(vig: Record<string, number>): Verdict {
  const protege = vig.vig_protege ?? 3
  const gobierna = ((vig.vig_renuncia ?? 3) + (vig.vig_distinto ?? 3)) / 2
  if (gobierna >= 4 && protege <= 3) return 'gobierna'
  if (protege >= 4 && gobierna <= 2.5) return 'protege'
  return 'ambos'
}

export const MIEDO_TOTAL = STATEMENTS_ES.length
