const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

const source = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../lib/journey.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const mod = { exports: {} }
new Function('module', 'exports', source)(mod, mod.exports)
const journey = mod.exports

test('viaje: los recordatorios paran después del día 20', () => {
  const start = new Date(2026, 10, 1, 10)
  const on = n => journey.elapsedDay(start.toISOString(), new Date(2026, 10, n, 9))
  assert.deepEqual([1, 2, 20, 21].map(on), [1, 2, 20, 21])
  assert.deepEqual([1, 2, 20, 21, 157].map(journey.isReminderDay), [false, true, true, false, false])
})
test('viaje: la pantalla sigue mostrando como mucho el día 20', () => {
  assert.equal(journey.computeCurrentDay('2026-07-04T23:28:20Z'), 20)
})
test('viaje: el recordatorio se recupera durante el día, nunca de noche', () => {
  assert.deepEqual([7, 8, 12, 21, 22, 0].map(journey.isReminderHour), [false, true, true, true, false, false])
})
