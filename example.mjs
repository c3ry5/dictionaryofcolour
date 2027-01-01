import { createDictionary } from 'dictionaryofcolour'
import wada from 'dictionaryofcolour/wada.json' with { type: 'json' }

const dictionary = createDictionary(wada)
for (const palette of dictionary.findCombinations({ contains: 'hermosa-pink' })) {
  console.log(palette.id, palette.colours.map(c => c.hex).join(' '))
}
