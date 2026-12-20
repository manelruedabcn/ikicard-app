'use client'

import { useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { createClient } from '@/lib/supabase/client'
import { trackEvent } from '@/lib/analytics'
import { SaveError } from '@/components/SaveError'
import { generarMiedoPdf } from '@/lib/miedo-pdf'
import {
  type FearMeta,
  getFearStatements,
  getFears,
  getMiedoIntro,
  getOrigin,
  getOriginNote,
  getOriginNone,
  getVigencia,
  getVerdictCopy,
  getMiedoResultCopy,
  joinNames,
  getMiedoClosing,
  getMiedoDisclaimer,
  getMiedoCrossInvite,
  miedoCrossConnection,
  miedoCrossOther,
  getBuscadorNote,
  getMapCopy,
  computeMapPoint,
  MAP_CUT,
  type MapZone,
  getMiedoReflection,
  computeMiedoResult,
  computeVerdict,
  fearBand,
  MASK_TO_FEAR,
  type FearCode,
  type OriginAnswer,
} from '@/lib/miedo-content'
import { getMasks, type MaskCode } from '@/lib/masks-content'
import { contentLang } from '@/lib/content-locale'

interface Initial {
  scores: Record<string, number>
  dominant: string | null
  origin: Record<string, string>
  vigencia: Record<string, number>
  reflection: Record<string, string>
}

interface Props {
  userId: string
  locale: string
  volver: string | null
  maskDominant: string | null
  maskScores: Record<string, number>
  initial: Initial
}

type Phase = 'intro' | 'test' | 'origen' | 'vigencia' | 'result'

// Una pregunta por pantalla en los pasos 1 y 3; el paso 2 va en una sola.
export default function MiedoClient({ userId, locale, volver, maskDominant, maskScores, initial }: Props) {
  const supabase = createClient()
  const tn = useTranslations('nav')
  const statements = getFearStatements(locale)
  const vigencia = getVigencia(locale)

  // Si ya tenía un resultado guardado, arranca mostrándolo.
  const [phase, setPhase] = useState<Phase>(initial.dominant ? 'result' : 'intro')
  const [step, setStep] = useState(0)
  const [scores, setScores] = useState<Record<string, number>>(initial.scores)
  const [origin, setOrigin] = useState<Record<string, string>>(initial.origin)
  const [vig, setVig] = useState<Record<string, number>>(initial.vigencia)
  const [vigStep, setVigStep] = useState(0)
  // En empate, la persona elige qué miedo mirar. Si ya había resultado
  // guardado, el elegido es el que se guardó.
  const [chosen, setChosen] = useState<FearCode | null>((initial.dominant as FearCode) ?? null)

  const [saveFailed, setSaveFailed] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const pendingReflection = useRef<Record<string, string> | null>(null)

  // Autosave del ejercicio de reflexión (un temporizador por campo).
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})
  const saveReflection = useCallback(
    (id: string, value: string, all: Record<string, string>) => {
      const next = { ...all, [id]: value }
      clearTimeout(timers.current[id])
      timers.current[id] = setTimeout(async () => {
        const { error } = await supabase
          .from('miedo_results')
          .upsert(
            { user_id: userId, reflection: next, updated_at: new Date().toISOString() },
            { onConflict: 'user_id' }
          )
        if (error) {
          pendingReflection.current = next
          setSaveFailed(true)
        } else {
          pendingReflection.current = null
        }
      }, 700)
    },
    [supabase, userId]
  )

  // Paso 1: puntúa y avanza. Al terminar, pasa a "de dónde viene".
  function score(id: string, n: number) {
    const next = { ...scores, [id]: n }
    setScores(next)
    if (step < statements.length - 1) {
      setStep(s => s + 1)
    } else {
      setPhase('origen')
    }
    window.scrollTo({ top: 0 })
  }

  // Paso 3: puntúa y avanza. Al terminar, calcula y persiste.
  function scoreVig(id: string, n: number) {
    const next = { ...vig, [id]: n }
    setVig(next)
    if (vigStep < vigencia.length - 1) {
      setVigStep(s => s + 1)
      window.scrollTo({ top: 0 })
    } else {
      finish(next)
    }
  }

  // El miedo que se mira: el elegido si hubo empate (y sigue empatado), si
  // no, el que más puntuó.
  function efectivo(r: ReturnType<typeof computeMiedoResult>): FearCode {
    return r.scenario === 'tie' && chosen && r.tied.includes(chosen) ? chosen : r.dominant
  }

  async function persist(finalVig: Record<string, number>) {
    const r = computeMiedoResult(scores)
    const { error } = await supabase
      .from('miedo_results')
      .upsert(
        {
          user_id: userId,
          scores,
          sums: r.sums,
          dominant: efectivo(r),
          origin,
          vigencia: finalVig,
          verdict: computeVerdict(finalVig),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
    setSaveFailed(Boolean(error))
    return !error
  }

  async function finish(finalVig: Record<string, number>) {
    const r = computeMiedoResult(scores)
    setPhase('result')
    window.scrollTo({ top: 0 })
    trackEvent('miedo_result', {
      tool: 'miedo',
      dominant: efectivo(r),
      scenario: r.scenario,
      verdict: computeVerdict(finalVig),
    })
    await persist(finalVig)
  }

  async function retrySave() {
    setRetrying(true)
    const okResult = await persist(vig)
    let okReflection = true
    if (pendingReflection.current) {
      const { error } = await supabase
        .from('miedo_results')
        .upsert(
          { user_id: userId, reflection: pendingReflection.current, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' }
        )
      okReflection = !error
      if (!error) pendingReflection.current = null
    }
    setSaveFailed(!(okResult && okReflection))
    setRetrying(false)
  }

  function restart() {
    setScores({})
    setOrigin({})
    setVig({})
    setChosen(null)
    setStep(0)
    setVigStep(0)
    setPhase('test')
    window.scrollTo({ top: 0 })
  }

  const hasScores = Object.keys(scores).length > 0
  const resultado = hasScores ? computeMiedoResult(scores) : null
  const dominant = resultado ? efectivo(resultado) : null
  // En empate sin elección hecha, el paso 2 empieza pidiendo elegir.
  const pendienteElegir =
    !!resultado && resultado.scenario === 'tie' && !(chosen && resultado.tied.includes(chosen))

  return (
    <Shell locale={locale} tn={tn}>
      <div className="w-full max-w-md">
        {phase === 'intro' && <Intro onStart={() => setPhase('test')} locale={locale} />}
        {phase === 'test' && (
          <ScaleStep
            label={stepLabel(1, locale)}
            text={statements[step].text}
            step={step}
            total={statements.length}
            current={scores[statements[step].id]}
            onScore={n => score(statements[step].id, n)}
            onBack={() => {
              setStep(s => Math.max(0, s - 1))
              window.scrollTo({ top: 0 })
            }}
            locale={locale}
          />
        )}
        {phase === 'origen' && dominant && (
          <OriginStep
            dominant={dominant}
            tied={resultado!.scenario === 'tie' ? resultado!.tied : []}
            mustChoose={pendienteElegir}
            onChoose={c => {
              setChosen(c)
              window.scrollTo({ top: 0 })
            }}
            onChangeChoice={() => {
              setChosen(null)
              window.scrollTo({ top: 0 })
            }}
            scores={scores}
            origin={origin}
            onAnswer={(code, a) => setOrigin(o => ({ ...o, [code]: a }))}
            onNext={() => {
              setPhase('vigencia')
              window.scrollTo({ top: 0 })
            }}
            locale={locale}
          />
        )}
        {phase === 'vigencia' && (
          <ScaleStep
            label={stepLabel(3, locale)}
            text={vigencia[vigStep].text}
            step={vigStep}
            total={vigencia.length}
            current={vig[vigencia[vigStep].id]}
            onScore={n => scoreVig(vigencia[vigStep].id, n)}
            onBack={() => {
              if (vigStep === 0) setPhase('origen')
              else setVigStep(s => s - 1)
              window.scrollTo({ top: 0 })
            }}
            backAlways
            locale={locale}
          />
        )}
        {phase === 'result' && hasScores && (
          <Result
            dominant={dominant!}
            tied={resultado!.scenario === 'tie' ? resultado!.tied : []}
            scores={scores}
            origin={origin}
            vig={vig}
            reflection={initial.reflection}
            onSaveReflection={saveReflection}
            onRestart={restart}
            volver={volver}
            maskDominant={maskDominant}
            maskScores={maskScores}
            locale={locale}
          />
        )}
      </div>
      <SaveError show={saveFailed} retrying={retrying} onRetry={retrySave} />
    </Shell>
  )
}

function stepLabel(n: 1 | 2 | 3, locale: string) {
  const en = contentLang(locale) === 'en'
  const ca = contentLang(locale) === 'ca'
  const names = {
    1: en ? 'What fear moves you' : ca ? 'Quina por et mou' : 'Qué miedo te mueve',
    2: en ? 'Where it comes from' : ca ? 'D’on ve' : 'De dónde viene',
    3: en ? 'Protects or rules' : ca ? 'Protegeix o governa' : 'Protege o gobierna',
  }
  return `${n} / 3 · ${names[n]}`
}

// ---------- Intro ----------

function Intro({ onStart, locale }: { onStart: () => void; locale: string }) {
  const en = contentLang(locale) === 'en'
  const ca = contentLang(locale) === 'ca'
  const intro = getMiedoIntro(locale)
  return (
    <div className="text-center">
      <p className="text-xs tracking-[0.3em] uppercase text-[#c2866b] mb-4">{intro.kicker}</p>
      <h1 className="font-[family-name:var(--font-cormorant)] text-4xl leading-tight text-[#272727] mb-6">
        {intro.title}
      </h1>
      <p className="font-[family-name:var(--font-cormorant)] text-xl italic text-[#c2866b] leading-relaxed mb-8">
        {intro.hook}
      </p>
      <p className="text-sm leading-relaxed text-[#272727]/70 mb-10">{intro.instructions}</p>
      <button
        onClick={onStart}
        className="rounded-full bg-[#c2866b] px-8 py-3 text-sm tracking-widest uppercase text-[#FDFBF7] transition-opacity hover:opacity-90"
      >
        {en ? 'Start' : ca ? 'Començar' : 'Empezar'}
      </button>
    </div>
  )
}

// ---------- Paso con escala 1-5 (pasos 1 y 3) ----------

function ScaleStep({
  label,
  text,
  step,
  total,
  current,
  onScore,
  onBack,
  backAlways = false,
  locale,
}: {
  label: string
  text: string
  step: number
  total: number
  current?: number
  onScore: (n: number) => void
  onBack: () => void
  backAlways?: boolean
  locale: string
}) {
  const en = contentLang(locale) === 'en'
  const ca = contentLang(locale) === 'ca'
  return (
    <div>
      <p className="text-center text-xs tracking-[0.3em] uppercase text-[#c2866b] mb-2">{label}</p>
      <p className="text-center text-xs tracking-widest uppercase text-[#272727]/40 mb-3">
        {step + 1} / {total}
      </p>
      <div className="mb-8 h-1 w-full overflow-hidden rounded-full bg-[#272727]/10">
        <div className="h-full bg-[#c2866b] transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>

      <p className="min-h-[7rem] font-[family-name:var(--font-cormorant)] text-2xl leading-snug text-[#272727] text-center mb-10">
        {text}
      </p>

      <div className="flex justify-center gap-2 mb-4">
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            onClick={() => onScore(n)}
            className={`h-12 w-12 rounded-full border text-sm transition-colors ${
              current === n
                ? 'border-[#c2866b] bg-[#c2866b] text-[#FDFBF7]'
                : 'border-[#272727]/20 text-[#272727]/50 hover:border-[#c2866b]'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[10px] tracking-widest uppercase text-[#272727]/40 px-1 mb-12">
        <span>{en ? 'Almost never' : ca ? 'Gairebé mai' : 'Casi nunca'}</span>
        <span>{en ? 'Almost always' : ca ? 'Gairebé sempre' : 'Casi siempre'}</span>
      </div>

      <div className="text-center">
        <button
          onClick={onBack}
          disabled={!backAlways && step === 0}
          className="text-xs tracking-widest uppercase text-[#272727]/50 hover:text-[#c2866b] transition-colors disabled:opacity-0"
        >
          ← {en ? 'Previous' : 'Anterior'}
        </button>
      </div>
    </div>
  )
}

// ---------- Paso 2: de dónde crees que viene ----------

// Describe la figura con palabras de todos los días y tres situaciones
// concretas, para que cada cual pueda reconocerse (o no) sin adivinar.
function FearPortrait({ fear, locale }: { fear: FearMeta; locale: string }) {
  const en = contentLang(locale) === 'en'
  const ca = contentLang(locale) === 'ca'
  return (
    <div className="text-left">
      <p className="text-sm leading-relaxed text-[#272727]/75 mb-4">{fear.description}</p>
      <p className="text-xs tracking-[0.2em] uppercase text-[#272727]/45 mb-2">
        {en ? 'It shows, for example, when…' : ca ? 'Es nota, per exemple, quan…' : 'Se nota, por ejemplo, cuando…'}
      </p>
      <ul className="flex flex-col gap-2">
        {fear.examples.map(x => (
          <li key={x} className="text-sm leading-relaxed text-[#272727]/70 pl-4 border-l border-[#c2866b]/40">{x}</li>
        ))}
      </ul>
    </div>
  )
}

// «Dónde estás hoy»: un punto en un cuadro de cuatro zonas iguales. El eje X
// sale de Máscaras y el Y de este test; ninguno decide el otro.
function MapChart({
  point,
  maskName,
  fearName,
  locale,
}: {
  point: { x: number; y: number; zone: MapZone }
  maskName: string
  fearName: string
  locale: string
}) {
  const c = getMapCopy(locale)
  // Área del gráfico en coordenadas del SVG.
  const L = 52, T = 8, W = 290, H = 220
  // Escala en dos tramos para que el corte (3,5) quede en el centro y las
  // cuatro zonas tengan el mismo tamaño: 1→0, 3,5→0,5, 5→1.
  const t = (v: number) => (v <= MAP_CUT ? ((v - 1) / (MAP_CUT - 1)) * 0.5 : 0.5 + ((v - MAP_CUT) / (5 - MAP_CUT)) * 0.5)
  const px = (v: number) => L + t(v) * W
  const py = (v: number) => T + H - t(v) * H
  const cx = L + W / 2, cy = T + H / 2
  const zonas: { z: MapZone; x: number; y: number; lx: number; ly: number; anchor: 'start' | 'end' }[] = [
    { z: 'vista', x: L, y: T, lx: L + 7, ly: T + 14, anchor: 'start' },
    { z: 'doble', x: cx, y: T, lx: L + W - 7, ly: T + 14, anchor: 'end' },
    { z: 'ligero', x: L, y: cy, lx: L + 7, ly: T + H - 7, anchor: 'start' },
    { z: 'costumbre', x: cx, y: cy, lx: L + W - 7, ly: T + H - 7, anchor: 'end' },
  ]
  const dx = px(point.x), dy = py(point.y)
  const zona = c.zones[point.zone]
  const otras = (['doble', 'vista', 'costumbre', 'ligero'] as MapZone[]).filter(z => z !== point.zone)
  const labelLeft = dx > L + W - 60
  return (
    <div className="mb-10 miedo-avoid-break">
      <p className="text-center text-xs tracking-[0.3em] uppercase text-[#c2866b] mb-2">{c.kicker}</p>
      <h3 className="text-center font-[family-name:var(--font-cormorant)] text-2xl text-[#272727] mb-3">{c.title}</h3>
      <p className="text-center text-sm leading-relaxed text-[#272727]/70 mb-5">{c.intro}</p>
      <svg viewBox="0 0 360 285" className="w-full" role="img" aria-label={`${c.title}: ${zona.name}`}>
        {zonas.map(q => {
          const activa = q.z === point.zone
          return (
            <g key={q.z}>
              <rect x={q.x} y={q.y} width={W / 2} height={H / 2} fill={activa ? '#c2866b' : '#272727'} fillOpacity={activa ? 0.13 : 0.025} />
              <text x={q.lx} y={q.ly} textAnchor={q.anchor} fontSize="6.8" letterSpacing="0.6" fill={activa ? '#c2866b' : '#272727'} fillOpacity={activa ? 1 : 0.45}>
                {c.zones[q.z].name.toUpperCase()}
              </text>
            </g>
          )
        })}
        <line x1={cx} y1={T} x2={cx} y2={T + H} stroke="#272727" strokeOpacity="0.2" strokeDasharray="3 4" />
        <line x1={L} y1={cy} x2={L + W} y2={cy} stroke="#272727" strokeOpacity="0.2" strokeDasharray="3 4" />
        <line x1={L} y1={T + H} x2={L + W} y2={T + H} stroke="#272727" strokeOpacity="0.35" />
        <line x1={L} y1={T} x2={L} y2={T + H} stroke="#272727" strokeOpacity="0.35" />
        {/* Extremos de los ejes */}
        <text x={L} y={T + H + 11} fontSize="7" fill="#272727" fillOpacity="0.45">{c.little}</text>
        <text x={L + W} y={T + H + 11} textAnchor="end" fontSize="7" fill="#272727" fillOpacity="0.45">{c.lot}</text>
        <text x={L - 5} y={T + H} textAnchor="end" fontSize="7" fill="#272727" fillOpacity="0.45">{c.little}</text>
        <text x={L - 5} y={T + 7} textAnchor="end" fontSize="7" fill="#272727" fillOpacity="0.45">{c.lot}</text>
        {/* Nombres de los ejes, con lo tuyo debajo */}
        <text x={L + W / 2} y={T + H + 24} textAnchor="middle" fontSize="9.5" fill="#272727" fillOpacity="0.8">{c.axisX} →</text>
        <text x={L + W / 2} y={T + H + 37} textAnchor="middle" fontSize="8" fill="#c2866b">{c.axisXYours(maskName)}</text>
        <g transform={`translate(${L - 32}, ${T + H / 2}) rotate(-90)`}>
          <text textAnchor="middle" fontSize="9.5" fill="#272727" fillOpacity="0.8">{c.axisY} →</text>
          <text y="12" textAnchor="middle" fontSize="8" fill="#c2866b">{c.axisYYours(fearName)}</text>
        </g>
        <circle cx={dx} cy={dy} r="7" fill="#c2866b" />
        <text x={labelLeft ? dx - 11 : dx + 11} y={dy + 4} textAnchor={labelLeft ? 'end' : 'start'} fontSize="12" fill="#272727" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
          {c.you}
        </text>
      </svg>
      <div className="mt-4 rounded-xl border border-[#c2866b]/30 bg-[#c2866b]/5 px-5 py-5">
        <p className="text-xs tracking-widest uppercase text-[#c2866b] mb-2">{zona.name}</p>
        <p className="text-sm leading-relaxed text-[#272727]/80">{zona.text}</p>
      </div>
      <div className="mt-4 px-1">
        <p className="text-xs tracking-widest uppercase text-[#272727]/40 mb-2">{c.othersLabel}</p>
        <ul className="flex flex-col gap-1.5">
          {otras.map(z => (
            <li key={z} className="text-xs leading-relaxed text-[#272727]/60">
              <span className="text-[#272727]/80">{c.zones[z].name}:</span> {c.zones[z].short}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function OriginStep({
  dominant,
  tied,
  mustChoose,
  onChoose,
  onChangeChoice,
  scores,
  origin,
  onAnswer,
  onNext,
  locale,
}: {
  dominant: FearCode
  tied: FearCode[]
  mustChoose: boolean
  onChoose: (c: FearCode) => void
  onChangeChoice: () => void
  scores: Record<string, number>
  origin: Record<string, string>
  onAnswer: (code: string, a: OriginAnswer) => void
  onNext: () => void
  locale: string
}) {
  const en = contentLang(locale) === 'en'
  const ca = contentLang(locale) === 'ca'
  const fear = getFears(locale).find(f => f.code === dominant)!
  const questions = getOrigin(locale)
  const { scenario } = computeMiedoResult(scores)
  const all = questions.every(q => origin[q.code])
  const options: { a: OriginAnswer; label: string }[] = [
    { a: 'si', label: en ? 'Yes' : ca ? 'Sí' : 'Sí' },
    { a: 'no', label: 'No' },
    { a: 'ns', label: en ? 'I don’t know' : ca ? 'No ho sé' : 'No lo sé' },
  ]

  const copy = getMiedoResultCopy(locale)
  const fears = getFears(locale)
  const tiedNames = joinNames(tied.map(c => fears.find(f => f.code === c)!.name), locale)

  // Empate: antes de preguntar de dónde viene, la persona elige cuál mirar.
  if (mustChoose) {
    return (
      <div>
        <p className="text-center text-xs tracking-[0.3em] uppercase text-[#c2866b] mb-6">{stepLabel(2, locale)}</p>
        <h2 className="text-center font-[family-name:var(--font-cormorant)] text-3xl text-[#272727] mb-4">{copy.tieTitle}</h2>
        <p className="text-sm leading-relaxed text-[#272727]/70 mb-8">{copy.tie(tiedNames)}</p>
        <div className="flex flex-col gap-6 mb-4">
          {tied.map(code => {
            const f = fears.find(x => x.code === code)!
            return (
              <div key={code} className="rounded-xl bg-[#272727]/[0.03] px-5 py-6">
                <h3 className="text-center font-[family-name:var(--font-cormorant)] text-2xl text-[#272727] mb-1">{f.name}</h3>
                <p className="text-center font-[family-name:var(--font-cormorant)] text-lg italic text-[#c2866b] mb-4">{f.fear}</p>
                <FearPortrait fear={f} locale={locale} />
                <div className="mt-6 text-center">
                  <button
                    onClick={() => onChoose(code)}
                    className="rounded-full border border-[#c2866b] px-6 py-2.5 text-xs tracking-widest uppercase text-[#c2866b] transition-colors hover:bg-[#c2866b] hover:text-[#FDFBF7]"
                  >
                    {copy.tieChoose}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div>
      <p className="text-center text-xs tracking-[0.3em] uppercase text-[#c2866b] mb-6">{stepLabel(2, locale)}</p>
      <p className="text-center text-sm text-[#272727]/60 mb-2">
        {tied.length > 1
          ? en ? 'The fear you chose to look at:' : ca ? 'La por que has triat mirar:' : 'El miedo que has elegido mirar:'
          : en ? 'The fear that scored highest:' : ca ? 'La por que ha puntuat més:' : 'El miedo que más ha puntuado:'}
      </p>
      <h2 className="text-center font-[family-name:var(--font-cormorant)] text-3xl text-[#272727] mb-1">{fear.name}</h2>
      <p className="text-center font-[family-name:var(--font-cormorant)] text-lg italic text-[#c2866b] mb-4">{fear.fear}</p>
      <div className="rounded-xl bg-[#272727]/[0.03] px-5 py-5 mb-6">
        <FearPortrait fear={fear} locale={locale} />
      </div>
      {tied.length > 1 && (
        <p className="text-center mb-6">
          <button onClick={onChangeChoice} className="text-xs tracking-widest uppercase text-[#c2866b] underline-offset-4 hover:underline">
            {copy.tieChange}
          </button>
        </p>
      )}
      {scenario === 'allLow' && (
        <p className="text-xs leading-relaxed text-[#272727]/55 mb-4">{copy.allLow}</p>
      )}
      <p className="text-sm leading-relaxed text-[#272727]/70 mb-8">
        {en
          ? 'Think about this fear and answer without searching too hard.'
          : ca ? 'Pensa en aquesta por i respon sense buscar-hi massa.' : 'Piensa en este miedo y responde sin buscar demasiado.'}
      </p>

      <div className="flex flex-col gap-7 mb-10">
        {questions.map(q => (
          <div key={q.code}>
            <p className="font-[family-name:var(--font-cormorant)] text-xl leading-snug text-[#272727] mb-3">{q.question}</p>
            <div className="flex gap-2">
              {options.map(o => (
                <button
                  key={o.a}
                  onClick={() => onAnswer(q.code, o.a)}
                  className={`flex-1 rounded-full border py-2 text-xs tracking-wide transition-colors ${
                    origin[q.code] === o.a
                      ? 'border-[#c2866b] bg-[#c2866b] text-[#FDFBF7]'
                      : 'border-[#272727]/20 text-[#272727]/60 hover:border-[#c2866b]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <button
          onClick={onNext}
          disabled={!all}
          className="rounded-full bg-[#c2866b] px-8 py-3 text-sm tracking-widest uppercase text-[#FDFBF7] transition-opacity hover:opacity-90 disabled:opacity-30"
        >
          {en ? 'Continue' : ca ? 'Continuar' : 'Continuar'}
        </button>
      </div>
    </div>
  )
}

// ---------- Resultado + ejercicio de cierre ----------

function Result({
  dominant,
  tied,
  scores,
  origin,
  vig,
  reflection,
  onSaveReflection,
  onRestart,
  volver,
  maskDominant,
  maskScores,
  locale,
}: {
  dominant: FearCode
  tied: FearCode[]
  scores: Record<string, number>
  origin: Record<string, string>
  vig: Record<string, number>
  reflection: Record<string, string>
  onSaveReflection: (id: string, v: string, all: Record<string, string>) => void
  onRestart: () => void
  volver: string | null
  maskDominant: string | null
  maskScores: Record<string, number>
  locale: string
}) {
  const [showExercise, setShowExercise] = useState(false)
  const [generandoPdf, setGenerandoPdf] = useState(false)
  const informeRef = useRef<HTMLDivElement>(null)
  const en = contentLang(locale) === 'en'
  const ca = contentLang(locale) === 'ca'

  const fears = getFears(locale)
  const meta = (code: FearCode) => fears.find(f => f.code === code)!
  const { ordered: porPuntos, sums } = computeMiedoResult(scores)
  // El elegido va primero; el resto, por puntuación.
  const ordered = [dominant, ...porPuntos.filter(c => c !== dominant)]
  const fear = meta(dominant)
  const tieLine =
    tied.length > 1
      ? getMiedoResultCopy(locale).tieResult(joinNames(tied.map(c => meta(c).name), locale), fear.name)
      : null

  const originQs = getOrigin(locale)
  const origins = originQs.filter(q => origin[q.code] === 'si')
  const verdict = computeVerdict(vig)
  const verdictCopy = getVerdictCopy(locale)[verdict]
  const reflectionFields = getMiedoReflection(locale)

  // Cruce con máscaras: si la máscara dominante suele ir con este miedo, se
  // nombra la conexión; si no suele ir, se dice sin tratarlo como error; si
  // no hay máscara, se invita al test. Nunca cerrado.
  const masks = getMasks(locale)
  const maskDone = maskDominant ? masks.find(m => m.code === maskDominant) ?? null : null
  const mapPoint = computeMapPoint(maskScores, maskDominant, vig)
  const maskMatch =
    maskDominant && (MASK_TO_FEAR[maskDominant as MaskCode] ?? []).includes(dominant)
      ? masks.find(m => m.code === maskDominant) ?? null
      : null

  const fileName = en ? 'My fear - IKIGAIER.pdf' : ca ? 'La meva por - IKIGAIER.pdf' : 'Mi miedo - IKIGAIER.pdf'

  async function compartir() {
    if (!informeRef.current || generandoPdf) return
    setGenerandoPdf(true)
    trackEvent('share', { tool: 'miedo', content: 'personal_pdf' })
    try {
      await generarMiedoPdf(informeRef.current, fileName, 'share', locale)
    } catch {
      await generarMiedoPdf(informeRef.current, fileName, 'download', locale)
    } finally {
      setGenerandoPdf(false)
    }
  }

  async function guardarPdf() {
    if (!informeRef.current || generandoPdf) return
    setGenerandoPdf(true)
    trackEvent('pdf_download', { tool: 'miedo' })
    try {
      await generarMiedoPdf(informeRef.current, fileName, 'download', locale)
    } catch {
      window.print()
    } finally {
      setGenerandoPdf(false)
    }
  }

  const sectionLabel = 'text-xs tracking-widest uppercase text-[#272727]/40 mb-3'

  return (
    <div>
      <style>{`
        .miedo-print-only { display: none; }
        @media print {
          @page { margin: 12mm; }
          body { background: #fff !important; }
          .miedo-print-root, .miedo-print-root * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .miedo-print-only { display: block; }
          .miedo-avoid-break { break-inside: avoid; }
        }
      `}</style>

      <div ref={informeRef} className="miedo-print-root">
        {/* 1. El miedo que te mueve */}
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.3em] uppercase text-[#c2866b] mb-3">
            {en ? 'The fear that moves you' : ca ? 'La por que et mou' : 'El miedo que te mueve'}
          </p>
          <h2 className="font-[family-name:var(--font-cormorant)] text-4xl text-[#272727] mb-1">{fear.name}</h2>
          <p className="font-[family-name:var(--font-cormorant)] text-xl italic text-[#c2866b] mb-5">{fear.fear}</p>
          <FearPortrait fear={fear} locale={locale} />
          {tieLine && <p className="mt-5 text-xs leading-relaxed text-[#272727]/55 text-left">{tieLine}</p>}
        </div>

        {/* Mapa de los cinco miedos: no es un ranking de valor. */}
        <div className="mb-10 rounded-xl bg-[#272727]/[0.03] px-5 py-5 miedo-avoid-break">
          <p className={sectionLabel}>{en ? 'The five fears' : ca ? 'Les cinc pors' : 'Los cinco miedos'}</p>
          <ul className="flex flex-col gap-4">
            {ordered.map(code => {
              const activo = code === dominant
              const empatado = tied.includes(code)
              const band = fearBand(sums[code])
              return (
                <li key={code} className="miedo-avoid-break">
                  <div className="miedo-bar-label flex items-center justify-between gap-3 mb-2 leading-5">
                    <span className={`text-sm ${activo ? 'text-[#272727] font-medium' : empatado ? 'text-[#272727]/80' : 'text-[#272727]/55'}`}>
                      {activo && <span className="miedo-dot mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#c2866b] align-middle" />}
                      {meta(code).name} <span className="text-[#272727]/40">· {meta(code).fear}</span>
                    </span>
                    <span className="text-xs text-[#272727]/35 shrink-0">{sums[code]}</span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-[#272727]/10">
                    <div
                      className={`h-full ${band === 'baja' ? 'bg-[#272727]/25' : 'bg-[#c2866b]'}`}
                      style={{ width: `${((sums[code] - 3) / 12) * 100}%` }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* 2. De dónde crees que viene */}
        <div className="mb-10 miedo-avoid-break">
          <p className={sectionLabel}>{en ? 'Where you think it comes from' : ca ? 'D’on creus que ve' : 'De dónde crees que viene'}</p>
          {origins.length > 0 ? (
            <ul className="flex flex-col gap-3 mb-4">
              {origins.map(o => (
                <li key={o.code} className="flex gap-3 text-sm leading-relaxed text-[#272727]/75">
                  <span className="miedo-dot mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#c2866b]" />
                  <span>{o.reading}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm leading-relaxed text-[#272727]/75 mb-3">{getOriginNone(locale)}</p>
          )}
          <p className="text-xs leading-relaxed text-[#272727]/50">{getOriginNote(locale)}</p>
        </div>

        {/* 3. Te protege o te gobierna */}
        <div className="mb-10 rounded-xl border border-[#c2866b]/30 bg-[#c2866b]/5 px-5 py-5 miedo-avoid-break">
          <p className="text-xs tracking-widest uppercase text-[#c2866b] mb-2">{verdictCopy.title}</p>
          <p className="text-sm leading-relaxed text-[#272727]/80">{verdictCopy.text}</p>
        </div>

        {/* Lo que te ha dado · una pregunta para tu familia · un paso */}
        <div className="mb-10 flex flex-col gap-6 miedo-avoid-break">
          <div>
            <p className={sectionLabel}>{en ? 'What it has given you' : ca ? 'El que t’ha donat' : 'Lo que te ha dado'}</p>
            <p className="text-sm leading-relaxed text-[#272727]/75">{fear.gift}</p>
          </div>
          <div>
            <p className={sectionLabel}>{en ? 'A question for your family' : ca ? 'Una pregunta per a la teva família' : 'Una pregunta para tu familia'}</p>
            <p className="font-[family-name:var(--font-cormorant)] text-xl leading-snug text-[#272727]">{fear.familyQuestion}</p>
          </div>
          <div>
            <p className={sectionLabel}>{en ? 'One small step' : ca ? 'Un pas petit' : 'Un paso pequeño'}</p>
            <p className="text-sm leading-relaxed text-[#272727]/75">{fear.step}</p>
          </div>
        </div>

        {/* Cruce con máscaras */}
        <div className="mb-10 rounded-xl bg-[#272727]/[0.03] px-5 py-5 miedo-avoid-break">
          {maskMatch ? (
            <p className="text-sm leading-relaxed text-[#272727]/80">{miedoCrossConnection(maskMatch.name, locale)}</p>
          ) : maskDone ? (
            <p className="text-sm leading-relaxed text-[#272727]/80">{miedoCrossOther(maskDone.name, locale)}</p>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-[#272727]/80 mb-4">{getMiedoCrossInvite(locale)}</p>
              <Link
                href={`/${locale}/mascaras`}
                className="miedo-no-export inline-block text-xs tracking-widest uppercase text-[#c2866b] underline-offset-4 hover:underline"
              >
                {en ? 'Take the masks test →' : ca ? 'Fer el test de les màscares →' : 'Hacer el test de las máscaras →'}
              </Link>
            </>
          )}
          {dominant === 'buscador' && (
            <p className="mt-3 text-xs leading-relaxed text-[#272727]/55">{getBuscadorNote(locale)}</p>
          )}
        </div>

        {/* Dónde estás hoy: solo si ya hizo Máscaras */}
        {mapPoint && maskDone && <MapChart point={mapPoint} maskName={maskDone.name} fearName={fear.name} locale={locale} />}

        {/* Cierre sin culpa y aviso de lectura */}
        <div className="mb-10 text-center miedo-avoid-break">
          <p className="font-[family-name:var(--font-cormorant)] text-xl italic leading-relaxed text-[#272727]">
            {getMiedoClosing(locale)}
          </p>
        </div>
        <div className="py-2 mb-10">
          <p className="text-xs leading-relaxed text-[#272727]/50">{getMiedoDisclaimer(locale)}</p>
        </div>

        <div className="mb-4 text-center print:hidden miedo-no-export">
          <button
            onClick={compartir}
            className="w-full py-3 bg-[#c2866b] text-[#FDFBF7] text-xs tracking-widest uppercase hover:bg-[#272727] transition-colors"
          >
            {generandoPdf ? (en ? 'Generating…' : ca ? 'Generant…' : 'Generando…') : en ? 'Share my report' : ca ? 'Compartir el meu informe' : 'Compartir mi informe'}
          </button>
          <button
            onClick={guardarPdf}
            disabled={generandoPdf}
            className="w-full py-3 mt-3 border border-[#272727] text-[#272727] text-xs tracking-widest uppercase hover:bg-[#272727] hover:text-[#FDFBF7] transition-colors disabled:opacity-40"
          >
            {generandoPdf ? (en ? 'Generating…' : ca ? 'Generant…' : 'Generando…') : en ? 'Download my report as PDF' : ca ? 'Descarregar el meu informe en PDF' : 'Descargar mi informe en PDF'}
          </button>
          <button
            onClick={onRestart}
            className="mt-5 text-xs tracking-widest uppercase text-[#272727]/50 hover:text-[#c2866b] transition-colors"
          >
            {en ? 'Take it again' : ca ? 'Tornar a fer-lo' : 'Volver a hacerlo'}
          </button>
        </div>

        {/* Pie de marca: solo en el PDF. */}
        <div className="miedo-print-only mt-10 pt-6 border-t border-[#272727]/15 miedo-avoid-break">
          <div className="flex items-center justify-center gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/paso-qr.png" alt="ikigaier.com" width={88} height={88} className="w-[88px] h-[88px] shrink-0" />
            <div className="text-left">
              <p className="text-xs tracking-[0.3em] uppercase text-[#c2866b] mb-1">
                {en ? 'Whose fear is it?' : ca ? 'De qui és la teva por?' : '¿De quién es tu miedo?'}
              </p>
              <p className="font-[family-name:var(--font-cormorant)] text-lg leading-snug text-[#272727]">
                {en ? 'Discover the fear that moves you at ikigaier.com' : ca ? 'Descobreix la por que et mou a ikigaier.com' : 'Descubre el miedo que te mueve en ikigaier.com'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ejercicio de cierre (4 partes), opcional como en Heridas. */}
      {volver || showExercise ? (
        <div className="border-t border-[#272727]/10 pt-10">
          <p className="text-center text-xs tracking-[0.3em] uppercase text-[#c2866b] mb-2">
            {en ? 'Exercise' : ca ? 'Exercici' : 'Ejercicio'}
          </p>
          <h3 className="text-center font-[family-name:var(--font-cormorant)] text-2xl text-[#272727] mb-8">
            {en ? 'My fear' : ca ? 'La meva por' : 'Mi miedo'}
          </h3>
          <div className="flex flex-col gap-8">
            {reflectionFields.map(r => (
              <ReflectionField
                key={r.id}
                id={r.id}
                prompt={r.prompt}
                hint={r.hint}
                value={reflection[r.id] ?? ''}
                all={reflection}
                onSave={onSaveReflection}
                locale={locale}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="border-t border-[#272727]/10 pt-10 text-center">
          <p className="text-sm leading-relaxed text-[#272727]/60 mb-5">
            {en
              ? 'Want to take a step? Write about where this fear comes from and what you would do if you felt safe.'
              : ca ? 'Vols fer un pas? Escriu d’on ve aquesta por i què faries si et sentissis segur.' : '¿Quieres dar un paso? Escribe de dónde viene este miedo y qué harías si te sintieras seguro.'}
          </p>
          <button
            onClick={() => setShowExercise(true)}
            className="text-xs tracking-widest uppercase text-[#c2866b] underline-offset-4 hover:underline"
          >
            {en ? 'Do the exercise' : ca ? 'Fer l’exercici' : 'Hacer el ejercicio'}
          </button>
        </div>
      )}

      {volver && (
        <div className="mt-14 mb-6 flex flex-col items-center">
          <Link
            href={`/${locale}${volver}`}
            className="rounded-full bg-[#c2866b] px-8 py-3 text-sm tracking-widest uppercase text-[#FDFBF7] transition-opacity hover:opacity-90"
          >
            {en ? 'Back and continue' : ca ? 'Tornar i continuar' : 'Volver y seguir'}
          </Link>
        </div>
      )}
    </div>
  )
}

function ReflectionField({
  id,
  prompt,
  hint,
  value,
  all,
  onSave,
  locale,
}: {
  id: string
  prompt: string
  hint: string
  value: string
  all: Record<string, string>
  onSave: (id: string, v: string, all: Record<string, string>) => void
  locale: string
}) {
  const [local, setLocal] = useState(value)
  const en = contentLang(locale) === 'en'
  const ca = contentLang(locale) === 'ca'
  return (
    <div>
      <p className="font-[family-name:var(--font-cormorant)] text-xl text-[#272727] leading-snug">{prompt}</p>
      {hint && <p className="text-sm text-[#272727]/50 mt-1 mb-3">{hint}</p>}
      <textarea
        value={local}
        rows={4}
        onChange={e => {
          setLocal(e.target.value)
          all[id] = e.target.value
          onSave(id, e.target.value, all)
        }}
        placeholder={en ? 'Write here…' : ca ? 'Escriu aquí…' : 'Escribe aquí…'}
        className={`w-full resize-y rounded-lg border border-[#272727]/20 bg-white/50 p-3 text-sm leading-relaxed text-[#272727] outline-none placeholder:text-[#272727]/30 focus:border-[#c2866b] transition-colors ${
          hint ? '' : 'mt-3'
        }`}
      />
    </div>
  )
}

// ---------- Shell ----------

function Shell({ locale, tn, children }: { locale: string; tn: (k: string) => string; children: React.ReactNode }) {
  const supabase = createClient()
  async function logout() {
    await supabase.auth.signOut()
    window.location.href = `/${locale}/login`
  }
  return (
    <div className="min-h-screen flex flex-col items-center bg-[#FDFBF7] px-4 py-8">
      <div className="w-full max-w-md flex items-center justify-between mb-8">
        <Link href={`/${locale}/dashboard`} className="text-xs text-[#272727]/40 hover:text-[#c2866b] transition-colors tracking-wide">
          ← {tn('platform')}
        </Link>
        <button onClick={logout} className="text-xs text-[#272727]/40 hover:text-[#c2866b] transition-colors tracking-wide">
          {tn('logout')}
        </button>
      </div>
      {children}
    </div>
  )
}
