import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const file = readFileSync(process.argv[2])
const groups = new Map()
const colours = JSON.parse(file).map(({name,hex,cmyk,combinations}) => {
  const id = name.toLowerCase().replaceAll("'", "").replace(/[^a-z0-9]+/g, '-')
  for (const number of combinations) {
    if (!groups.has(number)) groups.set(number, [])
    groups.get(number).push(id)
  }
  if (id === "dull-violet-black" && cmyk[1] === 106) return {id,name,hex}
  return {id,name,hex,cmyk}
})
const combinations = [...groups].sort(([a],[b])=>a-b)
  .map(([number,colours]) => ({id: String(number), colours}))
const source = 'Sanzo Wada, A Dictionary of Colour Combinations via https://github.com/mattdesl/dictionary-of-colour-combinations (MIT). Upstream profile-converted sRGB and CMYK percentages. Source array order within palettes. colors.json SHA-256 ' + createHash('sha256').update(file).digest('hex')
writeFileSync('data/wada.json', JSON.stringify({version:1,source,colours,combinations}, null, 2)+'\n')
