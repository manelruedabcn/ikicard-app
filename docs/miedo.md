# ¿De quién es tu miedo? — Test del miedo

Herramienta del universo IKIGAIER nacida del libro sobre el miedo (en
desarrollo). Misma estructura que Heridas y Máscaras.

- Ruta: `/miedo` (gateada con `hasAccess('miedo')`).
- Migración: `migrations/miedo.sql` → tabla `miedo_results` (RLS).
- Contenido y lógica: `lib/miedo-content.ts`. PDF: `lib/miedo-pdf.ts`.

## Flujo

1. **Figura** — 15 frases (5 figuras × 3), escala 1-5. Suma por figura (3-15).
   Bandas: presente ≥ 8, dominante ≥ 12; empate si dos o más figuras sacan la misma suma más alta: entonces la persona elige cuál mirar (se guarda como `dominant`).
   Figuras: protector, adaptador, buscador, controlador, demostrador.
2. **Origen percibido** — 4 preguntas (familia, vivido, entorno, de serie),
   sí / no / no lo sé. Es lo que la persona cree, no un diagnóstico.
3. **Vigencia** — 3 frases 1-5: ¿hoy te protege o te gobierna?
   Veredicto: protege | ambos | gobierna.

Resultado: figura dominante, mapa de las cinco, orígenes, veredicto, regalo
de esa figura, pregunta familiar, un paso pequeño, cruce con Máscaras
(`MASK_TO_FEAR`), cierre sin culpa y ejercicio opcional que se autoguarda.

## Reglas

- Cero IA, determinista. Nunca lenguaje clínico ni diagnóstico.
- Nunca culpar a la persona ni a su familia; el cierre habla de perdón.
- La estructura simbólica de fondo no se nombra nunca en el producto.
- **Copy en borrador**: Manel reescribe las frases y textos con su voz antes
  de abrirlo a nadie. La quinta figura (demostrador) está pendiente de validar.

## Relación con Máscaras (decidido con Manel, 2026-12-20)

- Máscaras está validado y **no se toca**. El test del miedo se adapta a él.
- Los nombres de los miedos coinciden con los de Máscaras donde se solapan:
  Controlador = «miedo a perder el control», Demostrador = «miedo a no estar
  a la altura», Adaptador = «miedo al rechazo».
- Una máscara **no determina** el miedo: `MASK_TO_FEAR` es solo tendencia
  («suele ir con»). Hay copy para coincidencia, no coincidencia y sin máscara.
- Se mantienen cinco miedos y no se crean máscaras nuevas. El Buscador no
  suele tener máscara: se esconde en estar siempre ocupado.
- Gráfica «Dónde estás hoy» (montada 2026-12-20, `computeMapPoint`): eje X «cuánto te tapas» (Máscaras),
  eje Y «cuánto te gobierna el miedo» (vigencia de este test), corte en 3,5, un punto por
  persona y su recorrido al repetir.
