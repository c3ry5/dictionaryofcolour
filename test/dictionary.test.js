import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import Ajv from 'ajv'
import { createDictionary } from '@c3ry5/dictionaryofcolour'

const read = file => JSON.parse(readFileSync(new URL('../data/' + file, import.meta.url), 'utf8'))
const validate = new Ajv().compile(read('schema.json'))
for (const file of readdirSync(new URL('../data/', import.meta.url))) {
  if (!file.endsWith('.json') || file === 'schema.json') continue
  test(file, () => {
    const data = read(file)
    assert.ok(validate(data), JSON.stringify(validate.errors))
    createDictionary(data)
  })
}

const sample = read('sample.json')
const dictionary = createDictionary(sample)
test('resolves colours in palette order and filters by size and membership', () => {
  assert.equal(dictionary.getColour('ink').hex, '#203049')
  assert.deepEqual(dictionary.getCombination('demo-01').colours.map(c => c.id), ['ink', 'apricot'])
  assert.equal(dictionary.getCombination('missing'), undefined)
  assert.deepEqual(dictionary.findCombinations({ size: 4, contains: 'ink' }).map(p => p.id), ['demo-03'])
  assert.deepEqual(dictionary.findCombinations({ size: 3, contains: 'ink' }), [])
})

test('rejects invalid values, duplicate IDs and broken references', () => {
  const bad = structuredClone(sample)
  bad.colours[0].hex = 'blue'
  assert.equal(validate(bad), false)
  assert.throws(() => createDictionary({ ...sample, colours: [] }), /Unknown colour/)
  for (const key of ['colours', 'combinations']) {
    assert.throws(() => createDictionary({ ...sample, [key]: sample[key].concat(sample[key]) }), /Duplicate ID/)
  }
})

import { exportPalette, toRGB, toHSL, toCMYK, toOKLCH } from '@c3ry5/dictionaryofcolour'
const wada = createDictionary(read('wada.json'))
test('catalogue and nearest colour', () => {
  assert.equal(read('wada.json').colours.length, 159)
  assert.equal(wada.findCombinations().length, 348)
  assert.equal(wada.nearest('#f9c1cf').id, 'hermosa-pink')
  assert.throws(() => wada.nearest('pink'), /RRGGBB/)
})
test('conversions', () => {
  assert.deepEqual(toRGB('#ff0000'), [255,0,0])
  assert.deepEqual(toHSL('#00ff00'), [120,100,50])
  assert.deepEqual(toCMYK('#000000'), [0,0,0,100])
  assert.deepEqual(toOKLCH('#ff0000').map(n => +n.toFixed(3)), [.628,.258,29.234])
})
test('palette exports', () => {
  const pair = wada.getCombination('1')
  assert.match(exportPalette(pair,'css'), /--english-red:/)
  assert.match(exportPalette(pair,'tailwind'), /--color-english-red:/)
  assert.equal(JSON.parse(exportPalette(pair,'tokens'))['english-red'].$value.hex, pair.colours[0].hex)
})
