# Dictionary of Colour

A portable palette catalogue inspired by Sanzo Wada’s *A Dictionary of Color Combinations*.
[The catalogue](data/wada.json) contains 159 colours and 348 combinations.
[Sample data](data/sample.json) contains invented examples for testing.

## Try it

Use Node.js 20.19+ and npm. From the project directory run

```sh
npm ci
npm test
node example.mjs
```

The [example](example.mjs) prints palettes containing Hermosa Pink.
The package builds to ES modules with TypeScript declarations and has no
runtime dependencies. It is private while the dataset is in development.

```js
import { createDictionary } from 'dictionaryofcolour'
import sample from 'dictionaryofcolour/sample.json' with { type: 'json' }

const book = createDictionary(sample)
book.getColour('ink')                         // { id: 'ink', name: 'Ink', hex: '#203049' }
book.getCombination('demo-01')                // ordered palette with full colour records
book.findCombinations({ size: 4, contains: 'ink' }) // [demo-03 palette]
```

Lookups return undefined for unknown IDs. Both filters are optional.
Calling findCombinations() returns every palette in file order.

## Adding a catalogue

1. Add a separate JSON file under data/ following [the schema](data/schema.json).
   Record the edition, source of values and conversion method in source.
   Check redistribution terms before publishing a sourced catalogue.
2. Give each colour a stable ID independent of its display name. Store display
   values as six-digit sRGB hex. Document any approximations from print.
3. Give each combination a stable ID and list two to four distinct colour IDs
   in the order they appear on the page.
4. Run npm test. It checks each dataset against JSON Schema Draft 7, then
   checks unique IDs within each collection and resolves all colour references.

Any language can load the JSON directly. Index colours by ID and resolve each
combination in sequence. Keep version at 1 for compatible data additions.
For external input, validate the schema before calling createDictionary, which
checks the version and relationships only.

## Wada explorer and API

Run `npm start` with Python 3 installed and visit http://127.0.0.1:8080.
Search by colour name, combination number or #RRGGBB. Open a palette to
inspect its values and copy CSS variables, Tailwind v4 theme CSS or JSON tokens.

```js
import data from 'dictionaryofcolour/wada.json' with { type: 'json' }
import { createDictionary, exportPalette } from 'dictionaryofcolour'

const wada = createDictionary(data)
const closest = wada.nearest('#f9c1cf')
const palettes = wada.findCombinations({ contains: closest.id })
console.log(exportPalette(palettes[0], 'css')) // or 'tailwind' or 'tokens'
```

Nearest uses Euclidean OKLab distance, taking the first tie. Pass #RRGGBB
to toRGB (bytes), toHSL (degrees and percentages), toOKLCH (unit lightness,
chroma and degrees), or toCMYK (generic approximation in percentages).
Prefer the optional cmyk array from the catalogue for print reference.

## Provenance

Adapted from [Matt DesLauriers’ dataset](https://github.com/mattdesl/dictionary-of-colour-combinations)
under the [MIT licence](data/LICENSE.md). Preserve this notice with copies.
HEX values use upstream profile conversions. Combination IDs are upstream
numbers as strings. Within each palette the order follows the source colour
array and has not been verified against the book. Dull Violet Black omits
the invalid upstream CMYK tuple [95, 106, 38, 50]. The source field includes
the input checksum. Rebuild with `node scripts/import.mjs path/to/colors.json`
and run `npm test` before accepting changes.

## Install from a local npm package

Run `npm pack` in this repository. In another project, run
`npm install /path/to/dictionaryofcolour-0.1.0.tgz` and use the Wada API
example above. The package includes ES modules, TypeScript declarations,
JSON datasets, schema and data licence. The explorer stays in this repository.
For TypeScript with Node ESM use a .mts file or a module package, NodeNext
module resolution and resolveJsonModule.

## Registry release

Before a public release, confirm the npm name and code licence, preserve
data/LICENSE.md, and review the files with `npm pack --dry-run`. If the
package name changes, update imports and the lockfile too. Sign in with
`npm login`, remove the private flag with `npm pkg delete private`, then
run `npm publish --access public` from the repository. The prepublishOnly
script runs the test suite. Increment the version for each subsequent release.
